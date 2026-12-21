let area='town'
function crossBoundary(dx){
  const left=dx<0&&player.x<=40,right=dx>0&&player.x>=canvas.width-40
  if(ocean.active)return
  if(!left&&!right||left&&area==='cove'||right&&area==='cave')return
  area=area==='town'?(left?'cove':'cave'):'town'
  player.x=canvas.width*(area==='town'?(left?.78:.22):left?.79:.21)
  player.y=canvas.height*.72
  clampPlayer()
  const button=byId('destination')
  byId('beachShopBtn').hidden=area!=='cove'
  button.hidden=area==='town'
  button.textContent=area==='cove'?'Fish · Finn':'Stella · Cauldron'
  notifyPlayer(area==='town'?'Town':area==='cove'?'Finn’s Cove':'Stella’s Cave',area==='town'?'Welcome back':'Tap the NPC or press E')
}
function drawDirections(){
  ctx.save()
  ctx.font='bold 12px Goldman'
  ctx.textAlign='center'
  for(const d of [-1,1]){
    if(d===-1&&area==='cove'||d===1&&area==='cave')continue
    const x=d<0?43:canvas.width-43,y=canvas.height*.355
    ctx.fillStyle='#020819d9';ctx.fillRect(x-40,y-15,80,25)
    ctx.fillStyle=d<0?'#84f6ff':'#e0b5ff'
    ctx.fillText(area==='town'?(d<0?'‹ Beach':'Cave ›'):(d<0?'‹ Town':'Town ›'),x,y+2)
  }
  ctx.restore()
}
const anglerPaths=[
 ['Control','#79e4ff','Zone +10%','Loss −20%','Zone +5%','Fish speed −5%','Loss −10%','Zone +10%','Save one escape'],
 ['Speed','#8df6bd','Reel +15%','Wait −10%','Start +5%','Wait −10%','Reel +10%','Start +5%','Half wait'],
 ['Luck','#d8a2ff','Rare +10%','Mutation +5 pp','Rare +20%','Mutation +3 pp','Rare +15%','Mutation +4 pp','Best of two'],
 ['Trade','#ffdc80','Price +10%','Price +5%','Mutants +15%','Price +10%','Mutants +20%','Price +15%','Sales ×1.25'],
 ['Experience','#ff9e84','XP +15%','XP +10%','Mutant XP +25%','XP +10%','Mutant XP +25%','XP +15%','XP ×1.5'],
 ['Harvest','#f79ac7','Double 10%','Double +3 pp','Bonus FP 5%','Double +4 pp','Bonus FP ×2','Double +5 pp','Triple 5%']
]
function skillRank(i){
  let n=0
  while(n<7&&fishingData.skills.includes(i+'-'+(n+1)))n++
  return n
}
function fishingBonus(){
  const [a,b,c,d,e,f]=anglerPaths.map((_,i)=>skillRank(i))
  const value=(rank,...steps)=>steps.slice(0,rank).reduce((sum,n)=>sum+n,0)/100
  return {
    zone:1+value(a,10,0,5,0,0,10),loss:1-value(a,0,20,0,0,10),fishSpeed:a>=4?.95:1,rescue:a===7,
    speed:1+value(b,15,0,0,0,10),wait:(1-value(b,0,10,0,10))*(b===7?.5:1),start:value(b,0,0,5,0,0,5),
    rare:1+value(c,10,0,20,0,15),mutation:value(c,0,5,0,3,0,4),reroll:c===7,
    price:(1+value(d,10,5,0,10,0,15))*(d===7?1.25:1),mutantPrice:1+value(d,0,0,15,0,20),
    xp:(1+value(e,15,10,0,10,0,15))*(e===7?1.5:1),mutantXp:1+value(e,0,0,25,0,25),
    double:value(f,10,3,0,4,0,5),triple:f===7?.05:0,coin:f>=3?.05:0,coinAmount:f>=5?100:50
  }
}
function skillPoints(){
  return Math.max(0,Math.min(42,fishingData.level-1+(fishingData.caught?1:0))-fishingData.skills.length)
}
function openFishingSkills(){
  if(!byId('angler').classList.contains('open'))togglePanel('angler')
  byId('anglerPoints').textContent='Level '+fishingData.level+'   ·   '+skillPoints()+' points   ·   '+fishingData.skills.length+'/42'
  const tree=byId('anglerTree')
  tree.replaceChildren()
  anglerPaths.forEach(([name,color,...labels],i)=>{
    const col=document.createElement('section'),rank=skillRank(i)
    col.style.setProperty('--tone',color)
    const head=document.createElement('h3')
    head.textContent=name+' '+rank+'/7'
    col.append(head)
    labels.forEach((text,j)=>{
      const b=document.createElement('button')
      b.className='frame'+(rank>j?' learned':'')
      b.disabled=rank!==j||!skillPoints()
      b.textContent=(rank>j?'✓ ':j+1+' · ')+text
      b.onclick=()=>{
        if(skillRank(i)!==j||!skillPoints())return
        fishingData.skills.push(i+'-'+(j+1))
        saveGame()
        openFishingSkills()
      }
      col.append(b)
    })
    tree.append(col)
  })
}
function initTravel(){
  byId('destination').insertAdjacentHTML('afterend','<button class="frame" id="beachShopBtn" hidden>Beach Shop</button>')
  byId('beachShopBtn').onclick=openBeachShop
  document.body.insertAdjacentHTML('beforeend','<section class="panel-modal" id="beachShop"><div class="panel-header">Beach Shop<button aria-label="Close">×</button></div><strong id="beachBalance"></strong><small id="beachTimer"></small><div id="beachGoods"></div><small>Sell your catch at Finn’s pier for Fish Points. Potions go to Inventory.</small></section>')
  byId('beachShop').querySelector('button').onclick=closeModals
  setInterval(()=>{if(byId('beachShop').classList.contains('open'))updateBeachShop()},1000)
  byId('destination').onclick=()=>area==='cove'?openFishing():openCauldron()
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyE'&&!e.repeat&&!cutscene&&area!=='town'&&!document.querySelector('.panel-modal.open')&&!e.target.matches('input,select,textarea'))byId('destination').click()
  })
  document.body.insertAdjacentHTML('beforeend','<section class="panel-modal" id="angler"><div class="panel-header">Fishing Skills<button aria-label="Close">×</button></div><strong id="anglerPoints"></strong><small>First catch and each level grant 1 point. Unlock each branch from top to bottom. pp = percentage points.</small><div id="anglerTree"></div><button class="frame" id="anglerBack">Back to Finn</button></section>')
  byId('angler').querySelector('button').onclick=closeModals
  byId('anglerBack').onclick=openFishing
}
