// Build the static synthetic demo locally with a dedicated, random Pages password.
const fs=require('node:fs'),crypto=require('node:crypto')
const read=file=>fs.readFileSync(file,'utf8')
const file='.env.pages'
if(!fs.existsSync(file)){
 const password=crypto.randomBytes(24).toString('base64url')
 fs.writeFileSync(file,password,{flag:'wx',mode:0o600})
 console.log('Save this separate GitHub Pages password in a password manager. Never commit .env.pages.')
 console.log('Username: admin\nPassword:',password)
}
const password=read(file).trim()
if(!/^[\w-]{32}$/.test(password))throw Error('Invalid .env.pages. Preserve it as a backup and generate a new one.')
const html=read('_workspace.html').replace(/<script src="((?:src\/[^"]+|demo)\.js)"><\/script>/g,(_,path)=>'<script>'+read(path).replace(/<\/script/gi,'<\\/script')+'</script>')
const salt=crypto.randomBytes(16),iv=crypto.randomBytes(12)
const key=crypto.pbkdf2Sync('admin\0'+password,salt,600000,32,'sha256')
const cipher=crypto.createCipheriv('aes-256-gcm',key,iv)
const data=Buffer.concat([salt,iv,cipher.update(html,'utf8'),cipher.final(),cipher.getAuthTag()])
fs.writeFileSync('workspace.bin',data)
console.log('Built workspace.bin. Stage only workspace.bin when updating the encrypted demo.')
