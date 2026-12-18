// 地圖分類：與 places.md 的 10 個類型相同，依筆數排序；[顏色, 圖示路徑, 完整名稱]
const atlasKinds={
 '全部':['#202928','M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z','全部收藏'],
 '居酒屋':['#b32864','M3 4h18l-9 10zM12 14v7M7 21h10M7 8h10','居酒屋・燒鳥・串炸・酒吧'],
 '洋食':['#d35400','M4 11q0-6 8-6t8 6zM3 15h18M5 18h14v1q0 2-2 2H7q-2 0-2-2z','洋食・漢堡・咖哩・蛋包飯'],
 '購物':['#7847b2','M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4','購物・古著・市場'],
 '燒肉':['#9b1c1c','M4 11h16a8 8 0 0 1-16 0zM8 4q1 1.5 0 3.5M12 3q1 1.5 0 3.5M16 4q1 1.5 0 3.5M8 18l-2 3M16 18l2 3','燒肉・鍋物・肉料理'],
 '定食小吃':['#5f7a1a','M4 3v6q0 3 3 3t3-3V3M7 3v18M19 21V3q-5 3-5 11h5','定食・小吃・輕食・其他料理'],
 '拉麵':['#a87600','M3 12h18c0 5-4 8-9 8s-9-3-9-8zM9 9l6-6M13 9l6-5','拉麵・麵食'],
 '咖啡甜點':['#91552e','M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2','咖啡・甜點・麵包'],
 '壽司':['#176ac0','M2 12q5-7 13-3l5-4v14l-5-4q-8 4-13-3zM8 11v.01','壽司・海鮮・鰻魚'],
 '景點':['#08795c','M2 5q10 2 20 0M4 10h16M8 6 6 21M16 6l2 15M12 6v4','景點・特色體驗'],
 '便利商店':['#64748b','M3 9l2-5h14l2 5zM5 9v11h14V9M10 20v-5h4v5','便利商店・圖釘']
}
function atlasIcon(k){
 return `<i style="--tone:${atlasKinds[k][0]}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${atlasKinds[k][1]}"/></svg></i>`
}
const placeUrl=p=>'https://www.google.com/maps?'+(p.cid?'cid='+p.cid:'q='+p.lat+','+p.lng)
let atlasTrip=false, disposeAtlas=()=>{}
const atlasGlyph={
 locate:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
 close:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 bed:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19V5M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6"/><circle cx="6.5" cy="11" r="1.6"/></svg>',
 map:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></svg>',
 list:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
 back:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg>'
}
function mapPage(){
 if(atlasTrip)return tripPage()
 const bar='<div class="mapSwitch"><button aria-pressed="true">收藏地圖</button><button aria-pressed="false">行程與住宿</button></div>'
 return bar+(`
 <div id="atlas">
  <div class="ahead">
  <div class="afilter"><button class="aback" aria-label="返回首頁">${atlasGlyph.back}</button>
   <input type="search" placeholder="搜尋店名、商圈、料理" aria-label="搜尋收藏" enterkeyhint="search">
   <select aria-label="收藏來源"><option value="">全部清單</option><option>喜愛</option><option>想去</option><option>旅遊</option></select>
  </div>
  <div class="akinds" role="group" aria-label="地點分類">${Object.keys(atlasKinds).map(k=>`<button style="--tone:${atlasKinds[k][0]}" aria-pressed="${k==='全部'}" data-kind="${k}" title="${atlasKinds[k][2]}">${atlasIcon(k)}${k}<em></em></button>`).join('')}</div>
  </div>
  <div id="osakaMap" aria-label="大阪收藏互動地圖"></div>
  <div class="abrowse" aria-label="收藏清單，依商圈分組"></div>
  <div class="aveil"></div>
  <button class="aview" aria-label="切換清單或地圖"></button>
  <section class="asheet" data-state="peek" aria-label="收藏清單">
   <div class="agrip" aria-hidden="true"></div>
   <div class="astatus"><button class="alist" aria-expanded="false"><b aria-live="polite"></b><small></small></button><button class="areset" hidden>清除篩選</button></div>
   <div class="acard" hidden></div>
   <div class="amatches" aria-label="地圖範圍內的收藏"></div>
  </section>
 </div>`)
}
function mountAtlas(){
 document.querySelectorAll('.mapSwitch button').forEach((b,i)=>b.onclick=()=>{atlasTrip=!!i;go('map')})
 if(atlasTrip)return mountTrip()
 const root=$('#atlas'),box=root.querySelector('.amatches'),input=root.querySelector('input'),source=root.querySelector('select')
 const sheet=root.querySelector('.asheet'),toggle=root.querySelector('.alist'),card=root.querySelector('.acard'),reset=root.querySelector('.areset')
 const head=root.querySelector('.ahead'),wide=matchMedia('(min-width:740px)')
 const points=osakaPlaces.map(([name,lat,lng,cid,area,type,list,kind],i)=>({name,lat,lng,cid,area,type,list,kind,i}))
 let kind='全部',active=null,filtered=points,map,group,failed=false,me=null
 let view=(()=>{try{return localStorage.getItem('osaka-ui-places-view')}catch{}})()||'list'
 const shelf=root.querySelector('.abrowse'),viewBtn=root.querySelector('.aview')
 const hotel={name:HOTEL.name,lat:HOTEL.lat,lng:HOTEL.lng,hotel:true}
 const url=placeUrl
 const route=p=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(HOTEL.address)+'&destination='+p.lat+','+p.lng+'&travelmode=transit'
 // peek：只露出摘要；list：展開清單；card：顯示選定地點
 function state(s){
  if(s!=='card'&&active)select(null)
  sheet.dataset.state=s
  toggle.setAttribute('aria-expanded',s==='list')
  card.hidden=s!=='card'
  if(view==='list'&&s!=='card')browse()
 }
 const expand=open=>state(open?'list':'peek')
 // 地圖可見區域：扣掉上方搜尋列與下方面板（桌面為左側面板）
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
 function select(p){
  active?.marker?.getElement()?.classList.remove('on')
  active=p
  p?.marker?.getElement()?.classList.add('on')
 }
 function focus(p){
  if(p.hotel)return focusHotel()
  card.innerHTML=`<div class="ctitle">${atlasIcon(p.kind)}<div><strong>${safe(p.name)}</strong><small>${safe(p.area)} · ${safe(p.type)}</small></div><button class="cclose" aria-label="關閉地點">${atlasGlyph.close}</button></div>
   <div class="ctags"><span style="--tone:${atlasKinds[p.kind][0]}">${atlasKinds[p.kind][2]}</span><span>${safe(p.list)}清單</span>${window.L?'<span>距住宿 '+dist(hotel,p)+'</span>':''}${me?'<span>距離你 '+dist(me,p)+'</span>':''}</div>
    <div class="cplan"><small>加入行程 · 點日期加入，再點一次取消</small>${dayChips(placeKey(p.cid))}</div>
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="${route(p)}">從住宿搭車前往 ↗</a><a target="_blank" rel="noopener" href="${url(p)}">Google Maps ↗</a></div>
   <button class="conmap" data-onmap="${p.i}">在地圖上看位置 →</button>`
  open(p,16)
 }
 function open(p,z){
  card.querySelector('.cclose').onclick=()=>state(wide.matches?'list':'peek')
  state('card');select(p)
  if(map)center(p,Math.max(map.getZoom(),z))
  list()
  card.querySelector('.cclose').focus({preventScroll:true})
 }
 // 住宿：固定顯示，不受分類與搜尋影響
 function focusHotel(){
  const near=points.filter(p=>meters(hotel,p)<=600).length
  card.innerHTML=`<div class="ctitle"><i class="ihotel">${atlasGlyph.bed}</i><div><strong>${safe(HOTEL.name)}</strong><small>${safe(HOTEL.address)}</small></div><button class="cclose" aria-label="關閉住宿">${atlasGlyph.close}</button></div>
   <div class="ctags"><span class="thotel">住宿 · ${safe(HOTEL.nights)}</span><span>附近 600 m 內有 ${near} 個收藏</span></div>
   <div class="cact"><a class="primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${hotel.lat},${hotel.lng}&travelmode=transit">從目前位置回住宿 ↗</a><a target="_blank" rel="noopener" href="${safe(HOTEL.link)}">Google Maps ↗</a></div>`
  open(hotel,15)
 }
 const meters=(a,p)=>L.latLng(a.lat,a.lng).distanceTo([p.lat,p.lng])
 function dist(a,p){
  const d=meters(a,p)
  return d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km'
 }
 function list(){
  const bounds=map?.getBounds(),mid=map?.getCenter()
  const visible=filtered.filter(p=>!bounds||bounds.contains([p.lat,p.lng]))
  // 範圍內依距離畫面中心排序，選定的地點排第一
  if(mid)visible.sort((a,b)=>(active===b)-(active===a)||mid.distanceTo([a.lat,a.lng])-mid.distanceTo([b.lat,b.lng]))
  const label=kind==='全部'?'收藏':kind
  toggle.querySelector('b').textContent=(map?'這一帶有 ':'共 ')+visible.length+' 個'+label
  toggle.querySelector('small').textContent=!filtered.length?'沒有符合的收藏，換個關鍵字試試':!visible.length?'縮小地圖，或點開看全部 '+filtered.length+' 個位置':visible.length<filtered.length?'符合條件共 '+filtered.length+' 個 · 移動地圖更新':'點開查看清單'
  box.innerHTML=visible.map(p=>`<div class="arow ${active===p?'chosen':''}">${atlasIcon(p.kind)}<button data-point="${p.i}"><span>${safe(p.name)}</span><small>${safe(p.area)} · ${safe(p.type)}${!window.L?'':me?' · 距你 '+dist(me,p):' · 距住宿 '+dist(hotel,p)}</small></button><a target="_blank" rel="noopener" aria-label="在 Google Maps 開啟 ${safe(p.name)}" href="${url(p)}">↗</a></div>`).join('')||'<p class="aempty">'+(filtered.length?'這一帶沒有符合的收藏。<button data-fit>看全部 '+filtered.length+' 個位置</button>':'沒有符合的收藏，換個關鍵字或<button data-clear>清除篩選</button>')+'</p>'
  box.scrollTop=0
 }
 function fit(){
  if(!map||!filtered.length)return
  const f=free(),c=map.getSize()
  map.fitBounds(group.getBounds(),{maxZoom:16,paddingTopLeft:[f.left+16,f.top+16],paddingBottomRight:[c.x-f.right+16,c.y-f.bottom+16],animate:false})
 }
 function filter(initial=false){
  if(active)state(wide.matches?'list':'peek')
  const word=input.value.trim().toLowerCase()
  const base=points.filter(p=>(!source.value||source.value===p.list)&&[p.name,p.area,p.type,atlasKinds[p.kind][2]].join(' ').toLowerCase().includes(word))
  filtered=base.filter(p=>kind==='全部'||p.kind===kind)
  root.querySelectorAll('[data-kind]').forEach(b=>{const n=b.dataset.kind==='全部'?base.length:base.filter(p=>p.kind===b.dataset.kind).length;b.querySelector('em').textContent=n;b.disabled=!n&&b.dataset.kind!==kind})
  reset.hidden=kind==='全部'&&!word&&!source.value
  if(map){
   group.clearLayers()
   filtered.forEach(p=>group.addLayer(p.marker))
   if(initial)map.setView([34.672,135.503],wide.matches?14:13,{animate:false})
   else fit()
  }
  list();browse()
 }
 // 清單模式：依商圈分組，排進行程的排前面；點一列開地點卡片
 const planned=p=>days.flatMap(d=>(data.plan[d]||[]).includes(placeKey(p.cid))?[d.split(' ')[0]]:[])
 function browse(){
  if(view!=='list')return
  const groups={}
  filtered.forEach(p=>(groups[p.area]||=[]).push(p))
  const areas=Object.keys(groups).sort((a,b)=>groups[b].length-groups[a].length)
  const row=p=>{const on=planned(p);return `<button class="brow" data-point="${p.i}">${atlasIcon(p.kind)}<span class="bmain"><b>${safe(p.name)}</b><small>${safe(p.type)}${window.L?' · 距住宿 '+dist(hotel,p):''}</small></span>${on.length?'<span class="bday">'+on.map(safe).join(' ')+'</span>':''}</button>`}
  const y=shelf.scrollTop
  shelf.innerHTML=!filtered.length?'<p class="aempty">沒有符合的收藏，換個關鍵字或<button data-clear>清除篩選</button></p>':
   `<div class="bhead"><p>${filtered.length} 個${kind==='全部'?'收藏':safe(kind)} · ${areas.length} 個商圈</p><nav class="bareas" aria-label="跳到商圈">${areas.map((a,k)=>`<button data-area="${k}">${safe(a)}<em>${groups[a].length}</em></button>`).join('')}</nav></div>`+
   areas.map((a,k)=>`<section class="bgrp" id="barea${k}"><h3>${safe(a)}<em>${groups[a].length}</em></h3>${groups[a].sort((x,z)=>(planned(z).length>0)-(planned(x).length>0)).map(row).join('')}</section>`).join('')
  shelf.scrollTop=y
 }
 function setView(v){
  view=v;try{localStorage.setItem('osaka-ui-places-view',v)}catch{}
  root.classList.toggle('browse',v==='list')
  viewBtn.innerHTML=v==='list'?atlasGlyph.map+'地圖':atlasGlyph.list+'清單'
  if(v==='map'){map?.invalidateSize({pan:false});if(sheet.dataset.state!=='card')state(wide.matches?'list':'peek');list()}
  else if(sheet.dataset.state!=='card')state('peek')
 }
 viewBtn.onclick=()=>setView(view==='list'?'map':'list')
 shelf.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.point)focus(points[+b.dataset.point])
  else if(b.dataset.area){const g=shelf.querySelector('#barea'+b.dataset.area);shelf.scrollTo({top:g.offsetTop-shelf.querySelector('.bhead').offsetHeight,behavior:'smooth'})}
  else if(b.hasAttribute('data-clear'))clear()
 }
 root.querySelector('.aveil').onclick=()=>state('peek')
 card.addEventListener('click',e=>{const b=e.target.closest('[data-onmap]');if(b){const p=points[+b.dataset.onmap];setView('map');focus(p)}})
 const choose=k=>{kind=k;root.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===k))}
 root.querySelector('.akinds').onclick=e=>{
  const b=e.target.closest('[data-kind]')
  if(b){choose(b.dataset.kind===kind&&kind!=='全部'?'全部':b.dataset.kind);filter();b.scrollIntoView({inline:'nearest',block:'nearest'})}
 }
 toggle.onclick=()=>expand(sheet.dataset.state!=='list')
 root.querySelector('.aback').onclick=()=>go('home')
 const clear=()=>{choose('全部');input.value=source.value='';filter()}
 reset.onclick=clear
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(b?.dataset.point)focus(points[+b.dataset.point])
  else if(b?.hasAttribute('data-fit'))fit()
  else if(b?.hasAttribute('data-clear'))clear()
 }
 let typing
 input.oninput=()=>{clearTimeout(typing);typing=setTimeout(filter,180)}
 input.onkeydown=e=>{if(e.key==='Enter'){input.blur();if(filtered.length===1)focus(filtered[0]);else if(filtered.length)expand(true)}}
 source.onchange=()=>filter()
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||sheet.dataset.state===(wide.matches?'list':'peek'))return
  e.stopPropagation();state(wide.matches?'list':'peek');toggle.focus()
 })
 // 在面板頂端上下滑動：展開或收合清單
 let y0=null
 sheet.addEventListener('touchstart',e=>{y0=e.target.closest('.amatches')&&box.scrollTop>0?null:e.touches[0].clientY},{passive:true})
 sheet.addEventListener('touchend',e=>{
  if(y0==null||wide.matches)return
  const dy=e.changedTouches[0].clientY-y0;y0=null
  if(dy<-40&&sheet.dataset.state==='peek')expand(true)
  else if(dy>40&&sheet.dataset.state!=='peek')state('peek')
 },{passive:true})
 if(window.L){
  map=L.map('osakaMap',{maxZoom:19,minZoom:10,zoomControl:false,attributionControl:true})
  map.attributionControl.setPrefix(false)
  const Tools=L.Control.extend({onAdd(){
   const d=L.DomUtil.create('div','atools')
   d.innerHTML='<button class="ahotelbtn" aria-label="顯示住宿">'+atlasGlyph.bed+'</button><button class="alocate" aria-label="顯示我的位置">'+atlasGlyph.locate+'</button><button data-z="1" aria-label="放大">+</button><button data-z="-1" aria-label="縮小">−</button>'
   L.DomEvent.disableClickPropagation(d)
   d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)map.setZoom(map.getZoom()+ +b.dataset.z);else if(b.classList.contains('ahotelbtn'))focusHotel();else locate(b)}
   return d
  }})
  new Tools({position:'bottomright'}).addTo(map)
  atlasBase(map,points)
  map.on('click',()=>{if(!wide.matches)state('peek');else if(active)state('list')})
  group=L.featureGroup()
  function sizePins(){
   const z=map.getZoom()
   map.getContainer().style.setProperty('--pin-scale',z<12?'.55':z<14?'.69':z<16?'.84':'1')
  }
  map.on('zoomend',sizePins)
  points.forEach(p=>{
   p.marker=L.marker([p.lat,p.lng],{title:p.name+' · '+p.kind,riseOnHover:true,icon:L.divIcon({html:atlasIcon(p.kind),className:'apin',iconSize:[32,32]})})
    .on('click',()=>focus(p)).on('add',()=>{if(active===p)p.marker.getElement()?.classList.add('on')})
  })
  hotel.marker=L.marker([hotel.lat,hotel.lng],{title:'住宿 · '+HOTEL.name,zIndexOffset:900,keyboard:true,icon:L.divIcon({html:'<span><b>'+atlasGlyph.bed+'</b>住宿</span>',className:'ahome',iconSize:null})})
   .on('click',focusHotel).addTo(map)
  sizePins()
  group.addTo(map)
  map.on('moveend',list)
  const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}))
  observer.observe(map.getContainer())
  let watch=null
  function locate(b){
   if(!navigator.geolocation){toast('這個瀏覽器無法定位');return}
   b.classList.add('busy')
   navigator.geolocation.getCurrentPosition(pos=>{
    b.classList.remove('busy');b.classList.add('on')
    me={lat:pos.coords.latitude,lng:pos.coords.longitude}
    if(!watch)watch=L.layerGroup().addTo(map)
    watch.clearLayers()
    L.circle([me.lat,me.lng],{radius:pos.coords.accuracy,stroke:false,fillColor:'#1a73e8',fillOpacity:.12,interactive:false}).addTo(watch)
    L.circleMarker([me.lat,me.lng],{radius:7,color:'#fff',weight:3,fillColor:'#1a73e8',fillOpacity:1,interactive:false}).addTo(watch)
    map.setView([me.lat,me.lng],Math.max(map.getZoom(),15))
    list()
   },()=>{b.classList.remove('busy');toast('無法取得位置，請確認定位權限')},{enableHighAccuracy:true,timeout:10000,maximumAge:60000})
  }
  const relayout=()=>{state(wide.matches?'list':'peek');map.invalidateSize({pan:false})}
  wide.addEventListener('change',relayout)
  disposeAtlas=()=>{observer.disconnect();wide.removeEventListener('change',relayout);map.off('moveend',list);map.remove();disposeAtlas=()=>{}}
 }else $('#osakaMap').hidden=true
 setView(view)
 filter(true)
}
