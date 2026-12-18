// The local coordinate origin is the avatar's waist. Each scene is split at the avatar plane.
;(()=>{
  const {sin,cos,PI}=Math
  const white='#ffffff', ruby='#ff091c', amber='#ffac32',blue='#367bff'
  function place(x,y,angle=0,sx=1,sy=sx){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy)
  }
  function end(){ctx.restore()}
  function disc(x,y,r,fill,h=r){
    ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);ctx.fillStyle=fill;ctx.fill()
  }
  function poly(fill,...points){
    ctx.beginPath()
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
    ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  function arc(r,color,width=1,phase=0,len=tau){orbit(r,phase,phase+len,color,width)}
  function fade(x,y,dx,dy,...colors){
    const g=ctx.createLinearGradient(x,y,dx,dy)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function glint(x,y,r,c){
    bloom(x,y,5*r,c,.85)
    place(x,y,0,2.4,.53)
    nova(0,0,r,c+'aa')
    nova(0,0,.75*r,white)
    end()
    nova(x,y,r*.6,white)
  }
  function beam(x,y,r,w,c,rot=0){
    place(x,y,rot)
    const g=fade(0,0,0,-r,c+'00',c+'d0',c+'70',c+'00')
    poly(g,-w,0,0,-r,w,0)
    poly(g,-w*.25,0,0,-r*1.14,w*.25,0)
    end()
  }
  // Generate one tile of fractal value noise, tint cached copies for the vapour plumes.
  const clouds=new Map()
  function gas(c){
    if(clouds.has(c))return clouds.get(c)
    const n=160
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=n
    const g=canvas.getContext('2d')
    if(!clouds.size){
      const field=g.createImageData(n,n)
      let seed=942
      const samples=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
      const mix=(a,b,u)=>a+(b-a)*u*u*(3-2*u)
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        let f=0
        for(let step=32;step>=2;step/=2){
          const u=x/step,v=y/step,index=(u|0)+256*(v|0)
          const a=mix(samples[index],samples[index+1],u%1)
          const b=mix(samples[index+256],samples[index+257],u%1)
          f+=(mix(a,b,v%1)-.5)*Math.sqrt(step)
        }
        const alpha=Math.max(0,1-Math.hypot(x-80,y-80)/80)
        field.data[(x+y*n)*4+3]=alpha*alpha*(115+f*72)
      }
      g.putImageData(field,0,0)
    }else g.drawImage(clouds.values().next().value,0,0)
    g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,n,n)
    clouds.set(c,canvas)
    return canvas
  }
  function haze(x,y,r,h,c,t,strength=.65){
    place(x,y,0,r,h)
    ctx.rotate(t);ctx.globalAlpha*=strength
    if(c!=='#000000')ctx.globalCompositeOperation='lighter'
    ctx.drawImage(gas(c),-1,-1,2,2)
    end()
  }
  function sparks(t,remote,c,w,h){
    const count=remote?14:64
    place(0,0)
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<count;i++){
      const u=(t*(.09+i%5*.03)+i*.38196)%1
      const x=sin(i*1.97+t*.16)*w,y=43-u*h+cos(i*13.7)*36
      ctx.globalAlpha=sin(u*PI)*.88
      const r=1+i%4*.55
      if(i%3===0)bloom(x,y,6*r,c)
      nova(x,y,r,i%6?c:white)
    }
    end()
  }
  function swirl(t,remote,x,y,r,h,c,base='#050312c9'){
    place(x,y,0,1,h/r)
    disc(0,0,r,base)
    ctx.globalCompositeOperation='lighter'
    haze(0,0,r*1.5,r*1.42,c,t*.47,.55)
    for(let j=0;j<(remote?10:28);j++){
      const phase=t*(1+j%4*.5)+j*2.35
      const k=(j*.61804)%1
      arc(r*(.18+.82*k),j%3?c+'80':c+'35',r*(.006+j%3*.009),phase,.7+j%6*.34)
    }
    arc(r,c+'83',r*.013)
    end()
  }
  function polygonRing(n,r,t,c,w=1){
    const p=[]
    for(let i=0;i<=n;i++)p.push(cos(i*tau/n+t)*r,sin(i*tau/n+t)*r)
    linePath(c,w,p)
  }
  function bloodlust(t,remote,front){
    if(front){
      place(-16,-19,-.37+.07*sin(t))
      linePath('#160106',6,[35,31,-115,-70])
      linePath('#ff383e',1,[34,30,-115,-71])
      poly('#100008',-77,-51,-110,-77,-141,-64,-158,-38,-166,7,-144,-28,-124,-43)
      linePath('#ff3436',1.8,[-166,7,-144,-28,-124,-43,-77,-51])
      for(let j=0;j<6;j++)nova(-120+j*10,-60+j*3,2,'#ffb1b1')
      end()
      glint(-22,-25,14,ruby)
      return
    }
    bloom(0,18,265,ruby,.52)
    haze(0,-50,290,295,ruby,-t*.2,.46)
    swirl(t*.58,remote,0,44,220,72,'#e90007','#270005ce')
    place(0,44,0,1,.33)
    ctx.setLineDash([12,4,2,4]);arc(125,'#ff604c99',6,t);ctx.setLineDash([])
    polygonRing(8,145,-t*.4,ruby)
    arc(216,ruby,4,t*.95,4.2)
    end()
    for(const d of [-1,1]){
      const x=d*137,y=-126+61*d+sin(2*t+d)*10
      swirl(-t*d,remote,x,y,93+14*d,26+7*d,ruby,'#370108bc')
      beam(x,y,154,14,ruby);beam(x,y,86,8,ruby,PI)
      glint(x,y,14,ruby)
    }
    for(let i=0;i<12;i++){
      const a=i*2.4+t*.38
      const x=180*cos(a),y=40+60*sin(a)
      beam(x,y,129+56*cos(i),7,ruby,.05*sin(t+i))
      if(!remote)haze(x,y-26,33,96,ruby,t*.47+i,.37)
    }
    beam(5,11,308,22,ruby)
    sparks(t,remote,ruby,212,305)
  }
  function history(t,remote,front){
    const green='#58ff84'
    if(front){
      for(let i=0;i<6;i++){
        const a=t*.66+tau*i/6
        if(sin(a)<0)continue
        const x=123*cos(a),y=32*sin(a)-22
        place(x,y,4*a)
        ctx.fillStyle=green;ctx.font='13px Georgia';ctx.fillText(['I','II','V','IX','VI','XI'][i],0,0)
        end()
      }
      return
    }
    swirl(-t*.4,remote,0,38,172,49,'#24c158','#031c10e8')
    haze(0,-46,310,250,green,t*.15,.54)
    const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(const ground of [true,false]){
      place(0,ground?40:-164,0,ground?1.55:1,ground ? .45 : 1)
      if(!ground){
        bloom(0,0,171,green,.78)
        disc(0,0,99,'#011108e9')
        arc(95,green,1.3);arc(66,green+'77',2)
        for(let j=0;j<60;j++){
          ctx.rotate(tau/60)
          linePath('#8affb576',1,[0,-90,0,j%5?-87:-69])
        }
      }
      ctx.fillStyle='#abffc9';ctx.font='bold 14px Georgia';ctx.textAlign='center'
      for(let i=0;i<12;i++){ctx.fillText(roman[i],0,-74);ctx.rotate(PI/6)}
      for(const rate of [1,.19]){
        place(0,0,-t*rate-1.1)
        poly(green,0,15,-5,-47,-10,-44,0,-72,10,-44,5,-47)
        linePath(white,1.8,[0,9,0,-66])
        end()
      }
      glint(0,0,22,green)
      end()
    }
    for(const d of [-1,1]){
      place(d*176,6+sin(t*1.4+d)*8,d*.05)
      haze(0,-95,112,220,green,t*.5)
      const basalt=fade(-20,0,20,0,'#000804','#194226','#010803','#020704','#18501f')
      for(const [w,y,h] of [[17,-166,141],[24,-34,36],[22,-188,24]]){
        ctx.fillStyle=basalt;ctx.fillRect(-w,y,w*2,h)
        disc(0,y,w,'#081811',8)
        linePath('#37cb6885',1,[-w,y,-w,y+h])
      }
      for(let i=0;i<4;i++){
        const yy=-153+i*31+(t*15)%31
        linePath(green,2,[-17,yy,17,yy-14])
        for(let j=0;j<9;j++)linePath('#e0ffe8ad',1,[j*4-16,yy-j*1.6,j*4-16,yy-j*1.6+7])
      }
      beam(0,-185,62,15,green)
      glint(0,-190,11,green)
      end()
    }
    sparks(t,remote,green,186,225)
  }
  function atlas(t,remote,front){
    if(front)return
    bloom(0,-45,284,amber,.86)
    haze(0,-56,310,268,amber,-t*.16,.79)
    place(0,43,0,1,.33)
    bloom(0,0,230,'#ffe686')
    for(let i=0;i<8;i++){
      ctx.rotate(PI/4)
      poly('#4a2509',-13,-91,0,-184,13,-91)
      poly('#ffd98b',0,-93,0,-174,11,-93)
    }
    disc(0,0,135,'#ffec91')
    arc(135,'#773d11',10);arc(94,'#783816',5)
    ctx.textAlign='center';ctx.fillStyle='#622503';ctx.font='bold 34px Georgia'
    for(const dir of 'NESW'){
      ctx.fillText(dir,0,-99)
      poly('#4d2204',0,-96,-19,0,19,0)
      poly('#ffa138',0,-94,0,0,19,0)
      ctx.rotate(PI*.5)
    }
    end()
    const y=-101+sin(t)*4
    place(0,y,-.11)
    bloom(0,0,170,amber)
    disc(0,0,97,'#2b1003')
    place(0,0)
    ctx.clip()
    ctx.fillStyle=fade(-90,-30,65,56,'#5c2405','#160707','#060302','#36200a')
    ctx.fillRect(-101,-101,202,202)
    ctx.strokeStyle='#ffae3c60';ctx.lineWidth=1
    for(let i=1;i<=5;i++){
      ctx.beginPath();ctx.ellipse(0,0,18*i,97,0,0,tau);ctx.stroke()
      ctx.beginPath();ctx.ellipse(0,0,97,18*i,0,0,tau);ctx.stroke()
    }
    // Coastlines move past the brass equatorial band.
    const land=[[-90,-35,-82,-70,-60,-82,-31,-70,-41,-50,-65,-43,-55,-16,-36,-5,-22,27,-44,74,-58,35,-58,10,-82,-16,-90,-35],
      [-12,-51,14,-78,58,-76,70,-58,89,-46,76,-14,50,-8,40,-23,10,-15,21,6,6,42,-7,53,-19,25,-35,-18,-16,-29,-12,-51],
      [69,39,85,32,93,61,73,71,56,59,69,39]]
    for(const x of [t*12%222,t*12%222-222]){
      place(x,0)
      for(const path of land){
        poly('#572405bd',...path)
        linePath('#ffcd6a',1.25,path)
      }
      end()
    }
    end()
    arc(97,'#ffbb57',2);arc(100,'#481703',4)
    linePath('#2e0d00',9,[-105,0,105,0])
    linePath(amber,1.3,[-105,-3,105,-3])
    place(-33,0,.19)
    arc(42,'#feb43d',1.4)
    for(let i=0;i<8;i++){
      ctx.rotate(PI/4)
      poly('#ffab41',-10,0,0,-(i%2?34:49),10,0)
      poly('#431803',0,0,0,-(i%2?32:47),9,0)
    }
    glint(0,0,7,amber)
    end();end()
    for(const d of [-1,1]){
      const constellation=[]
      for(let j=0;j<5;j++){
        const x=d*(63+42*j), yy=-257+sin(j*3.1+t*.29)*24+j*12
        constellation.push(x,yy)
        glint(x,yy,5+j%3,amber)
      }
      linePath('#ffd26f92',1,constellation)
      place(d*161,-19+sin(t*1.6+d)*11,.23*sin(t+d),d,1)
      linePath('#ffdf9a',1,[0,-119,0,-15])
      disc(0,0,12,'#603006',15)
      arc(12,amber,2)
      linePath('#ffe890',1.7,[5,-6,0,0,-4,-7])
      disc(0,26,10,'#451707',14)
      end()
    }
    sparks(t,remote,amber,208,280)
  }
  function abyssal(t,remote,front){
    if(!front){
      swirl(t*.86,remote,0,38,235,77,'#174bdc','#000523ef')
      haze(0,44,292,132,'#000000',t*.35,.87)
      haze(0,29,270,119,blue,-t*.6,.81)
      place(2,-114)
      for(let j=0;j<(remote?8:24);j++){
        const a=t*(1+j%4)+j
        arc(52+j*2,'#357dff73',1+j%5,a,1.83)
        if(j%2===0)haze(76*cos(a),76*sin(a),59,62,blue,a,.82)
      }
      bloom(0,-35,129,'#164dfd',.42)
      end()
      // The harpoon's edges catch light from the wake.
      place(4,-10,.4+.07*sin(t*2))
      linePath('#01030d',12,[0,16,0,-161])
      linePath('#4684ff',1.8,[7,16,7,-161])
      poly('#000109',-20,-130,0,-251,18,-130,0,-142)
      poly('#1d4e99',0,-251,18,-130,8,-138)
      poly('#01000e',-84,-30,-66,-10,0,7,66,-10,84,-30,66,8,2,18,-66,8)
      linePath(blue,2,[-84,-30,-66,8,2,18,66,8,84,-30])
      end()
      sparks(t,remote,'#4e8efe',192,195)
    }
    for(let i=0;i<10;i++){
      const a=i*tau/10+t*.73,r=164+i%4*15
      if((sin(a)>0)!==front)continue
      const x=r*cos(a),y=-22+55*sin(a)+7*sin(i+t*2)
      place(x,y,.23*cos(a),-.92*sin(a),.6+i%3*.16)
      const bright=i%3===0||i===1
      const c=bright?'#4599ff':'#010b23'
      if(bright)bloom(0,0,50,blue,.58)
      disc(0,0,19,c,8)
      poly(c,-14,0,-29,-10,-27,10)
      poly(c,-5,-6,3,-13,8,-3)
      disc(12,-2,1.5,'#76daff')
      end()
    }
  }
  function gargantua(t,remote,front){
    if(front){
      glint(0,-3,9,'#ff6e2d')
      return
    }
    swirl(t*.25,remote,0,53,175,54,'#2a50aa')
    for(const a of [0,PI]){
      beam(0,45,91,20,'#65ceff',a)
      beam(0,45,74,7,white,a)
    }
    glint(0,45,20,'#85ceff')
    place(0,-140+sin(t)*4,.16)
    const n=remote?12:32
    for(let i=0;i<n;i++){
      const a=i*tau/n+t*.12,d=132+14*cos(7*a+t)
      const x=d*cos(a),y=d*.91*sin(a)
      haze(x,y,103,84,'#649dff',-a-t*.65,.82)
      bloom(x,y,85,blue,.36)
    }
    disc(0,0,142,'#020009',127)
    for(let i=0;i<n;i++){
      const a=i*tau/n+t*.35
      haze(135*cos(a),120*sin(a),87,88,'#000000',a,.99)
    }
    // Lensed rear arcs bend above the dark event horizon.
    for(let i=0;i<n;i++){
      const f=i/n,u=.06*sin(t*.71+i*6)
      const r=43+99*f, x=208-24*f
      const color=f<.19?'#fff5b3':f<.45?'#ff8b38':'#fa310a'
      const g=fade(-x,0,x,0,color+'00',color+'95',color,color+'99',color+'00')
      ctx.beginPath();ctx.moveTo(-x,0)
      ctx.bezierCurveTo(-r*.36,-15,-r*.87,-r*(1+u),0,-r*.84)
      ctx.bezierCurveTo(r*.87,-r*(1+u),r*.36,-15,x,0)
      ctx.strokeStyle=g;ctx.lineWidth=(remote?13:6)*(1.12-f);ctx.stroke()
    }
    bloom(0,0,146,'#ff370d',.78)
    place(0,0,0,1,.29)
    for(let j=0;j<n*2;j++){
      const u=j/(n*2),phase=t*(5-3*u)+j*2.7
      const radius=40+u*154
      const c=u<.29?'#fffbd9':u<.65?'#ff9535':'#e9330c'
      arc(radius,c+'85',remote?8:3.4,0,PI)
      arc(radius,c+'cb',2.4,phase,.6+u*1.8)
      if(j%4===0)bloom(radius*cos(phase),radius*sin(phase),41,'#ff4a14',.68)
    }
    end()
    // Occult all far-side material; just the near rim passes across the core.
    disc(0,0,39,'#070208')
    arc(40,'#ff8f53',6);arc(40,'#fffada',2)
    linePath('#ff601b88',1,[-45,0,45,0])
    bloom(-31,-22,37,'#ff6320',.7)
    glint(-69,8,9,'#ff8b30')
    end()
    sparks(t,remote,'#9ccfff',213,291)
  }
  function apostolos(t,remote,front){
    if(front){
      glint(0,40,15,'#ffe7a9')
      return
    }
    swirl(t*.2,remote,0,44,151,64,amber)
    place(0,45,0,1,.46)
    for(let i=0;i<3;i++)polygonRing(4,117,t*.34+i*PI/6,'#ffe5ac')
    ctx.setLineDash([2,4,1,1]);arc(135,'#ffd181',7,t*.4);end()
    for(const d of [-1,1]){
      const c=d<0?'#ff3035':'#88a4ff'
      const ink=d<0?'#200209':'#040830'
      place(0,0,0,d,1)
      const x=77+32*sin(t*.71+d),y=-136-d*42+17*cos(t+d)
      const far=194+cos(t*.65)*23
      const points=[[far,-214],[far+12,-33]]
      for(const [j,[px,py]] of points.entries()){
        const ribbon=fade(0,48,px,py,'#fff6b8',d<0?'#ff5555':white,c)
        for(const width of [19,8]){
          ctx.beginPath();ctx.moveTo(0,42)
          ctx.quadraticCurveTo(x*.48,y*.29,x,y)
          ctx.bezierCurveTo(x+31,y-32,px-33,py+20,px,py)
          ctx.lineWidth=width;ctx.strokeStyle=width===19?c+'54':ribbon;ctx.stroke()
        }
        place(px,py,t*d*(j?-1:1)*.52)
        haze(0,0,118,125,c,t*.87)
        arc(62,c,2);arc(70,c+'97')
        if(j){
          ctx.setLineDash([2,2,7,3]);arc(65,c,4);ctx.setLineDash([])
          polygonRing(3,59,t,c);polygonRing(3,59,t+PI,c)
          polygonRing(4,51,t*.7,c)
        }else{
          for(let k=0;k<8;k++){ctx.rotate(PI/4);nova(68,0,13,c);nova(68,0,11,ink)}
        }
        nova(0,0,39,ink);glint(0,0,11,c)
        end()
      }
      place(x,y,d*.4+t*.41)
      haze(0,0,128,127,c,t,.86)
      nova(0,0,52,c);nova(0,0,48,ink);glint(0,0,14,c)
      end();end()
    }
    sparks(t,remote,'#ffb25d',212,275)
  }
  function ruins(t,remote,front){
    const c='#56efad'
    if(front){
      beam(-92,63,121,3,c,.25)
      glint(0,47,19,c)
      return
    }
    bloom(0,27,178,'#095df9',.48)
    beam(0,50,294,17,c)
    for(const d of [-1,1]){
      place(d*109,47+sin(t+d)*7,d*.13,d,d<0?1.18:.82)
      const stone=fade(-20,0,19,0,'#000711','#052838','#124857','#031628','#020511')
      haze(0,-95,153,242,'#008ac9',t*.34)
      beam(0,0,294,47,'#064652')
      place(0,-119,0,.78,1.52)
      arc(81,'#010f18',11,PI,PI)
      arc(71,'#154045',3,PI,PI)
      for(let j=0;j<9;j++){
        const a=PI+j*PI/8
        linePath('#002326',5,[0,0,81*cos(a),81*sin(a)])
      }
      disc(0,0,18,'#011420');arc(18,'#196657',3)
      end()
      for(let j=-1;j<=1;j++){
        place(62*j,0)
        const height=j===0?215:146
        ctx.fillStyle=stone;ctx.fillRect(-15,-height,30,height)
        poly(stone,-15,-height,0,-height-40,15,-height)
        ctx.fillRect(-22,-height+12,44,10);ctx.fillRect(-19,-24,38,24)
        for(let i=0;i<10;i++){
          const phase=(i*.382+t*.17)%1
          const x=11*sin(i*7)
          beam(x,-height*phase,45,1.6,'#53e4a5')
          if(j===0||!remote)bloom(x,-height*phase,16,'#00cb85',.5)
        }
        end()
      }
      for(let j=0;j<4;j++)linePath('#011c2b',5,[-65,-j*24,-5,-j*24-12,65,-j*24])
      haze(0,-136,93,155,c,-t*.23,.47)
      end()
    }
    sparks(t,remote,c,178,320)
    for(let j=0;j<3;j++){
      const a=t*.9+tau*j/3
      linePath('#077fff7e',1,[0,49,188*cos(a),50+45*sin(a)])
    }
  }
  function matrix(t,remote,front){
    if(front){
      for(let i=0;i<14;i++){
        const a=t+i*2.39
        ctx.fillStyle=i%3?'#ff122693':'#05040def'
        ctx.fillRect(23*cos(a),31*sin(a*3),5+9*sin(a),2)
      }
      return
    }
    haze(0,-12,292,190,'#ff0013',t*.31,.8)
    place(0,44,0,1,.36)
    const floor=fade(-195,0,195,0,'#9b040a00','#ff00135d','#9b040a00')
    ctx.fillStyle=floor;ctx.fillRect(-195,-147,390,294)
    for(let i=-9;i<10;i++){
      linePath('#ff273849',1,[i*20,-147,i*20,147])
      linePath('#ff273849',1,[-196,i*16,196,i*16])
    }
    polygonRing(3,105,t,ruby,5);polygonRing(4,163,.38,ruby,1.5)
    end()
    for(let i=0;i<8;i++){
      const a=i*tau/8+t*.36,x=194*cos(a),y=33+60*sin(a)
      const h=65+34*cos(a*3)
      beam(x,y,h*1.35,8,ruby)
      for(let j=0;j<5;j++){
        const v=(t*.63+j*.2)%1
        ctx.strokeStyle=ruby
        ctx.strokeRect(x+j-4,y-h*v,2,5)
      }
    }
    place(32,-163+cos(t)*12)
    haze(0,0,151,155,ruby,t*.32)
    glint(0,0,21,ruby)
    const nodes=[]
    for(let i=0;i<8;i++){
      const x=(i&1?1:-1)*57,y=(i&2?1:-1)*57,z=(i&4?1:-1)*57
      const u=t*.64,v=.42+sin(t*.72)*.32
      nodes.push([x*cos(u)-z*sin(u),y*cos(v)+(x*sin(u)+z*cos(u))*sin(v)])
    }
    for(let i=0;i<8;i++){
      const n=nodes[i]
      for(const mask of [1,2,4]){
        if(!(i&mask))linePath('#ff1a32',1.45,[...n,...nodes[i|mask]])
      }
      linePath('#ff122467',1,[0,0,...n])
      disc(...n,3,ruby);disc(...n,2,'#170213')
    }
    polygonRing(6,23,t*1.8,ruby)
    end()
    for(let i=0;i<5;i++){
      const a=i*tau/5+t*.34
      place(184*cos(a),-98+112*sin(a),sin(t+i)*.91,1,.52)
      for(let j=0;j<4;j++)arc(22+j*4,ruby,1,t+j,5.1)
      polygonRing(3,28,t,ruby,1.5)
      end()
    }
    sparks(t,remote,ruby,197,269)
  }
  function sovereign(t,remote,front){
    const gold='#ffe194',c='#547eff'
    if(front){
      for(let d of [-1,1]){
        place(d*47,13,0,d,1)
        poly('#19182e',-14,13,-13,-10,0,-17,13,-10,14,13)
        linePath(gold,2,[-14,13,-13,-10,0,-17,13,-10,14,13])
        end()
      }
      place(0,24,.24,1,.18)
      for(let i=0;i<5;i++)arc(139-i*4,c+'90',4,.13,2.4)
      end()
      return
    }
    swirl(-t*.26,remote,0,48,178,61,c)
    haze(0,-61,291,264,c,t*.24,.55)
    for(let d of [-1,1]){
      glint(d*159,87,16,c)
      beam(d*130,30,254,5,c)
    }
    // Stepped onyx dais and inlaid throne.
    for(let i=0;i<3;i++){
      place(0,51-i*9,0,1,.29)
      const r=93-i*9
      poly('#130e21',-r,0,-.8*r,-.73*r,0,-r,.8*r,-.73*r,r,0,.8*r,.73*r,0,r,-.8*r,.73*r)
      polygonRing(8,r,0,i===2?gold:'#987749',2)
      end()
    }
    for(let i=0;i<3;i++){
      const w=43-i*6
      poly(i===1?'#a77b32':'#0a1028',-w,18,-w,-95,0,-124+i*10,w,-95,w,18)
    }
    linePath(gold,1,[-28,8,-28,-83,0,-99,28,-83,28,8])
    for(const d of [-1,1]){
      const x=d*103,y=-16+sin(t*1.8+d)*9
      bloom(x,y,68,gold,.78)
      place(x,y,t*d)
      arc(20,gold,2);arc(24,white,1,.25,4)
      nova(0,0,14,white)
      end()
      linePath('#eed4939f',1.8,[x,y,43*d,6])
    }
    place(0,-222+5*sin(t))
    bloom(0,0,169,blue)
    for(let i=0;i<8;i++)arc(51+5*i,i%2?gold:c,1.5,t+i,3.8)
    for(let i=-3;i<=3;i++){
      const x=i*56,y=9*cos(t*.85+i)
      const metal=Math.abs(i)%2?gold:c
      place(x,y,0,1-Math.abs(i)*.15,1-Math.abs(i)*.13)
      if(Math.abs(i)%2)ctx.rotate(PI)
      bloom(0,0,48,metal,.88)
      poly('#04091b',0,-111,9,-10,49,-35,12,11,0,109,-12,11,-49,-35,-9,-10)
      linePath(metal,1.4,[-49,-35,0,8,49,-35])
      linePath(metal,1,[0,-111,0,0])
      glint(0,0,11,metal)
      end()
    }
    end()
    sparks(t,remote,blue,192,303)
  }
  Object.assign(auraScenes,{
    bloodlust,overture_history:history,atlas,abyssal_hunter:abyssal,gargantua,
    apostolos,ruins,matrix_overdrive:matrix,sovereign
  })
})()
