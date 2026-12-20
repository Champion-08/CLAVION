const fs=require('node:fs')
if(fs.existsSync('.env'))process.loadEnvFile()
module.exports=async p=>{
 await p.goto('http://127.0.0.1:'+(process.env.PORT||3000))
 await p.fill('#user',process.env.ADMIN_USER||'admin')
 await p.fill('#password',process.env.ADMIN_PASSWORD)
 await p.click('[type=submit]')
 await p.waitForSelector('#preferences')
}
