const byId = id => document.getElementById(id)
const auraIndex = new Map(AURAS.map(a=>[a.id,a]))
const autoCraft={id:'',deposits:{},pins:[]}
let craftGroup=''
function restoreAutoCraft(saved){
  if(!saved)return
  autoCraft.pins=Object.keys(recipes).filter(id=>!recipes[id].exclusive&&Array.isArray(saved.pins)&&saved.pins.includes(id))
  for(const [id,g] of Object.entries(recipes)){
    if(saved.id===id)autoCraft.id=id
    for(const [key,n] of Object.entries(g.needs)){
      const count=saved.deposits?.[id]?.[key]
      if(auraIndex.has(key)&&Number.isSafeInteger(count)&&count>0)
        (autoCraft.deposits[id]??={})[key]=Math.min(n,count)
    }
  }
}
function selectAutoCraft(id){
  autoCraft.id=id
  if(id&&inventoryData.pending&&depositRoll(inventoryData.pending.id)){
    inventoryData.pending=null
    updateRollLabel()
  }
  finishAutoCraft()
  saveGame()
  renderWorkshop()
}
function depositRoll(key){
  const {id,deposits}=autoCraft
  if(!id||!recipes[id].needs[key])return false
  const bank=deposits[id]??={}
  if((bank[key]||0)>=recipes[id].needs[key])return false
  bank[key]=(bank[key]||0)+1
  return true
}
function insertStored(id){
  const bank=autoCraft.deposits[id]??={}
  for(const [key,n] of Object.entries(recipes[id].needs)){
    if(!auraIndex.has(key))continue
    const count=Math.min(available(key),n-(bank[key]||0))
    if(!count)continue
    bank[key]=(bank[key]||0)+count
    state.inventory[key]-=count
    if(!state.inventory[key]&&state.currentAura?.id===key)state.currentAura=null
  }
  pruneStorage()
  finishAutoCraft()
  saveGame();updateHUD();renderWorkshop()
}
function finishAutoCraft(){
  const id=autoCraft.id
  if(!id)return
  // Only spend deposited auras and unequipped components automatically.
  for(const [key,n] of Object.entries(recipes[id].needs)){
    if(auraIndex.has(key)){
      if((autoCraft.deposits[id]?.[key]||0)<n)return
    }else{
      const part=key.slice(1)
      const worn=key.startsWith('@')&&gear[recipes[part].hand]===part
      if(available(key)-Number(worn)<n)return
    }
  }
  if(craft(id))notifyPlayer('Auto Craft complete',recipes[id].name+' ×1')
}
let lastProfile
function saveGame(){
  try{
    // An older tab must not erase a reward just credited by another tab.
    if(!inventoryData.freeOblivion){
      const current=gameStorage.getItem('orbit.v1')
      const other=current&&current!==lastProfile&&JSON.parse(current).inventoryData
      if(other?.freeOblivion){
        byId('saveInfo').textContent='Another tab redeemed a code. Reload this tab to resume saving.'
        return false
      }
    }
    const profile=JSON.stringify({goldReset1:true,achievements,gear,wallet,wardrobe,inventoryData,autoCraft,fishing:fishingData,rolls:state.rolls,inventory:state.inventory,aura:state.currentAura?.id})
    gameStorage.setItem('orbit.v1',profile)
    lastProfile=profile
    return true
  }catch{byId('saveInfo').textContent='Saving is disabled by this browser.'}
}
function restoreGame(){
  try{
    lastProfile=gameStorage.getItem('orbit.v1')
    const data=JSON.parse(lastProfile)
    if(!data){
      // Some existing players have a profile but have never rolled.
      if(gameStorage.getItem('orbit.profile.v1')){
        inventoryData.potions[11]+=3
        restoreAwards()
      }
      if(saveGame()&&inventoryData.potions[11])notifyPlayer('Gold reset','Warp Potion ×3 added to Inventory')
      return
    }
    if(!data.goldReset1){
      // Commit the balance, reward and marker in the same localStorage write.
      data.wallet??={}
      data.wallet.gold=0
      data.inventoryData??={}
      data.inventoryData.potions??=[]
      const previous=data.inventoryData.potions[11]
      data.inventoryData.potions[11]=(Number.isSafeInteger(previous)?previous:0)+3
      data.goldReset1=true
      const migrated=JSON.stringify(data)
      gameStorage.setItem('orbit.v1',migrated)
      lastProfile=migrated
      notifyPlayer('Gold reset','Warp Potion ×3 added to Inventory')
    }
    const count=n=>Number.isSafeInteger(n)&&n>0?n:0
    const sea=data.fishing?.sea
    if(sea && sea.rodVersion==null){
      const owned=count(sea.rod)>0
      sea.rod=0
      sea.rodVersion=2
      if(owned){
        data.inventoryData??={}
        const bag=data.inventoryData.potions??=[]
        const pool=[10,4,8] // Heavenly, Oblivion, Godlike
        for(let i=0;i<10;i++){
          const id=pool[Math.floor(Math.random()*pool.length)]
          bag[id]=count(bag[id])+1
        }
      }
      // Commit the refund and rod reset together before restoring the profile.
      const migrated=JSON.stringify(data)
      gameStorage.setItem('orbit.v1',migrated)
      lastProfile=migrated
      if(owned)notifyPlayer('Deepwater Rods','10 compensation potions added to Inventory.')
    }
    restoreWallet(data.wallet)
    restoreWardrobe(data.wardrobe)
    restoreAwards(data.achievements)
    if(data.fishing)restoreFishing(data.fishing)
    state.rolls=count(data.rolls)
    for(const a of AURAS) state.inventory[a.id]=count(data.inventory?.[a.id])
    restoreInventory(data.inventoryData)
    restoreAutoCraft(data.autoCraft)
    if(state.inventory[data.aura]) state.currentAura=auraIndex.get(data.aura)
    gear.base=count(data.gear?.base)
    gear.points=count(data.gear?.points)
    gear.gem=Math.max(-30,Math.min(30,Number(data.gear?.gem)||0))
    for(const [id,g] of Object.entries(recipes)){
      const saved=data.gear?.owned?.[id]
      gear.owned[id]=saved===true?1:count(saved)
      if(!gear.owned[id]||!g.hand)continue
      if(data.gear[g.hand]===id) gear[g.hand]=id
    }
    // Persist both sides of the exchange in the same profile snapshot.
    if(state.inventory.leviathan>1){
      const credit=(state.inventory.leviathan-1)*1000
      state.inventory.leviathan=1
      fishingData.points+=credit
      if(saveGame())notifyPlayer('Leviathan exchange','+'+fp(credit))
    }
  }catch{byId('saveInfo').textContent='Could not load progress.'}
}
function available(id){
  if(id==='base')return gear.base
  if(id.startsWith('@'))return gear.owned[id.slice(1)]||0
  return inventoryData.locked.includes(id)?0:state.inventory[id]||0
}
function ingredientName(id){
  if(id==='base')return recipes.base.name
  return id.startsWith('@')?recipes[id.slice(1)].name:auraIndex.get(id).name
}
function canCraft(recipe,qty=1){
  if(recipe.exclusive)return false
  const bank=autoCraft.deposits[recipe.id]
  return Number.isSafeInteger(qty)&&qty>0&&Object.entries(recipe.needs).every(([key,n])=>available(key)+(bank?.[key]||0)>=n*qty)
}
function useRecipe(id){
  const g=recipes[id]
  if(!g.hand||!gear.owned[id])return craft(id)
  gear[g.hand]=gear[g.hand]===id?'':id
  finishAutoCraft()
  saveGame();updateHUD();renderWorkshop()
}
function craft(id,qty=1){
  const g=recipes[id]
  if(!canCraft(g,qty))return false
  for(const [key,n] of Object.entries(g.needs)){
    if(key==='base')gear.base-=n*qty
    else if(key.startsWith('@')){
      const part=key.slice(1),hand=recipes[part].hand
      gear.owned[part]-=n*qty
      if(!gear.owned[part]&&hand&&gear[hand]===part)gear[hand]=''
    }else{
      const bank=autoCraft.deposits[id]
      const used=Math.min(n*qty,bank?.[key]||0)
      if(used)bank[key]-=used
      if(n*qty>used)state.inventory[key]-=n*qty-used
    }
  }
  delete autoCraft.deposits[id]
  if(autoCraft.id===id)autoCraft.id=''
  if(state.currentAura&&!state.inventory[state.currentAura.id])state.currentAura=null
  if(id==='base')gear.base+=qty
  else gear.owned[id]=(gear.owned[id]||0)+qty
  pruneStorage()
  finishAutoCraft()
  saveGame();refreshWorld();updateHUD();renderWorkshop()
  return true
}
function initCraftTabs(){
  for(const [key,label] of Object.entries({'':'All',pinned:'★ Pinned',right:'Right hand',left:'Left hand',material:'Materials'})){
    const tab=document.createElement('button')
    tab.textContent=label;tab.dataset.group=key
    tab.onclick=()=>{
      craftGroup=key
      byId('gearSearch').value=''
      byId('gearFilter').value=''
      renderWorkshop()
      byId('recipes').scrollTop=0
    }
    byId('craftTabs').append(tab)
  }
}
function togglePin(id){
  const before=autoCraft.pins
  autoCraft.pins=before.includes(id)?before.filter(k=>k!==id):[...before,id]
  if(!saveGame()){autoCraft.pins=before;notifyPlayer('Workshop','Could not save pins.')}
  renderWorkshop()
}
function showRecipe(id){
  craftGroup=''
  byId('gearSearch').value=recipes[id].name
  byId('gearFilter').value=''
  if(!byId('shop').classList.contains('open'))togglePanel('shop')
  else renderWorkshop()
  byId('recipes').scrollTop=0
}
function renderWorkshop(){
  if(!byId('shop').classList.contains('open'))return
  const tabs=byId('craftTabs')
  if(!tabs.childElementCount)initCraftTabs()
  for(const tab of tabs.children){
    tab.setAttribute('aria-pressed',String(tab.dataset.group===craftGroup))
    if(tab.dataset.group==='pinned')tab.textContent='★ Pinned · '+autoCraft.pins.length
  }
  const target=recipes[autoCraft.id]
  byId('autoTarget').hidden=byId('stopAuto').hidden=!target
  byId('autoTarget').textContent=target?.name||''
  byId('autoHint').textContent=target
    ? 'New rolls go here before filters. Insert adds unlocked stored auras. Finishes once with unequipped parts. Stopping keeps deposits.'
    : 'Choose Auto Craft to send matching rolls directly to one recipe without using storage slots.'
  byId('slots').textContent=Object.keys(hands).map(h=>hands[h]+' · '+(recipes[gear[h]]?.name||'—')).join('   /   ')+'   /   Points '+format(gear.points)
  const list=byId('recipes'),query=byId('gearSearch').value.trim(),filter=byId('gearFilter').value
  let shown=0
  for(const [id,g] of Object.entries(recipes)){
    if(g.exclusive)continue
    let row=byId('item-'+id)
    const owned=id==='base'?gear.base:gear.owned[id]||0
    const pinned=autoCraft.pins.includes(id)
    const groupMatch=!craftGroup||(craftGroup==='pinned'?pinned:craftGroup===(g.hand||'material'))
    const statusMatch=!filter||(filter==='ready'?canCraft(g):filter==='owned'?owned>0:autoCraft.id===id||Object.values(autoCraft.deposits[id]||{}).some(Boolean))
    const visible=groupMatch&&statusMatch&&(matchesGear(g,query)||Object.keys(g.needs).some(k=>ingredientName(k).toLowerCase().includes(query.toLowerCase())))
    if(!row){
      row=document.createElement('div')
      row.className='inv-row'
      row.id='item-'+id
      row.innerHTML='<div><b></b><small></small><div></div></div><div class="craftActions"><button class="btn-mini">Equip</button><button class="btn-mini">Craft</button><button class="btn-mini"></button><button class="btn-mini"></button><button class="btn-mini">Insert</button><button class="btn-mini pinRecipe"></button></div>'
      const [wear,make,batch,auto,insert]=row.lastChild.children
      row.querySelector('.pinRecipe').onclick=()=>togglePin(id)
      auto.onclick=()=>selectAutoCraft(autoCraft.id===id?'':id)
      insert.onclick=()=>insertStored(id)
      wear.onclick=()=>useRecipe(id)
      make.onclick=()=>craft(id)
      batch.onclick=()=>craft(id,Number(batch.dataset.count))
      list.append(row)
    }
    row.hidden=!visible
    if(!visible)continue
    shown++
    const pin=row.querySelector('.pinRecipe')
    pin.textContent=pinned?'★ Pinned':'☆ Pin'
    pin.setAttribute('aria-pressed',String(pinned))
    pin.setAttribute('aria-label',(pinned?'Unpin ':'Pin ')+g.name)
    row.style.order=pinned?'-1':'0'
    const [title,stats,materials]=row.firstChild.children
    title.textContent=(g.tier?'T'+g.tier+'  ':'')+g.name+(g.hand?' · '+hands[g.hand]:'')+(owned?' ×'+format(owned):'')
    title.style.color=g.color
    stats.textContent=gearInfo(g)
    const chips=[];let complete=0
    let max=Infinity,canInsert=false
    const active=autoCraft.id===id
    row.classList.toggle('tracking',active)
    for(const [key,n] of Object.entries(g.needs)){
      const part=key.startsWith('@')?key.slice(1):key==='base'?'base':''
      const chip=document.createElement(part?'button':'span')
      const locked=inventoryData.locked.includes(key)
      const banked=autoCraft.deposits[id]?.[key]||0
      const total=banked+available(key)
      if(!part&&banked<n&&available(key))canInsert=true
      const tracking=!part&&(active||banked)
      chip.textContent=ingredientName(key)+' '+format(tracking?banked:total)+'/'+format(n)
        +(tracking?' deposited':'')+(locked?' · Locked':tracking&&available(key)?' · '+format(available(key))+' stored':'')
      if(part&&gear[recipes[part].hand]===part)chip.textContent+=' · Equipped'
      if(part){
        chip.title='Show recipe'
        chip.onclick=()=>showRecipe(part)
      }
      chip.style.color=(tracking?banked:total)>=n?'#6ee7b7':total>=n?'#ffdc81':'#fca5a5'
      max=Math.min(max,Math.floor(total/n))
      if((tracking?banked:total)>=n)complete++
      chips.push(chip)
    }
    const [wear,make,batch,auto,insert]=row.lastChild.children
    const key=chips.map(c=>c.textContent+c.style.color).join('|')
    if(materials.dataset.key!==key){
      materials.dataset.key=key
      materials.replaceChildren(...chips)
    }
    stats.textContent+=' · '+complete+'/'+chips.length+' ready'
    row.style.setProperty('--progress',100*complete/chips.length+'%')
    auto.textContent=active?'Stop':'Auto Craft'
    insert.hidden=!active
    insert.disabled=!canInsert
    const equipped=g.hand&&gear[g.hand]===id
    wear.hidden=!g.hand||!owned
    wear.textContent=equipped?'Unequip':'Equip'
    wear.classList.toggle('eq',!!equipped)
    make.disabled=!max
    const count=Math.min(max,id==='base'?10:15)
    batch.hidden=count<2||!['base','solar','lunar'].includes(id)
    batch.dataset.count=count
    batch.textContent='Craft ×'+count
  }
  byId('noRecipes').textContent=craftGroup==='pinned'&&!autoCraft.pins.length?'Pin a recipe with ☆ to keep it here.':'No matching recipes.'
  byId('noRecipes').hidden=shown>0
}

function togglePanel(id){
  Object.keys(keys).forEach(k=>keys[k]=false)
  const panel=byId(id), open=panel.classList.contains('open')
  closeModals()
  if(!open) panel.classList.add('open')
  renderWorkshop()
}
function drawGlove(x,y,id){
  const g=recipes[id]
  if(!g?.color) return
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle='#111827'
  ctx.fillRect(-7,-8,14,16)
  ctx.shadowBlur=9
  ctx.shadowColor=ctx.fillStyle=g.color
  ctx.fillRect(-8,-8,16,3)
  ctx.fillRect(-6,6,12,2)
  draw3DCrystal(0,0,3,g.color,'white',0)
  if(g.tier>=3){
    ctx.shadowBlur=0
    ctx.scale(g.hand==='right'?-1:1,1)
    ctx.fillStyle=g.color+'99';ctx.fillRect(6,-6,3,12)
    for(let i=0;i<Math.floor(g.tier/3);i++)draw3DCrystal(10+i*2,-i*4+Math.sin(time*2+i),2.6,g.color,'#fff',.45)
    if(g.tier>=8){
      ctx.translate(11,-9);ctx.rotate(time)
      orbit(7,0,4.7,g.color,1.3)
      if(id==='singularity'){
        bloom(0,0,18,g.color,.8)
        ctx.fillStyle='#050306';ctx.beginPath();ctx.arc(0,0,5,0,tau);ctx.fill()
        orbit(5.5,0,tau,'#ffe8a4',1)
        ctx.beginPath();ctx.ellipse(0,0,11,2,0,0,tau);ctx.stroke()
      }
    }
  }
  ctx.restore()
}

