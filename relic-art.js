// Both relics are painted in the same local coordinates as the featured avatar.
function drawRelicArt(a,x,y,scale){
  const t=time/1.8, tau=Math.PI*2, sun=a.id==='neferkhaf'
  const gold='#ffd26c',jade='#59fffa',red='#ff1749',ivory='#fff1bc',dark='#080c22'
  const ink=sun?gold:red,light=sun?ivory:'#ffd3ca'
  function shape(fill,stroke,...p){
    ctx.beginPath()
    ctx.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
    ctx.closePath()
    ctx.fillStyle=fill;ctx.fill()
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}
  }
  function oval(cx,cy,w,h,fill,edge,width=1){
    ctx.beginPath();ctx.ellipse(cx,cy,w,h,0,0,tau)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
  }
  function bloom(cx,cy,w,h,col){
    ctx.save()
    ctx.translate(cx,cy);ctx.scale(w,h)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  function mirrored(draw){
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);draw(d);ctx.restore()
    }
  }
  ctx.save()
  ctx.translate(x,y);ctx.scale(scale,scale)
  ctx.lineJoin='round'
  bloom(0,-95,310,242,sun?'#07142dfc':'#17001efd')
  bloom(0,34,245,65,ink+'af')
  oval(0,34,183,36,sun?'#060d20d9':'#190116db',ink,2)
  ctx.save()
  ctx.translate(0,34);ctx.scale(1,.2);ctx.rotate(t*.27)
  for(const r of [74,108,151,192])oval(0,0,r,r,null,r===108?light:ink,2)
  for(let i=0;i<36;i++){
    ctx.rotate(tau/36)
    shape(i%3?ink:light,null,0,151,3,162,0,i%3?174:202,-3,162)
    if(i%6===0)linePath(ink,1.8,[0,146,126,-73,-126,-73,0,146])
  }
  ctx.restore()
  bloom(0,32,93,15,light)
  ctx.save()
  ctx.translate(0,-176+Math.sin(t*1.6)*5)
  if(sun){
    // Gilded solar shrine, lapis feather inlays and a jackal death mask.
    const gild=ctx.createLinearGradient(0,-110,0,92)
    ;['#fffbd1','#db8629','#fff3ae','#ab5718','#ffdf74'].forEach((v,i)=>gild.addColorStop(i/4,v))
    bloom(0,0,205,185,'#ffb517bd')
    shape('#0d1737ac',gold,-174,160,0,-132,174,160)
    shape('#38467299',null,0,-132,0,160,174,160)
    oval(0,0,90,90,'#241738',gold,3)
    oval(0,0,83,83,'#d2771e',ivory)
    bloom(0,-12,82,82,'#fffaae')
    ctx.save();ctx.rotate(t*.14)
    for(let i=0;i<48;i++){
      ctx.rotate(tau/48)
      shape(i%3?gold:ivory,null,-2,-94,0,i%3?-102:-118,2,-94)
    }
    ctx.restore()
    mirrored(()=>{
      // Tapered stone obelisks with inset ankh, reeds and water glyphs.
      ctx.save();ctx.translate(162,0)
      shape(dark,gold,-13,195,-8,17,0,-10,8,17,13,195)
      shape(gild,null,-8,17,0,-10,8,17)
      shape('#bf8a43',null,8,17,13,195,5,195)
      for(let j=0;j<4;j++){
        const py=56+j*32
        oval(0,py,3,5,null,gold)
        linePath(gold,1.5,[0,py+5,0,py+15])
        linePath(gold,1.4,[-5,py+7,5,py+7])
        linePath(jade,1,[-6,py+21,-3,py+18,0,py+21,3,py+18,6,py+21])
      }
      shape(gild,dark,-19,198,-14,185,14,185,19,198)
      bloom(0,0,35,55,'#16ffe099')
      nova(0,-9,7,jade)
      ctx.restore()
      ctx.save();ctx.rotate(.045*Math.sin(t*2))
      for(let i=10;i>=0;i--){
        const r=268-i*12,h=-96+i*18
        shape(gild,dark,22,10,109,-26+i*7,r,h,r-32,h+27,96,11+i*6)
        shape(i%2?'#105975':'#12264b',null,65,12,107,-20+i*7,r-11,h+7,r-39,h+22)
        linePath(i%3?gold:jade,1,[75,14,118,-9+i*7,r-22,h+12])
      }
      ctx.restore()
      shape(dark,gold,0,-30,49,-16,75,81,20,65)
      for(let j=0;j<8;j++)linePath(gold,3,[22,1+j*8,49+j*3,-3+j*9])
      shape('#080a1b',gold,13,-21,44,-105,47,-50,33,-7)
      shape('#624241',null,23,-25,41,-88,36,-38)
    })
    shape(dark,gold,-44,-14,-21,-39,21,-39,44,-14,21,26,10,61,-10,61,-21,26)
    mirrored(()=>{
      shape('#293954',null,0,-29,39,-13,17,20,9,47)
      shape(jade,null,9,0,35,-11,25,0,13,6)
      bloom(21,-2,32,10,'#43ffffbb')
    })
    shape('#05071b',gold,-12,49,12,49,7,60,-7,60)
    shape(ivory,gold,-23,-24,0,-34,23,-24,0,-16)
    oval(0,-25,7,8,dark,jade,2)
    nova(0,-25,3,ivory)
    shape(jade,gold,-11,70,0,61,11,70,0,87)
  }else{
    // Eclipsed moon split by deep radial faults. Offset each plate independently.
    bloom(0,0,216,180,'#ff003ec9')
    mirrored(d=>{
      for(let k=0;k<3;k++){
        ctx.save()
        ctx.translate(144+39*k,194);ctx.rotate(.11+k*.062)
        const h=161-33*k+10*Math.sin(t+k*d)
        shape('#130721',red,-11,0,-7,-h,5,-h-33,11,0)
        shape('#a30736',null,5,-h-33,11,0,4,-21,-1,-h)
        linePath('#ff9e92',1,[0,-h+57,0,-h])
        nova(0,-h,5,red)
        ctx.restore()
      }
      for(let j=0;j<4;j++){
        const wave=30*Math.sin(t*1.7+j+d)
        ctx.beginPath();ctx.moveTo(20,206)
        ctx.bezierCurveTo(155,162+wave,275-j*24,211,197+wave,69-j*31)
        ctx.bezierCurveTo(154,-27,292-j*28,2,237-j*22,-85+wave)
        ctx.strokeStyle='#430527';ctx.lineWidth=8-j;ctx.stroke()
        ctx.strokeStyle=j%2?red:'#ff8391';ctx.lineWidth=2;ctx.stroke()
      }
    })
    oval(0,0,95,95,'#200016',red,6)
    ctx.save();ctx.rotate(.1*Math.sin(t))
    for(let i=0;i<14;i++){
      ctx.save();ctx.rotate(tau*i/14)
      ctx.translate(0,-6-4*Math.sin(2*t+i*7))
      shape(i%2?'#7b031e':'#ac062a','#ff5e65',0,0,-6,-37,-20,-52,-20,-87,0,-91,20,-87,14,-49,17,-33)
      shape('#f92a43',null,-20,-87,0,-91,20,-87,10,-84,1,-74)
      ctx.restore()
    }
    ctx.restore()
    bloom(0,0,85,85,'#ff8b67')
    oval(0,-8,65,65,'#09010f','#ffe6c7',2)
    oval(0,-8,69,69,null,'#ff5128',3)
    bloom(0,57,95,9,'#ff5245')
    nova(0,57,13,ivory)
    ctx.save();ctx.rotate(-.16*t)
    for(let j=0;j<7;j++){
      ctx.rotate(tau/7)
      const r=116+8*Math.sin(t*1.8+j)
      shape('#2c0329',red,-30,-r+18,-8,-r-6,29,-r-8,71,-r+13,29,-r+4,3,-r+17,-9,-r+35,-9,-r+8)
      shape('#ff4761',null,-30,-r+18,-8,-r-6,29,-r-8,71,-r+13,24,-r-2,0,-r)
      nova(29,-r-8,4,light)
    }
    ctx.restore()
  }
  ctx.restore()
  for(let i=0;i<66;i++){
    const u=(t*(.09+.02*(i%5))+i*.618)%1
    const px=Math.sin(i*37.6)*255+12*Math.sin(i+t*2),py=50-u*325
    ctx.globalAlpha=Math.sin(u*Math.PI)
    if(i%5===0)nova(px,py,2+i%4,light)
    else shape(i%3?ink:light,null,px-2,py,px+2,py-5,px+1,py+4)
  }
  ctx.restore()
}
