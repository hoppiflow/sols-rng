// The private token stays separate from the public leaderboard rows and game save.
const playerProfile=(()=>{
  const key='orbit.profile.v1'
  const identityKey='orbit.profile.token'
  let best='',elapsed=0,lastTick=0,started=false
  function identity(){
    try{
      let token=gameStorage.getItem(identityKey)
      if(!/^[a-f0-9]{64}$/.test(token)){
        token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
        gameStorage.setItem(identityKey,token)
      }
      return gameStorage.getItem(identityKey)||''
    }catch{return ''}
  }
  const online=()=>['http:','https:'].includes(location.protocol)
  function read(){
    try{return JSON.parse(gameStorage.getItem(key))||{}}catch{return {}}
  }
  function consider(id){
    const aura=auraIndex.get(id)
    if(!aura||aura.chance<=(auraIndex.get(best)?.chance||0))return false
    best=id
    return true
  }
  function stats(){
    const name=byId('nickname').value.trim().slice(0,16)||'Player'
    const owned=Object.keys(state.inventory).filter(id=>state.inventory[id]>0&&challengeTier(id))
    return {name,seconds:Math.floor((elapsed+Math.max(0,Date.now()-lastTick))/1000),best,rolls:state.rolls,caught:fishingData.caught,owned}
  }
  function checkpoint(){
    const saved=read(),now=Date.now(),token=identity()
    // Two tabs may overlap. Only count the part since the newest shared tick.
    if(saved.token===token){
      consider(saved.best)
      if(Number.isSafeInteger(saved.elapsed)&&Number.isSafeInteger(saved.at)&&saved.at>=lastTick&&saved.at<=now){
        elapsed=Math.max(elapsed+saved.at-lastTick,saved.elapsed)
        lastTick=saved.at
      }
    }
    elapsed+=Math.max(0,now-lastTick)
    lastTick=now
    const row=stats()
    try{gameStorage.setItem(key,JSON.stringify({token,...row,elapsed,at:now}))}catch{}
    return row
  }
  async function publish(){
    const row=checkpoint(),token=identity()
    if(!online()||!token)return
    try{
      await ensureIdentity()
      await fetch('/profile',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({token,...row}),keepalive:true,signal:AbortSignal.timeout(8000)})
    }catch{ /* Local play continues. Retry on the next heartbeat. */ }
  }
  function init(){
    if(started)return
    started=true
    const saved=read()
    lastTick=Date.now()
    if(Number.isSafeInteger(saved.elapsed)&&saved.elapsed>=0)elapsed=saved.elapsed
    const input=byId('nickname')
    if(typeof saved.name==='string')input.value=saved.name.slice(0,16)
    consider(saved.best)
    inventoryData.seen.forEach(consider)
    input.addEventListener('change',publish)
    window.addEventListener('storage',e=>{
      if(e.key!==gameStorage.key(key))return
      const current=read()
      if(current.token===identity()){
        consider(current.best)
        if(document.activeElement!==input&&current.name)input.value=current.name
      }
    })
    window.addEventListener('pagehide',publish)
    window.addEventListener('pageshow',e=>{if(e.persisted)lastTick=Date.now()})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()})
    setInterval(checkpoint,5000)
    setInterval(publish,30000)
    publish()
  }
  async function leaders(){
    if(!online())throw Error('Offline')
    await publish()
    const response=await fetch('/leaders',{cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error('Leaderboard unavailable')
    return response.json()
  }
  return {init,stats,leaders,publish,token:identity,roll:a=>{if(consider(a.id))publish()}}
})()
function initProfiles(){playerProfile.init()}
function profileToken(){return playerProfile.token()}
function profileStats(){return playerProfile.stats()}
function recordProfileRoll(aura){playerProfile.roll(aura)}
async function fetchLeaders(){return playerProfile.leaders()}
