const stellaRecipes=[
  {out:10,needs:[['celestial',2],['exotic',1],[0,10]]},
  {out:8,needs:[[9,1],[35,1],[36,1],[0,50]]}
]
let stellaIndex=0
function ingredientCount(id){
  if(typeof id==='number')return inventoryData.potions[id]||0
  return Math.max(0,available(id)-(state.currentAura?.id===id?1:0))
}
function brewPotion(index){
  const recipe=stellaRecipes[index]
  if(!recipe||recipe.needs.some(([id,count])=>ingredientCount(id)<count))return false
  for(const [id,count] of recipe.needs){
    if(typeof id==='number')inventoryData.potions[id]-=count
    else state.inventory[id]-=count
  }
  inventoryData.potions[recipe.out]++
  pruneStorage()
  saveGame()
  updateHUD()
  renderWorkshop()
  renderCauldron()
  byId('brewResult').textContent=bottles[recipe.out].name+' ×1 added to Inventory'
  return true
}
function renderCauldron(){
  const recipe=stellaRecipes[stellaIndex],p=bottles[recipe.out]
  byId('cauldron').style.setProperty('--brew',p.color)
  byId('brewDesc').textContent=p.desc
  byId('cauldron').querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===stellaIndex))
  let ready=true
  const lines=recipe.needs.map(([id,n])=>{
    const aura=typeof id==='string',have=ingredientCount(id)
    let name=aura?auraIndex.get(id).name+' Aura':bottles[id].name
    if(aura&&inventoryData.locked.includes(id))name+=' · Locked'
    else if(aura&&state.currentAura?.id===id)name+=' · Equipped'
    if(have<n)ready=false
    return '<li><span>'+name+'</span><b class="'+(have>=n?'enough':'missing')+'">'+format(have)+' / '+n+'</b></li>'
  }).join('')
  if(byId('brewNeeds').innerHTML!==lines)byId('brewNeeds').innerHTML=lines
  byId('brewBtn').disabled=!ready
}
function openCauldron(){
  if(!byId('cauldron').classList.contains('open'))togglePanel('cauldron')
  byId('brewResult').textContent=''
  renderCauldron()
}
function initCave(){
  document.body.insertAdjacentHTML('beforeend',`
    <section class="panel-modal" id="cauldron">
      <div class="panel-header">Stella’s Cauldron<button aria-label="Close">×</button></div>
      <nav></nav>
      <p id="brewDesc"></p>
      <ul class="frame" id="brewNeeds"></ul>
      <small>Locked auras and your equipped copy are reserved.</small>
      <button class="frame" id="brewBtn">Brew ×1</button>
      <small id="brewResult" role="status"></small>
    </section>`)
  const panel=byId('cauldron')
  panel.querySelector('.panel-header button').onclick=closeModals
  stellaRecipes.forEach(({out},i)=>{
    const b=document.createElement('button')
    b.className='frame'
    b.textContent=bottles[out].name
    b.onclick=()=>{stellaIndex=i;openCauldron()}
    panel.querySelector('nav').append(b)
  })
  byId('brewBtn').onclick=()=>brewPotion(stellaIndex)
  setInterval(()=>{if(panel.classList.contains('open'))renderCauldron()},500)
}
function stellaPosition(){
  return {x:canvas.width*.5,y:canvas.height*.49,k:Math.min(1.35,canvas.width/390,canvas.height/490)}
}
function handleCaveClick(x,y){
  if(Math.hypot(x-canvas.width*.19,y-canvas.height*.58)<19){openChess();return true}
  const p=stellaPosition()
  if(x<p.x-172*p.k||x>p.x+155*p.k||y<p.y-209*p.k||y>p.y+12*p.k)return false
  openCauldron()
  return true
}
function drawCave(){
  const w=canvas.width,h=canvas.height,t=time/1.8
  function stone(fill,...pts){
    ctx.beginPath()
    for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
    ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  function disk(x,y,a,b,color){
    ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  }
  function aura(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    disk(x,y,r,r,g)
  }
  function crystal(x,y,s,c){
    stone(c,x-s*.3,y,x-s*.21,y-s*.72,x+s*.16,y-s,x+s*.3,y-s*.25,x+s*.19,y)
    stone('#edfaff88',x-s*.21,y-s*.72,x+s*.16,y-s,x,y-s*.58)
    stone('#15284b88',x,y-s*.58,x+s*.16,y-s,x+s*.3,y-s*.25,x+s*.19,y)
    linePath('#ccfff9',1,[x,y-s*.58,x+s*.12,y-3])
  }
  ctx.save()
  const g=ctx.createLinearGradient(0,0,0,h)
  ;['#05091b','#203659','#113947','#0d192e','#050818'].forEach((c,i)=>g.addColorStop(i/4,c))
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  aura(w*.5,h*.25,h*.5,'#3ac9d947')
  for(let i=0;i<26;i++){
    const x=i*w/25,s=h*(.12+.14*Math.sin(i*31)**2+.25*Math.abs(i/25-.5))
    stone('#0b1429',x-w*.08,0,x+w*.07,0,x+w*.025,s*.47,x,s)
    stone('#16243c',x-w*.08,0,x,s,x-w*.04,s*.47)
  }
  for(const side of [-1,1]){
    ctx.save()
    if(side<0){ctx.translate(w,0);ctx.scale(-1,1)}
    for(let i=0;i<11;i++){
      const x=w*i*.033,y=h*(.57-.016*i+.02*Math.sin(i*15)),s=h*(.09+.13*Math.cos(i*17+side)**2)
      stone('#0b1429',x-w*.08,y,x-w*.02,y-s*1.7,x+w*.02,y-s,x+w*.05,y)
      if(i%3===0){
        aura(x,y-s*.4,s,i%2?'#a16aff73':'#17efde77')
        crystal(x-s*.32,y,s*.57,'#586be0')
        crystal(x,y,s,i%2?'#9961ec':'#18c6ce')
        crystal(x+s*.23,y,s*.43,'#22c1e1')
      }
    }
    ctx.restore()
  }
  for(let i=0;i<57;i++){
    const x=w*((i*.618)%1),y=h*(.47+.53*((i*.737)%1))
    disk(x,y,w*(.007+.04*(i%4)/4),h*.003,i%3?'#5c85a41a':'#01081d88')
    if(i%7===0)nova(x,y,2,'#90fff8')
  }
  ctx.save()
  ctx.translate(w*.19,h*.58)
  ctx.rotate(-.27)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    ctx.fillStyle=(i+j)%2?'#869ddd38':'#080d2838'
    ctx.fillRect(i*3-6,j*3-6,3,3)
  }
  ctx.restore()
  const p=stellaPosition()
  ctx.translate(p.x,p.y);ctx.scale(p.k,p.k)
  disk(0,3,179,25,'#060719ac')
  const black='#050819'
  drawNPC(ctx,'stella',-74,0,1.53)
  nova(-74,-85,4,'#67fcff')
  // Cauldron and bubbling elixir
  ctx.translate(77,0)
  aura(0,-55,118,'#46ffe781')
  for(const d of [-1,1]){
    disk(d*32,-3,9,5,black)
    disk(d*50,-43,12,11,'#cc9a56')
    disk(d*50,-43,7,6,black)
  }
  disk(0,-35,49,35,'#0c1027')
  disk(-7,-36,38,31,'#222950')
  disk(0,-60,54,15,'#cc9a56')
  disk(0,-60,49,12,black)
  disk(0,-59,46,9,'#48efde')
  disk(0,-59,33,6,'#acfff7')
  nova(0,-28,11,'#d6a049')
  nova(0,-28,6,'#63ffeb')
  for(let i=0;i<14;i++){
    const u=(i*.618+t*.44)%1
    ctx.globalAlpha=1-u
    const x=Math.sin(i*2.7+t)*35,y=-59-u*80
    disk(x,y,4,4,'#7affef')
    disk(x-1,y-1,2,2,'#ffffff')
  }
  ctx.globalAlpha=1
  ctx.textAlign='center'
  ctx.font='bold 14px Goldman';ctx.lineWidth=4;ctx.strokeStyle=black;ctx.fillStyle='#ddfffb'
  for(const [text,x,y] of [['Stella',-151,-199],['Brew Potions',0,-112]]){
    ctx.strokeText(text,x,y);ctx.fillText(text,x,y)
  }
  ctx.restore()
}
