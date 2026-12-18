'use strict'
const reviews={
 chiyo:['厚切豬排很吸睛。有食客覺得肉質軟，但偏乾、上桌時不夠熱。','https://map.yahoo.co.jp/v3/place/Glf2QIRif4U/review/M5EtaeVrQBCgYP5LVTcJ3Q'],
 dekasan:['食記提到牛肉份量很足。店內只有 6 席，四人同行可考慮外帶。週一休。','https://sandwichhansokuda.foodre.jp/'],
 melt:['食客提醒店面不顯眼，可找可可豆圖案。內外都有座位，適合逛街途中歇腳。',byId('melt').source],
 lamp:['食客喜歡能加點不同配菜，漢堡排的多蜜醬口味濃厚。價位沿用原清單。','https://retty.me/area/PRE27/ARE92/SUB62105/100000707024/'],
 getsu:['玉子燒口感滑嫩，配甜鹹牛肉，千圓午餐的性價比受好評。售完就收。','https://tabelog.com/osaka/A2701/A270104/27144373/dtlrvwlst/']
}
function reviewNote(x){
 const r=recommended.includes(x.id)&&reviews[x.id]
 return r? `<p class="subtitle">${r[0]} <a target="_blank" rel="noopener" href="${r[1]}">看食記 ↗</a></p>`:''
}
data.guests ||= {}
data.must ||= []
function myPrefs(){return {name:data.nick||'',cap:data.cap||0,total:data.tripCap||0,must:data.must}}
function importBallot(id,v,extra){
 if(id===data.me)return toast('這是自己的票單')
 const p=extra?JSON.parse(decodeURIComponent(extra)):{name:'',cap:0,total:0,must:[]}
 if(typeof p.name!=='string'||p.name.length>16||![p.cap,p.total].every(n=>Number.isSafeInteger(n)&&n>=0)||!Array.isArray(p.must)||!p.must.every(x=>v.includes(x)))throw Error()
 if(!data.votes[id]&&Object.keys(data.votes).length>=4)return toast('已滿四人，請先在同行頁移除一張舊票單，再開一次連結')
 // 直接收下，提示列可以復原
 const before=snap(),had=!!data.votes[id]
 data.votes[id]=[...new Set(v)]
 data.guests[id]={name:p.name,cap:p.cap,total:p.total,must:p.must}
 persist()
 undoToast((had?'已更新 ':'已加入 ')+(p.name||id.slice(0,5))+' 的票單（'+(v.length?v.length+' 家':'空白票')+'）',()=>restore(before))
}
function people(){return Object.keys(data.votes).map(id=>({id,...(id===data.me?myPrefs():data.guests[id]||{})}))}
function score(id){return people().reduce((a,p)=>a+(data.votes[p.id].includes(id)?(p.must?.includes(id)?3:1):0),0)}
function voteButton(x){
 if(!recommended.includes(x.id))return ''
 const yes=data.votes[data.me].includes(x.id),must=data.must.includes(x.id)
 return `<span class="taste">${['想吃','必吃'].map((t,i)=>`<button data-pick="${x.id}" data-level="${i}" aria-pressed="${yes&&must===!!i}">${t}</button>`).join('')}</span>`
}
const slots=[['dekasan',1,'午餐'],['chiyo',1,'晚餐'],['lamp',2,'午餐'],['getsu',3,'午餐'],['melt',3,'下午茶']]
function optionsForGroup(){
 const team=people(),limit=k=>Math.min(...team.map(p=>p[k]||Infinity))
 const eligible=slots.filter(([id])=>score(id)&&yen(byId(id).hi)<=limit('cap'))
 let sets=[{items:[],cost:0,points:0}]
 for(const slot of eligible){
 const id=slot[0]
 sets.push(...sets.map(s=>({items:[...s.items,slot],cost:s.cost+yen(byId(id).hi),points:s.points+score(id)})).filter(s=>s.cost<=limit('total')))
 }
 return sets.slice(1).sort((a,b)=>b.points-a.points||a.cost-b.cost)
}
function results(){
 const team=people(),sets=optionsForGroup()
 const limit=k=>Math.min(...team.map(p=>p[k]||Infinity))
 const money=n=>isFinite(n)?'NT$'+n:'不限'
 return `<h3>排餐建議 · ${team.length}/4 人</h3><p>取同行者最低上限，每餐 ${money(limit('cap'))}，全程每人 ${money(limit('total'))}。按最高餐價估算，只計下列入選餐點。</p>`+
 (team.length>4?'請移除多餘票單。':sets.slice(0,3).map((s,i)=>`<section class="proposal"><strong>${['首選','備選一','備選二'][i]} · ${s.points} 分</strong><b>NT$${s.cost}／人</b>${s.items.map(([id,d,t])=>`<p>${days[d]} ${t} · ${byId(id).name}</p>`).join('')}<button class="smallbtn" data-apply="${i}">套用到行程</button></section>`).join('')||'<p>還沒有可排的組合。先投票，或檢查每餐與全程上限。</p>')
}
function ballot(){
 return `<section class="panel"><h3>我的票單</h3><p>想吃 1 分，必吃 3 分。再按一次取消。每家店加總所有人的分數。</p>
 <div class="dfields">${[['nick','暱稱'],['cap','每餐 NT$'],['tripCap','全程 NT$']].map(([k,t],i)=>`<label>${t}<input data-pref="${k}" ${i?'type="number" min="0" inputmode="numeric" placeholder="不限"':'maxlength="16" placeholder="我"'} value="${safe(String(data[k]||''))}"></label>`).join('')}</div>
 ${seed.slice().sort((a,b)=>score(b.id)-score(a.id)).map(x=>`<div class="mini-row"><strong class="grow">${x.name}<small>最高 NT$${yen(x.hi)} · ${score(x.id)} 分</small></strong>${voteButton(x)}</div>`).join('')}
 <button class="smallbtn primary" id="sendVote">分享我的票單 ↗</button> <button class="smallbtn" data-go="food">逛清單</button>
 <p>連結含暱稱、預算與選票。請其他三人傳給同一人開啟合併，改票後重傳。每台裝置算一人。</p>
 ${people().filter(p=>p.id!==data.me).map(p=>`<div class="mini-row">${safe(p.name||p.id.slice(0,5))} · ${data.votes[p.id].length} 家<button data-drop="${safe(p.id)}">移除</button></div>`).join('')}</section>
 <section class="panel" id="choices">${results()}</section><p class="footnote">依原行程商圈與餐期安排有票的店，總分高優先，同分選較便宜的組合。自訂店另排，出發前請確認營業時間。</p>`
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.pref
 if(!k)return
 data[k]=k==='nick'?e.target.value:Math.min(99999999,Math.max(0,Math.floor(+e.target.value||0)))
 persist()
 $('#choices').innerHTML=results()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {pick,level,drop,apply}=b.dataset
 if(pick){
 const v=data.votes[data.me],cancel=v.includes(pick)&&data.must.includes(pick)===(level==='1')
 data.must=data.must.filter(x=>x!==pick)
 data.votes[data.me]=v.filter(x=>x!==pick)
 if(!cancel){data.votes[data.me].push(pick);if(level==='1')data.must.push(pick)}
 persist();render()
 }else if(drop&&drop!==data.me){
 const before=snap(),who=data.guests[drop]?.name||drop.slice(0,5)
 delete data.guests[drop];delete data.votes[drop];persist();render()
 undoToast('已移除 '+who+' 的票單',()=>restore(before))
 }else if(apply!=null){
 const s=optionsForGroup()[apply]
 if(!s)return
 const before=snap()
 for(const d of days)data.plan[d]=(data.plan[d]||[]).filter(id=>!recommended.includes(id))
 for(const d of days.slice(1,4))for(const k of ['midday','dinner'])slotSet(k,d,null)
 for(const [id,i,t] of s.items){
 const list=data.plan[days[i]]
 if(t==='午餐')list.unshift(id);else list.push(id)
 if(t!=='下午茶')slotSet(t==='午餐'?'midday':'dinner',days[i],id)
 }
 persist();go('plan');undoToast('已套用排餐，其他地點保留',()=>restore(before))
 }
})
