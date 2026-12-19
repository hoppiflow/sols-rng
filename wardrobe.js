const wardrobe={owned:[],worn:[0,0,0,0]}
const wearSlots=['Helmet','Jacket','Pants','Shoes']
const collections=[
  null,
  ['Neon Ronin','#271838','#ff527d','#9e2858'],
  ['Star Pilot','#edf3ff','#61f8ff','#476890'],
  ['Dungeon Knight','#606384','#ffda7e','#222442'],
  ['Kaiju Unit 07','#7843bb','#b4ff50','#332052'],
  ['Pixel Racer','#d64228','#ffe37f','#6c2330'],
  ['Moon Ninja','#263852','#a1bfff','#11192d'],
  ['Warp Marine','#36584a','#ffc35b','#192e2a'],
  ['Arcade Phantom','#101727','#20f5df','#176475'],
  ['Whiteout','#ffffff','#fff1ad','#67717b']
]
function restoreWardrobe(data){
  if(!Array.isArray(data?.owned))return
  wardrobe.owned=[...new Set(data.owned.filter(key=>typeof key==='string'&&/^(0[1-9]|[1-3][1-8])$/.test(key)))]
  wardrobe.worn=wearSlots.map((_,s)=>{
    const id=data.worn?.[s]
    return Number.isInteger(id)&&wardrobe.owned.includes(''+s+id)?id:0
  })
}
function wearPart(c,slot,id,x,y,sx=1,sy=1,side=1){
  if(!collections[id])return
  const [,base,light,dark]=collections[id],ink='#080d1a'
  c.save()
  c.translate(x,y);c.scale(sx*side,sy)
  function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function poly(color,...p){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  function both(fn){for(const d of [-1,1]){c.save();c.scale(d,1);fn();c.restore()}}
  if(slot===0&&id===9){
    const shell=c.createRadialGradient(4,-15,1,1,-7,22)
    shell.addColorStop(0,'white');shell.addColorStop(.4,'#f9fcff');shell.addColorStop(.78,'#b8bdc4');shell.addColorStop(1,'#515661')
    both(()=>{
      poly('#888e97',8,7,17,-8,26,-13,23,-6,12,10)
      poly('#faffff',9,8,18,-8,26,-13,18,-2)
      poly('#c4cbd2',11,10,23,-6,27,-7,26,-3)
    })
    poly('#444954',-16,-2,-12,-12,-5,-17,6,-17,13,-12,16,0,11,12,0,15,-11,11)
    poly(shell,-15,-2,-11,-12,-5,-17,6,-17,12,-12,15,-1,9,10,0,13,-10,10)
    poly('#6b6e74',-14,-3,-9,-5,0,-3,9,-5,14,-3,9,7,0,9,-10,6)
    poly('#050507',-12,-2,-9,-4,0,-2,9,-4,12,-2,8,5,0,7,-8,5)
    both(()=>{
      poly('#efefef',1,9,10,6,14,-1,12,9,3,12)
      for(const [r,color] of [[6,'#92949a'],[5,'#393b41'],[3.6,'#101113'],[2.3,'#050505']]){
        c.fillStyle=color;c.beginPath();c.arc(11,10,r,0,Math.PI*2);c.fill()
      }
    })
  }else if(slot===0){
    both(()=>{
      if(id===1||id===4)poly(light,5,-8,19,-23,14,-7)
      if(id===3||id===6)poly(dark,7,-8,23,-12,17,-3,11,3)
      if(id===8)poly(base,4,-10,15,-20,14,0)
    })
    if(id===5)box(light,-3,-20,6,10)
    poly(dark,-15,-7,-9,-15,9,-15,15,-7,15,9,8,13,-8,13,-15,9)
    poly(base,-14,-6,-8,-14,8,-14,14,-6,12,7,0,11,-12,7)
    poly(ink,-13,-5,13,-5,11,4,0,6,-11,4)
    if(id===2||id===5||id===7)box(light,-10,-3,20,5)
    else both(()=>poly(light,2,1,11,-3,9,1,2,3))
    if(id===3)box(light,-1,-13,2,24)
    if(id===1||id===6)box(light,-15,-9,30,3)
    if(id===4)poly(light,-5,-14,5,-14,0,-5)
    if(id===8)box(light,-6,8,12,1)
    both(()=>{box(dark,12,-4,4,10);box(light,13,-2,2,5)})
  }else if(slot===1){
    box(base,-15,0,30,35);box(dark,-15,27,30,8);box(ink,-1,0,2,34)
    both(()=>{
      poly(dark,0,9,9,-2,15,0,15,7,3,16)
      poly(light,2,10,14,2,14,5,2,13)
      if(id%2)box(dark,4,19,9,6)
      else poly(dark,2,14,14,8,14,22,2,25)
      box(light,6,19,6,1.5)
      if(id===4||id===7)box(light,12,10,2,15)
    })
    if(id===1||id===6)poly(light,-16,0,14,-2,12,4,-14,7)
    if(id===5||id===8)box(light,-15,25,30,2)
    box(light,-3,28,6,4)
  }else if(slot===4){
    box(base,-5.5,0,11,23);box(dark,-6,0,12,8);box(light,-6,5,12,2)
    box(light,-5.5,18,11,2)
  }else if(slot===2){
    box(dark,-6.5,0,13,32);box(base,-4,1,10,26)
    box(light,4,0,2,22)
    if(id%2)box(dark,-5,11,11,8)
    else box(ink,-5,6,11,3)
    box(light,-3,14,7,1.5)
  }else if(slot===3){
    box(dark,-6.5,-2,13,11);box(base,-6.5,2,15,6);box(ink,-7,8,16,2)
    box(light,-7,6,16,2);box(light,-3,0,7,1)
    if(id%2)poly(light,1,3,9,-3,6,3)
  }
  c.restore()
}
function drawClothes(c,w,y,pose,swing){
  const sit=pose==='meditate',h=sit?12:pose==='float'?20:32
  for(const d of [-1,1]){
    const x=(sit?10:7.5)*d,top=y+14-(sit?0:swing*d*.5)
    wearPart(c,2,w[2],x,top,sit?1.3:1,h/32,d)
    wearPart(c,3,w[3],x,top+h-9,1,1,d)
    if(pose==='gun'&&d>0){
      c.save();c.translate(16,y-17);c.rotate(-Math.PI/2);wearPart(c,4,w[1],0,0,1,.8);c.restore()
    }else{
      const lifted=d<0&&['cola','honey'].includes(pose)
      const arm=sit?-14:pose==='quartz'?-42:lifted?-34:-20+(pose==='gun'||['cola','honey'].includes(pose)?0:d*swing)
      wearPart(c,4,w[1],d*(sit?17:21.5),y+arm,1,sit?.65:1)
    }
  }
  wearPart(c,1,w[1],0,y-20)
}
let wearSlot=0,tryId=1
const wearPrice=id=>id===9?10000000000:10000
function openWardrobe(){
  if(!byId('closet').classList.contains('open'))togglePanel('closet')
  wearSlot=0;tryId=wardrobe.worn[0]||1
  renderWardrobe()
}
function renderWardrobe(){
  const worn=wardrobe.worn[wearSlot],key=''+wearSlot+tryId
  const owned=wardrobe.owned.includes(key),price=wearPrice(tryId)
  const name=collections[tryId][0]+(tryId===9?'': ' '+wearSlots[wearSlot])
  byId('wearTitle').textContent=name
  byId('wearTitle').style.color=collections[tryId][2]
  byId('wearGold').textContent='Ⓒ '+format(wallet.gold)
  const buy=byId('wearBuy')
  buy.disabled=!owned&&wallet.gold<price
  buy.textContent=owned?(worn===tryId?'Unequip':'Equip'):'Buy & equip · Ⓒ '+format(price)
  buy.onclick=()=>{
    if(!owned){
      if(wallet.gold<price||wardrobe.owned.includes(key))return
      wallet.gold-=price;wardrobe.owned.push(key)
    }
    wardrobe.worn[wearSlot]=worn===tryId?0:tryId
    if(!saveGame()){
      wardrobe.worn[wearSlot]=worn
      if(!owned){wallet.gold+=price;wardrobe.owned.pop()}
      notifyPlayer('Wardrobe','Could not save. Reload and retry.')
    }
    refreshWorld();renderWardrobe()
  }
  Array.from(byId('wearTabs').children).forEach((el,s)=>el.classList.toggle('active',s===wearSlot))
  const list=byId('wearList')
  list.replaceChildren()
  for(let id=1;id<=(wearSlot?8:9);id++){
    const b=document.createElement('button'),c=document.createElement('canvas'),text=document.createElement('span'),cost=document.createElement('small')
    b.className='frame'+(tryId===id?' chosen':'')
    b.style.setProperty('--c',collections[id][2])
    c.width=160;c.height=124
    const g=c.getContext('2d')
    if(wearSlot===0)wearPart(g,0,id,80,68,2.7,2.7)
    else if(wearSlot===1)wearPart(g,1,id,80,9,3,3)
    else for(const d of [-1,1])wearPart(g,wearSlot,id,80+d*26,wearSlot===2?14:46,3,3,d)
    text.textContent=collections[id][0]
    cost.textContent=worn===id?'Equipped':wardrobe.owned.includes(''+wearSlot+id)?'Owned':'Ⓒ '+format(wearPrice(id))
    b.append(c,text,cost)
    b.onclick=()=>{tryId=id;renderWardrobe()}
    list.append(b)
  }
  const g=byId('wearPreview').getContext('2d'),w=wardrobe.worn.slice()
  w[wearSlot]=tryId
  g.clearRect(0,0,320,420)
  g.save();g.translate(160,228);g.scale(3.55,3.55)
  g.fillStyle='#4d9c38';g.fillRect(-14,14,13,32);g.fillRect(1,14,13,32)
  g.fillStyle='#1d63b8';g.fillRect(-15,-20,30,34)
  g.fillStyle='#f5cd30';g.fillRect(-27,-20,11,32);g.fillRect(16,-20,11,32)
  g.beginPath();g.roundRect(-12,-44,24,22,5);g.fill()
  g.fillStyle='#121923';g.fillRect(-5,-36,2,3);g.fillRect(3,-36,2,3)
  g.lineWidth=1.5;g.beginPath();g.arc(0,-31,4,.3,2.84);g.stroke()
  drawClothes(g,w,0,'',0);wearPart(g,0,w[0],0,-33);g.restore()
}
function initWardrobe(){
  document.body.insertAdjacentHTML('beforeend',`<section class="panel-modal" id="closet">
    <div class="panel-header">Wardrobe<button aria-label="Close">×</button></div>
    <div class="tabs" id="wearTabs"></div>
    <div id="wearBody"><div class="frame" id="wearModel"><small>PREVIEW</small><canvas id="wearPreview" width="320" height="420"></canvas><strong id="wearTitle"></strong></div><div id="wearList"></div></div>
    <footer><span id="wearGold"></span><button class="frame green" id="wearBuy"></button></footer>
  </section>`)
  byId('closet').querySelector('button').onclick=closeModals
  wearSlots.forEach((name,s)=>{
    const b=document.createElement('button')
    b.textContent=name;b.className='frame'
    b.onclick=()=>{wearSlot=s;tryId=wardrobe.worn[s]||1;renderWardrobe();byId('wearList').scrollTop=0}
    byId('wearTabs').append(b)
  })
  setInterval(()=>{
    if(!byId('closet').classList.contains('open'))return
    byId('wearGold').textContent='Ⓒ '+format(wallet.gold)
    byId('wearBuy').disabled=!wardrobe.owned.includes(''+wearSlot+tryId)&&wallet.gold<wearPrice(tryId)
  },500)
}
