let area='town'
const cottages=['library','lodge','garden']
const insideCottage=()=>cottages.includes(area)
function townDoors(){
  const w=canvas.width,h=canvas.height,s=Math.min(w/1440,h/870)
  const layout=w<670?[[.215,.49,1.5],[.47,.45,1.28],[.82,.505,1.48]]:[[.12,.415,.94],[.397,.45,.8],[.87,.405,1.08]]
  return layout.map(([x,y,size],i)=>({
    x:x*w,y:y*h,s:s*size,id:cottages[i]
  }))
}
function nearDoor(d,x,y,walking){
  return Math.abs(x-d.x)<Math.max(walking?44:22,d.s*53)&&
    y>=d.y-Math.max(38,d.s*91)&&y<=d.y+(walking?56:21)
}
function tryDoor(x,y,walking=false){
  const door=townDoors().find(d=>nearDoor(d,x,y,walking))
  if(!door)return false
  area=door.id
  player.x=canvas.width*.5
  player.y=canvas.height*.72
  const exit=byId('destination')
  exit.hidden=false
  exit.textContent='Leave '+area[0].toUpperCase()+area.slice(1)+' · E'
  return true
}
function leaveCottage(){
  const door=townDoors().find(d=>d.id===area)
  area='town'
  player.x=door.x
  player.y=door.y+38
  clampPlayer()
  byId('destination').hidden=true
}
function drawDoorHints(){
  ctx.save()
  ctx.textAlign='center'
  ctx.font='bold 11px Goldman'
  for(const d of townDoors()){
    const near=nearDoor(d,player.x,player.y,true)
    const w=near?74:48
    ctx.fillStyle='#020819df'
    ctx.fillRect(d.x-w/2,d.y,w,19)
    ctx.fillStyle=near?'#fff4ad':'#edf8ff'
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=d.x+a*w/2,y=d.y+(b>0?19:0)
      ctx.fillRect(x,y,-a*5,-b)
      ctx.fillRect(x,y,-a,-b*5)
    }
    ctx.fillText(near?'E · Enter':'Enter',d.x,d.y+13)
  }
  ctx.restore()
}

let cottageLayer,cottageKey
function drawInterior(t){
  const w=canvas.width,h=canvas.height,key=area+'-'+w+'-'+h
  if(key!==cottageKey){
    cottageLayer=document.createElement('canvas')
    cottageLayer.width=w;cottageLayer.height=h
    const g=cottageLayer.getContext('2d')
    g.scale(w/1200,h/720)
    g.translate(0,360)
    g.scale(1,Math.min(1,.6+w/h*.34))
    g.translate(0,-360)
    furnishCottage(g)
    cottageKey=key
  }
  ctx.drawImage(cottageLayer,0,0)
  ctx.save()
  ctx.scale(w/1200,h/720)
  ctx.translate(0,360)
  ctx.scale(1,Math.min(1,.6+w/h*.34))
  ctx.translate(0,-360)
  ctx.globalCompositeOperation='lighter'
  hearthLight(ctx,600,300,284+12*Math.sin(5*t)+6*Math.sin(13*t),'#ff70103b')
  for(let i=0;i<13;i++){
    const x=545+i*9,y=336,height=(40+17*Math.sin(i*9+t*6)+11*Math.cos(i+t*11))*(1-Math.abs(i-6)/10)
    ctx.fillStyle=i%2?'#ff6000':'#ffaf19'
    ctx.fillRect(x-6,y-6*Math.round(height/6),12,6*Math.round(height/6))
    ctx.fillStyle='#ffc329'
    ctx.fillRect(x-5,y-6*Math.round(height/13),10,6*Math.round(height/13))
    const f=(t*.63+i*.37)%1
    ctx.fillStyle='rgba(255,176,58,'+(1-f)+')'
    ctx.fillRect(x+6*Math.sin(5*f+i),325-80*f,2.4,3)
  }
  for(let i=0;i<42;i++){
    ctx.fillStyle='rgba(255,209,127,'+(.18+.16*Math.sin(i+t*1.6))+')'
    ctx.fillRect(100+i*173%1000+14*Math.sin(i+t*.4),90+(i*49-t*8%380+380)%380,2,2)
  }
  ctx.restore()
}
function hearthLight(g,x,y,r,color){
  const glow=g.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
  g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r)
}
function furnishCottage(g){
  const library=area==='library',garden=area==='garden'
  const [fabric,trim,shade]=library?['#25425c','#64879d','#142838']:garden?['#295339','#92a85a','#1b3529']:['#6d2627','#ba663a','#381921']
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function box(x,y,w,h,c,edge='#301917',depth=Math.min(11,h*.42,w*.2)){
    const q=depth*.42
    g.fillStyle=edge
    g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w+depth,y-q);g.lineTo(x+w+depth,y+h-q);g.lineTo(x+w,y+h);g.fill()
    g.beginPath();g.moveTo(x,y);g.lineTo(x+depth,y-q);g.lineTo(x+w+depth,y-q);g.lineTo(x+w,y)
    g.fillStyle=c;g.fill();g.fillStyle='#ffdea333';g.fill()
    rect(x,y,w,h,c)
    rect(x,y+h-3,w,3,'#160a1344')
  }
  function oval(x,y,w,h,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
  }
  function plant(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s)
    box(-6,-62,12,66,'#614425')
    box(-39,-45,72,23,'#285133','#132d21',16)
    box(-20,-66,46,23,'#407642','#183724',14)
    box(-26,-55,19,17,'#659044')
    box(11,-36,27,17,'#568041')
    box(-23,-4,46,43,'#a24629');box(-28,-7,56,11,'#e38948')
    g.restore()
  }
  rect(0,-240,1200,1200,'#231212')
  for(let i=-8;i<0;i++)rect(0,i*30,1200,28,'#3f2019')
  for(let i=0;i<13;i++){
    const y=i*29
    rect(0,y,1200,27,['#4a2d21','#513123','#48291d'][i%3])
    rect(0,y,1200,2,'#825238')
    for(let j=0;j<20;j++)rect((i*71+j*153)%1200,y+6+j%5*4,32+j%7*9,2,'#39181749')
  }
  for(let i=0;i<17;i++){
    const y=370+i*24+i*i
    for(let j=-1;j<7;j++){
      const x=j*210+i%2*102
      rect(x,y,208,23+i*2,['#58341f','#623e29','#523122','#67402b'][(j+i+5)%4])
      rect(x,y,208,2,'#d7894e77')
      rect(x+8,y+7,107,2,'#46211c70')
      rect(x+110,y+16,85,2,'#46211c70')
    }
  }
  for(const x of [25,355,815,1145])box(x,0,30,377,'#49241a')
  box(0,38,1200,32,'#462219')
  box(0,354,1200,17,'#512518')
  for(const x of [218,982]){
    box(x-97,103,194,163,'#b16b3a')
    const sky=g.createLinearGradient(0,110,0,260)
    sky.addColorStop(0,'#101937');sky.addColorStop(1,'#667da8')
    rect(x-86,113,172,140,sky)
    if(x>600)oval(x+41,148,19,19,'#fff2bb')
    for(let i=0;i<22;i++)rect(x-78+i*67%150,119+i*43%77,2,2,'#fbebc0')
    for(let i=0;i<9;i++){
      const h=32+i*31%49
      rect(x-75+i*19,253-h,6,h,'#101d2c')
      for(let k=0;k<3;k++)rect(x-80+i*19-k*3,253-h+k*11,16+k*6,11,k===0?'#294556':'#182c3a')
    }
    rect(x-4,110,8,145,'#462219');rect(x-86,181,172,8,'#462219')
    for(const d of [-1,1]){
      for(let i=0;i<5;i++)rect(x+d*(65+i*8)-5,97,11,120+i*12,i%2?shade:fabric)
      rect(x+d*81-20,198,40,8,'#ffc06c')
    }
    box(x-111,258,222,11,'#965033')
  }
  // Stone chimney, brass clock and glowing coals.
  for(let j=0;j<7;j++)for(let i=0;i<5;i++)rect(486+i*46,j*30,44,28,['#6d4235','#573730','#784c3c'][(i+j*2)%3])
  box(548,85,104,104,'#341d1a');box(554,91,92,92,'#a4733d');rect(561,98,78,78,'#efca86')
  for(let i=0;i<12;i++)rect(598+31*Math.cos(i*Math.PI/6),135+31*Math.sin(i*Math.PI/6),4,4,'#4e281d')
  rect(598,110,5,30,'#452420');rect(598,135,22,5,'#452420')
  box(468,211,264,151,'#2c1719')
  for(let j=0;j<5;j++)for(const x of [470,682])box(x,218+j*28,48,26,j%2?'#98634b':'#835643')
  box(443,198,314,22,'#974d26');box(446,353,308,22,'#94624d')
  rect(522,244,154,107,'#190e15')
  for(let i=0;i<4;i++)box(536+i*31,332-i%2*6,39,16,'#9b3e1a')
  for(const x of [409,791]){
    rect(x-2,70,4,71,'#301416');box(x-18,134,36,55,'#ffb437')
    rect(x-10,141,20,40,'#fff2aa');box(x-24,127,48,9,'#58301b')
    hearthLight(g,x,162,165,'#ffac3366')
  }
  // Woven carpet and contrasting diamond border.
  for(const [inset,c] of [[0,shade],[7,trim],[11,fabric],[25,shade],[29,fabric]])rect(235+inset,425+inset,730-inset*2,208-inset*2,c)
  for(let y=461;y<604;y+=12)for(let x=272;x<932;x+=16){
    rect(x,y,8,4,'#00000022');rect(x,y,8,1,'#ffffff14')
  }
  for(let i=0;i<24;i++)for(const y of [443,615]){
    g.save();g.translate(255+i*30,y);g.rotate(Math.PI/4);rect(-4,-4,8,8,trim);g.restore()
  }
  for(let i=0;i<22;i++)for(const x of [222,965])rect(x,427+i*9,13,4,'#d5a367')
  for(const x of [129,1071]){
    oval(x,409,126,25,'#23101488')
    if(library||garden){
      box(x-89,209,178,195,'#8e4a27')
      for(let j=0;j<3;j++){
        rect(x-79,221+j*60,158,50,'#371d1a')
        if(library)for(let k=0;k<12;k++){
          const h=27+(k*7+j*3)%20
          rect(x-76+k*13,271+j*60-h,11,h,['#955335','#446877','#a12d28','#818044'][(k+j)%4])
          rect(x-76+k*13,278+j*60-h,11,2,'#ecc078')
        }
        else for(let k=-1;k<=1;k++)plant(x+k*48,251+j*60,.45)
      }
    }else{
      box(x-80,302,160,91,'#50251b')
      for(let i=0;i<14;i++){
        const a=x-59+i%5*29,b=377-Math.floor(i/5)*28
        oval(a,b,15,15,'#351817');oval(a,b,12,12,'#ba7037');oval(a,b,6,6,'#844322')
      }
    }
  }
  for(const x of [332,868]){
    oval(x,409,117,18,'#1b0b1399')
    box(x-93,298,186,93,fabric,shade,27)
    box(x-76,362,152,41,trim,shade,38)
    for(const side of [-1,1]){
      box(x+side*48-20,313,40,41,side===1?'#e1a257':shade)
      box(x+side*84-17,340,34,65,fabric,shade,31)
    }
  }
  plant(432,342,.83);plant(768,342,.83)
  for(const x of [125,1075]){
    oval(x,587,87,18,'#28111388')
    box(x-49,520,98,61,'#57301a','#341d18',34);box(x-69,498,138,29,'#8a4c26','#45281c',42)
    if(garden)plant(x,464,1.25)
    else{
      box(x-8,439,16,59,'#af712c')
      box(x-44,401,88,48,'#ffb444');rect(x-38,442,76,6,'#ffe9a1')
      hearthLight(g,x,430,185,'#ff991056')
    }
  }
  g.globalCompositeOperation='lighter'
  hearthLight(g,600,354,375,'#ff841239')
  for(const x of [409,791])hearthLight(g,x,162,165,'#ff912b45')
  g.globalCompositeOperation='source-over'
  const vignette=g.createRadialGradient(600,360,260,600,360,705)
  vignette.addColorStop(0,'#15081500');vignette.addColorStop(1,'#130511be')
  rect(0,-240,1200,1200,vignette)
}
function crossBoundary(dx){
  if(insideCottage()){
    player.x=Math.max(canvas.width*.09,Math.min(canvas.width*.91,player.x))
    player.y=Math.max(canvas.height*.55,Math.min(canvas.height*.88,player.y))
    return
  }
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
  byId('destination').onclick=()=>insideCottage()?leaveCottage():area==='cove'?openFishing():openCauldron()
  document.addEventListener('keydown',e=>{
    if(e.code!=='KeyE'||e.repeat||cutscene||document.querySelector('.panel-modal.open,dialog[open]')||e.target.matches('input,select,textarea'))return
    if(area==='town')tryDoor(player.x,player.y,true)
    else byId('destination').click()
  })
  document.body.insertAdjacentHTML('beforeend','<section class="panel-modal" id="angler"><div class="panel-header">Fishing Skills<button aria-label="Close">×</button></div><strong id="anglerPoints"></strong><small>First catch and each level grant 1 point. Unlock each branch from top to bottom. pp = percentage points.</small><div id="anglerTree"></div><button class="frame" id="anglerBack">Back to Finn</button></section>')
  byId('angler').querySelector('button').onclick=closeModals
  byId('anglerBack').onclick=openFishing
}
