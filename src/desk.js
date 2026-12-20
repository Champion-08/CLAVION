const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function layout(){
 const time=document.querySelector('.time'),graph=document.querySelector('.graph')
 if(graph)graph.append(time)
 const tools=document.querySelector('.tools')
 if(!tools.dataset.ready){
 tools.dataset.ready=1
 ;['rotate-ccw','scan','shield-check','folder-open'].forEach((name,i)=>{
 const b=tools.querySelectorAll('button')[i];if(i)b.insertAdjacentHTML('afterbegin',icon(name))
 })
 tools.querySelector('aside').insertAdjacentHTML('afterbegin',icon('flask-conical'))
 }
 $('scene').value=scenario
 $('seek').style.setProperty('--played',minute/1439*100+'%')
}
function reviewTop(){chooseReview()}
function reviewTools(i){return '<button class="primary wide" onclick="review('+i+')">Review evidence & decide '+icon('chevron-right')+'</button>'}
function evidence(n){
 const inbound=[...n.ins].sort((a,b)=>a.t-b.t),outbound=[...n.outs].sort((a,b)=>a.t-b.t)
 const origins=new Set(inbound.map(e=>e.a.b))
 const last=inbound.at(-1),next=outbound.find(e=>e.t>=last?.t)
 return [new Set(inbound.map(e=>e.a)).size+' senders across '+origins.size+' banks credited '+money(n.credit)+'.',last?'Latest credit at '+clock(last.t)+' from '+last.a.id+'.':'No visible credits.',next?money(next.sum)+' sent to '+next.b.id+' '+(next.t-last.t)+' min after that credit.':'No subsequent debit observed.',n.credit?'Total debits equal '+pct(n.debit/n.credit)+' of credits.':'No pass-through ratio available.']
}
function review(i){
 const n=nodes[i]
 show('Review · '+n.id,`<small>${banks[n.b]} · ${clock(minute)} IST · Score ${n.score}/100</small><ol class="trail">${evidence(n).map(s=>'<li>'+s+'</li>').join('')}</ol><p>Signals are leads for review. Compare the transfer history before recording a decision.</p><details><summary>Inspect ${n.ins.length+n.outs.length} transfers</summary><div class="table">${transfers(tx.filter(e=>e.a===n||e.b===n))}</div></details><form onsubmit="event.preventDefault();saveReview(${i})"><textarea id="reason" required maxlength="500" placeholder="Document the evidence behind your decision" aria-label="Review rationale"></textarea><aside><select id="decision" aria-label="Decision"><option>Escalate</option><option>Monitor</option><option>Clear</option></select><button class="primary">Save review</button></aside></form>`)
}
function saveReview(i){
 const n=nodes[i]
 if(!validReason())return
 reviews.unshift({caseId:'CL-'+String(reviews.length+1).padStart(4,'0'),account:n.id,bank:banks[n.b],scenario:sessionLive?'Streaming simulation':cases[scenario],view:banks[scope]||'All banks',time:clock(minute),score:n.score,threshold:limit,decision:$('decision').value,reason:$('reason').value.trim(),evidence:evidence(n),signals:n.reasons,transfers:tx.filter(e=>e.a===n||e.b===n).map(e=>[clock(e.t),e.a.id,e.b.id,e.sum,rail(e),reference(e)]),saved:new Date().toISOString()})
 persist()
 closeDialog()
 historyLog(0)
}
function exportCases(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(reviews,null,2)],{type:'application/json'}));a.download='clavion-cases.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function tour(step){
 if(step>=0)flowFilter=0;if(step>=0)heatMetric=0;if(step>=0)view=[0,1,2,0,2][step]
 stopReplay()
 if(step<0){$('guide').innerHTML='';return}
 limit=step===3?54:65
 if(current)page(0)
 generate(0)
 scope=step===0?0:-1;minute=step===2?830:1439;refresh()
 const merchant=nodes.find(n=>n.merchant&&n.score===54)
 const stories=[
 ['A single bank’s view',tx.length+' transfers touch Aster Bank. Count the alerts before combining evidence.','Review alerts','show("Local alerts",rows(m.flags))'],
 ['Reveal the network',tx.length+' transfers across six banks reveal '+m.flags.length+' alerts. Inspect the red loop.','Trace loop','traceLoop()'],
 ['Interrupt the flow','At 13:50 IST, compare funded exits with and without a virtual freeze.','Run simulation','contain()'],
 ['Challenge a false positive','At 54, '+m.fp+' merchants are flagged. Compare one with a planted account before deciding.','Compare DNA','dna('+idOf(ranked[0])+','+idOf(merchant)+')'],
 ['Record a decision','Review the evidence, write a rationale and save a local case.','Review account','review(idOf(ranked[0]))']
 ]
 const [title,line,label,action]=stories[step]
 $('guide').innerHTML=`<section><div><b>0${step+1} / 05 &nbsp; ${title}</b><p>${line}</p></div><aside><button onclick='${action}'>${label}</button><button class="primary" onclick="tour(${step===4?-1:step+1})">${step===4?'Finish':'Next →'}</button><button aria-label="Exit guide" onclick="tour(-1)">×</button></aside></section>`
 window.scrollTo(0,0)
}
function traceLoop(){
 const ordered=[...tx].reverse().filter(e=>e.sum>=100000)
 function walk(start,path){
 const last=path.at(-1)
 if(last.b===start&&path.length>=3)return path
 if(path.length>=8)return
 for(const e of ordered)if(e.a===last.b&&e.t>last.t){
 const result=walk(start,[...path,e]);if(result)return result
 }
 }
 for(const e of ordered){
 const path=walk(e.a,[e])
 if(path)return show('Circular transfer trail','<h2>'+path.length+' hops · '+(path.at(-1).t-e.t)+' minutes</h2><p>Transfers of ₹1 lakh or more return to the starting account in time order. This does not establish that the same funds circulated.</p><div class="table">'+transfers(path)+'</div>')
 }
 show('Circular transfer trail','No qualifying loop in this view.')
}
function rail(e){return e.sum>=200000?'RTGS':e.sum>=100000?'NEFT':e.sum%4?'UPI':'IMPS'}
function reference(e){return e.ref||'CL1912'+String(source.indexOf(e)+1).padStart(5,'0')}
document.addEventListener('input',e=>{if(['scene','scope','seek'].includes(e.target.id))$('guide').innerHTML=''})
document.addEventListener('click',e=>{if(e.target.closest('nav,.tools,#play,button[onclick="settings()"]'))$('guide').innerHTML=''},true)
