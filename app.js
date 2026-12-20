const $=id=>document.getElementById(id),icon=s=>'<i data-lucide="'+s+'"></i>',money=v=>'₹'+v.toLocaleString('en-IN'),pct=v=>(v*100).toFixed(1)+'%'
let limit=65,current=0,m,bank=-1
const colors=['#56dfcd','#8e9bff','#ff637c','#ffba63','#65b8ff','#cb93ff']
function card(label,value,i,color,data=[]){
 let line=data.map((y,x)=>x*5+','+(39-y*35/Math.max(1,...data))).join(' ')
 return '<article style="--c:'+color+'"><summary>'+icon(i)+label+'</summary><div class="num">'+value+'</div>'+(line?'<svg class="spark" viewBox="0 0 115 44" preserveAspectRatio="none"><title>Hourly activity</title><defs><linearGradient id="'+i+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".32"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><polygon points="0,44 '+line+' 115,44" fill="url(#'+i+')"/><polyline points="'+line+'" stroke="'+color+'" fill="none" stroke-width="1.7"/></svg>':'')+'</article>'
}
function page(index){
 leaveCases();const query=$("query")?.value||""
 if(index!==current){stopReplay();if(document.querySelector(".time"))$("lab").append(document.querySelector(".time"))};current=index;m=metrics(limit);$('cut').textContent=limit
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===index))
 $('title').textContent=['Network intelligence','Transaction ledger','Detection evaluation'][index]
 const hourly=fn=>Array.from({length:24},(_,i)=>fn(tx.filter(e=>Math.floor(e.t/60)===i)))
 const flagged=e=>e.a.score>=limit
 $('stats').innerHTML=index===2?
 card('Precision',pct(m.precision),'scan',colors[0])+card('Recall',pct(m.recall),'network',colors[1])+card('False positives',m.fp,'shield-alert',colors[2])+card('Missed accounts',m.fn,'users',colors[3]):
 card('Accounts monitored',visible().length,'users','#40eddc',hourly(a=>new Set(a.flatMap(e=>[e.a,e.b])).size))+card('Transactions',tx.length.toLocaleString(),'arrow-right-left','#a68cff',hourly(a=>a.length))+card('Flagged accounts',m.flags.length,'shield-alert','#ff597c',hourly(a=>new Set(a.filter(flagged).map(e=>e.a)).size))+card('Flagged outflow','₹'+(sum(tx.filter(flagged))/1e5).toFixed(2)+'L','indian-rupee','#ffc060',hourly(a=>sum(a.filter(flagged))))
 $('body').className=index?'':'network'
 if(!index){
 document.querySelector('.time')&&$('lab').append(document.querySelector('.time'));const previousPlot=document.querySelector(".plot");reset()
 $('body').innerHTML=`<article class="graph"><section><h2><span class="pulse"></span>Transaction network</h2><aside><select hidden aria-label="Highlight bank" onchange="bank=+this.value"><option value="-1">All banks</option>${banks.map((b,i)=>'<option value="'+i+'">'+b+'</option>').join('')}</select><button id="dim" onclick="toggle3d()">${icon('box')}3D</button><button title="Expand graph" onclick="present()">${icon('maximize')}</button></aside></section><div class="plot"><canvas></canvas><canvas id="gpu"></canvas><div class="controls">${['plus','minus','rotate-ccw'].map((s,i)=>'<button title="'+['Zoom in','Zoom out','Reset view'][i]+'" onclick="'+['zoom(1.25)','zoom(.8)','reset()'][i]+'">'+icon(s)+'</button>').join('')}</div><span class="hint">Drag to rotate · Scroll to zoom</span></div><div class="legend">${['Regular account','Merchant','Elevated risk','Flagged'].map((l,i)=>'<span style="--c:'+['#53bcff','#af8cff','#ffb649','#ff4666'][i]+'">'+l+'</span>').join('')}</div></article>
 <article><section><h2>Alert queue <b class="count">${m.flags.length}</b></h2><small>Risk score</small></section><div class="scroll">${rows(m.flags.slice(0,7))}</div><button class="more" onclick="show('Flagged accounts',rows(m.flags))">View all flagged accounts ${icon('chevron-right')}</button></article>`
 if(previousPlot){document.querySelector(".plot").replaceWith(previousPlot);setup()}else{setup();gpuSetup()}
 }else if(index===1){
 $('body').innerHTML='<article><section><h2>Transfers</h2><input id="query" placeholder="Account, bank, rail or reference" oninput="ledger()"></section><div class="table" id="ledger"></div></article>';$('query').value=query;ledger()
 }else{
 $('body').innerHTML='<article class="pad"><h2>Risk threshold · '+limit+'</h2>'+slider()+'<p>'+m.tp+' of '+targets().length+' planted accounts detected · '+(visible().length-targets().length-m.fp)+' legitimate accounts correctly cleared. Scores use transaction behavior only. Labels are synthetic and results apply only to this sample.</p><p>Compare thresholds on the same snapshot. Only planted accounts visible in this view count toward recall.</p><h2>Flagged and missed accounts</h2>'+rows(ranked.filter(n=>truth.has(n)||n.score>=limit),true)+'</article>'
 }
 toolbar();layout();mountView();paintFeed();icons()
}
function rows(arr,evaluate=false){
 return arr.map(n=>`<button class="row" onclick="inspect(${nodes.indexOf(n)})"><span class="badge" style="--c:${colors[n.b]}">${icon('landmark')}</span><div>${n.id}<small>${banks[n.b]}${evaluate?' · '+(truth.has(n)?n.score>=limit?'True positive':'Missed':'False positive'):''}</small></div><span class="meter"><i style="width:${n.score}%"></i></span><b class="risk">${n.score}</b>${icon('chevron-right')}</button>`).join('')||'<p class="pad">No alerts in this view. Try expanding bank visibility or advancing the timeline.</p>'
}
function show(title,html){stopReplay();stashDialog()
 $('name').textContent=title;$('detail').innerHTML=html;icons()
 if(stack.length)$("detail").insertAdjacentHTML("afterbegin",'<button class="back" onclick="backDialog()">← Back</button>')
 const d=document.querySelector('dialog');if(!d.open)d.showModal();d.scrollTop=0
}
function slider(){return '<p>Flag accounts scoring at least <b>'+limit+'</b> out of 100</p><input aria-label="Risk threshold" type="range" min="1" max="100" value="'+limit+'" oninput="this.previousSibling.querySelector(\'b\').textContent=this.value" onchange="limit=+this.value;page(current);if(this.closest(\'dialog\'))settings()">'}
function settings(){show('Detection settings',slider()+'<p>'+m.flags.length+' flags · '+pct(m.precision)+' precision · '+pct(m.recall)+' recall · '+m.fp+' false positives</p>')}
function transfers(arr,extended=false){
 const link=n=>'<button onclick="inspect('+nodes.indexOf(n)+')">'+n.id+'</button>'
 return '<table><tr><th>Time</th><th>From</th><th>To</th><th>Amount</th>'+(extended?'<th>Channel</th><th>Reference</th>':'')+'</tr>'+arr.map(e=>'<tr><td>'+new Date(e.t*60000).toISOString().slice(11,16)+'</td><td>'+link(e.a)+'</td><td>'+link(e.b)+'</td><td>'+money(e.sum)+'</td>'+(extended?'<td>'+rail(e)+'</td><td>'+reference(e)+'</td>':'')+'</tr>').join('')+'</table>'
}
function ledger(){
 const q=$('query').value.toLowerCase()
 const arr=tx.filter(e=>(rail(e)+' '+reference(e)).toLowerCase().includes(q)||[e.a,e.b].some(n=>(n.id+' '+banks[n.b]).toLowerCase().includes(q)))
 $('ledger').innerHTML=arr.length?transfers(arr,true):'<p class="pad">No matching transfers</p>'
}
function inspect(i){
 const n=nodes[i]
 show(n.id+' · '+banks[n.b],reviewTools(i)+toolsFor(i)+'<h2>Risk '+n.score+'/100 · '+(n.score>=limit?'Flagged':'Below threshold')+'</h2><p>Account type · '+(n.merchant?'Merchant':'Individual')+'</p><p>Received '+money(n.credit)+' · Sent '+money(n.debit)+'</p>'+ (n.reasons.map(r=>'<p>+'+r.pts+' &nbsp; '+r.label+'</p>').join('')||'<p>No risk signals</p>')+'<h2>Transfer history</h2><div class="table">'+transfers(tx.filter(e=>e.a===n||e.b===n))+'</div>')
}
function download(){
 const csv=['account,bank,received_inr,sent_inr,score,threshold,flagged,planted_mule,signals',...ranked.map(n=>[n.id,banks[n.b],n.credit,n.debit,n.score,limit,n.score>=limit,truth.has(n),n.reasons.map(r=>r.label.split(' ')[0]).join('|')].join(','))].join('\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='clavion-risk.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
