'use strict';
const HOTEL={id:'hotel',name:'Hotel Vievle Namba South',area:'新世界・天王寺',type:'住宿',address:'大阪市浪速区恵美須西1-4-27',lat:34.655236,lng:135.50365,nights:'1/9 – 1/13 · 4 晚',desc:'1/9 約 22:00 抵達大阪 · 4 人，50㎡ 1LDK',link:'https://www.google.com/maps/search/?api=1&query=Hotel+Vievle+Namba+South+Osaka'};
const raw=[
['chiyo','大阪とんかつ（原千代松）','難波・道頓堀','炸物',1350,2500,1.5,'3.9 地圖','舊紀錄 35–90 分以上','豬排丼 · 並 ¥1,350／5 cm 上 ¥1,850／特上 ¥2,500','大阪市中央区千日前1-1-10','https://maps.app.goo.gl/QH2Hgt7pXsstrjvz9','https://osakatonkatsu.com/shop/dotonbori-honten/'],
['dekasan','Dekasan sandwich','難波・道頓堀','三明治',1000,1000,2,'4.1 地圖','時間待查，小店宜早到','橫膈膜牛排三明治 · 食記價，現價待確認','大阪市中央区瓦屋町3-5-17','https://www.instagram.com/share/EWhRSf0VN','https://dekasanosaka.my.canva.site/'],
['melt','Melt Chocolate','心齋橋','甜點',850,900,2.8,'3.9 地圖','舊紀錄尖峰約 60 分','巧克力飲 · 熱 ¥850／冰 ¥900','大阪市中央区南船場4-7-22','https://www.instagram.com/share/Bm2eovXNZR','https://tabelog.com/osaka/A2701/A270201/27130684/'],
['lamp','Grill Lamp-tei','天滿・谷町','定食',900,1650,5.5,'4.2 原清單','時間待查','日式洋食 · 招牌 A 套餐有炸豬菲力','大阪市北区天神橋4-6-15','https://www.instagram.com/share/EvJ5U6Vm8','https://www.ron-corp.com/lamptei'],
['getsu','月盗','天滿・谷町','定食',1000,1000,3.5,'3.48 食べログ','時間待查，午餐售完即止','玉子燒與牛肉定食','大阪市中央区徳井町1-4-10','https://www.instagram.com/share/EvJ5U6Vm8','https://tabelog.com/osaka/A2701/A270104/27144373/dtlmenu/lunch/'],
];
const sights=[
{id:'tsu',name:'通天閣・新世界',area:'新世界・天王寺',type:'景點',address:'大阪市浪速区恵美須東1-18-6',desc:'住宿周邊散步、商店街',dist:.5},
{id:'castle',name:'大阪城',area:'天滿・谷町',type:'景點',address:'大阪市中央区大阪城1-1',desc:'歷史建築、公園',dist:4},
{id:'parco',name:'心齋橋 PARCO',area:'心齋橋',type:'景點',address:'大阪市中央区心斎橋筋1-8-3',desc:'逛街、選物、餐廳',dist:2.5},
{id:'doto',name:'道頓堀',area:'難波・道頓堀',type:'景點',address:'大阪市中央区道頓堀',desc:'夜景、美食與購物',dist:1.7},
{id:'sky',name:'梅田藍天大廈',area:'梅田・中津',type:'景點',address:'大阪市北区大淀中1-1-88',desc:'現代建築、展望景觀',dist:5.5}
];
// 地點庫：places.js 的 133 筆收藏也能排進行程；與上面 5 家重複的店沿用原本的 id
const placeTwins={'2407154566012963133':'lamp','3354122396634489111':'getsu','5566763727910966840':'chiyo','6568950670422497395':'dekasan'}
const placeKey=cid=>placeTwins[cid]||'g'+cid
let placePool
function pool(){
 if(placePool)return placePool
 if(typeof osakaPlaces==='undefined')return []
 return placePool=osakaPlaces.filter(p=>!placeTwins[p[3]]).map(([name,lat,lng,cid,area,type,list,kind])=>({id:'g'+cid,name,lat,lng,cid,area,type,kind,list,desc:type+' · '+list+'清單',address:'',dist:+Math.hypot((lat-HOTEL.lat)*111,(lng-HOTEL.lng)*91.5).toFixed(1)}))
}
const isSight=x=>sights.includes(x)||['景點','購物'].includes(x?.kind)
const seed=raw.map(r=>({id:r[0],name:r[1],area:r[2],type:r[3],lo:r[4],hi:r[5],dist:r[6],rating:r[7],wait:r[8],desc:r[9],address:r[10],link:r[11],source:r[12]}));
const recommended=['chiyo','getsu','lamp','dekasan','melt'];
const days=['1/9 六','1/10 日','1/11 一','1/12 二','1/13 三','1/14 四','1/15 五'];
const dayNotes=['22:00 抵達大阪，前往住宿休息','午間三明治，傍晚逛道頓堀、吃豬排丼','天滿午餐，下午到梅田看夕陽','谷町午餐、大阪城，傍晚心齋橋購物','新世界周邊散步，後續住宿待確認'];
const draft=()=>Object.fromEntries(days.map((d,i)=>[d,[['hotel'],['dekasan','doto','chiyo'],['lamp','sky'],['getsu','castle','parco','melt'],['tsu']][i]||[]]))
const initial={favorites:[],plan:{},custom:[],pending:[]};
let data;try{data={...initial,...JSON.parse(localStorage.getItem('osaka2027-v1')||'{}')}}catch{data={...initial}}
if(!data.started&&!Object.values(data.plan).flat().length)data.plan=draft()
// Move only the untouched arrival/checkout defaults; keep travelers' own edits.
if(!data.lateArrival){
 const first=data.plan[days[0]],last=data.plan[days[4]]
 if(JSON.stringify(first)==='["hotel","tsu"]'&&JSON.stringify(last)==='["hotel"]'){
  data.plan[days[0]]=['hotel'];data.plan[days[4]]=['tsu']
  if(data.checked?.['0-tsu'])data.checked['4-tsu']=true
 }
 data.lateArrival=true
}
for(const d of days)data.plan[d] ||= []
data.started=true
// 午餐、晚餐分隔線原本存在 osaka-ui-*（只在這台裝置）；改存進行程，分享時一起帶走
if(!data.slots){
 data.slots={}
 for(const d of days)for(const k of ['midday','dinner']){
  let v=null;try{v=localStorage.getItem('osaka-ui-'+k+'-'+d)}catch{}
  if(v)(data.slots[d] ||= {})[k]=v
 }
}
data.votes ||= {}
data.me ||= crypto.randomUUID()
data.votes[data.me] ||= []
persist()
let tab='home',q='',category='全部',area='全部',sort='推薦',mapId='hotel',showFav=false;
const slotGet=(k,d)=>data.slots[d]?.[k]??null
function slotSet(k,d,v){const o=data.slots[d] ||= {};if(v==null)delete o[k];else o[k]=v;persist()}
// 一步復原：存下行程、時段、打勾與票單，操作後的提示可以退回
const snap=()=>JSON.stringify({plan:data.plan,slots:data.slots,checked:data.checked||{},votes:data.votes,guests:data.guests||{},must:data.must||[]})
function restore(t){Object.assign(data,JSON.parse(t));persist();if(tab==='map'&&!atlasTrip)views.paint();else render()}
function undoToast(msg,undo){
 const t=$('#toast')
 t.innerHTML=safe(msg)+' <button class="undo">復原</button>'
 t.classList.remove('off')
 t.querySelector('.undo').onclick=()=>{undo();t.classList.add('off');toast('已復原')}
 clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.add('off'),4500)
}
const $=s=>document.querySelector(s), safe=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function persist(){try{localStorage.setItem('osaka2027-v1',JSON.stringify(data))}catch{toast('裝置儲存空間不足')}}
const foods=()=>[...seed,...data.custom];const all=()=>[HOTEL,...foods(),...sights,...pool()];const byId=id=>all().find(x=>x.id===id);const yen=n=>Math.round(n*.204);
const price=x=>x.lo==null?'待查':x.lo===x.hi?'NT$'+yen(x.lo):'NT$'+yen(x.lo)+'–'+yen(x.hi);
const mapURL=x=>x.id==='chiyo'?x.link:x.cid?'https://www.google.com/maps?cid='+x.cid:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((x.address||x.name)+' 日本');
const directionURL=x=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(HOTEL.address+' 日本')+'&destination='+(x.lat!=null?x.lat+','+x.lng:encodeURIComponent((x.address||x.name)+' 日本'))+'&travelmode=transit';
const srcURL=s=>{try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
function toast(s){let t=$('#toast');t.textContent=s;t.classList.remove('off');clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.add('off'),1800)}
// 網址：每個分頁有自己的 #名稱，返回鍵回到上一個畫面
const ROUTES={today:'today',home:'plan',map:'places',vote:'group',plan:'edit',food:'food',stay:'stay',saved:'saved',settings:'settings'}
function setRoute(t,replace){
 const h='#'+(t==='home'&&typeof views!=='undefined'?views.dayHash():ROUTES[t])
 if(location.hash!==h)history[replace?'replaceState':'pushState'](null,'',h)
}
function go(t,opt={}){if(t!=='map')atlasTrip=false;tab=t;q='';category='全部';area='全部';showFav=false;render();$('#dbody').scrollTop=0;if(!opt.silent)setRoute(t,opt.replace)}
function toggleFav(id){const i=data.favorites.indexOf(id);if(i>=0)data.favorites.splice(i,1);else data.favorites.push(id);persist();render();toast(i>=0?'已移除收藏':'已收藏')}
function foodCard(x){
 const id=safe(x.id),fav=data.favorites.includes(x.id)
 return `<article class="dish">
 <div class="dishline"><span>${safe(x.area)}　/　${safe(x.type)}</span><button class="fav" aria-label="收藏 ${safe(x.name)}" aria-pressed="${fav}" data-action="fav" data-id="${id}">${fav?'♥':'♡'}</button></div>
 <button class="dishname" data-action="detail" data-id="${id}">${safe(x.name)} <span>›</span></button>
 <div class="dishdesc">${safe(x.desc)}</div>
 <div class="dishline"><strong>${price(x)} <small>／人</small></strong><span>${x.dist==null?'':'距住宿 '+x.dist+' km'}</span></div>
 <div class="dishline">${voteButton(x)}<button class="readmeal" data-action="detail" data-id="${id}">${recommended.includes(x.id)?'食記與詳情':'查看詳情'} ↗</button><button class="readmeal" data-action="addplan" data-id="${id}">＋行程</button></div>
 </article>`
}
function section(title,more=''){return '<div class="sectionTitle"><h2>'+title+'</h2>'+more+'</div>'}
function planCount(){return Object.values(data.plan).reduce((n,a)=>n+a.length,0)}
function stay(){
 const stays=[
  {name:HOTEL.name,date:HOTEL.nights,info:'4 人 · 50 m² · 1LDK',address:HOTEL.address,url:mapURL(HOTEL)},
  {name:'第二間飯店',date:'日期待確認',info:'飯店名稱與地址待補'}
 ]
 return '<div class="lodgings">'+stays.map((h,i)=>`
  <article class="lodging">
   <div class="staydate"><span>0${i+1}</span>${safe(h.date)}</div>
   <h2>${safe(h.name)}</h2>
   <p>${safe(h.info)}</p>
   ${h.address?`<a href="${safe(h.url)}" target="_blank" rel="noopener">${safe(h.address)} ↗</a>`:''}
  </article>`).join('')+'</div>'
}
function title(t,s){return '<div class="hero"><div class="caps">OSAKA / 2027</div><h1>'+t+'</h1><p>'+s+'</p></div>'}
function filterList(){let a=foods().filter(x=>(!data.cap||(x.hi!=null&&yen(x.hi)<=data.cap))&&(category==='全部'||x.type===category)&&(area==='全部'||x.area===area)&&(!q||[x.name,x.desc,x.area,x.type].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!showFav||data.favorites.includes(x.id)));if(sort==='價格低至高')a.sort((a,b)=>(a.lo??Infinity)-(b.lo??Infinity));if(sort==='距離近至遠')a.sort((a,b)=>(a.dist??Infinity)-(b.dist??Infinity));if(sort==='票分最高')a.sort((a,b)=>score(b.id)-score(a.id));if(sort==='推薦')a.sort((a,b)=>(recommended.includes(a.id)?recommended.indexOf(a.id):99)-(recommended.includes(b.id)?recommended.indexOf(b.id):99));return a}
function food(){
 const opts=(items,v)=>items.map(t=>`<option ${t===v?'selected':''}>${safe(t)}</option>`).join('')
 return `<div class="menuview">
 <div class="menuhead"><h2>美食清單</h2><button data-action="newplace">＋ 新增餐廳</button></div>
 <button class="tally" data-go="vote"><span>四人投票與排餐<small>已選 ${data.votes[data.me].length} 家 · 已收 ${people().length}/4 人</small></span><span>看組合 →</span></button>
 <div class="findmeal"><input type="search" aria-label="搜尋美食" id="search" placeholder="搜尋店名、料理或商圈" value="${safe(q)}"><button id="refine" aria-expanded="${!!data.cap||area!=='全部'}">篩選 ${(data.cap?1:0)+(area!=='全部'?1:0)||'＋'}</button></div>
 <div id="mealfilters" ${data.cap||area!=='全部'?'':'hidden'}><label>商圈<select id="area">${opts(['全部',...new Set(foods().map(x=>x.area))],area)}</select></label>${budget()}</div>
 <div class="filters">${['全部',...new Set(foods().map(x=>x.type))].map(t=>`<button class="pill ${category===t?'active':''}" data-cat="${safe(t)}">${safe(t)}</button>`).join('')}</div>
 <div class="dishline"><small id="count" aria-live="polite"></small><select id="sort" aria-label="排序">${opts(['推薦','票分最高','價格低至高','距離近至遠'],sort)}</select></div>
 <div id="foodGrid"></div><p class="footnote">每人估價按 ¥1 ≈ NT$0.204 換算，距離從第一間飯店起算。</p></div>`
}
document.addEventListener('click',e=>{
 if(e.target.id==='refine'){
 const box=$('#mealfilters')
 box.hidden=!box.hidden
 e.target.setAttribute('aria-expanded',!box.hidden)
 }
 if(e.target.id==='resetMeal'){data.cap=0;persist();go('food')}
})
function refreshFoods(){let a=filterList();$('#foodGrid').innerHTML=a.length?a.map(foodCard).join(''):'<div class="empty">沒有符合條件的餐廳。<button id="resetMeal" class="smallbtn">清除搜尋與預算篩選</button></div>';$('#count').textContent=a.length+' 間餐廳';$('#refine').textContent='篩選 '+((data.cap?1:0)+(area!=='全部'?1:0)||'＋');split()}
const returnLabel='D7 · 週六 1/16 回程'
const flightNote='早餐後 10:00 動身，臨空城 Outlet 視時間選逛，暫按 14:55 起飛規劃，航班待確認。'
function plan(){let list=Object.values(data.plan).flat().map(byId).filter(Boolean),lo=list.reduce((n,x)=>n+(x.lo||0),0),hi=list.reduce((n,x)=>n+(x.hi||0),0);return title('每日行程','長按一站拖曳換順序，往左滑移除；都可以復原。')+'<div class="panel"><div class="muted">已排餐飲預算／人（僅已知價格）</div><div class="budget-total">NT$'+yen(lo)+(hi!==lo?'–'+yen(hi):'')+'</div><div class="muted">四人約 NT$'+yen(lo*4)+'–'+yen(hi*4)+'</div><div class="actions"><button class="smallbtn primary" data-action="draft">套用草案</button><button class="smallbtn" data-action="shareplan">複製行程</button></div></div>'+section('大阪行程')+days.map((d,i)=>{let items=data.plan[d]||[];return '<div class="day-card"><div class="day-head"><div><h3>'+(i?'D'+i+' · ':'抵達 · ')+d+'</h3><small>'+(dayNotes[i]||'自由行程')+'</small></div><button class="smallbtn" data-action="pick" data-day="'+d+'">＋新增</button></div>'+route(items)+(items.length?items.map((id,j)=>{let x=byId(id);return x?'<div class="trip-item" data-day="'+d+'" data-index="'+j+'"><span class="grip" aria-hidden="true"></span><div class="grow"><a target="_blank" rel="noopener" href="'+mapURL(x)+'"><strong>'+safe(x.name)+' ↗</strong></a><div class="muted">'+safe(x.area)+' · '+(x.lo!=null?price(x):x.type)+hoursWarn(x.id,days.indexOf(d))+'</div></div><button data-action="move" data-day="'+d+'" data-index="'+j+'" data-dir="-1" aria-label="上移">↑</button><button data-action="move" data-day="'+d+'" data-index="'+j+'" data-dir="1" aria-label="下移">↓</button><button data-action="remove" data-day="'+d+'" data-index="'+j+'" aria-label="移除">×</button></div>':''}).join(''):'<p class="muted">尚未安排</p>')+'</div>'}).join('')+'<button class="it" data-return>'+returnLabel+' ↗<div class="s">'+flightNote+'</div></button><p class="footnote">草案僅依商圈分組，並非即時交通、營業或排隊驗證。每個地點可開啟導航自行確認。</p>'}
function saved(){let a=foods().filter(x=>data.favorites.includes(x.id));return title('我的收藏','愛心只存在這台裝置，投票可分享給同行朋友。')+'<div class="grid">'+(a.length?a.map(foodCard).join(''):'<div class="empty">尚未收藏餐廳<br><button class="smallbtn" data-go="food">查看美食</button></div>')+'</div>'+section('待確認連結','<button class="smallbtn" data-action="newlink">＋新增</button>')+'<div class="panel">'+(data.pending.length?data.pending.map((p,i)=>'<div class="mini-row"><div class="textgrow"><strong>'+safe(p.name||'待辨識連結')+'</strong><small>等待人工確認店名及資訊</small></div><a class="smallbtn" target="_blank" rel="noopener" href="'+safe(p.url)+'">開啟</a><button class="smallbtn" data-action="del-link" data-index="'+i+'">移除</button></div>').join(''):'<div class="muted">貼上 IG 或 Google Maps 分享連結，保留待查資料。</div>')+'</div><p class="footnote">收藏、行程、新增地點保存在目前瀏覽器；不同手機不會自動同步。</p>'}
function render(){views.paint();views.drawer(tab)}
function modal(html){let m=$('#modal');m.innerHTML='<button class="iconbtn close" data-action="close" aria-label="關閉">×</button>'+html;if(!m.open)m.showModal()}
// 地點詳情：底部面板，日期晶片一點就加入，再點一次取消
function details(id){let x=byId(id);if(!x)return
 const jp=x.lo==null?'':x.lo===x.hi?'¥'+x.lo:'¥'+x.lo+'–'+x.hi
 const meta=[x.rating&&x.rating!=='待查'?'評價（舊紀錄）'+safe(x.rating):'',x.wait&&x.wait!=='待查'?'排隊／預約：'+safe(x.wait):'',x.dist!=null?'距住宿約 '+x.dist+' km（直線粗估）':'',x.address?'地址：'+safe(x.address):''].filter(Boolean).join('<br>')
 modal('<small class="dmeta">'+safe([x.type,x.area,x.list?x.list+'清單':''].filter(Boolean).join(' · '))+'</small><h2>'+safe(x.name)+'</h2>'+(x.lo!=null?'<p class="dprice"><b>'+price(x)+'</b> <small>每人 · '+jp+'</small></p>':'')+(x.desc?'<p>'+safe(x.desc)+'</p>':'')+reviewNote(x)+(meta?'<p class="meta">'+meta+'</p>':'')
 +'<h3 class="dh">加入行程</h3>'+dayChips(id)+hoursBlock(id)+(voteButton(x)?'<h3 class="dh">我的票</h3>'+voteButton(x):'')
 +'<div class="actions"><a class="smallbtn primary" target="_blank" rel="noopener" href="'+goURL(x)+'">導航 ↗</a><a class="smallbtn" target="_blank" rel="noopener" href="'+mapURL(x)+'">Google Maps</a>'+(srcURL(x.link)?'<a class="smallbtn" target="_blank" rel="noopener" href="'+safe(srcURL(x.link))+'">原始分享</a>':'')+(srcURL(x.source)?'<a class="smallbtn" target="_blank" rel="noopener" href="'+safe(srcURL(x.source))+'">資料來源</a>':'')+'</div>')}
const dayTag=i=>(i?'D'+i:'抵達')+' · '+days[i]
function dayChips(id){return '<div class="dchips" role="group" aria-label="加入行程：點日期加入，再點一次取消">'+days.map((d,i)=>{const on=(data.plan[d]||[]).includes(id);return '<button data-addday="'+i+'" data-id="'+safe(id)+'" aria-pressed="'+on+'" aria-label="'+dayTag(i)+'"><small>'+d.split(' ')[1]+'</small>'+d.split(' ')[0].split('/')[1]+'</button>'}).join('')+'</div>'}
function paintChips(id){document.querySelectorAll('[data-addday]').forEach(b=>{if(b.dataset.id===id)b.setAttribute('aria-pressed',(data.plan[days[+b.dataset.addday]]||[]).includes(id))})}
function toggleDay(id,i){
 const d=days[i],a=data.plan[d] ||= [],k=a.indexOf(id),before=snap()
 if(k>=0)a.splice(k,1);else a.push(id)
 persist();paintChips(id)
 if(tab==='map'&&!atlasTrip)views.paint();else render()
 undoToast(k>=0?'已從 '+dayTag(i)+' 移除':'已加入 '+dayTag(i),()=>{restore(before);paintChips(id)})
}
function chooseDay(id){let x=byId(id);if(!x)return;modal('<h2>安排 '+safe(x.name)+'</h2><p class="muted">點日期加入，再點一次取消。</p>'+dayChips(id)+'<button class="smallbtn full" data-action="close">完成</button>')}
function addPlan(d,id){let a=data.plan[d]||(data.plan[d]=[]);if(a.includes(id)){toast('這天已經有此地點');return}a.push(id);persist();$('#modal').close();if(tab==='map'&&!atlasTrip)views.paint();else render();toast('已加入 '+d)}
function pick(d){modal('<h2>'+safe(d)+' 新增地點</h2><div class="form"><label>選擇地點<select id="pickId">'+all().map(x=>'<option value="'+safe(x.id)+'">'+safe(x.area)+'｜'+safe(x.name)+'</option>').join('')+'</select></label><button class="smallbtn primary full" data-action="pick-add" data-day="'+safe(d)+'">加入</button></div>')}
function newLink(){modal('<h2>收藏分享連結</h2><form class="form" id="linkForm"><label>店名或簡短筆記（選填）<input name="name" maxlength="120" placeholder="例如：想吃的拉麵"></label><label>IG、Threads 或地圖網址<input name="url" type="url" required placeholder="https://..."></label><p class="muted">第一版不自動解析連結，先保存為待確認項目。</p><button class="smallbtn primary full" type="submit">儲存連結</button></form>')}
function newPlace(){modal('<h2>新增餐廳</h2><form class="form" id="placeForm"><label>店名<input name="name" required maxlength="100"></label><label>商圈<select name="area">'+['難波・道頓堀','心齋橋','新世界・天王寺','梅田・中津','天滿・谷町','其他大阪'].map(s=>'<option>'+s+'</option>').join('')+'</select></label><label>分類<input name="type" required placeholder="例如：壽司"></label><label>日幣最低預算（選填）<input name="lo" type="number" min="0" max="1000000"></label><label>地址<input name="address" required></label><label>原始連結（選填）<input name="link" type="url"></label><label>筆記<textarea name="desc" rows="2"></textarea></label><button class="smallbtn primary full" type="submit">新增至資料庫</button></form>')}
// 分享內容：行程、午晚餐分隔、傳送者暱稱
const tripPayload=()=>({v:2,by:data.nick||'',plan:days.map(d=>data.plan[d]||[]),slots:days.map(d=>data.slots[d]||{}),hours:data.hours})
function shareText(){return location.href.split('#')[0]+'#plan='+encodeURIComponent(JSON.stringify(tripPayload()))+'\n'+'大阪旅程 2027 · 1/9 22:00 抵達大阪\n'+returnLabel+' '+flightNote+'\n住宿：'+HOTEL.name+'\n'+days.map(d=>d+'：'+(data.plan[d]||[]).map(id=>byId(id)?.name).filter(Boolean).join('、')).join('\n')}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast('已複製')}catch{modal('<h2>複製分享內容</h2><textarea readonly style="width:100%;height:190px">'+safe(s)+'</textarea>')}}
async function shareTrip(){if(navigator.share){try{await navigator.share({title:'大阪旅程 2027',text:shareText()});return}catch(e){if(e.name==='AbortError')return}}copyText(shareText())};
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.addday!=null){toggleDay(b.dataset.id,+b.dataset.addday);return}if(b.dataset.tab){go(b.dataset.tab);return}if(b.closest('#bar'))return;if(b.dataset.go){go(b.dataset.go);return}if(b.dataset.cat){category=b.dataset.cat;render();return}if(b.dataset.area){area=b.dataset.area;render();return}let a=b.dataset.action,id=b.dataset.id,d=b.dataset.day,j=Number(b.dataset.index);switch(a){case'fav':toggleFav(id);break;case'detail':details(id);break;case'addplan':chooseDay(id);break;case'close':$('#modal').close();break;case'pick':pick(d);break;case'pick-add':addPlan(d,$('#pickId').value);break;case'move':{let x=data.plan[d],k=j+Number(b.dataset.dir);if(x&&k>=0&&k<x.length){[x[j],x[k]]=[x[k],x[j]];persist();render()}break}case'remove':{const before=snap(),x=byId(data.plan[d][j]);data.plan[d].splice(j,1);persist();render();undoToast('已移除 '+(x?.name||''),()=>restore(before));break}case'draft':{const before=snap();data.plan=draft();persist();render();undoToast('已套用商圈行程草案',()=>restore(before));break}case'shareplan':copyText(shareText());break;case'newlink':newLink();break;case'newplace':newPlace();break;case'del-link':data.pending.splice(j,1);persist();render();break}});
document.addEventListener('input',e=>{if(e.target.id==='search'){q=e.target.value;refreshFoods()}});
document.addEventListener('change',e=>{if(e.target.id==='sort'){sort=e.target.value;refreshFoods()}if(e.target.id==='area'){area=e.target.value;refreshFoods()}});
document.addEventListener('submit',e=>{if(!['linkForm','placeForm'].includes(e.target.id))return;e.preventDefault();let f=Object.fromEntries(new FormData(e.target));if(e.target.id==='linkForm'){let url=srcURL(f.url);if(!url){toast('請輸入有效網址');return}data.pending.push({name:f.name,url})}else{let link=f.link?srcURL(f.link):'';if(f.link&&!link){toast('請輸入有效網址');return}let lo=f.lo===''?null:Number(f.lo);data.custom.push({id:'custom-'+Date.now(),name:f.name,area:f.area,type:f.type,lo,hi:lo,dist:null,desc:f.desc||'自行新增',rating:'待查',wait:'待查',address:f.address,link})}persist();$('#modal').close();render();toast('已儲存')});
function travel(x){return x.dist?'步行約 '+Math.ceil(x.dist*15)+' 分':'時間待查'}
function links(x){
 const ig=x.id==='chiyo'?'https://www.instagram.com/chiyomatsu_osaka/':srcURL(x.link)
 return '<div class="links"><a target="_blank" rel="noopener" href="'+mapURL(x)+'">Google Maps ↗</a>'+(ig?'<a target="_blank" rel="noopener" href="'+safe(ig)+'">'+(ig.includes('instagram.com')?'Instagram':'原連結')+' ↗</a>':'')+'<button data-view="'+safe(x.id)+'">看地圖</button></div>'
}
function route(ids){
 const xs=ids.map(byId).filter(Boolean),cost=xs.reduce((a,x)=>a+(x.hi||0),0)
 const stops=xs.map(x=>x.address)
 if(stops[0]===HOTEL.address)stops.shift()
 const dest=stops.pop()
 return '<div class="links">'+(dest?'<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(HOTEL.address)+'&destination='+encodeURIComponent(dest)+(stops.length?'&waypoints='+encodeURIComponent(stops.slice(0,3).join('|')):'')+'">'+(stops.length>3?'住宿、前三站與終點':'住宿出發路線')+' ↗</a>':'')+(cost?'餐費上限估 NT$'+yen(cost)+'/人':'')+'</div>'
}
function budget(){
 return '<div class="panel money"><label>每人每餐上限（NT$）<input type="number" min="0" inputmode="numeric" placeholder="不限" id="cap" value="'+(data.cap||'')+'"></label><div class="links">'+[200,350,550,0].map(v=>'<button data-limit="'+v+'">'+(v?'$'+v:'不限')+'</button>').join('')+'</div><div class="muted" id="split"></div></div>'
}
function split(){
 if(!$("#split"))return
 document.querySelectorAll('[data-limit]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.limit)===(data.cap||0)))
 $('#split').textContent='依餐點最高價篩選。預算會隨票單分享。'
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('button');if(!b)return
 let {vote,limit,view}=b.dataset
 if(view){$('#modal').close();atlasTrip=true;mapId=view;go('map')}
 if(limit!=null){$('#cap').value=limit==='0'?'':limit;$('#cap').dispatchEvent(new Event('input',{bubbles:true}))}
 if(b.id==='sendVote'){
 const url=location.href.split('#')[0]+'#vote='+data.me+','+data.votes[data.me].join(',')+'~'+encodeURIComponent(JSON.stringify(myPrefs())).replaceAll('~','%7E')
 if(navigator.share)try{await navigator.share({title:'大阪美食票單',url});return}catch(err){if(err.name==='AbortError')return}
 copyText(url)
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='cap'){data.cap=Math.max(0,Math.floor(Number(e.target.value)||0));persist();refreshFoods()}
})
function receive(){
 const h=location.hash
 if(!/^#(plan|vote)=/.test(h))return
 history.replaceState(null,'',location.href.split('#')[0])
 try{
 if(h.startsWith('#vote=')){
 let [rawVote,extra]=h.slice(6).split(/~(?!.*~)/);let [id,...v]=rawVote.split(',');v=v.filter(Boolean)
 if(!/^[a-f0-9-]{36}$/.test(id)||!v.every(x=>recommended.includes(x)))throw Error()
 importBallot(id,v,extra)
 go('vote')
 }else{
 const raw=JSON.parse(decodeURIComponent(h.slice(6)))
 // 舊版連結只有每天的地點清單；新版多了時段與暱稱
 const inc=Array.isArray(raw)?{plan:raw,slots:null,by:''}:raw
 if(!raw||typeof raw!=='object')throw Error()
 inc.by??='';const a=inc.plan
 if(Array.isArray(a)&&a.length===5)a.push(data.plan[days[5]]||[],data.plan[days[6]]||[])
 if(!Array.isArray(a)||a.length!==days.length||!a.every(l=>Array.isArray(l)&&l.length<60&&l.every(x=>typeof x==='string'&&x.length<40)))throw Error()
 if(typeof inc.by!=='string'||inc.by.length>16)throw Error()
 if(inc.slots!=null&&!(Array.isArray(inc.slots)&&inc.slots.length===days.length&&inc.slots.every(o=>o&&typeof o==='object'&&Object.entries(o).every(([k,v])=>['midday','dinner'].includes(k)&&typeof v==='string'&&v.length<50))))throw Error()
 if(inc.hours!=null&&!(typeof inc.hours==='object'&&Object.keys(inc.hours).length<300&&Object.entries(inc.hours).every(([k,h])=>k.length<40&&h&&Array.isArray(h.off)&&h.off.every(n=>Number.isInteger(n)&&n>=0&&n<7)&&(!h.close||/^\d\d:\d\d$/.test(h.close)))))throw Error()
 go('today')
 openMerge(inc)
 }
 persist()
 }catch{toast('分享內容無法讀取')}
}
window.addEventListener('hashchange',receive)
