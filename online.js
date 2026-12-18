let stream,token='',sending=false
const peers=new Map()
function networkStatus(message){
  byId('chatText').disabled=!token
  byId('chatText').placeholder=token?'Message your room…':'Join Multiplayer to chat'
  byId('chatSend').disabled=!token
  byId('netInfo').textContent=message
  byId('onlineCount').textContent=token?' · '+(peers.size+1):''
}
function leaveRoom(){
  byId('messages').replaceChildren()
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
function joinRoom(){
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
  let firstJoin=true
  stream=new EventSource('/events?room='+room)
  stream.addEventListener('chat',e=>showMessage(JSON.parse(e.data)))
  stream.addEventListener('coins',e=>{roomCoins=JSON.parse(e.data)})
  stream.addEventListener('pickup',e=>addCoin(JSON.parse(e.data)))
  stream.addEventListener('welcome',e=>{
    const welcome=JSON.parse(e.data)
    refreshBar()
    token=welcome.token
    syncWorld(welcome.now,room)
    if(firstJoin){
      firstJoin=false
      player.x=canvas.width*[.5,.32,.68,.15,.85,.25,.75,.5][welcome.slot]
      player.y=canvas.height*(welcome.slot < 5 ? .67 : .35)
      clampPlayer()
    }
    networkStatus('Joined '+room)
    sendPosition()
  })
  stream.onmessage=e=>{
    const incoming=JSON.parse(e.data)
    for(const id of peers.keys()) if(!incoming.some(p=>p.id===id)) peers.delete(id)
    for(const p of incoming){
      const actor=peers.get(p.id)||{x:p.x,y:p.y,walkTime:0}
      Object.assign(actor,{tx:p.x,ty:p.y,name:p.name,rolls:p.rolls,size:p.size,aura:auraIndex.get(p.aura),left:p.left,right:p.right})
      peers.set(p.id,actor)
    }
    networkStatus('Room '+room+' · '+(peers.size+1)+' of 8')
  }
  stream.onerror=()=>{
    token=''
    roomCoins=[]
    peers.clear()
    networkStatus(stream.readyState===2?'Offline or room full':'Reconnecting…')
  }
}
async function sendPosition(){
  if(!token||sending) return
  sending=true
  try{
    const response=await fetch('/move',{method:'POST',headers:{'X-Player':token},
      body:JSON.stringify({rolls:state.rolls,size:potionSize(),name:byId('nickname').value,x:player.x/canvas.width,y:player.y/canvas.height,width:canvas.width,height:canvas.height,
        aura:state.currentAura?.id||'',left:gear.left,right:gear.right}),signal:AbortSignal.timeout(3000)})
    if(response.status===403) joinRoom()
  }catch{ /* EventSource reconnects after a network interruption */ }
  finally{sending=false}
}
setInterval(sendPosition,100)
function showMessage({name,text,global}){
  const log=byId('messages'),row=document.createElement('div'),label=document.createElement('b')
  const aura=auraIndex.get(global)
  label.textContent=aura?'[GLOBAL] ':name+'  '
  row.append(label,document.createTextNode(aura?name+' rolled '+aura.name+' · 1 in '+format(aura.chance):text))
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
  const session=token
  if(!session){
    if(data.global)showMessage({...data,name:byId('nickname').value||'Player'})
    return
  }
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
byId('chat').onsubmit=e=>{
  e.preventDefault()
  const text=byId('chatText').value.trim()
  if(text&&token){postChat({text});byId('chatText').value=''}
}
byId('chatText').onfocus=()=>Object.keys(keys).forEach(k=>keys[k]=false)
document.addEventListener('keydown',e=>{
  if(cutscene||document.querySelector('.open'))return
  if(e.code==='Escape')openChat(false)
  if(e.code==='Slash'&&!e.target.matches('input,select')){e.preventDefault();openChat(true)}
})
window.addEventListener('pagehide',leaveRoom)
function drawPeers(){
  for(const p of peers.values()){
    const dx=p.tx-p.x,dy=p.ty-p.y
    p.moving=Math.hypot(dx,dy)>.001
    p.x+=dx*.32
    p.y+=dy*.32
    if(p.moving) p.walkTime+=.03
    const x=p.x*canvas.width,y=p.y*canvas.height
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(.8,.8)
    drawActor(0,0,p.aura,p,p,p.name)
    ctx.restore()
  }
}

