let atlasTrip=false, disposeAtlas=()=>{}
function mapPage(){
 const bar='<div class="mapSwitch"><button aria-pressed="'+!atlasTrip+'">收藏地圖</button><button aria-pressed="'+atlasTrip+'">行程與住宿</button></div>'
 return bar+(atlasTrip?itineraryMap():`
 <div id="atlas">
  <div class="afilter">
   <input type="search" placeholder="搜尋店名、商圈、料理" aria-label="搜尋收藏">
   <select aria-label="收藏來源"><option value="">所有清單</option><option>喜愛</option><option>想去</option><option>旅遊</option></select>
  </div>
  <div id="osakaMap" aria-label="大阪收藏互動地圖"></div>
  <div class="astatus"><b aria-live="polite"></b><button>顯示全部</button></div>
  <div class="amatches" aria-label="地圖範圍內的收藏"></div>
 </div>`)
}
function mountAtlas(){
 document.querySelectorAll('.mapSwitch button').forEach((b,i)=>b.onclick=()=>{atlasTrip=!!i;go('map')})
 if(atlasTrip)return
 const root=$('#atlas'),box=root.querySelector('.amatches'),count=root.querySelector('b'),input=root.querySelector('input'),source=root.querySelector('select')
 const points=osakaPlaces.map(([name,lat,lng,cid,area,type,list],i)=>({name,lat,lng,cid,area,type,list,i}))
 let active=null,filtered=points, map,group,failed=false
 const focus=p=>{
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
  L.popup({maxWidth:230,minWidth:175,autoPanPadding:[12,12],offset:[0,-9]})
   .setLatLng([p.lat,p.lng]).setContent('<strong>'+safe(p.name)+'</strong><br>'+safe(p.area+' · '+p.type)+'<div class="anav"><a target="_blank" rel="noopener" href="'+url+'">Google Maps ↗</a><a target="_blank" rel="noopener" href="'+nav+'">從住宿出發</a></div>').openOn(map)
 }
 function list(){
  const bounds=map?.getBounds()
  const visible=filtered.filter(p=>!bounds||bounds.contains([p.lat,p.lng]))
  if(active&&visible.includes(active))visible.unshift(...visible.splice(visible.indexOf(active),1))
  count.textContent=(failed?'底圖載入失敗 · ':'')+(map?'範圍內 ':'收藏 ')+visible.length+' / '+filtered.length
  box.innerHTML=visible.map(p=>`<div class="arow ${active===p?'chosen':''}"><button data-point="${p.i}"><span>${safe(p.name)}</span><small>${safe(p.area)} · ${safe(p.type)} · ${p.list}</small></button><a target="_blank" rel="noopener" aria-label="在 Google Maps 開啟 ${safe(p.name)}" href="https://www.google.com/maps?cid=${p.cid}">地圖 ↗</a></div>`).join('')||'<p>'+(filtered.length?'這個範圍沒有收藏，請縮小地圖或顯示全部。':'沒有符合的收藏，請換個關鍵字。')+'</p>'
  box.scrollTop=0
 }
 function filter(initial=false){
  active=null
  const word=input.value.trim().toLowerCase()
  filtered=points.filter(p=>(!source.value||source.value===p.list)&&[p.name,p.area,p.type].join(' ').toLowerCase().includes(word))
  if(map){
   map.closePopup()
   group.clearLayers()
   group.addLayers(filtered.map(p=>p.marker))
   if(initial)map.setView([34.677,135.503],12,{animate:false})
   else if(filtered.length)map.fitBounds(group.getBounds(),{maxZoom:17,padding:[26,26],animate:false})
  }
  list()
 }
 if(window.L&&L.markerClusterGroup){
  map=L.map('osakaMap',{maxZoom:19,minZoom:6,zoomControl:false,attributionControl:true})
  map.attributionControl.setPrefix(false)
  L.control.zoom({position:'bottomright'}).addTo(map)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'})
    .on('tileerror',()=>{if(!failed){failed=true;list()}}).on('tileload',()=>{if(failed){failed=false;list()}}).addTo(map)
  group=L.markerClusterGroup({maxClusterRadius:34,showCoverageOnHover:false,animate:false,iconCreateFunction:g=>L.divIcon({className:'agroup',html:String(g.getChildCount()),iconSize:[36,36]})})
  points.forEach(p=>{
   p.marker=L.marker([p.lat,p.lng],{title:p.name,icon:L.divIcon({className:'apin',iconSize:[32,32]})}).on('click',()=>focus(p))
  })
  map.setView([34.677,135.503],12)
  group.addTo(map)
  map.on('moveend',list)
  const observer=new ResizeObserver(()=>map.invalidateSize({pan:false}))
  observer.observe(map.getContainer())
  disposeAtlas=()=>{observer.disconnect();map.off('moveend',list);map.remove();disposeAtlas=()=>{}}
 }else $('#osakaMap').hidden=true
 box.onclick=e=>{const b=e.target.closest('button[data-point]');if(b)focus(points[+b.dataset.point])}
 input.oninput=source.onchange=()=>filter()
 root.querySelector('.astatus button').onclick=()=>{input.value=source.value='';filter()}
 filter(true)
}
