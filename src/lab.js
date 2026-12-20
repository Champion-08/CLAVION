const original=tx.slice(),labels=[...truth],cases=['Baseline network','Circular transfers','Fan-in / fan-out','Rapid layering','High-volume merchant','Coordinated chains']
let source=original,scenario=0,minute=1439,scope=-1,timer,detected=false,until=0
const clock=t=>new Date(t*60000).toISOString().slice(11,16)
const visible=()=>nodes.filter(n=>n.ins.length+n.outs.length)
const targets=()=>visible().filter(n=>truth.has(n))
const closeDialog=()=>document.querySelector('dialog').close()
function generate(k){
 stopReplay();sessionLive=false;scenario=k;scope=-1;minute=1439;truth.clear()
 if(!k){source=original;labels.forEach(n=>truth.add(n))}
 else{
 source=[]
 const send=(a,b,sum,t)=>source.push({a,b,sum,t})
 const amount=140000+Math.floor(rand()*30000)
 const pool=nodes.filter(n=>!ring.includes(n)&&!hubs.includes(n))
 const feed=(n,i,count=8)=>{for(let j=0;j<count;j++)send(pool[i*12+j],n,Math.floor(amount/count),780+j%20)}
 const exit=(n,i,v,t)=>send(n,pool[190+i],v,t)
 if(k===4){
 feed(hubs[0],0,120);exit(hubs[0],0,amount*.95|0,1100)
 }else if(k===2){
 const n=ring[0];truth.add(n);feed(n,0)
 ;[.5,.2,.15,.12].forEach((f,i)=>exit(n,i,Math.floor(amount*f),789+i))
 }else{
 ring.forEach((n,i)=>{
 truth.add(n);feed(n,i)
 const last=k===5?i%3===2:i===5
 if(!last||k===1)send(n,ring[(i+1)%6],amount,788+i*(k===3?1:2))
 if(i>0&&!(k===5&&i===3)||k===1)exit(n,i,amount,800+i)
 if(last&&k!==1)exit(n,10+i,amount,801+i)
 })
 }
 source.sort((a,b)=>b.t-a.t)
 }
 refresh()
}
function snapshot(){
 tx.length=0
 nodes.forEach(n=>{n.ins=[];n.outs=[]})
 for(const e of source)if(e.t<=minute&&(scope<0||e.a.b===scope||e.b.b===scope)){
 tx.push(e);e.a.outs.push(e);e.b.ins.push(e)
 }
 nodes.forEach(score)
 ranked=visible().sort((a,b)=>b.score-a.score||b.credit-a.credit)
 edges=[...new Map(tx.map(e=>[e.a.id+e.b.id,e])).values()]
}
function refresh(){
 snapshot()
 const cam=[yaw,pitch,scale,flat]
 page(current)
 if(!current){[yaw,pitch,scale,flat]=cam;if(flat)$("dim").innerHTML="2D"}
}
function stopReplay(){pauseLive();clearInterval(timer);timer=null;if($('play'))$('play').textContent='▷ Replay'}
function replay(){
 if(timer)return stopReplay()
 const restarting=minute===1439;if(restarting)minute=Math.max(0,Math.min(...source.map(e=>e.t))-1)
 detected=!restarting&&minute>0&&minute<1439&&metrics(limit).flags.length>0
 timer=setInterval(()=>{
 let end=Math.min(1439,minute+(minute>=775&&minute<855?1:15))
 for(const t of [...new Set(source.filter(e=>e.t>minute&&e.t<=end).map(e=>e.t))].sort((a,b)=>a-b)){
 minute=t;snapshot()
 if(!detected&&metrics(limit).flags.length){stopReplay();refresh();$('play').textContent='▷ Resume';$('notice').textContent='First alert · '+clock(t);return}
 }
 minute=end;if(minute===1439)stopReplay();refresh()
 },145)
}
function opts(items,value){return items.map((s,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+s+'</option>').join('')}
function toolbar(){
 if(!$('scene'))$('lab').innerHTML=`<section class="tools"><aside><select id="scene" aria-label="Scenario" onchange="generate(+this.value)">${opts(cases,scenario)}</select><button onclick="generate(scenario)">${icon('rotate-ccw')} Generate</button><select id="scope" aria-label="Visibility" onchange="stopReplay();scope=+this.value;until=performance.now()+900;refresh()"><option value="-1">All banks</option>${opts(banks,-1)}</select></aside><aside><button onclick="dna()">Fraud DNA</button><button onclick="contain()">Containment</button><button class="cop" onclick="reviewTop()">Case review</button></aside></section><aside class="time"><button id="play" onclick="replay()">▷ Replay</button><input type="range" aria-label="Replay time" min="0" max="1439" id="seek" oninput="stopReplay();minute=+this.value;refresh()"><b id="stamp"></b><small id="notice"></small></aside>`
 $('scope').value=scope;$('seek').value=minute;$('stamp').textContent=clock(minute)
 $('play').textContent=timer?'Ⅱ Pause':'▷ Replay'
 $('notice').textContent=scope<0?'Consortium':'Single bank'
}
function toolsFor(i){return '<aside class="actions"><button onclick="dna('+i+')">Fraud DNA</button><button onclick="contain('+i+')">Simulate freeze</button></aside>'}
const idOf=n=>nodes.indexOf(n)
function choose(i,change){return '<select aria-label="Account" onchange="'+change+'">'+ranked.map(n=>'<option value="'+idOf(n)+'" '+(n===nodes[i]?'selected':'')+'>'+n.id+'</option>').join('')+'</select>'}
function empty(){if(!ranked.length){show('No activity','Move the timeline forward to inspect transactions.');return true}}
function profile(n){
 const times=[...n.ins,...n.outs].map(e=>e.t)
 const lag=n.outs.flatMap(o=>n.ins.filter(e=>e.t<=o.t).map(e=>o.t-e.t))
 const cycle=(a,path)=>path.length<=6&&a.outs.some(e=>e.b===n||!path.includes(e.b)&&cycle(e.b,[...path,e.b]))
 return [Math.round(60*times.length/(1+Math.max(...times)-Math.min(...times))),lag.length?Math.min(...lag):null,new Set([...n.ins.map(e=>e.a.b),...n.outs.map(e=>e.b.b)].filter(b=>b!==n.b)).size,cycle(n,[n])?1:0,new Set(n.ins.map(e=>e.a)).size,n.credit?Math.round(100*n.debit/n.credit):null]
}
function dna(i=idOf(ranked[0]),j=idOf(ranked.find(n=>n.merchant&&n!==nodes[i])||ranked[1]||ranked[0])){
 if(empty())return
 const a=profile(nodes[i]),b=profile(nodes[j])
 function points(arr){return arr.map((v,k)=>{let r=85*v/Math.max(1,a[k],b[k]);return [110+r*Math.sin(k*Math.PI/3),110-r*Math.cos(k*Math.PI/3)].join(',')}).join(' ')}
 show('Fraud DNA',`<aside> <span style="color:#d83052">●</span>${choose(i,'dna(+this.value,'+j+')')} <span style="color:#138875">●</span>${choose(j,'dna('+i+',+this.value)')}</aside><svg width="100%" height="200" viewBox="0 0 220 220">${[1,.66,.33].map(f=>'<polygon fill="none" stroke="#425574" points="'+points(a.map((v,k)=>Math.max(1,v,b[k])*f))+'"/>').join('')}${[a,b].map((arr,k)=>'<polygon points="'+points(arr)+'" stroke-width="2" stroke="'+colors[k?0:2]+'" fill="'+colors[k?0:2]+'44"/>').join('')}</svg><table>${['Transfers / active hour','Shortest hold (min)','Other banks','Cycle ≤6 hops','Unique senders','Out / in (%)'].map((s,k)=>'<tr><td>'+s+'</td><td style="color:#d83052">'+(a[k]??'—')+'</td><td style="color:#138875">'+(b[k]??'—')+'</td></tr>').join('')}</table><p>Clockwise from top, scaled to each pair’s maximum. Hold measures the shortest credit-to-debit gap. Dashes indicate missing observations.</p>`)
}
function simulate(frozen){
 const flagged=n=>n.score>=limit,balances=new Map()
 let total=0,paths=0
 for(const {a,b,sum} of [...tx].reverse()){
 if(a===frozen||b===frozen)continue
 let amount=sum
 if(flagged(a)){
 amount=Math.min(sum,balances.get(a)||0)
 balances.set(a,(balances.get(a)||0)-amount)
 if(!flagged(b)&&amount){total+=amount;paths++}
 }
 if(flagged(b))balances.set(b,(balances.get(b)||0)+amount)
 }
 return {total,paths}
}
function contain(i=idOf(ranked[0])){
 if(empty())return
 const a=simulate(),b=simulate(nodes[i])
 show('Containment simulator','<aside>Virtual freeze '+choose(i,'contain(+this.value)')+'</aside><p>Block all transfers involving this account from the start of the snapshot. No real action is taken.</p><table><tr><th>Impact</th><th>Before</th><th>After</th></tr><tr><td>Exit value</td><td>'+money(a.total)+'</td><td>'+money(b.total)+'</td></tr><tr><td>Funded exits</td><td>'+a.paths+'</td><td>'+b.paths+'</td></tr></table><h2 class="pad">'+(a.total?pct(1-b.total/a.total):'N/A')+' reduction in exit value</h2><p>Flags stay fixed. Each flagged account can forward only incoming funds in time order, starting at zero. An exit goes to an unflagged account. No rerouting is modeled. This is a scenario estimate.</p>'+rows([nodes[i]]))
}
function present(){
 document.body.classList.toggle('stage')
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.body.classList.contains('stage'))document.documentElement.requestFullscreen?.().catch(()=>{})
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('stage')})
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('stage')})
