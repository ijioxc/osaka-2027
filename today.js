'use strict'
// 今天：依日本時間自動切換三種內容
// 出發前：倒數、待決事項、每天排了幾站；旅途中：下一站、今日時間軸、附近收藏；回程日：機場時程
let todayPreview=null
const tripISO=i=>'2027-'+days[i].split(' ')[0].split('/').map(n=>n.padStart(2,'0')).join('-')
const RETURN_DAY='2027-01-16'
const tokyoDate=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'})
function todayPhase(){
 if(todayPreview)return todayPreview
 const d=tokyoDate()
 if(d<tripISO(0))return {phase:'before'}
 const i=days.findIndex((_,k)=>tripISO(k)===d)
 if(i>=0)return {phase:'trip',day:i}
 return {phase:d===RETURN_DAY?'depart':'after'}
}
const daysUntil=iso=>{const [a,b]=[iso,tokyoDate()].map(s=>Date.UTC(...s.split('-').map((n,k)=>k===1?n-1:+n)));return Math.round((a-b)/864e5)}
const spotOf=x=>x.lat!=null?[x.lat,x.lng]:tripSpots[x.id]||null
// 直線距離（公里），不是實際步行距離
const lineKm=(a,b)=>Math.hypot((a[0]-b[0])*111,(a[1]-b[1])*91.5)
const fmtKm=k=>k<1?Math.round(k*100)*10+' m':k.toFixed(1)+' km'
const goURL=x=>{const c=spotOf(x);return 'https://www.google.com/maps/dir/?api=1&destination='+(c?c[0]+','+c[1]:encodeURIComponent((x.address||x.name)+' 日本'))+'&travelmode=transit'}
const hotelURL='https://www.google.com/maps/dir/?api=1&destination='+HOTEL.lat+','+HOTEL.lng+'&travelmode=transit'
const weekName=i=>'週'+days[i].split(' ')[1]
const dayLabel=i=>(i?'D'+i:'抵達')+' · '+weekName(i)+' '+days[i].split(' ')[0]
const stopCount=i=>(data.plan[days[i]]||[]).filter(id=>id!=='hotel').length
const stopMark=e=>`<i class="tmark ${e.t==='景點'?'sq':e.t==='住宿'?'home':''} ${e.done?'done':''}" aria-hidden="true"></i>`

// 依日頁的時段排好：上午、午餐、下午、晚餐、晚上
function slotsOf(i){
 const p=views.periods(i)
 return [['上午',p.am],['午餐',p.selected?[p.selected]:[]],['下午',p.pm],['晚餐',p.dinner?[p.dinner]:[]],['晚上',p.night]]
}

function beforePage(){
 const n=daysUntil(tripISO(0)),votes=people().length
 const todo=[
  ['第二間住宿','1/13 起的飯店名稱與地址待補','data-go="stay"'],
  ['回程航班','暫按 14:55 起飛規劃，航班待確認','data-plan-day="'+days.length+'"'],
  ...(votes<4?[['美食投票','已收 '+votes+' / 4 人的票單','data-tab="vote"']]:[]),
  ...days.map((_,i)=>i).filter(i=>i&&!stopCount(i)).map(i=>[dayLabel(i),'這一天還沒有安排','data-plan-day="'+i+'"'])
 ]
 const most=Math.max(4,...days.map((_,i)=>stopCount(i)))
 return `<section class="tdy">
  <div class="tcount"><span class="num">${n}</span><b>${n===1?'明天出發':'天後出發'}</b></div>
  <p class="tdsub">1/9 週六 約 22:00 抵達 · ${safe(HOTEL.name)}</p>
  <h3 class="th">待決事項 · ${todo.length}</h3>
  <div class="ttodo">${todo.map(([t,s,a],k)=>`<button ${a} class="${k?'':'first'}"><b>${safe(t)}</b><small>${safe(s)}</small><span aria-hidden="true">›</span></button>`).join('')}</div>
  <h3 class="th">每天排了幾站</h3>
  <div class="tbars">${days.map((d,i)=>i?`<button data-plan-day="${i}" aria-label="${dayLabel(i)}，${stopCount(i)} 站"><span>${weekName(i).slice(1)} ${d.split(' ')[0].split('/')[1]}</span><i><b style="width:${stopCount(i)/most*100}%"></b></i><em class="${stopCount(i)?'':'zero'}">${stopCount(i)}</em></button>`:'').join('')}</div>
  <button class="add" data-share>分享行程 ↗</button>
 </section>`
}

function tripPageToday(i){
 const slots=slotsOf(i),list=slots.flatMap(([,xs])=>xs).filter(e=>i===0||e.x!==HOTEL)
 const next=list.find(e=>!e.done),k=list.indexOf(next),prev=list.slice(0,Math.max(k,0)).reverse().find(e=>spotOf(e.x))
 const here=next&&spotOf(next.x),from=prev?spotOf(prev.x):[HOTEL.lat,HOTEL.lng]
 const done=list.filter(e=>e.done).length
 let card
 if(!list.length)card=`<div class="tnow"><div class="lb"><span>${dayLabel(i)}</span></div><h2>這一天還沒有安排</h2><div class="row"><button data-plan-day="${i}" class="hot">去排行程</button><a href="${hotelURL}" target="_blank" rel="noopener">回飯店 ↗</a></div></div>`
 else if(!next)card=`<div class="tnow"><div class="lb"><span>${dayLabel(i)}</span><span>${done} / ${list.length}</span></div><h2>今天的行程都完成了</h2><div class="row"><a class="hot" href="${hotelURL}" target="_blank" rel="noopener">回飯店 ↗</a></div></div>`
 else card=`<div class="tnow">
  <div class="lb"><span>下一站 · ${k+1} / ${list.length}</span><span>${next.t==='景點'?'■ 景點':next.t==='住宿'?'住宿':'○ 美食'}</span></div>
  <h2>${safe(next.name)}</h2>
  <p>${safe(next.x.area)}${here?' · 從'+(prev?safe(prev.name):'住宿')+'直線 '+fmtKm(lineKm(from,here)):''}${next.x.lo!=null?' · '+price(next.x):''}</p>
  <div class="row"><a class="hot" href="${goURL(next.x)}" target="_blank" rel="noopener">導航 ↗</a><button data-check="${safe(next.key)}">到了，打勾 ✓</button>${here?`<button data-view="${safe(next.x.id)}">看地圖</button>`:''}</div>
 </div>`
 const line=slots.map(([t,xs])=>xs.length?xs.map((e,j)=>`<div class="tl ${e===next?'now':''} ${e.done?'done':''}"><span class="tt">${j?'':t}</span>${stopMark(e)}<button data-event="${safe(e.key)}"><b>${safe(e.name)}</b><small>${safe(e.info||e.x.area)}</small></button></div>`).join(''):(t==='午餐'||t==='晚餐')?`<div class="tl empty"><span class="tt">${t}</span><i class="tmark open" aria-hidden="true"></i><button data-${t==='午餐'?'lunch':'dinner'}="${i}" ${i?'':'disabled'}><small>${i?'＋ 安排'+t:'—'}</small></button></div>`:'').join('')
 // 下一站附近 1.2 km 內、今天還沒排的收藏
 const planned=new Set(list.map(e=>e.x.id))
 const near=here?all().filter(x=>x!==HOTEL&&!planned.has(x.id)&&spotOf(x)).map(x=>[lineKm(here,spotOf(x)),x]).filter(([d])=>d<=1.2).sort((a,b)=>a[0]-b[0]).slice(0,3):[]
 const late=i>=4?'<p class="tnote">1/13 之後的住宿待確認，暫時導航到 '+safe(HOTEL.name)+'。</p>':''
 return `<section class="tdy">
  <p class="tdsub">${dayLabel(i)}${dayNotes[i]?' · '+safe(dayNotes[i]):''}</p>
  ${card}
  <div class="tline">${line||''}</div>
  ${near.length?`<h3 class="th">${safe(next.name)}附近的收藏 · 直線 1.2 km 內</h3><div class="tnear">${near.map(([d,x])=>`<div><a href="${mapURL(x)}" target="_blank" rel="noopener"><b>${safe(x.name)}</b><small>${safe(x.type)} · ${fmtKm(d)}</small></a><button data-action="addplan" data-id="${safe(x.id)}" aria-label="把 ${safe(x.name)} 加入行程">＋</button></div>`).join('')}</div>`:''}
  <a class="add" href="${hotelURL}" target="_blank" rel="noopener">回飯店 ↗</a>${late}
 </section>`
}

function departPage(){
 const flight=document.querySelector('#departure .flight')
 return `<section class="tdy"><p class="tdsub">D7 · 週六 1/16 · 回程</p><div class="flight tflight">${flight?flight.innerHTML:''}</div></section>`
}

function afterPage(){
 const keys=days.flatMap((d,i)=>(data.plan[d]||[]).filter(id=>id!=='hotel').map(id=>i+'-'+id))
 const done=keys.filter(k=>data.checked?.[k]).length
 return `<section class="tdy"><div class="tcount"><span class="num">${done}</span><b>/ ${keys.length} 站走完</b></div><p class="tdsub">大阪 2027 旅程已結束</p><button class="add" data-tab="home">看整趟行程</button></section>`
}

// 預覽：還沒出發也能先看旅途中與回程日的樣子
function previewBar(ph){
 const auto=!todayPreview
 return `<div class="tprev" role="group" aria-label="預覽其他階段"><small>預覽</small>${[['','自動'],['before','出發前'],['trip','旅途中'],['depart','回程日']].map(([k,t])=>`<button data-preview="${k}" aria-pressed="${k?!auto&&ph.phase===k:auto}">${t}</button>`).join('')}</div>`+
  (ph.phase==='trip'&&!auto?`<div class="tprev days">${days.map((d,i)=>`<button data-preview="trip" data-pday="${i}" aria-pressed="${ph.day===i}">${weekName(i).slice(1)} ${d.split(' ')[0].split('/')[1]}</button>`).join('')}</div>`:'')
}

function todayPage(){
 const ph=todayPhase()
 const body=ph.phase==='before'?beforePage():ph.phase==='trip'?tripPageToday(ph.day):ph.phase==='depart'?departPage():afterPage()
 return body+previewBar(ph)
}

function undoToast(msg,undo){
 const t=$('#toast')
 t.innerHTML=safe(msg)+' <button class="undo">復原</button>'
 t.classList.remove('off')
 t.querySelector('.undo').onclick=()=>{undo();t.classList.add('off')}
 clearTimeout(window.tt);window.tt=setTimeout(()=>t.classList.add('off'),4000)
}

document.addEventListener('click',e=>{
 const b=e.target.closest('#dbody button,#dbody a');if(!b||tab!=='today')return
 const {check,preview,pday,planDay}=b.dataset
 if(check){
  data.checked||={}
  data.checked[check]=true;persist();render()
  undoToast('已完成',()=>{delete data.checked[check];persist();render()})
 }else if(preview!=null){
  const was=JSON.stringify(todayPreview)
  todayPreview=preview?{phase:preview,day:pday!=null?+pday:Math.min(3,days.length-1)}:null
  render()
  if(JSON.parse(was||'null')?.phase!==todayPreview?.phase)$('#dbody').scrollTop=0
 }else if(planDay!=null){
  go('home');views.jump(+planDay)
 }
})
