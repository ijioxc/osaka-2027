// 收到分享行程時：逐項列出差異，勾選後合併，不再整份取代
let mergeIn=null
function mergeDiff(inc){
 const items=[]
 days.forEach((d,i)=>{
  const mine=data.plan[d]||[],theirs=inc.plan[i].filter(byId)
  theirs.forEach((id,k)=>{if(!mine.includes(id))items.push({t:'add',i,id,after:theirs.slice(0,k).reverse().find(x=>mine.includes(x))||null,on:true})})
  mine.forEach(id=>{if(!theirs.includes(id))items.push({t:'del',i,id,on:false})})
  const a=mine.filter(x=>theirs.includes(x)),b=theirs.filter(x=>mine.includes(x))
  if(a.length>1&&a.join()!==b.join())items.push({t:'order',i,order:b,on:false})
  if(inc.slots)['midday','dinner'].forEach(k=>{const v=inc.slots[i][k]??null;if(v!==slotGet(k,d))items.push({t:'slot',i,k,v,on:false})})
 })
 return items
}
function mergeRow(x,n){
 const p=x.id&&byId(x.id),name=p?safe(p.name):'',tag='<b class="mday">'+(x.i?'D'+x.i:'抵達')+'</b>'
 const txt=x.t==='add'?'＋ 加入 '+name:x.t==='del'?'− 移除 '+name+'<small>對方的行程沒有這站</small>':x.t==='order'?'⇅ 改成對方的順序<small>'+x.order.map(id=>safe(byId(id).name)).join(' → ')+'</small>':(x.k==='midday'?'午餐':'晚餐')+'分時改成「'+safe(x.v??'未設定')+'」'
 return '<label class="mrow">'+tag+'<span>'+txt+'</span><input type="checkbox" data-merge="'+n+'"'+(x.on?' checked':'')+'></label>'
}
function openMerge(inc){
 const items=mergeDiff(inc),skipped=inc.plan.flat().filter(id=>!byId(id)).length
 // 對方記的營業時間：自己沒記過的店才收下
 const learned=Object.entries(inc.hours||{}).filter(([id])=>byId(id)&&!data.hours[id])
 learned.forEach(([id,h])=>data.hours[id]={off:[...new Set(h.off)].sort(),close:h.close||'',src:inc.by?inc.by+' 的紀錄':'分享的紀錄'})
 if(learned.length){persist();render()}
 if(!items.length){toast('收到的行程和你的一樣'+(learned.length?'，另收下 '+learned.length+' 家店的營業時間':''));return}
 mergeIn={inc,items}
 const who=inc.by?safe(inc.by)+' 分享的行程':'收到一份行程'
 modal('<h2>'+who+'</h2><p class="muted">預設只加入你沒有的地點；移除、換順序、分時改動要勾了才會套用。</p>'
  +(data.nick?'':'<label class="mnick">你的暱稱（分享時讓對方知道是誰）<input id="mergeNick" maxlength="12" placeholder="例如：小安"></label>')
  +'<div class="mlist">'+items.map(mergeRow).join('')+'</div>'
  +(learned.length?'<p class="muted">已收下 '+learned.length+' 家你沒記過的營業時間。</p>':'')+(skipped?'<p class="muted">有 '+skipped+' 個對方自訂的地點這台手機沒有，已略過。</p>':'')
  +'<div class="mact"><button class="smallbtn primary" data-action="merge-apply">合併 <span id="mergeN"></span> 項</button><button class="smallbtn" data-action="merge-all">全部用對方的</button><button class="smallbtn" data-action="close">取消</button></div>')
 mergeCount()
}
function mergeCount(){const n=document.querySelectorAll('[data-merge]:checked').length,s=$('#mergeN');if(s){s.textContent=n;s.parentNode.disabled=!n}}
function mergeApply(all){
 if(!mergeIn)return
 const {inc,items}=mergeIn,before=snap(),nick=$('#mergeNick')?.value.trim()
 if(nick)data.nick=nick
 if(all){
  if(!confirm('用對方的行程取代你這 7 天的安排？'))return
  days.forEach((d,i)=>{data.plan[d]=inc.plan[i].filter(byId);if(inc.slots){const o={};['midday','dinner'].forEach(k=>{if(inc.slots[i][k]!=null)o[k]=inc.slots[i][k]});data.slots[d]=o}})
 }else{
  const on=[...document.querySelectorAll('[data-merge]:checked')].map(c=>items[+c.dataset.merge])
  on.filter(x=>x.t==='order').forEach(x=>{const d=days[x.i],a=data.plan[d],q=[...x.order];data.plan[d]=a.map(id=>x.order.includes(id)?q.shift():id)})
  on.filter(x=>x.t==='del').forEach(x=>{const a=data.plan[days[x.i]];a.splice(a.indexOf(x.id),1)})
  on.filter(x=>x.t==='add').forEach(x=>{const a=data.plan[days[x.i]] ||= [],k=x.after?a.indexOf(x.after):-1;a.splice(k+1,0,x.id)})
  on.filter(x=>x.t==='slot').forEach(x=>slotSet(x.k,days[x.i],x.v))
 }
 persist();mergeIn=null;$('#modal').close();go('home')
 undoToast(all?'已改用對方的行程':'已合併',()=>restore(before))
}
document.addEventListener('change',e=>{if(e.target.matches('[data-merge]'))mergeCount()})
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="merge-"]');if(b){e.stopPropagation();mergeApply(b.dataset.action==='merge-all')}},true)
// 網站已開著時再點分享連結，網址只會改 # 後面，不會重新載入
addEventListener('hashchange',()=>{if(/^#(plan|vote)=/.test(location.hash))receive()})
