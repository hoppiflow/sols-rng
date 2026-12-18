// Additive light sprites are cached per palette. Only the geometry changes each frame.
const flares=new Map()
function bloom(x,y,r,color,strength=1){
  let image=flares.get(color)
  if(!image){
    image=document.createElement('canvas')
    image.width=image.height=128
    const brush=image.getContext('2d')
    const g=brush.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,color)
    g.addColorStop(.21,color+'bc')
    g.addColorStop(.56,color+'44')
    g.addColorStop(1,color+'00')
    brush.fillStyle=g;brush.fillRect(0,0,128,128)
    flares.set(color,image)
  }
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha*=strength
  ctx.drawImage(image,x-r,y-r,2*r,2*r)
  ctx.restore()
}
function orbit(r,start,end,color,width=1){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.stroke()
}
function linePath(color,width,points){
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function groundSeal(a,remote){
  const {seed,rank,spin}=styles.get(a),t=time*spin
  const aegis=a.id==='aegis'
  const color=aegis?'#164bff':a.color,light=aegis?'#73caff':a.sec
  const r=aegis?201:50+rank*23+seed%17
  ctx.save();ctx.translate(0,aegis?26:45)
  ctx.scale(r/155,r/155*(aegis ? .41 : .31))
  bloom(0,0,225,color,.28+rank*.09)
  ctx.fillStyle=color+'27'
  ctx.beginPath();ctx.arc(0,0,128,0,tau);ctx.fill()
  ctx.globalCompositeOperation='lighter'
  ctx.rotate(t)
  const n=seed%5+5
  const count=remote?3:4+rank*2
  for(let j=0;j<count;j++){
    const radius=26+104*j/(count-1)
    ctx.rotate(j%2?-t*1.6:t*1.2)
    if(j%3===0)ctx.setLineDash([5,2])
    if(j%3===1)ctx.setLineDash([35,5,4,5])
    orbit(radius,0,tau,color+'50',j%3===0?8:4)
    orbit(radius,0,tau,j%2?light+'b0':color,1.3)
    ctx.setLineDash([])
  }
  if(rank>0){
    orbit(134,0,tau,color+'42',12)
    orbit(134,0,tau,light,2.1)
    ctx.rotate(-t*1.7)
    const points=[]
    for(let i=0;i<=n;i++)points.push(154*Math.cos(i*tau/n),154*Math.sin(i*tau/n))
    linePath(color,3,points);linePath(light,1.1,points)
    for(let i=0;i<n;i++){
      ctx.rotate(tau/n)
      bloom(154,0,14,color)
      nova(154,0,6,'#efffff')
      if(rank>=3){
        linePath(light,1.5,[126,0,136,6,141,0,136,-6,126,0])
        ctx.save();ctx.translate(144,0);orbit(3,0,tau,'#ffffffaa');ctx.restore()
      }
    }
  }
  if(rank>=3&&!remote){
    for(let i=0;i<15;i++){
      const phase=t*(i%3+1)+i*2.35
      const distance=40+(i*29)%110
      bloom(Math.sin(phase)*distance,Math.cos(phase)*distance,36,color,.47)
      orbit(distance,phase,phase+.87,light+'95',1.8)
    }
    for(let i=0;i<90;i++){
      ctx.rotate(tau/90)
      ctx.fillStyle=i%5?light+'a9':'#ffffffdd'
      ctx.fillRect(95,0,i%5?6:11,1.7)
    }
  }
  ctx.restore()
}
function mist(a){
  const {rank,spin,seed}=styles.get(a)
  const aegis=a.id==='aegis'
  const color=aegis?'#003aff':a.color
  const r=aegis?205:42+rank*24
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<9+rank*5;i++){
    const u=(i*.382+time*(.14+i%4*.018))%1
    const theta=i*2.39+time*spin+seed%5
    const x=Math.sin(theta)*r*(.3+.67*u)
    const y=44-u*r*(aegis?1.49:1.04)+Math.cos(theta)*21
    const f=Math.sin(u*Math.PI)
    ctx.globalAlpha=f
    bloom(x,y,24+r*.24,color,.22)
    if(rank>=2){
      const dir=i%2?1:-1
      ctx.strokeStyle=color+'44'
      ctx.lineWidth=2+f*3
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.quadraticCurveTo(x+dir*11,y-7,x+dir*9,y-22);ctx.stroke()
    }
  }
  ctx.restore()
}
function energyTrail(a,front){
  const {seed,rank,spin}=styles.get(a)
  const digital=['glitch','cubes','techring','pixel'].includes(a.type)
  const r=a.id==='aegis'?155:42+rank*20
  ctx.save();ctx.globalCompositeOperation='lighter'
  const base=a.id==='aegis'?'#2254ff':a.color
  for(let i=0;i<11+rank*6;i++){
    const phase=i*2.399+seed%7+time*spin
    if((Math.sin(phase)>0)!==front)continue
    const life=(i*.382+time*(.11+i%6*.027))%1
    const f=Math.sin(Math.PI*life)
    const x=Math.cos(phase)*r*(.5+.11*(i%6)),y=35+Math.sin(phase)*29-life*(rank*35+85)
    const size=(2+i%4)*f
    ctx.globalAlpha=f*.8
    bloom(x,y,6+size*5,base,.54)
    if(digital&&i%3){
      ctx.save();ctx.translate(x,y);ctx.rotate(time+i)
      ctx.strokeStyle=a.sec;ctx.lineWidth=.85;ctx.strokeRect(-size,-size,2*size,2*size)
      linePath(base,1,[-size,-size,0,-1.7*size,2*size,-.65*size,size,-size])
      linePath(a.sec,.7,[size,size,2*size,.35*size,2*size,-.65*size])
      ctx.restore()
    }else{
      nova(x,y,size,i%3?a.sec:'#fff')
    }
  }
  ctx.restore()
}
let fired=-Infinity
function blast(){
  if(state.currentAura?.id!=='aegis'||performance.now()-fired<3000)return
  fired=performance.now()
  byId('ability').disabled=true
  setTimeout(()=>byId('ability').disabled=false,3000)
}
function plasmaOrb(x,y,r,phase){
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter'
  bloom(0,0,r*2.7,'#0642ff',.85)
  for(let i=0;i<5;i++){
    orbit(r*(.55+i*.12),phase+i,phase+i+5.6,i%2?'#4fb8ff':'#2454ff',1.8)
  }
  ctx.rotate(phase)
  nova(0,0,r*1.28,'#1775ff');nova(0,0,r*.66,'#fff')
  bloom(0,0,r,'#77caff')
  ctx.restore()
}
function cannon(remote){
  const t=time*.74
  ctx.save()
  ctx.translate(0,-188+Math.cos(t*2)*8)
  ctx.rotate(.29+Math.sin(t)*.036)
  const blue='#0854ff',ice='#89e7ff'
  for(let i=0;i<12;i++){
    bloom(-210+i*37,Math.sin(t*2+i*14)*24,64+i%4*22,'#003bff',.54)
  }
  function armor(fill,edge,...points){
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1.5;ctx.stroke()
  }
  const metal=ctx.createLinearGradient(0,-52,0,55)
  ;['#050826','#152452','#02031b','#020414','#081444','#030412'].forEach((col,i)=>metal.addColorStop(i/5,col))
  for(let d of [-1,1]){
    ctx.save();ctx.scale(1,d)
    armor('#040827',blue,-79,19,-151,34,-239,99,-153,65,-67,64,2,34)
    armor('#00031a','#15378e',-216,77,-189,26,-100,27,-122,48)
    armor(metal,blue,-214,22,-193,51,-143,62,-88,48,-51,9)
    linePath(blue,2,[-219,77,-132,50,-96,30])
    for(let i=0;i<6;i++)linePath('#163fb7',2,[-170+i*7,48,-163+i*7,36])
    ctx.restore()
  }
  armor(metal,'#07156f',-200,-24,-152,-45,-101,-45,-75,-33,29,-26,86,-4,36,32,-165,38,-211,13)
  armor('#000315','#143791',-182,-27,-38,-21,-17,16,-174,17)
  for(let j=0;j<9;j++)linePath('#0b74ff',1.4,[-187,-17+j*4,-171,-24+j*4])
  for(let i=0;i<6;i++){
    ctx.fillStyle=i%2?'#7adfff':'#1256ff'
    ctx.fillRect(-28,-11+i*4,207,2)
  }
  for(const d of [-1,1]){
    ctx.save();ctx.scale(1,d)
    armor(metal,'#0e30ab',57,11,101,15,122,10,224,13,203,33,112,38,86,26,56,30)
    armor('#00051c','#06166b',88,22,145,25,218,20,174,34,98,36)
    linePath('#1b50ec',1.6,[108,14,145,19,214,17])
    for(let j=0;j<5;j++)linePath('#1343a9',1,[172+j*6,20,169+j*6,25])
    ctx.restore()
  }
  for(const [x,r] of [[-60,54],[-28,40],[9,66],[55,29],[90,37]]){
    ctx.beginPath();ctx.ellipse(x,0,r*.39,r,0,-1.54,1.54)
    ctx.strokeStyle='#030720';ctx.lineWidth=r*.32;ctx.stroke()
    ctx.strokeStyle='#1133a3';ctx.lineWidth=1.4;ctx.stroke()
  }
  for(let i=0;i<7;i++){
    const x=-55+i*40
    const points=[]
    for(let j=0;j<=9;j++)points.push(x+j*5,Math.sin(6*t+i+j*4)*10+Math.cos(t*4+j)*5)
    linePath('#4ca3ff',2,points)
  }
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<5;i++){
    ctx.beginPath();ctx.ellipse(-10,0,35+i*2,111+i*2,.09,0,tau)
    ctx.strokeStyle=i===2?ice:'#135bff77';ctx.lineWidth=2;ctx.stroke()
  }
  ctx.restore()
  for(let i=0;i<6;i++){
    const phase=t*.64+i*tau/6
    plasmaOrb(-10+39*Math.cos(phase),112*Math.sin(phase),23+6*Math.cos(phase),phase)
  }
  for(let i=0;i<30;i++){
    const angle=i*2.4+t*.6
    const x=Math.cos(angle)*(139+(i%6)*23),y=Math.sin(angle)*(55+i%5*11)
    const radius=2.2+Math.sin(i+t*2)*2
    bloom(x,y,radius*6,blue,.77);nova(x,y,radius*1.6,ice)
  }
  const u=(performance.now()-fired)/1100
  if(!remote&&u<1){
    const thickness=Math.sin(u*Math.PI)*28
    plasmaOrb(222,0,thickness*2,t)
    for(const [col,f] of [['#0930ff88',3],[blue,1.6],[ice,.9],['#fff',.45]])linePath(col,thickness*f,[206,0,2100,0])
  }
  ctx.restore()
}
