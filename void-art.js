// Potion-exclusive scenes. Coordinates are relative to the avatar's chest.
function drawVoidArt(a,x,y,scale,front=false,remote=false){
  const memory=a.id==='memory',t=time/1.8
  const {sin,cos}=Math
  const ice=memory?'#b8efff':'#e08aff',accent=memory?'#8976ff':'#8c21ff'
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  ctx.lineJoin='round'
  function ring(cx,cy,w,h,c,l=1,r=0,start=0,end=tau){
    ctx.beginPath()
    ctx.ellipse(cx,cy,w,h,r,start,end)
    ctx.strokeStyle=c;ctx.lineWidth=l;ctx.stroke()
  }
  function face(c,...pts){
    ctx.beginPath()
    for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
    ctx.closePath();ctx.fillStyle=c;ctx.fill()
  }
  function gem(cx,cy,r,w,h,bright){
    ctx.save()
    ctx.translate(cx,cy);ctx.rotate(r)
    face(bright?'#fafbff':'#0a0224',0,-h,w,0,0,h*.53,-w,0)
    face(bright?'#af9aff':'#481292',0,-h,w,0,-w*.22,h*.12)
    face(bright?'#7154ce':'#240742',0,h*.53,w,0,-w*.22,h*.12)
    linePath(bright?'#ffffff':ice,1,[-w,0,0,-h,w,0])
    ctx.restore()
  }
  function light(cx,cy,s){
    bloom(cx,cy,s*4,ice,.7)
    nova(cx,cy,s,'#ffffff')
  }
  // Orbital floor, with its front edge crossing in front of the avatar.
  const floor=front?0:Math.PI
  if(!front){
    ctx.save();ctx.translate(0,39);ctx.scale(1,.27)
    bloom(0,0,254,accent,.88)
    ctx.fillStyle=memory?'#462c9866':'#090017d9'
    ctx.beginPath();ctx.arc(0,0,168,0,tau);ctx.fill()
    ctx.restore()
    bloom(0,-95,210,accent,.35)
  }
  for(const r of [112,156,161,188])ring(0,39,r,r*.25,ice+'aa',r===156?2:1,0,floor,floor+Math.PI)
  for(let i=0;i<36;i++){
    const p=t*.36+i*tau/36
    if((sin(p)>0)!==front)continue
    const px=177*cos(p),py=39+44*sin(p)
    if(i%6===0)light(px,py,6)
    else linePath(ice,1,[px,py,px*1.04,39+46*sin(p)])
  }
  if(!front&&memory){
    // Broken wings made of mirror blades, each flexing at a shared hinge.
    for(const d of [-1,1]){
      ctx.save()
      ctx.scale(d,1)
      ctx.translate(15,-9)
      ctx.rotate(.055*sin(t*1.3))
      bloom(115,-86,123,'#9b81ff',.6)
      for(let i=0;i<9;i++){
        const bx=12+i*7,by=-10-i*7
        const ex=131+i*19-i*i*1.2,ey=27-i*16-i*i*1.52+sin(t*1.7+i*.44)*7
        const mx=bx+(ex-bx)*.58,my=by+(ey-by)*.58
        face('#9584ff77',bx,by,mx-8,my-15,ex,ey,mx+9,my+12)
        face('#e8faff',bx,by,mx-8,my-15,mx,my)
        face('#7866ba',bx,by,mx,my,mx+9,my+12)
        face('#c9cdff',mx-5,my-10,ex,ey,mx+8,my+9)
        linePath('#ffffff',1.6,[bx,by,mx-8,my-15,ex,ey])
        linePath('#afffff',1,[mx,my,ex,ey])
        if(i%2===0){
          gem(ex+15,ey-9+5*sin(t+i),1.2-i*.09,5,16,true)
          light(mx,my,5)
        }
      }
      for(let i=0;i<5;i++)gem(13+i*19,-24-i*15,.61,9,38+i*5,true)
      ctx.restore()
    }
    const cy=-164+6*sin(1.7*t)
    bloom(0,cy,106,'#a5cbff',.82)
    for(let i=0;i<3;i++){
      const r=51+i*8
      for(let j=0;j<6;j++){
        const p=j*tau/6+t*(i===1?-.36:.24)
        ring(0,cy,r,r,i===1?'#ffffff':'#baa8ff',i+1,0,p,p+.91)
        if(i===2)light(r*cos(p),cy+r*sin(p),4)
      }
    }
    ring(0,cy,93,15,'#dbfbff',1,-.28)
    gem(0,cy+9,.07*sin(t),22,64,true)
    for(const d of [-1,1])gem(31*d,cy+6,d*.33,8,26,true)
    light(0,cy,13)
    for(let j=0;j<3;j++){
      const pts=[]
      for(let k=-30;k<=30;k++)pts.push(k*7,cy+15*sin(k*.18+t+j*.17)+k*k*.16+j*4)
      linePath('#f8ffffad',1,pts)
    }
  }else if(!front){
    const cy=-176+5*cos(1.5*t)
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1)
      // Floating, split basalt pillars. Their inner edges face the singularity.
      for(let i=0;i<3;i++){
        ctx.save()
        ctx.translate(107+i*48,16-i*17+10*sin(t*1.45+i+d))
        ctx.rotate(.12+i*.105)
        const h=94+58*(i%2)
        face('#090316',-15,0,-15,-h,5,-h-24,18,-h+6,17,-20)
        face('#36125c',-15,0,-15,-h,5,-h-24,-6,-h+7,-7,-13)
        linePath(ice,2,[-15,0,-15,-h,5,-h-24])
        for(let j=0;j<3;j++){
          const v=-h+17*j
          linePath('#b152ff',1,[-14,v,1,v+10,15,v-1])
        }
        gem(3,-h-43+4*cos(t*2+i),.06,8,21,false)
        ctx.restore()
      }
      ctx.restore()
    }
    ctx.save();ctx.translate(0,cy)
    bloom(0,0,183,'#7000ff',.99)
    for(let i=0;i<14;i++){
      const p=i*tau/14+.17*sin(t*.4)
      ctx.save();ctx.rotate(p)
      const reach=105+36*(1+sin(i*41+t*.83))
      face('#13031aab',58,-17,reach,-28,90,2,147,19,70,10)
      linePath('#c273ff99',1,[58,-17,reach,-28,90,2,147,19])
      if(i%2===0){
        const bolt=[57,0]
        for(let j=1;j<=9;j++)bolt.push(57+13*j,16*sin(j*19.7+i+Math.floor(t*8)*3)*sin(j*.32))
        linePath('#9415ffa0',5,bolt)
        linePath('#f6cbff',1.2,bolt)
      }
      ctx.restore()
    }
    for(let i=0;i<9;i++){
      const p=t*(i%2?1:-1)+i*2.83,r=72+i*3
      ring(0,0,r,r,ice+'bc',1+i%3,0,p,p+.94)
    }
    const r=64+3*sin(t*2)
    const core=ctx.createRadialGradient(0,0,4,0,0,r)
    core.addColorStop(0,'#000000');core.addColorStop(.8,'#080017');core.addColorStop(.95,'#51129b');core.addColorStop(1,'#ffecff')
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=core;ctx.fill()
    ring(0,0,r,r,'#ffffff',1.8)
    for(const d of [-1,1]){
      ring(0,0,108,20,'#a15aff',1,d*.4,0,Math.PI)
      light(d*r,0,9)
    }
    nova(0,0,25,'#8223ff')
    light(0,0,13)
    ctx.restore()
  }
  const count=remote?14:38
  for(let i=0;i<count;i++){
    const p=i*2.4+t*.38
    if((sin(p)>.7)!==front)continue
    const u=(i*.618+t*.13)%1
    const px=(103+119*u)*cos(p),py=33-275*u+32*sin(p)
    if(i%4===0)gem(px,py,p+t,3+3*u,8+14*u,memory)
    else nova(px,py,1+3*sin(u*Math.PI),i%2?ice:'#ffffff')
  }
  ctx.restore()
}
