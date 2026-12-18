// 離線快取：頁面與程式先存好，地圖圖磚看過的才存（不預先大量下載）
const V='osaka-v2',TILES='osaka-tiles',FONTS='osaka-fonts',TILE_MAX=600
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(V),html=await (await fetch('./',{cache:'reload'})).text()
 const assets=[...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map(m=>m[1])
 const list=[...new Set(['./','manifest.json','icon.svg',...assets])]
 await Promise.allSettled(list.map(u=>c.add(new Request(u,{cache:'reload'}))))
 self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(![V,TILES,FONTS].includes(k))await caches.delete(k)
 await self.clients.claim()
})()))
async function trim(c){const k=await c.keys();for(let i=0;i<k.length-TILE_MAX;i++)await c.delete(k[i])}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET')return
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./',c));return res}).catch(async()=>(await caches.match('./'))||Response.error()))
  return
 }
 if(/(^|\.)tile\.openstreetmap\.org$/.test(u.hostname)){
  e.respondWith(caches.open(TILES).then(async c=>(await c.match(r))||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){c.put(r,res.clone());trim(c)}return res})))
  return
 }
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  e.respondWith(caches.open(FONTS).then(async c=>(await c.match(r))||fetch(r).then(res=>{c.put(r,res.clone());return res})))
  return
 }
 if(u.origin===location.origin){
  e.respondWith(caches.open(V).then(async c=>{
   const hit=await c.match(r),net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit)
   if(hit){e.waitUntil(net);return hit}
   return net
  }))
 }
})
