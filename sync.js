'use strict'
// 共用行程：同一個邀請碼的手機共用一份行程（每天的站、午晚餐分隔、營業時間、打勾）
// 改動先存在這台手機，有網路時送到 Cloudflare；兩個人同時改時，以上次同步的版本為基準逐項合併
// 部署後把 Worker 網址填在這裡（例如 https://osaka-2027-sync.xxx.workers.dev）
const SYNC_API_DEFAULT=''
const syncApi=()=>(localStorage.getItem('osaka-sync-api')||SYNC_API_DEFAULT).replace(/\/$/,'')
const SHARED=['plan','slots','hours','checked']
const sharedDoc=()=>Object.fromEntries(SHARED.map(k=>[k,data[k]||{}]))
const sameJSON=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
let syncState='idle',syncTimer=0,syncBusy=false,syncAgain=false,syncMembers=[],syncErr=''

// 三方合併：base 是上次同步的版本；我改過的以我為準，沒改過的用對方的
function mergeList(base=[],mine=[],theirs=[]){
 if(sameJSON(mine,base))return theirs
 if(sameJSON(theirs,base)||sameJSON(mine,theirs))return mine
 const gone=new Set(base.filter(x=>!mine.includes(x)))
 const out=theirs.filter(x=>!gone.has(x))
 mine.forEach((x,k)=>{
  if(base.includes(x)||out.includes(x))return
  const prev=mine.slice(0,k).reverse().find(y=>out.includes(y))
  out.splice(prev?out.indexOf(prev)+1:0,0,x)
 })
 return out
}
function mergeMap(base={},mine={},theirs={},lists){
 const out={}
 for(const k of new Set([...Object.keys(base),...Object.keys(mine),...Object.keys(theirs)])){
  const v=lists?mergeList(base[k]||[],mine[k]||[],theirs[k]||[]):sameJSON(mine[k],base[k])?theirs[k]:mine[k]
  if(v!==undefined)out[k]=v
 }
 return out
}
function merge3(base,mine,theirs){return {plan:mergeMap(base.plan,mine.plan,theirs.plan,true),slots:mergeMap(base.slots,mine.slots,theirs.slots),hours:mergeMap(base.hours,mine.hours,theirs.hours),checked:mergeMap(base.checked,mine.checked,theirs.checked)}}

function adopt(doc,quiet){
 SHARED.forEach(k=>data[k]=doc[k]||{});
 data.plan ||= {};days.forEach(d=>data.plan[d] ||= [])
 rawPersist()
 // 正在輸入或開著面板時不重畫，免得打斷；下次切頁就會看到新內容
 const typing=document.activeElement?.matches?.('input,textarea,select')
 if(!quiet)(typing||document.querySelector('#modal[open]')||(tab==='map'&&!atlasTrip))?views.paint():render()
}
async function api(method,path,body){
 const r=await fetch(syncApi()+path+(method==='GET'?'?nick='+encodeURIComponent(data.nick||''):''),{method,headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify({...body,nick:data.nick||''}):undefined,cache:'no-store'})
 const j=await r.json().catch(()=>({}))
 return {status:r.status,...j}
}
function setSync(s,err=''){syncState=s;syncErr=err;const el=document.getElementById('syncStatus');if(el)el.innerHTML=syncLine()}

// 推送本機改動；版本衝突時合併後再送一次
async function syncNow(){
 const s=data.sync;if(!s?.code||!syncApi())return
 if(syncBusy){syncAgain=true;return}
 if(!navigator.onLine){setSync('offline');return}
 syncBusy=true;setSync('busy')
 try{
  for(let n=0;n<4;n++){
   const mine=sharedDoc(),base=JSON.parse(s.base)
   if(sameJSON(mine,base)){
    const t=await api('GET','/trips/'+s.code)
    if(t.status===404){leaveSync('這個共用行程已不存在');return}
    if(t.status!==200)throw Error(t.error||t.status)
    syncMembers=t.members||[]
    if(t.rev!==s.rev){
     if(!sameJSON(sharedDoc(),mine))continue
     s.rev=t.rev;s.base=JSON.stringify(t.doc);adopt(t.doc);if(t.by&&t.by!==data.nick)toast('行程已更新 · '+t.by)
    }
    break
   }
   const r=await api('PUT','/trips/'+s.code,{rev:s.rev,doc:mine})
   if(r.status===200){if(sameJSON(sharedDoc(),mine)){s.rev=r.rev;s.base=JSON.stringify(mine);rawPersist();break}s.rev=r.rev;s.base=JSON.stringify(mine);continue}
   if(r.status===409){
    syncMembers=r.members||[]
    const merged=merge3(base,mine,r.doc)
    s.rev=r.rev;s.base=JSON.stringify(r.doc)
    adopt(merged,sameJSON(merged,mine))
    continue
   }
   if(r.status===404){leaveSync('這個共用行程已不存在');return}
   throw Error(r.error||r.status)
  }
  s.at=Date.now();rawPersist();setSync('ok')
 }catch(e){setSync(navigator.onLine?'error':'offline',String(e.message||e))}
 finally{syncBusy=false;if(syncAgain){syncAgain=false;setTimeout(syncNow,300)}}
}
const schedule=(ms=1200)=>{clearTimeout(syncTimer);syncTimer=setTimeout(syncNow,ms)}

// 每次存檔後排一次同步（同步本身寫入時用 rawPersist，不會再觸發）
const rawPersist=persist
persist=function(){rawPersist();if(data.sync?.code)schedule()}

async function createSync(){
 if(!needNick())return
 setSync('busy')
 try{
  const r=await api('POST','/trips',{doc:sharedDoc()})
  if(r.status!==201)throw Error(r.error||r.status)
  data.sync={code:r.code,rev:r.rev,base:JSON.stringify(sharedDoc()),at:Date.now()};rawPersist()
  syncMembers=[{nick:data.nick,seen:Date.now()}];setSync('ok');render();toast('已建立共用行程 · '+r.code)
 }catch(e){setSync('error',String(e.message||e));toast('建立失敗，請確認網路後再試')}
}
async function joinSync(code){
 code=String(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'')
 if(!/^[2-9A-HJ-NP-Z]{8}$/.test(code)){toast('邀請碼是 8 個英數字');return}
 if(!needNick())return
 setSync('busy')
 try{
  const t=await api('GET','/trips/'+code)
  if(t.status===404){setSync('idle');toast('找不到這個邀請碼');return}
  if(t.status!==200)throw Error(t.error||t.status)
  const before=snap()
  data.sync={code,rev:t.rev,base:JSON.stringify(t.doc),at:Date.now()};syncMembers=t.members||[]
  adopt(t.doc,true);rawPersist();setSync('ok');go('vote')
  undoToast('已加入共用行程，這台手機的行程換成共用版本',()=>{delete data.sync;restore(before)})
 }catch(e){setSync('error',String(e.message||e));toast('加入失敗，請確認網路後再試')}
}
function leaveSync(msg){delete data.sync;syncMembers=[];rawPersist();setSync('idle');render();toast(msg||'已離開共用行程，行程留在這台手機')}
function needNick(){
 const v=document.getElementById('syncNick')?.value.trim()
 if(v){data.nick=v.slice(0,12);rawPersist()}
 if(!data.nick){toast('先填你的暱稱，大家才知道是誰改的');document.getElementById('syncNick')?.focus();return false}
 return true
}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'剛剛':m<60?m+' 分鐘前':Math.round(m/60)+' 小時前'}
function syncLine(){
 const s=data.sync
 return syncState==='busy'?'同步中…':syncState==='offline'?'離線中，連上網路後會自動同步':syncState==='error'?'同步失敗，稍後會再試':s?.at?'已同步 · '+ago(s.at):''
}
const inviteURL=c=>location.href.split('#')[0]+'#join='+c
function syncBlock(){
 if(!syncApi())return ''
 const s=data.sync,nick=data.nick?'':'<label class="mnick">你的暱稱<input id="syncNick" maxlength="12" placeholder="例如：小安"></label>'
 if(!s)return `<section class="sync"><h3>共用行程</h3><p class="muted">建立後把邀請碼給同行的人；大家改的行程、分時、營業時間和打勾會自動同步。沒網路時先存在手機，連上後再送出。</p>${nick}
  <div class="srow"><button class="smallbtn primary" data-sync="create">建立共用行程</button></div>
  <div class="srow"><input id="syncCode" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="輸入 8 碼邀請碼"><button class="smallbtn" data-sync="join">加入</button></div>
  <p class="muted" id="syncStatus">${syncLine()}</p></section>`
 const names=[...new Set([...syncMembers.map(m=>m.nick).filter(Boolean),data.nick].filter(Boolean))]
 const who=names.map(n=>safe(n)+(n===data.nick?'（你）':'')).join('、')
 return `<section class="sync on"><h3>共用行程 <b class="scode">${safe(s.code)}</b></h3>
  <p class="muted" id="syncStatus">${syncLine()}</p>${who?`<p class="muted">一起編輯：${who}</p>`:''}
  <div class="srow"><button class="smallbtn primary" data-sync="invite">複製邀請連結</button><button class="smallbtn" data-sync="now">立即同步</button><button class="smallbtn" data-sync="leave">離開</button></div>
  <p class="muted">拿到邀請碼的人都能修改這份行程，只分享給同行的人。</p></section>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-sync]');if(!b)return
 const a=b.dataset.sync
 if(a==='create')createSync()
 else if(a==='join')joinSync(document.getElementById('syncCode')?.value)
 else if(a==='now')syncNow()
 else if(a==='leave')leaveSync()
 else if(a==='invite'){const u=inviteURL(data.sync.code);navigator.clipboard?.writeText('一起排大阪行程，打開這個連結加入：'+u).then(()=>toast('已複製邀請連結'),()=>toast('邀請碼：'+data.sync.code))}
})
// 邀請連結：#join=邀請碼（開頁時先記下，免得被其他網址處理蓋掉）
const joinAtLoad=location.hash
function receiveJoin(h=location.hash){
 const m=h.match(/^#join=([0-9A-Za-z]{8})$/);if(!m)return
 history.replaceState(null,'',location.href.split('#')[0]+'#group')
 if(!syncApi()){toast('共用行程尚未啟用');return}
 if(data.sync?.code===m[1].toUpperCase()){go('vote');return}
 go('vote')
 setTimeout(()=>{const i=document.getElementById('syncCode');if(i){i.value=m[1].toUpperCase();i.scrollIntoView({block:'center'})}
  if(data.sync)toast('你已在另一個共用行程，先離開才能加入新的');else if(data.nick)joinSync(m[1]);else toast('填好暱稱後按「加入」')},50)
}
addEventListener('hashchange',()=>receiveJoin())
setTimeout(()=>{receiveJoin(joinAtLoad);if(data.sync?.code)syncNow()},0)
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&data.sync?.code)syncNow()})
addEventListener('online',()=>{if(data.sync?.code)syncNow()})
setInterval(()=>{if(document.visibilityState==='visible'&&data.sync?.code&&!syncBusy)syncNow()},20000)
