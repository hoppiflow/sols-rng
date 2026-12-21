// Shared stage for the reference auras. Each artist draws its own two layers around the avatar.
const auraScenes=Object.create(null)
const sceneStyles={
  oblivion:{title:'O B L I V I O N',color:'#f5ddff',glow:'#992aff',font:'italic bold 26px Goldman',line:true,y:-68},
  memory:{title:'M E M O R Y',color:'#fffaff',glow:'#a28dff',font:'italic bold 26px Georgia',line:true,y:-68},
  neferkhaf:{title:'N E F E R K H A F',color:'#fff2b7',glow:'#ff961a',font:'bold 21px Georgia',line:true,y:-65},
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
  write(challengeTier(a.id)||'1 in '+format(a.chance),style.below?18:-gap,'bold 12px Goldman',style.color,2.4)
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
  drawSceneAvatar(a.id,style,t,actor,equipment,size)
  ctx.save()
  scene(t,remote,true)
  ctx.restore()
  if(!cutscene)sceneCaption(style,a,remote,name,remote?actor.y*canvas.height/.8:y,scale)
  ctx.restore()
}

const featuredIds=Object.keys(sceneStyles)
for(const id of ['oblivion','memory','neferkhaf','crimson_moon']){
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
