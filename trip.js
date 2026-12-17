// 行程地圖：每天的停靠點依順序編號，從住宿畫出直線示意路線
// 座標：餐廳取自 places.js 同一家店；景點為地標位置；心齋橋 PARCO 以心齋橋站直通的位置近似
const tripSpots={
 hotel:[HOTEL.lat,HOTEL.lng],
 chiyo:[34.6682661,135.5052931],dekasan:[34.6697236,135.5118796],lamp:[34.7032611,135.5115382],getsu:[34.6841649,135.5147271],
 tsu:[34.6525,135.5063],castle:[34.687315,135.526201],doto:[34.668726,135.501287],sky:[34.705309,135.490449],parco:[34.6747,135.5011]
}
const tripTones=['#5b6670','#d34a22','#176ac0','#08795c','#7847b2','#a87600','#b32864']
let tripDay=-1
const dayName=i=>(i?'D'+i:'抵達')+' · '+days[i]
function tripStops(i){
 return (data.plan[days[i]]||[]).map(byId).filter(x=>x&&x!==HOTEL).map((x,j)=>{
  const c=tripSpots[x.id]
  return {x,i,j,n:j+1,key:i+'-'+x.id,lat:c?.[0],lng:c?.[1],placed:!!c,done:!!data.checked?.[i+'-'+x.id]}
 })
}
function tripPage(){
 return `<div class="mapSwitch"><button aria-pressed="false">收藏地圖</button><button aria-pressed="true">行程與住宿</button></div>
 <div id="atlas" class="trip">
  <div class="ahead">
   <div class="afilter"><button class="aback" aria-label="返回首頁">${atlasGlyph.back}</button><strong class="ttitle">行程路線</strong><button class="tedit">編輯行程</button></div>
   <div class="akinds" role="group" aria-label="選擇日期">
    <button data-day="-1" style="--tone:#1d2624" aria-pressed="${tripDay<0}">全程<em></em></button>
    ${days.map((d,i)=>`<button data-day="${i}" style="--tone:${tripTones[i]}" aria-pressed="${tripDay===i}"><b>${i?'D'+i:'抵達'}</b>${d}<em></em></button>`).join('')}
   </div>
  </div>
  <div id="osakaMap" aria-label="大阪行程地圖"></div>
  <section class="asheet" data-state="peek" aria-label="行程停靠點">
   <div class="agrip" aria-hidden="true"></div>
   <div class="astatus"><button class="alist" aria-expanded="false"><b aria-live="polite"></b><small></small></button><a class="aroute" target="_blank" rel="noopener" hidden>路線 ↗</a></div>
   <div class="acard" hidden></div>
   <div class="amatches" aria-label="停靠點"></div>
  </section>
 </div>`
}
function mountTrip(){
 const root=$('#atlas'),sheet=root.querySelector('.asheet'),toggle=root.querySelector('.alist'),card=root.querySelector('.acard'),box=root.querySelector('.amatches'),routeLink=root.querySelector('.aroute')
 const head=root.querySelector('.ahead'),wide=matchMedia('(min-width:740px)')
 const all=days.map((_,i)=>tripStops(i))
 const hotel={lat:HOTEL.lat,lng:HOTEL.lng,hotel:true}
 let map,layer,active=null
 // 從「看地圖」進來：跳到那一天並選取該地點
 const asked=mapId&&mapId!=='hotel'?all.flat().find(s=>s.x.id===mapId):null
 if(asked)tripDay=asked.i
 mapId='hotel'
 const shown=()=>tripDay<0?all.flat():all[tripDay]
 const peek=()=>wide.matches?'list':'peek'
 function state(s){
  if(s!=='card'&&active)select(null)
  sheet.dataset.state=s
  toggle.setAttribute('aria-expanded',s==='list')
  card.hidden=s!=='card'
 }
 function free(){
  const m=map.getContainer().getBoundingClientRect(),h=head.getBoundingClientRect(),s=sheet.getBoundingClientRect()
  const top=h.bottom-m.top+8
  return wide.matches?{top,left:s.right-m.left+8,bottom:m.height-16,right:m.width-56}:{top,left:12,bottom:s.top-m.top-8,right:m.width-56}
 }
 function center(p,z){
  const f=free(),c=map.getSize()
  const pt=map.project([p.lat,p.lng],z).subtract([(f.left+f.right)/2-c.x/2,(f.top+f.bottom)/2-c.y/2])
  map.setView(map.unproject(pt,z),z,{animate:true,duration:.35})
 }
 function fit(){
  const pts=[[hotel.lat,hotel.lng],...shown().filter(s=>s.placed).map(s=>[s.lat,s.lng])]
  if(!map)return
  const f=free(),c=map.getSize()
  map.fitBounds(L.latLngBounds(pts),{maxZoom:15,paddingTopLeft:[f.left+24,f.top+24],paddingBottomRight:[c.x-f.right+24,c.y-f.bottom+24],animate:false})
 }
 function select(s){
  active?.marker?.getElement()?.classList.remove('on')
  active=s
  s?.marker?.getElement()?.classList.add('on')
 }
 const dist=s=>{const d=L.latLng(hotel.lat,hotel.lng).distanceTo([s.lat,s.lng]);return d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km'}
 const badge=s=>`<span class="tnum ${s.done?'done':''}" style="--tone:${tripTones[s.i]}">${s.done?'✓':s.n}</span>`
 const where=s=>s.placed?s.lat+','+s.lng:(s.x.address||s.x.name)+' 日本'
 function routeUrl(list){
  const stops=list.map(where),dest=stops.pop()
  return 'https://www.google.com/maps/dir/?api=1&origin='+hotel.lat+','+hotel.lng+'&destination='+encodeURIComponent(dest)+(stops.length?'&waypoints='+encodeURIComponent(stops.join('|')):'')+'&travelmode=transit'
 }
 function focus(s){
  const day=all[s.i],prev=day[s.j-1],next=day[s.j+1]
  card.innerHTML=`<div class="ctitle">${badge(s)}<div><strong>${safe(s.x.name)}</strong><small>${dayName(s.i)} · 第 ${s.n} 站 · ${safe(s.x.area)}</small></div><button class="cclose" aria-label="關閉">${atlasGlyph.close}</button></div>
   <div class="ctags"><span>${safe(s.x.type)}</span>${s.x.lo!=null?'<span>'+price(s.x)+' / 人</span>':''}${s.placed&&window.L?'<span>距住宿 '+dist(s)+'</span>':'<span>地圖上未標位置</span>'}${s.done?'<span class="tdone">已完成</span>':''}</div>
   ${s.x.desc?'<p class="cdesc">'+safe(s.x.desc)+'</p>':''}
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="${directionURL(s.x)}">從住宿搭車前往 ↗</a><a target="_blank" rel="noopener" href="${mapURL(s.x)}">Google Maps ↗</a></div>
   <div class="cnav"><button data-step="-1" ${prev?'':'disabled'}>‹ ${prev?safe(prev.x.name):'沒有上一站'}</button><button data-step="1" ${next?'':'disabled'}>${next?safe(next.x.name):'沒有下一站'} ›</button></div>`
  card.querySelector('.cclose').onclick=()=>state(peek())
  card.querySelector('.cnav').onclick=e=>{const b=e.target.closest('[data-step]');if(b)focus(day[s.j+ +b.dataset.step])}
  state('card');select(s)
  if(map&&s.placed)center(s,Math.max(map.getZoom(),15))
  list()
 }
 function focusHotel(){
  const firsts=all.map((d,i)=>d.length?i:null).filter(i=>i!=null).length
  card.innerHTML=`<div class="ctitle"><i class="ihotel">${atlasGlyph.bed}</i><div><strong>${safe(HOTEL.name)}</strong><small>${safe(HOTEL.address)}</small></div><button class="cclose" aria-label="關閉住宿">${atlasGlyph.close}</button></div>
   <div class="ctags"><span class="thotel">住宿 · ${safe(HOTEL.nights)}</span><span>${firsts} 天的路線從這裡出發</span></div>
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${hotel.lat},${hotel.lng}&travelmode=transit">從目前位置回住宿 ↗</a><a target="_blank" rel="noopener" href="${safe(HOTEL.link)}">Google Maps ↗</a></div>`
  card.querySelector('.cclose').onclick=()=>state(peek())
  state('card');select(hotel)
  if(map)center(hotel,Math.max(map.getZoom(),15))
 }
 function list(){
  const xs=shown()
  if(tripDay<0){
   const n=all.filter(d=>d.length).length
   toggle.querySelector('b').textContent='全程 · '+n+' 天 · '+xs.length+' 站'
   toggle.querySelector('small').textContent='點選日期看單日路線'
  }else{
   toggle.querySelector('b').textContent=dayName(tripDay)+' · '+(xs.length?xs.length+' 站':'尚未安排')
   toggle.querySelector('small').textContent=dayNotes[tripDay]||(xs.length?'點開查看每一站':'到「編輯行程」加入地點')
  }
  routeLink.hidden=tripDay<0||!xs.length
  if(!routeLink.hidden)routeLink.href=routeUrl(xs)
  const row=s=>`<div class="arow trow ${active===s?'chosen':''} ${s.done?'isdone':''}">${badge(s)}<button data-stop="${s.key}"><span>${safe(s.x.name)}</span><small>${safe(s.x.area)} · ${s.x.lo!=null?price(s.x):safe(s.x.type)}${s.placed?'':' · 地圖上未標位置'}</small></button><a target="_blank" rel="noopener" aria-label="在 Google Maps 開啟 ${safe(s.x.name)}" href="${mapURL(s.x)}">↗</a></div>`
  const start='<div class="arow tstart"><span class="tnum" style="--tone:#1d2624">住</span><button data-hotel><span>從住宿出發</span><small>'+safe(HOTEL.name)+'</small></button></div>'
  box.innerHTML=tripDay<0
   ?all.map((d,i)=>d.length?`<h3 class="tday" style="--tone:${tripTones[i]}"><button data-pick="${i}">${dayName(i)}</button><small>${d.length} 站</small></h3>`+d.map(row).join(''):'').join('')||'<p class="aempty">還沒有安排行程。<button data-edit>編輯行程</button></p>'
   :xs.length?start+xs.map(row).join(''):'<p class="aempty">這一天還沒有安排。<button data-edit>編輯行程</button></p>'
 }
 function draw(){
  if(!map)return
  layer.clearLayers()
  const one=tripDay>=0
  all.forEach((d,i)=>{
   if(one&&i!==tripDay)return
   const placed=d.filter(s=>s.placed),line=[[hotel.lat,hotel.lng],...placed.map(s=>[s.lat,s.lng])]
   if(placed.length){
    L.polyline(line,{color:'#fff',weight:one?8:6,opacity:.9,interactive:false}).addTo(layer)
    L.polyline(line,{color:tripTones[i],weight:one?4:3,opacity:one?.9:.7,dashArray:one?null:'6 6',interactive:false}).addTo(layer)
   }
   placed.forEach(s=>{
    s.marker=L.marker([s.lat,s.lng],{title:dayName(i)+' 第 '+s.n+' 站 · '+s.x.name,riseOnHover:true,zIndexOffset:500,icon:L.divIcon({html:badge(s)+(one?'<em>'+safe(s.x.name)+'</em>':''),className:'tpin',iconSize:null})})
     .on('click',()=>focus(s)).addTo(layer)
   })
  })
 }
 function pick(i){
  tripDay=i
  root.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.day===i))
  root.querySelector(`[data-day="${i}"]`)?.scrollIntoView({inline:'nearest',block:'nearest'})
  state(peek());draw();list();fit()
 }
 root.querySelectorAll('[data-day]').forEach(b=>{
  const i=+b.dataset.day,n=i<0?all.flat().length:all[i].length
  b.querySelector('em').textContent=n||'—'
 })
 root.querySelector('.akinds').onclick=e=>{const b=e.target.closest('[data-day]');if(b)pick(+b.dataset.day)}
 root.querySelector('.aback').onclick=()=>go('home')
 root.querySelector('.tedit').onclick=()=>go('plan')
 document.querySelectorAll('.mapSwitch button').forEach((b,i)=>b.onclick=()=>{atlasTrip=!!i;go('map')})
 toggle.onclick=()=>state(sheet.dataset.state==='list'?'peek':'list')
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.stop)focus(all.flat().find(s=>s.key===b.dataset.stop))
  else if(b.dataset.pick)pick(+b.dataset.pick)
  else if(b.hasAttribute('data-hotel'))focusHotel()
  else if(b.hasAttribute('data-edit'))go('plan')
 }
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||sheet.dataset.state===peek())return
  e.stopPropagation();state(peek());toggle.focus()
 })
 let y0=null
 sheet.addEventListener('touchstart',e=>{y0=e.target.closest('.amatches')&&box.scrollTop>0?null:e.touches[0].clientY},{passive:true})
 sheet.addEventListener('touchend',e=>{
  if(y0==null||wide.matches)return
  const dy=e.changedTouches[0].clientY-y0;y0=null
  if(dy<-40&&sheet.dataset.state==='peek')state('list')
  else if(dy>40&&sheet.dataset.state!=='peek')state('peek')
 },{passive:true})
 if(window.L){
  map=L.map('osakaMap',{maxZoom:19,minZoom:10,zoomControl:false})
  map.attributionControl.setPrefix(false)
  const Tools=L.Control.extend({onAdd(){
   const d=L.DomUtil.create('div','atools')
   d.innerHTML='<button class="ahotelbtn" aria-label="顯示住宿">'+atlasGlyph.bed+'</button><button data-fit aria-label="顯示整條路線"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button data-z="1" aria-label="放大">+</button><button data-z="-1" aria-label="縮小">−</button>'
   L.DomEvent.disableClickPropagation(d)
   d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)map.setZoom(map.getZoom()+ +b.dataset.z);else if(b.hasAttribute('data-fit')){state(peek());fit()}else focusHotel()}
   return d
  }})
  new Tools({position:'bottomright'}).addTo(map)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
  map.on('click',()=>state(peek()))
  layer=L.layerGroup().addTo(map)
  hotel.marker=L.marker([hotel.lat,hotel.lng],{title:'住宿 · '+HOTEL.name,zIndexOffset:-500,icon:L.divIcon({html:'<span><b>'+atlasGlyph.bed+'</b>住宿</span>',className:'ahome',iconSize:null})})
   .on('click',focusHotel).addTo(map)
  map.setView([hotel.lat,hotel.lng],13,{animate:false})
  const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}))
  observer.observe(map.getContainer())
  const relayout=()=>{state(peek());map.invalidateSize({pan:false})}
  wide.addEventListener('change',relayout)
  disposeAtlas=()=>{observer.disconnect();wide.removeEventListener('change',relayout);map.remove();disposeAtlas=()=>{}}
 }else $('#osakaMap').hidden=true
 pick(tripDay)
 if(asked)focus(asked)
}
