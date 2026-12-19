const {createHash}=require('node:crypto')
const {isIP}=require('node:net')
const created=new Map()
const period=10*60*1000
setInterval(()=>{
  for(const [network,group] of created)if(group.until<=Date.now())created.delete(network)
},period).unref()

// A shared network is a burst limit, never a player ID.
function bindProfile(req,res,profile){
  const end=status=>res.writeHead(status).end()
  if(req.method!=='POST')return end(405)
  const candidate=req.headers['x-profile']
  if(typeof candidate!=='string'||!/^[a-f0-9]{64}$/.test(candidate))return end(400)
  const id=profile||candidate
  if(!profile){
    const forwarded=req.headers['x-forwarded-for']?.split(',').pop().trim()
    const address=process.env.RENDER&&isIP(forwarded)?forwarded:req.socket.remoteAddress
    const network=createHash('sha256').update(address).digest('hex')
    let group=created.get(network)
    if(!group||group.until<=Date.now()){
      group={until:Date.now()+period,ids:new Set()}
      created.set(network,group)
    }
    if(!group.ids.has(id)&&group.ids.size>=6){
      res.setHeader('Retry-After',Math.ceil((group.until-Date.now())/1000))
      return end(429)
    }
    group.ids.add(id)
  }
  res.setHeader('Set-Cookie','orbit_session='+id+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000'+(process.env.RENDER?'; Secure':''))
  return end(204)
}
module.exports={bindProfile}
