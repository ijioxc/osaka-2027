// 大阪 2027 共用行程 API（Cloudflare Worker + D1）
// 邀請碼就是鑰匙：拿到碼的人可以讀寫這份行程，所以只分享給同行的人
const ALPHABET='23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const MAX_DOC=200_000
const FIELDS=['plan','slots','hours','checked']

const json=(body,status,cors)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...cors}})
function corsFor(req,env){
 const origin=req.headers.get('origin')||''
 const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)
 const ok=allowed.includes(origin)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
 return ok?{'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'content-type','access-control-max-age':'86400',vary:'origin'}:{vary:'origin'}
}
function newCode(){const b=crypto.getRandomValues(new Uint8Array(8));return [...b].map(n=>ALPHABET[n%ALPHABET.length]).join('')}
const cleanNick=n=>typeof n==='string'?n.trim().slice(0,16):''
// 只收行程需要的欄位，其他一律丟掉
function cleanDoc(d){
 if(!d||typeof d!=='object'||Array.isArray(d))return null
 const out={}
 for(const k of FIELDS){const v=d[k]??{};if(typeof v!=='object'||Array.isArray(v))return null;out[k]=v}
 for(const list of Object.values(out.plan))if(!Array.isArray(list)||list.length>80||!list.every(x=>typeof x==='string'&&x.length<48))return null
 const s=JSON.stringify(out)
 return s.length>MAX_DOC?null:s
}
async function touch(env,code,nick,now){
 if(nick)await env.DB.prepare('INSERT INTO members(code,nick,seen) VALUES(?,?,?) ON CONFLICT(code,nick) DO UPDATE SET seen=excluded.seen').bind(code,nick,now).run()
}
async function read(env,code){
 const row=await env.DB.prepare('SELECT doc,rev,by,updated FROM trips WHERE code=?').bind(code).first()
 if(!row)return null
 const {results}=await env.DB.prepare('SELECT nick,seen FROM members WHERE code=? ORDER BY seen DESC LIMIT 12').bind(code).all()
 return {rev:row.rev,by:row.by,updated:row.updated,doc:JSON.parse(row.doc),members:results}
}

export default {
 async fetch(req,env){
  const cors=corsFor(req,env),url=new URL(req.url),now=Date.now()
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
  const m=url.pathname.match(/^\/trips(?:\/([2-9A-HJ-NP-Z]{8}))?$/)
  if(!m)return json({error:'not_found'},404,cors)
  const code=m[1]
  let body={}
  if(req.method==='POST'||req.method==='PUT'){
   const text=await req.text()
   if(text.length>MAX_DOC+2000)return json({error:'too_large'},413,cors)
   try{body=JSON.parse(text)}catch{return json({error:'bad_json'},400,cors)}
  }
  const nick=cleanNick(body.nick??url.searchParams.get('nick'))
  if(!code&&req.method==='POST'){
   const doc=cleanDoc(body.doc);if(!doc)return json({error:'bad_doc'},400,cors)
   for(let tries=0;tries<5;tries++){
    const c=newCode()
    const r=await env.DB.prepare('INSERT OR IGNORE INTO trips(code,doc,rev,by,updated,created) VALUES(?,?,1,?,?,?)').bind(c,doc,nick,now,now).run()
    if(r.meta.changes){await touch(env,c,nick,now);return json({code:c,rev:1},201,cors)}
   }
   return json({error:'busy'},503,cors)
  }
  if(code&&req.method==='GET'){
   const t=await read(env,code);if(!t)return json({error:'no_trip'},404,cors)
   await touch(env,code,nick,now)
   return json(t,200,cors)
  }
  if(code&&req.method==='PUT'){
   const doc=cleanDoc(body.doc);if(!doc||!Number.isInteger(body.rev))return json({error:'bad_doc'},400,cors)
   // 只有在對方手上的版本還是最新時才寫入；否則回傳最新版本讓手機自己合併
   const r=await env.DB.prepare('UPDATE trips SET doc=?,rev=rev+1,by=?,updated=? WHERE code=? AND rev=?').bind(doc,nick,now,code,body.rev).run()
   await touch(env,code,nick,now)
   if(r.meta.changes)return json({rev:body.rev+1},200,cors)
   const t=await read(env,code);if(!t)return json({error:'no_trip'},404,cors)
   return json({error:'conflict',...t},409,cors)
  }
  return json({error:'method'},405,cors)
 }
}
