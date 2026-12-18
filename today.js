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
  ...closedConflicts().map(c=>[dayLabel(c.i)+' · '+c.x.name,'這天'+hoursNote(c.id,c.i)+'，換一天或換一家','data-plan-day="'+c.i+'"']),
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
  ${next.x!==HOTEL&&hoursNote(next.x.id,i)?`<p class="${closedOn(next.x.id,i)?'hwarn':'hnote'}">${closedOn(next.x.id,i)?'⚠ 今天'+hoursNote(next.x.id,i)+'，建議換一個':hoursNote(next.x.id,i)}</p>`:''}
  <p>${safe(next.x.area)}${here?' · 從'+(prev?safe(prev.name):'住宿')+'直線 '+fmtKm(lineKm(from,here)):''}${next.x.lo!=null?' · '+price(next.x):''}</p>
  <div class="row"><a class="hot" href="${goURL(next.x)}" target="_blank" rel="noopener">導航 ↗</a><button data-check="${safe(next.key)}">到了，打勾 ✓</button>${here?`<button data-view="${safe(next.x.id)}">看地圖</button>`:''}${next.x!==HOTEL&&here?`<button data-swap="${safe(next.x.id)}" data-swapday="${i}">換一個</button>`:''}</div>
 </div>`
 const line=slots.map(([t,xs])=>xs.length?xs.map((e,j)=>`<div class="tl ${e===next?'now':''} ${e.done?'done':''}"><span class="tt">${j?'':t}</span>${stopMark(e)}<button data-event="${safe(e.key)}"><b>${safe(e.name)}</b><small>${safe(e.info||e.x.area)}${e.x!==HOTEL?hoursWarn(e.x.id,i):''}</small></button></div>`).join(''):(t==='午餐'||t==='晚餐')?`<div class="tl empty"><span class="tt">${t}</span><i class="tmark open" aria-hidden="true"></i><button data-${t==='午餐'?'lunch':'dinner'}="${i}" ${i?'':'disabled'}><small>${i?'＋ 安排'+t:'—'}</small></button></div>`:'').join('')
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

// 回顧：每天走過哪些站、打勾紀錄、直線距離；地圖用 SVG 畫點位與連線，不需要網路
function recapDays(){
 return days.map((d,i)=>{
  const list=(data.plan[d]||[]).filter(id=>id!=='hotel').map(byId).filter(Boolean).map(x=>({x,done:!!data.checked?.[i+'-'+x.id],c:spotOf(x)}))
  const walk=list.filter(e=>e.done&&e.c),pts=[[HOTEL.lat,HOTEL.lng],...walk.map(e=>e.c),[HOTEL.lat,HOTEL.lng]]
  const km=walk.length?pts.slice(1).reduce((n,p,k)=>n+lineKm(pts[k],p),0):0
  return {i,list,walk,km}
 })
}
function recapMap(rs){
 const all=[[HOTEL.lat,HOTEL.lng],...rs.flatMap(r=>r.walk.map(e=>e.c))]
 if(all.length<2)return ''
 const W=320,H=220,P=16,la=all.map(p=>p[0]),ln=all.map(p=>p[1])
 const [a0,a1,n0,n1]=[Math.min(...la),Math.max(...la),Math.min(...ln),Math.max(...ln)]
 const s=Math.min((W-2*P)/((n1-n0)*.915||1),(H-2*P)/((a1-a0)||1))
 const xy=p=>[(P+(p[1]-n0)*.915*s+((W-2*P)-(n1-n0)*.915*s)/2).toFixed(1),(H-P-(p[0]-a0)*s-((H-2*P)-(a1-a0)*s)/2).toFixed(1)]
 const h=xy([HOTEL.lat,HOTEL.lng])
 return `<svg class="rmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="走過的地點分布，示意圖，直線連接">
  ${rs.filter(r=>r.walk.length).map(r=>`<polyline points="${[[HOTEL.lat,HOTEL.lng],...r.walk.map(e=>e.c)].map(p=>xy(p).join(',')).join(' ')}" class="d${r.i%3}"/>`).join('')}
  ${rs.flatMap(r=>r.walk.map(e=>{const [x,y]=xy(e.c);return isSight(e.x)?`<rect x="${x-4}" y="${y-4}" width="8" height="8"/>`:`<circle cx="${x}" cy="${y}" r="4.5"/>`})).join('')}
  <rect class="home" x="${h[0]-6}" y="${h[1]-6}" width="12" height="12" rx="2"/></svg>`
}
function recapText(rs){
 return '大阪 2027 回顧\n'+rs.filter(r=>r.list.length).map(r=>dayLabel(r.i)+'：'+r.list.map(e=>(e.done?'✓ ':'· ')+e.x.name).join('、')).join('\n')
}
function afterPage(){
 const rs=recapDays(),total=rs.reduce((n,r)=>n+r.list.length,0),done=rs.reduce((n,r)=>n+r.walk.length+r.list.filter(e=>e.done&&!e.c).length,0),km=rs.reduce((n,r)=>n+r.km,0)
 return `<section class="tdy">
  <div class="tcount"><span class="num">${done}</span><b>/ ${total} 站走完</b></div>
  <p class="tdsub">大阪 2027 · 1/9–1/16${km?' · 打勾的站直線相連約 '+fmtKm(km):''}</p>
  ${recapMap(rs)||'<p class="muted">還沒有打勾的站。旅途中在「今天」頁按「到了，打勾」，這裡就會畫出走過的地方。</p>'}
  ${rs.filter(r=>r.list.length).map(r=>`<h3 class="th">${dayLabel(r.i)} · ${r.list.filter(e=>e.done).length} / ${r.list.length}</h3><div class="rday">${r.list.map(e=>`<div class="${e.done?'done':''}"><i class="tmark ${isSight(e.x)?'sq':''} ${e.done?'done':''}" aria-hidden="true"></i><b>${safe(e.x.name)}</b><small>${e.done?'走過':'沒去'}</small></div>`).join('')}</div>`).join('')}
  <button class="add" data-recap-copy>複製回顧文字</button>
  <p class="tnote">距離是打勾的站從住宿出發、依序直線相連再回住宿，不是實際走的路。</p>
 </section>`
}

// 預覽：還沒出發也能先看旅途中與回程日的樣子
function previewBar(ph){
 const auto=!todayPreview
 return `<div class="tprev" role="group" aria-label="預覽其他階段"><small>預覽</small>${[['','自動'],['before','出發前'],['trip','旅途中'],['depart','回程日'],['after','回顧']].map(([k,t])=>`<button data-preview="${k}" aria-pressed="${k?!auto&&ph.phase===k:auto}">${t}</button>`).join('')}</div>`+
  (ph.phase==='trip'&&!auto?`<div class="tprev days">${days.map((d,i)=>`<button data-preview="trip" data-pday="${i}" aria-pressed="${ph.day===i}">${weekName(i).slice(1)} ${d.split(' ')[0].split('/')[1]}</button>`).join('')}</div>`:'')
}

function todayPage(){
 const ph=todayPhase()
 const body=ph.phase==='before'?beforePage():ph.phase==='trip'?tripPageToday(ph.day):ph.phase==='depart'?departPage():afterPage()
 return body+previewBar(ph)
}

document.addEventListener('click',e=>{
 const b=e.target.closest('#dbody button,#dbody a');if(!b||tab!=='today')return
 const {check,preview,pday,planDay}=b.dataset
 if(check){
  const before=snap()
  data.checked||={}
  data.checked[check]=true;persist();render()
  undoToast('已完成',()=>restore(before))
 }else if(preview!=null){
  const was=JSON.stringify(todayPreview)
  todayPreview=preview?{phase:preview,day:pday!=null?+pday:Math.min(3,days.length-1)}:null
  render()
  if(JSON.parse(was||'null')?.phase!==todayPreview?.phase)$('#dbody').scrollTop=0
 }else if('recapCopy' in b.dataset){
  navigator.clipboard?.writeText(recapText(recapDays())).then(()=>toast('已複製回顧文字'),()=>toast('無法複製，請手動選取'))
 }else if(planDay!=null){
  go('home');views.jump(+planDay)
 }
})
