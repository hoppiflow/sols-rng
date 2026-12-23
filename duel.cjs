const {chessOdds}=require('./biome-clock.js')
const {randomUUID,randomInt}=require('node:crypto')
let library
async function rules(){
  if(!library){
    const r=await fetch('https://unpkg.com/chess.js@1.4.0/dist/esm/chess.js',{integrity:'sha256-dsfDTw4umrB2Uhpdb+eGqczlN7sbbynTKpyZcLWyMtI=',signal:AbortSignal.timeout(12000)})
    if(!r.ok)throw Error('Rules unavailable')
    library=await import('data:text/javascript;base64,'+Buffer.from(await r.arrayBuffer()).toString('base64'))
  }
  return library
}
function emit(c,event){
  if(!c.res.destroyed)c.res.write('event: duel\ndata: '+JSON.stringify(event)+'\n\n')
}
function end(c,reason='Opponent left'){
  const d=c.duel
  if(!d)return
  clearTimeout(d.timer)
  for(const p of d.players){
    delete p.duel
    emit(p,{type:'end',id:d.id,reason})
  }
}
async function handle(clients,c,data,finish){
  if(!c.actor||!Array.from(clients.values()).includes(c))return finish(403)
  const {action,id}=data
  if(action==='invite'){
    const other=Array.from(clients.values()).find(p=>p.id===data.target&&p.room===c.room&&p.actor)
    if(!other||other===c||other.profile===c.profile||c.duel||other.duel)return finish(409)
    if(Date.now()-c.invited<3000)return finish(429)
    c.invited=Date.now()
    const d={id:randomUUID(),players:[c,other]}
    c.duel=other.duel=d
    d.timer=setTimeout(()=>end(c,'Invitation expired'),30000)
    emit(c,{type:'wait',id:d.id,name:other.actor.name})
    emit(other,{type:'invite',id:d.id,name:c.actor.name})
    return finish(204)
  }
  const d=c.duel
  if(!d||d.id!==id)return finish(409)
  const side=d.players.indexOf(c)
  if(action==='leave'){end(c,d.game?'Opponent left':'Invitation closed');return finish(204)}
  if(action==='accept'&&side===1&&!d.game&&!d.loading){
    d.loading=true
    try{
      const {Chess}=await rules()
      if(c.duel!==d)return finish(409)
      d.game=new Chess()
    }catch{if(c.duel===d)end(c,'Rules unavailable');return finish(503)}
    clearTimeout(d.timer)
    d.players.forEach((p,i)=>emit(p,{type:'start',id,color:i?'b':'w',name:d.players[1-i].actor.name}))
    return finish(204)
  }
  if(!d.game)return finish(409)
  if(action==='text'){
    if(Date.now()-c.duelChat<500)return finish(429)
    const text=typeof data.text==='string'?data.text.replace(/[\p{Cc}\p{Cf}]/gu,' ').trim():''
    if(!text||text.length>200)return finish(400)
    c.duelChat=Date.now()
    for(const p of d.players)emit(p,{type:'text',id,name:c.actor.name,title:c.actor.title,text})
    return finish(204)
  }
  if(action!=='move'||d.game.isGameOver()||d.game.turn()!==(side?'b':'w')||data.ply!==d.game.history().length)return finish(409)
  const {from,to,promotion}=data
  if(![from,to].every(v=>typeof v==='string'&&/^[a-h][1-8]$/.test(v))||!['q','r','b','n'].includes(promotion))return finish(400)
  try{d.game.move({from,to,promotion})}catch{return finish(400)}
  const odds=c.biomeClock?.odds(Date.now())??chessOdds(Math.floor(Date.now()/1000))
  const reward=randomInt(odds)===0
  for(const p of d.players)emit(p,{type:'move',id,from,to,promotion,ply:data.ply,odds,reward:p===c&&reward})
  return finish(204)
}
module.exports={handle,end}
