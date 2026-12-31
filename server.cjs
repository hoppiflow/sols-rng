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
files.set('/season.js','season.js')
files.set('/view3d.js','view3d.js')
files.set('/three.min.js','three.min.js')
files.set('/three-LICENSE.txt','three-LICENSE.txt')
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
      const page=catalog.replace('<head>','<head><meta name="game-build" content="'+build+'">')
      // One shared campaign deadline, independent of browser clocks and server restarts.
      if(Date.now()>=Date.parse('2026-12-27T13:58:00Z'))return res.end(page)
      return res.end(page.replace('<body>',`<body>
        <div id="hopIntro" lang="ru" style="position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;background:#2b2d35;color:white;text-align:center;font:500 clamp(17px,3vw,25px) Arial,sans-serif">
          <img alt="Hop" width="104" height="43" style="width:min(65vw,312px);height:auto" src="data:image/png;base64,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">
          <div style="margin-top:14px;letter-spacing:.03em">&#1073;&#1088;&#1072;&#1091;&#1079;&#1077;&#1088; &#1076;&#1083;&#1103; &#1083;&#1091;&#1095;&#1096;&#1080;&#1093;</div>
          <div style="margin-top:32px;width:75%;height:2px;background:#ffffff25"><div style="height:100%;background:white;transform-origin:left"></div></div>
        </div>
        <script>{
          const intro=document.getElementById('hopIntro')
          setTimeout(()=>intro.remove(),10000)
          intro.lastElementChild.firstElementChild.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:10000,fill:'forwards'})
        }</script>`))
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
