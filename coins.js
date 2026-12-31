const localField=new CoinField()
let roomCoins=[]
let pickupLabels=[]

function addCoin(coin){
  wallet.gold+=1
  pickupLabels.push({...coin,at:performance.now()})
  saveGame()
  refreshWorld()
  if(byId('bag').classList.contains('open'))renderBag()
  if(invModal.classList.contains('open'))renderInventory()
}

function drawCoins(now,project){
  const w=canvas.width,h=canvas.height
  const p={x:player.x/w,y:player.y/h}
  if(!stream){
    localField.tick(Date.now(),[p])
    const coin=localField.collect(p.x,p.y,w,h)
    if(coin)addCoin(coin)
  }
  ctx.save()
  const t=now/1000
  for(const coin of stream?roomCoins:localField.coins){
    const x=coin.x*w,y=coin.y*h,phase=t*2.7+coin.id*3
    ctx.save()
    if(project)project(x,y)
    else ctx.translate(x,y)
    ctx.fillStyle='#06120673'
    ctx.beginPath();ctx.ellipse(0,20,13,4,0,0,tau);ctx.fill()
    ctx.translate(0,3*Math.sin(phase))
    bloom(0,0,32,'#ffb515',.4)
    ctx.save()
    ctx.scale(.18+.82*Math.abs(Math.cos(phase*.79)),1)
    ctx.beginPath();ctx.arc(0,1.5,11,0,tau)
    ctx.fillStyle='#8c4307';ctx.fill()
    const polish=ctx.createLinearGradient(-7,-8,6,9)
    polish.addColorStop(0,'#ffef58')
    polish.addColorStop(.42,'#fff7b5')
    polish.addColorStop(.44,'#ffd121')
    polish.addColorStop(1,'#e58808')
    ctx.beginPath();ctx.arc(0,0,10,0,tau)
    ctx.fillStyle=polish;ctx.fill()
    ctx.strokeStyle='#ffed84';ctx.lineWidth=1.5;ctx.stroke()
    orbit(7,0,tau,'#b3630a')
    ctx.fillStyle='#9e4504'
    ctx.textAlign='center';ctx.font='bold 11px Goldman'
    ctx.fillText('C',0,4)
    ctx.restore()
    nova(7,-8,2.1+1.6*Math.sin(phase*1.6),'white')
    ctx.restore()
  }
  ctx.restore()
}

function drawPickups(now,project){
  if(!pickupLabels.length)return
  ctx.save()
  ctx.font='bold 18px Goldman';ctx.textAlign='center';ctx.lineWidth=4
  ctx.fillStyle='#ffe581';ctx.strokeStyle='#391d04'
  pickupLabels=pickupLabels.filter(c=>now-c.at<1000)
  for(const coin of pickupLabels){
    const f=Math.max(0,(now-coin.at)/1000)
    const point=project?project(coin.x*canvas.width,coin.y*canvas.height):{x:coin.x*canvas.width,y:coin.y*canvas.height}
    const x=point.x,y=point.y-28-58*f
    ctx.globalAlpha=Math.min(1,2*(1-f))
    ctx.strokeText('+1 Gold',x,y)
    ctx.fillText('+1 Gold',x,y)
  }
  ctx.restore()
}
