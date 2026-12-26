const {randomBytes,createHash,scrypt,timingSafeEqual}=require('node:crypto')
const derive=require('node:util').promisify(scrypt)
const random=()=>randomBytes(32).toString('hex')
const digest=s=>createHash('sha256').update(s).digest('hex')
const same=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
function db(filters,patch,insert){
  return rpc('orbit_store',{filters,patch:patch??null,adding:!!insert})
}
async function rpc(method,args){
  const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,ORBIT_SERVER_KEY:proof}=process.env
  if(!url||!key||!proof)throw Error('Not configured')
  const headers={apikey:key,'Content-Type':'application/json'}
  const body=JSON.stringify({proof,...args})
  const r=await fetch(url+'/rest/v1/rpc/'+method,{method:'POST',headers,body,signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error('Database unavailable')
  return r.json()
}
const ownerId='aa902a3c75b7fb1c39fc759cee469b47859265b03059c01548d6aa1eef4f55c1'
// Build a new response from item counts. No raw saves or nested client data.
function inventoryView(row){
  const g=row.snapshot.game,f=g.fishing||{},s=f.sea||{}
  const count=v=>Number.isSafeInteger(v)&&v>0?v:0
  const entries=obj=>Object.entries(obj||{}).filter(([id,n])=>/^[a-z0-9_]{1,60}$/.test(id)&&count(n)>0)
  return {
    name:row.name,version:row.version,rolls:count(g.rolls),
    gold:count(g.wallet.gold),voids:count(g.wallet.voids),fp:count(f.points),points:count(g.gear.points),
    base:count(g.gear.base),gear:entries(g.gear.owned),auras:entries(g.inventory),
    items:entries(g.inventoryData.potions),fish:entries(f.bag),kraken:count(f.kraken),
    boat:count(s.boat+1),rod:count(s.rod),beachRod:count(f.rod),
    clothes:Array.isArray(g.wardrobe?.owned)?g.wardrobe.owned.filter(k=>typeof k==='string'&&/^[0-3][1-9]\d?$/.test(k)):[]
  }
}
module.exports=function accounts(store=db,viewerId=ownerId,mail=rpc){
  const watchers=new Map()
  const passes=new Map()
  const owner=row=>row.login==='hoppi'&&digest(row.snapshot.identity)===viewerId
  function restrictWardrobe(snapshot){
    const w=snapshot?.game?.wardrobe
    if(Array.isArray(w?.owned))w.owned=w.owned.filter(key=>!/^([0-3])20$/.test(String(key)))
    if(Array.isArray(w?.worn))w.worn=w.worn.map(id=>Number(id)===20?0:id)
  }
  function revoke(login){
    const peers=watchers.get(login)
    if(!peers)return
    watchers.delete(login)
    for(const res of peers){
      passes.delete(res.outfitPass)
      res.end('event: revoked\ndata: 1\n\n')
    }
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
    if(owner(row)){
      res.outfitPass=random()
      passes.set(res.outfitPass,row.expires)
      res.write('event: wardrobe\ndata: '+res.outfitPass+'\n\n')
    }
    const timer=setInterval(()=>res.write(': alive\n\n'),20000)
    res.on('close',()=>{
      passes.delete(res.outfitPass)
      clearInterval(timer)
      peers.delete(res)
      if(!peers.size&&watchers.get(row.login)===peers)watchers.delete(row.login)
    })
  }
  const attempts=new Map()
  let busy=0
  setInterval(()=>attempts.clear(),600000).unref()
  const handle=async(req,res,spawnBiome)=>{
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
      if(['save','logout','resume','inspect','feedback','inbox','biome','forum'].includes(action)){
        if(!session)return send(401)
        const filter={session:digest(session)}
        const row=await store(filter)
        if(!row||row.expires<Date.now())return send(401)
        const canInspect=owner(row)
        if(action==='forum'){
          const {op,kind,id,cursor}=data
          const message=typeof data.message==='string'?data.message.trim():''
          if(!['list','thread','post','edit','reply','editReply'].includes(op)||
            (!['list','post'].includes(op)&&!Number.isSafeInteger(id))||
            (cursor!=null&&!Number.isSafeInteger(cursor))||
            (!['list','thread'].includes(op)&&(!message||message.length>1000))||
            (['post','edit'].includes(op)&&!['suggestion','complaint'].includes(kind)))return send(400)
          if(op==='list'&&!['suggestion','complaint','mine'].includes(kind)&&!(kind==='inbox'&&canInspect))return send(403)
          const result=await mail('orbit_forum',{session_hash:filter.session,
            payload:{op,kind,id,cursor,message,publish:data.publish===true,moderator:canInspect}})
          return result.wait?send(429):result.error?send(403):send(200,result)
        }
        if(action==='biome'){
          if(!canInspect||!spawnBiome)return send(403)
          return spawnBiome(data,send)
        }
        if(action==='feedback'||action==='inbox'){
          const inbox=action==='inbox'
          if(inbox&&!canInspect)return send(403)
          const message=typeof data.message==='string'?data.message.trim():''
          if(!inbox&&(!['suggestion','complaint'].includes(data.kind)||!message||message.length>1000))return send(400)
          const result=await mail('orbit_feedback',{session_hash:filter.session,kind_arg:inbox?'inbox':data.kind,
            message_arg:inbox?null:message,cursor_id:Number.isSafeInteger(data.cursor)?data.cursor:null})
          return result.wait?send(429):send(200,result)
        }
        if(action==='inspect'){
          if(row.login==='mydgjy'&&(typeof name!=='string'||name.toLowerCase()!==row.login))return send(403)
          if(typeof name!=='string'||!/^[-_\p{L}\p{N}]{3,16}$/u.test(name))return send(400)
          const target=await store({login:name.normalize('NFC').toLowerCase()})
          return target?send(200,inventoryView(target)):send(404)
        }
        if(action==='resume')return send(200,{name:row.name,version:row.version,snapshot:row.snapshot})
        if(row.version!==version)return send(409)
        if(action==='logout'){
          if(!await store({...filter,version},{session:null}))return send(409)
          if(canInspect)passes.clear()
          cookie('');return send(200)
        }
        if(!valid()||snapshot.identity!==row.snapshot.identity||snapshot.game.rolls<row.snapshot.game.rolls)return send(409)
        if(!canInspect)restrictWardrobe(snapshot)
        const next=await store({...filter,version},{version:version+1,snapshot,previous:row.snapshot})
        return next?send(200,{version:next.version,canInspect}):send(409)
      }
      if(!['register','login','recover'].includes(action)||typeof name!=='string'||!/^[-_\p{L}\p{N}]{3,16}$/u.test(name)||typeof password!=='string'||password.length<10||password.length>128)return send(400)
      const login=name.normalize('NFC').toLowerCase()
      const ip=process.env.RENDER?req.headers['x-forwarded-for']?.split(',').pop().trim():req.socket.remoteAddress
      if(busy>=4||(attempts.get(ip)||0)>=30)return send(429)
      attempts.set(ip,(attempts.get(ip)||0)+1);busy++;counted=true
      const register=action==='register'
      if(register&&!valid())return send(400)
      if(register)restrictWardrobe(snapshot)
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
      if(register)Object.assign(next,{name,login,snapshot,original:snapshot,version:1})
      else next.version=row.version+1
      const saved=await store(register?{}:{login,version:row.version},next,register)
      if(!saved)return send(409)
      if(!register)revoke(login)
      cookie(secret)
      return send(200,{name:saved.name,version:saved.version,snapshot:saved.snapshot,recovery})
    }catch{return send(503)}
    finally{if(counted)busy--}
  }
  handle.ownerOutfit=pass=>passes.get(pass)>Date.now()
  return handle
}
