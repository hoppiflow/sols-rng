// The island is painted once per weather / light change, then reused behind the actors.
const festiveColors=['#ff5055','#ffdc67','#62faca','#81bcff','#ff89de']
function holidayLights(g,x,y,w,sag,count,r){
  g.save()
  g.strokeStyle='#142e34';g.lineWidth=Math.max(1,r*.7)
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y+2*sag,x+w,y);g.stroke()
  for(let i=0;i<count;i++){
    const f=i/(count-1),cx=x+w*f,cy=y+4*sag*f*(1-f)+r
    g.fillStyle=g.shadowColor=festiveColors[i%5];g.shadowBlur=r*3
    g.fillRect(cx-r,cy-r,2*r,2.4*r)
    g.shadowBlur=0;g.fillStyle='#fff9ce';g.fillRect(cx-r*.5,cy-r*.4,r,r)
  }
  g.restore()
}
function holidayPosition(w,h){
  return w<670?{x:w*.48,y:h*.465,s:Math.min(w/810,h/2350)}:
    {x:w*.371,y:h*.446,s:Math.min(w/1400,h/900)}
}
function newYearSquare(g){
  const {width:w,height:h}=canvas,{x,y,s}=holidayPosition(w,h)
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function face(c,...xy){
    g.fillStyle=c;g.beginPath()
    for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
    g.closePath();g.fill()
  }
  function block(x,y,w,h,top,front,side,d=9){
    box(x,y,w,h,front)
    face(top,x,y,x+d,y-d*.5,x+w+d,y-d*.5,x+w,y)
    face(side,x+w,y,x+w+d,y-d*.5,x+w+d,y+h-d*.5,x+w,y+h)
  }
  function gift(x,y,size,c,ribbon){
    g.save();g.translate(x,y);g.scale(size,size)
    block(-19,-29,38,29,c,c,'#45253d')
    block(-21,-37,42,10,c,c,'#592b33')
    box(-4,-37,8,37,ribbon);box(-16,-42,31,5,ribbon)
    box(-10,-47,6,6,ribbon);box(5,-47,6,6,ribbon)
    g.restore()
  }
  g.save();g.translate(x,y);g.scale(s,s)
  g.fillStyle='#12204166';g.beginPath();g.ellipse(2,0,131,19,0,0,tau);g.fill()
  block(-17,-72,34,72,'#af6740','#653820','#301e22')
  for(let j=0;j<5;j++){
    const radius=111-j*17,base=-34-j*54
    for(let k=0;k<5;k++){
      const r=radius*(1-k*.177),v=base-k*15
      block(-r,v-17,r*2,18,'#488878',k===0?'#063e3b':k%2?'#106052':'#16705b','#092f35',13)
      if(k===1||k===4){
        block(-r,v-18,r*2,6,'#efffff','#bbdbef','#769dbf',13)
        for(let l=-r;l<r-9;l+=24)box(l,v-14,10,5,'#bbdbef')
      }
    }
    holidayLights(g,-radius*.91,base-22,radius*1.82,14,13-j*2,3.8)
    for(let k=0;k<4;k++){
      const a=radius*(k-1.5)*.37,b=base-36-6*Math.sin(k*3+j)
      box(a-5,b-6,11,12,k%2?'#ffbf35':'#e52d46');box(a-3,b-4,4,4,'#fff6ce')
    }
  }
  g.shadowColor='#ffad13';g.shadowBlur=24
  const star=[]
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?11:25
    star.push(r*Math.sin(a),-326-r*Math.cos(a))
  }
  face('#ffdb48',...star);g.shadowBlur=0
  face('#fffad0',0,-351,4,-330,23,-334,0,-323,-15,-306,-8,-326)
  gift(-88,3,1.1,'#ba2644','#ffd477');gift(-52,12,.73,'#26768b','#a1fff1')
  gift(66,-3,1.2,'#763da7','#ffcf69');gift(29,12,.8,'#de3944','#fef1bc')
  gift(104,9,.7,'#19815c','#ffdf77')
  g.restore()
  g.save();g.translate(w*(w<670?.75:.826),h*.69);g.scale(s*.92,s*.92)
  g.fillStyle='#17254570';g.beginPath();g.ellipse(2,1,65,11,0,0,tau);g.fill()
  for(const d of [-1,1])face('#572c1a',d*31,-35,d*75,-70,d*77,-64,d*31,-28)
  block(-37,-64,74,64,'#fff','#e4f6ff','#90b3d5',16)
  block(-31,-119,62,55,'#fff','#fff6e8','#9abde1',12)
  block(-38,-128,77,11,'#28334b','#17192c','#0c1327')
  block(-25,-166,50,38,'#38445e','#15192b','#090d1e')
  box(-25,-140,50,10,'#c82240')
  for(const a of [-17,10])box(a,-100,7,8,'#141b2a')
  face('#ff761e',-4,-91,-35,-82,-4,-81)
  for(let i=-2;i<=2;i++)box(i*6-2,-74-i*i,4,4,'#282338')
  block(-38,-67,76,13,'#ff6162','#c81d32','#851325')
  box(14,-60,14,34,'#ca2338');box(14,-35,14,6,'#fff4d3')
  for(const a of [-43,-22])box(-4,a,8,8,'#233348')
  g.restore()
}
function holidayWeather(g,t,sky=true){
  const w=canvas.width,h=canvas.height
  g.save()
  if(sky){
    const tree=holidayPosition(w,h)
    g.save()
    g.translate(tree.x,tree.y);g.scale(tree.s,tree.s)
    g.globalCompositeOperation='lighter'
    hearthLight(g,0,-326,45,'#ffb32c70')
    for(let j=0;j<5;j++){
      const r=(111-j*17)*.91
      for(let i=0;i<13-j*2;i++){
        const f=i/(12-j*2)
        g.globalAlpha=.5+.45*Math.sin(t*2.7+i*2+j)
        g.fillStyle=festiveColors[i%5]
        g.fillRect(-r+2*r*f-3,-55-j*54+56*f*(1-f),6,7)
      }
    }
    g.restore()
  }
  if(sky&&lighting==='NIGHTTIME'){
    for(let j=0;j<2;j++){
      const phase=t/5+j*.52,f=phase%1
      if(f>.39)continue
      const x=w*(.16+((Math.floor(phase)*.381+j*.48)%.68)),y=h*(.09+j*.043)
      const r=Math.min(w,h)*.13*(1-Math.exp(-9*f))
      g.fillStyle=festiveColors[(Math.floor(phase)+j*2)%5]
      for(let i=0;i<25;i++){
        const a=i*tau/25,dx=Math.sin(a)*r,dy=Math.cos(a)*r
        for(let k=0;k<4;k++){
          g.globalAlpha=(1-f/.39)*(1-k*.23)
          g.fillRect(x+dx*(1-k*.055),y+dy*(1-k*.055)+f*f*h*.38,2.5,2.5)
        }
      }
    }
  }
  g.fillStyle='#ffffff'
  const count=Math.min(135,Math.ceil(w/10))
  for(let i=0;i<count;i++){
    const x=(i*.618034%1)*w+15*Math.sin(i+t*.72),y=(i*187.43+t*(23+i%39))%h
    g.globalAlpha=.35+(i%6)*.1
    const r=1+i%3
    g.fillRect(x,y,r,r)
    if(i%11===0){g.fillRect(x-3,y,8,1);g.fillRect(x,y-3,1,8)}
  }
  g.restore()
}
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
  const snow=day?'#e1f6ff':'#8faad4'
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
    Aurora:'030726 276f9d bffaff 297291 1e3657 2c5e87 86bdde 444581',
    Normal:day?'325c9f f4d4bc bbdcee 32716b 17474c 779bc4 c3dbec 84aacf':'07102f 615587 869ec2 174651 0a2536 2d456c 506694 253a63',
    Windy:'136583 b7fddd b5edeb 2f706c 125449 558790 a7d7dc 528397',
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
      cube(xx,yy,ww,hh,26,snow,color,under)
      box(xx,yy,ww,5,snow)
      for(let j=0;j<ww-8;j+=21)box(xx+j,yy,8,7+j%6,snow)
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
    cube(x,y-8,w,13,depth,snow,'#89abcf','#6687ae')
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
    poly(snow,0,-155,74,-181,140,-116,116,-107,89,-133,58,-120,38,-139,15,-130)
    poly(snow,-72,-84,0,-157,72,-84,60,-85,0,-145,-60,-85)
    for(let i=0;i<6;i++)box(68+i*12,-87-i*5,4,9+i%3*3,snow)
    holidayLights(g,-57,-84,114,10,9,2.7)
    box(-16,-59,32,59,'#271a12')
    box(9,-29,4,5,'#ffb955')
    g.lineWidth=5;g.strokeStyle='#277147';g.beginPath();g.arc(0,-48,9,0,tau);g.stroke()
    box(-6,-43,12,5,'#ed3846')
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
  newYearSquare(g)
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
        bloom(x,y,14,'#bcfaff',.21+.18*Math.sin(t*2+i))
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
