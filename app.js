'use strict';
const HOTEL={id:'hotel',name:'Hotel Vievle Namba South',area:'新世界・天王寺',type:'住宿',address:'大阪市浪速区恵美須西1-4-27',desc:'1/9 入住 18:00 · 1/13 退房 13:00 · 4 人，50㎡ 1LDK',link:'https://www.google.com/maps/search/?api=1&query=Hotel+Vievle+Namba+South+Osaka'};
const raw=[
['chiyo','大阪とんかつ（原千代松）','難波・道頓堀','炸物',1350,2500,1.5,'3.9 地圖','舊紀錄 35–90 分以上','豬排丼 · 並 ¥1,350／5 cm 上 ¥1,850／特上 ¥2,500','大阪市中央区千日前1-1-10','https://maps.app.goo.gl/QH2Hgt7pXsstrjvz9','https://osakatonkatsu.com/shop/dotonbori-honten/'],
['dekasan','Dekasan sandwich','難波・道頓堀','三明治',2000,3000,2,'4.1 地圖','時間待查，小店宜早到','橫膈膜牛排三明治，價格估算','大阪市中央区瓦屋町3-5-17','https://www.instagram.com/share/EWhRSf0VN','https://dekasanosaka.my.canva.site/'],
['melt','Melt Chocolate','心齋橋','甜點',850,850,2.8,'3.9 地圖','舊紀錄尖峰約 60 分','現刨濃郁熱巧克力','大阪市中央区南船場4-7-22','https://www.instagram.com/share/Bm2eovXNZR','https://tabelog.com/osaka/A2701/A270201/27130684/'],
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
const seed=raw.map(r=>({id:r[0],name:r[1],area:r[2],type:r[3],lo:r[4],hi:r[5],dist:r[6],rating:r[7],wait:r[8],desc:r[9],address:r[10],link:r[11],source:r[12]}));
const recommended=['chiyo','getsu','lamp','dekasan','melt'];
const days=['1/9 六','1/10 日','1/11 一','1/12 二','1/13 三'];
const dayNotes=['18:00 入住，晚間散步看通天閣','午間三明治，傍晚逛道頓堀、吃豬排丼','天滿午餐，下午到梅田看夕陽','谷町午餐、大阪城，傍晚心齋橋購物','整理行李，13:00 前退房'];
const draft=()=>Object.fromEntries(days.map((d,i)=>[d,[['hotel','tsu'],['dekasan','doto','chiyo'],['lamp','sky'],['getsu','castle','parco','melt'],['hotel']][i]]))
const initial={favorites:[],plan:{},custom:[],pending:[]};
let data;try{data={...initial,...JSON.parse(localStorage.getItem('osaka2027-v1')||'{}')}}catch{data={...initial}}
if(!data.started&&!Object.values(data.plan).flat().length)data.plan=draft()
data.started=true
data.votes ||= {}
data.me ||= crypto.randomUUID()
data.votes[data.me] ||= []
persist()
let tab='home',q='',category='全部',area='全部',sort='推薦',mapId='hotel',showFav=false;
const $=s=>document.querySelector(s), safe=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function persist(){try{localStorage.setItem('osaka2027-v1',JSON.stringify(data))}catch{toast('裝置儲存空間不足')}}
const foods=()=>[...seed,...data.custom];const all=()=>[HOTEL,...foods(),...sights];const byId=id=>all().find(x=>x.id===id);const yen=n=>Math.round(n*.204);
const price=x=>x.lo==null?'待查':x.lo===x.hi?'NT$'+yen(x.lo):'NT$'+yen(x.lo)+'–'+yen(x.hi);
const mapURL=x=>x.id==='chiyo'?x.link:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((x.address||x.name)+' 日本');
const directionURL=x=>'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(HOTEL.address+' 日本')+'&destination='+encodeURIComponent((x.address||x.name)+' 日本')+'&travelmode=transit';
const srcURL=s=>{try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
function toast(s){let t=$('#toast');t.textContent=s;t.classList.remove('off');clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.add('off'),1800)}
function go(t){if(t==='home'){trip.reset()}tab=t;q='';category='全部';area='全部';showFav=false;render();window.scrollTo({top:0,behavior:'instant'})}
function toggleFav(id){const i=data.favorites.indexOf(id);if(i>=0)data.favorites.splice(i,1);else data.favorites.push(id);persist();render();toast(i>=0?'已移除收藏':'已收藏')}
function foodCard(x){return '<article class="food-card"><div class="food-top"><span class="category"><i class="dot"></i>'+safe(x.type)+'</span><button class="fav '+(data.favorites.includes(x.id)?'on':'')+'" aria-label="收藏 '+safe(x.name)+'" data-action="fav" data-id="'+safe(x.id)+'">'+(data.favorites.includes(x.id)?'♥':'♡')+'</button></div><div><h3>'+safe(x.name)+'</h3><div class="subtitle">'+safe(x.desc)+'</div></div><div class="price">'+price(x)+'</div><div class="meta"><span class="rating">'+(x.rating==='待查'?'評價待查':'★ '+safe(x.rating)+'（舊紀錄）')+'</span><br>'+safe(x.area)+' · '+(x.dist!=null?'約 '+x.dist+' km':'距離待查')+' · '+travel(x)+'<br>候位：'+safe(x.wait||'待查')+'</div>'+links(x)+'<div class="cardActions">'+voteButton(x)+'<button data-action="detail" data-id="'+safe(x.id)+'">詳情</button><button data-action="addplan" data-id="'+safe(x.id)+'">＋行程</button></div></article>'}
function section(title,more=''){return '<div class="sectionTitle"><h2>'+title+'</h2>'+more+'</div>'}
function hotelHTML(){return '<div class="panel hotel"><div class="hotel-mark">⌂</div><div class="grow"><h3>'+HOTEL.name+'</h3><p>'+HOTEL.desc+'</p><p>'+HOTEL.address+'</p></div><a class="smallbtn" href="'+mapURL(HOTEL)+'" target="_blank" rel="noopener">導航</a></div><details class="panel"><summary>車站、設備與入住資訊</summary><p>今宮戎站、惠美須町站步行約 4 分，大國町站約 10 分。大樓有電梯、網路、空調與浴室乾燥設備。</p><p>入住與退房時間沿用原行程，房型、取鑰匙及寄放行李請以訂房通知為準。</p><a href="https://temco-co.com/list/article/hotel-vievle-namba-south-2/" target="_blank" rel="noopener">查看物業資料 ↗</a></details>'}
function planCount(){return Object.values(data.plan).reduce((n,a)=>n+a.length,0)}
function stay(){return title('住宿資訊','四人同行 · 2027 年 1 月 9 日至 13 日')+hotelHTML()+section('原始分享連結','<button class="smallbtn" data-action="newlink">＋新增連結</button>')+'<div class="panel mini-list">'+[
['千代松 Google 地圖','https://maps.app.goo.gl/QH2Hgt7pXsstrjvz9'],['Dekasan 牛排三明治','https://www.instagram.com/share/EWhRSf0VN'],['Grill Lamp-tei ＋ 月盗','https://www.instagram.com/share/EvJ5U6Vm8'],['Melt Chocolate 熱巧克力','https://www.instagram.com/share/Bm2eovXNZR']
].map(a=>'<div class="mini-row"><div class="symbol">↗</div><div class="textgrow"><strong>'+a[0]+'</strong><small>原始分享</small></div><a class="smallbtn" target="_blank" rel="noopener" href="'+a[1]+'">開啟</a></div>').join('')+'</div><p class="footnote">餐費為參考值，Lamp-tei 和 Dekasan 採原清單預算。價格按 ¥1 ≈ NT$0.204 換算；距離為住宿出發粗估。評價來源不同，不能直接排名。營業與排隊時間須行前再確認。</p>'}
function title(t,s){return '<div class="hero"><div class="caps">OSAKA / 2027</div><h1>'+t+'</h1><p>'+s+'</p></div>'}
function filterList(){let a=foods().filter(x=>(!data.cap||(x.hi!=null&&yen(x.hi)<=data.cap))&&(category==='全部'||x.type===category)&&(area==='全部'||x.area===area)&&(!q||[x.name,x.desc,x.area,x.type].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!showFav||data.favorites.includes(x.id)));if(sort==='價格低至高')a.sort((a,b)=>(a.lo??Infinity)-(b.lo??Infinity));if(sort==='距離近至遠')a.sort((a,b)=>(a.dist??Infinity)-(b.dist??Infinity));if(sort==='推薦')a.sort((a,b)=>(recommended.includes(a.id)?recommended.indexOf(a.id):99)-(recommended.includes(b.id)?recommended.indexOf(b.id):99));return a}
function food(){return title('大阪美食','每人餐費按 ¥1 ≈ NT$0.204 試算。距離由住宿起算，步行按每小時 4 公里估算，搭車請看路線。')+budget()+'<div class="searchbar"><input id="search" placeholder="搜尋餐廳、料理或商圈" value="'+safe(q)+'"><button class="smallbtn primary" data-action="newplace">＋新增</button></div><div class="filters">'+['全部',...new Set(foods().map(x=>x.type))].map(s=>'<button class="pill '+(category===s?'active':'')+'" data-cat="'+safe(s)+'">'+safe(s)+'</button>').join('')+'</div><div class="tools"><select id="area" aria-label="商圈">'+['全部',...new Set(foods().map(x=>x.area))].map(s=>'<option '+(s===area?'selected':'')+'>'+safe(s)+'</option>').join('')+'</select><select id="sort" aria-label="排序">'+['推薦','價格低至高','距離近至遠'].map(s=>'<option '+(s===sort?'selected':'')+'>'+s+'</option>').join('')+'</select><small id="count"></small></div><div class="grid" id="foodGrid"></div><p class="footnote">價位為選定餐點或預算。未確認資料標記待查；點開詳情可查看來源。</p>'}
function refreshFoods(){let a=filterList();$('#foodGrid').innerHTML=a.length?a.map(foodCard).join(''):'<div class="empty">沒有符合條件的餐廳</div>';$('#count').textContent=a.length+' 間';split()}
function mapPage(){let x=byId(mapId)||HOTEL;return title('大阪地圖','選擇地點，查看位置或開啟 Google Maps 路線。')+'<div class="panel"><div class="linkrow"><div class="grow"><strong>'+safe(x.name)+'</strong><p class="muted">'+safe(x.address)+'</p></div><a class="smallbtn primary" href="'+mapURL(x)+'" target="_blank" rel="noopener">Google Maps</a></div><iframe class="map-frame" title="選定地點地圖" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q='+encodeURIComponent((x.address||x.name)+' 日本')+'&amp;z=14&amp;output=embed"></iframe><p class="muted">如地圖無法載入，使用 Google Maps 按鈕。'+(x.id!=='hotel'?' <a target="_blank" rel="noopener" href="'+directionURL(x)+'">從住宿規劃路線</a>':'')+'</p></div>'+section('地點清單')+'<div class="filters">'+['全部',...new Set(all().map(x=>x.area))].map(a=>'<button class="pill '+(area===a?'active':'')+'" data-area="'+safe(a)+'">'+safe(a)+'</button>').join('')+'</div><div class="map-list">'+all().filter(x=>area==='全部'||x.area===area).map(y=>'<div class="map-row '+(y.id===x.id?'active':'')+'"><button class="grow" data-action="selectmap" data-id="'+safe(y.id)+'"><strong>'+safe(y.name)+'</strong><small>'+safe(y.area)+' · '+safe(y.type)+'</small></button><a class="smallbtn" target="_blank" rel="noopener" href="'+mapURL(y)+'">導航</a></div>').join('')+'</div>'}
function plan(){let list=Object.values(data.plan).flat().map(byId).filter(Boolean),lo=list.reduce((n,x)=>n+(x.lo||0),0),hi=list.reduce((n,x)=>n+(x.hi||0),0);return title('每日行程','建議順序可調整，點地名看地圖。時段為原草案建議。')+'<div class="panel"><div class="muted">已排餐飲預算／人（僅已知價格）</div><div class="budget-total">NT$'+yen(lo)+(hi!==lo?'–'+yen(hi):'')+'</div><div class="muted">四人約 NT$'+yen(lo*4)+'–'+yen(hi*4)+'</div><div class="actions"><button class="smallbtn primary" data-action="draft">套用草案</button><button class="smallbtn" data-action="shareplan">複製行程</button></div></div>'+section('1/9 — 1/13')+days.map((d,i)=>{let items=data.plan[d]||[];return '<div class="day-card"><div class="day-head"><div><h3>'+d+'</h3><small>'+dayNotes[i]+'</small></div><button class="smallbtn" data-action="pick" data-day="'+d+'">＋新增</button></div>'+route(items)+(items.length?items.map((id,j)=>{let x=byId(id);return x?'<div class="trip-item"><div class="grow"><a target="_blank" rel="noopener" href="'+mapURL(x)+'"><strong>'+safe(x.name)+' ↗</strong></a><div class="muted">'+safe(x.area)+' · '+(x.lo!=null?price(x):x.type)+'</div></div><button data-action="move" data-day="'+d+'" data-index="'+j+'" data-dir="-1" aria-label="上移">↑</button><button data-action="move" data-day="'+d+'" data-index="'+j+'" data-dir="1" aria-label="下移">↓</button><button data-action="remove" data-day="'+d+'" data-index="'+j+'" aria-label="移除">×</button></div>':''}).join(''):'<p class="muted">尚未安排</p>')+'</div>'}).join('')+'<p class="footnote">草案僅依商圈分組，並非即時交通、營業或排隊驗證。每個地點可開啟導航自行確認。</p>'}
function saved(){let a=foods().filter(x=>data.favorites.includes(x.id));return title('我的收藏','愛心只存在這台裝置，投票可分享給同行朋友。')+ballot()+'<div class="grid">'+(a.length?a.map(foodCard).join(''):'<div class="empty">尚未收藏餐廳<br><button class="smallbtn" data-go="food">查看美食</button></div>')+'</div>'+section('待確認連結','<button class="smallbtn" data-action="newlink">＋新增</button>')+'<div class="panel">'+(data.pending.length?data.pending.map((p,i)=>'<div class="mini-row"><div class="textgrow"><strong>'+safe(p.name||'待辨識連結')+'</strong><small>等待人工確認店名及資訊</small></div><a class="smallbtn" target="_blank" rel="noopener" href="'+safe(p.url)+'">開啟</a><button class="smallbtn" data-action="del-link" data-index="'+i+'">移除</button></div>').join(''):'<div class="muted">貼上 IG 或 Google Maps 分享連結，保留待查資料。</div>')+'</div><p class="footnote">收藏、行程、新增地點保存在目前瀏覽器；不同手機不會自動同步。</p>'}
function render(){
 $('#campus').hidden=tab!=='home'
 $('#app').innerHTML=tab==='home'?'':({stay,food,map:mapPage,plan,saved}[tab])()
 if(tab==='food')refreshFoods()
 trip.render()
}




function modal(html){let m=$('#modal');m.innerHTML='<button class="iconbtn close" data-action="close" aria-label="關閉">×</button>'+html;if(!m.open)m.showModal()}
function details(id){let x=byId(id);if(!x)return;modal('<h2>'+safe(x.name)+'</h2><span class="badge">'+safe(x.area)+'</span><p>'+safe(x.desc)+'</p><div class="price">'+price(x)+'</div><p>日幣：'+(x.lo==null?'待查':x.lo===x.hi?'¥'+x.lo:'¥'+x.lo+'–'+x.hi)+'</p><p class="meta">評價（舊紀錄）：'+safe(x.rating||'待查')+'<br>排隊／預約：'+safe(x.wait||'待查')+'<br>距離住宿：'+(x.dist==null?'待查':'約 '+x.dist+' km（粗估）')+' · '+travel(x)+'<br>地址：'+safe(x.address)+'</p><div class="actions"><a class="smallbtn primary" target="_blank" rel="noopener" href="'+mapURL(x)+'">Google Maps</a><a class="smallbtn" target="_blank" rel="noopener" href="'+directionURL(x)+'">從住宿導航</a>'+(srcURL(x.link)?'<a class="smallbtn" target="_blank" rel="noopener" href="'+safe(srcURL(x.link))+'">原始分享</a>':'')+(srcURL(x.source)?'<a class="smallbtn" target="_blank" rel="noopener" href="'+safe(srcURL(x.source))+'">資料來源</a>':'')+'<button class="smallbtn" data-action="addplan" data-id="'+safe(id)+'">＋行程</button></div>')}
function chooseDay(id){let x=byId(id);if(!x)return;modal('<h2>安排 '+safe(x.name)+'</h2><div class="form"><label>選擇日期<select id="chooseDay">'+days.map(d=>'<option>'+d+'</option>').join('')+'</select></label><button class="smallbtn primary full" data-action="confirm-add" data-id="'+safe(id)+'">加入行程</button></div>')}
function addPlan(d,id){let a=data.plan[d]||(data.plan[d]=[]);if(a.includes(id)){toast('這天已經有此地點');return}a.push(id);persist();$('#modal').close();render();toast('已加入 '+d)}
function pick(d){modal('<h2>'+safe(d)+' 新增地點</h2><div class="form"><label>選擇地點<select id="pickId">'+all().map(x=>'<option value="'+safe(x.id)+'">'+safe(x.area)+'｜'+safe(x.name)+'</option>').join('')+'</select></label><button class="smallbtn primary full" data-action="pick-add" data-day="'+safe(d)+'">加入</button></div>')}
function newLink(){modal('<h2>收藏分享連結</h2><form class="form" id="linkForm"><label>店名或簡短筆記（選填）<input name="name" maxlength="120" placeholder="例如：想吃的拉麵"></label><label>IG、Threads 或地圖網址<input name="url" type="url" required placeholder="https://..."></label><p class="muted">第一版不自動解析連結，先保存為待確認項目。</p><button class="smallbtn primary full" type="submit">儲存連結</button></form>')}
function newPlace(){modal('<h2>新增餐廳</h2><form class="form" id="placeForm"><label>店名<input name="name" required maxlength="100"></label><label>商圈<select name="area">'+['難波・道頓堀','心齋橋','新世界・天王寺','梅田・中津','天滿・谷町','其他大阪'].map(s=>'<option>'+s+'</option>').join('')+'</select></label><label>分類<input name="type" required placeholder="例如：壽司"></label><label>日幣最低預算（選填）<input name="lo" type="number" min="0" max="1000000"></label><label>地址<input name="address" required></label><label>原始連結（選填）<input name="link" type="url"></label><label>筆記<textarea name="desc" rows="2"></textarea></label><button class="smallbtn primary full" type="submit">新增至資料庫</button></form>')}
function shareText(){return location.href.split('#')[0]+'#plan='+encodeURIComponent(JSON.stringify(days.map(d=>data.plan[d]||[])))+'\n'+'大阪旅程 2027/1/9–1/13\n住宿：'+HOTEL.name+'\n'+days.map(d=>d+'：'+(data.plan[d]||[]).map(id=>byId(id)?.name).filter(Boolean).join('、')).join('\n')}
async function copyText(s){try{await navigator.clipboard.writeText(s);toast('已複製')}catch{modal('<h2>複製分享內容</h2><textarea readonly style="width:100%;height:190px">'+safe(s)+'</textarea>')}}
$('#shareBtn').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'大阪旅程 2027',text:shareText()});return}catch(e){if(e.name==='AbortError')return}}copyText(shareText())};
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.tab){go(b.dataset.tab);return}if(b.dataset.go){go(b.dataset.go);return}if(b.dataset.cat){category=b.dataset.cat;render();return}if(b.dataset.area){area=b.dataset.area;render();return}let a=b.dataset.action,id=b.dataset.id,d=b.dataset.day,j=Number(b.dataset.index);switch(a){case'fav':toggleFav(id);break;case'detail':details(id);break;case'addplan':chooseDay(id);break;case'confirm-add':addPlan($('#chooseDay').value,id);break;case'close':$('#modal').close();break;case'selectmap':mapId=id;render();window.scrollTo({top:0,behavior:'smooth'});break;case'pick':pick(d);break;case'pick-add':addPlan(d,$('#pickId').value);break;case'move':{let x=data.plan[d],k=j+Number(b.dataset.dir);if(x&&k>=0&&k<x.length){[x[j],x[k]]=[x[k],x[j]];persist();render()}break}case'remove':data.plan[d].splice(j,1);persist();render();break;case'draft':if(planCount()&& !confirm('套用草案會取代目前行程，確定嗎？'))break;data.plan=draft();persist();render();toast('已套用商圈行程草案');break;case'shareplan':copyText(shareText());break;case'newlink':newLink();break;case'newplace':newPlace();break;case'del-link':data.pending.splice(j,1);persist();render();break}});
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
 let left=data.cap||0
 const names=[]
 for(let x of filterList().filter(x=>x.hi!=null).sort((a,b)=>a.hi-b.hi)){
 if(yen(x.hi)<=left){left-=yen(x.hi);names.push(x.name)}}
 $('#split').textContent=data.cap?'按價位上限篩選。'+(names.length?'省錢組合（各一份） '+names.join(' ＋ ')+'，餘 NT$'+left:'目前條件沒有可選餐點'):'選擇金額，查看可負擔的店與搭配。'
}
function count(id){return Object.values(data.votes).filter(v=>v.includes(id)).length}
function voteButton(x){
 return recommended.includes(x.id)?'<button data-vote="'+x.id+'" aria-pressed="'+data.votes[data.me].includes(x.id)+'">'+(data.votes[data.me].includes(x.id)?'已投':'投票')+' '+count(x.id)+'</button>':''
}
function ballot(){
 return '<div class="panel"><h3>同行投票 · '+Object.keys(data.votes).length+' 台裝置</h3><p class="muted">可複選，再按一次取消。把個人票單傳給同一位朋友，由他逐一開啟合併。重傳會更新同一台裝置的票。</p>'+recommended.slice().sort((a,b)=>count(b)-count(a)).map(id=>'<div class="mini-row"><strong class="grow">'+byId(id).name+'</strong>'+voteButton(byId(id))+'</div>').join('')+'<button class="smallbtn primary" id="sendVote">分享我的票單</button></div>'
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('button');if(!b)return
 let {vote,limit,view}=b.dataset
 if(view){mapId=view;go('map')}
 if(limit!=null){$('#cap').value=limit==='0'?'':limit;$('#cap').dispatchEvent(new Event('input',{bubbles:true}))}
 if(recommended.includes(vote)){
 const v=data.votes[data.me];if(v.includes(vote))v.splice(v.indexOf(vote),1);else v.push(vote)
 persist();render();toast('已更新 · 到收藏分享票單')
 }
 if(b.id==='sendVote'){
 const url=location.href.split('#')[0]+'#vote='+data.me+','+data.votes[data.me].join(',')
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
 let [id,...v]=h.slice(6).split(',');v=v.filter(Boolean)
 if(!/^[a-f0-9-]{36}$/.test(id)||!v.every(x=>recommended.includes(x)))throw Error()
 if(id!==data.me&&confirm('合併這張票單？'+(v.map(x=>byId(x).name).join('、')||'空白票')))data.votes[id]=[...new Set(v)]
 go('saved')
 }else{
 const a=JSON.parse(decodeURIComponent(h.slice(6)))
 if(!Array.isArray(a)||a.length!==5||!a.every(l=>Array.isArray(l)&&l.every(x=>typeof x==='string')))throw Error()
 const missing=a.flat().some(id=>!byId(id))
 if(confirm('用分享的行程取代本機行程？'+(missing?'對方自訂的地點請參考分享文字，未匯入的地點將略過。':'')))data.plan=Object.fromEntries(days.map((d,i)=>[d,a[i].filter(byId)]))
 go('plan')
 }
 persist()
 }catch{toast('分享內容無法讀取')}
}
window.addEventListener('hashchange',receive)
const trip=(()=>{
const COURSES=[['總覽','旅程總覽','home'],['美食','大阪美食','food'],['地圖','大阪地圖','map'],['行程','每日行程','plan'],['住宿','住宿資訊','stay'],['收藏','收藏與投票','saved']]
const weeks=[{week:2027,range:'01/09 – 01/13',days:['09','10','11','12','13']}]
let items=[]
const $=id=>document.getElementById(id),weekdays=['SAT','SUN','MON','TUE','WED']
let wi=0,day=-1,type='全部',course='總覽',selected=null
let done=new Set(Object.keys(data.checked||{}).filter(k=>data.checked[k]))
const valid=x=>x.w===wi&&(type==='全部'||x.type===type)
function render(){
 course=COURSES.find(c=>c[2]===tab)[0]
 items=days.flatMap((d,i)=>(data.plan[d]||[]).map(byId).filter(Boolean).map(x=>({
 id:i+'-'+x.id,w:0,d:i,c:x.area,type:x===HOTEL?'住宿':sights.includes(x)?'景點':'美食',
 time:x===HOTEL?(i===0?'18:00':i===4?'13:00':''):x.lo!=null?price(x):'',
 name:x===HOTEL?(i===0?'入住 · '+x.name:i===4?'退房 · '+x.name:x.name):x.name,
 desc:[x.desc,x.address,x.dist?'住宿出發約 '+x.dist+' km · '+travel(x):''].filter(Boolean).join('\n'),place:x
 })))
 let w=weeks[wi];$('edition').textContent='OSAKA / '+w.week;$('range').textContent=w.range;$('weeklabel').textContent=day<0?'五天四夜':'第 '+(day+1)+' 天';$('prev').disabled=day<0;$('next').disabled=day===4
$('timeline').innerHTML=weekdays.map((t,i)=>{let n=items.filter(x=>valid(x)&&x.d===i&&!done.has(x.id)).length;return '<button class="day" data-day="'+i+'" aria-pressed="'+(day===i)+'" aria-label="'+['星期六','星期日','星期一','星期二','星期三'][i]+'，'+n+' 項未完成"><small>'+t+'</small><time>'+w.days[i]+'</time><span class="dotgrid" aria-hidden="true">'+Array.from({length:6},(_,j)=>'<i'+(j<n?' class="full"':'')+'></i>').join('')+'</span></button>'}).join('');
const v=items.filter(x=>valid(x)&&(day===-1||x.d===day));$('summary').textContent=v.filter(x=>!done.has(x.id)).length+' 項未完成';$('hintlabel').textContent=COURSES.find(x=>x[0]===course)[1];
$('tasks').innerHTML=v.map(x=>'<article class="entry '+(done.has(x.id)?'done':'open')+'"><span class="tag" aria-hidden="true">'+weekdays[x.d]+'</span><button class="row" data-open="'+x.id+'"><span class="meta">'+safe(x.c)+' · '+x.type+' <time>'+x.time+'</time></span><span class="taskname">'+safe(x.name)+'</span></button><button class="checker" data-check="'+x.id+'" aria-label="'+(done.has(x.id)?'取消完成：':'標為完成：')+safe(x.name)+'" aria-pressed="'+done.has(x.id)+'"><i class="mark" aria-hidden="true"></i></button></article>').join('')||(day!==-1?'<p class="nothing">這一天沒有符合條件的行程。再點一次日期回到全部日期。</p>':'<p class="nothing">這趟旅程沒有符合條件的行程。</p>');
document.querySelectorAll('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===type)));document.querySelectorAll('[data-course]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.course===course)));
}
function step(n){let j=day+n;if(j< -1||j>4)return;day=j;render()}
function change(id){done.has(id)?done.delete(id):done.add(id);data.checked=Object.fromEntries([...done].map(id=>[id,true]));persist();render();if(selected)$('sheetcheck').textContent=done.has(selected.id)?'取消完成':'標為完成'}
function wheel(f){$('wheel').hidden=!f;$('shade').hidden=!f;$('dial').setAttribute('aria-expanded',String(f));$('dial').hidden=f; (f?$('wheelclose'):$('dial')).focus({preventScroll:true})}
COURSES.forEach(([id,full],i)=>{let b=document.createElement('button'),a=(i*60-90)*Math.PI/180;b.className='orbit';b.textContent=id;b.dataset.course=id;b.setAttribute('aria-label',full);b.style.left=(50+35*Math.cos(a))+'%';b.style.top=(50+35*Math.sin(a))+'%';b.onclick=()=>{wheel(false);go(COURSES[i][2])};$('wheel').append(b)});
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('dial').onclick=()=>wheel(true);$('wheelclose').onclick=()=>wheel(false);$('shade').onclick=()=>wheel(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('wheel').hidden)wheel(false)});
$('timeline').onclick=e=>{const b=e.target.closest('[data-day]');if(b){let key=b.dataset.day;day=day===Number(key)?-1:Number(key);render();$('timeline').querySelector('[data-day="'+key+'"]').focus({preventScroll:true})}};
let touch=null, suppress=0;$('timeline').addEventListener('pointerdown',e=>touch=[e.clientX,e.clientY]);$('timeline').addEventListener('pointerup',e=>{if(!touch)return;let dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4){suppress=Date.now();step(dx<0?1:-1)}});$('timeline').addEventListener('click',e=>{if(Date.now()-suppress<300){e.stopImmediatePropagation();e.preventDefault()}},true);
document.querySelector('.types').onclick=e=>{let b=e.target.closest('[data-type]');if(b){type=b.dataset.type;render()}};
$('tasks').onclick=e=>{let c=e.target.closest('[data-check]');if(c){let id=c.dataset.check;change(id);$('tasks').querySelector('[data-check="'+id+'"]').focus({preventScroll:true});return}let b=e.target.closest('[data-open]');if(!b)return;selected=items.find(x=>x.id===b.dataset.open);$('sheettitle').textContent=selected.name;$('sheetmeta').textContent=[days[selected.d],selected.c,selected.time].filter(Boolean).join(' / ');$('sheettext').textContent=selected.desc;$('sheetcheck').textContent=done.has(selected.id)?'取消完成':'標為完成';const x=selected.place;
 $('sheetlinks').innerHTML='<a target="_blank" rel="noopener" href="'+mapURL(x)+'">Google Maps ↗</a><button id="locate">看地圖</button><button id="more">查看詳情</button>'
 $('locate').onclick=()=>{$('detail').close();mapId=x.id;go('map')}
 $('more').onclick=()=>{$('detail').close();if(x===HOTEL)go('stay');else if(sights.includes(x)){mapId=x.id;go('map')}else details(x.id)}
 $('detail').showModal()};
$('close').onclick=()=>$('detail').close();$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};$('detail').onclose=()=>{let id=selected?.id;selected=null;if(id)$('tasks').querySelector('[data-open="'+id+'"]')?.focus({preventScroll:true})};$('sheetcheck').onclick=()=>{if(selected){change(selected.id);$('detail').close()}};
return {render,reset(){day=-1;type='全部'}}
})()
render();receive()
