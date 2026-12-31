const clientBuild=document.querySelector('meta[name="game-build"]')?.content
function offerUpdate(build){
  if(!clientBuild||!build||build===clientBuild||byId('updatePrompt'))return
  if(state.autoRoll)autoBtn.click()
  Object.keys(keys).forEach(k=>keys[k]=false)
  const account=byId('accountPanel')
  if(account?.open){
    account.addEventListener('close',()=>offerUpdate(build),{once:true})
    return
  }
  const box=document.createElement('dialog')
  box.id='updatePrompt';box.className='frame'
  box.style.cssText='position:fixed;margin:auto;width:min(360px,94vw);padding:20px;text-align:center;background-color:#050d19;color:white;--c:#8df2ff;box-shadow:0 0 0 100vmax #010715cc'
  box.innerHTML='<strong>Update required</strong><p style="margin:12px">Refresh the game to continue playing.</p><button class="frame" style="padding:10px;color:#91ffb5">Save &amp; refresh</button>'
  document.body.append(box)
  box.oncancel=e=>e.preventDefault()
  box.onkeydown=e=>e.stopPropagation()
  box.showModal()
  const refresh=box.querySelector('button')
  refresh.onclick=async()=>{
    refresh.disabled=true
    try{
      if(state.pendingRoll||redeeming)throw Error('Finishing your action. Try again in a moment.')
      if(lastProfile!==gameStorage.getItem('orbit.v1')){await saveBeforeUpdate();return location.reload()}
      if(!saveGame())throw Error('Save unavailable. Please retry.')
      await saveBeforeUpdate()
      location.reload()
    }catch(e){
      box.querySelector('p').textContent=e.message
      refresh.disabled=false
    }
  }
}
if(clientBuild){
  async function checkBuild(){
    if(document.hidden||byId('updatePrompt'))return
    try{
      const r=await fetch('/version',{cache:'no-store',signal:AbortSignal.timeout(8000)})
      if(r.ok)offerUpdate((await r.text()).trim())
    }catch{}
  }
  setInterval(checkBuild,60000)
  document.addEventListener('visibilitychange',checkBuild)
}
let stream,token='',sending=false
let identityPromise,globalFeed,joinAttempt=0
function ensureIdentity(){
  if(!identityPromise){
    identityPromise=fetch('/identity',{method:'POST',headers:{'X-Profile':profileToken()},signal:AbortSignal.timeout(10000)})
      .then(r=>{if(!r.ok)throw Error(r.status===429?'Too many new profiles. Try again in 10 minutes.':'Profile unavailable.')})
      .catch(e=>{identityPromise=null;throw e})
  }
  return identityPromise
}
async function initGlobalFeed(){
  if(location.protocol==='file:')return
  try{
    await ensureIdentity()
    globalFeed=new EventSource('/global-events?build='+clientBuild)
    globalFeed.addEventListener('build',e=>offerUpdate(e.data))
    globalFeed.addEventListener('chat',e=>showMessage(JSON.parse(e.data)))
    globalFeed.onerror=()=>{
      if(globalFeed.readyState===EventSource.CLOSED){
        identityPromise=null
        setTimeout(initGlobalFeed,15000)
      }
    }
  }catch{setTimeout(initGlobalFeed,30000)}
}
const peers=new Map()
function networkStatus(message){
  byId('chatText').placeholder=token?'Message or code…':'Enter a code or join a room'
  byId('netInfo').textContent=message
  byId('onlineCount').textContent=token?' · '+(peers.size+1):''
}
function leaveRoom(){
  clearDuel()
  joinAttempt++
  byId('messages').querySelectorAll('div:not(.global)').forEach(row=>row.remove())
  byId('chatText').value=''
  byId('chatBtn').classList.remove('unread')
  stream?.close()
  stream=null
  roomCoins=[]
  syncWorld(Date.now(),'')
  token=''
  peers.clear()
  networkStatus('Single player')
}
async function joinRoom(){
  leaveRoom()
  if(location.protocol==='file:'){
    networkStatus('Run start.cmd and open the server address in your browser.')
    return
  }
  const room=byId('room').value.trim().toLowerCase()
  if(!/^[a-z0-9_-]{1,24}$/.test(room)){
    networkStatus('Use English letters, numbers, - or _ in the room code.')
    return
  }
  networkStatus('Connecting…')
  const attempt=joinAttempt
  try{await ensureIdentity()}catch(e){networkStatus(e.message);return}
  if(attempt!==joinAttempt)return
  let firstJoin=true
  const source=stream=new EventSource('/events?room='+room)
  source.addEventListener('duplicate',()=>{
    if(stream!==source)return
    leaveRoom()
    networkStatus('This profile is already playing in another tab.')
  })
  stream.addEventListener('chat',e=>showMessage(JSON.parse(e.data)))
  stream.addEventListener('duel',e=>receiveDuel(JSON.parse(e.data)))
  stream.addEventListener('coins',e=>{roomCoins=JSON.parse(e.data)})
  stream.addEventListener('pickup',e=>addCoin(JSON.parse(e.data)))
  stream.addEventListener('welcome',e=>{
    if(stream!==source)return
    const welcome=JSON.parse(e.data)
    refreshBar()
    token=welcome.token
    syncWorld(welcome.now,room,welcome.roomCreated,welcome.biomeSeed,welcome.override)
    if(firstJoin){
      firstJoin=false
      player.x=canvas.width*[.5,.32,.68,.15,.85,.25,.75,.5][welcome.slot]
      player.y=canvas.height*(welcome.slot < 5 ? .67 : .35)
      clampPlayer()
    }
    networkStatus('Joined '+room)
    sendPosition()
  })
  source.addEventListener('biome',e=>{
    if(stream!==source||!lobbyClock)return
    const {event,now}=JSON.parse(e.data)
    clockOffset=now-Date.now()
    lobbyClock.setOverride(event)
    refreshWorld()
  })
  stream.onmessage=e=>{
    if(stream!==source)return
    const incoming=JSON.parse(e.data)
    for(const id of peers.keys()) if(!incoming.some(p=>p.id===id)) peers.delete(id)
    for(const p of incoming){
      const actor=peers.get(p.id)||{x:p.x,y:p.y,walkTime:0}
      actor.area=p.area||'town'
      actor.outfit=p.outfit
      Object.assign(actor,{title:p.title,tx:p.x,ty:p.y,name:p.name,rolls:p.rolls,size:p.size,aura:auraIndex.get(p.aura),left:p.left,right:p.right})
      peers.set(p.id,actor)
    }
    networkStatus('Room '+room+' · '+(peers.size+1)+' of 8')
    refreshDuelList()
  }
  stream.onerror=()=>{
    if(stream!==source)return
    if(source.readyState===EventSource.CLOSED){
      leaveRoom()
      networkStatus('Offline or room full')
      return
    }
    clearDuel()
    token=''
    roomCoins=[]
    peers.clear()
    networkStatus('Reconnecting…')
  }
}
async function sendPosition(){
  if(!token||sending) return
  const sentToken=token
  sending=true
  try{
    const response=await fetch('/move',{method:'POST',headers:{'X-Player':token,...(ownerOutfitPass?{'X-Outfit':ownerOutfitPass}:{})},
      body:JSON.stringify({title:achievements.title,area,outfit:wardrobe.worn,rolls:state.rolls,size:potionSize(),name:byId('nickname').value,x:player.x/canvas.width,y:player.y/canvas.height,width:canvas.width,height:canvas.height,
        aura:state.currentAura?.id||'',left:gear.left,right:gear.right}),signal:AbortSignal.timeout(3000)})
    if(response.status===403&&sentToken===token)joinRoom()
  }catch{ /* EventSource reconnects after a network interruption */ }
  finally{sending=false}
}
setInterval(sendPosition,100)
function showMessage({name,text,global,title}){
  const log=byId('messages'),row=document.createElement('div'),label=document.createElement('b')
  const aura=auraIndex.get(global)
  if(aura)row.append('[GLOBAL] ')
  label.textContent=name
  displayTitle(label,title,name)
  const verb=global==='gasharpoon'?' defeated the Captain for ':['megalodon','leviathan'].includes(global)?' caught ':' rolled '
  row.append(label,document.createTextNode(aura?verb+aura.name+' · '+auraRarityLabel(aura):"  "+text))
  if(aura){
    row.className='global'
    if(byId('chat').hidden)notifyPlayer('Global',row.textContent.slice(9))
  }
  log.append(row)
  if(log.children.length>80)log.firstChild.remove()
  log.scrollTop=log.scrollHeight
  if(byId('chat').hidden)byId('chatBtn').classList.add('unread')
}
async function postChat(data){
  if(data.global){
    const name=byId('nickname').value||'Player'
    if(location.protocol!=='file:'){
      try{
        await ensureIdentity()
        const listening=globalFeed?.readyState===EventSource.OPEN
        const r=await fetch('/global',{method:'POST',headers:{'X-Title':achievements.title,'X-Aura':data.global,'X-Nickname':encodeURIComponent(name)}})
        if(r.ok&&listening)return
      }catch{ /* Always show the drop locally if the service is unreachable. */ }
    }
    return showMessage({...data,name,title:achievements.title})
  }
  const session=token
  if(!session)return
  try{
    const r=await fetch('/chat',{method:'POST',headers:{'X-Player':session},body:JSON.stringify(data)})
    if(!r.ok)throw Error(r.status)
  }catch(e){
    if(token===session)showMessage({name:'System',text:e.message==='429'?'Slow down. Message not sent.':'Message not sent.'})
  }
}
function openChat(open){
  byId('chat').hidden=!open
  if(open){
    byId('chatBtn').classList.remove('unread')
    byId('messages').scrollTop=byId('messages').scrollHeight
    byId('chatText').focus()
  }else byId('chatText').blur()
}
byId('chatBtn').onclick=()=>openChat(byId('chat').hidden)
let redeeming=false
async function redeemCode(code){
  if(code!=='FREEOBLIVION')return
  const flag='freeOblivion',potion=4,reward='Oblivion Potion ×1'
  const tell=text=>showMessage({name:'System',text})
  const used='Already claimed on this profile.'
  const id=profileToken()
  if(!id)return tell('Enable browser storage to redeem codes.')
  const key='orbit.'+code+'.'+id
  const claimed=()=>gameStorage.getItem(key)==='claimed'||JSON.parse(gameStorage.getItem('orbit.v1'))?.inventoryData?.[flag]
  if(redeeming)return
  redeeming=true
  try{
    if(claimed())return tell(used)
    if(state.rolls<10000)return tell('FREEOBLIVION unlocks at 10,000 rolls. '+format(10000-state.rolls)+' to go.')
    if(location.protocol==='file:')return tell('Open the online game to redeem this code.')
    let request=gameStorage.getItem(key)
    if(!request){
      request=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
      gameStorage.setItem(key,request)
    }
    await ensureIdentity()
    // Sync immediately so roll 10,000 counts before the next heartbeat.
    await playerProfile.publish()
    const r=await fetch('/redeem',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:id,code,request}),signal:AbortSignal.timeout(12000)})
    if(r.status===409||claimed())return tell(used)
    if(r.status===403)return tell('10,000 rolls required. Wait for profile sync and try again.')
    if(r.status!==204||id!==profileToken())throw Error()
    if((lastProfile??null)!==gameStorage.getItem('orbit.v1'))return tell('Save changed in another tab. Reload and retry.')
    inventoryData[flag]=true
    inventoryData.potions[potion]++
    if(!saveGame()){
      inventoryData.potions[potion]--
      delete inventoryData[flag]
      throw Error()
    }
    gameStorage.setItem(key,'claimed')
    tell('Code redeemed! '+reward+' added to Inventory.')
    notifyPlayer('Code Redeemed',reward)
    if(byId('bag').classList.contains('open'))renderBag()
    refreshBar()
  }catch{tell('Could not confirm redemption. Check your connection and storage, then retry.')}
  finally{redeeming=false}
}
async function requestBiome(value){
  const tell=text=>showMessage({name:'System',text})
  if(!ownerOutfitPass)return tell('Owner only.')
  const key=value.toLowerCase(),biome=key==='glitch'?'glitched':key==='cyberspace'?'kyberspace':key
  if(biomeCommand(biome,0)===undefined)return tell('/biome <name> · '+spawnNames.join(', ')+' · /biome reset')
  if(stream&&!token)return tell('Wait for the room connection.')
  const player=token,attempt=joinAttempt
  try{
    const res=await fetch('/account',{method:'POST',headers:{'Content-Type':'application/json','X-Orbit':'1'},
      body:JSON.stringify({action:'biome',biome,player}),signal:AbortSignal.timeout(15000)})
    if(!res.ok)return tell(res.status===403?'Owner or room verification failed.':'Could not switch biome.')
    const {event,now}=await res.json()
    if(player!==token||attempt!==joinAttempt)return
    if(!player){soloBiome=event;clockOffset=now-Date.now();refreshWorld()}
    tell((player?'Room':'Solo')+' · '+(event?event.name+' · '+(event.until-now)/1000+'s':'Natural rotation restored'))
  }catch{tell('Could not confirm biome. Check your connection.')}
}
byId('chat').onsubmit=e=>{
  e.preventDefault()
  const text=byId('chatText').value.trim()
  if(!text)return
  byId('chatText').value=''
  if(/^sols3d$/i.test(text)){openChat(false);return view3d.toggle()}
  if(/^\/biome(?:\s|$)/i.test(text))return requestBiome(text.slice(6).trim())
  if(text.toUpperCase()==='OPENSEAS')return ocean.redeem()
  if(text.toUpperCase()==='WERTYHUESOS')return claimSeraph()
  if(text.toUpperCase()==='FREEOBLIVION'){
    const redeemOblivion=()=>redeemCode(text.toUpperCase())
    if(navigator.locks)navigator.locks.request('orbit.redeem',redeemOblivion)
    else redeemOblivion()
  }else if(token)postChat({text})
  else showMessage({name:'System',text:'Unknown code. Join a room to chat.'})
}
byId('chatText').onfocus=()=>Object.keys(keys).forEach(k=>keys[k]=false)
document.addEventListener('keydown',e=>{
  if(cutscene||document.querySelector('.open'))return
  if(e.code==='Escape')openChat(false)
  if(e.code==='Slash'&&!e.target.matches('input,select')){e.preventDefault();openChat(true)}
})
window.addEventListener('pagehide',leaveRoom)
function drawPeers(project){
  for(const p of peers.values()){
    if(p.area!==area)continue
    const dx=p.tx-p.x,dy=p.ty-p.y
    p.moving=Math.hypot(dx,dy)>.001
    p.x+=dx*.32
    p.y+=dy*.32
    if(p.moving){p.facing=Math.abs(dx)>.0005?Math.sign(dx):0;p.walkTime+=.03}
    const x=p.x*canvas.width,y=p.y*canvas.height
    ctx.save()
    if(project)project(x,y)
    else ctx.translate(x,y)
    ctx.scale(.8,.8)
    drawActor(0,0,p.aura,p,p,p.name)
    ctx.restore()
  }
}

