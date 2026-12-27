const http = require('node:http')
const fs = require('node:fs')
const {randomUUID} = require('node:crypto')
const CoinField = require('./coin-field.js')
const port = Number(process.env.PORT || 8080)
const files = new Map([['/game.css','game.css'],['/ui.js','ui.js'],['/landscape.js','landscape.js'],['/radiance.js','radiance.js'],['/Goldman-Regular.ttf','Goldman-Regular.ttf'],['/Goldman-Bold.ttf','Goldman-Bold.ttf'],['/world.js','world.js'],['/', 'ol (2).html'], ['/workshop.js','workshop.js'], ['/effects.js','effects.js'], ['/online.js','online.js']])
const clients = new Map()
const duel=require('./duel.cjs')
files.set('/accounts.js','accounts.js')
files.set('/casino.js','casino.js')
files.set('/winter.js','winter.js')
files.set('/illusionary.js','illusionary.js')
files.set('/achievements.js','achievements.js')
const accounts=require('./accounts.cjs')()
for(const name of ['wardrobe.js','wardrobe.css','ocean.js','ocean-art.js','ocean.css'])files.set('/'+name,name)
const announcements=new Set()
const lastGlobal=new Map()
const {bindProfile}=require('./identity.cjs')
const globalIds=new Set(['memory','neferkhaf','crimson_moon','oppression','leviathan','oblivion','megalodon','gasharpoon'])
const rarity=new Map()
const catalog=fs.readFileSync(require('node:path').join(__dirname,'ol (2).html'),'utf8')
for(const [,id,odds] of catalog.matchAll(/\bid:\s*'([a-z0-9_]+)',\s*name:\s*'[^\n]*?',\s*chance:\s*([\d_]+)/g)){
  rarity.set(id,Number(odds.replaceAll('_','')))
  if(rarity.get(id)>=100000000)globalIds.add(id)
}
files.set('/potions.js','potions.js')
files.set('/music.js','music.js')
files.set('/settings.js','settings.js')
for(const name of ['mobile-hud.css','mobile-panels.css','touch.css','touch.js'])files.set('/'+name,name)
for(const name of ['gears.js','cutscenes.js','coins.js','coin-field.js','scenes.js','celestial.js','legends.js'])files.set('/'+name,name)
const fields = new Map()
const {roomBiomeClock,biomeCommand}=require('./biome-clock.js')
const lobbyClocks=new Map()
files.set('/biome-clock.js','biome-clock.js')
files.set('/npc.js','npc.js')
files.set('/abyss.js','abyss.js')
for(const name of ['travel.js','travel.css','cove.js','cave.js','cave.css','fishing.js','fishing.css'])files.set('/'+name,name)
files.set('/void-art.js','void-art.js')
files.set('/relic-art.js','relic-art.js')
for(const name of ['profiles.js','ranking.js','ranking.css'])files.set('/'+name,name)
const profiles=require('./profile-store.cjs')(rarity)
const build=process.env.RENDER_GIT_COMMIT||require('node:crypto').createHash('sha256')
  .update([...files.values(), 'server.cjs'].map(file=>fs.readFileSync(require('node:path').join(__dirname,file),'base64')).join()).digest('hex')

function streamTrack(req,res,name){
  const path=require('node:path').join(__dirname,'audio',name)
  fs.stat(path,(err,stat)=>{
    if(err||!stat.isFile())return res.writeHead(404).end()
    const size=stat.size
    let start=0,end=size-1
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
    if(range){
      start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
      if(range[1]&&range[2])end=Math.min(end,Number(range[2]))
      if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    }
    res.writeHead(range?206:200,{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes',
      'Content-Length':end-start+1,'Cache-Control':'public, max-age=86400'})
    if(req.method==='HEAD')return res.end()
    const stream=fs.createReadStream(path,{start,end})
    res.on('close',()=>stream.destroy())
    stream.on('error',()=>res.destroy()).pipe(res)
  })
}
function validGear(value) {
  return typeof value === 'string' && /^[a-z0-9_]{0,48}$/.test(value)
}
http.createServer(async (req,res)=>{
  const finish = code => res.writeHead(code).end()
  const url = new URL('http://game.local'+req.url)
  res.setHeader('Cache-Control','no-store')
  if((req.method==='GET'||req.method==='HEAD')&&/^\/audio\/[a-z_]+\.mp3$/.test(url.pathname))
    return streamTrack(req,res,url.pathname.slice(7))
  if(req.method==='GET'&&url.pathname==='/clock')return res.end(String(Date.now()))
  if(req.method==='GET'&&url.pathname==='/version')return res.end(build)
  if(url.pathname==='/account')return accounts(req,res,(data,send)=>{
    const now=Date.now(),event=biomeCommand(data.biome,now)
    if(event===undefined)return send(400)
    if(data.player==='')return send(200,{event,now})
    const actor=clients.get(data.player)
    const profileCookie=req.headers.cookie?.match(/(?:^|;\s*)orbit_session=([a-f0-9]{64})(?:;|$)/)?.[1]
    if(!actor||actor.profile!==profileCookie)return send(403)
    actor.biomeClock.setOverride(event)
    const message='event: biome\ndata: '+JSON.stringify({event,now})+'\n\n'
    for(const peer of clients.values()){
      if(peer.room===actor.room&&!peer.res.destroyed)peer.res.write(message)
    }
    return send(200,{event,now})
  })
  if(req.method==='GET' && url.pathname==='/healthz')return finish(200)
  const profile=req.headers.cookie?.match(/(?:^|;\s*)orbit_session=([a-f0-9]{64})(?:;|$)/)?.[1]
  if(url.pathname==='/identity')return bindProfile(req,res,profile)
  if(['/redeem','/profile','/events','/global-events','/global'].includes(url.pathname)){
    if(!profile)return finish(401)
    req.profileToken=profile
  }
  if(req.method==='GET'&&url.pathname==='/global-events'){
    if(announcements.size>=500)return finish(503)
    res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'})
    res.write(': connected\n\n')
    res.write('event: build\ndata: '+build+'\n\n')
    if(!url.searchParams.has('build'))res.write('event: chat\ndata: {"name":"System","text":"Game update available! Refresh the page to play the latest version."}\n\n')
    announcements.add(res)
    res.on('close',()=>announcements.delete(res))
    return
  }
  if(req.method==='POST'&&url.pathname==='/global'){
    const aura=req.headers['x-aura']
    if(!globalIds.has(aura))return finish(400)
    if(Date.now()-(lastGlobal.get(profile)||0)<150)return finish(429)
    let name
    try{name=decodeURIComponent(req.headers['x-nickname']||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,16)||'Player'}
    catch{return finish(400)}
    lastGlobal.set(profile,Date.now())
    const msg='event: chat\ndata: '+JSON.stringify({name,global:aura,title:validGear(req.headers['x-title'])?req.headers['x-title']:''})+'\n\n'
    for(const peer of announcements)if(!peer.writableNeedDrain)peer.write(msg)
    return finish(204)
  }
  if(['/leaders','/profile','/redeem'].includes(url.pathname))return profiles(req,res,url.pathname)
  if(req.method==='GET' && files.has(url.pathname)){
    if(url.pathname==='/'){
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(catalog.replace('<head>','<head><meta name="game-build" content="'+build+'">'))
    }
    res.setHeader('Content-Type',url.pathname==='/'?'text/html; charset=utf-8':url.pathname.endsWith('.css')?'text/css':url.pathname.endsWith('.ttf')?'font/ttf':'text/javascript; charset=utf-8')
    fs.createReadStream(require('node:path').join(__dirname,files.get(url.pathname))).on('error',()=>res.destroy()).pipe(res)
    return
  }
  if(req.method==='GET' && url.pathname==='/events'){
    const room = url.searchParams.get('room')?.trim().toLowerCase()
    if(!/^[a-z0-9_-]{1,24}$/.test(room||'')) return finish(400)
    for(const player of clients.values()){
      if(player.profile!==profile)continue
      res.writeHead(200,{'Content-Type':'text/event-stream'})
      return res.end('event: duplicate\ndata: {}\n\n')
    }
    if(clients.size>=80 || [...clients.values()].filter(c=>c.room===room).length>=8) return finish(503)
    const token = randomUUID()
    const occupants=[...clients.values()].filter(c=>c.room===room)
    const used=new Set(occupants.map(c=>c.slot))
    let slot=0
    while(used.has(slot)) slot++
    res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'})
    const now=Date.now()
    let lobby=lobbyClocks.get(room)
    if(!lobby){
      const seed=require('node:crypto').randomInt(0x100000000)
      lobby={created:now,clock:roomBiomeClock(now,seed)}
      lobbyClocks.set(room,lobby)
    }
    clearTimeout(lobby.expiry)
    const roomCreated=lobby.created
    res.write('event: welcome\ndata: '+JSON.stringify({token,slot,now,roomCreated,biomeSeed:lobby.clock.seed,override:lobby.clock.override})+'\n\n')
    if(!fields.has(room))fields.set(room,new CoinField())
    clients.set(token,{room,roomCreated,biomeClock:lobby.clock,res,slot,id:randomUUID(),last:0,profile})
    res.on('close',()=>{
      duel.end(clients.get(token))
      clients.delete(token)
      if(![...clients.values()].some(c=>c.room===room)){
        fields.delete(room)
        lobby.expiry=setTimeout(()=>lobbyClocks.delete(room),60000)
        lobby.expiry.unref()
      }
    })
    return
  }
  if(req.method==='POST' && ['/move','/chat','/duel'].includes(url.pathname)){
    const client = clients.get(req.headers['x-player'])
    if(!client) return finish(403)
    if(url.pathname==='/move'&&Date.now()-client.last<40) return finish(429)
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const part of req){
        body+=part
        if(body.length>1024) return finish(413)
      }
      const data=JSON.parse(body)
      if(url.pathname==='/duel')return await duel.handle(clients,client,data,finish)
      if(url.pathname==='/chat'){
        if(!client.actor||!clients.has(req.headers['x-player']))return finish(403)
        const event={name:client.actor.name,title:client.actor.title}
        if(data.global)return finish(400)
        {
          if(typeof data.text!=='string')return finish(400)
          event.text=data.text.replace(/[\p{Cc}\p{Cf}]/gu,' ').trim()
          if(!event.text||event.text.length>200||['FREEOBLIVION','WERTYHUESOS','OPENSEAS'].includes(event.text.toUpperCase()))return finish(400)
        }
        if(Date.now()-client.lastChat<600)return finish(429)
        client.lastChat=Date.now()
        for(const peer of clients.values()){
          if(peer.room===client.room&&!peer.res.writableNeedDrain)
            peer.res.write('event: chat\ndata: '+JSON.stringify(event)+'\n\n')
        }
        return finish(204)
      }
      const {x,y,name,aura,left,right,rolls,size,width,height}=data
      if(![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=1) ||
        typeof name!=='string'|| ![aura,left,right].every(validGear)) return finish(400)
      client.actor={id:client.id,title:validGear(data.title)?data.title:'',x,y,size:[.65,1.35].includes(size)?size:1,name:name.replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,16)||'Player',rolls:Number.isSafeInteger(rolls)&&rolls>=0?rolls:0,aura,left,right}
      client.last=Date.now()
      if(Array.isArray(data.outfit)&&data.outfit.length===4&&data.outfit.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=21&&(![9,10,12,19].includes(n)||i===0)&&(![13,17].includes(n)||i===2)&&(n!==18||i===1))){
        client.actor.outfit=data.outfit.map(n=>n===20&&!accounts.ownerOutfit(req.headers['x-outfit'])?0:n)
      }
      client.actor.area=['cove','cave','library','garden','casino'].includes(data.area)?data.area:'town'
      if(client.actor.area==='town'&&clients.has(req.headers['x-player'])&&Number.isFinite(width)&&Number.isFinite(height)){
        const coin=fields.get(client.room).collect(x,y,Math.max(300,width),Math.max(240,height))
        if(coin)client.res.write('event: pickup\ndata: '+JSON.stringify(coin)+'\n\n')
      }
      return finish(204)
    }catch{ return finish(400) }
  }
  finish(404)
}).listen(port,'0.0.0.0',()=>{
  console.log('http://localhost:'+port)
  for(const list of Object.values(require('node:os').networkInterfaces()))
    for(const net of list) if(net.family==='IPv4'&&!net.internal) console.log('LAN  http://'+net.address+':'+port)
})
setInterval(()=>{
  for(const res of announcements)if(!res.writableNeedDrain)res.write(': alive\n\n')
  for(const [id,at] of lastGlobal)if(Date.now()-at>60000)lastGlobal.delete(id)
},15000)
setInterval(()=>{
  const now=Date.now()
  for(const [room,field] of fields){
    if(now>=field.next)field.tick(now,[...clients.values()].filter(c=>c.room===room&&c.actor).map(c=>c.actor))
  }
  for(const c of clients.values()){
    if(c.res.writableNeedDrain) continue
    const field=fields.get(c.room)
    if(field.revision!==c.coinRevision){
      c.res.write('event: coins\ndata: '+JSON.stringify(field.coins)+'\n\n')
      c.coinRevision=field.revision
    }
    const peers=[]
    for(const other of clients.values())
      if(other!==c&&other.room===c.room&&other.actor) peers.push(other.actor)
    const data=JSON.stringify(peers)
    if(data!==c.previous || Date.now()-c.sent>10000){
      c.res.write('data: '+data+'\n\n')
      c.previous=data
      c.sent=Date.now()
    }
  }
},100)
