const fs=require('node:fs'),crypto=require('node:crypto'),http=require('node:http')
if(fs.existsSync('.env'))process.loadEnvFile()
const {ADMIN_USER:user='admin',ADMIN_PASSWORD:password,NODE_ENV,PORT=3000}=process.env
if(!user.trim()||!password||password.length<16)throw Error('Run npm run setup or configure ADMIN_PASSWORD (16+ characters)')
const prod=NODE_ENV==='production', name=prod?'__Host-clavion':'clavion'
const digest=s=>crypto.createHash('sha256').update(s).digest()
const expected=digest(JSON.stringify([user,password]))
const sessions=new Map(), failures=new Map(), idle=1800000
const files=new Set(['dashboard.html',...['assets','src'].flatMap(dir=>fs.readdirSync(dir).filter(f=>/\.(css|js|woff2)$/.test(f)).map(f=>dir+'/'+f))])
const types={css:'text/css',js:'text/javascript',html:'text/html',woff2:'font/woff2',png:'image/png'}
function cleanup(){
 for(const [k,v] of sessions)if(v.until<=Date.now())sessions.delete(k)
 for(const [k,v] of failures)if(v.until<=Date.now())failures.delete(k)
}
setInterval(cleanup,60000).unref()
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:")
 function send(code,data='',type='text/plain'){
  res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(data)
 }
 function redirect(path){res.setHeader('Location',path);send(303)}
 function file(path){send(200,fs.readFileSync(path),types[path.split('.').pop()])}
 function cookie(token){res.setHeader('Set-Cookie',name+'='+token+'; HttpOnly; SameSite=Strict; Path=/'+(prod?'; Secure':'')+(token?'':'; Max-Age=0'))}
 try{
 const path=req.url.split('?')[0],token=(req.headers.cookie||'').split(/; */).find(x=>x.startsWith(name+'='))?.slice(name.length+1)
 const session=sessions.get(token),ok=session&&session.until>Date.now()
 if(req.method==='POST'){
  if(req.headers['content-type']!=='application/json'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return send(403)
  if(path==='/api/login'){
   const ip=prod?req.headers['x-forwarded-for']?.split(',').pop().trim()||req.socket.remoteAddress:req.socket.remoteAddress
   let attempts=failures.get(ip)
   if(!attempts||attempts.until<=Date.now())attempts={n:0,until:Date.now()+300000}
   if(attempts.n>=6)return send(429)
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>4096)return send(413)}
   const data=JSON.parse(body)
   if(!crypto.timingSafeEqual(expected,digest(JSON.stringify([data.user,data.password])))){
    attempts.n++;failures.set(ip,attempts);return send(401)
   }
   failures.delete(ip);sessions.delete(token)
   const id=crypto.randomBytes(32).toString('hex')
   sessions.set(id,{until:Date.now()+idle});cookie(id);return send(204)
  }
  if(!ok)return send(401)
  if(path==='/api/logout'||path==='/api/logout-all'){
   if(path==='/api/logout-all')sessions.clear()
   else sessions.delete(token)
   cookie('');return send(204)
  }
  if(path==='/api/activity'){session.until=Date.now()+idle;return send(204)}
  return send(404)
 }
 if(req.method!=='GET')return send(405)
 if(path==='/login')return ok?redirect('/'):file('login.html')
 if(path==='/signal.png')return file('signal.png')
 if(path==='/assets/inter.woff2')return file('assets/inter.woff2')
 if(!ok)return path==='/'?redirect('/login'):send(401)
 if(path==='/api/session')return send(200,JSON.stringify({user,until:session.until,count:sessions.size}),'application/json')
 if(path==='/')return file('dashboard.html')
 if(files.has(path.slice(1)))return file(path.slice(1))
 send(404)
 }catch{send(400)}
}).listen(Number(PORT),prod?'0.0.0.0':'127.0.0.1',()=>console.log('Clavion listening on port',PORT))
