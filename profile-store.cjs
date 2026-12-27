const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')

// The public ranking never includes a credential or a redemption receipt.
module.exports=function profileStore(rarity){
  const dir=process.env.PROFILE_DIR||path.join(__dirname,'.profiles')
  const rows=new Map()
  const key=value=>createHash('sha256').update(value).digest('hex')
  const valid=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)
  if(dir!==':memory:'){
    fs.mkdirSync(dir,{recursive:true})
    for(const id of fs.readdirSync(dir)){
      if(!valid(id))continue
      try{rows.set(id,JSON.parse(fs.readFileSync(path.join(dir,id),'utf8')))}
      catch{console.warn('Unreadable profile skipped')}
    }
  }
  const challenge=['memory','neferkhaf','crimson_moon','leviathan']
  const challengePlus=['oppression','oblivion','hellborn','monarch','megalodon','gasharpoon','dreammetric']
  const allowed=[...challenge,...challengePlus]
  let cached,cloud=[],lastFetch=0,flight
  async function refreshCloud(){
    const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:apikey}=process.env
    if(!url||!apikey||Date.now()-lastFetch<15000)return
    if(flight)return flight
    flight=(async()=>{
      const next=[]
      for(;;){
        const r=await fetch(url+'/rest/v1/orbit_rankings?order=id&limit=500&offset='+next.length,{headers:{apikey},signal:AbortSignal.timeout(6000)})
        if(!r.ok)throw Error('Scoreboard unavailable')
        const page=await r.json()
        next.push(...page)
        if(page.length<500)break
      }
      cloud=next;cached=null
    })().catch(()=>console.warn('Using last scoreboard')).finally(()=>{lastFetch=Date.now();flight=null})
    return flight
  }
  function save(row){
    if(dir!==':memory:'){
      const file=path.join(dir,row.id)
      fs.writeFileSync(file+'.tmp',JSON.stringify(row),{mode:0o600})
      fs.renameSync(file+'.tmp',file)
    }
    rows.set(row.id,row)
    cached=null
  }
  // Public leaderboard aliases for werty. Keep each underlying save and receipt separate.
  const aliases=[
    "71562ce462d11399ecb19b0c134e118875c019ec1e55372bbfbfce01ad357333",
    "5b7f445de3a6909a5fdf001f61d7420fa11a940b029274c3bfb1830b01aef66b",
    "8424a339e2bf4d0c0313bf9bfb10ba6277ba833d38743021232abd2c3ebdadce"
]
  function leaders(){
    if(cached)return cached
    const list=Array.from(rows.values(),({id,name,seconds,best,rolls=0,caught=0,owned=[]})=>({id,name,seconds,best,rolls,caught,owned}))
    const merged=new Map(list.map(row=>[row.id,row]))
    for(const row of cloud){
      const local=merged.get(row.id)
      merged.set(row.id,local&&local.rolls>=row.rolls?{...local,name:row.name,seconds:Math.max(local.seconds,row.seconds)}:row)
    }
    const copies=aliases.map(id=>merged.get(id)).filter(Boolean)
    if(copies.length>1){
      const [current]=copies.sort((a,b)=>b.rolls-a.rolls||b.seconds-a.seconds)
      for(const row of copies)if(row!==current)merged.delete(row.id)
    }
    // A browser session and its cloud account can publish the same nickname under different IDs.
    // Keep the cloud ID for inventory links and the latest roll snapshot for display.
    const cloudIds=new Set(cloud.map(row=>row.id))
    const unique=new Map()
    for(const row of merged.values()){
      const name=row.name.trim().toLowerCase()
      const key=name&&name!=='player'?name:row.id
      const prev=unique.get(key)
      if(!prev){unique.set(key,row);continue}
      const newer=row.rolls>prev.rolls||row.rolls===prev.rolls&&row.seconds>=prev.seconds?row:prev
      const account=cloudIds.has(prev.id)===cloudIds.has(row.id)?newer:cloudIds.has(row.id)?row:prev
      unique.set(key,{...newer,id:account.id,name:account.name,seconds:Math.max(prev.seconds,row.seconds)})
    }
    const top=score=>Array.from(unique.values()).sort((a,b)=>(score(b)||0)-(score(a)||0)||a.id.localeCompare(b.id))
    const owners=ids=>top(p=>p.owned.filter(id=>ids.includes(id)).length).filter(p=>p.owned.some(id=>ids.includes(id)))
    return cached=JSON.stringify({time:top(p=>p.seconds),best:top(p=>rarity.get(p.best)),rolls:top(p=>p.rolls),
      fish:top(p=>p.caught),challenge:owners(challenge),challengePlus:owners(challengePlus)})
  }
  return async(req,res,route)=>{
    const end=(status,body)=>res.writeHead(status,{'Content-Type':'application/json'}).end(body)
    if(route==='/leaders'){
      if(req.method!=='GET')return end(405)
      await refreshCloud()
      return end(200,leaders())
    }
    if(req.method!=='POST')return end(405)
    if(!req.headers['content-type']?.startsWith('application/json'))return end(415)
    let data
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const part of req){
        body+=part
        if(body.length>1024)return end(413)
      }
      data=JSON.parse(body)
    }catch{return end(400)}
    if(!valid(data?.token))return end(400)
    const id=key(req.profileToken||data.token)
    const prev=rows.get(id)
    if(!prev&&rows.size>=50000)return end(503)
    const row=prev?{...prev}:{id,name:'Player',seconds:0,best:'',rolls:0}
    if(route==='/redeem'){
      const field=data.code==='FREEOBLIVION'?'claim':null
      if(!field||!valid(data.request))return end(400)
      // A retry after a lost response must reuse the very same receipt.
      if(row[field])return end(row[field]===key(data.request)?204:409)
      if(field==='claim'&&(row.rolls||0)<10000)return end(403)
      row[field]=key(data.request)
    }else{
      const {name,seconds,best,rolls=0,caught=0,owned=row.owned||[]}=data
      if(!Number.isSafeInteger(caught)||caught<0||!Array.isArray(owned)||owned.length>allowed.length||
        owned.some(id=>!allowed.includes(id)))return end(400)
      if(typeof name!=='string'||!Number.isSafeInteger(seconds)||seconds<0||seconds>315576000||
        !Number.isSafeInteger(rolls)||rolls<0||(best!==''&&!rarity.has(best)))return end(400)
      row.name=name.replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,16)||'Player'
      row.seconds=Math.max(seconds,row.seconds)
      row.rolls=Math.max(rolls,row.rolls||0)
      row.caught=Math.max(caught,row.caught||0)
      // Unlike records, ownership can go down after a removal or a craft.
      row.owned=allowed.filter(id=>owned.includes(id))
      if((rarity.get(best)||0)>(rarity.get(row.best)||0))row.best=best
      if(prev&&prev.name===row.name&&prev.seconds===row.seconds&&prev.best===row.best&&prev.rolls===row.rolls&&
        prev.caught===row.caught&&prev.owned?.join()===row.owned.join())return end(204)
    }
    try{save(row);return end(204)}catch{return end(503)}
  }
}
