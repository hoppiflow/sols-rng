const prefs={megaSound:true,captainSound:true,krakenSound:true,leviathanSound:true,autoEquip:true,equipLimit:1,skipLow:true,sceneLimit:1000,buffs:true,warnFull:true,playNew:true,skipAll:false,filter:{}}
Object.assign(prefs,{hideRoll:false,mariSound:true,jesterSound:true,glitchedSound:true,dreamspaceSound:true,kyberspaceSound:true})
function shouldPlayScene(a,fresh){
  if(prefs.skipAll||prefs.filter[a.id]==='Skip')return false
  if(fresh&&prefs.playNew)return true
  return a.chance>=1000&&(!prefs.skipLow||a.chance>=prefs.sceneLimit)
}
function savePreferences(){
  try{gameStorage.setItem('orbit.settings',JSON.stringify(prefs))}catch{}
}
function initSettings(){
  try{
    const old=gameStorage.getItem('orbit.cutscene.minimum')
    if(old==='0'){prefs.sceneLimit=Number.MAX_SAFE_INTEGER;prefs.playNew=false}
    else if(Number(old)>0){prefs.sceneLimit=Number(old);prefs.playNew=false}
    const saved=JSON.parse(gameStorage.getItem('orbit.settings'))
    for(const key of Object.keys(prefs)){
      if(saved?.[key]!=null&&typeof saved[key]===typeof prefs[key])prefs[key]=saved[key]
    }
  }catch{}
  for(const key of Object.keys(prefs)){
    if(key==='filter')continue
    const input=byId(key)
    const flag=input.type==='checkbox'
    function sync(){
      if(flag)input.checked=prefs[key]
      else input.value=format(prefs[key])
      byId('equipLimit').disabled=!prefs.autoEquip
      byId('sceneLimit').disabled=prefs.skipAll||!prefs.skipLow
      byId('skipLow').disabled=byId('playNew').disabled=prefs.skipAll
    }
    sync()
    if(!flag){
      input.onfocus=()=>{input.value=String(prefs[key]);input.select()}
      input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
    }
    input.onchange=input.onblur=()=>{
      if(key==='buffs')tickPotions()
      if(flag)prefs[key]=input.checked
      else{
        const raw=input.value.replace(/[, ]/g,'')
        if(/^\d+$/.test(raw))prefs[key]=Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Number(raw)))
      }
      sync()
      savePreferences()
      if(key==='hideRoll'&&prefs.hideRoll)byId('reveal').hidden=true
      if(key==='buffs'){refreshWorld();updateRollStats();saveGame()}
    }
  }
}
function openFilters(){
  togglePanel('filters')
  renderFilters()
}
function renderFilters(){
  const q=byId('filterSearch').value.toLowerCase().trim(),list=byId('filterList')
  list.replaceChildren()
  for(const a of AURAS){
    if(!a.name.toLowerCase().includes(q)&&!String(a.chance).includes(q))continue
    const row=document.createElement('label'),name=document.createElement('span'),choice=document.createElement('select')
    row.className='inv-row'
    name.style.color=a.color
    name.textContent=a.name+' · '+auraRarityLabel(a)
    for(const action of ['Default','Keep','Equip','Skip'])choice.add(new Option(action,action))
    choice.value=prefs.filter[a.id]||'Default'
    choice.onchange=()=>{prefs.filter[a.id]=choice.value;savePreferences()}
    row.append(name,choice)
    list.append(row)
  }
  if(!list.children.length)list.textContent='No matching auras.'
}
const regularAuras=AURAS.filter(a=>!a.event)
function usedSlots(){return regularAuras.filter(a=>state.inventory[a.id]>0).length}
function updateRollLabel(){
  rollBtn.classList.toggle('full',!!inventoryData.pending)
  if(!state.isCoolingDown)rollLabel.textContent=inventoryData.pending?'Storage full':'Roll'
}
function showPending(){
  updateRollLabel()
  state.autoRoll=false
  autoBtn.textContent='Auto roll : OFF'
  autoBtn.classList.remove('active')
  if(prefs.warnFull)notifyPlayer('Storage full','Open Aura Storage to make room for '+auraIndex.get(inventoryData.pending.id).name+'.')
}
function claimPending(){
  const p=inventoryData.pending
  if(!p||(!auraIndex.get(p.id).event&&usedSlots()>=inventoryData.limit))return
  inventoryData.pending=null
  updateRollLabel()
  state.inventory[p.id]=(state.inventory[p.id]||0)+1
  if(p.wear){state.currentAura=auraIndex.get(p.id)}
  refreshBar()
  notifyPlayer('Aura stored',auraIndex.get(p.id).name)
}
