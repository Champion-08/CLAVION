const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-webgl','--no-sandbox']})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:3000')
 await p.click('#modes button:nth-child(2)')
 if(process.env.SNAP)await p.locator('.graph').screenshot({path:process.env.SNAP})
 await p.click('.flowTools button')
 await p.locator('#detail .row').first().click()
 assert.ok(await p.locator('#detail td').count())
 await p.click('dialog section button')
 await p.evaluate(()=>{
 for(let k=0;k<=5;k++){
 generate(k)
 for(const bank of [-1,0]){
 scope=bank;refresh()
 for(flowFilter=0;flowFilter<3;flowFilter++){
 mountView()
 const expected=tx.filter(e=>!flowFilter||(flowFilter===1?e.a.b!==e.b.b:e.a.score>=limit)),actual=groups.flatMap(g=>g.items)
 if(sum(actual)!==sum(expected)||actual.length!==expected.length||new Set(actual).size!==expected.length)throw Error('mismatch')
 }
 }
 }
 flowFilter=0;generate(0)
 })
 await p.click('.assist')
 const query=async (q,re)=>{
 await p.fill('#clavis input',q);await p.press('#clavis input','Enter')
 const output=await p.locator('.turn').last().innerText()
 assert.match(output,re)
 }
 await query('Top 3 alerts',/8 alerts/)
 await query('Why was AC-3416 flagged?',/Flagged/)
 await query('Show its transactions',/CL1912/)
 await query('Trace ₹1.5 lakh',/exact match/)
 await query('Largest cross-bank route',/→/)
 await query('Which bank sent the most?',/Aster Bank has the highest outgoing/)
 await query('Which bank received the most?',/Crest Bank has the highest incoming/)
 await query('CL191200001',/1 transfer/)
 await query('How many false positives?',/0 false positives/)
 await query('Why was AC-0000 flagged?',/does not exist/)
 await p.click('dialog section button')
 await p.setViewportSize({width:390,height:844})
 await p.selectOption('.flowTools select','2')
 await p.click('.flowTools button')
 assert.ok(await p.locator('#detail .row').count())
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)
 assert.deepEqual(errors,[])
 console.log('Flow and Clavis tests passed')
 }finally{await browser.close()}
})()
