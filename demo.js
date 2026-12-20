let defaults={cut:65,view:0,big:false}
try{const d=JSON.parse(localStorage.getItem('clavion.demo.defaults'))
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

}
function savePrefs(){
 defaults={cut:+$('defaultCut').value,view:$('startView').selectedIndex,big:$('largeType').checked}
 document.body.classList.toggle('readable',defaults.big)
 limit=defaults.cut;m=metrics(limit)
 try{localStorage.setItem('clavion.demo.defaults',JSON.stringify(defaults));$('saved').textContent='Saved. The opening view applies on reload.'}
 catch{$('saved').textContent='Applied temporarily. Browser storage is unavailable.'}
}
document.body.classList.toggle('readable',!!defaults.big)
if(defaults.cut!==65||defaults.view){limit=defaults.cut;page(defaults.view)}

let lastInput=Date.now()
function lockIfIdle(){
 if(Date.now()-lastInput>=1800000){parent.location.reload();return true}
}
for(const event of ['keydown','pointerdown','wheel','touchstart']){
 addEventListener(event,()=>{if(!lockIfIdle())lastInput=Date.now()},{capture:true,passive:true})
}
document.addEventListener('visibilitychange',lockIfIdle)
setInterval(lockIfIdle,5000)
