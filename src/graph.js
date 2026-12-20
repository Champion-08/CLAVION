let yaw,pitch,scale,flat=false,drag,hover,canvas
function reset(){yaw=pitch=0;scale=1;hover=drag=null}
function zoom(f){scale=Math.max(.6,Math.min(4,scale*f))}
function toggle3d(){flat=!flat;reset();$('dim').innerHTML=icon('box')+(flat?'2D':'3D');icons();document.querySelector('.hint').textContent=flat?'Select a node · Scroll to zoom':'Drag to rotate · Scroll to zoom'}
function setup(){
 flat=false;canvas=document.querySelector('canvas')
 const pick=e=>visible().filter(n=>Math.hypot(n.u-e.offsetX,n.v-e.offsetY)<Math.max(7,n.r+3)).sort((a,b)=>b.depth-a.depth)[0]
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onpointermove=e=>{
 if(drag&&!flat){yaw=drag[2]+(e.clientX-drag[0])*.007;pitch=drag[3]+(e.clientY-drag[1])*.007;hover=null}
 else hover=pick(e)
 canvas.style.cursor=hover?'pointer':'grab'
 }
 canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){const n=pick(e);if(n)inspect(nodes.indexOf(n))}drag=null}
 canvas.onpointerleave=()=>hover=null
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001)) }
}
let edges=[...new Map(tx.map(e=>[e.a.id+e.b.id,e])).values()]
function draw(t){
 if(mainPanel.hidden||view!==2||current||document.querySelector('dialog').open)return
 const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 const s=Math.min(w/900,h/495)*scale*(1-.22*Math.max(0,until-t)/900)
 for(const n of nodes){
 const x=n.x*Math.cos(yaw)-n.z*Math.sin(yaw),z=n.x*Math.sin(yaw)+n.z*Math.cos(yaw)
 n.depth=flat?0:z*Math.cos(pitch)+n.y*Math.sin(pitch)
 const k=s*1050/(1050-n.depth)
 n.u=w/2+x*k;n.v=h/2+(n.y*Math.cos(pitch)-z*Math.sin(pitch))*k
 n.r=(ring.includes(n)?10:hubs.includes(n)?8:2.2+n.id.slice(-1)*.28)*Math.max(.6,k)
 n.color=n.score>=limit?'#ff425f':n.merchant?'#aa89ff':n.score>=40?'#ffad41':'#40baff'
 n.on=bank<0||n.b===bank
 }
 for(const [i,{a,b,sum}] of edges.entries()){
 const hot=a.score>=limit&&b.score>=limit,focus=hover===a||hover===b
 c.globalAlpha=focus?.96:!a.on&&!b.on?.035:hot?.94:ring.includes(b)?.48:.31
 c.strokeStyle=focus?'white':hot?'#ff4568':b.color;c.lineWidth=hot?2:focus?1.6:.8
 const dx=b.u-a.u,dy=b.v-a.v,bend=hot?.19:.11
 const mx=(a.u+b.u)/2-dy*bend,my=(a.v+b.v)/2+dx*bend
 c.beginPath();c.moveTo(a.u,a.v);c.quadraticCurveTo(mx,my,b.u,b.v);c.stroke()
 if(hot||focus||i%8===0){
 let f=(t/2200+i*.137)%1
 c.fillStyle='white';c.beginPath();c.arc(a.u+dx*f-2*dy*bend*f*(1-f),a.v+dy*f+2*dx*bend*f*(1-f),hot?2.2:1.3,0,7);c.fill()
 }
 }
 for(const n of visible().sort((a,b)=>a.depth-b.depth)){
 const {u:x,v:y,r,color}=n
 c.globalAlpha=n.on?1:.16
 const glow=c.createRadialGradient(x,y,0,x,y,r*4)
 glow.addColorStop(0,color+'aa');glow.addColorStop(1,color+'00')
 c.fillStyle=glow;c.fillRect(x-r*4,y-r*4,r*8,r*8)
 const g=c.createRadialGradient(x-r*.34,y-r*.4,0,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.48,color);g.addColorStop(1,color+'88')
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()
 if(ring.includes(n)||n===hover||hubs.includes(n)){
 c.strokeStyle=n===hover?'white':color;c.beginPath();c.arc(x,y,r+4,0,7);c.stroke()
 }
 }
 c.globalAlpha=1
 renderSpheres();for(const n of hover?[hover]:w<530?[ring[0]]:[ring[0],ring[2],ring[4],hubs[0],hubs[3]]){
 if(!n.ins.length&&!n.outs.length||!n.on&&!hover)continue
 const label=n.id+(hover?' · '+banks[n.b]+' · '+n.score:'')
 c.font='500 11px Inter';const width=c.measureText(label).width+16,x=Math.max(0,Math.min(w-width,n.u-width/2)),y=n.v+(n.y<0?-n.r-32:n.r+10)
 if(n.u<0||n.u>w)continue
 c.fillStyle='#101826ed';c.strokeStyle=n.color+'88';c.beginPath();c.roundRect(x,y,width,22,5);c.fill();c.stroke();c.fillStyle='#eff6ff';c.fillText(label,x+8,y+15)
 }
}
// WebGL sphere pass with canvas fallback
let gl,program,buffer
function gpuSetup(){
 gl=$('gpu').getContext('webgl',{alpha:true})
 if(!gl)return
 program=gl.createProgram()
 function shader(type,src){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec3 pos;attribute vec3 tint;varying vec3 color;void main(){gl_Position=vec4(pos.xy,0.,1.);gl_PointSize=pos.z;color=tint;}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 color;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;vec3 n=vec3(p,sqrt(1.-r));float l=max(0.,dot(n,normalize(vec3(-.4,-.5,1.))));gl_FragColor=vec4(color*(.55+.6*l)+vec3(pow(l,18.)*.85),1.);}')
 gl.linkProgram(program);gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 ;['pos','tint'].forEach((key,i)=>{const a=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)})
}
function renderSpheres(){
 if(!gl)return
 const out=[]
 for(const n of visible().sort((a,b)=>a.depth-b.depth)){
 out.push(2*n.u/canvas.clientWidth-1,1-2*n.v/canvas.clientHeight,2*n.r*canvas.width/canvas.clientWidth,...n.color.slice(1).match(/../g).map(x=>parseInt(x,16)/255))
 }
 if(gl.canvas.width!==canvas.width||gl.canvas.height!==canvas.height){gl.canvas.width=canvas.width;gl.canvas.height=canvas.height}
 gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,out.length/6)
}
snapshot();page(0)
let last=0
function frame(t){if(t-last>30){draw(t);last=t}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
