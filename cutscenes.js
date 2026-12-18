// A roll is committed before the cinematic starts. A preview never calls the roll path.
let cutscene=null
const openingTiers=['Epic','Unique','Legendary','Mythic','Exalted','Glorious','Transcendent']
let chimeContext
function enableChimes(){
  if(!byId('chimes').checked||!window.AudioContext)return
  try{
    chimeContext??=new AudioContext()
    if(chimeContext.state==='suspended')chimeContext.resume().catch(()=>{})
  }catch{ /* Sound is optional. */ }
}
function playChimes(scene){
  if(!chimeContext||!byId('chimes').checked||chimeContext.state!=='running')return
  const c=chimeContext,now=c.currentTime,len=scene.duration/1000
  const out=scene.volume=c.createGain()
  out.gain.value=.085
  out.connect(c.destination)
  const root=110*2**((styles.get(scene.a).seed%8)/12)
  function tone(offset,length,from,to,level){
    const o=c.createOscillator(),gain=c.createGain(),start=now+offset
    o.frequency.setValueAtTime(from,start)
    o.frequency.exponentialRampToValueAtTime(to,start+length)
    gain.gain.setValueAtTime(0,start)
    gain.gain.linearRampToValueAtTime(level,start+Math.min(.055,length*.18))
    gain.gain.exponentialRampToValueAtTime(.0001,start+length)
    o.connect(gain);gain.connect(out)
    o.start(start);o.stop(start+length)
  }
  if(!scene.reduced){
    tone(0,len*.52,root*.5,root*2,.64)
    for(let i=0;i<4+scene.tier;i++)tone(.06+i*len*.037,len*.24,root*(1.5+i*.5),root*(1.5+i*.5),.32)
  }
  const reveal=scene.reduced?0:len*.455
  for(const [i,m] of [1,1.5,2,2.5,3,4].entries())tone(reveal+i*.05,len*.46,root*m,root*m,.74-i*.1)
}
function initCutscenes(){
  try{
    byId('chimes').checked=localStorage.getItem('orbit.chimes')!=='off'
  }catch{}
  byId('chimes').onchange=()=>{
    enableChimes()
    try{localStorage.setItem('orbit.chimes',byId('chimes').checked?'on':'off')}catch{}
  }
  window.addEventListener('pointerdown',enableChimes,{passive:true})
  window.addEventListener('keydown',enableChimes)
}
function beginCutscene(a,preview=false){
  if(cutscene)return
  const tier=[10000,99999,999999,10000000,99999999,999999999].filter(min=>a.chance>=min).length
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const start=performance.now(),duration=reduced?1900:2450+520*tier
  cutscene={a,preview,start,duration,end:start+duration,tier,reduced}
  Object.keys(keys).forEach(key=>keys[key]=false)
  player.moving=false
  byId('reveal').hidden=true
  byId('skipScene').hidden=false
  document.body.classList.add('cinema')
  document.activeElement?.blur()
  playChimes(cutscene)
}
function endCutscene(){
  if(!cutscene)return
  if(cutscene.volume){
    const volume=cutscene.volume
    volume.gain.setTargetAtTime(0,chimeContext.currentTime,.01)
    setTimeout(()=>volume.disconnect(),90)
  }
  cutscene=null
  byId('skipScene').hidden=true
  document.body.classList.remove('cinema')
}
function easeScene(u){
  const v=Math.max(0,Math.min(1,u))
  return v*v*(3-2*v)
}
function starBurst(r,points,angle,color){
  ctx.save()
  ctx.rotate(angle)
  ctx.beginPath()
  for(let i=0;i<points*2;i++){
    const theta=i*Math.PI/points
    const radius=r*(i%2 ? .13 : i%4&&points>4 ? .55 : 1)
    ctx.lineTo(Math.cos(theta)*radius,Math.sin(theta)*radius)
  }
  ctx.closePath()
  ctx.fillStyle=color
  ctx.fill()
  ctx.restore()
}
function drawCutscene(now){
  const {a,start,duration,tier,reduced,preview}=cutscene
  const u=Math.max(0,Math.min(1,(now-start)/duration))
  const w=canvas.width,h=canvas.height,R=Math.min(w,h)
  const primary=sceneStyles[a.id]?.glow||a.color,light=sceneStyles[a.id]?.color||a.sec
  const seed=styles.get(a).seed
  const approach=easeScene(u/.39)
  const burst=easeScene((u-.38)/.16)
  const reveal=reduced?1:easeScene((u-.45)/.15)
  const shine=reduced?0:Math.pow(Math.max(0,1-Math.abs(u-.448)/.105),2)
  const t=reduced ? .7 : u
  ctx.save()
  ctx.fillStyle='#010207'
  ctx.fillRect(0,0,w,h)
  ctx.save()
  ctx.translate(w*.5,h*(.47+.035*reveal))
  bloom(0,0,R*(.25+.54*approach),primary,.24+shine*.45)
  const stars=76+tier*28
  for(let i=0;i<stars;i++){
    const theta=i*2.39996+seed%9+.085*t
    const radius=(.025+(i*.618034)%1)*Math.max(w,h)*.69
    const d=radius*(reduced?1:1-.79*approach+1.23*burst)
    const head=d+radius*(reduced?0:.05*Math.sin(approach*Math.PI)+.28*Math.sin(burst*Math.PI))
    const dx=Math.cos(theta),dy=Math.sin(theta)
    const color=i%4?primary:light
    ctx.globalAlpha=.35+.33*Math.sin(i+12*t)
    linePath(color,.6+i%3*.55,[dx*d,dy*d,dx*head,dy*head])
    nova(dx*head,dy*head,.8+i%4*.52,i%3?color:'#ffffff')
  }
  ctx.globalAlpha=1
  if(!reduced&&u<.65){
    const size=R*(.04+approach*.23+burst*.47)
    ctx.save()
    ctx.globalAlpha=1-reveal
    ctx.globalCompositeOperation='lighter'
    ctx.rotate(t*1.1)
    for(let i=0;i<1+tier;i++){
      const radius=size*(1+.115*i)
      ctx.rotate((i%2?-1:1)*t*2)
      ctx.setLineDash(i%2?[2,8]:[radius*.45,10,3,7])
      orbit(radius,0,tau,primary+'77',1.5)
      ctx.setLineDash([])
      for(let j=0;j<4;j++){
        ctx.rotate(Math.PI/2)
        nova(radius,0,3+i,light)
        bloom(radius,0,20,primary,.7)
      }
    }
    ctx.restore()
    const shrink=1-.42*easeScene((u-.29)/.09)
    const star=R*(.02+.18*approach+.55*burst)*shrink
    const points=[4,4,4,8,8,12,16][tier]
    const angle=Math.PI*(1-approach)*(tier+1)+Math.PI*burst*.38
    ctx.save()
    ctx.globalAlpha=1-reveal
    for(let i=0;i<tier+2;i++){
      ctx.rotate(t*.63)
      starBurst(star*(1+i*.36),points,angle+i*.3,primary+'24')
    }
    bloom(0,0,star*1.7,primary,.94)
    starBurst(star*1.4,points,angle,light)
    starBurst(star*1.2,points,angle,'#ffffff')
    bloom(0,0,star*.61,'#ffffff')
    ctx.scale(1,.018)
    bloom(0,0,w*(.1+.45*approach),light,.88)
    ctx.restore()
  }
  ctx.restore()
  if(reveal>0){
    // Wide crossing rays and an expanding shockwave lead into the live aura renderer.
    ctx.save()
    ctx.translate(w*.5,h*.5)
    ctx.globalAlpha=reveal*.24
    for(let j=0;j<24;j++){
      ctx.rotate(tau/24)
      starBurst(R*(.32+.14*Math.sin(seed+j*5+t*2)),4,t*.08,primary+'12')
    }
    ctx.globalAlpha=1
    if(!reduced){
      const wave=easeScene((u-.45)/.33)
      orbit(R*wave*.65,0,tau,light,Math.max(.1,6*(1-wave)))
      const zoom=.78+.22*easeScene((u-.45)/.22)
      ctx.scale(zoom,zoom)
    }
    ctx.translate(-w*.5,-h*.5)
    const imageY=auraScenes[a.id]||a.id==='aegis' ? .576 : .495
    drawActor(w*.5,h*imageY,a,player,gear)
    ctx.restore()
    const panel=ctx.createLinearGradient(0,.66*h,0,h)
    panel.addColorStop(0,'#00000000')
    panel.addColorStop(.55,'#02040ade')
    panel.addColorStop(1,'#000000')
    ctx.fillStyle=panel;ctx.fillRect(0,.66*h,w,.34*h)
    ctx.save()
    ctx.translate(w/2,h*.85+R*.035*(1-reveal))
    ctx.globalAlpha=reveal
    ctx.textAlign='center'
    const titleSize=Math.min(62,Math.max(23,R*.069))
    const captionSize=Math.min(18,Math.max(12,R*.021))
    ctx.font=captionSize+'px Goldman'
    ctx.fillStyle='#ffffff'
    ctx.fillText((preview?'PREVIEW':'YOU FOUND')+'   /   '+openingTiers[tier].toUpperCase(),0,-titleSize*1.08,w*.86)
    ctx.font='bold '+titleSize+'px Goldman'
    ctx.shadowColor=primary;ctx.shadowBlur=22
    const title=ctx.createLinearGradient(0,-titleSize,0,5)
    title.addColorStop(.18,'#ffffff');title.addColorStop(1,primary)
    ctx.fillStyle=title
    ctx.fillText(a.name,0,0,w*.84)
    ctx.shadowBlur=0
    ctx.fillStyle=light
    ctx.font='bold '+captionSize+'px Goldman'
    ctx.fillText('1 in '+format(a.chance),0,captionSize*1.8)
    for(const d of [-1,1]){
      const x=d*Math.min(w*.24,210)
      linePath(primary+'bb',1.5,[d*82,captionSize*1.45,x,captionSize*1.45])
      nova(x,captionSize*1.45,4,light)
    }
    ctx.restore()
  }
  if(shine>0){
    ctx.globalAlpha=shine*.78
    ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
  }
  ctx.globalAlpha=easeScene((u-.94)/.06)
  ctx.fillStyle='#010207';ctx.fillRect(0,0,w,h)
  ctx.restore()
}
