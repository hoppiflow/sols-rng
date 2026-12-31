// The same world coordinates drive both cameras. Load Three only on request.
const view3d=(()=>{
  let enabled=false,loading=false,T,renderer,scene,camera,rig,legs,arms,light
  let yaw=0,pitch=.59,zoom=1,drag,key='',W,H,unit,targets=[]
  const {sin,cos,PI}=Math
  const active=()=>enabled&&!ocean.active&&['town','cave','cove'].includes(area)
  window.orbitTouch=x=>active()&&x>canvas.width*.5
  let heading=0,skipTap=0,portrait,portraitCamera
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  function clear(){
    scene?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();o.dispose?.()}})
    scene=null;key='';targets=[]
  }
  function stop(){
    enabled=false;clear();renderer?.dispose();renderer=null;drag=null
    yaw=0;pitch=.59;zoom=1
  }
  async function toggle(){
    if(loading)return
    if(enabled){stop();notifyPlayer('2D mode','Classic camera restored.');return}
    loading=true
    try{
      if(!window.THREE)await new Promise((ok,fail)=>{
        const tag=document.createElement('script')
        tag.onload=ok;tag.onerror=fail;tag.src='/three.min.js';document.head.append(tag)
      })
      T=window.THREE
      renderer=new T.WebGLRenderer({antialias:true,alpha:true})
      renderer.domElement.addEventListener('webglcontextlost',()=>{if(enabled)failView()})
      enabled=true
      notifyPlayer('3D mode',matchMedia('(pointer:coarse)').matches?'Move on the left · Look on the right · sols3d to exit':'Right drag to orbit · Scroll to zoom · sols3d to exit')
    }catch(e){failView(e)}finally{loading=false}
  }
  function failView(e){
    console.warn('3D unavailable',e);stop()
    notifyPlayer('Classic camera','3D needs WebGL. Check hardware acceleration.')
  }
  canvas.addEventListener('contextmenu',e=>{if(active())e.preventDefault()})
  canvas.addEventListener('pointerdown',e=>{
    if(active()&&(e.button===2||e.pointerType==='touch'&&e.clientX>canvas.width*.5)){
      drag={x:e.clientX,y:e.clientY,id:e.pointerId}
      canvas.setPointerCapture(e.pointerId)
    }
  })
  canvas.addEventListener('pointermove',e=>{
    if(!active()||drag?.id!==e.pointerId)return
    yaw-=(e.clientX-drag.x)*.006
    if(e.pointerType==='touch'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>2)skipTap=performance.now()+300
    pitch=clamp(pitch+(e.clientY-drag.y)*.005,.27,1.18)
    drag.x=e.clientX;drag.y=e.clientY
  })
  canvas.addEventListener('lostpointercapture',()=>drag=null)
  canvas.addEventListener('wheel',e=>{
    if(!active())return
    e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.64,2.4)
  },{passive:false})
  function direction(x,y){
    if(x||y)heading=yaw+Math.atan2(x,y)
    return [x*cos(yaw)+y*sin(yaw),y*cos(yaw)-x*sin(yaw)]
  }
  const X=x=>(x/W-.5)*1580,Z=y=>(y/H-.5)*1150
  function build(){
    clear()
    W=canvas.width;H=canvas.height;unit=Math.min(W/1000,H/700)
    renderer.setSize(W,H,false)
    scene=new T.Scene()
    camera=new T.PerspectiveCamera(49,W/H,4,5500)
    const cave=area==='cave',beach=area==='cove',night=lighting==='NIGHTTIME'
    const b=biomes[world.index]
    const sky=cave?'#16122e':world.index?b.sky:night?'#193461':'#92d8ff'
    scene.background=new T.Color(sky)
    scene.fog=new T.FogExp2(sky,cave?.00077:.00049)
    scene.add(new T.HemisphereLight(cave?'#ac96ff':'#eaf6ff','#826c9e',night?1.22:1.75))
    light=new T.DirectionalLight(cave?'#88eeff':world.index?b.color:'#fff0cd',night?1.35:2)
    light.position.set(-5,9,4);scene.add(light)
    const batches=new Map(),obj=new T.Object3D()
    function add(type,x,y,z,w,h,d,col,ry=0,rz=0){
      if(!batches.has(type))batches.set(type,[])
      obj.position.set(x,y,z);obj.rotation.set(0,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix()
      batches.get(type).push([obj.matrix.clone(),new T.Color(col)])
    }
    const box=(...args)=>add('box',...args)
    const cone=(...args)=>add('cone',...args)
    const gem=(...args)=>add('gem',...args)
    const lit=(...args)=>add('lit',...args)
    const snow='#d7edff'
    const rand=i=>Math.abs(sin(i*47.63+5)*3217)%1
    box(0,-95,0,1680,180,1230,cave?'#292442':beach?'#dca967':'#a2bbd2')
    box(0,-183,0,7800,4,7800,beach?'#145e8d':'#3e7599')
    for(let i=0;i<32;i++)for(let j=0;j<24;j++){
      const n=rand(i*73+j)
      box(i*52-806,-5,j*51-586,51.8,9+n,50.8,cave?(n>.5?'#332f50':'#3b3557'):beach?(j<15?'#298db2':n>.5?'#ffd496':'#f9ce8a'):n>.5?'#daeafa':'#cfe4f8')
    }
    function pine(x,z,s,festive=false){
      box(x,32*s,z,19*s,64*s,19*s,'#563d37')
      for(let j=0;j<4;j++){
        const w=(62-j*10)*s,y=(72+j*32)*s
        cone(x,y,z,w,84*s,w,festive?'#0c6954':'#20505a',.4)
        cone(x,y+12*s,z,w*.82,69*s,w*.82,snow,.4)
        if(festive)for(let k=0;k<14;k++){
          const a=k*PI/7+j
          lit(x+cos(a)*w*.88,y-29*s+sin(2*a)*5,z+sin(a)*w*.88,6,6,6,['#ff5656','#ffdb63','#7bffff'][k%3])
        }
      }
      if(festive)gem(x,218*s,z,16,24,16,'#ffb928')
    }
    for(let i=0;i<92;i++){
      const a=i*2.4,x=cos(a)*(1180+rand(i)*800),z=sin(a)*(1120+rand(i+9)*810)
      if(beach&&z<0)continue
      const h=140+rand(i+1)*560
      cone(x,h*.32-90,z,320,h,320,cave?'#352458':'#536b89',a)
      if(!cave)cone(x,h*.65-90,z,117,h*.36,117,snow,a)
    }
    for(let i=0;i<54;i++){
      const x=i<28?rand(i)*1740-870:(i%2?-1:1)*(827+rand(i)*84)
      const z=i<28?-590-rand(52+i)*150:rand(i)*1230-615
      if(cave){
        box(x,75,z,166,200+rand(i)*340,175,'#302644',i)
        gem(x*.84,53,z*.83,24,85+rand(i)*90,24,i%2?'#71faff':'#ab64ff',i,.3)
      }else if(!beach||z>145)pine(x,z,.58+rand(i+3)*.74)
    }
    if(area==='town'){
      for(const door of townDoors()){
        const x=X(door.x),z=Z(door.y)-64
        box(x,54,z,167,108,124,'#875042')
        for(let i=0;i<10;i++)box(x,i*10+7,z,172,3,128,'#65372d')
        for(const d of [-1,1]){
          box(x+d*48,135,z,120,14,151,'#94372a',0,-d*.56)
          box(x+d*48,144,z,121,9,152,snow,0,-d*.56)
          lit(x+52*d,58,z+66,28,30,4,'#ffd57b')
          box(x+52*d,58,z+69,3,34,4,'#54241b')
          box(x+52*d,58,z+69,32,3,4,'#54241b')
        }
        box(x,34,z+67,39,68,6,'#432827')
        lit(x,78,z+71,10,10,8,'#ffbd55')
        box(x+51,153,z-30,22,82,21,'#763f35')
        for(let j=0;j<7;j++)box(x,.5,z+90+31*j,64,3,26,'#928887')
      }
      const tree=holidayPosition(W,H),x=X(tree.x),z=Z(tree.y)
      pine(x,z,1.33,true)
      for(let i=0;i<13;i++){
        const px=x+85*cos(i*2.4),pz=z+82*sin(i*2.4)
        box(px,11,pz,23,22,22,['#c13754','#137cb8','#228766'][i%3])
        box(px,11,pz,5,24,24,'#ffcd57')
      }
      for(const d of [-1,1])for(let i=0;i<5;i++){
        const x=d*337,z=70+i*114
        box(x,44,z,7,88,7,'#2e3b4e');lit(x,90,z,18,25,18,'#ffda82')
        cone(x,110,z,19,17,19,'#153146')
      }
    }else if(beach){
      box(0,-6,-1850,6400,7,4000,'#1c819f')
      for(let j=0;j<84;j++){
        const x=j*20-830,z=140+12*sin(j*.26)
        box(x,1,z,21,3,14,'#b1f5ff')
        box(x,2,z+36,21,4,62,'#ffc982')
        box(x,1,z-19,21,2,27,'#4fc4ce')
      }
      for(const d of [-1,1])for(let i=0;i<6;i++){
        const x=d*(490+rand(i)*305),z=230+rand(i+8)*290
        box(x,54,z,16,123,16,'#a06540',0,d*.12)
        for(let j=0;j<6;j++){
          const a=j*PI/3
          box(x-7*d+cos(a)*30,111,z-sin(a)*30,80,10,26,j%2?'#209064':'#5bb845',a,-.25)
        }
      }
      for(let j=0;j<17;j++){
        box(X(W*.36),5,192-j*20,145,10,19,'#ae6944')
        if(j%4===0)for(const d of [-1,1])box(X(W*.36)+d*68,12,192-j*20,13,48,13,'#683a24')
      }
      for(let i=0;i<170;i++)box(rand(i)*1590-795,1,rand(i+4)*722-580,12+rand(i)*47,1,3,'#83deed')
    }else{
      for(let i=0;i<24;i++)gem(290*cos(i),7,100*sin(i),7,14,7,'#62ffff')
      box(75,27,0,85,55,80,'#12253a');lit(75,56,0,78,3,72,'#51ffca')
    }
    for(const [type,parts] of batches){
      const shape=type==='cone'?new T.ConeGeometry(1,1,7):type==='gem'?new T.OctahedronGeometry():new T.BoxGeometry()
      const mesh=new T.InstancedMesh(shape,type==='lit'?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true}),parts.length)
      parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color)})
      scene.add(mesh)
    }
    rig=new T.Group();scene.add(rig)
    portrait=new T.Scene()
    portrait.add(light.clone(),new T.HemisphereLight('#fffaff','#b5bbdc',1.8))
    portraitCamera=new T.OrthographicCamera(-72,72,72,-72,1,700)
    function part(x,y,z,w,h,d,color,hinged=false){
      const shape=new T.BoxGeometry(w,h,d)
      if(hinged)shape.translate(0,-h/2,0)
      const m=new T.Mesh(shape,new T.MeshLambertMaterial({color}))
      m.position.set(x,y,z);rig.add(m);return m
    }
    part(0,49,0,33,36,19,'#1581fa')
    part(0,82,0,30,29,28,'#ffcb36')
    legs=[];arms=[]
    for(const d of [-1,1]){
      legs.push(part(d*8,32,0,15,32,17,'#68bf40',true))
      arms.push(part(d*24,66,0,14,36,17,'#ffcd31',true))
      part(d*6,85,14,2.4,5,1,'#231523')
      part(d*6,77,14,2,4,1,'#231523').rotation.z=-d*.56
    }
    part(0,75,14,11,2,1,'#231523')
    const shade=new T.Mesh(new T.CircleGeometry(27,24),new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x061126}))
    shade.rotation.x=-PI/2;shade.position.y=.6;rig.add(shade)
  }
  // Render the rig between the two painted aura layers.
  function avatar(actor,equipment,size=1){
    if(!active()||actor!==player||wardrobe.worn.some(Boolean)||!portrait)return false
    portrait.add(rig)
    rig.visible=true;rig.position.set(0,0,0);rig.scale.setScalar(1)
    portraitCamera.position.set(240*sin(yaw),48+115*sin(pitch),240*cos(yaw))
    portraitCamera.lookAt(0,48,0)
    const side=Math.min(192,W,H)
    renderer.setViewport(0,0,side,side)
    renderer.render(portrait,portraitCamera)
    renderer.setViewport(0,0,W,H)
    ctx.save();ctx.scale(size,size)
    ctx.drawImage(renderer.domElement,0,H-side,side,side,-72,-72,144,144)
    drawGlove(-24,-3,equipment.right);drawGlove(24,-3,equipment.left)
    ctx.restore()
    scene.add(rig)
    return true
  }
  function point(x,y,h=0){
    const v=new T.Vector3(X(x),h,Z(y)).project(camera)
    return {x:(1+v.x)*W/2,y:(1-v.y)*H/2,s:v.z>=1||v.z<0?0:clamp((1-v.z+.00145)*H/8,.25,2.3)}
  }
  function project(x,y){
    const p=point(x,y,21)
    ctx.translate(p.x,p.y);ctx.scale(p.s,p.s)
  }
  function label(msg,x,y,color='#ffe2a0'){
    ctx.font='bold 14px Goldman';ctx.textAlign='center'
    const w=ctx.measureText(msg).width+18
    ctx.fillStyle='#06142be8';ctx.fillRect(x-w/2,y-17,w,24)
    ctx.fillStyle=color;ctx.fillText(msg,x,y)
  }
  function sprite(x,y,w,h,paint,action){
    const p=point(x,y)
    if(!p.s||p.x<-250||p.x>W+250||p.y<-50||p.y>H+400)return
    const s=clamp(p.s,.49,1.42)
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(s,s);paint();ctx.restore()
    if(action)targets.push({x:p.x,y:p.y,w:w*s,h:h*s,action})
  }
  function drawArea(){
    const board=i=>{
      const r=rankingBounds(i),x=r.x+r.w/2,y=r.y+r.h
      sprite(x,y,r.w/2,r.h,()=>{ctx.translate(-x,-y);drawRankingBoard(i)},()=>openRankings(i))
    }
    if(area==='town'){
      for(const d of townDoors())sprite(d.x,d.y,80,138,()=>label(d.id==='library'?'Library':'Garden',0,-83),()=>tryDoor(d.x,d.y))
      const tree=holidayPosition(W,H),lime=festivalPosition()
      sprite(tree.x,tree.y,85,265,()=>label('❄ Roulette · 50',0,-20),()=>winterClick(tree.x,tree.y))
      sprite(lime.x,lime.y,45,144,()=>{ctx.translate(-lime.x,-lime.y);drawFestivalGuide()},()=>winterClick(lime.x,lime.y))
      sprite(W*.245,H*.35,82,145,()=>{ctx.translate(-W*.245,-H*.35-52);drawJakeStall()},()=>togglePanel('shop'))
      for(let i=0;i<3;i++)board(i)
      for(const p of merchantPositions())sprite(p.x,p.y,54,130,()=>drawMerchant(0,-50,p.id===JESTER),()=>handleMerchantClick(p.x,p.y))
    }else if(area==='cove'){
      board(3)
      sprite(W*.36,H*.52,48,120,()=>{drawNPC(ctx,'finn',0,0,1);label('Finn',0,-110)},()=>openFishing())
      sprite(W*.6,H*.43,56,60,()=>label('Fish here',0,-12),()=>openFishing())
      sprite(W*.49,H*.365,80,105,()=>{ctx.translate(-W*.49,-H*.365);ocean.beach()},()=>ocean.board(W*.49,H*.365))
      for(const [kind,event] of Object.entries(abyssEvents)){
        if(!whirlpoolActive(kind))continue
        const {x,y,r}=whirlpoolBounds(event)
        sprite(x,y,r,r*.5+22,()=>{abyssVortex(time/1.8,r,event.color,false);label(event.title,0,-r*.42,event.color)},()=>openWhirlpool(kind))
      }
    }else{
      sprite(W*.45,H*.49,64,155,()=>{drawNPC(ctx,'stella',0,0,1.3);label('Stella',0,-138)},()=>openCauldron())
      sprite(W*.55,H*.5,64,115,()=>{bloom(0,-49,55,'#33ffed',.52);label('Brew Potions',0,-90)},()=>openCauldron())
      sprite(W*.19,H*.58,23,37,()=>{ctx.fillStyle='#53486b';ctx.fillRect(-8,-13,16,13)},()=>openChess())
    }
  }
  function click(x,y){
    if(performance.now()<skipTap)return
    for(let i=targets.length-1;i>=0;i--){
      const p=targets[i]
      if(Math.abs(x-p.x)<p.w&&y>p.y-p.h&&y<p.y+20)return p.action()
    }
    closeModals()
  }
  function frame(now){
    try{
      const k=[canvas.width,canvas.height,world.index,area,lighting].join('/')
      if(key!==k){build();key=k}
      const x=X(player.x),z=Z(player.y),distance=clamp(850*H/W,940,1320)/zoom
      const center=new T.Vector3(x*.85,45,z*.84)
      camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(center)
      camera.lookAt(center);camera.updateMatrixWorld()
      rig.visible=!state.currentAura&&!wardrobe.worn.some(Boolean)&&!gear.left&&!gear.right
      rig.position.set(x,area==='cove'&&Math.abs(player.x/W-.36)<.045?11:1,z)
      rig.scale.setScalar(potionSize())
      rig.rotation.y=heading
      for(let i=0;i<2;i++){
        const swing=player.moving?sin(player.walkTime*5+i*PI)*.64:0
        legs[i].rotation.x=swing;arms[i].rotation.x=-swing
      }
      renderer.render(scene,camera)
      ctx.drawImage(renderer.domElement,0,0,W,H)
      targets=[]
      drawArea()
      if(area==='town'){
        drawCoins(now,project)
        drawWeather(biomes[world.index].name,W,H,now/1000)
        if(world.index===auroraIndex)drawAurora(W,H,now/1000)
      }
      drawPeers((x,y)=>{const p=point(x,y,40);ctx.translate(p.x,p.y);ctx.scale(p.s/Math.min(1.34,unit),p.s/Math.min(1.34,unit))})
      if(!rig.visible){
        const p=point(player.x,player.y,42)
        ctx.save();ctx.translate(p.x,p.y)
        const s=p.s/Math.min(1.34,unit)
        ctx.scale(s,s);ctx.translate(-p.x,-p.y)
        drawActor(p.x,p.y,state.currentAura,player,gear)
        ctx.restore()
      }
      drawPickups(now,point);drawDirections()
    }catch(e){failView(e)}
  }
  return {toggle,active,direction,frame,click,avatar}
})()
