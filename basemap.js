// 自己畫的大阪示意底圖：環狀線、御堂筋線、主要河道、大阪城與天王寺公園、商圈名稱。
// 不連任何圖磚服務（不需要 API key、離線也能看）。線條位置是大略的經緯度，只用來判斷「在哪一區、離哪站近」；導航交給 Google Maps。
const BASE={
 loop:[[34.7025,135.4959],[34.7052,135.5118],[34.7053,135.5227],[34.6966,135.5345],[34.688,135.5341],[34.6806,135.5332],[34.6735,135.5345],[34.6655,135.53],[34.6585,135.5283],[34.648,135.5225],[34.6466,135.5135],[34.6497,135.501],[34.6567,135.494],[34.663,135.488],[34.6656,135.4796],[34.669,135.462],[34.6827,135.4664],[34.6945,135.48],[34.6973,135.4865],[34.7025,135.4959]],
 midosuji:[[34.7055,135.4983],[34.7025,135.4985],[34.6926,135.5013],[34.6823,135.5003],[34.675,135.5007],[34.6664,135.5009],[34.659,135.498],[34.6479,135.5049],[34.6458,135.5133]],
 rivers:[
  [[34.722,135.452],[34.716,135.47],[34.712,135.49],[34.714,135.505],[34.72,135.52],[34.726,135.535]], // 淀川
  [[34.712,135.523],[34.705,135.5215],[34.697,135.5195],[34.692,135.5165]], // 大川
  [[34.692,135.5165],[34.6935,135.508],[34.6935,135.5],[34.6925,135.49],[34.689,135.481],[34.687,135.4775]], // 堂島川
  [[34.692,135.5165],[34.6905,135.508],[34.6905,135.5],[34.689,135.489],[34.687,135.4775]], // 土佐堀川
  [[34.687,135.4775],[34.678,135.4765],[34.668,135.476],[34.655,135.472],[34.64,135.468]], // 木津川
  [[34.6905,135.5105],[34.6765,135.5105]], // 東橫堀川
  [[34.6765,135.5105],[34.6705,135.5085],[34.6688,135.5045],[34.6688,135.5],[34.6697,135.493],[34.672,135.4855],[34.674,135.4775]] // 道頓堀
 ],
 parks:[
  [[34.6915,135.5225],[34.6905,135.5295],[34.6855,135.531],[34.6815,135.5285],[34.6825,135.5225],[34.687,135.52]], // 大阪城公園
  [[34.6505,135.5075],[34.6505,135.5135],[34.646,135.514],[34.6455,135.5075]] // 天王寺公園
 ],
 stations:[['大阪・梅田',34.7025,135.4972,1],['京橋',34.6966,135.5345,1],['大阪城公園',34.688,135.5341,0],['鶴橋',34.6655,135.53,1],['天王寺',34.6462,135.5124,1],['新今宮',34.6497,135.501,1],['淀屋橋',34.6926,135.5013,0],['本町',34.6823,135.5003,0],['心齋橋',34.675,135.5007,1],['難波',34.6664,135.5009,1],['天滿',34.7052,135.5118,0],['弁天町',34.669,135.462,0],['福島',34.6973,135.4865,0],['大正',34.6656,135.4796,0],['森之宮',34.6806,135.5332,0]],
 water:[['道頓堀',34.6684,135.4975],['大川',34.703,135.5205],['淀川',34.7145,135.48]]
}
function atlasBase(map,places=[]){
 const pane=map.createPane('basePane');pane.style.zIndex=250;pane.style.pointerEvents='none'
 const lp=map.createPane('baseLabels');lp.style.zIndex=350;lp.style.pointerEvents='none'
 const o={pane:'basePane',interactive:false}
 BASE.parks.forEach(p=>L.polygon(p,{...o,className:'bm-park',stroke:false,fillOpacity:1}).addTo(map))
 BASE.rivers.forEach(r=>L.polyline(r,{...o,className:'bm-river',weight:7,lineCap:'round',lineJoin:'round'}).addTo(map))
 L.polyline(BASE.loop,{...o,className:'bm-loop',weight:5,lineJoin:'round'}).addTo(map)
 L.polyline(BASE.midosuji,{...o,className:'bm-midosuji',weight:3,lineJoin:'round'}).addTo(map)
 const label=(t,ll,cls)=>L.marker(ll,{pane:'baseLabels',interactive:false,keyboard:false,icon:L.divIcon({className:'bm-label '+cls,html:'<span>'+safe(t)+'</span>',iconSize:null})}).addTo(map)
 BASE.stations.forEach(([n,lat,lng,big])=>{
  L.circleMarker([lat,lng],{...o,radius:big?4.5:3.5,className:'bm-stn',weight:2,fillOpacity:1}).addTo(map)
  label(n,[lat,lng],'stn'+(big?' big':''))
 })
 BASE.water.forEach(([n,lat,lng])=>label(n,[lat,lng],'water'))
 // 商圈名稱：放在該商圈收藏的中心點（只算市區內、至少 3 個收藏的商圈）
 const areas={}
 places.forEach(p=>{if(p.lat>34.62&&p.lat<34.74&&p.lng>135.44&&p.lng<135.56)(areas[p.area]||=[]).push(p)})
 Object.entries(areas).filter(([a,ps])=>ps.length>=3&&!a.includes('其他')).forEach(([a,ps])=>label(a,[ps.reduce((s,p)=>s+p.lat,0)/ps.length,ps.reduce((s,p)=>s+p.lng,0)/ps.length],'area'))
 const zoomCls=()=>{const c=map.getContainer(),z=map.getZoom();c.classList.toggle('bm-far',z<13);c.classList.toggle('bm-near',z>=15)}
 map.on('zoomend',zoomCls);zoomCls()
 map.attributionControl?.addAttribution('示意底圖，位置為概略')
}
