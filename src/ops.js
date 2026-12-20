const modal=document.querySelector('dialog'),mainPanel=document.querySelector('main')
const stack=[],key='clavion.reviews'
let reviews=[],storageError=false
try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]')
 if(!Array.isArray(saved))throw Error()
 reviews=saved
}catch{storageError=true}
function countCases(){$('badge').textContent=reviews.length||''}
countCases()
function persist(){
 try{
 if(storageError)throw Error()
 localStorage.setItem(key,JSON.stringify(reviews))
 }catch{storageError=true}
 countCases()
}
function stashDialog(){
 if(!modal.open){stack.length=0;return}
 if($('name').textContent==='Detection settings')return
 stack.push({title:$('name').textContent,children:[...$('detail').childNodes],scroll:modal.scrollTop})
 if(stack.length>20)stack.shift()
}
function backDialog(){
 const prev=stack.pop()
 if(!prev)return closeDialog()
 $('detail').replaceChildren(...prev.children)
 $('name').textContent=prev.title
 modal.scrollTop=prev.scroll
}
modal.addEventListener('cancel',e=>{if(stack.length){e.preventDefault();backDialog()}})
modal.addEventListener('close',()=>{if(!modal.open)stack.length=0})
function validReason(){
 const el=$('reason')
 el.setCustomValidity(el.value.trim()?'':'Add a short reason for this decision.')
 el.oninput=()=>el.setCustomValidity('')
 return el.reportValidity()
}
function chooseReview(){
 if(empty())return
 show('New case','<p>Select an account in the current snapshot. Highest scores appear first.</p><aside>'+choose(idOf(ranked[0]),'')+'<button class="primary" onclick="review(+$(&quot;detail&quot;).querySelector(&quot;select&quot;).value)">Review evidence</button></aside>'+rows(m.flags.slice(0,4)))
}
function leaveCases(){
 $('prefs').hidden=true
 $('casePage').hidden=true;mainPanel.hidden=false
}
function historyLog(selected=-1){
 $('prefs').hidden=true
 stopReplay()
 mainPanel.hidden=true;$('casePage').hidden=false
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===3))
 $('casePage').innerHTML=`<section><div><h1>Case workspace</h1><small>${reviews.length} reviews · Synthetic evidence · Stored in this browser</small></div><aside><button onclick="exportCases()" ${reviews.length?'':'disabled'}>${icon('download')} Export cases</button><button class="primary" onclick="chooseReview()">${icon('plus')}New case</button></aside></section>
 ${storageError?'<p role="alert">Browser storage unavailable. New changes are temporary. Export cases before closing.</p>':''}
 <div class="caseGrid"><article><section><input type="search" id="findCase" placeholder="Search cases" aria-label="Search cases" oninput="caseList()"><select aria-label="Filter decision" id="filterCases" onchange="caseList()"><option value="">All states</option><option>Monitor</option><option>Escalate</option><option>Clear</option></select></section><div id="files"></div></article><article class="pad" id="record"></article></div>`
 caseList(selected);icons();window.scrollTo(0,0)
}
function caseList(selected=-1){
 const q=$('findCase').value.trim().toLowerCase(),state=$('filterCases').value
 const matches=reviews.map((r,i)=>i).filter(i=>{
 const r=reviews[i]
 return (!state||state===r.decision)&&[r.caseId,r.account,r.bank,r.reason,r.scenario].join(' ').toLowerCase().includes(q)
 })
 $('files').innerHTML=matches.map(i=>{
 const r=reviews[i]
 return `<button class="row" id="case${i}" onclick="openCase(${i})"><div>${esc(r.caseId)} · ${esc(r.account)}<small>${esc(r.bank)} · ${esc(r.time)} IST</small></div><b class="risk">${esc(r.decision)}</b></button>`
 }).join('')||'<p class="pad">No matching cases</p>'
 if(matches.length)openCase(matches.includes(selected)?selected:matches[0])
 else $('record').innerHTML=reviews.length?'<p>Change the search or decision filter.</p>':'<h2>Start your first investigation</h2><p>Choose an account to review its transactions and save a decision with the supporting evidence.</p><button onclick="chooseReview()">Select account</button>'
}
function openCase(i){
 const r=reviews[i]
 document.querySelectorAll('#files .row').forEach(b=>b.classList.toggle('selected',b.id==='case'+i))
 $('record').innerHTML=`<h2>${esc(r.caseId)} · ${esc(r.account)} · ${esc(r.decision)}</h2>
 <p>${esc(r.scenario)} / ${esc(r.view)} / ${esc(r.time)} IST · Risk ${esc(r.score)} / 100 · Threshold ${esc(r.threshold)}</p>
 <ol class="trail">${r.evidence.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 <details><summary>Frozen evidence · ${r.transfers.length} transfers</summary>
 ${r.signals.map(s=>'<p>+'+esc(s.pts)+' '+esc(s.label)+'</p>').join('')}
 <div class="table"><table><tr><th>Time</th><th>From</th><th>To</th><th>INR</th><th>Rail</th><th>Reference</th></tr>${r.transfers.map(t=>'<tr>'+t.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}</table></div></details>
 <h2>Decision history</h2>${[...(r.history||[]),r].reverse().map(a=>'<p><b>'+esc(a.decision)+'</b> · '+new Date(a.saved).toLocaleString()+'</p><div class="note">'+esc(a.reason)+'</div>').join('')}
 <button class="primary" onclick="revise(${i})">Update decision</button>`
}
function revise(i){
 show('Update '+reviews[i].caseId,'<form onsubmit="event.preventDefault();updateCase('+i+')"><select aria-label="Decision" id="decision"><option>Monitor</option><option>Escalate</option><option>Clear</option></select><textarea required maxlength="500" id="reason" aria-label="Reason" placeholder="Explain the decision"></textarea><button class="primary">Save update</button></form>')
 $('decision').value=reviews[i].decision
}
function updateCase(i){
 if(!validReason())return
 const r=reviews[i]
 ;(r.history??=[]).push({reason:r.reason,decision:r.decision,saved:r.saved})
 Object.assign(r,{reason:$('reason').value.trim(),decision:$('decision').value,saved:new Date().toISOString()})
 persist();closeDialog();historyLog(i)
}
let liveTimer=null,sessionLive=false,tick=0,relay,pool,credit=0
function pauseLive(){
 clearInterval(liveTimer);liveTimer=null
 if($('live'))paintFeed()
}
function toggleLive(){
 if(liveTimer){pauseLive();return}
 stopReplay()
 $('guide').innerHTML=''
 page(0)
 if(!sessionLive||minute>=1439||minute<810){
 generate(0)
 source=original.map((e,i)=>({...e,ref:'CL1912'+String(i+1).padStart(5,'0')}))
 minute=810;sessionLive=true;tick=0
 pool=nodes.filter(n=>!labels.includes(n)&&!hubs.includes(n))
 }
 scope=-1
 liveTimer=setInterval(arrival,2100)
 arrival()
}
function arrival(){
 if(minute>=1439){pauseLive();return}
 minute++
 const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
 const push=(a,b,sum)=>source.unshift({a,b,t:minute,sum,ref:'SIM-'+String(source.length+1).padStart(5,'0')})
 const step=tick++%7
 if(!step){
 relay=pick(pool.filter(n=>!truth.has(n)));truth.add(relay);credit=0
 }
 if(step<6){
 const amount=20000+Math.floor(Math.random()*25000)
 credit+=amount
 push(pick(pool.filter(n=>n!==relay&&n.b===step&&!truth.has(n))),relay,amount)
 }else push(relay,pick(ring),Math.floor(credit*.98))
 for(let i=0;i<3;i++)push(pick(pool.filter(n=>!truth.has(n))),pick(hubs),Math.ceil(Math.random()*5200))
 refresh()
}
function paintFeed(){
 $('live').textContent=liveTimer?'Pause simulation':sessionLive&&minute<1439?'Resume simulation':'Start simulation'
 $('live').classList.toggle('running',!!liveTimer)
 $('feed').innerHTML=!sessionLive?'':`<aside><b>${liveTimer?'SIMULATING':'PAUSED'} · ${clock(minute)}</b><span>Synthetic transfers</span>${tx.slice(0,3).map(e=>'<button onclick="inspect('+idOf(e.a)+')">'+e.a.id+' → '+e.b.id+' <strong>'+money(e.sum)+'</strong></button>').join('')}<button onclick="generate(0)">End session</button></aside>`
}
