const awards=[]
function milestones(stat,goals,names,titles,unit){
  goals.forEach((goal,i)=>awards.push({id:stat+goal,stat,goal,name:names[i],title:titles[i],unit}))
}
milestones('rolls',[1000,10000,50000,100000,1000000,10000000],
 ['First Thousand','On a Roll','High Stakes','Six Figures','Million Club','Beyond Chance'],
 [,,,['High Roller','♠','#ffe081'],['Millionaire','♛','#ffae49'],['Fate Architect','⚜','#ff567b']],'rolls')
milestones('seconds',[1,10,100,200].map(n=>n*3600),['First Hour','Night Shift','Time Flies','Eternal Watch'],
 [,,['Timekeeper','◷','#80e4ff'],['Timeless','∞','#be9aff']],'hours played')
milestones('breaks',[1000,10000,100000,1000000],['Across Borders','Against the Odds','Shattered Limits','Beyond the Veil'],
 [,,['Limit Breaker','ϟ','#8fffc1'],['World Walker','✧','#ffc1ef']],'breakthroughs')
milestones('rarity',[1e6,2e7,1e8,5e8,1e9],['One in a Million','Stargazer','Global Debut','Half a Billion','One in a Billion'],
 [,,['Starborn','✶','#94c4ff'],['Cosmic Sovereign','♚','#ffe878'],['Beyond Infinity','∞','#91f5ff']],'rarity')
function badge(stat,name,unit,title){
  awards.push({id:stat,stat,goal:1,name,unit,title})
}
badge('challenge','Rise to the Challenge','Find a Challenge aura',['Challenger','✥','#c585ff'])
badge('plus','Beyond the Challenge','Find a Challenge+ aura',['Ascendant','✵','#ff647a'])
badge('metglitch','System Error','Encounter Glitched for the first time',['Data Ghost','▥','#54ffe2'])
badge('metkyber','Across the Grid','Encounter Kyberspace for the first time',['Netrunner','⌬','#32ffdf'])
badge('metdream','Lucid Dream','Encounter Dreamspace for the first time',['Dreamweaver','☽','#efb2ff'])
milestones('distance',[1000000],['Beyond the Sea'],[['Beyond the Sea','⚓','#79ffff']],'m east of port')
badge('double','Back to Back','Roll two 100M+ auras in a row')
milestones('total',[10,20,30,40],['First Decade','Collector','Hall of Fame','Perfect Record'],
 [,,['Paragon','❖','#74ffd2'],['Completionist','✪','#ffe687']],'achievements')
awards.filter(a=>a.stat==='total').forEach(a=>a.bonus=a.goal/2)
for(const [id,title,icon,color] of [
 ['crimson_moon','Blood Moon','☾','#ff4068'],['neferkhaf','Pharaoh','☥','#ffd57e'],
 ['memory','Remembrance','❄','#b7caff'],['oppression','Oppressor','✠','#f3f5ff'],
 ['leviathan','Abyssal Lord','♆','#52fff1'],['oblivion','Voidwalker','◈','#af7dff'],
 ['hellborn','Infernal Heir','♨','#ff7841'],['monarch','Crown of Ruin','♕','#db88ff'],
 ['megalodon','Abyss Predator','◈','#40edff'],['gasharpoon','The Drowned Captain','⚓','#ffad69'],
 ['dreammetric','Lucid Architect','✰','#ff94ff'],
 ['illusionary','Dream Knight','♞','#91adff']
]){
  const name=auraIndex.get(id).name
  badge(id,name,'Obtain '+name,[title,icon,color])
}
const titleStyles={
  rolls100000:['Playfair Display','deal','♢',2400],
  rolls1000000:['Russo One','coronation','✦',2900],
  rolls10000000:['Goldman','forge','⚙',5200],
  seconds360000:['Orbitron','tick','◌',1000],
  seconds720000:['Comfortaa','loop','∞',3100],
  breaks100000:['Bangers','bolt','ϟ',2250],
  breaks1000000:['Exo 2','portal','◎',3400],
  rarity100000000:['Audiowide','nova','✧',2750],
  rarity500000000:['Cinzel','orbit','✦',3250],
  challenge:['Black Ops One','duel','╳',2300],
  plus:['Oswald','rise','⟪',2100],
  total30:['Montserrat Alternates','prism','◇',3900],
  total40:['Unbounded','medal','✧',2900],
  crimson_moon:['Pirata One','eclipse','●',4300],
  neferkhaf:['Marcellus','sun','☼',3800],
  memory:['Lobster','snow','❅',3200],
  oppression:['UnifrakturCook','rupture','✠',3100],
  leviathan:['Righteous','tide','≈',2700],
  oblivion:['Space Mono','sink','◈',3600],
  metglitch:['VT323','signal','▦',1950],
  metkyber:['VT323','kyber','▣',1600],
  metdream:['Courgette','lullaby','✦',3700],
  rarity1000000000:['Silkscreen','quasar','✧',3100],
  hellborn:['Barlow Condensed','cinder','♨',1900],
  monarch:['Eczar','regalia','♕',2900],
  megalodon:['Impact','jaw','◢',2300],gasharpoon:['Palatino Linotype','anchor','⚓',3500],
  distance1000000:['Georgia','horizon','≋',3800],
  dreammetric:['Trebuchet MS','lucent','✰',2200],
  illusionary:['Cormorant Garamond','knight','♟',3350]
}
const titleCatalog=new Map()
for(const a of awards.filter(a=>a.title)){
  const [family,fx,spark,period]=titleStyles[a.id]
  titleCatalog.set(a.id,{data:a.title,font:'"'+family+'",Goldman,sans-serif',fx,spark,period})
}
const biomeAuras=new Set(biomes.flatMap(b=>b.ids))
const titlePotions=[10,8,4,7]
const achievements={plusGiftProcessed:true,rewards:{},earned:[],title:'',breaks:0,previous:false,double:false}
let awardLuck=0
function restoreAwards(saved){
  const ids=new Set(Array.isArray(saved?.earned)?saved.earned.map(id=>String(id).toLowerCase()):[])
  // Only pre-update saves lack the marker. Normal title receipts handle the potion.
  if(!saved?.plusGiftProcessed)ids.add('plus')
  achievements.earned=awards.filter(a=>ids.has(a.id)).map(a=>a.id)
  achievements.rewards={}
  for(const id of achievements.earned){
    const potion=saved?.rewards?.[id]
    if(titleCatalog.has(id)&&titlePotions.includes(potion))achievements.rewards[id]=potion
  }
  achievements.title=achievements.earned.includes(saved?.title)&&titleCatalog.has(saved.title)?saved.title:''
  achievements.breaks=Number.isSafeInteger(saved?.breaks)?Math.max(0,saved.breaks):0
  achievements.previous=saved?.previous===true
  achievements.double=saved?.double===true
}
function trackRoll(a){
  if(biomeAuras.has(a.id)&&nativeBoost(a)===1)achievements.breaks++
  const global=a.chance>=1e8
  if(global&&achievements.previous)achievements.double=true
  achievements.previous=global
}
function awardStats(){
  const stats=profileStats(),seen=new Set(inventoryData.seen)
  if(stats.best)seen.add(stats.best)
  const result={distance:fishingData.sea?.furthest||0,metkyber:+(world.index===kyberIndex),metglitch:+(world.index===glitchIndex),metdream:+(world.index===dreamIndex),rolls:state.rolls,seconds:stats.seconds,breaks:achievements.breaks,double:+achievements.double,rarity:0}
  for(const id of seen){
    if(!auraIndex.has(id))continue
    result[id]=1
    result.rarity=Math.max(result.rarity,auraIndex.get(id).chance)
    if(challengeTier(id)==='Challenge')result.challenge=1
    if(challengeTier(id)==='Challenge+')result.plus=1
  }
  return result
}
function checkAwards(silent=false){
  const stats=awardStats(),earned=achievements.earned,added=[]
  for(const a of [...awards.filter(a=>a.stat!=='total'),...awards.filter(a=>a.stat==='total')]){
    stats.total=earned.length
    if(!earned.includes(a.id)&&(stats[a.stat]||0)>=a.goal){earned.push(a.id);added.push(a.name)}
  }
  stats.total=earned.length
  awardLuck=awards.reduce((sum,a)=>sum+(earned.includes(a.id)?a.bonus||0:0),0)
  // Receipts and inventory are written together, including titles from earlier saves.
  const prizes=[]
  for(const id of earned){
    if(!titleCatalog.has(id)||Object.hasOwn(achievements.rewards,id))continue
    const potion=titlePotions[Math.floor(Math.random()*titlePotions.length)]
    achievements.rewards[id]=potion
    inventoryData.potions[potion]++
    potionActivity(potion,'achievement',1)
    prizes.push(bottles[potion].name)
  }
  if(added.length||prizes.length){
    if(lastProfile===gameStorage.getItem('orbit.v1'))saveGame()
    if(prizes.length&&byId('bag').classList.contains('open'))renderBag()
    if(prizes.length)notifyPlayer(prizes.length===1?'Title reward':'Title rewards',prizes.length===1?prizes[0]:prizes.length+' potions added · See Achievements')
    else if(!silent)notifyPlayer('Achievement unlocked',added.join(' · '))
    updateRollStats()
  }
  if(byId('achievements').classList.contains('open'))renderAwards(stats)
}
const cardThemes={
  deal:['♠ ♢','Fall',45],coronation:['✧ ♛','Stars',105],forge:['⚙ ✦','Pulse',60],
  tick:['╎ ◷','Pulse',90],loop:['∞ ·','Wave',15],bolt:['ϟ ϟ','Pulse',119],
  portal:['◎ ⋆','Wave',-45],nova:['✦ ·','Stars',0],orbit:['✧ ♚','Stars',28],
  duel:['✥ ×','Pulse',-35],rise:['❯ ✧','Fall',-65],prism:['◇ ❖','Stars',45],
  medal:['★ ✦','Stars',130],eclipse:['☾ ·','Wave',14],sun:['☥ △','Fall',60],
  snow:['❅ ·','Fall',-25],rupture:['✠ ▪','Pulse',90],tide:['≈ ♆','Wave',8],
  kyber:['⌬ 10','Fall',90],
  signal:['01 ▦','Pulse',92],lullaby:['☽ ✧','Stars',12],
  quasar:['∞ ✦','Stars',25],cinder:['♨ ✧','Fall',-70],regalia:['♕ ❀','Wave',-24],
  horizon:['≈ ⚓','Wave',5],lucent:['✧ ✰','Stars',52],
  jaw:['◢ ◣','Wave',10],anchor:['⚓ ✦','Fall',56],
  sink:['◈ ⋄','Stars',-60],knight:['♞ ♟','Wave',45]
}
function styleTitleCard(row,fx,color,period){
  const [trail,drift,angle]=cardThemes[fx]
  row.classList.add('titleCard')
  const prop=(key,val)=>row.style.setProperty('--'+key,val)
  prop('tint',color);prop('mist',color+'32');prop('light',color+'65')
  prop('trail','"'+(trail+' ').repeat(12)+'"')
  prop('period',period+'ms');prop('phase',-(performance.now()%period)+'ms')
  prop('flow',angle<0||fx==='rise'?'reverse':'normal')
  prop('drift','card'+drift)
  const size=fx==='knight'?32:48+Math.abs(angle)%36
  prop('tile',size+'px '+size+'px')
  const stripe='linear-gradient('+angle+'deg,transparent 44%,var(--mist) 46%,transparent 49%)'
  const pattern=fx==='knight'?'conic-gradient(var(--mist) 25%,transparent 0 50%,var(--mist) 0 75%,transparent 0)':
    drift==='Stars'?'radial-gradient(circle at 30% 45%,var(--tint) 1px,var(--mist) 2px,transparent 8px)':
    drift==='Wave'?'repeating-radial-gradient(ellipse at 50% 100%,transparent 0 9px,var(--mist) 10px,transparent 12px)':stripe
  prop('pattern',pattern)
}
function displayTitle(el,id,name,board=false){
  const title=titleCatalog.get(id)
  if(!title)return
  const {data:[label,icon,color],font,fx,spark,period}=title
  el.style.fontFamily=font;el.style.color=color;el.title=label
  el.replaceChildren()
  if(!board){el.textContent=icon+' '+name;el.style.textShadow='none';return}
  el.className='titled'
  styleTitleCard(el.parentElement,fx,color,period)
  const mark=document.createElement('i'),text=document.createElement('div'),caption=document.createElement('small')
  // Board rows are recreated as player stats change. Keep the same animation phase.
  mark.style.setProperty('--phase',-(performance.now()%period)+'ms')
  mark.style.setProperty('--period',period+'ms')
  mark.style.setProperty('--spark','"'+spark+'"')
  mark.style.setProperty('--motion',fx)
  mark.textContent=icon;caption.textContent=label
  text.append(name,caption);el.append(mark,text)
}
function openAwards(){
  togglePanel('achievements')
  checkAwards()
}
function renderAwards(stats){
  byId('awardCount').textContent=stats.total+' / '+awards.length+' unlocked · +'+awardLuck+'% permanent luck'
  const list=byId('awardList')
  for(const a of awards){
    const owned=achievements.earned.includes(a.id),amount=stats[a.stat]||0
    let row=byId('award-'+a.id)
    if(!row){
      row=document.createElement('div');row.id='award-'+a.id;row.className='frame'
      row.innerHTML='<div><strong></strong><p></p><progress></progress></div><button class="frame"></button>'
      row.querySelector('strong').textContent=a.name
      const btn=row.querySelector('button')
      btn.hidden=!a.title
      btn.onclick=()=>{
        if(!achievements.earned.includes(a.id))return
        achievements.title=achievements.title===a.id?'':a.id
        saveGame();boardUpdate();sendPosition();checkAwards()
      }
      list.append(row)
    }
    const bar=row.querySelector('progress'),btn=row.querySelector('button')
    bar.max=a.goal;bar.value=owned?a.goal:Math.min(amount,a.goal)
    row.classList.toggle('earned',owned)
    const scale=a.stat==='seconds'?3600:1
    const value=format(Math.floor(amount/scale*100)/100)
    const info=a.goal===1?a.unit:a.stat==='rarity'?'Find an aura · 1 in '+format(a.goal)+' or rarer':value+' / '+format(a.goal/scale)+' '+a.unit
    row.querySelector('p').textContent=(owned?'✓ ':'')+info+(a.bonus?' · +'+a.bonus+'% luck':'')+(a.goal===40&&awards.length<=40?' · Future update':'')
    if(a.title){
      const prize=achievements.rewards[a.id]
      row.querySelector('p').textContent+=' · '+(owned?bottles[prize].name+' ✓':'Random potion ×1')
      btn.disabled=!owned
      displayTitle(btn,a.id,a.title[0])
      btn.append(document.createElement('br'),!owned?'Locked':achievements.title===a.id?'Unequip':'Equip')
    }
  }
}
function initAwards(){
  checkAwards(true)
  setInterval(()=>checkAwards(),1000)
}

