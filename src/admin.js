let defaults={cut:65,view:0,big:false}
try{const d=JSON.parse(localStorage.getItem('clavion.defaults'))
 if(d&&Number.isInteger(d.cut)&&d.cut>=1&&d.cut<=100&&[0,1,2].includes(d.view))defaults=d
}catch{}
function fillPrefs(cut,view,big){
 $('riskOut').value=$('defaultCut').value=cut
 $('startView').selectedIndex=view
 $('largeType').checked=big
 $('saved').textContent=''
}
function openPrefs(){
 pauseLive();stopReplay();leaveCases()
 mainPanel.hidden=true;$('prefs').hidden=false
 document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'))
 fillPrefs(defaults.cut,defaults.view,defaults.big)
 checkAdmin()
}
function savePrefs(){
 defaults={cut:+$('defaultCut').value,view:$('startView').selectedIndex,big:$('largeType').checked}
 document.body.classList.toggle('readable',defaults.big)
 limit=defaults.cut;m=metrics(limit)
 try{localStorage.setItem('clavion.defaults',JSON.stringify(defaults));$('saved').textContent='Saved. The opening view applies on reload.'}
 catch{$('saved').textContent='Applied temporarily. Browser storage is unavailable.'}
}
async function adminPost(action){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
 if(r.status===401)location.replace('/login')
 if(!r.ok)throw Error()
}
async function endAdmin(action){
 try{await adminPost(action);location.replace('/login')}
 catch{$('signError').textContent='Could not sign out. Check your connection and retry.'}
}
let activity=false
for(const type of ['pointerdown','keydown','wheel'])addEventListener(type,()=>activity=true)
async function checkAdmin(){
 try{
 if(activity){activity=false;await adminPost('activity')}
 const r=await fetch('/api/session')
 if(!r.ok)throw Error()
 const s=await r.json()
 $('who').textContent=s.user+' · Administrator · '+s.count+' active session'+(s.count===1?'':'s')
 }catch{location.replace('/login')}
}
addEventListener('pageshow',checkAdmin)
addEventListener('visibilitychange',()=>{if(!document.hidden)checkAdmin()})
setInterval(checkAdmin,15000)
document.body.classList.toggle('readable',!!defaults.big)
if(defaults.cut!==65||defaults.view){limit=defaults.cut;page(defaults.view)}
