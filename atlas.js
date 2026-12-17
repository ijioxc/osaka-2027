const atlasKinds={
 '全部':['#202928','M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],
 '美食':['#d34a22','M4 3v6q0 3 3 3t3-3V3M7 3v18M19 21V3q-5 3-5 11h5'],
 '咖啡廳':['#91552e','M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2'],
 '古著':['#7847b2','M8 3q4 6 8 0l6 4-3 5-3-2v11H8V10l-3 2-3-5z'],
 '購物':['#176ac0','M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4'],
 '景點':['#08795c','M2 5q10 2 20 0M4 10h16M8 6 6 21M16 6l2 15M12 6v4'],
 '酒吧':['#b32864','M3 4h18l-9 10zM12 14v7M7 21h10M7 8h10']
}
function atlasIcon(k){
 return `<i style="--tone:${atlasKinds[k][0]}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${atlasKinds[k][1]}"/></svg></i>`
}
function placeKind(t){
 if(/咖啡|甜點|甜甜圈|麵包/.test(t))return '咖啡廳'
 if(t==='古著')return t
 if(/神社|商店街|逛街|市場/.test(t))return '景點'
 if(/酒吧|居酒屋|日本酒|娛樂/.test(t))return '酒吧'
 if(/商店|商家|服飾|鞋店|帽子|飾品|電器|香氛|二手書|雜貨|肉舖/.test(t))return '購物'
 return '美食'
}
let atlasTrip=false, disposeAtlas=()=>{}
function mapPage(){
 const bar='<div class="mapSwitch"><button aria-pressed="'+!atlasTrip+'">收藏地圖</button><button aria-pressed="'+atlasTrip+'">行程與住宿</button></div>'
 return bar+(atlasTrip?itineraryMap():`
 <div id="atlas">
  <div class="ahead">
  <div class="afilter"><button class="aback" aria-label="返回首頁">←</button>
   <input type="search" placeholder="搜尋店名、商圈、料理" aria-label="搜尋收藏">
   <select aria-label="收藏來源"><option value="">所有清單</option><option>喜愛</option><option>想去</option><option>旅遊</option></select>
  </div>
  <div class="akinds" aria-label="地點分類">${Object.keys(atlasKinds).map(k=>`<button style="--tone:${atlasKinds[k][0]}" aria-pressed="${k==='全部'}" data-kind="${k}">${atlasIcon(k)}${k}</button>`).join('')}</div>
  </div>
  <div id="osakaMap" aria-label="大阪收藏互動地圖"></div>
  <section class="asheet"><div class="astatus"><button class="alist" aria-expanded="false"><span>清單 ↑</span> <b aria-live="polite"></b></button><button class="areset">顯示全部</button></div>
  <div class="amatches" aria-label="地圖範圍內的收藏"></div></section>
 </div>`)
}
function mountAtlas(){
 document.querySelectorAll('.mapSwitch button').forEach((b,i)=>b.onclick=()=>{atlasTrip=!!i;go('map')})
 if(atlasTrip)return
 const root=$('#atlas'),box=root.querySelector('.amatches'),count=root.querySelector('b'),input=root.querySelector('input'),source=root.querySelector('select')
 const points=osakaPlaces.map(([name,lat,lng,cid,area,type,list],i)=>({name,lat,lng,cid,area,type,list,i,kind:placeKind(type)}))
 let kind='全部'
 const sheet=root.querySelector('.asheet'),toggle=root.querySelector('.alist')
 function expand(open){
  sheet.classList.toggle('expanded',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.querySelector('span').textContent=open?'收合 ↓':'清單 ↑'
 }
 toggle.onclick=()=>expand(!sheet.classList.contains('expanded'))
 root.querySelector('.aback').onclick=()=>go('home')
 const choose=k=>{
  kind=k
  root.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===k))
 }
 root.querySelector('.akinds').onclick=e=>{
  const b=e.target.closest('[data-kind]')
  if(b){choose(b.dataset.kind);filter();expand(false)}
 }
 let active=null,filtered=points, map,group,failed=false
 const focus=p=>{
  expand(false)
  active=p
  if(map){
   map.setView([p.lat,p.lng],Math.max(map.getZoom(),17),{animate:false})
   show(p)
  }
  list()
 }
 function show(p){
  const url='https://www.google.com/maps?cid='+p.cid
  const nav='https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(HOTEL.address)+'&destination='+p.lat+','+p.lng+'&travelmode=transit'
  L.popup({maxWidth:230,minWidth:175,autoPanPaddingTopLeft:[14,145],autoPanPaddingBottomRight:[14,85],offset:[0,-15]})
   .setLatLng([p.lat,p.lng]).setContent('<strong>'+safe(p.name)+'</strong><br>'+safe(p.area+' · '+p.type)+'<div class="anav"><a target="_blank" rel="noopener" href="'+url+'">Google Maps ↗</a><a target="_blank" rel="noopener" href="'+nav+'">從住宿出發</a></div>').openOn(map)
 }
 function list(){
  const bounds=map?.getBounds()
  const visible=filtered.filter(p=>!bounds||bounds.contains([p.lat,p.lng]))
  if(active&&visible.includes(active))visible.unshift(...visible.splice(visible.indexOf(active),1))
  count.textContent=(failed?'底圖載入失敗 · ':'')+(map?'範圍內 ':'收藏 ')+visible.length+' / '+filtered.length
  box.innerHTML=visible.map(p=>`<div class="arow ${active===p?'chosen':''}">${atlasIcon(p.kind)}<button data-point="${p.i}"><span>${safe(p.name)}</span><small>${safe(p.area)} · ${safe(p.type)} · ${p.list}</small></button><a target="_blank" rel="noopener" aria-label="在 Google Maps 開啟 ${safe(p.name)}" href="https://www.google.com/maps?cid=${p.cid}">地圖 ↗</a></div>`).join('')||'<p>'+(filtered.length?'這個範圍沒有收藏，請縮小地圖或顯示全部。':'沒有符合的收藏，請換個關鍵字。')+'</p>'
  box.scrollTop=0
  if(!visible.length)expand(true)
 }
 function filter(initial=false){
  active=null
  const word=input.value.trim().toLowerCase()
  filtered=points.filter(p=>(kind==='全部'||p.kind===kind)&&(!source.value||source.value===p.list)&&[p.name,p.area,p.type,p.kind].join(' ').toLowerCase().includes(word))
  if(map){
   map.closePopup()
   group.clearLayers()
   group.addLayers(filtered.map(p=>p.marker))
   if(initial)map.setView([34.678,135.503],13,{animate:false})
   else if(filtered.length)map.fitBounds(group.getBounds(),{maxZoom:17,paddingTopLeft:[32,148],paddingBottomRight:[38,106],animate:false})
  }
  list()
 }
 if(window.L&&L.markerClusterGroup){
  map=L.map('osakaMap',{maxZoom:19,minZoom:6,zoomControl:false,attributionControl:true})
  map.attributionControl.setPrefix(false)
  L.control.zoom({position:'bottomright'}).addTo(map)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>'})
    .on('tileerror',()=>{if(!failed){failed=true;list()}}).on('tileload',()=>{if(failed){failed=false;list()}}).addTo(map)
  function clusterBadge(g){
   const colors={}
   for(const m of g.getAllChildMarkers())colors[m.options.tone]=(colors[m.options.tone]||0)+1
   let angle=0
   const stops=Object.entries(colors).map(([color,n])=>color+' '+angle+'deg '+(angle+=360*n/g.getChildCount())+'deg')
   return '<span style="background:conic-gradient('+stops.join(',')+')"><b>'+g.getChildCount()+'</b></span>'
  }
  map.on('click',()=>expand(false))
  group=L.markerClusterGroup({maxClusterRadius:32,showCoverageOnHover:false,animate:false,iconCreateFunction:g=>L.divIcon({className:'agroup',html:clusterBadge(g),iconSize:[36,36]})})
  points.forEach(p=>{
   p.marker=L.marker([p.lat,p.lng],{title:p.name+' · '+p.kind,tone:atlasKinds[p.kind][0],icon:L.divIcon({html:atlasIcon(p.kind),className:'apin',iconSize:[32,32]})}).on('click',()=>focus(p))
  })
  map.setView([34.678,135.503],13)
  group.addTo(map)
  map.on('moveend',list)
  const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}))
  observer.observe(map.getContainer())
  disposeAtlas=()=>{observer.disconnect();map.off('moveend',list);map.remove();disposeAtlas=()=>{}}
 }else $('#osakaMap').hidden=true
 box.onclick=e=>{const b=e.target.closest('button[data-point]');if(b)focus(points[+b.dataset.point])}
 input.oninput=source.onchange=()=>{expand(false);filter()}
 root.querySelector('.areset').onclick=()=>{choose('全部');expand(false);input.value=source.value='';filter()}
 expand(false)
 filter(true)
}
