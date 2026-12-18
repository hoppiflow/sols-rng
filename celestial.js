// Coordinates are local to the avatar. Depth-split orbit paths pass behind and in front of it.
;(()=>{
  const {sin,cos,PI}=Math,white='#ffffff',ice='#a9d8ff',violet='#a346ff',gold='#ffac44',blue='#1167ff'
  function place(x,y,angle=0,sx=1,sy=sx){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(sx,sy)
  }
  function poly(fill,...xy){
    ctx.beginPath()
    for(let i=0;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1])
    ctx.closePath()
    ctx.fillStyle=fill
    ctx.fill()
  }
  function band(x,y,x1,y1,...colors){
    const g=ctx.createLinearGradient(x,y,x1,y1)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function disc(r,color){
    ctx.beginPath()
    ctx.arc(0,0,r,0,tau)
    ctx.fillStyle=color
    ctx.fill()
  }
  function ellipse(x,y,w,h,color,line=1,angle=0,start=0,end=tau){
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,angle,start,end)
    ctx.strokeStyle=color
    ctx.lineWidth=line
    ctx.stroke()
  }
  // Procedural cloud alpha, shared across the palettes. No blur filters on moving sprites.
  const clouds=new Map()
  function cloudTexture(color){
    const image=document.createElement('canvas')
    image.width=image.height=144
    const g=image.getContext('2d')
    for(let i=0;i<180;i++){
      const radius=7+16*(.5+.5*cos(i*3.7))
      const x=72+sin(i*17)*49*cos(i*.98),y=72+cos(i*17)*49*cos(i*.98)
      const brush=g.createRadialGradient(x,y,0,x,y,radius)
      brush.addColorStop(0,color+'9a')
      brush.addColorStop(.43,color+'44')
      brush.addColorStop(1,color+'00')
      g.fillStyle=brush
      g.fillRect(x-radius,y-radius,2*radius,2*radius)
    }
    return image
  }
  function fog(t,x,y,rx,ry,c,alpha,count,remote,size=110){
    if(!clouds.has(c))clouds.set(c,cloudTexture(c))
    const texture=clouds.get(c)
    ctx.save()
    if(c!=='#000000')ctx.globalCompositeOperation='lighter'
    const n=remote?Math.ceil(count/3):count
    for(let i=0;i<n;i++){
      const a=i*tau/n+t*.24
      const w=size*(1+.18*sin(i*31+t))
      ctx.globalAlpha=alpha*(.8+.2*cos(i*7+t*2))
      place(x+rx*cos(a),y+ry*sin(a)+7*sin(i*2-t*1.6),a*1.2+t*.1)
      ctx.drawImage(texture,-w*.5,-w*.5,w,w)
      ctx.restore()
    }
    ctx.restore()
  }
  function glint(x,y,r,c,width=1){
    bloom(x,y,r*3.4,c,.8)
    place(x,y)
    poly(c+'96',-r*width*4,0,0,-r*.15,r*width*4,0,0,r*.15)
    poly(white,-r*width*2.7,0,-r*.14,-r*.14,0,-r*1.7,r*.14,-r*.14,r*width*2.7,0,r*.14,r*.14,0,r*1.7,-r*.14,r*.14)
    ctx.restore()
  }
  function corona(x,y,r,c,t,n){
    place(x,y,t*.24)
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<n;i++){
      ctx.rotate(2.4)
      const len=r*(.62+.31*cos(i*21+t)+.09*sin(i+t*2))
      poly(c+'26',0,-2,len,-len*.045,len,len*.014,0,2)
      if(i%4===0)poly(c+'86',0,-1,len,0,0,1)
    }
    ctx.restore()
    bloom(x,y,r*.92,c,.62)
    bloom(x,y,r*.33,c)
  }
  function motes(t,c,remote,height=305,spread=220){
    for(let i=0;i<(remote?12:52);i++){
      const f=(t*(.092+.015*(i%4))+i*.618)%1
      const x=spread*sin(27*i+t*.09)*(.59+.39*cos(i*7)),y=69-height*f
      const r=sin(PI*f)*(1.5+1.4*cos(t*2+i))
      if(i%8===0)glint(x,y,r*2,c)
      else nova(x,y,r,c)
    }
  }
  function ground(t,c,r,remote){
    place(0,43,0,1,.32)
    bloom(0,0,r*1.46,c,.49)
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<(remote?6:23);i++){
      const a=t*(i%2 ? .93 : -.71)+i*2.4
      orbit(r*(.18+.82*(.5+.5*sin(i*34.8+t*.32))),a,a+1.95,c+'70',i%3?1.5:5)
    }
    ctx.restore()
  }

  function luminosity(t,remote,front){
    const pulse=sin(t*1.9)
    if(front){
      place(0,1,-.12)
      poly('#273451',-107,0,44,-4,120,0,57,6,6,2)
      poly('#e3f3ff',-128,0,20,-3,120,0,24,1)
      linePath('#d5e7ff',2,[-14,0,-3,6,3,-7,15,0,43,-5,62,-4,92,0])
      glint(-87,0,16,ice,1.2)
      ctx.restore()
      glint(0,51,13,ice,2)
      return
    }
    place(0,41,0,1,.22)
    disc(155,'#0c1327db')
    ctx.rotate(t*.32)
    for(let i=0;i<2;i++){ctx.rotate(PI*.25);ctx.strokeStyle='#c2d7ff';ctx.strokeRect(-106,-106,212,212)}
    ctx.restore()
    ground(t,ice,156,remote)
    const y=-142+pulse*5
    fog(t,0,y,151,53,'#79abff',.17,11,remote,147)
    corona(0,y,224,ice,t,remote?9:32)
    place(0,y)
    const metal=band(38,-2,149,-75,'#eef9ff','#415074','#98abd8','#ffffff','#badaff')
    for(const d of [-1,1]){
      place(0,0,0,d,1)
      for(const [angle,sx,sy] of [[-.36,1,1],[.05,.56,.52],[.6,.76,.76]]){
        place(0,0,angle+.032*pulse,sx,sy)
        // Each blade has a split leading edge and a folded, dark underside.
        poly('#17294e',19,-6,57,-27,126,-17,255,-17,166,5,111,8,90,20,47,10)
        poly(metal,21,-8,59,-27,121,-20,263,-18,124,-4,84,-10,66,-16)
        poly('#c6e1ff',48,6,87,-3,133,2,236,-14,150,9,92,20,78,11)
        poly('#344875',55,3,102,4,162,4,95,16)
        poly(white,15,-1,62,-6,101,-3,266,-20,112,1,80,-1)
        linePath(white,1.8,[23,-10,61,-28,118,-19,268,-20,131,5,91,21,76,12,39,9])
        glint(225,-15,9,ice,1.8)
        ctx.restore()
      }
      ctx.restore()
    }
    poly('#24375d',0,-129,14,-53,0,-12,-14,-53)
    poly(white,0,-143,10,-54,0,-24,-10,-54)
    poly('#45537c',0,-97,5,-58,0,-30,-6,-57)
    for(const rot of [0,PI/4]){
      place(0,0,rot)
      ctx.strokeStyle=white;ctx.lineWidth=1.5
      ctx.strokeRect(-20,-20,40,40)
      nova(0,0,26,white)
      ctx.restore()
    }
    glint(0,0,26,ice,2.1)
    ctx.restore()
    motes(t,'#e5f7ff',remote)
  }

  function chromatic_genesis(t,remote,front){
    const c='#7decff'
    if(!front){
      ground(t,c,209,remote)
      fog(t,0,33,166,44,c,.18,12,remote,98)
      // Ascending white prism and its luminous outer edge.
      place(93,-110,.37+.05*sin(t))
      bloom(0,0,142,c,.5)
      poly(c+'5e',-39,-8,2,-158,61,1,-26,170)
      poly(white,-34,3,0,-149,49,-6,-23,154)
      poly('#d1f6ff',-34,3,0,-149,11,12,-23,154)
      glint(-20,94,15,c)
      ctx.restore()
      ellipse(69,-91,189,49,'#aeebff',2,.52+.1*sin(t))
      motes(t,ice,remote,251)
    }
    const start=front?0:PI,end=start+PI
    ellipse(0,39,235,77,'#7beeff66',3,0,start,end)
    for(let n=0;n<3;n++)ellipse(0,36,181+n*3,56+n,'#d7faffbc',1.8,0,start,end)
    for(let j=0;j<90;j++){
      const a=(j*tau/90+t*.12)%tau
      if((a<PI)!==front)continue
      const x=235*cos(a),y=39+77*sin(a)
      if(!remote&&j%3===0)bloom(x,y,11,c,.7)
      poly(white,x-3,y,x,y-3,x+3,y,x,y+3)
    }
    for(const [i,word] of ['KEEP','THAT','WAKE'].entries()){
      const a=t*.3+i*tau/3
      if((sin(a)>0)!==front)continue
      place(195*cos(a),20+69*sin(a),-.4*cos(a))
      ctx.textAlign='center';ctx.font='bold 34px Georgia';ctx.fillStyle='#cef5ffcd'
      ctx.fillText(word,0,0)
      ctx.restore()
    }
    for(let i=0;i<4;i++){
      const a=i*PI/2-.57+t*.91
      if((sin(a)>0)!==front)continue
      place(cos(a)*113,sin(a)*44-27+18*sin(a*3),a*1.6)
      const r=11+4*cos(a)
      bloom(0,0,57,c)
      ctx.fillStyle=white;ctx.fillRect(-r,-r,r*2,r*2)
      ctx.restore()
    }
    if(front)glint(49,39,19,c,.52)
  }

  function starscourge_radiant(t,remote,front){
    if(front){
      glint(0,51,14+2*sin(t*4),ice,2.9)
      return
    }
    ground(t,ice,208,remote)
    for(let j=0;j<6;j++){
      ellipse(0,43,147+j*11,45,'#adddff81',1.4,.15*sin(t+j))
      const a=j*2.4+t*.6
      glint(cos(a)*207,39+51*sin(a),6,ice,1.1)
    }
    place(0,9)
    poly(band(0,-85,0,52,'#efffff00','#eaffff99','#f1feff'),-37,-85,37,-85,10,38,-10,38)
    ctx.restore()
    fog(t,60,-139,108,76,'#799eff',.23,9,remote,160)
    const gems=[[-162,-72+9*sin(t),.55],[70,-218+10*sin(t+1),1.05],[143,-94+8*cos(t),.86]]
    for(let i=0;i<(remote?3:12);i++){
      const shift=sin(t+i)*11
      ctx.beginPath()
      ctx.moveTo(-162,gems[0][1]+shift)
      ctx.bezierCurveTo(-68,4+shift,-33,-181+shift*2,143,gems[2][1])
      ctx.strokeStyle=['#ffffffb0','#508aff77','#f7a3ff6e'][i%3]
      ctx.lineWidth=i%4?1.4:5
      ctx.stroke()
    }
    for(const [x,y,s] of gems){
      corona(x,y,120*s,ice,t,remote?6:23)
      place(x,y,.045*sin(t),s)
      for(let j=-1;j<=1;j++){
        place(j*19,14*Math.abs(j),j*.36,j ? .57 : 1)
        poly('#73a4ff',0,-85,18,0,0,74,-19,0)
        poly(white,0,-85,15,-4,0,56,-16,2)
        poly('#cef3ff',0,-85,0,56,-16,2)
        glint(0,-15,8,ice)
        ctx.restore()
      }
      ctx.restore()
    }
    for(let i=0;i<5;i++){
      const a=t*.29+1.21*i
      ellipse(12,-113,208,70,'#c7e9ff90',1.4,a,-1,1.65)
      glint(12+194*cos(a),-113+194*sin(a),5,ice)
    }
    motes(t,'#f1ffff',remote,344)
  }

  let dial
  function buildDial(){
    const image=document.createElement('canvas')
    image.width=image.height=450
    const g=image.getContext('2d')
    g.translate(225,225)
    g.shadowColor='#2588ff';g.shadowBlur=10
    for(const r of [78,88,103,145,151,172,196,215]){
      g.beginPath();g.arc(0,0,r,0,tau)
      g.strokeStyle=r===151?'#61ceff':'#276aff'
      g.lineWidth=r===215?4:2;g.stroke()
    }
    const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    g.textAlign='center'
    for(let i=0;i<60;i++){
      g.fillStyle='#387aff'
      g.fillRect(-1,-170,2,i%5?7:15)
      g.fillRect(-1,-96,2,6)
      g.font='18px Georgia'
      g.fillText('✧◈∞✧'[i%4],0,-199)
      if(i%5===0){
        g.fillStyle='#6ebcff'
        g.font='bold 41px Georgia'
        g.fillText(roman[i/5],0,-108)
        g.fillStyle='#afedff'
        g.fillText(roman[i/5],0,-108)
      }
      g.rotate(tau/60)
    }
    return image
  }
  function overture(t,remote,front){
    if(front){
      for(let i=0;i<3;i++){
        const a=t*.3+i*tau/3
        if(sin(a)>0)glint(cos(a)*232,41+sin(a)*68,9,blue)
      }
      return
    }
    dial??=buildDial()
    ground(t,blue,228,remote)
    fog(t,0,50,154,42,blue,.36,13,remote,128)
    fog(t,0,-115,144,72,'#083dff',.29,11,remote,158)
    ellipse(0,41,232,68,'#217effb0',3)
    place(0,41,0,1,.29)
    ctx.rotate(.3*t)
    ctx.drawImage(dial,-158,-158,316,316)
    ctx.restore()
    for(const d of [0,-1,1]){
      const x=d*132,y=d?-119+12*sin(t+d):-179+6*sin(t)
      place(x,y,0,d ? .5 : 1)
      disc(119,'#001d5cc9')
      bloom(0,0,136,'#063dff',.65)
      ctx.drawImage(dial,-136,-136,272,272)
      for(let i=0;i<3;i++){
        const angle=(i===0?t*.15:1.75*t+i*1.6)+d
        orbit(111+i*4,angle,angle+3.1,'#27aaff',1.8)
        place(0,0,angle)
        if(i!==2)poly('#9be8ff',-3,13,-4,-57,0,i===0?-68:-96,4,-57,3,13)
        ctx.restore()
      }
      for(let i=0;i<3;i++)ellipse(0,0,121,121,'#107affad',1.3,0,t*.84+i*2.1,t*.84+i*2.1+.68)
      glint(0,0,20,blue,1.8)
      bloom(0,0,36,'#74f6ff',.92)
      ctx.restore()
    }
    for(const d of [-1,1]){
      place(d*176,-291,.065*sin(t*1.1+d))
      for(let i=0;i<21;i++){
        ellipse(0,9+i*12,i%2?2:4,9,'#0764ff',3)
        ellipse(0,9+i*12,i%2?1:3,8,'#75bfff',1.2)
      }
      place(0,264,d*.5)
      bloom(0,0,58,blue)
      for(const s of [-1,1]){
        place(20*s,0)
        disc(16,'#02093d')
        orbit(15,0,PI,blue)
        ctx.restore()
      }
      glint(0,0,10,ice)
      ctx.restore();ctx.restore()
    }
    motes(t,'#4ba9ff',remote,252)
  }

  function feathers(t,warm){
    const c=warm?gold:ice
    for(const d of [-1,1]){
      place(9*d,-3,0,d,1)
      ctx.rotate((warm?-.15:-.72)+sin(t*2)*.08)
      bloom(53,0,89,c,.67)
      const length=warm?132:79
      const color=band(0,-12,length,4,white,warm?'#ffeb9e':'#c3dfff',white)
      for(let j=0;j<13;j++){
        const len=length*(1-j*.047+.045*cos(j*22))
        const lift=j<2?24:11+4*cos(j*1.3)
        ctx.beginPath();ctx.moveTo(0,-8)
        ctx.bezierCurveTo(len*.35,-lift-10,len*.74,-lift+12,len,-lift)
        ctx.quadraticCurveTo(len*.69,7,0,4)
        ctx.fillStyle=color;ctx.fill()
        ctx.strokeStyle=warm?'#fff5b4':'#eafaff';ctx.lineWidth=1;ctx.stroke()
        ctx.rotate(.114)
      }
      ctx.restore()
    }
  }
  function symphony(t,remote,front){
    if(front){
      fog(t,0,67,118,23,'#d8eaff',.5,17,remote,89)
      return
    }
    fog(t,0,39,94,29,'#c7deff',.58,18,remote,113)
    for(let i=-1;i<=1;i+=2){
      linePath('#bfd9ff88',2,[-210*i,-43,210*i,119])
      glint(110*i,43,9,ice)
    }
    for(let i=0;i<11;i++){
      const x=157*cos(t*.27+i*2.4)
      poly(band(x,43,x,-110,'#abcfff52','#cef1ff00'),x-6,43,x+6,43,x+13,-110,x-13,-110)
    }
    const clefY=-201+5*cos(t)
    place(0,clefY)
    bloom(0,0,168,'#85bdff',.3)
    for(let j=-3;j<=3;j++){
      const x=j*26,edge=Math.abs(j)===3,len=edge?101:75+12*cos(j*4+t)
      for(const d of [-1,1]){
        place(x,0,0,1,d)
        poly('#19315c',-4,0,-6,len*.62,-12,len*.7,-4,len*.76,0,len+9,4,len*.76,12,len*.7,6,len*.62,4,0)
        poly('#e7eeff',-1,0,-2,len*.5,-9,len*.7,-3,len*.78,0,len,3,len*.78,9,len*.7,2,len*.5,1,0)
        if(edge||j%2===0)bloom(0,len*.7,20,ice,.73)
        ctx.restore()
      }
    }
    poly('#243556',-102,0,-91,-7,91,-7,102,0,91,7,-91,7)
    poly(white,-107,0,-88,-3,88,-3,107,0,88,3,-88,3)
    glint(0,0,8,ice,3.8)
    ctx.restore()
    for(let i=0;i<5;i++){
      const y=-52+i*6
      ctx.beginPath();ctx.moveTo(-162,-12+i*4)
      ctx.bezierCurveTo(-230,-158+i*9,91,50+i*3,149,y-39+sin(t)*15)
      ctx.strokeStyle='#e3f2ffbd';ctx.lineWidth=1.5;ctx.stroke()
    }
    ctx.font='25px Georgia'
    for(let i=0;i<6;i++){
      const a=i*1.93+t*.48
      ctx.fillStyle='#eeffffbb';ctx.fillText(i%2?'♫':'♪',146*cos(a),-52+37*sin(a))
    }
    motes(t,white,remote,275)
    feathers(t,false)
  }

  function impeached(t,remote,front){
    const c=violet
    if(!front){
      place(0,43,0,1,.3);disc(191,'#1b052cd9');ctx.restore()
      ground(t,c,210,remote)
      fog(t,0,26,134,36,c,.39,16,remote,115)
      place(81+cos(t*.83)*10,-134+sin(t)*9)
      fog(t,0,0,79,79,c,.44,13,remote,108)
      disc(78,'#140720e6')
      bloom(0,0,104,'#cc5fff',.97)
      for(let j=0;j<9;j++){
        const a=j*2-t*.8
        ellipse(0,0,79+j*3,42+j*3,c+'a4',2,a)
        orbit(81+j*4,a,a+1.6,'#39004e',3)
      }
      ctx.rotate(.72+.13*cos(t))
      glint(0,0,29,'#ffbaff',1.7)
      poly('#10051c',-126,0,-14,-8,0,-110,10,-10,127,0,9,10,0,110,-12,9)
      ctx.restore()
      motes(t,'#e1a2ff',remote,230)
    }
    for(let j=0;j<3;j++){
      const a=t*.62+j*tau/3
      if((sin(a)>0)!==front)continue
      place(155*cos(a),-4+59*sin(a),.2*sin(a),.94+.23*sin(a))
      disc(39,'#1d073b')
      for(let k=0;k<6;k++){
        const phase=t*1.74+k*1.16
        orbit(24+k*3,phase,phase+4.4,k%2?'#582488':'#b954ed',3.3)
      }
      glint(0,0,16,'#c258ff',1.68);bloom(0,0,35,'#f8a6ff')
      ctx.restore()
    }
    for(let j=0;j<8;j++){
      const a=j*2.4+t
      if((sin(a)>0)!==front)continue
      place(186*cos(a),-23+43*sin(a)+12*cos(j+t*2),a)
      bloom(0,0,24,c)
      ctx.fillStyle='#57177b';ctx.fillRect(-6,-6,12,12)
      ctx.strokeStyle='#f7cdff';ctx.strokeRect(-6,-6,12,12)
      ctx.restore()
    }
  }

  function oppression(t,remote,front){
    if(front){
      for(const d of [-1,1]){
        for(let i=0;i<32;i++){
          const a=i/31*PI
          ellipse(171*cos(a),40+d*15+38*sin(a),i%2?7:10,i%2?4:2,i%3?'#000000':'#e0e0e0',2,.4*cos(a))
        }
      }
      return
    }
    place(0,39,0,1,.31)
    disc(173,'#000000d9')
    ctx.restore()
    ground(t,'#9b9b9b',179,remote)
    fog(t,0,19,165,33,'#cccccc',.23,16,remote,124)
    place(18,-152+sin(t)*5)
    fog(t,0,0,88,82,'#000000',.96,15,remote,151)
    fog(-t,0,0,118,86,'#c7c7c7',.22,15,remote,129)
    ctx.rotate(.14*sin(t*.4))
    disc(87,'#070707ed')
    for(let i=0;i<(remote?8:23);i++){
      const a=i*2.39+t*(i%2 ? .54 : -.35)
      ellipse(0,0,68+3*i,60+2*i,i%2?'#ffffff8e':'#070707f5',1+i%3,.12*sin(a),a,a+4.1)
    }
    for(const d of [-1,1]){
      place(0,0,0,d,1)
      for(let j=0;j<3;j++){
        const w=194-17*j
        poly('#060606',13,0,64,-30,w,-96,123,-30,65,-3,26,10)
        linePath('#e9e9e9',1.8,[17,-3,92,-42,w,-96,111,-32,29,4])
        ctx.rotate(.26)
      }
      ctx.restore()
    }
    for(let i=0;i<6;i++)ellipse(0,0,221,42,i%2?'#070707':'#dfdfdf94',1.4,.51*sin(i+t*.33),t+i,t+i+3.1)
    corona(0,0,101,'#dcdcdc',t,remote?4:19)
    poly('#080808',-79,0,-12,-12,0,-138,15,-9,131,0,7,9,0,142,-9,13)
    glint(0,0,22,white,1.57)
    ctx.restore()
    motes(t,white,remote,270,251)
  }

  function archangel(t,remote,front){
    if(front){
      place(-11,1,-.28+.07*cos(t))
      poly('#462015',-12,-5,-79,-16,-153,-28,-129,-7,-82,2,-23,4)
      poly('#ffe89a',-155,-29,-126,-10,-89,-6,-37,-7,-92,-3,-132,-6)
      poly(gold,-52,-25,-14,-8,6,-3,-32,1,-51,14,-39,-4)
      glint(-38,-6,9,gold,1.4)
      ctx.restore()
      glint(0,61,15,gold,3)
      return
    }
    ground(t,gold,180,remote)
    fog(t,0,58,139,25,gold,.3,14,remote,127)
    fog(t,0,-9,125,48,'#ffb44c',.19,16,remote,150)
    place(0,-195+sin(t*1.6)*6)
    fog(t,0,0,86,75,gold,.29,13,remote,123)
    for(let i=0;i<3;i++)orbit(79+i*5,0,tau,'#ffd7a284',1.7)
    place(0,0,t*.11)
    for(let j=0;j<8;j++){
      ctx.rotate(PI/4)
      for(const d of [-1,1]){
        place(0,-91,0,d,1)
        ctx.beginPath();ctx.moveTo(0,29)
        ctx.bezierCurveTo(8,19,27,9,9,-14)
        ctx.bezierCurveTo(-6,-29,-5,2,7,-4)
        ctx.strokeStyle='#ffce80cf';ctx.lineWidth=2;ctx.stroke()
        ctx.restore()
      }
    }
    ctx.restore()
    corona(0,0,207,gold,t,remote?12:48)
    place(0,0,.79);glint(0,0,42,gold,1.31);ctx.restore()
    glint(0,0,32,'#ffbb58',2.92)
    bloom(0,0,61,'#fff6b8')
    ctx.restore()
    motes(t,'#ffdd88',remote,323)
    feathers(t,true)
  }
  Object.assign(auraScenes,{luminosity,chromatic_genesis,starscourge_radiant,overture,symphony,impeached,oppression,archangel})
})()

