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
  const tree=holidayPosition(canvas.width,canvas.height)
  if(Math.abs(x-tree.x)>Math.max(58,111*tree.s)||y<tree.y-347*tree.s||y>tree.y+39)return false
  togglePanel('winterWheel')
  updateWinterWheel()
  return true
}
function drawWheelSign(){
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
<small>Box rewards contain Potion Gift Boxes. Each spin uses the listed odds.</small>
<output aria-live="polite"></output>
<footer><span></span><button class="frame">Spin · 50 ❄</button></footer></section>`)
const winterPanel=byId('winterWheel'),winterSpin=winterPanel.querySelector('footer button')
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
  winterSpin.disabled=winterBusy||balance<50
  if(!winterBusy)paintWheel(winterAngle)
}
winterSpin.onclick=()=>{
  const bag=inventoryData
  if(winterBusy||!(bag.snowflakes>=50)||area!=='town')return
  if(usedSlots()>=bag.limit&&winterPrizes.some(p=>p.aura&&!state.inventory[p.aura])){
    winterOutput.textContent='Free one aura slot before spinning.'
    return
  }
  const prize=winterDraw(Math.floor(Math.random()*10000)),id=prize.aura
  const fresh=id&&!bag.seen.includes(id)
  bag.snowflakes-=50
  if(id){
    state.inventory[id]=(state.inventory[id]||0)+1
    if(fresh)bag.seen.push(id)
  }else bag.giftBoxes[prize.box]+=prize.n
  if(!saveGame()){
    bag.snowflakes+=50
    if(id){state.inventory[id]--;if(fresh)bag.seen.pop()}
    else bag.giftBoxes[prize.box]-=prize.n
    winterOutput.textContent='Could not save. No Snowflakes spent.'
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
    if(id)renderWorkshop()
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
