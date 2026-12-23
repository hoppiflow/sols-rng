function merchantChance(visit,seed,salt){
  // Hash a room, a quarter-hour and a merchant independently of the frame rate.
  // Rejoining the same room in this interval must reproduce the same two draws.
  let x=visit^Math.imul(seed,0x9e3779b1)^salt
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  x=Math.imul(x^(x>>>13),0xc2b2ae35)
  return ((x^(x>>>16))>>>0)/4294967296
}
const dreamDuration=192
const kyberMinutes=5
function kyberStarts(minute,seed){
  return merchantChance(minute,seed,0x4b594252)<1/500&&!glitchAt(minute,seed)
}
// Key every attempt to its time slot, independent of how often the HUD refreshes.
function glitchAt(minute,seed){return merchantChance(minute,seed,0xabad1dea)<1/2000}
function dreamAt(second,seed){return merchantChance(second,seed,0x538ce15d)<1/1000000}
function rareBiome(seconds,seed=0){
  // Look back so joining an ongoing visit or waking a suspended tab gets the same timer.
  for(let age=0;age<dreamDuration;age++){
    if(dreamAt(seconds-age,seed))return {name:'Dreamspace',remaining:dreamDuration-age}
  }
  const minute=Math.floor(seconds/60),remaining=60-seconds%60
  if(glitchAt(minute,seed))return {name:'Glitched',remaining}
  // Replay nearby starts so a second draw cannot reset an active timer.
  const starts=[]
  for(let m=minute,gap=0;gap<kyberMinutes;m--,gap++){
    if(kyberStarts(m,seed)){starts.push(m);gap=0}
  }
  let end=-Infinity
  for(const start of starts.reverse())if(start>=end)end=start+kyberMinutes
  if(end>minute)return {name:'Kyberspace',remaining:end*60-seconds}
  return null
}
function chessOdds(seconds){
  return rareBiome(seconds)?.name==='Kyberspace'?1000000:10000000
}
if(typeof module!=='undefined')module.exports={chessOdds,rareBiome}
