'use strict'
// 營業時間提醒與「換一個」
// 營業時間沒有可靠的公開資料，由使用者自己記（公休日、打烊時間），隨行程分享
const WEEK='日一二三四五六'
const weekdayOf=i=>WEEK.indexOf(days[i].split(' ')[1])
data.hours ||= {}
// 舊資料裡寫明的公休日（Dekasan 食記：週一休）
if(!data.hoursSeeded){data.hoursSeeded=1;data.hours.dekasan ||= {off:[1],close:'',src:'食記'};persist()}
const hoursOf=id=>data.hours[id]||null
function closedOn(id,i){const h=hoursOf(id);return !!h?.off?.includes(weekdayOf(i))}
// 單站提醒文字：公休最重要，其次是打烊時間
function hoursNote(id,i){const h=hoursOf(id);if(!h)return '';if(closedOn(id,i))return '週'+WEEK[weekdayOf(i)]+'公休';return h.close?h.close+' 打烊':''}
const hoursWarn=(id,i)=>closedOn(id,i)?'<span class="hwarn">⚠ '+hoursNote(id,i)+'</span>':''
// 整趟行程裡排在公休日的站
function closedConflicts(){return days.flatMap((d,i)=>(data.plan[d]||[]).filter(id=>closedOn(id,i)).map(id=>({i,id,x:byId(id)}))).filter(c=>c.x)}

function hoursBlock(id){
 const h=hoursOf(id)||{off:[],close:''}
 return '<h3 class="dh">營業時間 <small>自己記，會跟著行程分享</small></h3><div class="hset" data-hid="'+safe(id)+'"><div class="hoff" role="group" aria-label="公休日">'
  +[...WEEK].map((w,k)=>'<button data-hoff="'+k+'" aria-pressed="'+h.off.includes(k)+'" aria-label="週'+w+'公休">'+w+'</button>').join('')
  +'</div><label>打烊<input type="time" data-hclose value="'+safe(h.close||'')+'"></label></div>'
  +(h.src?'<p class="muted">公休日來自'+safe(h.src)+'，出發前再確認一次。</p>':'<p class="muted">點星期幾標成公休；排在公休日的站會在行程裡提醒。</p>')
}
function saveHours(id,f){const h=data.hours[id] ||= {off:[],close:''};f(h);delete h.src;if(!h.off.length&&!h.close)delete data.hours[id];persist()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-hoff]');if(!b)return
 const id=b.closest('[data-hid]').dataset.hid,k=+b.dataset.hoff
 saveHours(id,h=>{h.off=h.off.includes(k)?h.off.filter(x=>x!==k):[...h.off,k].sort()})
 b.setAttribute('aria-pressed',hoursOf(id)?.off.includes(k)||false)
 if(tab!=='map')render()
 toast(b.getAttribute('aria-pressed')==='true'?'已標記週'+WEEK[k]+'公休':'已取消週'+WEEK[k]+'公休')
})
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-hclose]'))return
 const id=e.target.closest('[data-hid]').dataset.hid,v=e.target.value
 saveHours(id,h=>h.close=/^\d\d:\d\d$/.test(v)?v:'')
 if(tab!=='map')render()
 toast(v?'已記下 '+v+' 打烊':'已清除打烊時間')
})

// 換一個：同類型（美食換美食、景點換景點）、這天還沒排、離原本那站近的
function swapOptions(i,id){
 const x=byId(id),here=x&&spotOf(x);if(!here)return []
 const used=new Set(data.plan[days[i]]||[]),sight=isSight(x)
 return all().filter(y=>y!==HOTEL&&!used.has(y.id)&&isSight(y)===sight&&spotOf(y)).map(y=>[lineKm(here,spotOf(y)),y]).filter(([k])=>k<=1.5).sort((a,b)=>closedOn(a[1].id,i)-closedOn(b[1].id,i)||a[0]-b[0]).slice(0,6)
}
function openSwap(i,id){
 const x=byId(id),opts=swapOptions(i,id)
 modal('<h2>換掉 '+safe(x.name)+'</h2><p class="muted">'+dayLabel(i)+' · 離原本那站直線 1.5 km 內、這天還沒排的'+(isSight(x)?'景點與購物':'美食')+'。</p>'
  +(opts.length?'<div class="swl">'+opts.map(([k,y])=>'<button data-swapto="'+safe(y.id)+'" data-swapfrom="'+safe(id)+'" data-swapday="'+i+'"><b>'+safe(y.name)+'</b><small>'+safe(y.type||y.area)+' · '+fmtKm(k)+(closedOn(y.id,i)?' · ⚠ '+hoursNote(y.id,i):'')+'</small><span>換成這個</span></button>').join('')+'</div>'
   :'<p>附近沒有其他同類型的收藏。可以到「地點」分頁找更遠的。</p>')
  +'<button class="smallbtn full" data-action="close">不換了</button>')
}
function doSwap(i,from,to){
 const d=days[i],a=data.plan[d],k=a.indexOf(from);if(k<0)return
 const before=snap()
 a[k]=to
 for(const s of ['midday','dinner']){const v=slotGet(s,d);if(v===from)slotSet(s,d,to);else if(v==='after:'+from)slotSet(s,d,'after:'+to)}
 persist();$('#modal').close();render()
 undoToast('已換成 '+byId(to).name,()=>restore(before))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-swap],[data-swapto]');if(!b)return
 if(b.dataset.swapto)doSwap(+b.dataset.swapday,b.dataset.swapfrom,b.dataset.swapto)
 else openSwap(+b.dataset.swapday,b.dataset.swap)
})

// 離線地圖：只存看過的區域（OpenStreetMap 圖磚規範不允許預先大量下載）
async function fillTiles(){
 const el=document.getElementById('tileInfo');if(!el||!('caches' in window))return
 const n=(await (await caches.open('osaka-tiles')).keys()).length
 el.textContent=n?'這台手機存了 '+n+' 張地圖圖磚（約 '+Math.max(1,Math.round(n*0.02))+' MB）。沒網路時，看過的區域仍會顯示底圖；沒看過的地方只顯示點位和路線。':'還沒存地圖。出發前在有網路時，把每天的行程路線地圖打開看一遍，那些區域就會存在這台手機。'
}
function offlineMapBlock(){queueMicrotask(fillTiles);return '<div class="me-sec set-sec"><div class="lbl">離線地圖</div><p class="muted" id="tileInfo">計算中…</p><button class="smallbtn" data-clear-tiles>清除已存地圖</button></div>'}
document.addEventListener('click',async e=>{
 if(!e.target.closest('[data-clear-tiles]'))return
 if('caches' in window)await caches.delete('osaka-tiles')
 fillTiles();toast('已清除已存地圖')
})
