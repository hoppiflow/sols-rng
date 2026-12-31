const icons={
  gift:'M2 8H22V12H2ZM4 12V22H20V12M10 8V22M14 8V22M12 8C1 8 4 -4 12 8C20 -4 23 8 12 8Z',
  snowflake:'M12 1V23M9 4L12 7L15 4M9 20L12 17L15 20M2 6L22 18M2 18L22 6M3 10L7 9L6 5M18 19L17 15L21 14M3 14L7 15L6 19M18 5L17 9L21 10',
  chat:'M3 4H21V17H13L8 21V17H3ZM7 9H17M7 12H14',
  menu:'M4 5L19 2L22 18L6 22Z M9 10L15 9L16 15L10 16Z',
  people:'M7 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8M1 21v-2a6 6 0 0 1 12 0v2M14 5a4 4 0 1 1 0 7m2 2q6 0 6 7',
  aura:'M12 2l2 7 6 3-6 2-2 8-2-8-7-2 7-3Z M3 7Q5 1 10 5M21 17q-2 6-7 2M4 16q-3 5 5 4M20 8q2-6-4-4',
  bag:'M4 21V10Q4 5 10 5V2h4v3q6 0 6 5v11Z M7 21v-8h10v8M7 16h10M10 9h4',
  tool:'M4 18l11-11 2 2L6 20l-3 1Z M9 6l4-4 9 9-4 4Z M4 3l3 2 1 3-3-1Z M14 16l5 5 2-2-5-5',
  store:'M3 9l2-6h14l2 6q0 5-6 2-3 3-6 0-6 3-6-2ZM5 13v8h14v-8M9 21v-5h6v5',
  history:'M3 11a9 9 0 1 1 3 8M2 5v6h6M12 6v6l4 2',
  list:'M3 5h1m5 0h12M3 12h1m5 0h12M3 19h1m5 0h12',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7',
  lock:'M6 10V7a6 6 0 1 1 12 0v3M4 10h16v12H4Z M12 14v4',
  potion:'M9 2h6m-5 1v5a7 7 0 1 0 4 0V3M6 15q4-3 6 0t6 0M9 18h6',
  crystal:'M12 1l7 10-7 12-7-12Z M5 11h14M12 1v22',
  glove:'M7 19l-5-7 2-2 4 3V4q2-2 3 0v6-8q2-1 3 1v7-6q2-2 3 0v7-4q2-2 3 0v9l-3 3v3H7ZM7 18h10',
  coin:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M15 8a5 5 0 1 0 0 8'
}
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
const grades=['#9660ff','#ee4651','#ffb43c','#c092ff','#63baff','#86f883']
const inventoryData={locked:[],favorites:[],limit:8,seen:[],pending:null,effects:[],potions:Array(bottles.length).fill(0),giftBoxes:[0,0,0]}
const format=n=>Number(n).toLocaleString('en-US')
function restoreInventory(data){
  if(!data)return
  restoreSeason(data)
  inventoryData.snowflakes=Number.isSafeInteger(data.snowflakes)&&data.snowflakes>0?data.snowflakes:0
  const q=data.festival
  inventoryData.festival=q&&Number.isInteger(q.stage)&&q.stage>=0&&q.stage<=4?q:null
  inventoryData.giftBoxes=potionGifts.map((_,i)=>{
    const n=data.giftBoxes?.[i]
    return Number.isSafeInteger(n)&&n>0?n:0
  })
  if(data.freeOblivion===true)inventoryData.freeOblivion=true
  inventoryData.casinoPass=data.casinoPass===true
  inventoryData.potionActivity={}
  for(const [key,value] of Object.entries(data.potionActivity||{})){
    if(/^(7|11)_(drop|merchant|achievement|casino|code|gift|use)$/.test(key)&&Number.isSafeInteger(value)&&value>=0)inventoryData.potionActivity[key]=value
  }
  if(inventoryData.casinoPass&&data.blackjack)inventoryData.blackjack=data.blackjack
  for(const key of ['locked','favorites'])inventoryData[key]=(data[key]||[]).filter(id=>state.inventory[id])
  inventoryData.limit=Math.min(AURAS.length,Math.max(8,usedSlots(),Number.isSafeInteger(data.limit)?data.limit:8))
  inventoryData.seen=Array.isArray(data.seen)?data.seen:AURAS.filter(a=>state.inventory[a.id]).map(a=>a.id)
  if(auraIndex.has(data.pending?.id))inventoryData.pending=data.pending
  restorePotions(data.effects)
  inventoryData.transcendReadyAt=!inventoryData.effects.some(e=>e.id===7)&&Number.isSafeInteger(data.transcendReadyAt)
    ?data.transcendReadyAt:0
  inventoryData.potions=inventoryData.potions.map((_,i)=>Math.max(0,Number(data.potions?.[i])||0))
  for(const key of ['casinoTransWon','casinoTransLeft']){
    inventoryData[key]=Number.isSafeInteger(data[key])&&data[key]>0?data[key]:0
  }
  inventoryData.casinoTransLeft=Math.min(inventoryData.casinoTransLeft,inventoryData.casinoTransWon,inventoryData.potions[7])
}
let noticeTimer
function notifyPlayer(title,text){
  const box=byId('notification')
  box.firstChild.textContent=title
  box.lastChild.textContent=text
  box.hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>box.hidden=true,3200)
}
let specialOpen=false,selected,favoritesOnly=false,sortName=false,reverseOrder=false,confirmRemoval=false
function auraFont(a){
  if(a.type==='techring'||a.type==='glitch'||a.type==='pixel'||a.type==='cubes')return 'bold 1em Goldman'
  if(['hearts','petals','blackhole','spiral','wave','star'].includes(a.type))return 'bold italic 1.15em "Segoe Script",Georgia,serif'
  if(['fire','dark','bleed','spikes','lightning'].includes(a.type))return 'italic 1.1em Impact,Arial'
  return 'bold 1.12em Georgia,serif'
}
function auraRarityLabel(a){
  const odds=a.id==='santa_clause'?'Pass exclusive':a.id==='frozen'?'Quest exclusive':'1 in '+format(a.chance)
  return a.event?'Event · '+odds:challengeTier(a.id)||odds
}
function challengeTier(id){
  if(['memory','neferkhaf','crimson_moon','leviathan'].includes(id))return 'Challenge'
  if(['oppression','oblivion','hellborn','monarch','megalodon','gasharpoon','dreammetric'].includes(id))return 'Challenge+'
  return ''
}
function awardLeviathan(){
  const aura=auraIndex.get('leviathan')
  const duplicate=inventoryData.seen.includes(aura.id)||state.inventory.leviathan>0
  if(!inventoryData.seen.includes(aura.id))inventoryData.seen.push(aura.id)
  if(duplicate){
    fishingData.points+=1000
    saveGame()
  }else{
    if(usedSlots()>=inventoryData.limit)inventoryData.limit++
    grantAura(aura,true,true)
  }
  postChat({global:aura.id})
  updateHUD()
  playerProfile.publish()
  const reward=duplicate?'+1,000 FP':'LEVIATHAN unlocked'
  notifyPlayer('Challenge · Leviathan',reward)
  return reward
}
function auraWord(el,a){
  el.textContent=a.name
  el.style.font=auraFont(a)
  el.style.color=a.color
  el.style.textShadow='1px 2px 0 #02040b,-1px -1px 0 #030405,0 0 8px '+a.color
  if(a.name.length>9)el.style.fontSize=a.name.length>17?'.72em':'.86em'
}
function toggleMark(key){
  if(!selected)return
  const list=inventoryData[key],i=list.indexOf(selected.id)
  if(i>=0)list.splice(i,1)
  else list.push(selected.id)
  saveGame()
  renderInventory()
}
// Keep the pressed tile alive through pointerup and the following click.
const panelPresses=new Set()
document.addEventListener('pointerdown',e=>{
  if(e.target.closest?.('#bag,#invModal'))panelPresses.add(e.pointerId)
},true)
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{
  panelPresses.delete(e.pointerId)
},true)
window.addEventListener('blur',()=>panelPresses.clear())
let panelRefresh=0
function refreshRollPanels(){
  if(panelRefresh||(!invModal.classList.contains('open')&&!byId('bag').classList.contains('open')))return
  panelRefresh=setTimeout(function flush(){
    if(panelPresses.size){panelRefresh=setTimeout(flush,80);return}
    panelRefresh=0
    if(invModal.classList.contains('open'))renderInventory()
    if(byId('bag').classList.contains('open'))renderBag()
  },150)
}
function renderInventory(){
  const q=byId('auraQuery').value.toLowerCase(),list=byId('invList')
  const {favorites,locked,limit}=inventoryData
  const regular=usedSlots()
  const owned=AURAS.filter(a=>state.inventory[a.id]&&!!a.event===specialOpen)
  byId('specialTab').textContent='Special ['+(specialOpen?owned.length:AURAS.filter(a=>a.event&&state.inventory[a.id]).length)+']'
  byId('specialTab').classList.toggle('active',specialOpen)
  byId('upgrade').hidden=byId('upgrade').previousElementSibling.hidden=specialOpen
  byId('regular').textContent='Regular ['+regular+' / '+limit+']'
  byId('regular').classList.toggle('active',!specialOpen)
  byId('star').classList.toggle('active',favoritesOnly)
  byId('alpha').classList.toggle('active',sortName)
  byId('sort').classList.toggle('active',reverseOrder)
  const shown=owned.filter(a=>(!favoritesOnly||favorites.includes(a.id))&&(a.name.toLowerCase().includes(q)||String(a.chance).includes(q)))
  shown.sort((a,b)=>sortName?a.name.localeCompare(b.name):b.chance-a.chance)
  if(reverseOrder)shown.reverse()
  const priority=a=>({'Challenge+':2,Challenge:1})[challengeTier(a.id)]||0
  shown.sort((a,b)=>priority(b)-priority(a))
  if(!shown.includes(selected)){
    selected=shown.includes(state.currentAura)?state.currentAura:shown[0]
    confirmRemoval=false
  }
  const scroller=list.parentElement,top=scroller.scrollTop
  const tiles=document.createDocumentFragment()
  for(const a of shown){
    const btn=document.createElement('button')
    btn.className='frame tile'+(a===selected?' selected':'')
    const rank=styles.get(a).rank
    btn.style.setProperty('--c',['#9aa4aa','#7aff9e','#44cbff','#ab86ff','#ff3743','#fffffe'][rank])
    btn.title=a.name+' · '+(auraRarityLabel(a))
    if(a.event){btn.dataset.event='';btn.style.setProperty('--c','#83edff')}
    if(challengeTier(a.id))btn.dataset.challenge=challengeTier(a.id)
    if(locked.includes(a.id))btn.innerHTML=icon('lock')
    const label=document.createElement('span')
    auraWord(label,a)
    const longest=Math.max(...a.name.split(/\s+/).map(w=>w.length))
    const size=Math.min(23,(a.event?128:152)/longest,a.name.length>17?15:23)
    label.style.fontSize=size+'cqw'
    btn.append(label)
    const badge=document.createElement('em')
    badge.textContent=(favorites.includes(a.id)?'★ ':'')+(state.currentAura===a?'E':'')
    btn.append(badge)
    if(state.inventory[a.id]>1){
      const count=document.createElement('small')
      count.textContent='x'+format(state.inventory[a.id])
      btn.append(count)
    }
    btn.onclick=()=>{selected=a;confirmRemoval=false;renderInventory()}
    tiles.append(btn)
  }
  list.replaceChildren(tiles)
  if(scroller.scrollTop!==top)scroller.scrollTop=top
  if(!shown.length)list.innerHTML='<div class="empty">'+(q?'No matching auras.':favoritesOnly?'Star an aura to add it here.':specialOpen?'Event auras appear here. Visit the Christmas tree or Lime.':'No auras yet. Press Roll to get one.')+'</div>'
  const name=byId('auraName'),info=byId('auraInfo'),a=selected
  name.replaceChildren()
  if(a){
    const word=document.createElement('span')
    auraWord(word,a)
    name.append(word)
    const fav=favorites.includes(a.id)
    info.innerHTML='<p>'+(auraRarityLabel(a))+'<br>Owned ×'+format(state.inventory[a.id])+(nativeBoost(a)>1?'<br>Biome boost ×'+nativeBoost(a):'')+'</p>'
    if(a.source)info.firstChild.append(' · '+a.source)
    if(exclusiveBiome.has(a.id))info.firstChild.append(' · '+exclusiveBiome.get(a.id)+' only')
    const mark=document.createElement('button')
    mark.textContent=fav?'★ Unstar':'☆ Favorite'
    mark.onclick=()=>toggleMark('favorites')
    info.append(mark)
  }else info.textContent='Empty.'
  const isLocked=locked.includes(a?.id)
  byId('wear').textContent=a&&a===state.currentAura?'Unequip':'Equip'
  byId('protect').textContent=isLocked?'Unlock':'Lock'
  byId('wear').disabled=byId('protect').disabled=!a
  byId('discard').disabled=!a||isLocked
  byId('discard').textContent=confirmRemoval?'Confirm ×1':'Remove'
  const pending=byId('pending')
  pending.hidden=!inventoryData.pending
  if(!pending.hidden)pending.textContent='Waiting: '+auraIndex.get(inventoryData.pending.id).name+' · Discard'
  byId('upgrade').disabled=limit>=regularAuras.length||wallet.gold<limit*10
  byId('upgrade').textContent=limit>=regularAuras.length?'Max':'Ⓒ '+format(limit*10)+'   +'+Math.min(8,regularAuras.length-limit)
}
function pruneStorage(){
  claimPending()
  for(const k of ['favorites','locked'])inventoryData[k]=inventoryData[k].filter(id=>state.inventory[id])
}
function initStorage(){
  byId('pending').onclick=()=>{
    if(inventoryData.pending&&confirm('Discard the waiting aura?')){
      inventoryData.pending=null;updateRollLabel();saveGame();renderInventory()
    }
  }
  byId('toggleInvBtn').onclick=()=>{
    togglePanel('invModal')
    selected=state.currentAura;specialOpen=!!selected?.event;confirmRemoval=false
    renderInventory()
  }
  for(const tab of ['regular','specialTab'])byId(tab).onclick=()=>{
    specialOpen=tab==='specialTab'
    favoritesOnly=confirmRemoval=false
    byId('auraQuery').value=''
    byId('invList').parentElement.scrollTop=0
    renderInventory()
  }
  byId('star').onclick=()=>{favoritesOnly=!favoritesOnly;renderInventory()}
  byId('alpha').onclick=()=>{sortName=!sortName;renderInventory()}
  byId('sort').onclick=()=>{reverseOrder=!reverseOrder;renderInventory()}
  byId('auraQuery').oninput=renderInventory
  byId('wear').onclick=()=>{
    if(!selected)return
    if(state.currentAura===selected){state.currentAura=null;saveGame();renderInventory()}
    else equipAura(selected)
    updateHUD()
  }
  byId('protect').onclick=()=>{confirmRemoval=false;toggleMark('locked')}
  byId('discard').onclick=()=>{
    if(!selected||!available(selected.id))return
    if(!confirmRemoval){confirmRemoval=true;renderInventory();return}
    confirmRemoval=false
    if(!--state.inventory[selected.id]&&state.currentAura===selected)state.currentAura=null
    pruneStorage();saveGame();renderInventory();updateHUD()
  }
  byId('upgrade').onclick=()=>{
    const cost=inventoryData.limit*10
    if(wallet.gold<cost||inventoryData.limit>=regularAuras.length)return
    wallet.gold-=cost
    inventoryData.limit=Math.min(regularAuras.length,inventoryData.limit+8)
    claimPending()
    saveGame();refreshWorld();renderInventory()
  }
}
const tones=['#83f78a','#62adef','#ffa647','#be6dff','#9563f8','#fb70ed','#6affee']
let bagTab='items',category='',chosen=''
function openBag(tab='items',id=''){
  if(!byId('bag').classList.contains('open'))togglePanel('bag')
  bagTab=tab;category='';chosen=id
  byId('bagQuery').value=''
  byId('quantity').value=1
  renderBag()
}
function useItems(i,count){
  usePotions([[i,count]])
}
function usePotions(batch){
  if(!batch.length||batch.some(([i,n])=>!usablePotions.includes(i)||!Number.isSafeInteger(n)||n<1||n>inventoryData.potions[i]))return false
  if(new Set(batch.map(([id])=>id)).size!==batch.length)return false
  if(batch.some(([id,n])=>id===7&&(n!==1||transcendRemaining())))return false
  for(const [i,n] of batch){
    inventoryData.potions[i]-=n
    potionActivity(i,'use',n)
    if(i===7)inventoryData.casinoTransLeft=Math.max(0,(inventoryData.casinoTransLeft||0)-n)
    activatePotion(i,n)
  }
  saveGame();refreshWorld();updateHUD();renderBag()
  return true
}
function openPotionMix(){
  const list=byId('mixRows'),apply=byId('mixUse'),max=byId('mixMax')
  const rows=[]
  list.replaceChildren()
  function update(){
    const selected=rows.filter(r=>r.check.checked)
    const valid=selected.every(r=>r.qty.checkValidity())
    const count=selected.reduce((sum,r)=>sum+r.qty.valueAsNumber,0)
    byId('mixSummary').textContent=valid?selected.length+' selected · '+format(count)+' total':'Enter whole amounts within your stock.'
    apply.disabled=!valid||!selected.length
    max.disabled=!selected.length
    return selected
  }
  for(const i of [...potionIds,...giftPotionIds].reverse()){
    const owned=inventoryData.potions[i]
    if(!owned)continue
    const row=document.createElement('div')
    row.className='mixRow'
    row.style.setProperty('--ink',bottles[i].color)
    row.innerHTML='<label><input type="checkbox"><span></span></label><input type="number" min="1" value="1" required inputmode="numeric"><button class="frame">Max</button>'
    const [check,qty]=row.querySelectorAll('input')
    const name=bottles[i].name
    row.querySelector('span').textContent=name+' ×'+format(owned)
    qty.max=i===7?1:owned
    if(i===7){
      row.id='mixTranscendent'
      row.querySelector('span').dataset.name=row.querySelector('span').textContent
    }
    qty.setAttribute('aria-label',name+' quantity')
    check.onchange=update
    qty.oninput=()=>{check.checked=true;update()}
    row.querySelector('button').onclick=()=>{check.checked=true;qty.value=qty.max;update()}
    rows.push({i,qty,check})
    list.append(row)
  }
  if(!rows.length)list.textContent='No potions in your inventory.'
  max.onclick=()=>{
    for(const {check,qty} of rows)if(check.checked)qty.value=qty.max
    update()
  }
  apply.onclick=()=>{
    const selected=update()
    if(apply.disabled)return
    const batch=selected.map(r=>[r.i,r.qty.valueAsNumber])
    if(!usePotions(batch)){
      byId('mixSummary').textContent='Stock changed. Reopen Multi Use to refresh.'
      return
    }
    apply.disabled=true
    togglePanel('bag')
    notifyPlayer('Potions Used',format(batch.reduce((sum,[,n])=>sum+n,0))+' total')
  }
  update()
  togglePanel('mix')
  refreshTranscendentControls()
  list.scrollTop=0
}
function refreshTranscendentControls(){
  const left=transcendRemaining(),effect=inventoryData.effects.find(e=>e.id===7)
  const status=effect?'Effect: '+format(effect.left)+' rolls, then '+format(transcendCooldown)+' cooldown rolls':left?'Cooldown: '+format(left)+' rolls':'Ready'
  const label=left?' · '+status:''
  const mix=byId('mixTranscendent')
  if(mix&&byId('mix').classList.contains('open')){
    const name=mix.querySelector('span')
    name.textContent=name.dataset.name+label
    for(const input of mix.querySelectorAll('input,button'))input.disabled=left>0
  }
  if(byId('transcendentWait')&&byId('bag').classList.contains('open')){
    byId('transcendentWait').textContent=status
    byId('use').disabled=byId('quantity').disabled=left>0||!inventoryData.potions[7]
  }
}
function rollSnowflake(){
  const biome=biomes[world.index].name
  const chance=biome==='Aurora'||biome==='Snowy' ? .05 : .01
  if(Math.random()>=chance)return
  inventoryData.snowflakes=(inventoryData.snowflakes||0)+1
  notifyPlayer('Winter Event','❄ Snowflake ×1')
  if(byId('winterWheel')?.classList.contains('open'))updateWinterWheel()
  if(byId('bag').classList.contains('open')&&bagTab==='items')renderBag()
}
function renderBag(){
  const list=byId('bagList'),q=byId('bagQuery').value.toLowerCase()
  byId('gears').classList.toggle('active',bagTab==='gears')
  byId('items').classList.toggle('active',bagTab==='items')
  const entries=[]
  if(bagTab==='gears'){
    for(const [id,g] of Object.entries(recipes))if(g.hand)entries.push({id,name:g.name,color:g.color,type:hands[g.hand]+' Hand',count:gear.owned[id]||0,symbol:'glove',info:(g.tier?'Tier '+g.tier+' · ':'')+gearInfo(g)})
  }else{
    for(const i of usablePotions)entries.push({id:'p'+i,type:runeIds.includes(i)?'Rune':'Potion',name:bottles[i].name,color:bottles[i].color||tones[i],count:inventoryData.potions[i],info:bottles[i].desc+(bottles[i].odds?"<br>Drop odds · 1 in "+format(bottles[i].odds)+" per roll":"<br>Exclusive"),symbol:'potion',i})
    entries.push({id:'snowflake',type:'Material',name:'Snowflake',color:'#94eeff',count:inventoryData.snowflakes||0,info:'5% per roll during Aurora or Snowy, 1% elsewhere. Spend 50 at the Christmas tree in town to spin the roulette.',symbol:'snowflake'},
      {id:'catalyst',type:'Material',name:'Singularity Catalyst',color:'#ffbb58',count:gear.owned.catalyst||0,info:'Used to craft the Singularity Device.',symbol:'crystal'},
      {id:'base',type:'Material',name:'Gear Basing',color:tones[1],count:gear.base,info:'Used for crafting gloves at Jake’s Workshop.',symbol:'crystal'},
      {id:'voids',type:'Currency',name:'Void Coin',color:tones[3],count:wallet.voids,info:'Trade with Jester.',symbol:'coin'},
      {id:'gold',type:'Currency',name:'Gold',color:tones[2],count:wallet.gold,info:'Trade with Mari or upgrade Regular Storage.',symbol:'coin'})
  }
  if(bagTab==='items')entries.unshift(...potionGifts.map((gift,i)=>({
    id:'gift'+i,i,type:'Gift Box',symbol:'gift',name:gift.tier+' Potion Gift Box',color:gift.color,
    count:inventoryData.giftBoxes[i],
    info:(gift.multiple?'Each reward rolls separately.':'One potion per box.')+' Choose how many to open.<br>'+
      gift.rewards.map(([id,n])=>bottles[id].name+' · '+n/100+'%').join('<br>')
  })))
  const visible=entries.filter(e=>e.count>0&&(!category||category===e.type)&&matchesGear(recipes[e.id]||e,q))
  const top=list.scrollTop,sections=document.createDocumentFragment()
  if(!visible.length)list.innerHTML='<p class="empty">'+(q?'No matches found.':category?'No items in this category.':bagTab==='gears'?'Craft gear at Jake’s Workshop.':'No items yet.')+'</p>'
  for(const type of new Set(visible.map(e=>e.type))){
    const heading=document.createElement('h3'),grid=document.createElement('div')
    heading.textContent=type
    grid.className='grid'
    sections.append(heading,grid)
    for(const item of visible.filter(e=>e.type===type)){
      const btn=document.createElement('button')
      btn.className='frame tile'+(chosen===item.id?' selected':'')
      btn.style.setProperty('--c',item.color)
      if(type==='Potion'){
        const odds=bottles[item.i].odds
        const grade=[1000000,100000,10000,3000,600,0].findIndex(n=>odds>=n)
        btn.style.setProperty('--c',grades[grade])
        btn.style.color=item.color
      }
      btn.innerHTML='<span>'+item.name+'</span><small>x'+format(item.count)+'</small>'
      if(type==='Gift Box'){
        btn.firstChild.textContent=potionGifts[item.i].tier
        btn.insertAdjacentHTML('afterbegin',icon('gift'))
        btn.querySelector('svg').style.cssText='color:var(--c);width:45%;height:45%;top:6%'
        btn.querySelector('span').style.marginTop='32%'
      }
      if(item.id==='snowflake'){
        btn.style.color=item.color
        btn.firstChild.innerHTML='❄<br>Snowflake'
      }
      if(item.name.split(' ').some(word=>word.length>10))btn.firstChild.style.fontSize='11.4cqw'
      btn.onclick=()=>{chosen=item.id;byId('quantity').value=1;renderBag()}
      grid.append(btn)
    }
  }
  if(visible.length)list.replaceChildren(sections)
  if(list.scrollTop!==top)list.scrollTop=top
  const item=visible.find(e=>e.id===chosen),label=byId('itemName'),info=byId('itemInfo'),qty=byId('quantity'),use=byId('use')
  label.replaceChildren()
  use.hidden=qty.hidden=item?.id==='snowflake'
  use.textContent='Use'
  info.textContent='Empty.'
  if(!item){use.disabled=qty.disabled=true;qty.value=1;use.onclick=null;return}
  label.style.color=item.color
  label.innerHTML=icon(item.symbol)+'<span>'+item.name+'</span>'
  info.innerHTML='<b>'+item.type+'</b><p>'+item.info+'</p><p>Owned ×'+format(item.count)+'</p>'
  if(item.type==='Gift Box'){
    qty.disabled=use.disabled=false
    qty.max=item.count
    use.textContent='Open'
    use.onclick=()=>{
      if(!qty.value||!qty.reportValidity())return
      const count=qty.valueAsNumber,rewards=openPotionGifts(item.i,count)
      if(!rewards)return
      qty.value=1
      refreshBar();renderBag()
      const result=document.createElement('dialog')
      result.className='giftResult'
      result.style.setProperty('--gift',item.color)
      result.innerHTML=icon('gift')+'<h3>'+item.name+' ×'+count+'</h3><small>Added to Inventory</small>'+
        Array.from(rewards,([id,n])=>'<p style="color:'+bottles[id].color+'">'+bottles[id].name+' ×'+format(n)+'</p>').join('')+
        '<button class="frame">Close</button>'
      document.body.append(result)
      result.onkeydown=e=>e.stopPropagation()
      result.onclose=()=>result.remove()
      result.querySelector('button').onclick=()=>result.close()
      result.showModal()
    }
  }else if(item.id==='snowflake'){
    use.disabled=qty.disabled=true
    use.onclick=null
  }else if(item.type==='Potion'||item.type==='Rune'){
    use.disabled=qty.disabled=!item.count||(item.i===7&&transcendRemaining()>0)
    qty.max=item.i===7?1:item.count
    if(item.i===7){
      info.insertAdjacentHTML('beforeend','<p id="transcendentWait"></p>')
      refreshTranscendentControls()
    }
    use.onclick=()=>{
      if(!qty.value||!qty.checkValidity()){
        info.lastChild.textContent='Enter a whole number from 1 to '+qty.max+'.'
        return
      }
      useItems(item.i,Number(qty.value))
      qty.value=1
    }
  }else{
    const g=recipes[item.id]
    qty.disabled=true
    use.disabled=false
    use.textContent=g?.hand&&item.count?(gear[g.hand]===item.id?'Unequip':'Equip'):g?'Craft':'Trade'
    use.onclick=()=>{
      if(g?.hand&&item.count){useRecipe(item.id);renderBag()}
      else if(g)showRecipe(item.id)
      else togglePanel('market')
    }
  }
}
let revealTimer
function revealAura(a,rolling,skipped=false,deposited=false){
  if(prefs.hideRoll)return
  const box=byId('reveal')
  box.hidden=false
  box.firstChild.textContent=rolling?'Rolling...':deposited?'Sent to Auto Craft':skipped?'Filtered out':'You found'
  const title=box.children[1]
  title.removeAttribute('style')
  auraWord(title,a)
  title.style.fontSize='clamp(22px,3vw,49px)'
  box.lastChild.textContent=auraRarityLabel(a)
  clearTimeout(revealTimer)
  revealTimer=setTimeout(()=>box.hidden=true,920)
}
function boardUpdate(){
  const list=byId('players')
  list.replaceChildren()
  const self={self:true,title:achievements.title,name:byId('nickname').value||'Player',rolls:state.rolls,aura:state.currentAura}
  for(const p of [self,...peers.values()].sort((a,b)=>b.rolls-a.rolls)){
    const row=document.createElement('div')
    row.className='frame'
    row.innerHTML='<b><i>✦</i></b><span></span>'
    row.firstChild.firstChild.style.color=p.aura?.color||'#bc9cff'
    row.firstChild.append(p.name)
    displayTitle(row.firstChild,p.title,p.name,true)
    if(p.self)row.lastChild.id='rollCount'
    row.lastChild.textContent=format(p.rolls||0)
    list.append(row)
  }
}
function refreshBar(){
  boardUpdate()
  const bar=byId('hotbar')
  let index=0
  for(const id of ['left','right',0,1,4,'more']){
    const visible=typeof id==='number'?inventoryData.potions[id]>0:id==='more'||!!gear[id]
    const existing=bar.querySelector('[data-slot="'+id+'"]')
    if(!visible){existing?.remove();continue}
    if(existing&&existing.dataset.gear===(gear[id]||'')){
      if(typeof id==='number')existing.querySelector('small').textContent='x'+inventoryData.potions[id]
      index++
      continue
    }
    existing?.remove()
    const b=document.createElement('button')
    b.dataset.slot=id
    b.dataset.gear=gear[id]||''
    b.className='frame'
    if(id==='more'){
      b.textContent='+';b.title='Inventory'
      b.onclick=()=>openBag()
    }else if(typeof id==='string'){
      const g=recipes[gear[id]]
      b.title=g?.name||hands[id]+' hand'
      b.style.setProperty('--c',g?.color||'#aaa')
      b.innerHTML=g?icon('glove'):'⊘'
      b.onclick=()=>openBag('gears',gear[id])
    }else{
      b.title=goods[id].name
      b.style.setProperty('--c',tones[id])
      b.innerHTML=icon('potion')+'<small>x'+inventoryData.potions[id]+'</small>'
      b.onclick=()=>openBag('items','p'+id)
    }
    bar.insertBefore(b,bar.children[index++]||null)
  }
  byId('ability').hidden=state.currentAura?.id!=='aegis'
}
function initUI(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
  for(const header of document.querySelectorAll('.panel-header')){
    const b=document.createElement('button')
    b.setAttribute('aria-label','Close')
    b.textContent='×';b.onclick=closeModals;header.append(b)
  }
  initStorage()
  byId('gears').onclick=()=>openBag('gears')
  byId('items').onclick=()=>openBag()
  byId('multiUse').onclick=openPotionMix
  byId('mixBack').onclick=()=>{togglePanel('bag');renderBag()}
  byId('bagQuery').oninput=renderBag
  for(const [i,[name,symbol]] of [['Potion','potion'],['Material','crystal'],['Currency','coin'],['Left Hand','glove'],['Right Hand','glove'],['Rune','crystal']].entries()){
    const b=document.createElement('button')
    b.className='frame';b.title=name;b.innerHTML=icon(symbol)
    b.style.setProperty('--c',tones[i])
    b.onclick=()=>{openBag(i<3||name==='Rune'?'items':'gears');category=name;renderBag()}
    byId('categories').append(b)
  }
  document.addEventListener('keydown',e=>{
    if(cutscene||e.repeat||e.target.matches('input,select')||document.querySelector('.open'))return
    if(e.code==='Space'){e.preventDefault();startRoll()}
    if(e.code==='KeyR')byId('toggleInvBtn').click()
    if(e.code==='KeyI')openBag()
    if(e.code==='KeyF')blast()
  })
  setInterval(boardUpdate,700)
}
