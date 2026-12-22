const biomes=[
  ['Normal','#122845','#8ed8ff',1,''],
  ['Windy','#123d3b','#83ffcb',3,'wind flutter stormal vortex flow'],
  ['Snowy','#234166','#bef1ff',3,'glacier permafrost sapphire blizzard'],
  ['Rainy','#132e54','#58c5ff',4,'aquatic nautilus poseidon sailor abyssal_hunter stormal'],
  ['Starfall','#281857','#c1adff',10,'star1 star2 star3 starlight star_rider comet galaxy starscourge starscourge_radiant gargantua centurion'],
  ['Hell','#521822','#ff8353',6,'rage ash hellfire diaboli undead_devil hades bloodlust'],
  ['Corruption','#361248','#ed86ff',5,'corrosive hazard parasite impeached nightshade'],
  ['Null','#202433','#c5c6e2',8,'undefined nihility lostsoul'],
  ['Heaven','#463728','#ffe38a',5,'divinus divinus_angel celestial archangel icarus prophecy'],
  ['Glitched','#15203c','#66ffda',12,'fault content_deleted buggify glitch_aura oppression matrix_overdrive'],
  ['Dreamspace','#bd65a2','#ffc9ff',1,''],
  ['Kyberspace','#081d36','#22ffe8',5,'exotic matrix matrix_overdrive pixelation']
].map(([name,sky,color,mult,ids])=>({name,sky,color,mult,ids:ids.split(' ').filter(id=>auraIndex.has(id))}))
const wallet={gold:0,voids:0,lucky:0,fast:0,oblivion:0,large:0,tiny:0,visit:'',bought:{}}
const goods=[
  {price:4000,limit:3},
  {price:3000,limit:3},
  {name:'Gear Basing',desc:'Crafting material',price:6000,limit:3,key:'base',amount:1},
  {name:'Void Coin',desc:'Currency for Jester',price:10000,limit:5,key:'voids',amount:1},
  {price:5,limit:1},
  {price:1,limit:2},
  {price:1,limit:2},
  {price:50,limit:1}
]
let clockOffset=0,worldSeed=0,world
const MARI=1, JESTER=2
const visitPeriod=15*60, visitDuration=90
const merchantNames=['Away','Mari','Jester','Mari & Jester']
const merchantFor=i=>i<4?MARI:JESTER
const merchantCurrency=m=>m===MARI?'gold':'voids'
function merchantChance(visit,seed,salt){
  // Hash a room, a quarter-hour and a merchant independently of the frame rate.
  // Rejoining the same room in this interval must reproduce the same two draws.
  let x=visit^Math.imul(seed,0x9e3779b1)^salt
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  x=Math.imul(x^(x>>>13),0xc2b2ae35)
  return ((x^(x>>>16))>>>0)/4294967296
}
const glitchIndex=biomes.findIndex(b=>b.name==='Glitched')
const allRolls=AURAS.filter(a=>!a.source).sort((a,b)=>b.chance-a.chance)
const exclusiveBiome=new Map([['oppression','Glitched'],['glitch_aura','Glitched'],['hellborn','Hell'],['monarch','Corruption'],['dreammetric','Dreamspace']])
const biomePools=biomes.map(b=>allRolls.filter(a=>!exclusiveBiome.has(a.id)||exclusiveBiome.get(a.id)===b.name))
function rollPool(){return biomePools[world.index]}
const dreamIndex=biomes.findIndex(b=>b.name==='Dreamspace')
const kyberIndex=biomes.findIndex(b=>b.name==='Kyberspace')
const regularBiomes=biomes.map((_,i)=>i).filter(i=>i!==glitchIndex&&i!==dreamIndex&&i!==kyberIndex)
const dreamDuration=192
const kyberMinutes=5
function kyberStarts(minute,seed){
  return merchantChance(minute,seed,0x4b594252)<1/500&&!glitchAt(minute,seed)
}
// Key every attempt to its time slot, independent of how often the HUD refreshes.
function glitchAt(minute,seed){return merchantChance(minute,seed,0xabad1dea)<1/2000}
function dreamAt(second,seed){return merchantChance(second,seed,0x538ce15d)<1/1000000}
function biomeAt(seconds,seed){
  // Look back so joining an ongoing visit or waking a suspended tab gets the same timer.
  for(let age=0;age<dreamDuration;age++){
    if(dreamAt(seconds-age,seed))return {index:dreamIndex,remaining:dreamDuration-age}
  }
  const minute=Math.floor(seconds/60),remaining=60-seconds%60
  if(glitchAt(minute,seed))return {index:glitchIndex,remaining}
  // Replay nearby starts so a second draw cannot reset an active timer.
  const starts=[]
  for(let m=minute,gap=0;gap<kyberMinutes;m--,gap++){
    if(kyberStarts(m,seed)){starts.push(m);gap=0}
  }
  let end=-Infinity
  for(const start of starts.reverse())if(start>=end)end=start+kyberMinutes
  if(end>minute)return {index:kyberIndex,remaining:end*60-seconds}
  const order=regularBiomes.slice()
  let n=(Math.floor(minute/order.length)+seed)>>>0
  // Anchor Normal once per cycle so two consecutive cycles can't repeat a biome.
  for(let i=order.length-1;i>1;i--){
    n=(Math.imul(n,1664525)+1013904223)>>>0
    const j=1+n%i
    ;[order[i],order[j]]=[order[j],order[i]]
  }
  return {index:order[minute%order.length],remaining}
}
function worldAt(seconds,seed,firstVisit=0){
  const visit=Math.floor(seconds/visitPeriod)
  const elapsed=seconds%visitPeriod,nextAttempt=visitPeriod-elapsed
  let merchant=0
  if(visit>=firstVisit&&elapsed<visitDuration){
    if(merchantChance(visit,seed,0x4d617269)<.50)merchant|=MARI
    if(merchantChance(visit,seed,0x4a657374)<.10)merchant|=JESTER
  }
  return {...biomeAt(seconds,seed),visit,merchant,nextAttempt,
    tradeTime:merchant?visitDuration-elapsed:nextAttempt}
}
function merchantTimer(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
let firstRoomVisit=0
function syncWorld(serverTime,room,roomCreated=serverTime){
  // A new room cannot inherit a visit that started before the room existed.
  firstRoomVisit=room?Math.floor(roomCreated/1000/visitPeriod)+1:0
  clockOffset=serverTime-Date.now()
  worldSeed=0
  for(const ch of room) worldSeed=(Math.imul(worldSeed,31)+ch.charCodeAt(0))>>>0
  refreshWorld()
}
function restoreWallet(data){
  if(!data) return
  for(const key of ['gold','voids','fast','lucky','oblivion','large','tiny']){
    if(Number.isSafeInteger(data[key])&&data[key]>=0) wallet[key]=data[key]
  }
  if(typeof data.visit==='string'&&data.bought){
    wallet.visit=data.visit
    goods.forEach((g,i)=>{if(Number.isInteger(data.bought[i]))wallet.bought[i]=Math.max(0,data.bought[i])})
  }
}
function rewardRoll(a){
  spendPotionRoll()
  if(inventoryData.transcendReadyAt>=state.rolls)refreshTranscendentControls()
  wallet.gold+=2+Math.floor(Math.log10(a.chance))
  if(prefs.buffs)for(const k of ['lucky','fast','oblivion','large','tiny']) if(wallet[k]) wallet[k]--
  refreshWorld()
}
const runeBonuses=new Map()
function biomeBoost(i,id){
  return i===kyberIndex&&id==='pixelation'?2:biomes[i].mult
}
for(const i of [...regularBiomes,kyberIndex])for(const id of biomes[i].ids)
  runeBonuses.set(id,Math.max(runeBonuses.get(id)||1,biomeBoost(i,id)))
function activeRune(){
  return prefs.buffs?inventoryData.effects.find(e=>bottles[e.id].group==='rune')?.id:undefined
}
function nativeBoost(a,rune=activeRune()){
  if(a.id==='twilight')return lighting==='NIGHTTIME'?10:1
  if(a.id==='hellborn'||a.id==='monarch'||a.id==='dreammetric')return 1
  const b=biomes[world.index],index=bottles[rune]?.biome
  if(a.id==='lunar'||a.id==='solar'){
    const favored=lighting==='DAYTIME'?'lunar':'solar'
    return a.id===favored||rune===eclipseRune||index===-1?10:1
  }
  const extra=index===-1?runeBonuses.get(a.id):biomes[index]?.ids.includes(a.id)?biomes[index].mult:1
  return Math.max(b.ids.includes(a.id)?biomeBoost(world.index,a.id):1,extra||1)
}
function refreshWorld(){
  const next=worldAt(Math.floor((Date.now()+clockOffset)/1000),worldSeed,firstRoomVisit)
  const changed=world?.index!==next.index
  world=next
  if(changed)updateRollStats()
  const b=biomes[world.index],m=world.merchant
  const visit=String(world.visit)
  if(wallet.visit!==visit){wallet.visit=visit;wallet.bought={}}
  const label=merchantNames[m]
  byId('weather').textContent='[ '+b.name.toUpperCase()+' ]'+'  '+world.remaining+'s'
  byId('weather').style.color=b.color
  const timer='Next attempt in '+merchantTimer(world.nextAttempt)
  byId('vendor').textContent=timer+'   /   Ⓒ '+format(wallet.gold)+'   ◆ '+format(wallet.voids)
  byId('money').textContent='Ⓒ '+format(wallet.gold)
  byId('voids').textContent='◈ '+format(wallet.voids)
  byId('essence').textContent='⬡ '+format(fishingData.points||0)
  tickPotions()
  renderBoosts()
  updateDay()
  byId('region').textContent=world.index===kyberIndex?'Kyberspace · 1 in 500':b.name+'  ·  '+(b.mult===1?'Base odds':'Boost ×'+b.mult+' for')
  byId('native').textContent=world.index===kyberIndex?'Exotic · Matrix · Matrix : Overdrive ×5 | Pixelation ×2':world.index===dreamIndex?'Dreamspace · 1 in 1,000,000 every second · 192s · Dreammetric 1 in 320,000,000':b.ids.map(id=>auraIndex.get(id).name).join('  ·  ')
  byId('trader').textContent=m?label+'  ·  '+merchantTimer(world.tradeTime)+' left':'Merchants away'
  for(const id of [MARI,JESTER])byId('merchant'+id).hidden=!(m&id)
  goods.forEach((g,i)=>{
    const row=byId('goods'+i)
    const seller=merchantFor(i)
    if(!(m&seller))return
    const left=g.limit-(wallet.bought[i]||0)
    row.querySelector('small').textContent=g.desc+' · Left '+left
    row.lastChild.disabled=!left||wallet[merchantCurrency(seller)]<g.price
  })
}
function purchase(i){
  const previous=world.visit
  refreshWorld()
  const g=goods[i],seller=merchantFor(i),currency=merchantCurrency(seller)
  if(!g||world.visit!==previous||!(world.merchant&seller)||wallet[currency]<g.price||(wallet.bought[i]||0)>=g.limit)return
  wallet[currency]-=g.price
  wallet.bought[i]=(wallet.bought[i]||0)+1
  if(g.key==='base')gear.base++
  else if(bottles[i]?.odds)collectPotion(i)
  else wallet[g.key]+=g.amount
  if(g.key==='base')finishAutoCraft()
  saveGame()
  updateHUD()
  refreshWorld()
  renderWorkshop()
}
function initWorld(){
  for(const id of [MARI,JESTER]){
    const shop=document.createElement('section')
    shop.id='merchant'+id
    const title=document.createElement('h4')
    title.style.color=id===MARI?'#ffce76':'#da96ff'
    title.style.margin='8px 0'
    title.textContent=id===MARI?'Mari  /  Gold':'Jester  /  Void Coins'
    shop.append(title)
    byId('goods').append(shop)
  }
  goods.forEach((g,i)=>{
    const row=document.createElement('div')
    row.id='goods'+i
    row.className='inv-row'
    row.innerHTML='<div><b>'+g.name+'</b><small></small></div><button class="btn-mini">'+format(g.price)+(i<4?' ●':' ◆')+'</button>'
    row.lastChild.onclick=()=>purchase(i)
    byId('merchant'+merchantFor(i)).append(row)
  })
  refreshWorld()
  setInterval(refreshWorld,500)
}
function drawWorld(){
  const w=canvas.width,h=canvas.height,k=world.index,b=biomes[k]
  drawLandscape(w,h,b)
  ctx.save()
  const t=performance.now()/1000
  drawWeather(b.name,w,h,t)
  if(k===kyberIndex){
    ctx.save()
    ctx.font='bold 14px monospace'
    for(let i=0;i<Math.ceil(w/38);i++){
      const y=(t*(52+i%6*18)+i*279)%(h+168)
      for(let j=0;j<10;j++){
        ctx.globalAlpha=.66-j*.064
        ctx.fillStyle=j===0?'#edffff':i%4?'#15ffd5':'#e656ff'
        ctx.fillText(((i*19+j*7+Math.floor(t*4))%16).toString(16).toUpperCase(),i*38,y-j*16)
      }
    }
    ctx.restore()
  }
  if(k===dreamIndex)drawDreamspace(w,h,t)
  for(let i=0;i<(k===0?18:82);i++){
    const f=(t*(.09+i%5*.03)+i*.618)%1
    let x=((i*.75487766+f*([1,4].includes(k) ? .47 : .04))%1)*w
    let y=f*h
    ctx.globalAlpha=(.28+.5*Math.sin(f*Math.PI))*(.5+.45*Math.sin(i+t))
    ctx.fillStyle=ctx.strokeStyle=b.color
    if(k===1||k===3||k===4){
      const len=k===1?80:k===3?5:34
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(x-len,y-(k===1?5:k===3?26:40))
      ctx.stroke()
      if(k===4)nova(x,y,2+i%3,b.color)
    }else if(k===2){
      ctx.beginPath()
      ctx.arc(x+18*Math.sin(t+i),y,1+i%3,0,tau)
      ctx.fill()
    }else if(k===glitchIndex){
      ctx.fillStyle=i%2?'#ff4286':b.color
      ctx.fillRect(x,Math.floor(y/14)*14,12+i%56,2+i%4)
    }else if(k===dreamIndex){
      ctx.beginPath()
      ctx.ellipse(x+Math.sin(t+i)*23,y,5,2,t+i,0,tau)
      ctx.fillStyle=i%3?'#ffc0ec':'#fff9fc'
      ctx.fill()
    }else if(k===6||k===7){
      ctx.fillRect(x,y,3,36)
      ctx.fillStyle='#030310'
      ctx.fillRect(x+1,y,2,34)
    }else{
      nova(x,h-y,k===0?1.5:2+i%4,b.color)
      if(k===5||k===8)ctx.fillRect(x,h-y,1,18)
    }
  }
  ctx.restore()
  for(const npc of merchantPositions())drawMerchant(npc.x,npc.y,npc.id===JESTER)
}
function merchantPositions(){
  const npcs=[],w=canvas.width,h=canvas.height
  if(world.merchant&MARI)npcs.push({id:MARI,x:w*.72,y:h*.42})
  if(world.merchant&JESTER){
    const both=(world.merchant&MARI)!==0
    npcs.push({id:JESTER,x:w*(both ? .84 : .72),y:h*(both ? .58 : .42)})
  }
  return npcs
}
function handleMerchantClick(x,y){
  const npc=merchantPositions().find(p=>Math.abs(p.x-x)<48&&Math.abs(p.y-y)<65)
  if(!npc)return false
  byId('goods').prepend(byId('merchant'+npc.id))
  togglePanel('market')
  byId('market').scrollTop=0
  return true
}
function drawMerchant(x,y,jester){
  ctx.save()
  ctx.translate(x,y)
  const c=jester?'#da96ff':'#ffce76'
  ctx.textAlign='center'
  ctx.font='bold 14px Segoe UI'
  ctx.fillStyle=c
  ctx.fillText(jester?'◆  Jester':'●  Mari',0,-55)
  ctx.beginPath()
  ctx.ellipse(0,30,44,10,0,0,tau)
  ctx.fillStyle='#06071988'
  ctx.fill()
  ctx.strokeStyle=c
  ctx.stroke()
  ctx.translate(0,Math.sin(time*1.6)*3)
  ctx.fillStyle=jester?'#502e88':'#944735'
  ctx.beginPath()
  ctx.moveTo(-26,25);ctx.lineTo(-14,-10);ctx.lineTo(14,-10);ctx.lineTo(26,25)
  ctx.fill()
  ctx.fillStyle=jester?'#171131':'#f9c693'
  ctx.fillRect(-13,-29,26,22)
  ctx.fillStyle=jester?'#f8eaff':'#3e201c'
  for(const d of [-1,1])ctx.fillRect(d*6-2,-21,4,6)
  ctx.fillStyle=c
  ctx.fillRect(-20,-32,40,5)
  ctx.fillRect(-12,-43,24,12)
  if(jester)for(const d of [-1,1])nova(d*19,-34,6,c)
  nova(0,4,7,c)
  ctx.fillStyle='#583424'
  ctx.fillRect(15,9,28,21)
  ctx.strokeRect(15,9,28,21)
  ctx.fillStyle=c
  ctx.fillRect(26,15,6,6)
  ctx.restore()
}

function drawDreamspace(w,h,t){
  ctx.save()
  const mist=ctx.createLinearGradient(0,0,0,h)
  mist.addColorStop(0,'#6a2a90b9')
  mist.addColorStop(.33,'#f9b9f4b2')
  mist.addColorStop(.58,'#b362aa64')
  mist.addColorStop(1,'#42105393')
  ctx.fillStyle=mist
  ctx.fillRect(0,0,w,h)
  const unit=Math.min(w/1040,h/670)
  for(let i=0;i<8;i++){
    const x=w*((i*.379+t*.009)%1.16-.08),y=h*(.12+.14*(i%3)+.035*Math.sin(t*.59+i))
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(.4*Math.sin(i*3+t*.42)+i*.23)
    ctx.scale(unit,unit)
    bloom(0,0,78,'#ffc2ef',.36)
    ctx.fillStyle='#ffbeec'
    ctx.strokeStyle='#ffecfd'
    ctx.lineWidth=2
    if(i%3===0){
      ctx.fillStyle='#ae6bbf'
      ctx.fillRect(-18,-35,36,70)
      ctx.strokeRect(-18,-35,36,70)
      ctx.strokeRect(-13,-29,26,24)
      ctx.strokeRect(-13,5,26,24)
      nova(11,0,4,'#fff')
    }else{
      const width=i%3===1?18:36
      ctx.fillRect(-width,-3,width*2,7)
      for(const d of [-1,1])ctx.fillRect(d*(width-5),3,4,22)
      if(i%3===1){
        ctx.fillRect(-18,-33,4,34)
        ctx.fillRect(-18,-32,36,9)
        ctx.fillRect(14,-31,4,30)
      }
    }
    ctx.restore()
  }
  ctx.restore()
}
