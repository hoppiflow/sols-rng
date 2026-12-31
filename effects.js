// Stable motion and silhouette parameters for every entry in the supplied catalogue.
const styles=new Map()
for(const a of AURAS){
  let seed=17
  for(const ch of a.id) seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0
  const rank=Math.min(5,Math.floor(Math.log10(a.chance)/1.7))
  styles.set(a,{seed,rank,radius:36+rank*16+seed%14,spin:(seed%2?1:-1)*(.33+seed%13*.028)})
}
const tau=2*Math.PI
function nova(x,y,r,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(x,y-r*1.6)
  ctx.lineTo(x+r*.21,y-r*.22)
  ctx.lineTo(x+r,y)
  ctx.lineTo(x+r*.21,y+r*.22)
  ctx.lineTo(x,y+r*1.6)
  ctx.lineTo(x-r*.21,y+r*.22)
  ctx.lineTo(x-r,y)
  ctx.lineTo(x-r*.21,y-r*.22)
  ctx.fill()
}
function drawMantle(a){
  const {seed,rank,radius:r,spin}=styles.get(a)
  const t=time*spin,c=a.color,s=a.sec
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  const light=ctx.createRadialGradient(0,-8,0,0,-8,r*1.85)
  light.addColorStop(0,c+'88')
  light.addColorStop(.52,s+'24')
  light.addColorStop(1,s+'00')
  ctx.fillStyle=light
  ctx.fillRect(-2*r,-2*r-8,4*r,4*r)
  if(rank>=2 && !a.pose?.startsWith("wings") && !["clock","gargantua_disk","anchor"].includes(a.prop) && ["techring","rays","pentagram","pillar","orb_top","halo","star"].includes(a.type)){
    drawMagicCircle(0,46,r+12,r*.26,c+'b0',s+'bf',t,rank-2)
    ctx.save()
    ctx.translate(0,-14)
    ctx.rotate(t*.6)
    const n=6+seed%9
    for(let i=0;i<n;i++){
      ctx.rotate(tau/n)
      const reach=r*(1.05+.19*Math.sin(i*3+time*2))
      ctx.fillStyle=i%2?s+'48':c+'57'
      ctx.beginPath()
      ctx.moveTo(-2,-r*.55)
      ctx.lineTo(-5,-r*.85)
      ctx.lineTo(0,-reach)
      ctx.lineTo(5,-r*.85)
      ctx.lineTo(2,-r*.55)
      ctx.fill()
      ctx.strokeStyle=c+'ac'
      ctx.beginPath()
      ctx.arc(0,0,r*.87,0,tau/n*.7)
      ctx.stroke()
      if(rank>=4) nova(0,-reach,3+i%4,'#ffffff')
    }
    ctx.restore()
  }
  if(['blackhole','vortex','eclipse'].includes(a.type)){
    ctx.rotate(-.27)
    for(let i=0;i<14;i++){
      ctx.strokeStyle=(i%2?c:s)+'94'
      ctx.beginPath()
      ctx.ellipse(0,-6,r*.73+i*4,11+i,0,t*4+i,t*4+i+2.6)
      ctx.stroke()
    }
  }else if(['rays','pillar','orb_top','halo'].includes(a.type)){
    for(let i=-rank-2;i<=rank+2;i++){
      const x=i*18,top=-52-(rank+1)*13*(1+Math.cos(i*13+t*3))
      const beam=ctx.createLinearGradient(x,top,x,46)
      beam.addColorStop(0,c+'00')
      beam.addColorStop(.75,s+'50')
      beam.addColorStop(1,c+'09')
      ctx.fillStyle=beam
      ctx.fillRect(x-4,top,8,46-top)
      nova(x,top+14,4,c)
    }
  }
  ctx.restore()
}
function drawMotes(a,front){
  const {seed,rank,radius:r,spin}=styles.get(a)
  const digital=['pixel','glitch','cubes','techring'].includes(a.type)
  const flame=['fire','bleed','dark'].includes(a.type)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  const count=12+rank*7+seed%9
  for(let i=0;i<count;i++){
    const angle=time*spin*(1+i%3)+i*2.4
    if((Math.sin(angle)>0)!==front) continue
    const phase=time*(.21+i%4*.04)+i*.618+seed%7*.1
    const f=phase-Math.floor(phase)
    const x=Math.cos(angle)*r*(.58+i%7*.098)
    const y=45-f*(100+rank*17)+Math.sin(angle)*13
    const size=(2+i%4+rank*.45)*Math.sin(f*Math.PI)
    const color=i%3?a.color:a.sec
    ctx.globalAlpha=.74*Math.sin(f*Math.PI)
    if(digital){
      ctx.fillStyle=color
      ctx.fillRect(x,y,size*2,2)
      ctx.fillRect(x+4,y-4,size,1)
    }else if(flame){
      ctx.fillStyle=color
      ctx.beginPath()
      ctx.ellipse(x,y,size*.6,size*2.3,.3*Math.sin(angle),0,tau)
      ctx.fill()
    }else if(a.type==='petals'||a.id==='natural'){
      ctx.fillStyle=color
      ctx.beginPath()
      ctx.ellipse(x,y,size,size*.46,angle,0,tau)
      ctx.fill()
    }else{
      nova(x,y,size*1.8,color+'55')
      nova(x,y,size,i%3?color:'#ffffff')
    }
  }
  ctx.restore()
}
function drawActor(x,y,a,actor,equipment,name){
  if(a && auraScenes[a.id])return drawFeaturedAura(x,y,a,actor,equipment,name)
  ctx.save()
  ctx.translate(x,y)
  const remote=!!name
  const aegis=a?.id==='aegis'
  const rank=a?styles.get(a).rank:0
  const scale=Math.min(1.34,canvas.height/(aegis?860:740),canvas.width/(aegis?610:510))
  ctx.scale(scale,scale)
  if(a){
    groundSeal(a,remote)
    if(!remote)mist(a)
    energyTrail(a,false)
  }
  if(aegis){
    cannon(remote)
  }else if(a){
    drawMantle(a)
    ctx.save()
    drawSignature(a)
    ctx.restore()
    drawMotes(a,false)
    ctx.save()
    ctx.globalAlpha=.78
    if(a.prop!=="clock" && a.type!=="blackhole" && !["cubes","pixel","glitch"].includes(a.type))drawAuraEffects(0,0,a)
    ctx.restore()
    if(!['clock','gargantua_disk','sword','scythe','staff','trident'].includes(a.prop))drawUniqueProps(0,0,a)
  }
  ctx.save()
  const size=remote?actor.size:potionSize()
  const bodySize=(aegis ? .61 : 1)*(size||1)
  ctx.translate(0,(aegis?26:45)-45*bodySize)
  ctx.scale(bodySize,bodySize)
  if(!view3d.avatar(actor,equipment))drawNoob(0,0,a,actor,equipment)
  ctx.restore()
  if(aegis){
    bloom(0,12,95,'#003bff',.64)
    bloom(0,16,42,'#2264ff',.38)
  }
  if(['sword','scythe','staff','trident'].includes(a?.prop))drawUniqueProps(0,0,a)
  if(a&&!aegis) drawMotes(a,true)
  if(a)energyTrail(a,true)
  const top=Math.max(54-(name?actor.y*canvas.height/.8:y)/scale,aegis?-42:a?-82-rank*16:-60)
  ctx.textAlign='center'
  ctx.lineWidth=4
  ctx.strokeStyle='#050914'
  ctx.lineJoin='round'
  function caption(value,y,font,color){
    ctx.font=font
    ctx.fillStyle=color
    ctx.strokeText(value,0,y,285)
    ctx.fillText(value,0,y,285)
  }
  if(a&&!cutscene){
    ctx.shadowColor=a.color
    ctx.shadowBlur=8
    caption(a.name,top,auraFont(a).replace(/[0-9.]+em/,(17+rank*1.6)+'px'),a.color)
    ctx.shadowBlur=0
    caption('1 in '+format(a.chance),top-26,'14px Goldman',aegis?'#76aeff':'#e0eaff')
  }
  if(name) caption(name,top-(a?39:0),'bold 14px Goldman','#81f7de')
  ctx.restore()
}

// Large silhouettes replace the shared circular ornament for these families.
function wingFan(a,y){
  const angel=a.pose==='wings_angel',devil=a.pose==='wings_devil'
  const {rank,seed}=styles.get(a)
  const rows=rank>=4?3:2
  const base=a.id==='archangel'?'#ffcd57':a.color
  for(const d of [-1,1]){
    ctx.save()
    ctx.translate(9*d,y-13)
    ctx.scale(d,1)
    for(let j=rows-1;j>=0;j--){
      const length=(58+rank*26)*(1-j*.16)
      ctx.save()
      ctx.rotate(-.8+j*.56+.1*Math.sin(time*1.6+j))
      const fill=ctx.createLinearGradient(0,0,length,0)
      fill.addColorStop(0,base+'22')
      fill.addColorStop(.58,angel?'#fffffff2':a.sec+'cc')
      fill.addColorStop(1,base)
      for(let i=0;i<8;i++){
        const end=length*(1-i*.061)+Math.sin(seed+i+time*2)*4
        const rise=(devil?46:24)+Math.cos(time*1.7+j)*6
        ctx.fillStyle=fill
        ctx.strokeStyle=angel?'#fffbd9cc':base+'ca'
        ctx.lineWidth=1.1
        ctx.beginPath()
        ctx.moveTo(0,0)
        ctx.quadraticCurveTo(end*.48,-rise,end,-rise*.54)
        if(devil)ctx.quadraticCurveTo(end*.56,-rise*.9,end*.64,12)
        else ctx.quadraticCurveTo(end*.76,5,end*.39,3)
        ctx.lineTo(0,6)
        ctx.fill()
        ctx.stroke()
        if(i%3===0)nova(end,-rise*.54,3+Math.sin(time*3+i),angel?'white':base)
        ctx.rotate(.088)
      }
      ctx.restore()
    }
    ctx.restore()
  }
  if(angel){
    ctx.save()
    ctx.translate(0,y-68)
    ctx.shadowBlur=10
    ctx.strokeStyle=ctx.shadowColor=base
    ctx.lineWidth=2.5
    for(let i=0;i<2;i++){
      ctx.beginPath()
      ctx.ellipse(0,-i*8,32-i*10,6-i,0,0,tau)
      ctx.stroke()
    }
    nova(0,-14,8,'white')
    ctx.restore()
  }
}
function clockFace(a){
  const angle=time*(a.id==='overture' ? .38 : -.38)
  ctx.save()
  ctx.translate(0,-13)
  ctx.fillStyle='#06132edd'
  ctx.beginPath();ctx.arc(0,0,111,0,tau);ctx.fill()
  ctx.shadowColor=a.color
  ctx.shadowBlur=10
  for(const r of [72,78,104,111,121]){
    ctx.strokeStyle=r===111?'white':a.color
    ctx.lineWidth=r===111?3:1.6
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()
  }
  ctx.shadowBlur=0
  ctx.textAlign='center'
  ctx.font='bold 17px Georgia'
  const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<60;i++){
    ctx.fillStyle=i%5?a.color:'#fff'
    ctx.fillRect(-1,-120,2,i%5?4:9)
    if(i%5===0){
      ctx.fillText(nums[i/5],0,-85)
      nova(0,-123,4,a.sec)
    }
    ctx.rotate(tau/60)
  }
  for(const rate of [1,6,.1]){
    ctx.save()
    ctx.rotate(angle*rate)
    ctx.fillStyle=rate===1?a.color:'#fff'
    const len=rate===6?100:rate===1?73:55
    ctx.beginPath();ctx.moveTo(-2,24);ctx.lineTo(-4,-len+14);ctx.lineTo(0,-len)
    ctx.lineTo(4,-len+14);ctx.lineTo(2,24);ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
function singularity(a){
  ctx.save()
  const r=a.id==='gargantua'?68:48
  ctx.translate(0,-46)
  ctx.rotate(-.22)
  const light=ctx.createRadialGradient(0,0,r*.87,0,0,r*1.72)
  light.addColorStop(0,'#fff')
  light.addColorStop(.18,a.color)
  light.addColorStop(1,a.color+'00')
  ctx.fillStyle=light
  ctx.fillRect(-2*r,-2*r,r*4,r*4)
  ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle='#010106';ctx.fill()
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<36;i++){
    const u=i/36,phase=time*(.45+u)+i*1.6
    ctx.strokeStyle=i%3?a.color:a.sec
    ctx.globalAlpha=.18+.67*(1-u)
    ctx.lineWidth=1.6
    ctx.beginPath()
    ctx.ellipse(0,0,r*(1.16+1.81*u),r*(.09+.21*u),0,0,Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0,0,r*(1+u*.36),Math.PI+.09,tau-.09)
    ctx.stroke()
    nova(Math.cos(phase)*r*2.7,Math.sin(phase)*r*.29,2.4,'white')
  }
  ctx.restore()
  const disk=ctx.createLinearGradient(-r*3,0,r*3,0)
  ;[a.color+'00',a.color,'white',a.color,a.color+'00'].forEach((v,i)=>disk.addColorStop(i/4,v))
  ctx.fillStyle=disk
  ctx.beginPath();ctx.ellipse(0,4,r*3,6,0,0,tau);ctx.fill()
  ctx.restore()
}
function drawSignature(a){
  const {seed,rank}=styles.get(a)
  if(a.prop==='clock')return clockFace(a)
  if(a.type==='blackhole')return singularity(a)
  if(a.id.startsWith('chromatic')||a.id==='symphony'){
    for(let i=0;i<55;i++){
      const x=(i-27)*6,h=20+Math.abs(Math.sin(i*.37+time*2)*Math.cos(i*.12-time))*97
      const color=a.id==='symphony'?a.sec:'hsl('+((i*7+time*32)%360)+' 100% 72%)'
      ctx.fillStyle=color
      ctx.globalAlpha=.7
      ctx.fillRect(x,33-h,3,h)
      if(i%6===0){ctx.font='22px Georgia';ctx.fillText('♫',x,18-h)}
    }
  }else if(['cubes','pixel','glitch'].includes(a.type)){
    ctx.font='bold 12px Consolas'
    for(let i=0;i<12+rank*3;i++){
      const x=(i-6-rank*1.5)*11
      const y=(time*48+i*47)%172-124
      for(let j=0;j<6;j++){
        ctx.fillStyle=j?a.color:'#fff'
        ctx.globalAlpha=(6-j)/8
        ctx.fillText((seed+i*17+j+Math.floor(time*6))%2,x,y-j*12)
      }
    }
  }else if(a.type==='crystal'||a.type==='spikes'){
    for(let d of [-1,1])for(let i=0;i<4;i++){
      const x=d*(32+i*18),y=30-i*9+Math.sin(i+time*2)*6
      draw3DCrystal(x,y,9+rank*2+i*2,a.color,a.sec,d*(i+1)*.14)
    }
  }else if(a.type==='wave'||a.type==='tornado'||a.prop==='anchor'){
    for(let d of [-1,1])for(let i=0;i<18;i++){
      const h=rank*18+18+i*2+Math.sin(time*2+i*.18)*16
      const x=56+rank*12+i*2
      ctx.strokeStyle=i%3?a.color:a.sec
      ctx.globalAlpha=.65-i*.022
      ctx.lineWidth=3
      ctx.beginPath();ctx.moveTo(0,46)
      ctx.bezierCurveTo(d*x,68,d*x*1.4,-h,d*x*.64,-h*.64)
      ctx.quadraticCurveTo(d*x*.4,-h*.45,d*x*.62,-h*.3)
      ctx.stroke()
    }
  }else if(a.type==='fire'||a.type==='bleed'||a.type==='dark'){
    for(let i=0;i<17;i++){
      const x=(i-8)*(5+rank*1.8),h=(38+rank*20)*(1+.3*Math.sin(i+time*4))
      const grad=ctx.createLinearGradient(x,43,x,43-h)
      grad.addColorStop(0,a.sec+'c0');grad.addColorStop(1,a.color+'20')
      ctx.fillStyle=grad
      ctx.beginPath();ctx.moveTo(x-15,44)
      ctx.quadraticCurveTo(x+15,18,x+22*Math.sin(i+time*3),43-h)
      ctx.quadraticCurveTo(x,10,x+14,44);ctx.fill()
    }
  }
}
