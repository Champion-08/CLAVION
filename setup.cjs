const password=require('node:crypto').randomBytes(21).toString('base64url')
if(require('node:fs').existsSync('.env')) {
 console.log('Existing .env preserved. Use your saved credentials.')
} else {
 require('node:fs').writeFileSync('.env','ADMIN_USER=admin\nADMIN_PASSWORD='+password+'\n',{flag:'wx',mode:0o600})
 console.log('Store these in your password manager. Never share .env.\nUsername: admin\nPassword:',password)
}
