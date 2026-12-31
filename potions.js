// IDs 0–25 are already present in player saves. Append new items only.
const bottles=goods.slice()
function potion(id,name,odds,color,seconds,luck=0,speed=0,group=name,extra={}){
  // Keep the displayed denominator and the drop table in sync.
  odds=extra.fixedOdds?odds:Math.round(odds/1.2)
  const info=[]
  if(luck)info.push((luck>0?'+':'')+luck+'% luck')
  if(speed)info.push((speed>0?'+':'')+speed+'% speed')
  const duration=seconds>=3600?seconds/3600+'h':seconds/60+'m'
  const desc=extra.desc||info.join(' · ')+' for '+duration
  bottles[id]={name,odds,color,seconds,luck,speed,group,desc,...extra}
  if(goods[id])Object.assign(goods[id],{name,desc})
}
function special(id,name,odds,color,power,more='',group=name){
  potion(id,name,odds,color,0,0,0,group,{power,desc:'+'+power.toLocaleString('en-US')+' luck on the next roll.'+more})
}
function warp(id,name,odds,rolls,color){
  potion(id,name,odds,color,0,0,0,'warp',{rolls,desc:'No cooldown for '+rolls.toLocaleString('en-US')+' rolls.'})
}
potion(0,'Lucky Potion',80,'#82ff99',60,25,0,'lucky')
potion(1,'Speed Potion',65,'#78ddff',60,0,10,'speed')
special(4,'Oblivion Potion',150000,'#bc8aff',600000,' Overrides other luck. MEMORY 1/100 · OBLIVION 1/2,000.')
potion(5,'Stardust',3200,'#fff484',600,100)
potion(6,'Sands of Time',2750,'#79daff',300,0,50)
const transcendCooldown=20000
potion(7,'Transcendent Potion',300000,'#ffec96',0,0,0,'warp',{
  fixedOdds:true,rolls:20000,desc:'No roll cooldown for 20,000 rolls. After the effect ends, roll 20,000 more times before using another.'
})
function transcendRemaining(){
  const effect=inventoryData.effects.find(e=>e.id===7)
  if(effect)return effect.left+transcendCooldown
  return Math.max(0,(inventoryData.transcendReadyAt||0)-state.rolls)
}
function endTranscendent(){
  inventoryData.transcendReadyAt=state.rolls+transcendCooldown
}
special(8,'Godlike Potion',90000,'#24edff',400000)
potion(9,'Godly Potion (Zeus)',15000,'#ffb745',14400,200,30,'godly')
special(10,'Heavenly Potion',24000,'#ffa6df',150000)
warp(11,'Warp Potion',30000,2000,'#68fff0')
potion(12,'Sizemax Potion',240,'#ff63f5',600,0,0,'size',{size:1.35,desc:'Grow larger for 10m.'})
potion(13,'Sizemin Potion',240,'#689fe7',600,0,0,'size',{size:.65,desc:'Shrink for 10m.'})
special(14,'Potion of Bound',9000,'#59e2ed',50000)
const strange=[[150,30],[150,0],[0,30],[-50,0],[0,-15]]
const strangeII=[[250,40],[250,0],[0,40],[-100,0],[0,-25]]
potion(15,'Strange Potion II',3000,'#b388ff',600,0,0,'strange',{random:strangeII,desc:'Random blessing or curse for 10m. Up to +250% luck and +40% speed.'})
potion(16,'Jewelry Potion',3500,'#2be1dd',600,120)
potion(17,'Rage Potion',1600,'#ff3759',600,0,35)
potion(18,'Strange Potion I',1300,'#986dff',300,0,0,'strange',{random:strange,desc:'Random blessing or curse for 5m. Up to +150% luck and +30% speed.'})
potion(19,'Diver Potion',2000,'#51b7f9',600,0,40)
potion(20,'Zombie Potion',4250,'#4fc235',600,150)
potion(21,'Fortune Spoid I',200,'#b3ff4a',60,50,0,'fortune')
potion(22,'Haste Potion II',720,'#59d9f9',300,0,25,'haste')
potion(23,'Fortune Potion III',1500,'#7cfa38',300,100,0,'fortune')
potion(24,'Fortune Potion II',1000,'#58d87c',300,75,0,'fortune')
potion(25,'Haste Potion I',500,'#71a3ff',300,0,20,'haste')
potion(26,'Fortune Potion I',600,'#87f87b',300,50,0,'fortune')
potion(27,'Haste Potion III',1100,'#4bd9ff',300,0,30,'haste')
potion(28,'Fortune Spoid II',300,'#aeff68',60,75,0,'fortune')
potion(29,'Fortune Spoid III',400,'#a4ff4e',60,100,0,'fortune')
potion(30,'Lucky Potion L',320,'#8effc1',300,25,0,'lucky')
potion(31,'Lucky Potion XL',540,'#60ffb1',600,25,0,'lucky')
potion(32,'Speed Potion L',260,'#5de4ff',300,0,10,'speed')
potion(33,'Speed Potion XL',440,'#54caff',600,0,10,'speed')
potion(34,'Mixed Potion',360,'#94f8df',180,25,10)
potion(35,'Godly Potion (Poseidon)',13500,'#4ebaff',14400,-50,75,'godly')
potion(36,'Godly Potion (Hades)',15000,'#ff5955',14400,300,-10,'godly')
potion(37,'Forbidden Potion I',5000,'#e795ff',1800,70,10,'forbidden')
potion(38,'Forbidden Potion II',12000,'#cc63ff',3600,325,25,'forbidden')
potion(39,'Forbidden Potion III',42000,'#ef4aff',10800,1350,75,'forbidden')
special(40,'Void Heart',65000,'#9b8cff',300000)
special(41,'Potion of the Dune',6500,'#fadb8d',10000,' Neferkhaf 1/1,000.')
special(42,'Red Moon Potion I',7500,'#ff7474',11000,' Crimson Moon 1/1,000.','moon')
special(43,'Red Moon Potion II',38000,'#ff5257',200000,' Crimson Moon 1/100.','moon')
potion(44,'Gladiator Potion',1500,'#ffba61',300,100)
potion(45,'Raid Potion',1500,'#ff93b9',300,100)
const potionIds=bottles.map((p,i)=>i).filter(i=>bottles[i].odds).sort((a,b)=>bottles[b].odds-bottles[a].odds)

// One distribution per roll. The unused probability means no item.
// Slot 46 belongs to a retired potion and must never be reused.
const runeIds=[1,2,3,4,5,6,7,8,-1].map((biome,i)=>{
  const id=47+i,b=biomes[biome]
  potion(id,'Rune of '+(b?.name||'Everything'),0,b?.color||'#ffd58f',600,0,0,'rune',
    {biome,desc:(b?b.name+' aura odds':'All regular biome odds plus Lunar and Solar ×10 (excludes Glitched and Dreamspace)')+' for 10m. One rune active at a time.'})
  return id
})
// Append after Everything so existing rune counts and active effects keep their IDs.
const eclipseRune=56
potion(eclipseRune,'Rune of Eclipse',0,'#e3acff',600,0,0,'rune',
  {desc:'Lunar and Solar ×10 for 10m, day or night. Does not stack with time of day. One rune active at a time.'})
runeIds.push(eclipseRune)
// Gift-only potions stay out of the regular roll distribution.
potion(57,'Santa Claus Potion',0,'#ff746d',600,150,25)
const giftPotionIds=[57]
const usablePotions=[...potionIds,...giftPotionIds,...runeIds]
// Weights in basis points. Normal checks every row; Rare and Mega draw one.
const potionGifts=[
  {tier:'Normal',color:'#83ffa5',multiple:true,rewards:[
    [0,10000],[1,10000],[25,5000],[26,5000],[22,2000],[24,2000],
    [27,1000],[23,1000],[57,667],[10,300],[11,67],[4,33],[7,7]
  ]},
  {tier:'Rare',color:'#69caff',rewards:[[57,8496],[10,1275],[11,170],[4,42],[7,17]]},
  {tier:'Mega',color:'#d698ff',rewards:[[10,8475],[11,1130],[4,282],[7,113]]}
]
function openPotionGifts(index,count){
  const gift=potionGifts[index],bag=inventoryData
  if(!gift||!Number.isSafeInteger(count)||count<1||count>bag.giftBoxes[index])return
  const rewards=new Map()
  for(let n=0;n<count;n++){
    let roll=gift.multiple?0:Math.floor(Math.random()*10000)
    for(const [id,weight] of gift.rewards){
      if(gift.multiple)roll=Math.floor(Math.random()*10000)
      if(roll<weight){
        rewards.set(id,(rewards.get(id)||0)+1)
        if(!gift.multiple)break
      }
      roll-=weight
    }
  }
  const previous={...bag.potionActivity}
  bag.giftBoxes[index]-=count
  for(const [id,n] of rewards){
    bag.potions[id]+=n
    potionActivity(id,'gift',n)
  }
  if(!saveGame()){
    bag.giftBoxes[index]+=count
    bag.potionActivity=previous
    for(const [id,n] of rewards)bag.potions[id]-=n
    notifyPlayer('Save failed','Your boxes were not opened.')
    return
  }
  return rewards
}
function prioritizeEffects(){
  // Only compare tiers within a family. Tied and incomparable effects stay FIFO.
  const tiers=[[0,30,31],[1,32,33],[21, 26,28,24,29,23],[25,22,27],[37,38,39],[18,15],[42,43],[11,7]]
  const list=inventoryData.effects
  for(const ids of tiers){
    const positions=[]
    list.forEach((e,i)=>{if(ids.includes(e.id))positions.push(i)})
    const sorted=positions.map(i=>list[i]).sort((a,b)=>ids.indexOf(b.id)-ids.indexOf(a.id))
    positions.forEach((at,i)=>list[at]=sorted[i])
  }
}
function drawPotion(sample){
  for(const id of potionIds){
    sample-=1/bottles[id].odds
    if(sample<0)return id
  }
  return -1
}
function rollDrop(){
  const id=drawPotion(Math.random())
  if(id<0)return
  const extra=skillBonus(3)
  collectPotion(id,1+Number(gear.right==='holo'&&Math.random()<.15)+Number(extra>0&&Math.random()*100<extra))
}
// Cumulative totals survive retries and capture gains and uses between two cloud saves.
function potionActivity(id,source,count){
  if(id!==7&&id!==11)return
  const totals=inventoryData.potionActivity??={}
  const key=id+'_'+source
  totals[key]=(totals[key]||0)+count
}
function collectPotion(id,count=1,source='drop'){
  inventoryData.potions[id]+=count
  potionActivity(id,source,count)
  notifyPlayer('Item Collected',bottles[id].name+' ×'+count)
}
let lastPotionTick=performance.now()
function restorePotions(saved){
  if(!Array.isArray(saved))return
  inventoryData.effects=saved.filter(e=>e&&usablePotions.includes(e.id)&&Number.isFinite(e.left)&&e.left>0&&
    (!bottles[e.id].random||bottles[e.id].random[e.variant]))
  prioritizeEffects()
}
function activatePotion(id,count){
  if(id===7){
    if(count!==1||transcendRemaining())return false
    inventoryData.transcendReadyAt=0
  }
  tickPotions()
  const p=bottles[id],list=inventoryData.effects
  const left=count*(p.seconds*1000||p.rolls||1)
  const existing=list.find(e=>e.id===id)
  if(existing)existing.left+=left
  else list.push({id,left,variant:p.random?Math.floor(Math.random()*p.random.length):0})
  prioritizeEffects()
}
function activeEffects(){
  if(!prefs.buffs)return []
  const groups=new Set()
  return inventoryData.effects.filter(e=>{
    const group=bottles[e.id].group
    if(groups.has(group))return false
    groups.add(group)
    return true
  })
}
function tickPotions(){
  const now=performance.now(),delta=now-lastPotionTick
  lastPotionTick=now
  if(!prefs.buffs||!inventoryData.effects.length)return
  const carry=new Map()
  for(const e of inventoryData.effects){
    const p=bottles[e.id]
    if(!p.seconds)continue
    e.left-=carry.get(p.group)??delta
    carry.set(p.group,Math.max(0,-e.left))
  }
  if(inventoryData.effects.some(e=>e.left<=0)){
    inventoryData.effects=inventoryData.effects.filter(e=>e.left>0)
    updateRollStats()
    savePotionTimers()
  }
}
function spendPotionRoll(){
  const active=activeEffects()
  const override=active.some(e=>e.id===4)
  for(const e of active){
    const p=bottles[e.id]
    if(!p.seconds&&(!override||e.id===4||p.rolls))e.left--
    if(e.id===7&&e.left<=0)endTranscendent()
  }
  inventoryData.effects=inventoryData.effects.filter(e=>e.left>0)
}
function warpActive(){return activeEffects().some(e=>bottles[e.id].rolls)}
// A background tab must never replace a newer save just to update a timer.
function savePotionTimers(){
  try{
    if(!lastProfile||lastProfile!==gameStorage.getItem('orbit.v1'))return
    const data=JSON.parse(lastProfile)
    data.inventoryData.effects=inventoryData.effects
    data.inventoryData.transcendReadyAt=inventoryData.transcendReadyAt
    const next=JSON.stringify(data)
    gameStorage.setItem('orbit.v1',next)
    lastProfile=next
  }catch{ /* Storage may be disabled. */ }
}
window.addEventListener('pagehide',()=>{
  if(prefs.buffs&&inventoryData.effects.length){tickPotions();savePotionTimers()}
})
function potionSize(){
  if(!prefs.buffs)return 1
  const e=activeEffects().find(e=>bottles[e.id].size)
  return e?bottles[e.id].size:wallet.large?1.35:wallet.tiny ? .65:1
}
function potionLuck(base){
  if(!prefs.buffs)return base
  let normal=0,special=0
  for(const e of activeEffects()){
    const p=bottles[e.id]
    if(e.id===4)return 600000
    normal+=p.random?p.random[e.variant][0]:p.luck
    special+=p.power||0
  }
  // Existing roll-based effects finish at their old strength.
  return Math.max(.01,base*(wallet.lucky?2:1)*(wallet.oblivion?1000:1)+normal/100*rollMultiplier())+special
}
function speedBonus(){
  let speed=bonus('speed')+skillBonus(1)+(prefs.buffs&&wallet.fast?50:0)
  for(const e of activeEffects()){
    const p=bottles[e.id]
    speed+=p.random?p.random[e.variant][1]:p.speed
  }
  return Math.max(-90,speed)
}
function potionAura(){
  const effects=activeEffects()
  if(effects.some(e=>e.id===4)){
    const r=Math.random()
    return r<1/2000?auraIndex.get('oblivion'):r<.0105?auraIndex.get('memory'):null
  }
  for(const e of effects){
    if(e.id===41&&Math.random()<.001)return auraIndex.get('neferkhaf')
    if((e.id===42||e.id===43)&&Math.random()<(e.id===43 ? .01:.001))return auraIndex.get('crimson_moon')
  }
}
function buffTime(ms){
  const t=Math.ceil(ms/1000),days=Math.floor(t/86400),hours=Math.floor(t/3600)%24
  const pad=n=>String(n).padStart(2,'0')
  return days?days+'d '+pad(hours)+':'+pad(Math.floor(t/60)%60):
    hours?hours+':'+pad(Math.floor(t/60)%60)+':'+pad(t%60):merchantTimer(t)
}
function renderBoosts(){
  const row=byId('boosts'),active=activeEffects()
  let tip=byId('buffTip')
  if(!tip){
    tip=document.createElement('div')
    tip.id='buffTip';tip.className='frame';tip.hidden=true
    tip.innerHTML='<strong></strong><span></span>'
    document.body.append(tip)
    row.onscroll=()=>tip.hidden=true
    document.addEventListener('pointerdown',e=>{if(!row.contains(e.target))tip.hidden=true})
  }
  const items=inventoryData.effects.map(e=>{
    const p=bottles[e.id],stats=p.random?.[e.variant]
    const desc=stats?stats.map((n,i)=>(n>0?'+':'')+n+(i?'% Roll Speed':'% Luck')).join(' · '):p.desc
    const symbol=p.group==='rune'?'ᛟ':p.rolls?'»':p.random?'?':p.size?'↕':p.power?'✦':p.speed&&!p.luck?'ϟ':p.speed?'✧':'♣'
    return {effect:e,name:p.name,color:p.color,symbol,desc,status:!prefs.buffs?'Paused':active.includes(e)?'':'Queued',
      count:p.seconds?buffTime(e.left):'×'+format(e.left)}
  })
  const legacy={lucky:'×2 luck',fast:'+50% Roll Speed',oblivion:'×1,000 luck',large:'×1.35 size',tiny:'×0.65 size'}
  for(const k in legacy)if(wallet[k])items.push({key:k,name:'Legacy '+k,desc:legacy[k],symbol:'✧',color:'#baf',count:'×'+wallet[k],status:prefs.buffs?'':'Paused'})
  while(row.children.length>items.length)row.lastChild.remove()
  if(!tip.hidden&&!row.contains(tip.anchorButton))tip.hidden=true
  items.forEach((item,i)=>{
    let btn=row.children[i]
    if(!btn){
      btn=document.createElement('button');btn.className='frame'
      btn.innerHTML='<b></b><small></small>'
      btn.onmouseenter=btn.onfocus=btn.onclick=()=>{
        tip.anchorButton=btn
        tip.firstChild.textContent=btn.dataset.name
        tip.lastChild.textContent=btn.dataset.desc+' · Right-click to remove'
        tip.hidden=false
        const r=btn.getBoundingClientRect()
        tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,r.left+r.width/2-tip.offsetWidth/2))+'px'
        tip.style.top=Math.max(4,r.top-tip.offsetHeight-6)+'px'
      }
      btn.onmouseleave=btn.onblur=()=>{if(tip.anchorButton===btn)tip.hidden=true}
      row.append(btn)
    }
    btn.oncontextmenu=event=>{
      event.preventDefault()
      tip.hidden=true
      if(!confirm('Remove '+item.name+' ('+item.count+')? All remaining uses or time will be lost.'))return
      if(item.effect?.id===7&&inventoryData.effects.includes(item.effect)){
        endTranscendent()
      }
      if(item.effect)inventoryData.effects=inventoryData.effects.filter(e=>e!==item.effect)
      else wallet[item.key]=0
      if(item.effect?.id===7)refreshTranscendentControls()
      updateRollStats()
      renderBoosts()
      saveGame()
    }
    const desc=(item.status?item.status+' · ':'')+item.desc
    if(btn.dataset.name!==item.name||btn.dataset.desc!==desc){
      if(tip.anchorButton===btn)tip.hidden=true
      btn.dataset.name=item.name;btn.dataset.desc=desc
      btn.classList.toggle('waiting',!!item.status)
      btn.style.setProperty('--glow',item.color)
      btn.firstChild.textContent=item.symbol
    }
    if(btn.lastChild.textContent!==item.count){
      btn.lastChild.textContent=item.count
    }
    btn.setAttribute('aria-label',item.name+' '+item.count+' '+desc)
  })
}
