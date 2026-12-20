// Seeded fixture. Labels are only used by evaluation.
let seed=607
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const banks=['Aster Bank','Indus Union','Crest Bank','Nova Trust','Vertex Bank','Orbit Bank']
const nodes=[],tx=[],truth=new Set()
function account(x,y,z,b,merchant=false){
 const n={x,y,z,b,merchant,id:'AC-'+(1000+(7821+nodes.length*719)%9000),ins:[],outs:[]}
 nodes.push(n)
 return n
}
function pay(a,b,sum,t){
 const e={a,b,sum:Math.round(sum),t:Math.floor(t)}
 tx.push(e);a.outs.push(e);b.ins.push(e)
}
const ring=[[0,-72],[99,-37],[91,42],[0,78],[-93,46],[-105,-30]].map(([x,y],i)=>account(x,y,rand()*60-30,i))
const hubs=[]
;[[-205,-121],[176,-133],[308,4],[191,132],[-185,130],[-310,-2]].forEach(([x,y],i)=>{
 const hub=account(x,y,0,i,i%2===0)
 hubs.push(hub)
 const group=[]
 for(let k=0;k<40;k++){
 const r=26+Math.sqrt(rand())*78,a=k*2.4
 const n=account(x+r*Math.cos(a)*1.19,y+r*Math.sin(a)*.82,rand()*230-115,Math.floor(rand()*6))
 group.push(n)
 for(let j=0;j<3;j++)pay(n,hub,500+rand()*7300,rand()*1200)
 if(k>1)pay(n,group[Math.floor(rand()*k)],500+rand()*5000,rand()*1300)
 if(k<8)pay(n,ring[i],12000+rand()*8000,800+rand()*20)
 }
 const total=hub.ins.reduce((s,e)=>s+e.sum,0)
 pay(hub,group[18],total*[.97,.96,.93,.98,.85,.91][i],i===0||i===3||i===1?1201:1400)
 if(i%2)truth.add(hub)
})
ring.forEach((n,i)=>{
 truth.add(n)
 pay(n,ring[(i+1)%6],150000+i*3000,821+i*2)
 pay(n,nodes[10+41*i],i===0?141000:145000,833+i*3)
})
tx.sort((a,b)=>b.t-a.t)
const sum=arr=>arr.reduce((s,e)=>s+e.sum,0)
function score(n){
 const reasons=[],credit=sum(n.ins),debit=sum(n.outs)
 const add=(test,pts,label)=>{if(test)reasons.push({pts,label})}
 const sources=new Set(n.ins.map(e=>e.a))
 const last=Math.max(...n.ins.map(e=>e.t))
 add(sources.size>=5,18,'FAN_IN · 5+ senders')
 add(new Set([...sources].map(a=>a.b)).size>=4,12,'MULTI_BANK · 4+ origin banks')
 add(credit>0&&debit>=credit*.9&&debit<=credit*1.15,24,'PASS_THROUGH · 90–115% forwarded')
 add(n.outs.some(e=>e.t>=last&&e.t-last<=15&&e.sum>=credit*.4)&&credit>0,22,'RAPID_EXIT · ≥40% within 15 min of last credit')
 add(n.outs.some(e=>e.sum>=100000&&e.b.ins.length>=8&&e.b.outs.some(o=>o.sum>=100000)),Math.min(24,Math.floor(debit/13500)),'CHAIN · sends to a high-volume intermediary')
 n.reasons=reasons;n.score=sum(reasons.map(r=>({sum:r.pts})));n.credit=credit;n.debit=debit
}
nodes.forEach(score)
let ranked=[...nodes].sort((a,b)=>b.score-a.score||b.credit-a.credit)
function metrics(limit){
 const flags=ranked.filter(n=>n.score>=limit),tp=flags.filter(n=>truth.has(n)).length
 return {flags,tp,fp:flags.length-tp,fn:targets().length-tp,precision:tp/(flags.length||1),recall:tp/(targets().length||1)}
}
