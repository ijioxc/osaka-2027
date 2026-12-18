const views=(()=>{
const $=id=>document.getElementById(id);
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const dur=m=>{const h=Math.floor(m/60),n=m%60;return(h?h+' 小時 ':'')+(n||!h?n+' 分':'')};
const pad=d=>String(d).padStart(2,'0');
const rows=a=>`<div class="rows">${a.map(r=>`<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div>`;
const v=x=>`<div class="val">${x}</div>`;
const lbl=x=>`<div class="lbl">${x}</div>`;
const store={get(k){try{return localStorage.getItem('osaka-ui-'+k)}catch(e){return null}},set(k,x){try{localStorage.setItem('osaka-ui-'+k,x)}catch(e){}}};

/* ---------- 文字量與提示 ---------- */
let TL=store.get('text');if(!['full','std','min'].includes(TL))TL='full';document.documentElement.dataset.text=TL;

let BS=store.get('btn');if(!['a','d'].includes(BS))BS='d';document.documentElement.dataset.btn=BS;
let DS=store.get('dial');if(!['glass','dot','mix'].includes(DS))DS='glass';document.documentElement.dataset.dial=DS;
// 教學提示各自計次，同一個動作做過 3 次就不再出現
let HINT={};try{HINT=JSON.parse(store.get('hints')||'{}')||{}}catch(e){}
const applyHints=()=>document.querySelectorAll('[data-hint]').forEach(e=>e.classList.toggle('learned',(HINT[e.dataset.hint]||0)>=3));
const learn=k=>{HINT[k]=(HINT[k]||0)+1;store.set('hints',JSON.stringify(HINT));applyHints()};
const theme=()=>{
 const chosen=store.get('theme')||'light'
 document.documentElement.dataset.theme=chosen
 document.querySelectorAll('meta[name="theme-color"]').forEach(el=>el.content=chosen==='dark'||(chosen==='system'&&el.media.includes('dark'))?'#141416':'#ececec')
}
theme()
const dates=days.map(d=>d.split(' ')[1]),eng=dates.map(d=>['SUN','MON','TUE','WED','THU','FRI','SAT']['日一二三四五六'.indexOf(d)])
const labels=days.map(d=>d.split(' ')[0].split('/').map(pad).join('/'))
const range=labels[1]+' – '+labels.at(-1)
const PAGES=['週',...dates.slice(1),'六']
const today=labels.indexOf(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}).slice(5).replace('-','/'))
let di=Math.max(1,today),si=0,events=[]
const SEM=['全程',...labels].map(id=>({id}))
// 行程頁右下輪盤：按住轉動選日期，放開跳到那一頁
const DATES=PAGES.map((p,i)=>i?p+' '+(i<days.length?Number(labels[i].split('/')[1]):16):'週')
let dj=0
const RING=[['行程','plan'],['美食','food'],['地圖','map'],['住宿','stay'],['投票','vote'],['收藏','saved']].map(([n,key])=>({n,key,cat:'旅程'})),CAT=[['旅程']]
const types=['景點','美食','住宿']
const byDay=i=>events.filter(e=>e.i===i)
function collect(){
 events=days.flatMap((d,i)=>(data.plan[d]||[]).map(byId).filter(Boolean).map((x,j)=>{
  const key=i+'-'+x.id,t=x===HOTEL?'住宿':isSight(x)?'景點':'美食'
  const name=x===HOTEL?(i===0?'抵達後入住':'住宿'):x.name
  const short=(x===HOTEL?name:null)||({tsu:'通天閣',sky:'藍天大廈',parco:'心齋橋',chiyo:'大阪豬排',lamp:'洋食',dekasan:'三明治',melt:'熱巧克力'})[x.id]||brief(name)
  return {i,j,x,key,t,name,short,k:t==='住宿'?'ex':'hw',done:!!data.checked?.[key],info:x===HOTEL?(i===0?'22:00 抵達':''):x.lo!=null?price(x):x.area}
 }))
}
// 週總覽格子裡的短名：中文取前 4 字，英文取第一個字
const brief=n=>{n=n.replace(/[（(].*$/,'').trim();return /^[\x00-\x7f]/.test(n)?n.split(/[\s,]/)[0].slice(0,8):[...n].slice(0,4).join('')}
const icon=k=>'<i class="md '+k+'"></i>'
const eventKey=e=>'data-event="'+safe(e.key)+'"'
function item(e,w=false){
 return `<button class="it nd ${e.i===di?'td':''} ${e.done?'checked':''}" ${eventKey(e)}>${w?'':icon(e.k)}<div><b>${w?'<span class="wk">'+eng[e.i]+'</span>':''}${safe(e.name)}</b><div class="s" data-lv="3">${safe(e.info)}</div></div></button>`
}
// Lunch is a display preference. The saved trip order stays intact.
function lunchParts(i){
 const list=byDay(i),choice=slotGet('midday',days[i])
 const selected=list.find(e=>e.x.id===choice&&e.t==='美食'&&!list.slice(0,e.j).some(x=>x.x===HOTEL&&x.info))
 const boundary=choice?.startsWith('after:')?list.findIndex(e=>e.x.id===choice.slice(6)):-1
 let cut=selected?list.indexOf(selected):boundary>=0?boundary+1:choice==='first'?0:Math.floor(list.length/2)
 const fixed=list.findIndex(e=>e.x===HOTEL&&e.info)
 if(fixed>=0&&!selected)cut=Math.min(cut,fixed)
 return {list,selected,am:list.slice(0,cut),pm:list.slice(cut+(selected?1:0))}
}
function periods(i){
 const base=lunchParts(i),rest=base.pm,choice=slotGet('dinner',days[i])
 const dinner=rest.find(e=>e.t==='美食'&&e.x.id===choice)
 const after=rest.findIndex(e=>'after:'+e.x.id===choice)
 const split=dinner?rest.indexOf(dinner):choice==='first'?0:after>=0?after+1:rest.length
 return {...base,dinner,pm:rest.slice(0,split),night:rest.slice(split+(dinner?1:0))}
}
function editMeal(i,late=false){
 const state=periods(i),key=late?'dinner':'midday',label=late?'晚餐':'午餐'
 const list=late?lunchParts(i).pm:state.list,selected=late?state.dinner:state.selected
 const before=late?state.pm:state.am
 const option=(value,title,on)=>`<option value="${safe(value)}" ${on?'selected':''}>${safe(title)}</option>`
 const limit=late?list.length:state.list.length-state.night.length-(state.dinner?1:0)
 const available=list.slice(0,limit)
 const choices=available.filter(e=>e.t==='美食').map(e=>option(e.x.id,e.name,e===selected)).join('')
 modal(`<h2>${labels[i]} ${label}</h2><div class="form"><label>${label}安排<select id="mealChoice">
 ${choices?'<optgroup label="已排餐廳">'+choices+'</optgroup>':''}
 <optgroup label="只移動分隔線">${option('first',late?'午餐之後':'第一站之前',!selected&&!before.length)}
 ${available.map((e,k)=>option('after:'+e.x.id,e.name+' 之後',!selected&&before.length===k+1)).join('')}</optgroup>
 </select></label><p class="s">${late?'分隔線後的地點會排到晚上。':'分隔線前的地點會排到上午。'}分時設定會跟著行程一起分享。</p><button id="saveLunch" class="smallbtn">儲存</button></div>`)
 $('saveLunch').onclick=()=>{slotSet(key,days[i],$('mealChoice').value);$('modal').close();paint()}
}
function addNight(i){
 const d=days[i],p=periods(i),choices=all().filter(x=>!p.list.some(e=>e.x.id===x.id))
 modal(`<h2>${labels[i]} 晚上</h2><div class="form"><label>選擇地點<select id="nightPlace">${choices.map(x=>`<option value="${safe(x.id)}">${safe(x.area)}｜${safe(x.name)}</option>`).join('')}</select></label><button id="saveNight" class="smallbtn" ${choices.length?'':'disabled'}>加入晚上行程</button></div>`)
 $('saveNight').onclick=()=>{
  if(!slotGet('midday',d))slotSet('midday',d,p.am.length?'after:'+p.am.at(-1).x.id:'first')
  if(!p.dinner&&!p.night.length)slotSet('dinner',d,p.pm.length?'after:'+p.pm.at(-1).x.id:'first')
  addPlan(d,$('nightPlace').value)
 }
}
// Reuse the rendered week column and its row tracks for each detail page.
function paintDay(di,part,column,size,nightSize){
 const page=$('pg'+(di+1)),body=page.querySelector('.singlegrid')
 const notes=(items,n)=>'<div class="slotNotes">'+Array.from({length:n},(_,j)=>{
  const e=items[j]
  return e?`<button class="slotNote ${e.done?'checked':''}" ${eventKey(e)}><b>${safe(e.name)}</b><small data-lv="3">${safe(e.x.area)} · ${safe(e.x.type)}${e.x.lo!=null?' · '+price(e.x):''}</small></button>`:'<span></span>'
 }).join('')+'</div>'
 const meal=(key,e)=>`<div class="mealNote">${e?`<button ${eventKey(e)}>${safe(e.name)}</button>`:''}<button data-${key}="${di}">${e?'調整':'安排'} ↗</button></div>`
 const {am,pm,night,selected,dinner}=part
 body.style.setProperty('--dayRows',size+'fr')
 body.style.setProperty('--nightRows',nightSize+'fr')
 body.innerHTML=`<div class="daycolumn" style="min-height:${(size*2+nightSize)*62+88}px"><div class="wg"><b>上午</b><b>午餐</b><b>下午</b><b>晚餐</b><b>晚上</b></div>${column.outerHTML}<div class="columnNotes">${notes(am,size)}${meal('lunch',selected)}${notes(pm,size)}${meal('dinner',dinner)}${night.length?notes(night,nightSize):'<button class="nightNote" data-night="'+di+'">新增晚上行程</button>'}</div></div>`
 page.querySelector('.daytools').innerHTML='<div class="toolbar"><button data-add="'+di+'">＋ 新增</button><button data-go="plan">編輯行程</button><button data-go="map">地圖</button><button data-share>分享行程</button></div>'
}
function jump(i){$('app').scrollTo({left:i*$('app').clientWidth,behavior:RM.matches?'instant':'smooth'})}
function paintWeek(){
 const parts=days.slice(1).map((_,i)=>periods(i+1))
 const size=Math.max(2,...parts.flatMap(p=>[p.am.length,p.pm.length]))
 const grid=$('wdays'),nightSize=Math.max(1,...parts.map(p=>p.night.length))
 grid.style.setProperty('--dayRows',size+'fr')
 grid.style.setProperty('--nightRows',nightSize+'fr')
 grid.dataset.s='a'
 grid.style.setProperty('--slots',(size*2+nightSize)*50+80+'px')
 const half=(arr,slots=size)=>`<div class="blockhalf">${Array.from({length:slots},(_,j)=>{
  const e=arr[j]
  if(!e)return '<i class="emptydot"></i>'
  return `<button class="wb ${e.k==='ex'?'ex':''} ${e.t==='景點'?'sq':''} ${e.done?'done':''}" ${eventKey(e)} aria-label="${safe(e.name)}"><span>${safe(e.short)}</span></button>`
 }).join('')}</div>`
 grid.innerHTML=parts.map(({am,pm,selected,night,dinner},idx)=>{const i=idx+1;return `<div class="wd ${i===di?'today':''}"><div class="wcol">${half(am)}<button class="midpoint ${selected?'assigned':''}" aria-label="${days[i]} 午餐 ${safe(selected?.name||'調整分隔')}" data-lunch="${i}"><span>${selected?safe(selected.short):'＋'}</span></button>${half(pm)}<button class="midpoint ${dinner?'assigned':''}" aria-label="${days[i]} 晚餐 ${safe(dinner?.name||'調整分隔')}" data-dinner="${i}"><span>${dinner?safe(dinner.short):'＋'}</span></button>${night.length?half(night,nightSize):`<button class="nightSlot" aria-label="${days[i]} 新增晚上行程" data-night="${i}">＋</button>`}</div></div>`}).join('')
 grid.insertAdjacentHTML('beforeend',`<div class="wd airportColumn"><div class="wcol"><div class="blockhalf"><button class="wb" data-return><span>早餐</span></button><button class="wb" data-return><span>可選購物</span></button></div><button class="midpoint" data-return aria-label="前往機場"><span>→</span></button><div class="blockhalf"><button class="wb ex" data-return><span>起飛</span></button><i class="emptydot"></i></div><div class="afterFlight"></div><div class="afterFlight"></div></div></div>`)
 const columns=grid.querySelectorAll('.wcol')
 parts.forEach((part,i)=>paintDay(i+1,part,columns[i],size,nightSize))
 for(const [id,label,k] of [['whw','美食','hw'],['wtask','景點','ex']]){
 const xs=events.filter(e=>e.i>0&&e.t===label)
 $(id).innerHTML=`<div class="blk"><div class="mono bh">${icon(k)} ${label} · ${xs.length}</div>${xs.map(e=>item(e,true)).join('')}</div>`
 }
}
function setSem(i){
 si=Math.max(0,Math.min(days.length,i))
 const xs=si?byDay(si-1):events.filter(e=>e.i>0),total=xs.length,done=xs.filter(e=>e.done).length
 function ring(a,b,large=false){
 const r=large?40:18,L=2*Math.PI*r,c=large?56:22
 return `<svg class="${large?'ring':'sring'}" viewBox="${large?'11.5 11.5 89 89':'2 2 40 40'}" role="img" aria-label="完成 ${a} / ${b}">${['var(--rail)','var(--fg)'].map((color,j)=>`<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="${large?9:4}" stroke-dasharray="${j?L*a/(b||1):L} ${L}" transform="rotate(-90 ${c} ${c})"/>`).join('')}<text x="${c}" y="${c+2}" text-anchor="middle" font-size="${large?24:11}" font-family="Doto,monospace" font-weight="800">${a}</text>${large?'<text x="56" y="73" text-anchor="middle" font-size="9">/ '+b+'</text>':''}</svg>`
 }
 const groups=types.map(t=>{
 const list=xs.filter(e=>e.t===t),n=list.filter(e=>e.done).length
 return !list.length?'':`<div class="cg">${ring(n,list.length)}<div><div class="lbl"><span>${t}</span><span data-lv="3">${n} / ${list.length}</span></div><div class="rows">${list.map(e=>`<button ${eventKey(e)}>${safe(e.short)} <span data-lv="3">${e.done?'✓':'—'}</span></button>`).join('')}</div></div></div>`
 }).join('')
 $('semv').innerHTML=`<div class="semc"><div class="credit">${ring(done,total,true)}<div><h1>${si?days[si-1]:'大阪 · 全程'}</h1><div class="s">已完成 ${done} / ${total} 項</div><div class="s" data-lv="3">2027 · ${range}</div></div></div><div hidden id="yearWeeks" aria-label="2027 每週，一點一週">${Array.from({length:52},(_,j)=>'<i class="'+(j<2?'tripweek':'')+'"></i>').join('')}</div><div class="grp">${groups}</div></div>`
}
function edges(){
 $('weeks').innerHTML=PAGES.map((_,i)=>'<i class="'+(i===pg?'now':'')+'"></i>').join('')
 $('weeks').setAttribute('aria-label','第 '+(pg+1)+' 頁，共 '+PAGES.length+' 頁')
}
function paint(){
 collect();paintWeek();applyHints()
}
// 開啟網站時：預設是「今天」，也可以固定到行程的某一頁
const oldHome=store.get('swipe-home'),landRaw=store.get('week-home')??(oldHome!=null?(oldHome==='5'?String(days.length):oldHome):'t')
let landToday=landRaw==='t',home=landToday?0:+landRaw
if(!PAGES[home])home=0
let pg=home
document.documentElement.style.setProperty('--trip-columns',PAGES.length)
$('app').insertAdjacentHTML('beforeend',days.slice(1).map((d,idx)=>{const i=idx+1;return `<section class="page" id="pg${i+1}" aria-label="D${i} 週${PAGES[i]}">
 <div class="top triptitle"><span class="mono">D${i} · 週${dates[i]}　${Number(labels[i].split("/")[1])} 日</span></div>
 <div class="singlegrid" data-s="a"></div><div class="daytools"></div></section>`}).join(''))
$('app').append($('departure'))
$('bar').querySelector('.idx').innerHTML=PAGES.map((p,i)=>`<button data-go="${i}" aria-label="${i===0?'行程週總覽':i<days.length?'D'+i+' 週'+p+' '+days[i]:'D7 週六，機場行程'}"><span>${p}</span>${i?`<small>${i===days.length?16:Number(labels[i].split("/")[1])}</small>`:""}</button>`).join('')
function paintBar(){
 document.querySelectorAll('#bar [data-go]').forEach((b,i)=>{b.classList.toggle('on',i===pg);if(i===pg)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 edges()
}
$('bar').addEventListener('wheel',e=>$('app').scrollBy(e.deltaX||e.deltaY,0),{passive:true})
document.addEventListener('keydown',e=>{
 if(tab!=='home'||$('modal').open||mode!=='closed'||e.target===S)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(pg+(e.key==='ArrowRight'?1:-1))}
})
$('app').addEventListener('scroll',()=>{
 const k=Math.max(0,Math.min(days.length,Math.round($('app').scrollLeft/$('app').clientWidth)))
 if(k!==pg){pg=k;paintBar();if(!dn)dj=k;if(tab==='home')setRoute('home',true);if(k&&k<days.length){di=k;document.querySelectorAll("#wdays .wd").forEach((el,i)=>el.classList.toggle("today",di===i+1))}}
})
document.querySelectorAll('#bar [data-go]').forEach(b=>b.onclick=()=>jump(+b.dataset.go))
function openProgress(){
 modal('<h2>旅程進度</h2><div id="semv"></div>')
 setSem(0)
}
const NS='http://www.w3.org/2000/svg',S=$('dial'),CC=300,TOP=262,SPAN=80,HUB=72,RT=268,GAP=.5;let ac,mode='closed',it=-1,hub=false,kind='sem',big=false;
// sem 和 disc 都是只有一類的輪盤：學期頁選學期、討論頁選四類；cur 是目前選的那一個
const flat=()=>kind==='sem'||kind==='disc',cur=()=>kind==='sem'?dj:di,setCur=i=>kind==='sem'?dateTo(i):null;
function dateTo(i){dj=Math.max(0,Math.min(PAGES.length-1,i));jump(dj)}
const P=(r,a)=>[CC+r*Math.cos(a*Math.PI/180),CC+r*Math.sin(a*Math.PI/180)];
const el=(n,o,p=S)=>{const e=document.createElementNS(NS,n);for(const k in o)e.setAttribute(k,o[k]);p.append(e);return e};
// 角度表：每個選項一格，分類之間空 GAP 格；W 是一格的角度
let ANG=[],W=0;
function layout(gs){const U=gs.reduce((s,[,n])=>s+n+(gs.length>1?GAP:0),0);W=SPAN/U;let u=0;ANG=[];
  gs.forEach(([,n])=>{if(gs.length>1)u+=GAP;for(let i=0;i<n;i++){ANG.push(TOP-(u+.5)*W);u++}})}
// 手指離哪個選項的角度最近就選哪個；已選的那個多給 0.35 格，交界不會來回跳
function dialPick(a){let b=0;ANG.forEach((x,i)=>{if(Math.abs(a-x)<Math.abs(a-ANG[b]))b=i});const c=flat()?cur():it;return c>=0&&Math.abs(a-ANG[c])<=Math.abs(a-ANG[b])+W*.35?c:b}
const arcD=r=>{const[x0,y0]=P(r,270),[x1,y1]=P(r,180);return`M${x0} ${y0}A${r} ${r} 0 0 0 ${x1} ${y1}`};
// 輪盤外緣半徑：超過就算滑出輪盤
const FO=296;
const radial=(t,a,cls)=>{const[x,y]=P(RT,a),e=el('text',{x,y,class:cls,'text-anchor':'start','dominant-baseline':'middle',transform:`rotate(${a-180} ${x} ${y})`});e.textContent=t;return e};
let IT=[],HB,IND;
// 不畫實心圓：只有沿弧排的字；點陣樣式另外有兩條點線當路標
function build(){S.innerHTML='';S.classList.toggle('sem',flat());S.classList.toggle('disc',kind==='disc');
  layout(flat()?[['',kind==='sem'?DATES.length:DISC.length]]:CAT.map(([n])=>[n,RING.filter(c=>c.cat===n).length]).filter(x=>x[1]));
  el('path',{d:arcD(HUB),class:'guide'});el('path',{d:arcD(290),class:'guide'});
  IT=(kind==='sem'?DATES:kind==='disc'?DISC:RING.map(c=>c.n)).map((n,i)=>({t:radial(n,ANG[i],'ri')}));IND=el('circle',{cx:0,cy:0,r:0,class:'mk'});ia=null;ir=0;
  const[hx,hy]=P(34,225);HB=el('g',{class:'hub'},el('g',{transform:`translate(${hx} ${hy})`}));el('path',{class:'hgi',d:'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3',transform:'scale(1.3) translate(-12 -12.5)'},HB)}
function tick(f=1500){navigator.vibrate?.(4);try{ac=ac||new AudioContext();const o=ac.createOscillator(),gn=ac.createGain();o.frequency.value=f;gn.gain.setValueAtTime(.05,ac.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.025);o.connect(gn).connect(ac.destination);o.start();o.stop(ac.currentTime+.03)}catch(e){}}
// 手指所在那一類的課全部變亮，選中的那門變橘色、稍微放大；其他類保持暗灰。手指回到圓心時全部變暗、返回符號放大
// 學期輪盤只有一類，所以全部亮、選中的橘色
const catOf=i=>flat()?0:RING[i].cat;
// 學期頁沒按著時是小尺寸：字放大一點抵銷縮小，目前的學期照樣標橘色
const small=()=>false;
function mark(){const b=mode==='browse',sm=small(),c=flat()?cur():it,on=(b||sm)&&c>=0&&!hub;
  IT.forEach((r,i)=>{const sel=on&&i===c,lit=!b||c<0||(on&&catOf(i)===catOf(c));
    r.t.style.fontSize=(sel?18:15)*(sm?1.7:1)+'px';r.t.style.fontWeight=sel?700:lit?500:400;r.t.style.fill=sel?'var(--hot)':lit&&!hub?'var(--fg)':'var(--dim)';r.t.style.opacity=''});
  // 扇形和選取點只在手指按著時出現，一格一格鎖在選中的那門課上
  indTo(on&&dn?ANG[c]:null);
  HB.classList.toggle('on',b&&hub)}
// 混合樣式：碰到一個點就從那個點泛起兩圈漣漪
const RM=matchMedia('(prefers-reduced-motion: reduce)');
// 選取點沿著弧線用彈簧滑到新位置，不是瞬間跳過去
let IA=null,ia=null,iv=0,ir=0,raf=0;
function indTo(a){IA=a;if(!raf)raf=requestAnimationFrame(stepInd)}
function stepInd(){raf=0;const tr=IA===null?0:3.5;
  if(IA!==null){if(ia===null||RM.matches){ia=IA;iv=0}else{iv=(iv+(IA-ia)*.3)*.55;ia+=iv}}
  ir=RM.matches?tr:ir+(tr-ir)*.3;if(ia===null)return;const[x,y]=P(290,ia);IND.setAttribute('cx',x);IND.setAttribute('cy',y);IND.setAttribute('r',ir.toFixed(2));
  if(Math.abs(tr-ir)>.05||(IA!==null&&(Math.abs(IA-ia)>.02||Math.abs(iv)>.01)))raf=requestAnimationFrame(stepInd)}
function ripple(i){if(document.documentElement.dataset.dial!=='mix'||RM.matches)return;const[x,y]=i<0?P(34,225):P(290,ANG[i]);
  [0,110].forEach(d=>{const c=el('circle',{cx:x,cy:y,r:4,class:'rp'});c.animate([{transform:'scale(1)',opacity:.6},{transform:'scale(6.5)',opacity:0}],{duration:560,delay:d,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}).onfinish=()=>c.remove()})}
const ICO={course:'<svg viewBox="0 0 24 24" aria-hidden="true" class="rays"><path d="M15.20 12.00L21.50 12.00M14.26 14.26L18.72 18.72M12.00 15.20L12.00 21.50M9.74 14.26L5.28 18.72M8.80 12.00L2.50 12.00M9.74 9.74L5.28 5.28M12.00 8.80L12.00 2.50M14.26 9.74L18.72 5.28"/></svg>',
  sem:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/></svg>'};
function guess(){it=-1}
function show(){
 const b=mode==='browse',full=mode==='open'
 S.classList.toggle('mini',!b&&!small());S.classList.toggle('sm',small());S.classList.toggle('mid',b&&!big)
 $('tabs').classList.toggle('under',b)
 $('mini').innerHTML=kind==='sem'?ICO.sem:ICO.course
 $('sheet').hidden=!b||flat()
 S.setAttribute('aria-label',flat()?'按住轉動切換日期，目前：'+DATES[dj]:'旅程輪盤')
 if(full){learn('dialrel');const c=RING[it];mode='closed';show();if(c)go(c.key);return}
 if(b&&!flat()){
 $('crumb').textContent='大阪旅程'
 $('dt').innerHTML='<div class="body"><h1>'+(RING[it]?.n||'旅程工具')+'</h1><div class="mono" data-lv="4" data-hint="dialrel">轉到想開啟的項目後放開，滑回圓心取消。</div>'+RING.map(c=>'<button class="it" data-go="'+c.key+'">'+c.n+'</button>').join('')+'</div>'
 applyHints()
 }
}
function sweep(){if(!RM.matches)IT.forEach((r,i)=>[r.t].forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:220,delay:60+i*24,easing:'ease-out',fill:'backwards'})))}
function setMode(m){if(m==='browse'&&mode!=='browse'){big=false;if(!flat())guess();sweep()}if(m==='open'&&mode!=='open')learn('open');mode=m;if(m!=='browse')hub=false;mark();show()}
function polar(e){const p=S.getBoundingClientRect(),k=300/p.width,x=(e.clientX-p.right)*k,y=(e.clientY-p.bottom)*k;let a=Math.atan2(y,x)*180/Math.PI;if(a<0)a+=360;return{a,r:Math.hypot(x,y)}}
// 手指在不在某一門課的扇形上：拉出外緣、拉過最上或最左那門、停在兩類之間的空隙，都算不在
const onFan=q=>q.r<=FO&&ANG.some(x=>Math.abs(q.a-x)<=W/2);
// 圓心是返回，外面是選項；在扇形外放開也是返回。學期輪盤一離開扇形就換回按下時的學期，放開不會停在途中經過的那個。回傳這一步有沒有換東西
function move(q){const h=q.r<HUB||!onFan(q);let ch=h!==hub;hub=h;
  if(h&&flat()&&dn&&cur()!==dn.s0){setCur(dn.s0);ch=true}
  if(!h){const i=dialPick(q.a);if(flat()){if(i!==cur()){setCur(i);ch=true}}else if(i!==it){it=i;ch=true}}
  if(ch){mark();show();ripple(h?-1:flat()?cur():it)}return ch}
// 按下縮小的輪盤：放大，手指還停在圓心。放開時在課上就打開那門課，在圓心就返回
// 從縮小狀態點一下不滑：closed 時是打開輪盤，open 時是返回
let dn=null;
// 在子頁面（打開的課程頁、課程討論）上：點一下就回首頁；按住 0.25 秒或手指一動才展開輪盤，所以點的時候輪盤不會閃一下
const sub=()=>mode==='open'||kind==='disc';
const expand=()=>{if(!dn)return;clearTimeout(dn.wait);dn.wait=0;setMode('browse');hub=true;mark();show()};
S.onpointerdown=e=>{S.setPointerCapture?.(e.pointerId);dn={from:mode,moved:false,s0:flat()?cur():si,x:e.clientX,y:e.clientY,q:polar(e),wait:0};
  if(mode==='browse')move(polar(e));else if(sub())dn.wait=setTimeout(expand,250);else expand()};
// 只有兩段：打開是中尺寸，手指拉到中尺寸外緣再出去一點就換成大尺寸，這次操作內不再縮回去
S.onpointermove=e=>{if(!dn)return;if(dn.wait){if(Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<8)return;expand()}if(!big&&mode==='browse'){const p=S.getBoundingClientRect();if(Math.hypot(e.clientX-p.right,e.clientY-p.bottom)>parseFloat(getComputedStyle(S).width)*.84){big=true;show()}}if(move(polar(e))){dn.moved=true;tick(hub?700:1500)}};
S.onpointerup=()=>{if(!dn)return;const d=dn;dn=null;
  // 快速點一下：課程頁的右下角整塊都是返回；討論的分類輪盤點圓心返回、點分類名字直接換到那一類
  if(d.wait){clearTimeout(d.wait);const q=d.q;if(kind==='disc'&&q.r>=HUB+12){if(onFan(q)&&dialPick(q.a)!==cur()){setCur(dialPick(q.a));learn('disc');tick();mark()}return}goHome();return}
  if(flat()){if(d.s0!==cur())learn('semdial');hub=false;if(d.from==='browse'||d.moved)setMode('closed');else mark();return}
  if(hub){hub=false;if(d.from==='closed'&&!d.moved){mark();show()}else{setMode('closed')}}
  else if(it>=0){setMode('open')}};
S.onpointercancel=()=>{if(dn)clearTimeout(dn.wait);dn=null;hub=false;mark();show()};
$('close').onclick=()=>setMode('closed');
// 鍵盤：方向鍵依序走過全部的課，Esc 在任何地方都是返回
S.onkeydown=e=>{const d={ArrowDown:1,ArrowLeft:1,ArrowUp:-1,ArrowRight:-1}[e.key];
  if(flat()){if(d){e.preventDefault();if(mode!=='browse')setMode('browse');setCur(cur()+d);learn('semdial');tick();mark()}return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();setMode(mode==='browse'&&it>=0?'open':'browse')}
  if(d){e.preventDefault();if(mode!=='browse')setMode('browse');it=Math.max(0,Math.min(RING.length-1,it<0?0:it+d));tick();mark();show()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='closed'&&!$('drawer').classList.contains('on'))setMode('closed')});
// 玻璃底是輪盤後面的一層 HTML（SVG 做不到背景模糊），跟著輪盤縮放和隱藏
new MutationObserver(()=>$('glass').setAttribute('class',S.getAttribute('class'))).observe(S,{attributes:true,attributeFilter:['class']});
build();
// 翻到學期頁，輪盤換成學期，但平常縮在角落不擋成績；手指按上去才放大，放開縮回。離開學期頁就換回課程
function setKind(k){kind=k;hub=false;it=-1;build();setMode('closed')}
const textSet=()=>`<div class="seg3" role="radiogroup" aria-label="文字量">${[['full','完整'],['std','標準'],['min','精簡']].map(([k,t])=>`<button role="radio" aria-checked="${k===TL}" data-t="${k}"${k===TL?' class="on"':''}>${t}</button>`).join('')}</div>
  <div class="s" style="margin-top:10px;line-height:1.6">完整：全部說明和教學提示<br>標準：拿掉教學提示<br>精簡：只留一句話和名稱，其他看點和圖示</div>
  <div class="s" data-lv="4" style="margin-top:10px">教學提示做過 3 次就會自己消失。</div>`;
function drawLens(){const g=$('glass'),w=g.offsetWidth;if(!w)return;const S=Math.min(256,w),c=document.createElement('canvas');c.width=c.height=S;
  const x=c.getContext('2d'),im=x.createImageData(S,S),band=.22;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const dx=(S-i)/S,dy=(S-j)/S,d=Math.hypot(dx,dy),k=(i+j*S)*4;let vx=0,vy=0;
    if(d<1&&d>1-band){const f=((d-(1-band))/band)**2.2;vx=dx/d*f;vy=dy/d*f}
    im.data[k]=128+vx*127;im.data[k+1]=128+vy*127;im.data[k+2]=128;im.data[k+3]=255}
  x.putImageData(im,0,0);const fe=$('lensMap');fe.setAttribute('href',c.toDataURL());fe.setAttribute('width',w);fe.setAttribute('height',w);
  g.classList.remove('lens');requestAnimationFrame(()=>g.classList.add('lens'))}
if(/Chrome|Chromium|Edg\//.test(navigator.userAgent)&&!/iPhone|iPad|iPod|CriOS|EdgiOS/.test(navigator.userAgent)){drawLens();addEventListener('resize',()=>requestAnimationFrame(drawLens))}
function settings(){
 const landing=`<div class="me-sec set-sec"><label class="lbl" for="landing">開啟網站時顯示</label><select id="landing"><option value="t" ${landToday?'selected':''}>今天（依日期自動切換）</option>${PAGES.map((p,i)=>`<option value="${i}" ${!landToday&&i===home?'selected':''}>${i===0?'行程週總覽':'D'+i+' · 週'+p+' · '+(i<days.length?labels[i]:'01/16 回程')}</option>`).join('')}</select></div>`
 return landing+offlineMapBlock()+'<div class="me-sec set-sec"><div class="lbl">文字量</div>'+textSet()+'</div><div class="me-sec set-sec"><div class="lbl">外觀</div><div class="seg3">'+[['light','淺色'],['dark','深色'],['system','跟隨系統']].map(([v,n])=>'<button data-color="'+v+'" class="'+(document.documentElement.dataset.theme===v?'on':'')+'">'+n+'</button>').join('')+'</div></div>'
}
// 底部四個分頁；其他畫面是某個分頁底下的子頁，返回時回到那個分頁
const TOPS=['today','home','map','vote'],UP={plan:'home',stay:'home',food:'map',saved:'map',settings:'vote'}
const tabOf=t=>TOPS.includes(t)?t:UP[t]||'home'
const NAMES={today:'今天',settings:'設定',saved:'我的收藏',vote:'同行',food:'美食清單',plan:'編輯行程',map:'地點',stay:'住宿'}
function groupPage(){return '<div class="gtop"><button data-go="settings">我 · 設定</button><button data-go="saved">我的收藏</button></div>'+(typeof syncBlock==='function'?syncBlock():'')+ballot()}
function paintTabs(t){document.querySelectorAll('#tabs [data-tab]').forEach(b=>{if(b.dataset.tab===tabOf(t))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
function drawer(t){
 disposeAtlas();
 const on=t!=='home',panel=$('drawer'),body=$('dbody'),top=TOPS.includes(t)
 if(mode!=='closed')setMode('closed')
 paintTabs(t)
 if(on){
 const r=(document.querySelector('#tabs [data-tab="'+tabOf(t)+'"]')||$('tabs')).getBoundingClientRect()
 panel.style.setProperty('--ox',r.left+r.width/2+'px')
 $('dcrumb').textContent=NAMES[t]
 panel.setAttribute('aria-label',NAMES[t])
 const y=body.scrollTop
 body.innerHTML=({today:todayPage,settings,saved,vote:groupPage,stay,food,plan,map:mapPage})[t]()+ (t==='saved'||t==='plan'?'<button class="add" data-share>分享行程 ↗</button>':'')
 if(t==='plan'){
  body.insertAdjacentHTML('afterbegin','<button class="add" id="progress">查看旅程進度 ↗</button>')
  $('progress').onclick=openProgress
 }
 if(t==='food')refreshFoods()
 body.scrollTop=y
 if(t==='map')mountAtlas()
 }else body.innerHTML=''
 panel.classList.toggle('on',on);panel.setAttribute('aria-hidden',!on);$('veil').hidden=!on
 $('dclose').hidden=top
 $('home').hidden=!on||top;S.classList.toggle('under',on)
 $('app').inert=on;$('bar').inert=on
}
function goHome(){go(UP[tab]||'home')}
const dayHash=()=>pg?'plan-d'+pg:'plan'
// 依網址打開對應的畫面；initial 是第一次載入
function fromHash(initial){
 const h=location.hash.slice(1),m=/^plan(?:-d([1-7]))?$/.exec(h)
 if(m){
  const n=m[1]?+m[1]:0
  if(tab!=='home')go('home',{silent:true})
  $('app').scrollLeft=n*$('app').clientWidth;pg=n;dj=n;paintBar()
  return
 }
 const t=h==='map'?'map':Object.keys(ROUTES).find(k=>ROUTES[k]===h)
 if(t){go(t,{silent:!initial||h!=='map',replace:true});return}
 go(landToday?'today':'home',{silent:!initial,replace:true})
}
$('home').innerHTML=ICO.back;$('home').onclick=$('dclose').onclick=$('veil').onclick=goHome
$('drawer').addEventListener('change',e=>{
 if(e.target.id==='landing'){const v=e.target.value;landToday=v==='t';home=landToday?0:Number(v);store.set('week-home',v);toast('已更新首頁')}
})
$('drawer').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.t){TL=b.dataset.t;document.documentElement.dataset.text=TL;store.set('text',TL);drawer('settings')}
 if(b.dataset.color){store.set('theme',b.dataset.color);theme();drawer('settings')}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open&&tab!=='home')goHome()})
let start
$('drawer').addEventListener('touchstart',e=>{start=e.target.closest('#atlas')?null:e.touches[0]},{passive:true})
$('drawer').addEventListener('touchend',e=>{const end=e.changedTouches[0];if(start&&start.clientX<28&&end.clientX-start.clientX>70&&Math.abs(end.clientY-start.clientY)<45)goHome()},{passive:true})
function detail(e){
 const x=e.x
 modal(`<h2>${safe(e.name)}</h2><div class="mono">${days[e.i]} · ${safe(e.info)}</div><p>${safe(x.desc)}</p><p data-lv="3">${safe(x.address)}</p><div class="actions"><button class="smallbtn" id="checkStop">${e.done?'取消完成':'標為完成'}</button><button class="smallbtn" data-view="${safe(x.id)}">看地圖</button>${e.t==='美食'?'<button class="smallbtn" data-action="detail" data-id="'+safe(x.id)+'">餐廳詳情</button>':''}<button class="smallbtn" id="editTrip">編輯行程</button></div>`)
 $('checkStop').onclick=()=>{data.checked||={};data.checked[e.key]=!e.done;persist();$('modal').close();paint()}
 $('editTrip').onclick=()=>{$('modal').close();go('plan')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.lunch!=null)editMeal(+b.dataset.lunch)
 if(b.dataset.dinner!=null)editMeal(+b.dataset.dinner,true)
 if(b.dataset.night!=null)addNight(+b.dataset.night)
 if(b.dataset.event){const x=events.find(x=>x.key===b.dataset.event);if(x)detail(x)}
 if(b.hasAttribute('data-return')){go('home');jump(days.length)}
 if(b.dataset.date!=null)jump(+b.dataset.date)
 if(b.hasAttribute('data-date-home'))jump(0)
 if(b.dataset.add!=null)pick(days[+b.dataset.add])
 if(b.hasAttribute('data-share'))shareTrip()
})
paint();paintBar();mark();show()
if(home){$('app').scrollLeft=home*$('app').clientWidth;}
return {paint,drawer,dayHash,fromHash,jump,periods,day:()=>di}
})()
{
 const shared=/^#(plan|vote)=/.test(location.hash)
 receive()
 if(!shared)views.fromHash(true)
 addEventListener('popstate',()=>{if(!/^#(plan|vote)=/.test(location.hash))views.fromHash(false)})
}
