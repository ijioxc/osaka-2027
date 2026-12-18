// 行程清單手勢：長按拖曳換順序、往左滑移除，兩者都可復原
(()=>{
 const HOLD=350,SWIPE=84
 let g=null
 const rows=()=>[...g.list.querySelectorAll('.trip-item[data-day]')]
 function end(){clearTimeout(g?.timer);document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancel);document.removeEventListener('touchmove',block)}
 function block(e){if(g&&(g.mode==='drag'||g.mode==='swipe'))e.preventDefault()}
 document.addEventListener('pointerdown',e=>{
  const row=e.target.closest('#dbody .trip-item[data-day]')
  if(!row||e.button>0||e.target.closest('input,select,textarea'))return
  g={row,list:row.parentNode,x:e.clientX,y:e.clientY,id:e.pointerId,mode:'wait',dy:0}
  g.timer=setTimeout(startDrag,e.target.closest('.grip')?120:HOLD)
  document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancel)
  document.addEventListener('touchmove',block,{passive:false})
 })
 function startDrag(){
  if(!g||g.mode!=='wait')return
  g.mode='drag';g.row.classList.add('dragging');g.list.classList.add('sorting');g.top=g.row.getBoundingClientRect().top
  navigator.vibrate?.(12)
 }
 function move(e){
  if(!g||e.pointerId!==g.id)return
  const dx=e.clientX-g.x,dy=e.clientY-g.y
  if(g.mode==='wait'){
   if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.4){clearTimeout(g.timer);g.mode='swipe';g.row.classList.add('swiping')}
   else if(Math.hypot(dx,dy)>8){end();g=null;return}
  }
  if(g.mode==='swipe'){const t=Math.min(0,dx);g.row.style.transform='translateX('+t+'px)';g.row.classList.toggle('armed',t<-SWIPE)}
  if(g.mode==='drag'){
   g.row.style.transform='translateY('+(e.clientY-g.y+g.dy)+'px)'
   const mid=g.row.getBoundingClientRect(),c=mid.top+mid.height/2,list=rows(),k=list.indexOf(g.row)
   const prev=list[k-1],next=list[k+1]
   if(prev){const r=prev.getBoundingClientRect();if(c<r.top+r.height/2){g.list.insertBefore(g.row,prev);g.dy+=r.height+gap(prev);g.row.style.transform='translateY('+(e.clientY-g.y+g.dy)+'px)'}}
   if(next){const r=next.getBoundingClientRect();if(c>r.top+r.height/2){g.list.insertBefore(next,g.row);g.dy-=r.height+gap(next);g.row.style.transform='translateY('+(e.clientY-g.y+g.dy)+'px)'}}
  }
 }
 const gap=el=>parseFloat(getComputedStyle(el).marginBottom)||0
 function cancel(){if(!g)return;const {row,list}=g;end();row.style.transform='';row.classList.remove('dragging','swiping','armed');list.classList.remove('sorting');g=null;render()}
 function up(e){
  if(!g||e.pointerId!==g.id)return
  const {row,list,mode}=g,d=row.dataset.day,dx=e.clientX-g.x;end();g=null
  row.classList.remove('dragging','armed');list.classList.remove('sorting')
  if(mode==='swipe'){
   if(dx<-SWIPE){
    const j=+row.dataset.index,before=snap(),x=byId(data.plan[d][j])
    row.style.transform='translateX(-110%)';row.style.opacity='0'
    data.plan[d].splice(j,1);persist();setTimeout(render,160)
    undoToast('已移除 '+(x?.name||''),()=>restore(before))
   }else{row.style.transform='';setTimeout(()=>row.classList.remove('swiping'),200)}
   suppress()
  }else if(mode==='drag'){
   row.style.transform=''
   const old=data.plan[d],order=[...list.querySelectorAll('.trip-item[data-day="'+CSS.escape(d)+'"]')].map(r=>old[+r.dataset.index])
   if(order.join()!==old.join()){const before=snap();data.plan[d]=order;persist();render();undoToast('已調整順序',()=>restore(before))}
   suppress()
  }
 }
 // 拖曳或滑動結束後 400ms 內的點擊不算數，避免誤觸按鈕或連結
 let quiet=0
 const suppress=()=>quiet=Date.now()+400
 addEventListener('click',e=>{if(Date.now()<quiet){e.stopPropagation();e.preventDefault()}},true)
 addEventListener('contextmenu',e=>{if(e.target.closest('#dbody .trip-item[data-day]'))e.preventDefault()})
})()

// 離線提示與離線快取
;(()=>{
 const bar=document.createElement('div');bar.id='offline';bar.setAttribute('role','status');bar.textContent='離線中 · 變更會保留在這台手機'
 document.body.append(bar)
 const set=()=>document.documentElement.classList.toggle('offline',!navigator.onLine)
 addEventListener('online',()=>{set();toast('已恢復連線')});addEventListener('offline',set);set()
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))
})()
