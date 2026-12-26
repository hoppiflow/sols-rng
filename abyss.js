// A cove event remains fishable for ninety seconds, even after the first cast.
const abyssEvents={
  kraken:{title:'Kraken',color:'#f893ff',x:.18,y:.437,odds:.001,end:0},
  leviathan:{title:'Leviathan',color:'#61fffc',x:.813,y:.32,odds:.00005,end:0}
}
function whirlpoolActive(kind){
  return area==='cove'&&performance.now()<abyssEvents[kind]?.end
}
function tickWhirlpools(){
  if(area!=='cove'||ocean.active)return
  for(const event of Object.values(abyssEvents)){
    if(Math.random()<event.odds){
      if(!whirlpoolActive(event===abyssEvents.kraken?'kraken':'leviathan'))whirlpoolSound(event===abyssEvents.kraken)
      event.end=performance.now()+90000
      notifyPlayer(event.title+' Whirlpool','Tap the whirlpool in the cove to fish · 90s')
    }
  }
}
let seaAudio
// Frequencies, pulse spacing, decay, pitch ratio and waveform.
const worldSignals={
  mariSound:[[1047,1568],.12,.42,1.005,'sine'],
  jesterSound:[[622,440,880],.11,.36,.83,'triangle'],
  glitchedSound:[[210,1440,320,960,180],.085,.14,.42,'square'],
  dreamspaceSound:[[523,784,988,1318],.23,1.65,1.02,'sine'],
  kyberspaceSound:[[330,660,1320,990],.12,.28,1.48,'triangle']
}
function worldAlerts(previous,next){
  if(!previous||seaAudio?.state!=='running')return
  let t=seaAudio.currentTime
  function signal(key){
    if(!prefs[key])return
    const [tones,step,tail,ratio,type]=worldSignals[key]
    for(const hz of tones){
      const osc=seaAudio.createOscillator(),gain=seaAudio.createGain()
      osc.type=type
      osc.frequency.setValueAtTime(hz,t)
      osc.frequency.exponentialRampToValueAtTime(hz*ratio,t+tail)
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(type==='square'?.035:.12,t+.012)
      gain.gain.exponentialRampToValueAtTime(.0001,t+tail)
      osc.connect(gain).connect(seaAudio.destination)
      osc.start(t);osc.stop(t+tail+.01)
      t+=step
    }
    t+=.3
  }
  if(previous.index!==next.index){
    if(next.index===glitchIndex)signal('glitchedSound')
    if(next.index===dreamIndex)signal('dreamspaceSound')
    if(next.index===kyberIndex)signal('kyberspaceSound')
  }
  const arrivals=next.merchant&~(previous.visit===next.visit?previous.merchant:0)
  if(arrivals&MARI)signal('mariSound')
  if(arrivals&JESTER)signal('jesterSound')
}
function enableSeaAudio(){
  if(!window.AudioContext||!Object.keys(prefs).some(k=>k.endsWith('Sound')&&prefs[k]))return
  seaAudio??=new AudioContext()
  if(seaAudio.state==='suspended')seaAudio.resume().catch(()=>{})
}
window.addEventListener('pointerdown',enableSeaAudio)
window.addEventListener('keydown',enableSeaAudio)
function oceanAlert(shark){
  if(!seaAudio||!(shark?prefs.megaSound:prefs.captainSound))return
  const notes=shark?[164,123,82]:[392,587,784,1175]
  notes.forEach((hz,i)=>{
    const start=seaAudio.currentTime+i*(shark?.3:.17)
    const osc=seaAudio.createOscillator(),gain=seaAudio.createGain()
    osc.type=shark?'triangle':'sine'
    osc.frequency.setValueAtTime(hz,start)
    osc.frequency.exponentialRampToValueAtTime(hz*(shark?.42:1.002),start+.8)
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(shark?.22:.12,start+.015)
    gain.gain.exponentialRampToValueAtTime(.0001,start+1)
    osc.connect(gain).connect(seaAudio.destination)
    osc.start(start);osc.stop(start+1.05)
  })
}
function whirlpoolSound(kraken){
  if(!seaAudio||!(kraken?prefs.krakenSound:prefs.leviathanSound))return
  const notes=kraken?[196,147,98]:[330,494,659,988,1318]
  notes.forEach((hz,i)=>{
    const t=seaAudio.currentTime+i*(kraken?.22:.16)
    const osc=seaAudio.createOscillator(),gain=seaAudio.createGain()
    osc.type=kraken?'triangle':'sine'
    osc.frequency.setValueAtTime(hz,t)
    osc.frequency.exponentialRampToValueAtTime(hz*(kraken?.64:1.04),t+.48)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.14,t+.025)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.75)
    osc.connect(gain).connect(seaAudio.destination)
    osc.start(t);osc.stop(t+.8)
  })
}
setInterval(tickWhirlpools,1000)
function whirlpoolBounds(event){
  const r=Math.max(38,Math.min(canvas.width*.102,canvas.height*.146,150))
  return {x:event.x*canvas.width,y:event.y*canvas.height,r}
}
function handleWhirlpoolClick(x,y){
  for(const [kind,event] of Object.entries(abyssEvents)){
    if(!whirlpoolActive(kind))continue
    const b=whirlpoolBounds(event)
    if(Math.abs(x-b.x)<b.r+5&&y>b.y-b.r*.41-26&&y<b.y+b.r*.41+10){
      openWhirlpool(kind)
      return true
    }
  }
  return false
}
function drawWhirlpools(){
  for(const [kind,event] of Object.entries(abyssEvents)){
    if(!whirlpoolActive(kind))continue
    const {x,y,r}=whirlpoolBounds(event)
    ctx.save()
    ctx.translate(x,y)
    abyssVortex(time/1.8,r,event.color,false)
    const w=Math.min(r*2+30,144)
    ctx.fillStyle='#061529ef'
    ctx.fillRect(-w/2,-r*.41-23,w,21)
    ctx.fillStyle=event.color
    ctx.font='bold 13px Goldman'
    ctx.textAlign='center'
    ctx.fillText(event.title+' '+Math.ceil((event.end-performance.now())/1000)+'s',0,-r*.41-8,w-5)
    ctx.restore()
  }
}
function abyssVortex(t,r,c,front){
  const tau=Math.PI*2
  ctx.save()
  ctx.scale(r/200,r/550)
  if(!front){
    const g=ctx.createRadialGradient(0,0,2,0,0,224)
    g.addColorStop(0,'#000110')
    g.addColorStop(.45,'#011324eb')
    g.addColorStop(.82,c+'90')
    g.addColorStop(1,c+'00')
    ctx.fillStyle=g;ctx.fillRect(-225,-225,450,450)
  }else{
    ctx.beginPath();ctx.rect(-230,0,460,225);ctx.clip()
  }
  ctx.rotate(-t*1.6)
  for(let i=0;i<16;i++){
    const a=i*2.4
    ctx.beginPath()
    for(let n=0;n<40;n++){
      const radius=26+9*i+n*1.25,angle=a+n*.074
      ctx.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius)
    }
    ctx.lineWidth=i%4?2:6
    ctx.strokeStyle=c+(i%3?'86':'dd');ctx.stroke()
  }
  for(let i=0;i<42;i++){
    const a=i*2.44,rho=110+85*Math.sin(i*31+t)
    nova(rho*Math.cos(a),rho*Math.sin(a),3+i%5,'#c7ffff')
  }
  ctx.restore()
}

sceneStyles.leviathan={title:'LEVIATHAN',color:'#a9ffff',glow:'#00dacd',font:'bold 26px Goldman',y:-64,below:true}
featuredIds.push('leviathan')
const abyssLetters=['4444447','7474747','5555522','7222227','2557555','7222222','5557555','2557555','9ddbb99']
// Each row of the hand-drawn type is a hexadecimal mask.
function drawLeviathanTitle(){
  ctx.save()
  ctx.translate(-104,-24)
  ctx.shadowBlur=0
  ctx.fillStyle='#000915db'
  ctx.fillRect(-4,-3,215,32)
  for(let y=0;y<7;y++){
    ctx.fillStyle=y<2?'#dcffff':y<5?'#5cfff7':'#0fd4cb'
    abyssLetters.forEach((rows,i)=>{
      const mask=parseInt(rows[y],16)
      for(let x=0;x<(i===8?4:3);x++){
        if(mask&(1<<((i===8?3:2)-x)))ctx.fillRect(i*23+x*5.8,y*3.65,5.25,3.05)
      }
    })
  }
  ctx.restore()
}
auraScenes.leviathan=function(t,remote,front){
  const cyan='#3afff6',night='#000710',tau=Math.PI*2
  ctx.save()
  ctx.translate(0,33)
  abyssVortex(t,202,cyan,front)
  ctx.restore()
  for(let i=0;i<(remote?16:56);i++){
    if((i%5===0)!==front)continue
    const u=(i*.618+t*.25)%1
    ctx.globalAlpha=Math.sin(Math.PI*u)
    nova(Math.sin(i*5.2+t)*205,44-u*(front?77:270),1+i%4,cyan)
  }
  ctx.globalAlpha=1
  if(front)return
  function poly(fill,...p){
    ctx.beginPath()
    for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
    ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  function light(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  light(10,-127,255,'#001523fa')
  light(51,-140,190,'#00cec786')
  function sail(x,y,angle,length,width){
    ctx.save()
    ctx.translate(x,y);ctx.rotate(angle+.05*Math.sin(t*2+x))
    ctx.scale(length/118,width/90)
    light(54,-40,95,'#04ffeba1')
    const skin=ctx.createLinearGradient(0,0,0,-94)
    skin.addColorStop(0,'#0e626b');skin.addColorStop(.65,cyan);skin.addColorStop(1,'#edffff')
    for(let j=0;j<4;j++){
      const x0=28*j,y0=-99+j*15
      ctx.beginPath()
      ctx.moveTo(j*12,0);ctx.lineTo(x0+18,y0)
      ctx.quadraticCurveTo(x0+12,y0+27,x0+46,y0+15)
      ctx.lineTo(59+j*9,0);ctx.closePath()
      ctx.fillStyle=skin;ctx.fill()
      poly(night,j*12,0,x0+18,y0-7,j*12+9,0)
      linePath('#77fffd',1,[j*12+9,0,x0+18,y0])
    }
    ctx.restore()
  }
  // Body follows a swimming S curve, with overlapping armor plates normal to the spine.
  const wave=Math.sin(t*1.6),lift=Math.sin(t*2)*8
  const path=[]
  function bend(ax,ay,bx,by,cx,cy,dx,dy,n){
    for(let i=0;i<n;i++){
      const u=i/n,v=1-u
      path.push([ax*v**3+3*bx*v*v*u+3*cx*v*u*u+dx*u**3,ay*v**3+3*by*v*v*u+3*cy*v*u*u+dy*u**3])
    }
  }
  bend(-119,23,36,3,242,-70,153+wave*11,-189,26)
  bend(153+wave*11,-189,74,-289,-24,-175,-82+wave*7,-158+lift,19)
  sail(148,-140,2.1,153,106)
  sail(27,-204,.18,108,100)
  sail(-28,-175,-.3,73,71)
  for(let i=0;i<path.length-1;i++){
    const [x,y]=path[i],[nx,ny]=path[i+1],r=24+14*Math.sin(i/path.length*Math.PI)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(Math.atan2(ny-y,nx-x))
    ctx.scale(1,r/32)
    if(i%2===0)poly('#031319',-13,-16,-33,-52-5*Math.sin(i+t),9,-25)
    poly(night,-22,0,-10,-29,5,-34,19,-22,23,14,9,30,-15,29)
    poly('#07323c',-19,-20,1,-35,15,-26,-5,-19,-13,-5)
    poly('#10212e',-17,14,4,25,11,30,-9,25)
    linePath(i%3?'#06777d':'#37cec6',1,[-12,-22,-1,-31,10,-29])
    if(!remote)for(let k=0;k<4;k++){
      const top=k*10-22
      poly(k%2?'#051a22':'#09222d',-9,top,2,top-5,10,top,-1,top+7)
      linePath(i%4?'#0c464e':'#167883',1,[-9,top,2,top-5,10,top])
    }
    ctx.restore()
  }
  ctx.translate(-82+wave*7,-158+lift)
  ctx.rotate(.1*Math.sin(t*1.7))
  // Crown, blade horns, luminous gills and separate articulated jaw.
  poly('#020916',-64,-19,-100,-82,-42,-37,-21,-24,36,-47,98,-82,35,-11)
  poly('#0c6673',-100,-82,-40,-27,-60,-34)
  poly('#0a545c',98,-82,22,-18,34,-39)
  ctx.save()
  ctx.translate(4,18);ctx.rotate(-.11-.08*Math.sin(t*2))
  poly(night,7,-18,-54,-11,-115,20,-90,26,-32,23,9,6)
  for(let j=0;j<9;j++){
    const x=-105+j*9,y=17-j*2.8
    poly('#91fbef',x,y,x+7,y-10,x+6,y)
  }
  ctx.restore()
  poly(night,36,-25,-22,-43,-68,-29,-78,-10,-121,5,-116,27,-48,9,0,18,37,2)
  poly('#0c3544',24,-26,-23,-39,-69,-25,-41,-21)
  poly('#062028',-49,-11,-76,-9,-118,6,-79,4)
  for(let j=0;j<8;j++){
    const x=-112+j*9,y=22-j*2.1
    poly('#c3ffff',x,y,x+6,y-2,x+7,y+(j===2?14:7))
  }
  for(let i=0;i<4;i++)linePath('#26aba9',2,[i*8-17,-14,i*8-26,-1,i*8-24,8])
  light(-56,-10,28,'#00fff3ab')
  poly('#c9ffff',-67,-14,-44,-16,-56,-6,-64,-9)
  nova(-57,-11,5,cyan)
  linePath('#6dfbf9',1,[-91,4,-117,6,-123,14])
  for(const d of [1,-1]){
    ctx.beginPath();ctx.moveTo(-100,9)
    ctx.bezierCurveTo(-164,-12,-166,74+d*18,-86,65+lift*d)
    ctx.strokeStyle='#1cbfbf';ctx.lineWidth=1.5;ctx.stroke()
  }
}
