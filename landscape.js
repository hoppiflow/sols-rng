// The island is painted once per weather / light change, then reused behind the actors.
const island=document.createElement('canvas')
let lighting='NIGHTTIME',landscapeKey=''
function updateDay(){
  const stamp=Math.floor((Date.now()+clockOffset)/1000)%600
  lighting=stamp<300?'NIGHTTIME':'DAYTIME'
  const left=300-stamp%300
  byId('day').textContent=lighting+' ('+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+')'
}
function drawLandscape(w,h,b){
  const key=[w,h,lighting,b.name].join()
  if(key!==landscapeKey){
    island.width=w;island.height=h
    paintIsland(island.getContext('2d'),b,lighting==='DAYTIME')
    landscapeKey=key
  }
  ctx.drawImage(island,0,0)
}
function paintIsland(g,b,day){
  let seed=7249
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const snow=b.name==='Snowy'
  const width=Math.max(island.width,island.height*1.35)
  g.translate((island.width-width)/2,0)
  g.scale(width/1600,island.height/900)
  function box(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  function poly(fill,...xy){
    g.beginPath()
    for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
    g.closePath()
    g.fillStyle=fill
    g.fill()
  }
  function grad(y,h,...colors){
    const brush=g.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>brush.addColorStop(i/(colors.length-1),v))
    return brush
  }
  function halo(x,y,r,color){
    const glow=g.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,color)
    glow.addColorStop(1,color.slice(0,7)+'00')
    box(x-r,y-r,2*r,2*r,glow)
  }
  function cube(x,y,w,h,d,top,face,side){
    const q=d*.42
    box(x,y,w,h,face)
    poly(side,x+w,y,x+w+d,y-q,x+w+d,y+h-q,x+w,y+h)
    poly(top,x,y,x+d,y-q,x+w+d,y-q,x+w,y)
  }
  const grass=day?'#3f9143':'#103d21', turf=day?'#287532':'#0a3016',under=day?'#195422':'#092010'
  box(0,0,1600,230,grad(0,220,...(day?['#385d9f','#8eb7e0','#c8ebf3']:['#070e23','#1a2848','#435277'])))
  if(!day)for(let i=0;i<160;i++)box(rand()*1600,rand()*155,1+rand(),1,'#fafaff88')
  for(let i=0;i<22;i++){
    const x=rand()*1600-160,y=rand()*122
    for(let n=0;n<7;n++)box(x+rand()*120,y+rand()*14,rand()*160+20,rand()*8+2,day?'#ecf8ff2b':'#9cb9dc0d')
  }
  halo(350,82,100,day?'#ffffdd99':'#87b6ff66')
  g.beginPath();g.arc(350,82,27,0,tau);g.fillStyle=day?'#fffbd9':'#d6f1ff';g.fill()
  box(0,146,1600,160,grad(146,160,day?'#377ea4':'#0d1e39',day?'#3d9dbe':'#0d324b'))
  for(let i=0;i<100;i++)box(rand()*1600,rand()*100+145,20+rand()*60,1,'#a5eaff18')
  for(let j=0;j<2;j++){
    const rock=j?'#121c28':'#23324a'
    for(let i=0;i<50;i++){
      const x=rand()*1700-80,y=rand()*60+92+j*26
      if(x>230&&x<440)continue
      cube(x,y,30+rand()*90,55,18,day?'#345843':rock,rock,'#0c1726')
    }
  }
  function tree(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s)
    poly('#030f0e70',-8,0,9,3,80,-13,114,-30,65,-33)
    cube(-9,-97,16,97,10,'#4c3826','#342316','#1e150e')
    poly('#281c13',-3,-39,-39,-75,-34,-83,3,-57,41,-103,48,-97)
    for(const [xx,yy,ww,hh] of [[-60,-107,102,40],[-36,-139,71,35],[0,-110,53,28],[-64,-82,40,22]]){
      const color=rand()>.5?turf:under
      cube(xx,yy,ww,hh,26,snow?'#b8d7f0':grass,color,under)
      for(let j=0;j<20;j++)box(xx+Math.floor(rand()*ww/6)*6,yy+Math.floor(rand()*hh/5)*5,5,4,'#7bf54d0c')
    }
    g.restore()
  }
  // The ledges have separate grass, dirt and shaded side faces.
  function ledge(x,y,w,height,depth){
    cube(x,y,w,height,depth,grass,day?'#654636':'#34261e','#211914')
    for(let k=0;k<height/12;k++)for(let j=0;j<w/17-1;j++){
      box(x+j*17,y+k*12,16,11,rand()<.4?'#06060625':'#fac7990a')
    }
    cube(x,y-8,w,13,depth,snow?'#afcfea':grass,turf,under)
  }
  for(const [x,y,w,height,depth] of [[-60,206,270,120,112],[476,168,254,85,80],[748,188,430,80,74],[1260,197,362,113,160],[426,228,374,130,86],[926,235,425,105,117],[1340,265,280,185,173],[-32,288,480,134,85]]){
    ledge(x,y,w,height,depth)
    for(let n=0;n<4;n++)tree(x+rand()*w,y-18-rand()*12,.36+rand()*.45)
  }
  for(let i=0;i<6;i++)ledge(1540-i*33,56+i*35,160+i*42,48,42)
  box(0,271,1600,629,grad(271,629,...(snow?['#6d8ca0','#5b7d92','#324b66']:day?['#245c31','#408b42','#285f2e']:['#0b2a16','#103d1c','#072412'])))
  // Staggered rows of studs become larger in the foreground.
  for(let y=274;y<915;){
    const size=5+(y-270)*.031
    for(let x=((y-270)*.62)%size-size;x<1610;x+=size){
      const dx=size*.24,dy=dx*.55
      poly('#00000041',x-dx,y,x,y-dy,x+dx,y,x,y+dy)
      poly('#9febab21',x-dx,y-1,x,y-dy-1,x+dx,y-1,x,y-dy+1)
    }
    y+=size*.57
  }
  ledge(-100,351,306,39,181)
  ledge(1186,352,451,58,162)
  for(const t of [[24,294,1.3],[151,312,1.12],[453,256,.84],[511,262,.6],[1012,249,.95],[1255,308,1.25],[1404,290,.76],[1556,362,1.5]])tree(...t)
  function cottage(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s)
    cube(-58,-86,116,86,67,'#3a251d','#63412b','#39251b')
    for(let j=0;j<9;j++)box(-58,-85+j*10,116,2,'#170c09a6')
    poly('#482118',-61,-84,0,-146,61,-84)
    poly('#461b1c',0,-146,74,-172,139,-112,63,-82)
    for(let j=0;j<8;j++){
      const xx=j*8
      poly('#873326',xx,-146+xx,74+xx,-174+xx,82+xx,-168+xx,8+xx,-140+xx)
    }
    poly('#b4482c',-70,-80,0,-152,70,-80,60,-78,0,-139,-60,-78)
    box(-16,-59,32,59,'#271a12')
    for(const d of [-1,1]){
      const xx=d*36
      halo(xx,-44,55,'#ffb13955')
      box(xx-9,-57,18,23,'#ffc471')
      box(xx-1,-57,2,23,'#4f2c12')
      box(xx-9,-47,18,2,'#4f2c12')
    }
    g.restore()
  }
  cottage(1380,333,1.08);cottage(1060,265,.58);cottage(134,335,.74)
  ledge(1295,557,405,69,141);ledge(1370,481,306,68,124)
  tree(1459,458,1.34);tree(1582,454,1.21)
  ledge(-210,626,346,80,167)
  tree(90,572,1.55)
  for(const [x,y] of [[1205,428],[284,441],[410,240],[1301,747],[37,823],[1474,649],[353,735]]){
    for(let n=0;n<5;n++)cube(x+rand()*48,y+rand()*13,21,17,14,grass,turf,under)
  }
  for(let i=0;i<140;i++){
    const x=rand()*1600,y=290+rand()*560
    if(Math.abs(x-800)<350)continue
    for(let j=0;j<3;j++)poly('#63ae493b',x+5*j,y,x-5+9*j,y-6-rand()*9,x+5*j+4,y)
  }
  box(0,0,1600,900,b.sky+'24')
  const vignette=g.createRadialGradient(800,465,170,800,465,970)
  vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#01091a8a')
  box(0,0,1600,900,vignette)
}
