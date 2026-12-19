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
  if(a.id==='leviathan')drawLeviathanTitle()
  else write(style.title,0,style.font,style.color,style.inverse?2:3.4)
  if(style.subtitle)write(style.subtitle,17,'bold italic 13px Georgia',style.color,2)
  if(name)write(name,-gap-17,'bold 15px Goldman','#a6ffea',3)
  ctx.restore()
}

// Small jointed, silver-haired avatar for the high-tier effects.
function drawSceneAvatar(id,style,t,actor,equipment,size){
  const suit=actor===player?wardrobe.worn:actor.outfit
  const seated=id==='sovereign', side=id==='ruins'||id==='gargantua'
  const pale=['memory','symphony','luminosity','starscourge_radiant','chromatic_genesis','ruins'].includes(id)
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
    const raised=id==='atlas'?2.8:id==='archangel'&&d===-1?1.12:id==='luminosity'?1.3:seated ? .44 : side ? .89 : .32
    ctx.rotate(-d*(raised+.12*drift)+walk*.24)
    block(-5,0,11,25,coat,shadow)
    block(-5,18,11,8,'#20233e','#050510')
    ctx.fillStyle=accent;ctx.fillRect(-5,16,11,2)
    wearPart(ctx,4,suit?.[1],0,0,.9,.82)
    drawGlove(0,24,equipment[d<0?'right':'left'])
    ctx.restore()
  }
  block(-12,-38,24,21,'#efdad5','#b39599')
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
