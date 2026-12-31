const festivalStages=[
  {rolls:5000,ruby:10,sapphire:10,emerald:10},
  {rolls:50000,solar:20,flushed:3,exotic:1},
  {rolls:250000,bounded:3,star_rider:100,starlight:100},
  {glacier:20000,permafrost:700}
]
const festivalRewards=['Winter Blessing · +0.5 Luck','Winter Blessing+ · +1 Luck total','1,000 Snowflakes','Frozen · Exclusive aura']
function festivalPosition(){
  const {x,y,s}=holidayPosition(canvas.width,canvas.height)
  return {x:x+Math.max(94,117*s),y:y+86,scale:canvas.width<670?1.18:1.45}
}
function drawFestivalGuide(){
  const {x,y,scale}=festivalPosition(),g=ctx
  g.save();g.translate(x,y);g.scale(scale,scale)
  function rect(x,y,w,h,color,r=0){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  rect(-22,-5,44,8,'#00112388',5)
  for(const d of [-1,1]){
    const x=d*7-6
    rect(x,-23,12,22,'#ffd174')
    rect(x,-16,12,16,'#281e32')
    rect(x,-14,12,2,'#bc7992')
    rect(d*19-6,-50,12,29,'#382539',3)
    rect(d*19-6,-50,12,14,'#ffe6ed',2)
    rect(d*19-6,-37,12,3,'#ecacc3')
  }
  rect(-16,-67,32,31,'#2b1d21',7)
  rect(-13,-50,26,30,'#ffeef4',2)
  rect(-14,-32,28,12,'#231727',2)
  for(const d of [-1,1]){
    rect(9*d-3,-35,6,6,'#231727',2)
    rect(6*d-1,-29,2,2,'#ffb1c8')
  }
  rect(-12,-69,24,21,'#ffd576',6)
  for(const d of [-1,1]){
    rect(6*d-1.5,-60,3,5,'#301b22',2)
    rect(d*13-2,-66,4,24,'#312025',2)
  }
  rect(-2,-54,4,2,'#b5354a',2)
  g.save();g.rotate(-.43);rect(14,-66,22,8,'#352126',4);g.restore()
  g.fillStyle='#cc183a';g.beginPath();g.moveTo(-14,-67);g.quadraticCurveTo(-3,-102,21,-72);g.lineTo(12,-74);g.lineTo(13,-67);g.fill()
  rect(-16,-71,32,7,'#fffafa',4);rect(16,-76,10,10,'white',5)
  rect(-34,-105,68,17,'#08132ae6',2)
  g.textAlign='center';g.fillStyle='#ffdf86';g.font='bold 12px Goldman'
  g.fillText('Lime'+(!inventoryData.festival||festivalReady()?'  !':''),0,-92)
  g.restore()
}
document.body.insertAdjacentHTML('beforeend',`<style>
#festival{width:min(420px,93vw);max-height:88vh;overflow:auto;background:linear-gradient(145deg,#122a41,#060f20);color:#eafaff;border:1px solid #a6eaff;font:14px Goldman;padding:16px;box-shadow:0 0 0 100vmax #01071588}
#festival article>div{display:flex;justify-content:space-between;margin:12px 0 5px}
#festival progress{width:100%;height:7px;accent-color:#64ffce}
#festival p{color:#ffe09b}#festival small{color:#9ed6ec}
#festival footer button{width:100%;margin-top:14px;height:36px;color:#dcfffa;background:#144350}
#festival footer button:disabled{opacity:.55}
</style><section class="panel-modal" id="festival"><div class="panel-header">Lime · Winter Festival<button aria-label="Close">×</button></div><article></article><footer><button class="frame"></button></footer><output></output></section>`)
const festivalPanel=byId('festival'),festivalBtn=festivalPanel.querySelector('footer button')
festivalPanel.querySelector('.panel-header button').onclick=closeModals
function festivalReady(){
  const q=inventoryData.festival,tasks=festivalStages[q?.stage]
  return !!tasks&&Object.entries(tasks).every(([k,n])=>q.counts[k]>=n)
}
function festivalRoll(id){
  const q=inventoryData.festival,tasks=festivalStages[q?.stage]
  if(!tasks)return
  let changed=false
  for(const k of ['rolls',id])if(tasks[k]&&(q.counts[k]||0)<tasks[k]){
    q.counts[k]=(q.counts[k]||0)+1
    changed=true
  }
  if(changed&&festivalPanel.classList.contains('open'))festivalRender()
}
function festivalRender(){
  const q=inventoryData.festival,i=q?.stage||0,article=festivalPanel.querySelector('article')
  festivalPanel.querySelector('output').textContent=''
  festivalBtn.hidden=i===4
  if(i===4){article.innerHTML='<h3>Festival complete!</h3><p>Frozen unlocked · Winter Blessing+ active (+1 Luck)</p>';return}
  article.innerHTML='<h3>Festival Preparation '+['I','II','III','IV'][i]+' · '+(i+1)+'/4</h3><small>Roll these auras. Skipped and crafted rolls count too.</small>'+Object.entries(festivalStages[i]).map(([k,n])=>{
    const a=auraIndex.get(k),v=q?.counts[k]||0
    return '<div><span style="color:'+(a?.color||'white')+'">'+(a?.name||'Total rolls')+'</span><span>'+format(v)+' / '+format(n)+'</span></div><progress value="'+v+'" max="'+n+'"></progress>'
  }).join('')+'<p>Reward · '+festivalRewards[i]+'</p>'+(i?'<small>Active blessing · +'+Math.min(i*.5,1)+' Luck</small>':'')
  festivalBtn.disabled=!!q&&!festivalReady()
  festivalBtn.textContent=!q?'Start quest':festivalReady()?(i===3?'Claim Frozen':'Claim & start next quest'):'In progress'
}
festivalBtn.onclick=()=>{
  const b=inventoryData,q=b.festival,i=q?.stage,out=festivalPanel.querySelector('output')
  if(q&&!festivalReady())return
  const old=state.inventory.frozen||0,fresh=!b.seen.includes('frozen'),balance=b.snowflakes||0
  if(i===3){
    state.inventory.frozen=old+1
    if(fresh)b.seen.push('frozen')
  }
  if(i===2)b.snowflakes=balance+1000
  b.festival={stage:q?i+1:0,counts:{}}
  if(!saveGame()){
    b.festival=q;b.snowflakes=balance
    if(i===3){if(old)state.inventory.frozen=old;else delete state.inventory.frozen;if(fresh)b.seen.pop()}
    out.textContent='Could not save. Please try again.'
    return
  }
  festivalRender();updateHUD()
  if(q)out.textContent='Received · '+festivalRewards[i]
}
// The ticket weights are in basis points. The wheel is a prize selector, with odds listed separately.
const winterPrizes=[
  {box:0,n:1,w:3125},{aura:'skyforge'},{box:1,n:1,w:1500},{aura:'express'},
  {box:0,n:3,w:2000},{aura:'atlas_yuletide'},{box:2,n:1,w:200},{aura:'krampus'},
  {box:0,n:5,w:2000},{box:1,n:3,w:1000},{aura:'christmastide'},{box:2,n:2,w:50}
].map(p=>{
  const a=auraIndex.get(p.aura),gift=potionGifts[p.box]
  return {...p,w:a?10000/a.chance:p.w,color:a?.color||gift.color,
    label:a?.name||gift.tier+' ×'+p.n,name:a?.name||gift.tier+' Potion Gift Box ×'+p.n}
})
function winterDraw(ticket){
  for(const p of winterPrizes){
    ticket-=p.w
    if(ticket<0)return p
  }
  throw Error('Invalid winter prize table')
}
function winterClick(x,y){
  const npc=festivalPosition()
  if(Math.abs(x-npc.x)<31*npc.scale&&y>npc.y-105*npc.scale&&y<npc.y+8){
    togglePanel('festival')
    festivalRender()
    return true
  }
  const tree=holidayPosition(canvas.width,canvas.height)
  if(Math.abs(x-tree.x)>Math.max(58,111*tree.s)||y<tree.y-347*tree.s||y>tree.y+39)return false
  togglePanel('winterWheel')
  updateWinterWheel()
  return true
}
function drawWheelSign(){
  drawFestivalGuide()
  const {x,y}=holidayPosition(canvas.width,canvas.height)
  ctx.save()
  ctx.fillStyle='#061627ee';ctx.fillRect(x-58,y+10,116,24)
  ctx.strokeStyle='#ffdc87';ctx.strokeRect(x-58,y+10,116,24)
  ctx.fillStyle='#fff4c2';ctx.textAlign='center';ctx.font='bold 12px Goldman'
  ctx.fillText('❄ Roulette · 50',x,y+26)
  ctx.restore()
}
document.body.insertAdjacentHTML('beforeend',`<style>
#winterWheel{width:min(720px,94vw);background:radial-gradient(ellipse at 29% 42%,#144854,#071528 66%);border:1px solid #8bcad6;box-shadow:0 0 0 110vmax #010814cc;padding:14px;color:#edfcff;font:14px Goldman}
#winterWheel .wheelBody{display:grid;grid-template-columns:1.13fr 1fr;align-items:center;gap:14px}
#winterWheel canvas{position:static;display:block;width:100%;height:auto;aspect-ratio:1;pointer-events:none}
#winterWheel .odds{display:grid;gap:3px}
#winterWheel .odds div{display:flex;justify-content:space-between;font-size:12px;padding:5px;background:#020c1f88}
#winterWheel .odds b{color:#ffdc91}
#winterWheel footer{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
#winterWheel footer button{color:#ffe49e;--c:#ffcf77;padding:10px 20px;background:#67411c66}
#winterWheel footer button:disabled{opacity:.55}
#winterWheel output{display:block;text-align:center;min-height:38px;color:#fff4bb;padding:8px}
#winterWheel small{color:#b5dce2}
@media(max-width:620px){#winterWheel .wheelBody{display:flex;flex-direction:column;gap:6px}#winterWheel canvas{width:min(68vw,34vh)}#winterWheel .odds{width:100%;grid-template-columns:1fr 1fr}#winterWheel .odds div{font-size:10px;gap:3px}}
</style>
<section class="panel-modal" id="winterWheel">
<div class="panel-header">Christmas Roulette<button aria-label="Close">×</button></div>
<div class="wheelBody"><canvas width="720" height="720"></canvas><div class="odds"></div></div>
<label>Spins <input type="number" min="1" value="1" step="1" required style="width:7em;padding:6px;color:white;background:#091c31;border:1px solid #80cedd"></label> <button class="frame" id="winterMax" style="padding:6px 12px">Max</button> <small>50 ❄ each</small>
<output aria-live="polite"></output>
<footer><span></span><button class="frame">Spin · 50 ❄</button></footer></section>`)
const winterPanel=byId('winterWheel'),winterSpin=winterPanel.querySelector('footer button')
const spinCount=winterPanel.querySelector('input')
spinCount.oninput=updateWinterWheel
byId('winterMax').onclick=()=>{spinCount.value=spinCount.max;updateWinterWheel()}
const winterOutput=winterPanel.querySelector('output')
winterPanel.querySelector('.panel-header button').onclick=closeModals
for(const p of winterPrizes){
  winterPanel.querySelector('.odds').insertAdjacentHTML('beforeend','<div style="color:'+p.color+'">'+p.label+'<b>'+p.w/100+'%</b></div>')
}
let winterAngle=0,winterBusy=false
function paintWheel(angle){
  const c=winterPanel.querySelector('canvas').getContext('2d')
  const step=tau/winterPrizes.length
  c.save();c.clearRect(0,0,720,720);c.translate(360,360);c.scale(2,2)
  c.save();c.rotate(angle-Math.PI/2)
  for(const [i,p] of winterPrizes.entries()){
    c.beginPath();c.moveTo(0,0);c.arc(0,0,158,-step/2,step/2);c.closePath()
    c.fillStyle=p.aura?'#542341':i%2?'#183351':'#11443e';c.fill()
    c.strokeStyle='#e2c482';c.lineWidth=1;c.stroke()
    c.fillStyle=p.color;c.font='bold 12px Goldman';c.textAlign='right'
    c.fillText(p.label,147,4,105)
    c.fillStyle='#ffeab0';c.fillRect(162,-2,5,5)
    c.rotate(step)
  }
  c.restore()
  c.beginPath();c.arc(0,0,32,0,tau);c.fillStyle='#07162b';c.fill()
  c.strokeStyle='#ffd38f';c.lineWidth=3;c.stroke()
  c.fillStyle='#befaff';c.font='38px sans-serif';c.textAlign='center';c.fillText('❄',0,13)
  c.fillStyle='#ffdd83';c.beginPath();c.moveTo(-12,-176);c.lineTo(12,-176);c.lineTo(0,-144);c.fill()
  c.restore()
}
function updateWinterWheel(){
  const balance=inventoryData.snowflakes||0
  winterPanel.querySelector('footer span').textContent='❄ '+format(balance)+' Snowflakes'
  spinCount.max=Math.floor(balance/50)
  spinCount.disabled=winterBusy
  byId('winterMax').disabled=winterBusy||balance<50
  winterSpin.disabled=winterBusy||!spinCount.validity.valid||balance<50
  winterSpin.textContent=spinCount.validity.valid?'Spin · '+format(spinCount.valueAsNumber*50)+' ❄':'Spin'
  if(!winterBusy)paintWheel(winterAngle)
}
winterSpin.onclick=()=>{
  const bag=inventoryData
  if(winterBusy||!(bag.snowflakes>=50)||area!=='town')return
  const count=spinCount.valueAsNumber
  if(!Number.isSafeInteger(count)||count<1||count>Math.floor(bag.snowflakes/50))return
  const boxes=[0,0,0],auras=new Map(),seen=bag.seen.length
  let prize
  for(let i=0;i<count;i++){
    prize=winterDraw(Math.floor(Math.random()*10000))
    if(prize.aura)auras.set(prize.aura,(auras.get(prize.aura)||0)+1)
    else boxes[prize.box]+=prize.n
  }
  bag.snowflakes-=50*count
  const results=[]
  for(const [id,n] of auras){
    state.inventory[id]=(state.inventory[id]||0)+n
    if(!bag.seen.includes(id))bag.seen.push(id)
    results.push(auraIndex.get(id).name+' ×'+format(n))
  }
  boxes.forEach((n,i)=>{
    bag.giftBoxes[i]+=n
    if(n)results.push(potionGifts[i].tier+' Gift Box ×'+format(n))
  })
  if(!saveGame()){
    bag.snowflakes+=50*count
    bag.seen.length=seen
    for(const [id,n] of auras)state.inventory[id]-=n
    boxes.forEach((n,i)=>bag.giftBoxes[i]-=n)
    winterOutput.textContent='Could not save. No Snowflakes spent.'
    return
  }
  if(count>1){
    winterOutput.textContent=format(count)+' spins · '+results.join(' · ')
    spinCount.value=1
    updateWinterWheel()
    if(auras.size)renderWorkshop()
    refreshRollPanels()
    return
  }
  winterBusy=true
  updateWinterWheel()
  winterOutput.textContent='Spinning…'
  const start=performance.now(),from=winterAngle,target=-tau*winterPrizes.indexOf(prize)/winterPrizes.length
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?100:2550
  function frame(now){
    const f=Math.min(1,(now-start)/duration)
    paintWheel(from+(target-from+tau*5)*(1-(1-f)**4))
    if(f<1)return requestAnimationFrame(frame)
    winterAngle=target;winterBusy=false
    winterOutput.textContent='You won '+prize.name
    updateWinterWheel()
    if(!winterPanel.classList.contains('open'))notifyPlayer('Christmas Roulette',prize.name)
    if(auras.size)renderWorkshop()
    refreshRollPanels()
  }
  requestAnimationFrame(frame)
}
function drawAurora(w,h,t){
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let j=0;j<2;j++){
    const brush=ctx.createLinearGradient(0,0,0,h*.36)
    brush.addColorStop(0,'#1a146000')
    brush.addColorStop(.4,j?'#8f5cff66':'#30ffb68a')
    brush.addColorStop(.9,j?'#42a5fe99':'#42ffcbcc')
    brush.addColorStop(1,'#44e9fe00')
    ctx.fillStyle=brush
    for(let i=0;i<164;i++){
      const y=h*(.12*Math.sin(i*.042+t*.38+j*3)+.025*Math.cos(i*.143+t)+j*.04-.125)
      ctx.globalAlpha=.5+.3*Math.sin(i*7+t)+.17*Math.sin(i*.9)
      ctx.translate(0,y);ctx.fillRect(w*i/164,0,w/164+1,h*.36);ctx.translate(0,-y)
    }
  }
  ctx.restore()
}
