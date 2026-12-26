// The island is painted once per weather / light change, then reused behind the actors.
let islandPixels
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
    ctx.save()
    ctx.fillStyle='#091326'
    ctx.fillRect(0,0,w,h)
    paintIsland(ctx,b,lighting==='DAYTIME')
    ctx.restore()
    islandPixels=ctx.getImageData(0,0,w,h)
    if(b.name==='Kyberspace'){
      // Recolor even the baked trees and houses once, leaving the HUD and actors untouched.
      const pixels=islandPixels.data
      for(let i=0;i<pixels.length;i+=4){
        const l=Math.min(255,pixels[i]*.32+pixels[i+1]*.77+pixels[i+2]*.14)
        pixels[i]=l*.24;pixels[i+1]=l*.94;pixels[i+2]=52+l*1.72
      }
      ctx.putImageData(islandPixels,0,0)
    }
    landscapeKey=key
  }else ctx.putImageData(islandPixels,0,0)
}
function paintIsland(g,b,day){
  let seed=7249
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const snow=b.name==='Snowy'
  const width=Math.max(canvas.width,canvas.height*1.35)
  g.translate((canvas.width-width)/2,0)
  g.scale(width/1600,canvas.height/900)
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
  // Sky, horizon, canopy, foliage, shadow and three ground stops.
  const palettes={
    Windy:'136583 b7fddd 7ed37b 2f906c 125449 27675b 409965 1c5551',
    Snowy:'41639f e9ffff edffff 80b0d1 415c8c 769fc0 cde9f5 789ece',
    Rainy:'101b36 758cac 306783 183d58 0d2038 203a52 30596c 102033',
    Starfall:'080421 803caa 7164bc 352c72 221953 20215a 323072 110e36',
    Hell:'220616 ff6827 e1471d 70201b 290f1b 731f1a 3e151e 160913',
    Corruption:'120526 c53bef b251ea 582079 270c46 4e1464 301149 150b26',
    Null:'020206 7b8390 414954 23242e 090b10 1c1e26 323542 0b0c13',
    Heaven:'559bdf fff4c6 ffdb86 b6895c 796456 ffe5aa b89c6d 85635b',
    Glitched:'010616 05c6be 05eed5 134261 0b0b28 061932 102846 05061b',
    Kyberspace:'020a40 1463e8 3397ff 163c9a 05154a 1746a1 102c72 06153c',
    Dreamspace:'452676 fcd1ff ffa1dc a15fcb 682e88 b76fb1 8054a5 542d77'
  }
  const p=palettes[b.name]?.split(' ').map(v=>'#'+v)
  const [grass,turf,under]=p?p.slice(2):day?['#3f9143','#287532','#195422']:['#103d21','#0a3016','#092010']
  box(0,0,1600,230,grad(0,175,...(p?p.slice(0,2):day?['#385d9f','#8eb7e0','#c8ebf3']:['#070e23','#1a2848','#435277'])))
  if(!day)for(let i=0;i<160;i++)box(rand()*1600,rand()*155,1+rand(),1,'#fafaff88')
  for(let i=0;i<22;i++){
    const x=rand()*1600-160,y=rand()*122
    for(let n=0;n<7;n++)box(x+rand()*120,y+rand()*14,rand()*160+20,rand()*8+2,day?'#ecf8ff2b':'#9cb9dc0d')
  }
  const sun=p?b.color:day?'#fffbd9':'#d6f1ff'
  halo(350,82,120,sun+'bb')
  g.beginPath();g.arc(350,82,28,0,tau);g.fillStyle=sun;g.fill()
  if(['Null','Corruption','Dreamspace'].includes(b.name)){
    g.beginPath();g.arc(b.name==='Null'?350:362,78,26,0,tau);g.fillStyle=p[0];g.fill()
  }
  box(0,146,1600,160,grad(146,160,p?under:day?'#377ea4':'#0d1e39',p?turf:day?'#3d9dbe':'#0d324b'))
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
  box(0,271,1600,629,grad(271,629,...(p?p.slice(5):day?['#245c31','#408b42','#285f2e']:['#0b2a16','#103d1c','#072412'])))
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
  g.save()
  g.resetTransform()
  for(const door of townDoors())cottage(door.x,door.y,door.s)
  g.restore()
  if(b.name==='Hell'||b.name==='Corruption'){
    const lava=b.name==='Hell'
    g.save()
    g.shadowColor=lava?'#ff3200':'#b100ff'
    g.shadowBlur=14
    for(let i=0;i<18;i++){
      let x=i%2?0:1600,y=350+rand()*550
      for(let j=0;j<10;j++){
        const nx=x+(i%2?1:-1)*(20+rand()*47),ny=y+rand()*74-37,d=(10-j)*.75
        poly(lava?'#ff5612':'#b13af1',x,y-d,nx,ny-d*.6,nx,ny+d*.6,x,y+d)
        poly(lava?'#ffdb68':'#ffbafa',x,y-d*.29,nx,ny,x,y+d*.29)
        x=nx;y=ny
      }
    }
    g.restore()
  }
  if(b.name==='Glitched'){
    g.strokeStyle='#25edfb44'
    g.beginPath()
    for(let i=-16;i<=16;i++){g.moveTo(800+i*34,271);g.lineTo(800+i*126,900)}
    for(let i=0;i<19;i++){const y=271+i*11+i*i*1.4;g.moveTo(0,y);g.lineTo(1600,y)}
    g.stroke()
    for(let i=0;i<900;i+=4)box(0,i,1600,1,'#00000039')
  }
  if(b.name==='Snowy'||b.name==='Heaven'){
    for(let i=0;i<75;i++){
      const x=rand()*1600,y=302+rand()*590
      if(Math.abs(x-800)>395)halo(x,y,45+rand()*124,'#ffffff3b')
    }
  }
  if(p&&!day)box(0,0,1600,900,'#04092c30')
  box(0,0,1600,900,b.sky+'24')
  const vignette=g.createRadialGradient(800,465,170,800,465,970)
  vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#01091a8a')
  box(0,0,1600,900,vignette)
}

function drawWeather(name,w,h,t){
  ctx.save()
  ctx.scale(w/1600,h/900)
  const g=ctx
  function ring(x,y,r,ratio,color){
    g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,tau)
    g.strokeStyle=color;g.stroke()
  }
  function ray(x,y,end,width,color){
    const light=g.createLinearGradient(0,y,0,800)
    light.addColorStop(0,color);light.addColorStop(1,'#ffffff00')
    g.fillStyle=light
    g.beginPath();g.moveTo(x,y);g.lineTo(end+width,800);g.lineTo(end-width,800);g.fill()
  }
  if(name==='Normal'||name==='Heaven'){
    const holy=name==='Heaven'
    if(holy||lighting==='DAYTIME')for(let i=0;i<17;i++){
      ray(350,82,140*i-600+Math.sin(t*.43+i)*50,45+i%5*20,holy?'#fff5b598':'#fff8c527')
    }
    if(holy){
      for(let j=0;j<3;j++)ring(350,82,53+j*14+Math.sin(t)*3,1,'#fffadaaf')
      for(let i=0;i<9;i++){
        const x=i*195,y=105+Math.sin(t+i)*11
        bloom(x,y,135,'#fff2c2',.45)
      }
    }else if(lighting==='NIGHTTIME'){
      for(let i=0;i<29;i++){
        const x=i*391%1600+Math.sin(t+i)*16,y=370+i*127%480+Math.sin(t*1.6+i)*16
        bloom(x,y,14,'#dcff66',.21+.18*Math.sin(t*2+i))
      }
    }
  }else if(name==='Rainy'){
    for(let i=0;i<64;i++){
      const age=(t*.86+i*.618)%1
      g.globalAlpha=(1-age)*.55
      ring(i*317%1600,316+i*167%580,2+age*28,.24,'#b1e6ff')
    }
    g.globalAlpha=1
    const pulse=t%9
    if(pulse<.68){
      const x=330+Math.floor(t/9)*431%920
      g.globalAlpha=Math.sin(pulse/.68*Math.PI)
      g.shadowColor='#69d6ff';g.shadowBlur=15
      g.strokeStyle='#e7ffff';g.lineWidth=3
      g.beginPath();g.moveTo(x,0)
      for(let j=1;j<=12;j++)g.lineTo(x+Math.sin(j*9)*23+j*4,j*14)
      g.stroke()
      bloom(x,70,260,'#90cbff',.4)
    }
  }else if(name==='Snowy'||name==='Starfall'){
    for(let i=0;i<180;i++){
      const x=i*9,y=79+Math.sin(x*.006+t*.4)*22+Math.sin(x*.017-t*.62)*13
      const brush=g.createLinearGradient(x,0,x,y)
      brush.addColorStop(0,'#4279f900');brush.addColorStop(.83,name==='Snowy'?'#50ffe780':'#cc7cffaa');brush.addColorStop(1,'#9bdeff00')
      g.fillStyle=brush;g.fillRect(x,0,9,y)
    }
    if(name==='Starfall'){
      for(let i=0;i<56;i++){
        const x=i*227%1600,y=14+i*97%111
        nova(x,y,2+1.6*Math.sin(i+t*2),'#ecedff')
        if(i%5!==0)linePath('#bfccff68',1,[x,y,x+227,(i+1)*97%111+14])
      }
      const u=t*.23%1,x=u*1940-100,y=15+u*400
      linePath('#aadfff99',3,[x-155,y-87,x,y]);bloom(x,y,56,'#86cdff',.92);nova(x,y,9,'white')
    }
  }else if(name==='Windy'){
    for(let i=0;i<18;i++){
      const x=((t*.15+i*.618)%1)*2100-410,y=118+i*143%701
      g.beginPath();g.moveTo(x,y)
      g.bezierCurveTo(x+205,y-60,x+366,y+44,x+350,y-12)
      g.bezierCurveTo(x+339,y-57,x+290,y+13,x+406,y-32)
      g.strokeStyle='#c2ffec60';g.lineWidth=2;g.stroke()
      g.fillStyle=i%2?'#daef66':'#7fe597'
      g.beginPath();g.ellipse(x+406,y-32,9,3,t*4+i,0,tau);g.fill()
    }
  }else if(name==='Glitched'){
    for(let i=0;i<12;i++){
      const tick=Math.floor(t*4+i*.4),y=(i*173+tick*89)%887
      const x=(i*599+tick*241)%1500
      g.drawImage(canvas,x*w/1600,y*h/900,w*.18,h*.013,x+Math.sin(tick)*35,y,288,12)
      g.fillStyle=i%2?'#00ffeb75':'#ff187b85'
      g.fillRect(x,y,118,3)
      g.font='bold 14px monospace'
      g.fillText('0x'+((tick+i)*713%65536).toString(16).toUpperCase(),x,y-6)
    }
  }else if(name==='Null'){
    for(let i=0;i<14;i++){
      const u=(t*.09+i/14)%1
      g.globalAlpha=.42*Math.sin(u*Math.PI)
      ring(800,510,90+830*(1-u)**2,.36,'#ccd5ff')
    }
    g.globalAlpha=1
    const fog=g.createRadialGradient(800,490,190,800,490,890)
    fog.addColorStop(0,'#00000000');fog.addColorStop(1,'#000000db')
    g.fillStyle=fog;g.fillRect(0,0,1600,900)
  }else if(name==='Hell'||name==='Corruption'){
    const fire=name==='Hell'
    for(let i=0;i<24;i++){
      const x=i*361%1650,y=fire?280:370+i*233%550
      bloom(x,y,95,fire?'#ff5000':'#b819ff',.26+.12*Math.sin(i+t*3))
      if(!fire){
        const lift=y-36+16*Math.sin(i+t)
        linePath('#dc93ff',1,[x-9,lift,x,lift-23,x+9,lift,x,lift+23,x-9,lift])
        nova(x,lift,6,'#edafff')
      }
    }
  }
  ctx.restore()
}
