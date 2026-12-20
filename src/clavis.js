// Local question handling. Evidence is limited to the paused transaction snapshot.
function clavis(){
 show('Clavis',`<div id="clavis"><small>Offline investigation assistant · ${banks[scope]||'All banks'} · ${clock(minute)} IST</small>
 <div id="answer" aria-live="polite"><p>Ask about ${tx.length} visible transfers, an account, or a bank route. Select any account in an answer to inspect the evidence.</p></div>
 <div id="suggest"></div><form onsubmit="event.preventDefault();ask(this.elements.q.value)"><input autocomplete="off" name="q" maxlength="300" aria-label="Ask Clavis" placeholder="Ask Clavis about this snapshot…" required><button class="primary">Ask</button></form></div>`)
 for(const prompt of [ranked.length?'Why was '+ranked[0].id+' flagged?':'Summarize activity','Largest cross-bank route','Most connected alert','Show false positives','Trace '+money(tx.find(e=>e.sum>=100000)?.sum||tx[0]?.sum||150000),'Find a circular transfer']){
 const b=document.createElement('button');b.textContent=prompt;b.onclick=()=>ask(prompt);$('suggest').append(b)
 }
 document.querySelector('#clavis input').focus()
}
function ask(question){
 const q=question.trim()
 if(!q)return
 const box=$('answer'),turn=document.createElement('div')
 turn.className='turn'
 turn.innerHTML='<b>'+esc(q)+'</b>'+respond(q.toLowerCase(),box)
 box.append(turn);icons()
 box.scrollTop=turn.offsetTop-box.offsetTop
 const input=document.querySelector('#clavis input')
 input.value='';input.focus({preventScroll:true})
}
function records(items){
 return items.length?'<p>'+items.length+(items.length===1?' transfer · ':' transfers · ')+money(sum(items))+'</p><div class="table">'+transfers(items,true)+'</div>':'<p>No matching transfers in this snapshot.</p>'
}
function respond(q,context){
 const help='<p>Try “Top 3 alerts”, “Aster Bank to Orbit Bank”, “Trace ₹1.5 lakh”, or a ledger reference. I use local rules and the visible synthetic ledger.</p>'
 if(/^(hi|hello|hey|help|what can you do)\b/.test(q)&&q.length<19)return help
 if(!tx.length)return '<p>No transfers are visible. Advance replay or select All banks.</p>'
 const ref=q.match(/\b(?:cl1912\d+|sim-\d+)\b/i)?.[0].toUpperCase()
 const id=q.match(/\bac[- ]?(\d+)\b/i)?.[1]||q.match(/\baccount\s+#?(\d{4})\b/)?.[1]
 const n=id?ranked.find(a=>a.id==='AC-'+id):null
 const take=Math.min(50,Math.max(1,Number(q.match(/top\s+(\d+)/)?.[1]||5)))
 const alerts=items=>items.length?rows(items):'<p>No matching accounts.</p>'
 if(ref||/trace|track|₹|rupees|inr|lakh/.test(q)&&!id){
 const amount=q.replaceAll(',','').match(/(\d+(?:\.\d+)?)\s*(lakh|lac|crore|k\b|l\b)?/)
 const value=amount&&Math.round(+amount[1]*({lakh:1e5,lac:1e5,l:1e5,crore:1e7,k:1000}[amount[2]]||1))
 const matches=tx.filter(e=>ref?reference(e)===ref:e.sum===value)
 if(!matches.length)return '<p>No exact match in the selected bank and time window.</p>'
 if(!/trace|track/.test(q))return records(matches)
 const path=[matches[0]]
 while(path.length<8){
 const last=path.at(-1),next=tx.findLast(e=>e.a===last.b&&e.t>last.t)
 if(!next)break
 path.push(next)
 }
 return '<p>'+matches.length+' exact match(es). Starting with the latest, each step shows the next debit by the recipient. Timing alone cannot prove that these were the same funds.</p><div class="table">'+transfers(path,true)+'</div>'
 }
 if(id&&!n)return '<p>That account is outside the current snapshot or does not exist.</p>'
 const subject=n||(/\b(it|its|their|them|this account|that account)\b|^why\??$/.test(q)?ranked.find(a=>a.id===context.dataset.last):null)
 if(subject){
 context.dataset.last=subject.id
 const items=tx.filter(e=>e.a===subject||e.b===subject)
 if(/history|transfers|transactions|trace|payments/.test(q))return rows([subject])+records(items)
 return rows([subject])+'<p>'+(subject.score>=limit?'Flagged':'Below threshold')+' · '+subject.score+'/100 against a threshold of '+limit+'.</p>'+subject.reasons.map(r=>'<p>+'+r.pts+' · '+esc(r.label)+'</p>').join('')+'<p>'+evidence(subject).join(' ')+'</p>'
 }
 if(/false positive|false alarm|missed|false negative/.test(q)){
 const missed=/missed|negative/.test(q),items=missed?targets().filter(a=>a.score<limit):m.flags.filter(a=>!truth.has(a))
 return '<p>'+items.length+' '+(missed?'missed accounts':'false positives')+' against synthetic labels.</p>'+alerts(items)
 }
 if(/precision|recall|accuracy|performance/.test(q))return '<p>Precision '+(m.flags.length?pct(m.precision):'undefined')+' · Recall '+(targets().length?pct(m.recall):'undefined')+' · '+m.fp+' false positives · '+m.fn+' missed.</p>'
 if(/loop|circular|cycle|ring\b/.test(q))return '<p>Check for transfers of ₹1 lakh or more returning to the same account within eight hops.</p><button onclick="traceLoop()">Inspect circular trail</button>'
 if(/influ|central|connected|important/.test(q)){
 const degree=a=>new Set([...a.ins.map(e=>e.a),...a.outs.map(e=>e.b)]).size
 const top=[...m.flags].sort((a,b)=>degree(b)-degree(a))[0]
 if(!top)return '<p>No flagged accounts.</p>'
 context.dataset.last=top.id
 return rows([top])+'<p>'+degree(top)+' distinct counterparties, the most among alerts.</p>'
 }
 const mentioned=banks.map((b,i)=>({i,pos:q.indexOf(b.toLowerCase().split(' ')[0])})).filter(o=>o.pos>=0).sort((a,b)=>a.pos-b.pos).map(o=>o.i)
 if(mentioned.length===2)return records(tx.filter(e=>e.a.b===mentioned[0]&&e.b.b===mentioned[1]))
 if(mentioned.length===1){
 const i=mentioned[0],sent=tx.filter(e=>e.a.b===i),received=tx.filter(e=>e.b.b===i)
 return '<p>'+banks[i]+' sent '+money(sum(sent))+' and received '+money(sum(received))+'.</p>'+records(/received|incoming|inflow/.test(q)?received:sent)
 }
 if(/which bank|top bank|bank with/.test(q)&&!/route|corridor/.test(q)){
 const inbound=/received|receiving|inflow|incoming/.test(q)
 const selected=tx.filter(e=>(!/cross.bank/.test(q)||e.a.b!==e.b.b)&&(!/flagged|suspicious/.test(q)||e.a.score>=limit))
 const totals=banks.map((bank,i)=>({bank,items:selected.filter(e=>(inbound?e.b:e.a).b===i)}))
 const leader=totals.sort((a,b)=>sum(b.items)-sum(a.items))[0]
 return leader.items.length?'<p>'+leader.bank+' has the highest '+(inbound?'incoming':'outgoing')+' value.</p>'+records(leader.items):records([])
 }
 if(/route|corridor|bank flow|cross.bank/.test(q)){
 const routes=routeTotals(tx.filter(e=>e.a.b!==e.b.b&&(!/flagged|suspicious/.test(q)||e.a.score>=limit)))
 if(!routes.length)return '<p>No matching cross-bank transfers.</p>'
 const top=routes[0]
 return '<p>Largest cross-bank route by value · '+top.label+'</p>'+records(top.items)
 }
 if(/biggest|largest|highest/.test(q)&&/transfer|transaction|payment/.test(q))return records([...tx].sort((a,b)=>b.sum-a.sum).slice(0,1))
 if(/flag|suspicious|alert|risk|mule|top/.test(q)){
 const top=m.flags.slice(0,take)
 context.dataset.last=top[0]?.id||''
 return '<p>'+m.flags.length+' alerts at threshold '+limit+' · '+money(sum(tx.filter(e=>e.a.score>=limit)))+' flagged outflow. Highest scores first.</p>'+alerts(top)
 }
 if(/summary|summari|overview|activity|how many|total/.test(q))return '<p>'+ranked.length+' accounts · '+tx.length+' transfers totaling '+money(sum(tx))+' · '+m.flags.length+' alerts.</p>'
 return help
}
