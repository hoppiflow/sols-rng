// Shared stage for the reference auras. Each artist draws its own two layers around the avatar.
const auraScenes=Object.create(null)
const sceneStyles={
  oblivion:{title:'O B L I V I O N',color:'#f5ddff',glow:'#992aff',font:'italic bold 26px Goldman',line:true,y:-68},
  memory:{title:'M E M O R Y',color:'#fffaff',glow:'#a28dff',font:'italic bold 26px Georgia',line:true,y:-68},
  neferkhaf:{title:'N e f e r k h a f',subtitle:'[ The Crawler ]',color:'#ffe5ac',glow:'#94531b',font:'italic bold 24px Georgia',y:-272},
  crimson_moon:{title:'Fragments of the Crimson Moon',color:'#ffb6c1',glow:'#ff1338',font:'italic bold 21px Georgia',y:-65},
  luminosity:{title:'[ L U M I N O S I T Y ]',color:'#e4faff',glow:'#79abff',font:'italic bold 22px Georgia',subtitle:'The Absolute',y:-64},
  chromatic_genesis:{title:'CHROMATIC : GENESIS',color:'#e7ffff',glow:'#42cfff',font:'italic bold 20px Goldman',tilt:.09},
  starscourge_radiant:{title:'STARSCOURGE : RADIANT',color:'#fcffff',glow:'#84baff',font:'italic bold 19px Goldman'},
  overture:{title:'Overture',color:'#96cfff',glow:'#1952ff',font:'bold 25px Georgia',line:true},
  symphony:{title:'Symphony',color:'#fffaff',glow:'#88c3ff',font:'bold italic 26px "Segoe Script",serif'},
  impeached:{title:'IMPEACHED',color:'#f9dbff',glow:'#a123ff',font:'italic bold 29px Goldman',tilt:.075},
  oppression:{title:'[ O p p R E s s i o N ]',color:'#ffffff',glow:'#aaaaaa',font:'bold 20px Georgia',inverse:true,below:true},
  archangel:{title:'A R C H A N G E L',color:'#fff7db',glow:'#ff922e',font:'23px Georgia',y:-89,subtitle:'The One Above All'},
  bloodlust:{title:'✧ B L O O D L U S T ✧',color:'#ff6267',glow:'#ff0014',font:'bold italic 22px Georgia',line:true,y:-71},
  overture_history:{title:'OVERTURE │ HISTORY',color:'#deffe0',glow:'#47ee85',font:'italic bold 19px Georgia',eyebrow:'Architect of Eternity',below:true,y:-76},
  atlas:{title:'A T L A S',color:'#ffdd85',glow:'#ff9d14',font:'bold italic 39px Georgia',below:true,y:-306,line:true},
  abyssal_hunter:{title:'ABYSSAL HUNTER',color:'#8ed8ff',glow:'#114aff',font:'italic bold 21px Goldman',line:true,y:-84,subtitle:'SHIFTER'},
  gargantua:{title:'GARGANTUA',color:'#ffba78',glow:'#ff500e',font:'italic bold 38px Goldman',y:-301},
  apostolos:{title:'APOSTOLOS',color:'#ffccb4',glow:'#ef5134',font:'23px Georgia',y:-53},
  ruins:{title:'RUINS',color:'#b8ff84',glow:'#22c775',font:'italic bold 22px Georgia',tilt:-.14,below:true},
  matrix_overdrive:{title:'⟐ MATRIX ∕∕ OVERDRIVE ⟐',color:'#ff646d',glow:'#ed0c22',font:'20px Goldman',y:-294,subtitle:'FILTERED'},
  sovereign:{title:'S O V E R E I G N',color:'#ffe393',glow:'#3567ff',font:'bold 23px Georgia',y:-78,line:true,below:true}
}
function sceneCaption(style,a,remote,name,y,scale){
  ctx.save()
  const top=Math.max(style.y||-59,48-y/scale)
  ctx.translate(0,top)
  ctx.rotate(style.tilt||0)
  ctx.textAlign='center'
  ctx.lineJoin='round'
  ctx.shadowColor=style.glow
  ctx.shadowBlur=remote?0:8
  const gap=style.y<-250?32:22
  function write(txt,dy,font,ink,outline=3){
    ctx.font=font
    ctx.lineWidth=outline
    ctx.strokeStyle='#050616ee'
    ctx.strokeText(txt,0,dy,320)
    ctx.fillStyle=ink
    ctx.fillText(txt,0,dy,320)
  }
  if(style.inverse){
    ctx.fillStyle='#000c';ctx.fillRect(-112,-21,224,31)
  }
  if(style.line){
    const len=style.title.length<10?96:138
    linePath(style.color,1,[-len,4,len,4])
    for(const d of [-1,1])nova(d*len,4,3.8,style.color)
  }
  if(style.eyebrow)write(style.eyebrow,-19,'italic 13px Georgia',style.color,2)
  write(auraRarityLabel(a),style.below?18:-gap,'bold 12px Goldman',style.color,2.4)
  if(style.caption)style.caption()
  else if(a.id==='leviathan')drawLeviathanTitle()
  else write(style.title,0,style.font,style.color,style.inverse?2:3.4)
  if(style.subtitle)write(style.subtitle,17,'bold italic 13px Georgia',style.color,2)
  if(name)write(name,-gap-17,'bold 15px Goldman','#a6ffea',3)
  ctx.restore()
}

// Small jointed, silver-haired avatar for the high-tier effects.
function drawSceneAvatar(id,style,t,actor,equipment,size){
  const suit=actor===player?wardrobe.worn:actor.outfit
  const seated=['sovereign','hellborn','monarch'].includes(id), side=id==='ruins'||id==='gargantua'
  const pale=['gasharpoon','memory','symphony','luminosity','starscourge_radiant','chromatic_genesis','ruins'].includes(id)
  const coat=pale?'#dce4f9':'#17172a',shadow=pale?'#7381ae':'#080914'
  const accent=style.color
  const drift=Math.sin(t*2.35)
  const walk=actor.moving&&!seated?Math.sin(actor.walkTime*10):0
  ctx.save()
  ctx.translate(0,(seated?5:drift*4)+(1-size)*29)
  if(side)ctx.rotate((id==='ruins' ? .95 : -.94)+drift*.14)
  else ctx.rotate(id==='impeached' ? .19 : id==='starscourge_radiant' ? .24 : .045*drift)
  const scale=(side ? .67 : .78)*size
  ctx.scale(scale,scale)
  function block(x,y,w,h,base,shade){
    ctx.fillStyle=base;ctx.fillRect(x,y,w,h)
    ctx.fillStyle=shade;ctx.fillRect(x+w*.72,y,w*.28,h)
    ctx.strokeStyle='#090c2277';ctx.lineWidth=.85;ctx.strokeRect(x,y,w,h)
    ctx.fillStyle=accent+'a0';ctx.fillRect(x,y,w,1.3)
  }
  for(const d of [-1,1]){
    ctx.save();ctx.translate(d*7,11)
    ctx.rotate(seated?-.36*d:walk*d*.39+d*.08)
    const length=seated?15:d<0?28:25
    block(-6,0,12,length,'#1c2038','#0c0c18')
    block(-6,length-9,13,11,coat,shadow)
    ctx.fillStyle=accent;ctx.fillRect(-6,length-6,13,1.5)
    wearPart(ctx,2,suit?.[2],0,0,1,length/32,d)
    wearPart(ctx,3,suit?.[3],0,length-9,1,1,d)
    ctx.restore()
  }
  block(-14,-16,28,30,coat,shadow)
  block(-14,7,28,6,'#0e1223','#03030c')
  ctx.fillStyle=accent;ctx.fillRect(-2,8,6,4)
  ctx.fillStyle=shadow;ctx.fillRect(-1,-14,2,20)
  nova(0,-6,3.5,accent)
  wearPart(ctx,1,suit?.[1],0,-16,.94,.88)
  for(const d of [-1,1]){
    ctx.save();ctx.translate(18*d,-15)
    if(id==='gasharpoon'&&d===1){
      block(-6,-4,17,14,'#5e7299','#242a45')
      ctx.translate(9,0)
      drawGashArm(t,walk)
      ctx.restore()
      continue
    }
    const raised=id==='atlas'?2.8:id==='archangel'&&d===-1?1.12:['luminosity','pixelation'].includes(id)?1.3:seated ? .44 : side ? .89 : .32
    ctx.rotate(-d*(raised+.12*drift)+walk*.24)
    block(-5,0,11,25,coat,shadow)
    block(-5,18,11,8,'#20233e','#050510')
    ctx.fillStyle=accent;ctx.fillRect(-5,16,11,2)
    wearPart(ctx,4,suit?.[1],0,0,.9,.82)
    drawGlove(0,24,equipment[d<0?'right':'left'])
    ctx.restore()
  }
  block(-12,-38,24,21,id==='gasharpoon'?'#dceaff':'#efdad5','#b39599')
  if(id==='gasharpoon'){
    for(let i=0;i<6;i++)linePath('#273645',1.3,[-5,-28,-8+i,-26+i*2])
    bloom(5,-27,11,accent,.88)
  }
  ctx.fillStyle='#171329'
  ctx.fillRect(-7,-28,3,4);ctx.fillRect(4,-28,3,4)
  for(let i=0;i<9;i++){
    const x=-15+i*3.2,h=9+Math.cos(i*3.8)*4
    ctx.fillStyle=i%2?'#e1e9fa':'#acb8d5'
    ctx.beginPath();ctx.moveTo(x-3,-36);ctx.lineTo(x+4,-44+Math.abs(i-4))
    ctx.lineTo(x+8,-35);ctx.lineTo(x-1,-37+h);ctx.fill()
  }
  block(-14,-20,28,6,'#2c3047','#161527')
  ctx.fillStyle=accent;ctx.fillRect(-14,-15,28,1)
  wearPart(ctx,0,suit?.[0],0,-29,1.06,1.05)
  ctx.restore()
}
function drawFeaturedAura(x,y,a,actor,equipment,name){
  const t=time/1.8,remote=!!name,style=sceneStyles[a.id]
  const scale=Math.min(1.55,canvas.height/733,canvas.width/684)
  const size=remote?(actor.size||1):potionSize()
  const scene=auraScenes[a.id]
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  ctx.save()
  scene(t,remote,false)
  ctx.restore()
  if(!view3d.avatar(actor,equipment,size))drawSceneAvatar(a.id,style,t,actor,equipment,size)
  ctx.save()
  scene(t,remote,true)
  ctx.restore()
  if(!cutscene)sceneCaption(style,a,remote,name,remote?actor.y*canvas.height/.8:y,scale)
  ctx.restore()
}

const featuredIds=Object.keys(sceneStyles)
for(const id of ['oblivion','memory','crimson_moon']){
  const aura=auraIndex.get(id)
  auraScenes[id]=(_,remote,front)=>{
    if(id==='memory'||id==='oblivion')drawVoidArt(aura,0,0,1,front,remote)
    else if(!front)drawRelicArt(aura,0,0,1)
  }
}

// Beyond a Billion. All coordinates are local to the avatar.
;(()=>{
  const c=ctx,{sin,cos,PI}=Math
  const both=[-1,1]
  function at(x,y,r,sx,sy,paint){
    c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);paint();c.restore()
  }
  function poly(fill,edge,...points){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fillStyle=fill;c.fill()
    if(edge){c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()}
  }
  function disc(x,y,w,h,fill,edge,width=1,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,tau)
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function flare(x,y,size,color){
    bloom(x,y,size*4,color,.72);nova(x,y,size,color);nova(x,y,size*.58,'#ffffff')
  }
  // Reuse a single procedural mist texture for all palettes.
  const mist=document.createElement('canvas')
  mist.width=mist.height=256
  const m=mist.getContext('2d')
  let seed=812
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<1150;i++){
    const a=noise()*tau,r=noise()*100,x=128+cos(a)*r,y=128+sin(a)*r
    const radius=2+noise()**5*24
    const g=m.createRadialGradient(x,y,0,x,y,radius)
    g.addColorStop(0,'#ffffff28');g.addColorStop(1,'#ffffff00')
    m.fillStyle=g;m.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  const clouds=new Map()
  function haze(x,y,w,h,angle,color,opacity){
    if(!clouds.has(color)){
      const layer=mist.cloneNode(),p=layer.getContext('2d')
      p.drawImage(mist,0,0);p.globalCompositeOperation='source-in';p.fillStyle=color;p.fillRect(0,0,256,256)
      clouds.set(color,layer)
    }
    at(x,y,angle,w/256,h/256,()=>{
      c.globalCompositeOperation='lighter';c.globalAlpha*=opacity
      c.drawImage(clouds.get(color),-128,-128)
    })
  }
  function register(id,title,font,ink,glow,y,paint){
    sceneStyles[id]={title,font,color:ink,glow,y,line:true}
    featuredIds.push(id)
    auraScenes[id]=(t,remote,front)=>{
      c.lineJoin='round'
      const hue=id==='pixelation'?sceneStyles[id].color:id==='tree_house'&&lighting==='NIGHTTIME'?'#ff306c':glow
      if(!front){
        bloom(0,-95,210,hue,.31)
        at(0,51,0,1,.25,()=>{
          disc(0,0,164,164,'#050417b5',hue,2)
          for(let j=0;j<3;j++){
            const r=146-j*24
            for(let k=0;k<8;k++){
              const a=k*PI/4+t*(j%2?-.4:.27)
              orbit(r,a,a+.63,j===1?ink:hue,j===1?1:4)
              nova(r*cos(a),r*sin(a),6,ink)
            }
          }
        })
      }
      paint(t,remote,front,hue)
      if(!front&&!remote){
        const mistColor=id==='pixelation'?'#ffffff':hue
        const base=id==='monarch'?-62:43
        for(let i=0;i<4;i++){
          const a=t*.64+i*PI/2
          haze(cos(a)*92,base+sin(a)*34,260,86,.23*sin(a),mistColor,.58)
        }
        for(const d of both){
          haze(d*114,-108+12*sin(t+d),145,310,d*.3,mistColor,.32)
          for(let j=0;j<52;j++){
            const angle=t*.7+j*2.4,r=66+j*2
            const x=cos(angle)*r,y=base+sin(angle)*r*.24+sin(j*3+t)*8
            nova(x,y,1+sin(j+t),j%3?hue:'#ffffff')
          }
        }
      }
      for(let i=front?1:0;i<(remote?20:70);i+=2){
        const x=sin(i*77)*195+sin(t+i)*11,y=65-(i*137+t*(21+i%7*4))%340
        const n=1.2+1.5*sin(t*3+i)**2
        if(id==='pixelation')box(x,y,n*2,n*2,i%3?hue:ink)
        else nova(x,y,n,i%3?hue:ink)
      }
    }
  }
  // Winter collection. Draw in avatar coordinates, with separate foreground passes.
  function parcel(x,y,s,i,t){
    at(x,y,.23*sin(t*2+i),s,s,()=>{
      const tone=['#f44154','#15bb80','#736aff','#1ec5db'][i%4]
      bloom(0,0,32,tone,.62)
      box(-12,-10,24,21,tone);box(5,-9,7,20,'#17092b66')
      box(-14,-13,28,6,tone);box(-2,-13,4,24,'#ffec93')
      linePath('#ffdd6c',2,[0,-12,-9,-18,-6,-20,0,-13,7,-20,9,-16,0,-12])
    })
  }
  function crystal(x,y,r,angle,color){
    at(x,y,angle,1,1,()=>{
      poly(color,'#ffffff',0,-r,-.28*r,-.38*r,0,0,.24*r,-.35*r)
      poly('#ffffffab',null,0,-r,-.28*r,-.38*r,0,0)
    })
  }
  function flake(x,y,r,phase){
    bloom(x,y,2*r,'#77caff',.4)
    at(x,y,phase,1,1,()=>{
      for(let j=0;j<6;j++){
        c.rotate(PI/3)
        linePath('#eeffff',1.5,[0,0,0,-r])
        linePath('#bcffff',1.5,[-r*.21,-r*.81,0,-r*.58,r*.21,-r*.81])
      }
    })
  }
  function candy(x,y,s){
    at(x,y,0,s,1,()=>{
      for(let i=0;i<31;i++){
        const a=Math.max(0,i-18)*PI/12
        disc(25*(1-cos(a)),-Math.min(i,18)*7-25*sin(a),7,7,i%4<2?'#e11d42':'#fff8ea')
      }
    })
  }
  register('christmastide','Christmastide','italic bold 34px Georgia','#fffaec','#ff6376',-206,(t,remote,front)=>{
    if(!front){
      for(const d of both){
        candy(d*173,25,-d)
        const x=d*108,y=-59+8*sin(t*2+d)
        bloom(x,y,92,d>0?'#62ff96':'#ffce57',.8)
        at(x,y,.09*sin(t*2),-d,1,()=>{
          c.textAlign='center';c.font='112px Georgia, serif'
          c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeText('♞',0,49)
          c.fillStyle=d>0?'#8bff9e':'#ffe688';c.fillText('♞',0,49)
        })
      }
      for(let i=0;i<4;i++)linePath('#fffbd7a6',1,[-173,-114,0,-165+i*16,173,-114])
      flare(0,-148,22,'#fff8c7')
    }
    for(let i=0;i<10;i++){
      const a=i*tau/10+t*.68
      if((sin(a)>0)===front)parcel(cos(a)*130,4+31*sin(a)+7*sin(t*2+i),.64+.16*sin(a),i,t)
    }
  })
  register('skyforge','SKYFORGE','bold italic 28px Georgia','#ddffef','#36d6c3',-286,(t,remote,front)=>{
    if(front){
      box(-28,10,56,22,'#291825');box(-31,8,62,5,'#c38c46')
      for(let j=-2;j<=2;j++)box(j*11,14,2,16,'#654738')
      return
    }
    const y=-161+6*sin(t)
    for(const d of both)linePath('#bf945e',1.5,[d*73,y+31,d*25,21])
    at(0,y,0,1,1,()=>{
      const grad=c.createLinearGradient(-94,0,94,0)
      for(const [p,v] of [[0,'#e84365'],[.18,'#3b122d'],[.5,'#070d1d'],[.8,'#103b40'],[1,'#44eebe']])grad.addColorStop(p,v)
      poly(grad,'#533350',-82,30,82,30,32,115,-32,115)
      disc(0,0,94,94,grad,'#60bdff')
      for(let i=-2;i<=2;i++){
        c.beginPath();c.moveTo(0,-94);c.quadraticCurveTo(i*78,-15,i*14,112);c.strokeStyle='#030713';c.lineWidth=3;c.stroke()
      }
      box(-94,-3,188,7,'#151326');box(-34,105,68,9,'#87633c')
      holidayLights(c,-88,0,176,35,12,3)
      for(let i=0;i<3;i++)disc(0,4,140+i*6,39,null,['#ffd296','#89fddb','#6c93ff'][i],1.2,.26*sin(t+i))
    })
    for(let i=0;i<5;i++)parcel(118*cos(i*1.25+t),-26+24*sin(i*1.25+t),.72,i,t)
  })
  register('express','Express','italic bold 34px Georgia','#ffda86','#5c9fff',-156,(t,remote,front)=>{
    if(front)return
    for(const y of [26,42])linePath('#a4ceff',3,[-216,y-21,208,y+3])
    at(0,-11,.057,1,1,()=>{
      for(let i=0;i<9;i++){
        const x=-173+i*39
        disc(x,27,17,17,'#111020','#8ca1c6',3)
        at(x,27,t*5,1,1,()=>{
          for(let j=0;j<4;j++){c.rotate(PI/4);linePath('#b2c5e1',2,[-15,0,15,0])}
          disc(0,0,5,5,'#e09a47')
        })
      }
      box(-204,3,382,11,'#aa3837')
      for(let i=0;i<2;i++){
        box(-201+i*83,-32,78,35,'#70263e')
        for(let j=0;j<3;j++)parcel(-186+i*82+j*23,-44+sin(t+j)*3,.85,i+j,t)
      }
      box(29,-80,62,83,'#13213c');box(21,-87,77,9,'#c8dcf8')
      box(42,-67,32,31,'#ffb948')
      box(77,-60,92,62,'#142439')
      for(let j=0;j<4;j++)box(83+j*22,-60,4,62,'#917553')
      box(134,-94,19,35,'#13172a');box(128,-100,31,9,'#92755e')
      disc(168,-29,26,32,'#0c0c19','#b18a57',4)
      poly('#ffe68f33',null,171,-36,256,-60,256,2,171,-19)
      flare(172,-28,13,'#ffb731')
      for(let i=0;i<7;i++){
        const u=(t*.63+i/7)%1
        haze(145-182*u,-108-u*64,56+104*u,69+27*u,0,'#a8cdff',1-u)
      }
      holidayLights(c,25,-80,130,38,10,3)
      for(let i=0;i<4;i++)flake(45+31*i,-15,10,t)
    })
  })
  register('atlas_yuletide','A T L A S  :  Y U L E T I D E','italic bold 18px Georgia','#fff9cd','#8ebaff',-94,(t,remote,front)=>{
    if(!front){
      for(let j=0;j<6;j++)orbit(145-j*4,PI,tau,['#ff5e65','#ffad54','#ffe281','#62f8ac','#67cfff','#c088ff'][j],4)
      disc(0,-115,89,89,'#7dbaff40','#dcfbff',3)
      disc(-28,-158,46,16,'#ffffff54',null,1,-.62)
      at(0,-119,t*.24,1,1,()=>{
        for(let j=-1;j<2;j++)disc(0,0,78,17+24*Math.abs(j),null,'#b3f8ff99',1,j*1.15)
        for(let j=0;j<39;j++)nova(sin(j*77)*68,cos(j*32)*51,2,'#ffffff')
      })
      disc(0,-38,75,15,'#2a2539','#ffc277',5)
      for(const d of both){
        const x=d*111
        for(let j=0;j<10;j++)poly(j%2?'#a81732':'#f3faff',null,x-12,-93+j*11,x+12,-101+j*11,x+12,-90+j*11,x-12,-82+j*11)
        for(const y of [-96,13])disc(x,y,23,7,'#e6f4ff','#684454',3)
        flake(x,-131,24,t*d)
      }
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4+t
      if((sin(a)>0)===front)parcel(162*cos(a),8+sin(a)*35,.59,i,t)
    }
  })
  register('parol','P A R O L','italic bold 26px Georgia','#fff0ff','#ed41fa',-56,(t,remote,front)=>{
    if(front)return
    at(0,-153+6*sin(t),.09*sin(t),1,1,()=>{
      bloom(0,0,180,'#c806ff',.82)
      for(let j=0;j<3;j++)at(0,0,t*(j+1)*.4,1,.43,()=>orbit(150,0,PI*2,'#ee99ff99'))
      for(let i=0;i<5;i++){
        c.rotate(PI*.4)
        const col=['#fd1feb','#2bdfff','#ff186f','#9137fa','#2864fa'][i]
        poly(col,'#ffffff',0,0,-31,-43,0,-133,31,-43)
        poly('#120458bb','#ffbbff',0,0,0,-133,31,-43)
        linePath('#ffdbff',2,[-25,-35,0,-107,25,-35])
        flare(0,-133,17,col)
      }
      flare(0,0,49,'#ffbaff')
    })
  })
  register('northern','NORTHERN','italic bold 23px Georgia','#eeffff','#449aff',-74,(t,remote,front)=>{
    if(front){
      at(6*sin(t),43+4*cos(t*2),0,1,1,()=>{
        for(const d of both)at(0,0,0,d,1,()=>{
          poly('#3462ba','#a8faff',9,7,54,-34,40,1,60,-6,32,21)
          crystal(20,0,54,.43,'#67bfff')
        })
        poly('#16357b','#89eeff',-34,-6,0,-24,34,-6,23,22,14,39,-14,39,-23,22)
        crystal(0,15,37,0,'#2cbcff')
        for(const d of both){
          poly('#cbffff','#48faff',d*6,14,d*25,2,d*18,16)
          bloom(15*d,11,14,'#00ffff',.7)
          disc(8*d,31,3,2,'#061545')
        }
        linePath('#9cffff',1.5,[-14,34,0,37,14,34])
      })
      return
    }
    bloom(0,-195,114,'#38aaff',.8);disc(0,-195,43,43,'#a9ecff','#ffffff')
    for(let i=-16;i<=16;i++)box(i*10,-211+31*cos(i*.24+t),8,95+27*sin(i+t),'#12ffe52b')

    // The rider sits behind the dragon's neck.
    for(let i=51;i>=0;i--){
      const x=sin(i*.125+t)*i*1.78,y=16-i*2.85,r=19-i*.32
      disc(x,y,r,r*.79,'#123b95','#62dcff')
      if(i%4===0)crystal(x,y,1.6*r,.4,'#4499ff')
    }
    for(const d of both)at(0,0,0,d,1,()=>{
      const y=-100+32*sin(t*2)
      poly('#193ca0','#aefaff',9,0,73,-25,176,-37,231,y,200,-9,153,13,87,6,56,22)
      for(const [x,h] of [[200,-9],[153,13],[87,6]]){
        poly('#5aaaff','#cfffff',60,-12,231,y,x,h)
        poly('#bafaff99',null,60,-12,231,y,x-9,h-7)
      }
      crystal(33,8,72,1.12,'#398bee')
      flake(134,35+16*sin(t),12,t)
    })
  })
  register('frostveil','Frostveil','italic bold 26px Georgia','#eaffff','#62deff',-59,(t,remote,front)=>{
    if(front)return
    bloom(0,-149,165,'#296eff',.98)
    for(let j=0;j<4;j++)at(0,-149,t+j,1,.8,()=>orbit(100+j*4,0,PI*2,'#6fedff99',2))
    for(let j=0;j<3;j++)disc(0,-266+j*14,139+j*14,14,'#140f35','#bdeaff',2)
    for(let i=-2;i<=2;i++){
      const s=i===0?1:i%2?.54:.86
      at(68*i,-155+9*sin(t+i),i*.14,s,s,()=>{
        poly('#120c28','#eeaa88',0,-82,20,-28,43,-55,32,8,0,86,-32,8,-43,-55,-20,-28)
        poly('#853973','#ffe388',0,-57,24,0,0,57,-24,0)
        poly('#071744','#95faff',0,-48,14,0,0,48,-14,0)
        flare(0,0,23,'#54ffff')
      })
    }

    for(const d of both)at(0,0,0,d,1,()=>{
      poly('#100d29','#dcb375',110,-190,156,-228,143,-111,85,23,97,-113)
      crystal(118,-96,77,.26,'#229ccc')
    })
    poly('#110f2b','#efc586',-51,34,-55,-64,-27,-91,0,-119,27,-91,55,-64,51,34)
    poly('#2f2774','#6aeaff',-38,20,-42,-57,0,-96,42,-57,38,20)
    for(let i=-3;i<=3;i++)linePath('#7464b6',2,[i*10,-81+Math.abs(i)*7,i*10,12])
    disc(0,45,83,19,'#101531','#dba762',4)
    disc(0,39,68,14,'#352f65','#6dfaff',2)
    box(-48,11,96,19,'#151337')
    box(-47,10,94,5,'#c68b51')
    for(const d of both)at(0,0,0,d,1,()=>{
      poly('#171334','#ebb578',32,35,32,-14,52,-24,57,34)
      crystal(44,-19,31,0,'#2094df')
      disc(44,-14,15,5,'#413971','#ffe097',2)
      flare(44,-33,10,'#72ffff')
    })
  })
  register('snow_spirit','Snow Spirit','italic bold 26px Georgia','#ffffff','#9fefff',-62,(t,remote,front)=>{
    if(!front){
      bloom(-48,-127,191,'#71aaff',.86)
      disc(101,-166,39,39,'#ffffff');disc(90,-168,35,35,'#253f92')
      flare(101,-224,19,'#ffffff')
      at(-49,-188+6*sin(t),0,1,1,()=>{
        disc(0,0,29,34,'#e5faff')
        linePath('#4777bb',2,[11,3,20,6,25,2])
        poly('#628be3','#ffffff',-30,15,12,29,1,92,71,111,85,212,-78,212)
        linePath('#dafaff',14,[-19,38,18,77,79,45,95,45])
        flake(90,17,20,t)
        for(let i=0;i<7;i++){
          c.beginPath();c.moveTo(27,-9);c.bezierCurveTo(6,-121,-210+i*14,93,-44+i*9+10*sin(t),227)
          c.quadraticCurveTo(-68,74,27,-9);c.fillStyle='#cef2ffab';c.fill()
        }
      })
    }
    for(let i=-6;i<=6;i++)if((Math.abs(i)%2===1)===front)crystal(i*21,46+5*cos(i+t),37+Math.abs(i)*10,i*.21,'#89cdff88')
  })

  register('krampus','Krampus','italic bold 26px Georgia','#edefee','#7975df',-83,(t,remote,front)=>{
    if(front)return
    for(let i=0;i<15;i++)haze(95*cos(t+i),20+18*sin(t+i),99,30,.1,'#0c1026',.72)
    at(0,-153+5*sin(t*1.6),-.06,1,1,()=>{
      // Frostbitten coat, torn hems and reaching hands
      for(const d of both)at(0,0,0,d,1,()=>{
        poly('#181832','#6c709a',-3,3,61,-4,84,66,72,126,104,181,54,164,45,189,12,168,-3,183)
        for(let i=0;i<6;i++)linePath('#565e8977',2,[i*9,64,i*12+16,164+8*sin(i+t)])
        linePath('#ae9ab0',3,[6,19,8,121,22,171])
        at(56,15,.09*sin(t*2+d),1,1,()=>{
          poly('#292b51','#8789ba',-12,-19,23,-12,70,30,40,59,-19,29)
          for(let j=0;j<10;j++)disc(36+j*3,50-j*2,9,10,j%2?'#8681a0':'#b0a9c5')
          disc(60,55,22,19,'#101125','#544c6d')
          for(let j=0;j<4;j++){
            const x=44+j*10
            linePath('#151322',7,[x,57,x+5,73,x-2,84-j*2])
            linePath('#c6bad7',1.6,[x+7,68,x+4,79,x-3,87-j*2])
          }
        })
        for(let j=0;j<12;j++){
          const x=8+j*5,y=41-j*4
          poly(j%2?'#666688':'#9394b7',null,x-15,y-24,x+12,y-19,x+6,y+14+8*sin(j))
        }
      })
      for(let j=0;j<4;j++)disc(0,57+j*20,3,3,'#cfb482')
      at(10,-10,.20+.06*sin(t),1,1,()=>{
        for(const d of both)at(0,0,0,d,1,()=>{
          for(let j=0;j<24;j++){
            const a=j*.182
            disc(31+29*sin(a)+j*1.45,-13-35*(1-cos(a)),14-j*.55,14-j*.55,j%3?'#1a192f':'#585674')
          }
          poly('#4a4569','#aaa4bf',22,-7,63,-29,43,9,18,18)
        })
        poly('#22223e','#8f8fb3',-39,-28,-10,-47,30,-38,40,-9,24,29,0,46,-30,18)
        for(const d of both){
          poly('#bafaff','#48beff',6*d,0,28*d,-10,20*d,3,9*d,6)
          bloom(17*d,0,22,'#448aff',.86)
          crystal(15*d,17,14,PI,'#eee2cb')
        }
        poly('#4c5274',null,0,-12,8,12,-9,11)
        poly('#bbbdd5',null,-14,29,0,36,16,27,6,56)
      })
    })
    for(let i=0;i<25;i++)disc(129*sin(i*7+t*.2),50-(i*47+t*31)%290,1.4,1.4,'#c7eaff')
  })
  register('frozen','Frozen','italic bold 26px Georgia','#f3ffff','#70caff',-73,(t,remote,front)=>{
    if(!front){
      bloom(0,-153,103,'#60bdff',.85)
      flake(0,-153,39+4*sin(2*t),t*.24)
      flare(0,-153,35,'#cfffff')
      for(const d of both){
        haze(d*34,3,68,31,d*.25,'#78cfff',.88)
        flare(d*49,5,21,'#bbffff')
        for(let i=0;i<5;i++)crystal(d*(27+i*14),43,24+14*sin(i+t),d*(.4+i*.2),'#76ceff88')
      }
    }
    for(let i=0;i<14;i++){
      const a=i*2.4+t*.6
      if((sin(a)>0)===front)flake(111*cos(a),48-(i*71+t*24)%232,3+i%5,a)
    }
  })
  auraScenes.neferkhaf=(t,remote,front)=>{
    const gold='#ffd991',ivory='#fff4d5',sway=12*sin(t*1.35)
    if(!front){
      haze(0,-65,210,171,0,'#885538',.78)
      for(let j=0;j<12;j++){
        const angle=t*.84+j*2.4
        haze(124*cos(angle),31+25*sin(angle),93,16,.22*sin(angle),'#eab772',.52)
      }
      for(let j=0;j<11;j++)at(0,40-j,0,1,.21,()=>{
        orbit(57+j*12,t+j,t+j+4.1,j%3?'#ffc67799':ivory,j%3?2:4)
      })
      // Overlapping armoured segments along the arch, from the sand to the jaws.
      for(let j=0;j<25;j++){
        const u=j/24,a=u*2.98
        const x=18+70*cos(a)+sway*u,y=29-188*sin(a)-83*u
        const r=31+9*cos(a*2)+4*sin(t*3-a)
        const rot=Math.atan2(70*sin(a)-sway/2.98,-188*cos(a)-83/2.98)
        at(x,y,rot,1,1,()=>{
          const g=c.createLinearGradient(-r,0,r,0)
          ;['#332017','#986439','#deb476','#735031','#39281f'].forEach((col,k)=>g.addColorStop(k/4,col))
          disc(0,0,r,23,g,j%3?'#bf905a':ivory,j%3?1:3)
          if(j%3===0){
            linePath(gold,2,[-r,0,-r*.6,10,0,13,r*.6,10,r,0])
            for(const d of both)poly('#674025',gold,d*r,0,d*(r+13),-14,d*(r-5),-11)
          }
        })
      }
      for(const d of both){
        let px=17,py=-200
        for(let i=1;i<=27;i++){
          const u=i/27,x=17+d*(130*u+16*sin(PI*u+t)*u),y=-200+244*u*u
          at(x,y,Math.atan2(y-py,x-px),1,1,()=>{
            disc(0,0,9,i%2?4:2,'#241c18',gold,1.3)
            box(-5,-1,10,2,'#b29a76')
          })
          px=x;py=y
        }
      }
      at(-52+sway,-79+4*sin(3*t),.26,1,1,()=>{
        disc(0,-13,41,44,'#be9052',gold,3)
        bloom(0,-24,67,ivory,.98)
        disc(0,0,42,30,'#452917',ivory,3)
        for(let i=0;i<24;i++){
          const a=i*PI/12
          poly(ivory,gold,42*cos(a-.1),30*sin(a-.1),42*cos(a+.1),30*sin(a+.1),26*cos(a),15*sin(a))
        }
        disc(0,0,23,13,'#fff9ce')
        bloom(0,2,50,'#ffffff',.98)
        flare(0,0,16,ivory)
      })
    }
    for(let i=0;i<(remote?55:155);i++){
      if((i%5===0)!==front)continue
      const u=(i*.618+t*.29)%1,a=i*17+t*1.5
      const x=(90+80*sin(i))*cos(a),y=56-u*(front?55:245)+17*sin(a)
      box(x,y,1+i%3,1.5,i%3?gold:ivory)
      if(i%19===0)flare(x,y,6,ivory)
    }
  }
  register('santa_clause','Santa Clause','italic bold 27px Georgia','#ffedb9','#d02949',-76,(t,remote,front)=>{
    if(!front){
      haze(0,-153,236,163,0,'#102345',.95)
      bloom(0,-177,155,'#9bdeff',.85)
      disc(0,-177,91,91,'#ebf8ff','#ffffff',3)
      for(let j=0;j<20;j++)disc(58*cos(j*2.41),-177+62*sin(j*4),4+j%11,3+j%9,'#94c9e329')
      for(const d of both)for(let i=0;i<4;i++){
        const x=d*(88+i*28),y=-40+sin(i*7)*17
        for(let j=0;j<4;j++)poly('#093443','#9ae7ff',x-31+j*4,y-j*20,x,y-54-j*20,x+31-j*4,y-j*20)
      }
      at(6*sin(t),-160+7*sin(2*t),-.14,1,1,()=>{
        for(let i=0;i<4;i++)parcel(-138+i*15,-8-i%2*13,.76,i,t)
        disc(-70,-18,22,25,'#c31935','#ffdb87')
        disc(-69,-44,17,17,'#ffd2a1')
        disc(-63,-35,16,13,'#fffdf2')
        disc(-58,-43,5,4,'#e6563f')
        disc(-63,-49,2,2,'#262038')
        poly('#cf1b34','#ffd38d',-89,-53,-96,-77,-69,-69,-50,-53)
        disc(-69,-54,22,5,'#fffafa');disc(-96,-76,6,6,'#ffffff')
        poly('#97142a','#ffc858',-159,-10,-89,1,-35,-5,-22,-20,-12,-15,-31,22,-132,22)
        linePath('#ffdc81',4,[-153,30,-32,30,-9,21,-8,14])
        for(let i=0;i<5;i++)nova(-125+i*20,11,5,'#ffec9f')
        linePath('#ffc959',2,[-39,-13,36,-4,69,-32,111,-17,147,-49])
        for(let j=0;j<2;j++)at(39+j*81,-16-j*21+6*sin(3*t+j),0,.87,.87,()=>{
          for(const d of both){
            const step=d*14*sin(t*4+j)
            linePath('#5b3023',6,[d*18,5,d*24+step,23,d*39+step,28])
            linePath('#78412c',3,[29,-31,15+d*10,-55,12+d*15,-68])
            linePath('#78412c',3,[15+d*10,-55,1+d*10,-56,2+d*10,-63])
          }
          disc(0,0,31,14,'#713727','#ffcd83')
          linePath('#713727',14,[18,0,30,-26])
          disc(36,-27,15,10,'#82432a');disc(38,-30,2,2,'white')
          disc(51,-25,5,5,'#ff3035');bloom(51,-25,16,'#ff3426',.81)
          disc(26,-15,6,4,'#ffb927')
        })
      })
    }
    for(let i=0;i<10;i++){
      const a=i*PI/5+t*.73
      if((sin(a)>0)===front)parcel(145*cos(a),22+sin(a)*32+4*sin(t*3+i),.63,i,t)
    }
    if(front)for(let j=0;j<8;j++)flake(175*cos(j*2.4+t*.12),58-(j*41+t*27)%310,5+j%4,t+j)
  })
  function crown(x,y,s,color){
    at(x,y,0,s,s,()=>{
      poly('#190b37',color,-26,9,-33,-18,-15,-5,-9,-24,0,-10,11,-24,16,-5,33,-18,26,9)
      box(-26,12,52,3,color)
      for(const d of [-1,0,1])flare(d*17,2,d?3:6,color)
    })
  }
  function throne(hell){
    return (t,remote,front,color)=>{
      const gold=hell?'#ffb541':'#edbcff',dark=hell?'#200808':'#0d0629'
      if(!front){
        disc(0,-132,102,102,dark,color,3)
        for(let i=0;i<48;i++){
          const a=t*.22+i*PI/24,r=i%4?112:123
          linePath(i%4?color:gold,2,[104*cos(a),-132+104*sin(a),r*cos(a),-132+r*sin(a)])
        }
        for(const d of both)at(0,0,0,d,1,()=>{
          poly(dark,gold,0,40,58,40,79,-22,54,-52,82,-191,47,-161,0,-236)
          for(let i=0;i<4;i++)linePath(i===0?gold:color,1.3,[7+i*10,10,15+i*10,-125,5+i*16,-196+i*12])
          poly('#171225',gold,24,39,73,25,61,-22,34,-26)
          flare(50,-22,8,color)
          if(hell){
            at(149,-92+9*sin(t*1.6+d),d*.08,1,1,()=>{
              box(-16,-78,32,158,'#230d14')
              for(let i=-1;i<=1;i++)box(i*11-1,-78,2,157,color)
              for(let i=-2;i<=2;i++)poly('#361221',gold,-21,i*37-4,21,i*37-10,21,i*37,-21,i*37+6)
              for(let i=0;i<7;i++){
                const x=sin(i*35)*18
                poly(i%2?'#ffb72a':'#ef2516',null,x-8,-81,x+7,-81,x+sin(t*5+i)*12,-115-28*cos(t*4+i))
              }
              flare(0,-90,15,gold)
            })
            for(let j=0;j<4;j++)at(65+j*32,40-j*4,.18+j*.16,.78,.85+j*.09,()=>{
              poly('#080818',color,0,8,-9,-66,0,-83,9,-66)
              linePath(gold,2,[0,-9,0,-99]);box(-19,-76,38,5,'#c46720')
              flare(0,-78,5,color)
            })
          }
        })
        if(hell){
          for(let i=0;i<(remote?14:48);i++){
            const x=sin(i*31)*205,h=20+55*(.5+.5*sin(i+t*4))
            poly('#ff35083d',null,x-12,44,x+13,44,x+sin(t*4+i)*16,44-h)
            bloom(x,39,28,color,.24)
          }
          at(0,-167+sin(t*2)*5,0,.8+.22*cos(t*3),1,()=>{
            bloom(0,0,85,color,.8)
            poly('#ff6506',gold,0,-52,14,0,0,46,-14,0)
            poly('#fff6a1',null,0,-52,5,0,0,46,-10,0)
            flare(0,0,12,gold)
          })
          for(const d of both)at(0,-159,0,d,1,()=>poly('#100510',color,5,0,40,-20,60,-66,51,-19,17,14))
        }else{
          for(let k=0;k<4;k++)at(0,-145-k*25,.33*sin(t*.75+k),1,.25,()=>{
            const r=136-k*20
            disc(0,0,r,r,'#0b0124c0',color,5)
            for(let j=0;j<7;j++){
              const a=t*(k%2?1:-1)+j*tau/7
              orbit(r-7,a,a+.69,gold,2);nova(r*cos(a),r*sin(a),8,gold)
            }
          })
          if(!remote)for(let k=0;k<6;k++){
            const a=t*.61+k*PI/3
            haze(110*cos(a),-58+65*sin(a),176,104,a,'#9b37ff',.76)
            for(let j=0;j<16;j++)nova(123*cos(a+j*.022),-58+67*sin(a+j*.022)+sin(j*7)*11,1.8,gold)
          }
          crown(0,-174,1.5+.08*sin(t*2),gold)
          for(let j=0;j<3;j++)disc(0,-26,166-j*12,105-j*10,null,'#b060ff90',2,.3*sin(t+j))
        }
      }
      if(!hell)for(let i=0;i<8;i++){
        const a=t*.48+i*PI/4
        if(front!==(sin(a)>.72))continue
        const x=169*cos(a),y=-90+137*sin(a),r=15+5*sin(a)
        bloom(x,y,r*3.4,color,.7)
        disc(x,y,r,r,dark,gold,2);disc(x-3,y-3,r*.6,r*.6,'#6923aa')
        flare(x-5,y-6,5,gold)
        if(i%2===0)crown(x,y-r-10,.51,gold)
      }
    }
  }
  register('hellborn','H E L L B O R N','bold 23px Georgia','#ffd281','#ff370d',-269,throne(true))
  register('dreammetric','D R E A M M E T R I C','bold 17px Georgia','#ffedff','#e031ff',-66,(t,remote,front,hue)=>{
    const pulse=.5+.5*sin(t*3),y=-166+6*sin(1.7*t)
    if(!front){
      bloom(0,y,175,hue,.7)
      for(let j=0;j<7;j++){
        const x=sin(j*3.43+t*.24)*44
        poly('#ff69ff25',null,x-2,45,x-13,y,x+8,y,x+4,45)
        linePath('#ffabff88',1,[x,y,x*.66,44])
      }
      at(0,y,0,1,1,()=>{
        c.globalCompositeOperation='lighter'
        for(let l=0;l<3;l++){
          const r=[78+6*pulse,54,30][l]
          at(0,0,l===0?.08*sin(t*1.6):t*(l===1?.44:-.7),1,1,()=>{
            for(let k=0;k<5;k++)at(0,0,k*tau/5,1,1,()=>{
              const x=r*.27,b=-r*.37
              poly('#940ed449',null,0,-r,-x,b,0,0)
              poly('#ff97f13a',null,0,-r,x,b,0,0)
              linePath('#af11e875',9,[0,-r,-x,b,0,0,x,b,0,-r])
              linePath('#ffbaff',1.8,[-x,b,0,-r,x,b])
              linePath('#eb5bff99',1,[0,0,0,-r])
              bloom(0,-r,r*.42,hue,.95)
              if(!l)flare(0,-r,5,'#ffbafa')
            })
          })
        }
        at(0,0,0,1,.04,()=>bloom(0,0,177,'#ef75ff',.85))
        flare(0,0,14+pulse*5,'#ffd9ff')
        if(!remote)haze(0,0,212,190,t*.3,hue,.45)
      })
    }
    for(let i=0;i<3;i++){
      const a=i*tau/3+t*.84
      if(front!==(sin(a)>0))continue
      const x=cos(a)*135,v=-119+sin(a)*27+12*cos(3*t+i)
      bloom(x,v,48,hue,.78)
      at(x,v,a,1,1,()=>{
        for(let j=0;j<4;j++)at(0,0,j*tau/4,1,1,()=>poly('#ffa6ff80','#fff2ff',0,-21,-5,-5,0,3,5,-5))
        flare(0,0,9,'#ff85ff')
      })
    }
  })
  register('monarch','M O N A R C H','bold 24px Georgia','#f3d9ff','#8732ff',-270,throne(false))

  register('pixelation','▣ PIXELATION ▣','bold 23px Silkscreen','#83fffb','#36e4ff',-71,(t,remote,front)=>{
    const style=sceneStyles.pixelation
    const hue='#'+[0,2,4].map(i=>Math.round(147+107*cos(t*2+i)).toString(16).padStart(2,'0')).join('')
    style.color=style.glow=hue
    bloom(0,-173,109,hue,.65);bloom(0,8,90,hue,.53)
    const y=-180+6*sin(3*t),pulse=t*1.1%1
    style.font='bold '+(19+3*(1-pulse)**3)+'px Silkscreen'
    if(!front){
      const words=['PLAYER ONE','INSERT COIN','LEVEL UP','CONTINUE?']
      c.font='13px monospace';c.textAlign='center';c.fillStyle=hue
      c.fillText(words[Math.floor(t/3)%4].slice(0,Math.floor(t%3*8))+'_',0,-110)
      poly(hue+'22',null,0,y,96,44,-96,44)
      for(let j=0;j<3;j++){
        const a=t*(1.3+j*.9),r=43-j*12,v=[]
        for(let i=0;i<8;i++){
          const x=(i&1?1:-1)*r,z=(i&2?1:-1)*r,h=(i&4?1:-1)*r
          const depth=x*sin(a)+z*cos(a)
          v.push([x*cos(a)-z*sin(a),y+h*cos(a*.65)+depth*sin(a*.65)])
        }
        for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(bit&i))linePath(j===1?'#ffffff':hue,2,[...v[i],...v[i|bit]])
      }
      flare(0,y,18,hue)
      for(let j=0;j<18;j++){
        const a=j*2.4+t
        at(cos(a)*pulse*132,y+sin(a)*pulse*80,a,1,1,()=>box(-3,-3,6,6,hue))
      }
      for(const d of both){
        for(let k=0;k<2;k++)for(let j=-3;j<=3;j++){
          box(d*(67+28*k+10*sin(t*4)-Math.abs(j)*5),j*5,6,6,hue)
          box(j*5,-272-k*16+Math.abs(j)*5+sin(t*3)*6,6,6,hue)
        }
        const points=[]
        for(let j=0;j<15;j++)points.push(d*(105+j*3+sin(j*27+Math.floor(t*8))*23),-205+j*17)
        linePath(hue+'78',2,points)
      }
    }else flare(0,-4,8,hue)
    for(let i=0;i<72;i++){
      const a=i*tau/72+t*.36
      if(front!==(sin(a)>0))continue
      const x=156*cos(a),z=49+sin(a)*41
      for(let j=0;j<2+6*sin(5*a+t*3)**2;j++)box(x,z-j*5,5,4,hue)
      const r=178*((pulse+i%4)/4)
      box(cos(a)*r,46+sin(a)*r*.23,5,5,hue)
    }
  })
  register('equinox','『 EQUINOX 』','bold 24px Georgia','#ffffff','#b6c1de',-270,(t,remote,front)=>{
    const phase=t*1.4,white='#ffffff',black='#030309',flip=Math.floor(phase)%2
    const ink=i=>(i+flip)%2?white:black
    if(!front){
      for(let j=0;j<2;j++)disc(0,50,189-j*13,44-j*5,null,ink(j),5)
      for(let j=-22;j<=22;j++){
        const h=12+40*sin(t*5+j*.61)**2
        box(j*8,35-h,6,h,ink(j+22))
      }
      disc(0,-119,181,114,null,white,1.6,sin(t*.5)*.24)
      for(let i=0;i<2;i++){
        const a=t*.72+i*PI,x=132*cos(a),y=-112+48*sin(a),r=55+4*sin(phase*tau)
        bloom(x,y,95,white,.55)
        disc(x,y,r,r,ink(i),ink(1-i),3)
        if(!remote)haze(x,y,r*3,r*3,a,white,.68)
        for(let j=0;j<5;j++)disc(x,y,r+5*sin(j+t),r*.9,null,'#ffffff90',1,j+t)
        bloom(x,y,65,white,.43)
        disc(x,y,r*1.48,r*.46,null,white,2,a)
        nova(x,y,23,ink(1-i))
        for(let j=0;j<18;j++){
          const b=j*tau/18+t
          nova(x+cos(b)*(r+6),y+sin(b)*(r+6),2,white)
        }
      }
      flare(0,-132,18,white)
      c.font='bold 17px serif';c.textAlign='center'
      for(let j=0;j<4;j++){
        const a=j*PI/3+PI
        const x=75*cos(a),y=-45+41*sin(a)
        disc(x,y,15,15,ink(j),ink(j+1),1.5)
        c.fillStyle=ink(j+1);c.fillText('陰陽衡無'[j],x,y+6)
      }
    }else{
      c.textAlign='center';c.fillStyle=white;c.font='bold 27px serif';c.fillText('衡',0,69)
    }
  })
  register('breakthrough','B R E A K T H R O U G H','bold 19px Goldman','#ffffff','#c2d0e0',-288,(t,remote,front)=>{
    if(!front){
      disc(0,49,194,44,'#04050b','#dddded',2)
      poly('#1c202b','#8796a2',-74,-40,74,-40,130,86,-130,86)
      linePath('#ffffff',4,[0,-70,-13,15,11,45,-8,57,4,86])
      for(const k of [-2,2,-1,1,0]){
        at(k*77,9+10*sin(t+k),k*.16,k? .67:1,1-Math.abs(k)*.245,()=>{
          const gap=3+sin(t*2+k)*2
          for(const d of both)at(d*gap,0,0,1,1,()=>{
            poly('#090a10','#828898',d*53,21,d*53,-239,d*41,-263,5,-263,-8,-201,11,-177,-7,-118,6,-93,-12,-30,3,18)
            poly('#242734',null,d*52,-235,d*42,-258,d*39,-10,d*52,19)
            linePath('#ffffff',2,[5,-263,-8,-201,11,-177,-7,-118,6,-93,-12,-30,3,18])
            linePath('#adb5c7',.8,[11,-177,d*31,-191,d*28,-193,d*51,-222])
          })
          bloom(0,-168,k?67:163,'#88a4ff',.85)
          flare(0,-168,k?14:32,'#ffffff')
          if(!k)linePath('#e4efff99',1,[-204,-168,204,-168])
          linePath('#ffffffbe',1,[-95,-163,88,-173])
        })
      }
      for(let j=0;j<64;j++){
        const d=j%2?1:-1,x=(j*31+t*40)%190
        nova(x*d,-168+sin(x*.037+j*.3)*x*.2,1.6,'#ffffff')
      }
      bloom(0,43,86,'#ffffff',.85)
    }else for(let i=0;i<(remote?9:30);i++){
      const y=70-(i*61+t*35)%300,x=sin(i*18)*205
      at(x,y,i+t*.7,1,1,()=>poly('#cad9ff49','#ecf6ff90',-6,-10,6,-6,2,14))
    }
  })

  register('tree_house','T R E E  H O U S E','bold 20px Georgia','#e5ffbd','#68ff51',-49,(t,remote,front,hue)=>{
    const night=lighting==='NIGHTTIME',wood=night?'#110d1f':'#593317'
    const leaves=night?['#1b0828','#690d46','#b11548','#ec4587']:['#043b33','#076238','#4b9b29','#b3dc41']
    const light=night?'#ff8bce':'#f6ff96'
    sceneStyles.tree_house.color=light;sceneStyles.tree_house.glow=hue
    if(!front){
      for(const d of both)at(0,0,0,d,1,()=>{
        poly(wood,'#190f19',0,-105,85,-245,53,-230,15,-177,18,-277,-8,-236,-9,-124,43,-55,16,30,0,44,114,64,61,24,71,-62)
        for(let j=0;j<7;j++)linePath('#00000060',2,[j*3,-175,49+j*3,-51,27+j*3,26,54+j*5,53])
        at(102,-103,0,1,1,()=>{
          for(let j=0;j<11;j++)box(j*7-38,-54,6,56,wood)
          box(-34,-50,64,51,wood)
          for(let j=0;j<3;j++){
            box(-29+j*21,-38,15,28,'#1b1110')
            box(-27+j*21,-36,11,19,'#ffb747')
            box(-23+j*21,-36,2,20,wood)
            bloom(-21+j*21,-24,24,'#ffb12b',.58)
          }
          poly(wood,'#b86931',-51,-49,-4,-89,43,-51)
          for(let j=0;j<4;j++)linePath('#26181a',2,[-44+j*6,-51,-4,-85+j*6,39-j*6,-51])
          box(-46,0,88,7,wood);box(-45,-16,86,3,'#cf9150')
          for(let j=0;j<9;j++)box(-43+j*10,-16,3,18,wood)
          for(let j=0;j<14;j++)box(3,8+j*10,19,2,hue)
          box(2,7,2,138,light);box(21,7,2,138,light)
        })
      })
      for(let j=-9;j<=9;j++)flare(j*7,-134-j*j*.34,2.7,'#ffdf67')
      for(let i=0;i<80;i++){
        const x=sin(i*18)*155,y=-258+cos(i*13)*36+x*x*.002
        disc(x,y,20+i%17,30,leaves[i%3])
      }
      for(let i=0;i<(remote?180:660);i++){
        const x=sin(i*18.31)*177,y=-260+cos(i*14)*51+x*x*.002
        box(x+sin(i+t)*3,y,3+i%5,4,leaves[i%4])
        if(i%11===0)nova(x,y,2,light)
        if(i%19===0&&!remote)bloom(x,y,13+7*sin(t*2+i),hue,.65)
      }
      for(let j=-9;j<=9;j++){
        const x=19*j,h=40+70*sin(j*13)**2
        poly(hue+'16',null,x,-296,x+15,-296,x+35,55,x+9,55)
        for(let k=0;k<h;k+=5)box(x+sin(t+k*.1+j)*3,-238+k,3,6,leaves[1+k%3])
      }
      bloom(0,0,107,hue,.95)
      disc(0,0,38,38,hue+'55',light,2)
      for(let i=0;i<7;i++)disc(0,0,43,33,null,hue+'ba',1.5,t+i)
    }else{
      for(let i=0;i<(remote?80:260);i++){
        const x=sin(i*7.7)*158,y=54+cos(i*31)*23
        linePath(leaves[i%4],2,[x,y,x+sin(t+i)*4,y-8-i%8])
        if(i%6===0)nova(x,y-10,2,light)
      }
      for(let j=0;j<12;j++)flare(sin(j*22+t*.25)*148,44+cos(j*18+t)*18,3,hue)
    }
  })
})()
