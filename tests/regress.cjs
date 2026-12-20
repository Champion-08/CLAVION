const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-webgl']})
const p=await b.newPage({viewport:{width:1366,height:900}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(30000)
const click=s=>p.locator(s).first().click(), close=()=>click('dialog section button'),value=s=>p.evaluate(s)
try{
await p.goto('http://127.0.0.1:3000')
await click('nav button:last-child');await click('#casePage .primary');await click('#detail .primary')
await p.fill('#reason','Test draft <example>');await click('details summary');await click('details td button');await click('.back')
assert.equal(await p.inputValue('#reason'),'Test draft <example>')
await click('form .primary')
await click('#record .primary')
await p.selectOption('#decision','Monitor');await p.fill('#reason','Second decision');await click('form .primary')
await p.reload();await click('nav button:last-child')
assert.equal(await p.locator('.note').count(),2)
await p.selectOption('#filterCases','Clear');assert.equal(await p.locator('#files button').count(),0)
await p.selectOption('#filterCases','Monitor');await p.fill('#findCase','3416')
assert.equal(await p.locator('#files button').count(),1)
const download=async s=>{const wait=p.waitForEvent('download');await click(s);const file=await wait;console.log(file.suggestedFilename(),(await require('fs').promises.stat(await file.path())).size)}
await download('#casePage section button')
console.log('cases passed')
await click('nav button');await download('button[onclick="download()"]')
await click('.assist');await click('#suggest button');assert.match(await p.innerText('#answer'),/Flagged/);await close()
await click('#live');const n=await value('tx.length');await p.waitForFunction(n=>tx.length>n,n);await click('#live');assert.equal(await value('!!liveTimer'),false)
await click('#feed button:last-child')
console.log('stream passed')
await click('nav button:nth-child(2)');await p.fill('#query','CL191200001');assert.equal(await p.locator('#ledger tr').count(),2)
await click('nav button:nth-child(3)');await p.fill('.pad input','54');assert.equal(await value('m.fp'),2)
await click('nav button');await click('button[onclick="settings()"]');await p.fill('dialog input','65');await close()
await p.selectOption('#scene','1');await click('#play');await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('First alert'))
console.log('replay passed')
await click('#play');await click('#play')
await p.evaluate(()=>{
 for(let i=0;i<6;i++){
 generate(i)
 for(const k of [0,1,2])switchView(k)
 dna();closeDialog();contain();closeDialog();clavis();ask('Most influential');ask('Trace 150000');closeDialog()
 }
 generate(0)
})
for(let i=0;i<5;i++){
 await click(i?'#guide .primary':'button[onclick="tour(0)"]');await click('#guide button');console.log(await p.innerText('#name'));await close()
}
await click('#guide .primary')
await p.setViewportSize({width:390,height:844})
for(const i of [1,2,3,4]){await click('nav button:nth-child('+i+')');assert.equal(await value('document.body.scrollWidth'),390)}
assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}
})()
