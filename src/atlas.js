// Projection matches the bundled Natural Earth paths.
const cities=[
 ['Mumbai',72.88,19.08,-1],['Delhi',77.21,28.61,1],['Kolkata',88.36,22.57,1],['Hyderabad',78.49,17.39,1],['Chennai',80.27,13.08,1],['Bengaluru',77.59,12.97,-1],
 ['Ahmedabad',72.57,23.02,-1],['Jaipur',75.79,26.91,-1],['Lucknow',80.95,26.85,1],['Nagpur',79.09,21.15,-1],['Kochi',76.27,9.93,-1],['Guwahati',91.74,26.14,1],['Bhopal',77.41,23.26,1],['Chandigarh',76.78,30.73,-1],['Bhubaneswar',85.82,20.3,1],['Patna',85.14,25.59,1]
].map(([name,x,y,side])=>({name,x:400+(x-79)*14.2,y:232+(21-y)*15,side}))
nodes.forEach((n,i)=>n.city=i<6?i:hubs.includes(n)?[6,7,8,9,10,11][hubs.indexOf(n)]:(i*7+n.b)%16)
let view=0,heatMetric=0,groups=[]
const compact=n=>n>=100000?'₹'+(n/100000).toFixed(2)+'L':money(n)
function switchView(i){view=i;mountView();icons()}
function mountView(){
 if(current)return
 const g=document.querySelector('.graph'),p=g.querySelector('.plot')
 g.dataset.mode=view
 
 const head=g.querySelector('section h2')
 head.innerHTML='<span class="pulse"></span>'+['Transfer heatmap','Bank flows','Account network'][view]
 let tabs=$('modes')
 if(!tabs){tabs=document.createElement('div');tabs.id='modes';head.after(tabs)}
 tabs.innerHTML=['Heatmap','Flows','3D network'].map((label,i)=>`<button aria-pressed="${i===view}" onclick="switchView(${i})">${label}</button>`).join('')
 let panel=$('atlas')
 if(!panel){panel=document.createElement('div');panel.id='atlas';p.after(panel)}
 panel.hidden=view===2
 if(view===2)return
 groups=[]
 panel.innerHTML=view===0?heatmap():flowMap()
}
function drill(i){
 const {label,items}=groups[i]
 show(label,'<h2>'+money(sum(items))+' · '+items.length+' transfers</h2><p>Flagged senders account for '+money(sum(items.filter(e=>e.a.score>=limit)))+'. Select an account for its full history.</p><div class="table">'+transfers(items,true)+'</div>')
}
function hit(label,items){
 const i=groups.push({label,items})-1
 return `role="button" tabindex="0" aria-label="${label} · ${money(sum(items))}" onclick="drill(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();drill(${i})}"`
}
function heatmap(){
 const data=tx.filter(e=>!heatMetric||e.a.score>=limit)
 const points=cities.map((city,i)=>{
 const items=data.filter(e=>e.a.city===i)
 return {...city,items,value:sum(items),i}
 }).filter(p=>p.value).sort((a,b)=>b.value-a.value)
 const max=points[0]?.value||0
 const cross=tx.filter(e=>e.a.b!==e.b.b)
 const fraction=sum(cross)/(sum(tx)||1)
 const links=points.flatMap(a=>cities.map((b,i)=>{
 const items=a.items.filter(e=>e.b.city===i&&a.i!==i)
 return {a,b,items,v:sum(items)}
 })).filter(o=>o.v).sort((a,b)=>b.v-a.v).slice(0,17)
 const narrow=matchMedia('(max-width:690px)').matches
 const path=links.map(({a,b,v,items},i)=>{
 const dx=b.x-a.x,dy=b.y-a.y
 const d=`M${a.x},${a.y} Q${a.x+dx/2+dy*.24},${a.y+dy/2-dx*.24} ${b.x},${b.y}`
 const color=items.some(e=>e.a.score>=limit)?'#ffb364':'#4eeaff'
 return `<g class="route" ${hit(a.name+' → '+b.name,items)}><title>${a.name} → ${b.name} · ${money(v)}</title><path d="${d}" stroke="transparent" stroke-width="9"/><path d="${d}" stroke="${color}" stroke-width="${.6+1.6*v/links[0].v}" opacity=".7"/><path d="${d}" pathLength="100" stroke="#fff" stroke-dasharray="4 96" stroke-width="1.7" class="stream" style="animation-delay:-${i*.34}s"/></g>`
 }).join('')
 const dots=points.map(({x,y,value})=>{
 const f=Math.sqrt(value/max)
 return `<circle cx="${x}" cy="${y}" r="${13+39*f}" fill="url(#heat)" opacity="${.1+.9*f*f}"/>`
 }).join('')
 const labels=points.map(({name,x,y,side,items,value},i)=>{
 const size=narrow?15:13
 return `<g class="place" ${hit(name+' · Outgoing',items)}><title>${name} · ${money(value)}</title><circle cx="${x}" cy="${y}" r="10" fill="transparent" stroke="white" stroke-opacity=".48"/><circle cx="${x}" cy="${y}" r="3.6" fill="white"/>${i<6?`<text x="${x+side*14}" y="${y+4}" font-size="${size}" text-anchor="${side>0?'start':'end'}">${name}</text>`:''}</g>`
 }).join('')
 return `<div class="geo">
 <svg class="map" viewBox="${narrow?'195 0 492 456':'0 0 880 456'}" preserveAspectRatio="xMidYMid meet">
 <defs><radialGradient id="heat"><stop stop-color="#fff6aa"/><stop offset=".13" stop-color="#ffbf32"/><stop offset=".3" stop-color="#ff5145"/><stop offset=".49" stop-color="#e73492" stop-opacity=".71"/><stop offset=".71" stop-color="#734bff" stop-opacity=".44"/><stop offset="1" stop-color="#147fff" stop-opacity="0"/></radialGradient><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#77a8d4" opacity=".47"/></pattern></defs>
 <path d="${geography[0]}" fill="#10243b" stroke="#213951" stroke-width=".7"/>
 <path d="${geography[1]}" fill="#173754" stroke="#507495" stroke-width=".8"/><path d="${geography[1]}" fill="url(#dots)"/>
 <g style="mix-blend-mode:screen">${dots}</g><g fill="none">${path}</g>${labels}</svg>
 <select aria-label="Heatmap measure" onchange="heatMetric=+this.value;mountView()">${opts(['All outflow','Flagged outflow'],heatMetric)}</select>
 ${points.length?`<div class="hotlist"><strong>Top origins</strong>${points.slice(0,3).map(p=>`<button ${hit(p.name+' · Top origin',p.items)}>${p.name}<b>${compact(p.value)}</b></button>`).join('')}</div>`:'<div class="blank">No matching transfers</div>'}
 <button class="radar" onclick="switchView(1)" title="View the bank flows behind this percentage"><span style="--angle:${360*fraction}deg"><b>${pct(fraction)}</b></span>Cross-bank value</button>
 <div class="scale">₹0 <i></i> ${compact(max)}</div></div>
 <footer>Synthetic cities · ${links.length} largest intercity routes · Select a hotspot for evidence</footer>`
}
let flowFilter=0
function flowData(){
 return tx.filter(e=>flowFilter===0||(flowFilter===1?e.a.b!==e.b.b:e.a.score>=limit))
}
function routeTotals(items){
 const bins=new Map()
 for(const e of items){
 const label=banks[e.a.b]+' → '+banks[e.b.b]
 if(!bins.has(label))bins.set(label,{label,items:[],value:0})
 const r=bins.get(label);r.items.push(e);r.value+=e.sum
 }
 return [...bins.values()].sort((a,b)=>b.value-a.value)
}
function listRoutes(){
 const routes=routeTotals(flowData())
 show('Transfer routes',routes.map((r,i)=>`<button class="row" onclick="drill(${groups.findIndex(g=>g.label===r.label)})"><div>${r.label}<small>${r.items.length} transfers</small></div><b style="margin-left:auto">${money(r.value)}</b></button>`).join('')||'<p>No matching transfers.</p>')
}
function flowHint(i){
 const box=$('flowHint')
 if(!box)return
 const g=groups[i]
 box.textContent=g?g.label+' · '+money(sum(g.items))+' · '+g.items.length+' transfers':box.dataset.default
}
function flowMap(){
 const data=flowData(),total=sum(data)
 const grid=banks.map((_,i)=>banks.map((__,j)=>data.filter(e=>e.a.b===i&&e.b.b===j)))
 const controls=`<div class="flowTools"><select aria-label="Flow filter" onchange="flowFilter=+this.value;mountView()">${opts(['All transfers','Cross-bank only','Flagged senders'],flowFilter)}</select><b>${money(total)}</b><button onclick="listRoutes()">Routes (${routeTotals(data).length})</button></div>`
 if(!total)return controls+'<div class="blank">No transfers in this view. Try a different filter or replay time.</div>'
 const small=matchMedia('(max-width:690px)').matches
 const width=small?430:850,left=small?126:174,right=width-left
 const unit=204/total
 let names='',ribbons=''
 function column(dest){
 let y=36
 return banks.map((bank,i)=>{
 const value=sum(dest?grid.flatMap(row=>row[i]):grid[i].flat()),h=value*unit
 const center=y+22+h/2,x=dest?right+16:left-16
 names+=`<g opacity="${value?1:.42}"><rect x="${dest?right:left-7}" y="${center-h/2}" width="7" height="${h}" fill="${colors[i]}"/><text x="${x}" y="${center-3}" text-anchor="${dest?'start':'end'}">${bank}<tspan x="${x}" dy="17" fill="${colors[i]}" font-size="13">${compact(value)}</tspan></text></g>`
 y+=44+h
 return center-h/2
 })
 }
 const from=column(false),to=column(true),mid=width/2
 grid.forEach((row,i)=>row.forEach((items,j)=>{
 if(!items.length)return
 const h=sum(items)*unit,a=from[i],b=to[j],k=groups.length
 const label=banks[i]+' → '+banks[j]
 ribbons+=`<path class="ribbon" ${hit(label,items)} onpointerenter="flowHint(${k})" onpointerleave="flowHint(-1)" onfocus="flowHint(${k})" onblur="flowHint(-1)" fill="${colors[i]}" d="M${left} ${a} C${mid} ${a} ${mid} ${b} ${right} ${b} v${h} C${mid} ${b+h} ${mid} ${a+h} ${left} ${a+h}Z"/>`
 from[i]+=h;to[j]+=h
 }))
 const hint=data.length+' transfers · Width shows value · Select a route for evidence'
 return controls+`<svg class="flows" viewBox="0 0 ${width} 514" aria-label="Sending bank to receiving bank"><text x="${left-16}" y="22" text-anchor="end">SENT</text><text x="${right+16}" y="22">RECEIVED</text><g>${ribbons}</g>${names}</svg><footer id="flowHint" data-default="${hint}">${hint}</footer>`
}
matchMedia('(max-width:690px)').addEventListener('change',()=>{if(!current&&view!==2)mountView()})
