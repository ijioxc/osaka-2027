// 行程地圖：沿用網站的視覺語言。○ 美食、■ 景點，線代表連續，橘色是選中的那一個
// 座標：餐廳取自 places.js 同一家店；景點為地標位置；心齋橋 PARCO 以心齋橋站直通的位置近似
const tripSpots={
 hotel:[HOTEL.lat,HOTEL.lng],
 chiyo:[34.6682661,135.5052931],dekasan:[34.6697236,135.5118796],lamp:[34.7032611,135.5115382],getsu:[34.6841649,135.5147271],
 tsu:[34.6525,135.5063],castle:[34.687315,135.526201],doto:[34.668726,135.501287],sky:[34.705309,135.490449],parco:[34.6747,135.5011]
}
let tripDay=-1
const tripWeek=i=>days[i].split(' ')[1],tripDate=i=>days[i].split(' ')[0].split('/')[1]
const tripEng=i=>['SUN','MON','TUE','WED','THU','FRI','SAT']['日一二三四五六'.indexOf(tripWeek(i))]
const dayName=i=>(i?'D'+i:'抵達')+' · 週'+tripWeek(i)+'　'+tripDate(i)+' 日'
const tripMono=n=>String(n).padStart(2,'0')
function tripStops(i){
 const xs=(data.plan[days[i]]||[]).map(byId).filter(x=>x&&x!==HOTEL)
 return xs.map((x,j)=>{
  const c=tripSpots[x.id]||(x.lat!=null?[x.lat,x.lng]:null)
  return {x,i,j,n:j+1,of:xs.length,key:i+'-'+x.id,sight:isSight(x),lat:c?.[0],lng:c?.[1],placed:!!c,done:!!data.checked?.[i+'-'+x.id]}
 })
}
// 符號：■ 景點、○ 美食、虛線 ○ 未定位；完成的變淡
const tripMark=s=>`<span class="tmk ${s.sight?'sq':''} ${s.placed?'':'off'} ${s.done?'done':''}" aria-hidden="true"></span>`
function tripPage(){
 return `<div class="mapSwitch"><button aria-pressed="false">收藏地圖</button><button aria-pressed="true">行程與住宿</button></div>
 <div id="atlas" class="trip">
  <div class="ahead">
   <div class="ttop"><span>行程路線</span><button class="aback">關閉 ×</button></div>
   <div class="tweek" role="group" aria-label="選擇日期">
    <button data-day="-1" aria-pressed="${tripDay<0}" aria-label="全程">週</button>
    ${days.map((d,i)=>`<button data-day="${i}" aria-pressed="${tripDay===i}" aria-label="${dayName(i)}"><span>${tripWeek(i)}</span><small>${tripDate(i)}</small></button>`).join('')}
   </div>
   <div class="tsub" aria-live="polite"></div>
  </div>
  <div id="osakaMap" aria-label="大阪行程地圖"></div>
  <section class="asheet" data-state="peek" aria-label="行程摘要">
   <div class="agrip" aria-hidden="true"></div>
   <div class="tsum"></div>
   <div class="acard" hidden></div>
   <div class="amatches" aria-label="每一站"></div>
   <nav class="tacts"><a class="aroute" target="_blank" rel="noopener">整日路線 ↗</a><button class="alist" aria-expanded="false">每站清單</button><button data-act="plan">編輯行程</button><button data-act="saved">收藏地圖</button></nav>
  </section>
 </div>`
}
function mountTrip(){
 const root=$('#atlas'),sheet=root.querySelector('.asheet'),toggle=root.querySelector('.alist'),card=root.querySelector('.acard'),box=root.querySelector('.amatches'),sum=root.querySelector('.tsum'),routeLink=root.querySelector('.aroute')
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
  toggle.textContent=s==='list'&&!wide.matches?'收合清單':'每站清單'
  card.hidden=s!=='card'
  root.classList.toggle('picking',s==='card')
 }
 function free(){
  const m=map.getContainer().getBoundingClientRect(),h=head.getBoundingClientRect(),s=sheet.getBoundingClientRect()
  const top=h.bottom-m.top+8
  return wide.matches?{top,left:s.right-m.left+8,bottom:m.height-16,right:m.width-64}:{top,left:16,bottom:s.top-m.top-8,right:m.width-64}
 }
 function center(p,z){
  const f=free(),c=map.getSize()
  const pt=map.project([p.lat,p.lng],z).subtract([(f.left+f.right)/2-c.x/2,(f.top+f.bottom)/2-c.y/2])
  map.setView(map.unproject(pt,z),z,{animate:true,duration:.35})
 }
 function fit(){
  if(!map)return
  const pts=[[hotel.lat,hotel.lng],...shown().filter(s=>s.placed).map(s=>[s.lat,s.lng])]
  const f=free(),c=map.getSize()
  map.fitBounds(L.latLngBounds(pts),{maxZoom:15,paddingTopLeft:[f.left+36,f.top+36],paddingBottomRight:[c.x-f.right+36,c.y-f.bottom+36],animate:false})
 }
 function select(s){
  active?.marker?.getElement()?.classList.remove('on')
  active=s
  s?.marker?.getElement()?.classList.add('on')
 }
 const km=s=>{const d=L.latLng(hotel.lat,hotel.lng).distanceTo([s.lat,s.lng]);return d<1000?'約 '+Math.round(d/10)*10+' m':'約 '+(d/1000).toFixed(1)+' km'}
 const where=s=>s.placed?s.lat+','+s.lng:(s.x.address||s.x.name)+' 日本'
 function routeUrl(list){
  const stops=list.map(where),dest=stops.pop()
  return 'https://www.google.com/maps/dir/?api=1&origin='+hotel.lat+','+hotel.lng+'&destination='+encodeURIComponent(dest)+(stops.length?'&waypoints='+encodeURIComponent(stops.join('|')):'')+'&travelmode=transit'
 }
 const short=x=>x.name.replace(/[（(].*$/,'').replace(/^心齋橋 /,'')
 function summary(){
  const xs=shown()
  root.querySelector('.tsub').textContent=tripDay<0?'全程 · '+all.filter(d=>d.length).length+' 天 · '+xs.length+' 站':dayName(tripDay)
  routeLink.hidden=tripDay<0||!xs.length
  if(!routeLink.hidden)routeLink.href=routeUrl(xs)
  if(tripDay<0){
   sum.innerHTML=`<div class="tmeta"><span>全程</span><i></i><span>${days[0].split(' ')[0]} – ${days[days.length-1].split(' ')[0]} · ${xs.length} 站</span></div>
    <h2>每天從住宿出發</h2>
    <div class="trows">${all.map((d,i)=>`<button data-pick="${i}" ${d.length?'':'disabled'}><span><b>${i?'D'+i:'抵達'}</b> ${safe(dayNotes[i]||'尚未安排')}</span><span>${d.length?d.length+' 站':'—'}</span></button>`).join('')}</div>`
   return
  }
  const off=xs.filter(s=>!s.placed).length
  sum.innerHTML=`<div class="tmeta"><span>${tripDay?'D'+tripDay:'抵達'}</span><i></i><span>${days[tripDay].split(' ')[0]} · ${xs.length?xs.length+' 站':'尚未安排'}${off?' · '+off+' 站未定位':''}</span></div>
   <h2>${safe(dayNotes[tripDay]||(xs.length?xs.map(s=>s.x.name).join('、'):'這一天還沒有安排'))}</h2>
   ${xs.length?`<div class="tstrip" style="--n:${xs.length+1}"><span class="tstart"><span class="tmk home" aria-hidden="true"></span><small>住宿</small></span>${xs.map(s=>`<button data-stop="${s.key}" class="${s.placed?'':'off'}">${tripMark(s)}<small>${safe(short(s.x))}</small></button>`).join('')}</div>`:''}`
 }
 function focus(s){
  const day=all[s.i],prev=day[s.j-1],next=day[s.j+1]
  card.innerHTML=`<div class="tmeta"><span class="hot">${tripMono(s.n)} / ${tripMono(s.of)}</span><i></i><span>${tripEng(s.i)} · ${safe(s.x.area)} · ${safe(s.x.type)}</span><button class="cclose">關閉 ×</button></div>
   <h2 class="tname">${safe(s.x.name)}</h2>
   ${s.x.desc?'<p class="tdesc">'+safe(s.x.desc)+'</p>':''}
   <div class="rows">
    ${s.placed&&window.L?'<div><span>距住宿</span><span>'+km(s)+'</span></div>':'<div><span>位置</span><span>地圖上未標，請用 Google Maps</span></div>'}
    ${s.x.lo!=null?'<div><span>每人</span><span>'+price(s.x)+'</span></div>':''}
    <div><span>上一站</span><span>${prev?tripMono(prev.n)+' '+safe(prev.x.name):'住宿出發'}</span></div>
    <div><span>下一站</span><span>${next?tripMono(next.n)+' '+safe(next.x.name)+(next.placed?'':' · 未定位'):'最後一站'}</span></div>
    ${s.done?'<div><span>狀態</span><span>已完成</span></div>':''}
   </div>
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="${directionURL(s.x)}">從住宿搭車前往 ↗</a><a target="_blank" rel="noopener" href="${mapURL(s.x)}">Google Maps ↗</a></div>
   <div class="cnav"><button data-step="-1" ${prev?'':'disabled'}>‹ ${prev?safe(short(prev.x)):'第一站'}</button><button data-step="1" ${next?'':'disabled'}>${next?safe(short(next.x)):'最後一站'} ›</button></div>`
  card.querySelector('.cclose').onclick=()=>state(peek())
  card.querySelector('.cnav').onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;focus(day[s.j+ +b.dataset.step]);const t=card.querySelector(`[data-step="${b.dataset.step}"]`);(t.disabled?card.querySelector('.cclose'):t).focus({preventScroll:true})}
  state('card');select(s)
  if(map&&s.placed)center(s,Math.max(map.getZoom(),15))
  list()
 }
 function focusHotel(){
  const n=all.filter(d=>d.length).length
  card.innerHTML=`<div class="tmeta"><span>住宿</span><i></i><span>${safe(HOTEL.nights)}</span><button class="cclose">關閉 ×</button></div>
   <h2 class="tname">${safe(HOTEL.name)}</h2>
   <p class="tdesc">${safe(HOTEL.address)}</p>
   <div class="rows"><div><span>出發</span><span>${n} 天的路線從這裡開始</span></div></div>
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${hotel.lat},${hotel.lng}&travelmode=transit">從目前位置回住宿 ↗</a><a target="_blank" rel="noopener" href="${safe(HOTEL.link)}">Google Maps ↗</a></div>`
  card.querySelector('.cclose').onclick=()=>state(peek())
  state('card');select(hotel)
  if(map)center(hotel,Math.max(map.getZoom(),15))
 }
 function list(){
  const row=s=>`<div class="arow ${active===s?'chosen':''} ${s.done?'isdone':''}">${tripMark(s)}<button data-stop="${s.key}"><span><em>${tripMono(s.n)}</em>${safe(s.x.name)}</span><small>${safe(s.x.area)} · ${s.x.lo!=null?price(s.x):safe(s.x.type)}${s.placed?'':' · 地圖上未標'}</small></button><a target="_blank" rel="noopener" aria-label="在 Google Maps 開啟 ${safe(s.x.name)}" href="${mapURL(s.x)}">↗</a></div>`
  box.innerHTML=tripDay<0
   ?all.map((d,i)=>d.length?`<h3 class="tday"><button data-pick="${i}">${dayName(i)}</button><small>${d.length} 站</small></h3>`+d.map(row).join(''):'').join('')||'<p class="aempty">還沒有安排行程。</p>'
   :shown().length?shown().map(row).join(''):'<p class="aempty">這一天還沒有安排，到「編輯行程」加入地點。</p>'
 }
 function draw(){
  if(!map)return
  layer.clearLayers()
  const one=tripDay>=0
  all.forEach((d,i)=>{
   if(one&&i!==tripDay)return
   const placed=d.filter(s=>s.placed),line=[[hotel.lat,hotel.lng],...placed.map(s=>[s.lat,s.lng])]
   if(placed.length){
    L.polyline(line,{className:'tcase',weight:6,interactive:false}).addTo(layer)
    L.polyline(line,{className:one?'tline':'tline all',weight:2,interactive:false}).addTo(layer)
   }
   placed.forEach(s=>{
    const label=one?`<em><b>${tripMono(s.n)}</b>${safe(short(s.x))}</em>`:`<em><b>D${i}·${s.n}</b></em>`
    s.marker=L.marker([s.lat,s.lng],{title:dayName(i)+' 第 '+s.n+' 站 · '+s.x.name,riseOnHover:true,zIndexOffset:500,icon:L.divIcon({html:tripMark(s)+label,className:'tpin',iconSize:null})})
     .on('click',()=>focus(s)).addTo(layer)
   })
  })
 }
 function pick(i){
  tripDay=i
  root.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.day===i))
  state(peek());summary();draw();list();fit()
 }
 const counts=all.map(d=>d.length)
 root.querySelectorAll('[data-day]').forEach(b=>{if(+b.dataset.day>=0&&!counts[+b.dataset.day])b.classList.add('empty')})
 root.querySelector('.tweek').onclick=e=>{const b=e.target.closest('[data-day]');if(b)pick(+b.dataset.day)}
 root.querySelector('.aback').onclick=()=>go('home')
 root.querySelector('[data-act="plan"]').onclick=()=>go('plan')
 root.querySelector('[data-act="saved"]').onclick=()=>{atlasTrip=false;go('map')}
 toggle.onclick=()=>state(sheet.dataset.state==='list'&&!wide.matches?'peek':'list')
 sheet.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!sheet.contains(b))return
  if(b.dataset.stop)focus(all.flat().find(s=>s.key===b.dataset.stop))
  else if(b.dataset.pick)pick(+b.dataset.pick)
 })
 // Esc：先收合面板；焦點不在地圖內（例如按鈕重畫後）也一樣
 const onKey=e=>{
  if(e.key!=='Escape'||!root.isConnected||document.querySelector('#modal[open]')||sheet.dataset.state===peek())return
  e.stopPropagation();state(peek());toggle.focus()
 }
 document.addEventListener('keydown',onKey,true)

 let y0=null
 sheet.addEventListener('touchstart',e=>{y0=e.target.closest('.amatches,.tstrip')&&(box.scrollTop>0||e.target.closest('.tstrip'))?null:e.touches[0].clientY},{passive:true})
 sheet.addEventListener('touchend',e=>{
  if(y0==null||wide.matches)return
  const dy=e.changedTouches[0].clientY-y0;y0=null
  if(dy<-40&&sheet.dataset.state==='peek')state('list')
  else if(dy>40&&sheet.dataset.state!=='peek')state('peek')
 },{passive:true})
 if(window.L){
  map=L.map('osakaMap',{maxZoom:19,minZoom:10,zoomControl:false,zoomSnap:.25})
  map.attributionControl.setPrefix(false)
  const Tools=L.Control.extend({onAdd(){
   const d=L.DomUtil.create('div','atools')
   d.innerHTML='<button class="ahotelbtn" aria-label="顯示住宿">'+atlasGlyph.bed+'</button><button data-fit aria-label="顯示整條路線"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button data-z="1" aria-label="放大">+</button><button data-z="-1" aria-label="縮小">−</button>'
   L.DomEvent.disableClickPropagation(d)
   d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)map.setZoom(map.getZoom()+ +b.dataset.z);else if(b.hasAttribute('data-fit')){state(peek());fit()}else focusHotel()}
   return d
  }})
  new Tools({position:'topright'}).addTo(map)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
  map.on('click',()=>state(peek()))
  layer=L.layerGroup().addTo(map)
  hotel.marker=L.marker([hotel.lat,hotel.lng],{title:'住宿 · '+HOTEL.name,zIndexOffset:-500,icon:L.divIcon({html:'<span class="thome">'+atlasGlyph.bed+'</span>',className:'tpin',iconSize:null})})
   .on('click',focusHotel).addTo(map)
  map.setView([hotel.lat,hotel.lng],13,{animate:false})
  const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}))
  observer.observe(map.getContainer())
  const relayout=()=>{state(peek());map.invalidateSize({pan:false})}
  wide.addEventListener('change',relayout)
  disposeAtlas=()=>{document.removeEventListener('keydown',onKey,true);observer.disconnect();wide.removeEventListener('change',relayout);map.remove();disposeAtlas=()=>{}}
 }else{$('#osakaMap').hidden=true;disposeAtlas=()=>{document.removeEventListener('keydown',onKey,true);disposeAtlas=()=>{}}}
 pick(tripDay)
 if(asked)focus(asked)
}
