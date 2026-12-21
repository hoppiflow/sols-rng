const {randomBytes,createHash,scrypt,timingSafeEqual}=require('node:crypto')
const derive=require('node:util').promisify(scrypt)
const random=()=>randomBytes(32).toString('hex')
const digest=s=>createHash('sha256').update(s).digest('hex')
const same=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
async function db(filters,patch,insert){
  const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,ORBIT_SERVER_KEY:proof}=process.env
  if(!url||!key||!proof)throw Error('Not configured')
  const headers={apikey:key,'Content-Type':'application/json'}
  const body=JSON.stringify({proof,filters,patch:patch??null,adding:!!insert})
  const r=await fetch(url+'/rest/v1/rpc/orbit_store',{method:'POST',headers,body,signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error('Database unavailable')
  return r.json()
}
const monitor=require('./watch.cjs')
function publicSave(snapshot){
  const {watchAt,...save}=snapshot
  return save
}
module.exports=function accounts(store=db,rarity=new Map()){
  const watchers=new Map()
  function revoke(login){
    const peers=watchers.get(login)
    if(!peers)return
    watchers.delete(login)
    for(const res of peers)res.end('event: revoked\ndata: 1\n\n')
  }
  async function watch(req,res){
    const token=req.headers.cookie?.match(/(?:^|;\s*)orbit_cloud=([a-f0-9]{64})/)?.[1]
    let row
    try{if(token)row=await store({session:digest(token)})}
    catch{return res.writeHead(503).end()}
    if(res.destroyed)return
    res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'})
    if(!row||row.expires<Date.now())return res.end('event: revoked\ndata: 1\n\n')
    const peers=watchers.get(row.login)||new Set()
    watchers.set(row.login,peers)
    peers.add(res)
    res.write(': connected\n\n')
    const timer=setInterval(()=>res.write(': alive\n\n'),20000)
    res.on('close',()=>{
      clearInterval(timer)
      peers.delete(res)
      if(!peers.size&&watchers.get(row.login)===peers)watchers.delete(row.login)
    })
  }
  const attempts=new Map()
  let busy=0
  setInterval(()=>attempts.clear(),600000).unref()
  return async(req,res)=>{
    if(req.method==='GET'&&req.headers.accept==='text/event-stream')return watch(req,res)
    const send=(n,data={})=>res.writeHead(n,{'Content-Type':'application/json'}).end(JSON.stringify(data))
    if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers['x-orbit']!=='1')return send(403)
    let data
    try{
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req){raw+=part;if(raw.length>256000)return send(413)}
      data=JSON.parse(raw)
    }catch{return send(400)}
    const {action,name,password,code,snapshot,version}=data||{}
    const session=req.headers.cookie?.match(/(?:^|;\s*)orbit_cloud=([a-f0-9]{64})/)?.[1]
    const cookie=v=>res.setHeader('Set-Cookie','orbit_cloud='+v+'; Path=/account; HttpOnly; SameSite=Strict; Max-Age='+(v?2592000:0)+(process.env.RENDER?'; Secure':''))
    const valid=()=>Number.isSafeInteger(snapshot?.game?.rolls)&&snapshot.game.rolls>=0&&snapshot.game.inventory&&snapshot.game.inventoryData&&snapshot.game.gear&&snapshot.game.wallet&&/^[a-f0-9]{64}$/.test(snapshot.identity)
    let counted=false
    try{
      if(['save','logout','resume'].includes(action)){
        if(!session)return send(401)
        const filter={session:digest(session)}
        const row=await store(filter)
        if(!row||row.expires<Date.now())return send(401)
        if(action==='resume')return send(200,{name:row.name,version:row.version,snapshot:publicSave(row.snapshot)})
        if(row.version!==version)return send(409)
        if(action==='logout'){
          if(!await store({...filter,version},{session:null}))return send(409)
          cookie('');return send(200)
        }
        if(!valid()||snapshot.identity!==row.snapshot.identity||snapshot.game.rolls<row.snapshot.game.rolls)return send(409)
        const stamped={...snapshot,watchAt:Date.now()}
        const next=await store({...filter,version},{version:version+1,snapshot:stamped,previous:row.snapshot})
        if(next)monitor.observe(row,stamped,rarity)
        return next?send(200,{version:next.version}):send(409)
      }
      if(!['register','login','recover'].includes(action)||typeof name!=='string'||!/^[-_\p{L}\p{N}]{3,16}$/u.test(name)||typeof password!=='string'||password.length<10||password.length>128)return send(400)
      const login=name.normalize('NFC').toLowerCase()
      const ip=process.env.RENDER?req.headers['x-forwarded-for']?.split(',').pop().trim():req.socket.remoteAddress
      if(busy>=4||(attempts.get(ip)||0)>=30)return send(429)
      attempts.set(ip,(attempts.get(ip)||0)+1);busy++;counted=true
      const register=action==='register'
      if(register&&!valid())return send(400)
      const row=register?null:await store({login})
      const salt=action==='login'&&row?row.pass.split(':')[0]:random()
      const hash=(await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:67108864})).toString('hex')
      if(action==='login'&&(!row||!same(hash,row.pass.split(':')[1])))return send(401)
      if(action==='recover'&&(!row||typeof code!=='string'||!same(digest(code.trim()),row.recovery)))return send(401)
      const secret=random(),next={session:digest(secret),expires:Date.now()+2592000000}
      let recovery
      if(action!=='login'){
        recovery=randomBytes(18).toString('hex').match(/.{6}/g).join('-')
        next.recovery=digest(recovery)
        next.pass=salt+':'+hash
      }
      if(register)Object.assign(next,{name,login,snapshot:{...snapshot,watchAt:Date.now()},original:snapshot,version:1})
      else next.version=row.version+1
      const saved=await store(register?{}:{login,version:row.version},next,register)
      if(!saved)return send(409)
      if(!register)revoke(login)
      cookie(secret)
      return send(200,{name:saved.name,version:saved.version,snapshot:publicSave(saved.snapshot),recovery})
    }catch{return send(503)}
    finally{if(counted)busy--}
  }
}
