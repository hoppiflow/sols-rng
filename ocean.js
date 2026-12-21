const ocean=(()=>{
  const fleet=[
    ['Skiff',2000,42,'#ed9566'],['Sloop',8500,63,'#57d6cb'],['Clipper',30000,88,'#9bafff'],
    ['Marlin',95000,127,'#f1bc53'],['Corsair',260000,169,'#ff746d'],['Hydrofoil',650000,222,'#88dcff'],
    ['Tempest',1400000,280,'#cb93ff'],['Nautilus · Submarine',3000000,350,'#ffbf43']
  ]
  // Name, line depth (m), price (FP).
  const rods=[
    ['Saltwind',160,1150],['Silver Current',300,7500],['Cobalt Pike',480,27500],
    ['Stormglass',700,70000],['Tidal Engine',960,150000],['Phantom Line',1260,250000],
    ['Abyss Loom',1590,400000],['Trench Reaper',1960,550000],
    ['Event Horizon',2350,780000],['Hadal Sovereign',2760,1100000]
  ]
  const bands=[
    ['Sunlit Shelf','#64ebda','Sprat|Mullet|Blue Tang|Bream|Needlefish|Puffer'],
    ['Coral Gardens','#ffab73','Clownfish|Parrotfish|Lionfish|Moorish Idol|Triggerfish|Reef Shark'],
    ['Kelp Forest','#b2f182','Sea Bass|Garfish|Seahorse|Kelp Perch|Wolf Eel|Ray'],
    ['Silver Current','#7ddaff','Mackerel|Herring|Bonito|Barracuda|Tuna|Sailfish'],
    ['Twilight Sea','#949fff','Lanternfish|Hatchetfish|Viperfish|Oarfish|Opah|Mako'],
    ['Midnight Rift','#c689ff','Gulper Eel|Fangtooth|Dragonfish|Black Scabbard|Barreleye|Sixgill'],
    ['Glass Canyon','#69e3ff','Glass Squid|Ghost Shark|Chimaera|Ribbon Eel|Mirror Dory|Ice Ray'],
    ['Ember Vents','#ff8671','Firefin|Lava Skate|Sulfur Eel|Vent Bass|Crimson Jaw|Ash Shark'],
    ['Sunken Kingdom','#ffd474','Crownfin|Oracle Fish|Sapphire Eel|Colossal Squid|King Ray|Gold Maw'],
    ['Hadal Trench','#a4f6ff','Snailfish|Void Angler|Abyss Fang|Hadal Ray|Night Serpent|Titan Shark']
  ].map(([name,color,names])=>({name,color,names:names.split('|')}))
  const {min,max,sin,cos,floor,random,PI}=Math,clamp=(n,a,b)=>min(b,max(a,n))
  const c=ctx,f=fishingData,S=()=>f.sea,sub=()=>S().boat===7
  const depth=i=>rods[i-1][1]
  const reach=()=>S().rod?depth(S().rod):64+8*f.rod
  const band=d=>min(9,floor(max(0,d)/280))
  const bottom=x=>min(2800,110+max(0,x)*.245)
  const cap=()=>min(reach(),bottom(x)-10)
  const restore=raw=>{
    const num=v=>Number.isSafeInteger(v)&&v>=0?v:0
    f.sea={boat:clamp(num(raw?.boat+1)-1,-1,7),rodVersion:2,rod:raw?.rodVersion===2?min(num(raw.rod),rods.length):0,
      redeemed:raw?.redeemed===true,book:Array.from({length:60},(_,i)=>num(raw?.book?.[i])),record:num(raw?.record),furthest:num(raw?.furthest)}
  }
  let startedAuto=false,active=false,x=0,z=0,cam=0,clock=0,last=0,scale=1,W=1000,H=600,water=145,focus=400
  let fish=[],hook=null,loot=[],air=0,boss=null,notice='',until=0,panel='',target=null
  const down=new Set(),el=id=>document.getElementById(id)
  const say=(s,d=3)=>{notice=s;until=clock+d}
  function redeem(){
    const message=text=>showMessage({name:'Open Seas',text})
    if(S().redeemed)return message('OPENSEAS already claimed.')
    S().redeemed=true;inventoryData.potions[11]++;wallet.gold+=50000
    if(!saveGame()){S().redeemed=false;inventoryData.potions[11]--;wallet.gold-=50000;return message('Save unavailable. Try again.')}
    refreshWorld();refreshBar();message('OPENSEAS · +1 Warp Potion · +50,000 gold')
  }
  function beach(){
    const k=clamp(canvas.width/1150,.62,1.15),cx=canvas.width*.49,cy=canvas.height*.365
    c.save();c.translate(cx,cy+3*sin(time));c.scale(k,k)
    seaVessel(c,max(0,S().boat),fleet[max(0,S().boat)][3],time)
    c.fillStyle='#061728ed';c.fillRect(-79,-96,158,26)
    c.textAlign='center';c.font='bold 14px Goldman';c.fillStyle='#ffe2a3'
    c.fillText(S().boat<0?'Buy · 2,000 FP':'Open Seas  ›',0,-78);c.restore()
  }
  function board(px,py){
    const k=clamp(canvas.width/1150,.62,1.15)
    if(Math.abs(px-canvas.width*.49)>77*k||py<canvas.height*.365-98*k||py>canvas.height*.365+26*k)return false
    if(S().boat<0){
      if(f.points<2000)notifyPlayer('Skiff · 2,000 FP','Sell fish at Finn’s pier to earn Fish Points.')
      else{f.points-=2000;S().boat=0;saveGame();refreshWorld();notifyPlayer('Skiff purchased','Tap your boat again to set sail.')}
    }else enter()
    return true
  }
  function enter(){
    closeModals();openChat(false);active=true;area='cove';x=z=cam=0;last=0;fish=[];hook=boss=null
    loot=[];air=0;down.clear();target=null
    document.body.classList.add('atSea')
    setHud(el('seaControls'),'hidden',false)
    startedAuto=!state.autoRoll&&!autoBtn.disabled&&!inventoryData.pending
    if(startedAuto)autoBtn.click()
    say('Sail right to deeper water · Tap the shipwright on the left',5)
  }
  function leave(){
    if(air)settle()
    if(startedAuto&&state.autoRoll)autoBtn.click()
    startedAuto=false
    saveGame()
    cursor=null;active=false;down.clear();hook=boss=null;fish=[];target=null
    document.body.classList.remove('atSea');el('seaControls').hidden=true
    el('destination').hidden=el('beachShopBtn').hidden=false
    el('destination').textContent='Fish · Finn'
    refreshWorld();updateHUD()
  }
  const rodPrice=i=>rods[i-1][2]
  const total=()=>S().book.reduce((a,b)=>a+b,0)
  function buyRod(i){
    if(i!==S().rod+1||i>rods.length)return
    const price=rodPrice(i)
    if(f.points<price)return
    f.points-=price;S().rod=i;saveGame();refreshWorld();menu('rods')
  }
  function menu(type){
    cursor=null;panel=type
    down.clear();target=null
    const box=el('seaPanel')
    if(!box.open)box.showModal()
    const heading={rods:'Deepwater Rods',fleet:'Shipwright',book:'Field Guide',help:'How to fish'}[type]
    box.innerHTML='<header class="panel-header"><b>'+heading+'</b><button aria-label="Close" data-close>×</button></header><div class="seaScroll"></div>'
    const list=box.lastChild
    const add=(name,detail,action,run,disabled=false)=>{
      const row=document.createElement('article')
      row.className='frame'
      row.innerHTML='<div><strong>'+name+'</strong><small>'+detail+'</small></div>'
      if(action){
        const b=document.createElement('button');b.className='frame';b.textContent=action;b.disabled=disabled;b.onclick=run;row.append(b)
      }
      list.append(row)
    }
    const close=()=>box.close()
    box.querySelector('[data-close]').onclick=close
    list.innerHTML='<p class="frame">'+fp(f.points)+'　·　'+format(total())+' ocean catches　·　'+reach()+' m line</p>'
    if(type==='fleet'){
      fleet.forEach(([name,price,speed],i)=>{
        add(name,speed+' m/s'+(i===7?' · Dive & fire a forward harpoon':''),i<=S().boat?i===S().boat?'Equipped':'Owned':fp(price),()=>{
          if(S().boat!==i-1||f.points<price||x>240)return
          S().boat=i;f.points-=price;saveGame();menu(type)
        },S().boat!==i-1||f.points<price)
      })
    }else if(type==='rods'){
      list.insertAdjacentHTML('beforeend','<small>Unlock in order. Your deepest rod equips automatically.</small>')
      rods.forEach(([name],j)=>{
        const i=j+1,price=rodPrice(i)
        add(i+' · '+name,'Line depth · '+depth(i)+' m',
          S().rod>=i?S().rod===i?'Equipped':'Owned':fp(price),()=>buyRod(i),S().rod!==j||f.points<price)
      })
      if(S().rod>2)list.scrollTop=list.children[S().rod+1].offsetTop-100
    }else if(type==='book'){
      list.insertAdjacentHTML('beforeend','<small>Deepest cast · '+format(S().record)+' m　/　'+S().book.filter(Boolean).length+' of 60 discovered</small>')
      bands.forEach((b,j)=>add(b.name+' · '+j*280+'–'+(j+1)*280+' m',b.names.map((n,k)=>n+' ×'+S().book[j*6+k]).join('　·　')))
    }else if(type==='help'){
      if(mobileLayout.mobile.matches)add('Controls','Drag ocean buttons','Edit layout',()=>{close();mobileLayout.edit()})
      add('01　Explore','A / D or ◀ ▶ to sail. The seabed drops as you go east. Return to port to upgrade your boat.')
      add('02　Drop','Space or Cast sends the hook down. Steer through fish with the arrows or drag. The hook keeps going until the line runs out or hits bottom. Press Reel to return early.')
      add('03　Sweep','Both the hook and harpoon collect fish on the way out and back. Hover over airborne fish or swipe across them for double FP. All other fish sell automatically.')
      add('04　Dive','Nautilus dives with W / S or ▲ ▼. Your rod limits both diving and casting. Launch the hook from the bow and steer it vertically.')
      add('05　Hunt','Below 2,520 m, look for Megalodon. The pirate can appear at any depth in the submarine. Tag the shark with the hook. Approach the ship, dodge its volleys and fire back.')
    }
  }

  function reward(id){
    const a=auraIndex.get(id)
    if(!inventoryData.seen.includes(id))inventoryData.seen.push(id)
    if(id==='gasharpoon'&&!wardrobe.owned.includes('019'))wardrobe.owned.push('019')
    if(!state.inventory[id]&&usedSlots()>=inventoryData.limit)inventoryData.limit++
    grantAura(a,true,true);recordProfileRoll(a);checkAwards();updateHUD()
    postChat({global:id})
    say('Challenge+  ·  '+a.name+' equipped'+(id==='gasharpoon'?'  +  Captain’s Tricorn':''),8)
  }
  function fight(){
    if(air)settle()
    hook=null;fish=fish.filter(p=>p.type!=='pirate')
    boss={hp:6,life:5,shots:[],delay:1.9,cool:0,t:0,offset:0}
    say('Dodge with ▲ ▼ · Fire when aligned with the captain',4)
  }
  function spawn(padX,from,to){
    const left=max(0,x-focus-padX),right=x+W-focus+padX
    const px=left+random()*(right-left)
    const low=max(12,from),high=min(bottom(px)-6,to)
    if(high<=low)return
    const d=low+random()*(high-low),b=band(d),id=b*6+floor(random()*6)
    const p={x:px,z:d,id,size:10+b*2.1+random()*4,v:(random()<.5?1:-1)*(12+random()*28),seed:random()*tau}
    if(sub()&&z>=2520&&b===9&&random()<1/100000&&!fish.some(a=>a.type==='shark')){
      Object.assign(p,{type:'shark',x:x+min(230,W*.47),z:max(z,2520),size:78,v:0})
      oceanAlert(true)
      say('Megalodon sighted · Tag it with your bow hook!',8)
    }else if(sub()&&random()<1/250000&&!fish.some(a=>a.type==='pirate')){
      Object.assign(p,{type:'pirate',x:x+min(240,W*.46),z,size:52,v:-12})
      oceanAlert(false)
      say('Pirate sighted · Sail closer to challenge him',8)
    }
    fish.push(p)
  }
  function cast(){
    if(!active||panel||air)return
    if(boss){
      if(boss.cool<=0){boss.shots.push({x:0,y:boss.offset,dir:1});boss.cool=.36}
      return
    }
    if(hook){hook.back=true;return}
    until=0
    hook={x:x+(sub()?51:5),z:sub()?z:6,start:z,back:false,haul:[],dist:0}
  }
  function settle(){
    air=0
    const count=loot.length
    if(!count)return
    const boost=fishingBonus()
    let pay=0,xp=0
    for(const l of loot){
      S().book[l.id]++
      pay+=5*Math.round((6+floor(l.id/6)**2*4+(l.id%6)*2)*(l.hit?2:1)*boost.price)
      xp+=Math.round((5+floor(l.id/6)*3)*boost.xp)
    }
    f.points+=pay;f.xp+=xp;f.caught+=count
    while(f.xp>=(f.level===1?30:40+12*f.level)){f.xp-=f.level===1?30:40+12*f.level;f.level++}
    say(count+' caught · '+loot.filter(l=>l.hit).length+' perfect · +'+fp(pay)+' · +'+xp+' XP')
    loot=[];saveGame();refreshWorld()
  }
  function updateLine(dt,dx,dy){
    const h=hook
    const speed=104+S().rod*18+reach()*.1
    if(sub()){
      h.dist=clamp(h.dist+(h.back?-1:1)*dt*speed,0,min(reach(),W*.54))
      h.x=x+51+h.dist
      h.z=clamp(h.z+(target?clamp((target.z-h.z)*6,-210,210):dy*190)*dt,0,min(cap(),z+125))
      h.z=max(z-125,h.z)
      if(h.dist>=min(reach(),W*.54))h.back=true
    }else{
      h.x=clamp(h.x+(target?clamp((target.x-h.x)*8,-240,240):dx*205)*dt,max(0,x-focus+15),x+W-focus-18)
      h.z+=(h.back?-1:1)*dt*speed
      const limit=min(reach(),bottom(h.x)-5)
      if(h.z>=limit){h.z=limit;h.back=true}
    }
    for(const p of fish){
      if(p.type==='pirate'||Math.abs(p.z-h.z)>p.size*.79+10||Math.hypot(p.x-h.x,p.z-h.z)>p.size*.79+10)continue
      p.gone=true
      if(p.type==='shark'){
        f.caught++;reward('megalodon');continue
      }
      // A catch adds to the haul without changing the direction of travel.
      h.haul.push(p)
    }
    S().record=max(S().record,floor(h.z))
    if(h.back&&(sub()?h.dist<=0:h.z<=0)){
      loot=h.haul;hook=null;target=null
      if(!loot.length){say('Empty line · Try steering across a school');return}
      air=2.6
      loot.forEach((v,i)=>{v.ax=W*(.18+.64*((i*.618+.5)%1));v.ay=H*(.28+random()*.32);v.hit=false})
    }
  }
  function battle(dt,dy){
    const b=boss
    b.t+=dt;b.cool-=dt;b.delay-=dt
    b.offset=clamp(b.offset+dy*190*dt,-H*.23,H*.23)
    b.foe=sin(b.t*1.25)*H*.12
    if(b.delay<=0){b.shots.push({x:W*.45,y:b.foe,dir:-1});b.delay=1.65}
    for(const s of b.shots){
      s.x+=s.dir*W*dt*(s.dir>0?.97:.32)
      if(s.dir>0&&s.x>=W*.45){
        if(Math.abs(s.y-b.foe)<48)b.hp--
        s.done=true
      }else if(s.dir<0&&s.x<=0){if(Math.abs(s.y-b.offset)<29)b.life--;s.done=true}
    }
    b.shots=b.shots.filter(s=>!s.done)
    if(b.hp<=0||b.life<=0){
      boss=null
      if(b.hp<=0)reward('gasharpoon')
      else{say('Hull breached · Rescued at port');x=z=cam=0;fish=[]}
    }
  }
  function update(dt){
    clock+=dt
    const press=(a,b)=>Number(down.has(a)||down.has(b))
    const dx=press('KeyD','ArrowRight')-press('KeyA','ArrowLeft')
    const dy=press('KeyS','ArrowDown')-press('KeyW','ArrowUp')
    if(boss){battle(dt,dy);return}
    if(air){air-=dt;if(air<=0)settle();else if(cursor)sweep(cursor.u,cursor.v);return}
    if(hook)updateLine(dt,dx,dy)
    else{
      x=max(0,x+dx*dt*fleet[S().boat][2])
      if(x>S().furthest){
        const old=S().furthest
        S().furthest=floor(x)
        if(old<1e6&&x>=1e6){checkAwards();say('Beyond the Sea · 1,000,000 m',6)}
        if(floor(old/10000)!==floor(x/10000))saveGame()
      }
      z=sub()?clamp(z+dy*dt*240,0,cap()):0
    }
    const follow=hook&&!sub()?hook.z:z
    cam+=((max(0,follow-H*.23))-cam)*min(1,dt*14)
    for(const p of fish){
      p.x+=dt*p.v
      if(p.type==='pirate'&&Math.hypot(p.x-x,p.z-z)<108){fight();return}
    }
    // Populate all depth bands below the vessel independently of the camera.
    const padX=W*.22,top=max(12,z-water),viewTop=cam-water
    const goal=min(88,42+floor(W/50))
    const counts=new Uint16Array(bands.length)
    let visible=0
    fish=fish.filter(p=>{
      if(p.gone)return false
      const u=p.x-x+focus
      if(u < -padX || u > W+padX || p.z<top || (!p.type&&p.z>bottom(p.x)-6))return false
      counts[band(p.z)]++
      if(u>=0&&u<W&&p.z>=viewTop&&p.z<viewTop+H)visible++
      return true
    })
    const deepest=bottom(x+W-focus+padX)-6
    const quota=Math.ceil(goal*1.44*280/H)
    for(let i=band(top);i<=band(deepest);i++){
      const lo=max(top,280*i),hi=min(deepest,280*(i+1))
      const missing=Math.ceil(quota*(hi-lo)/280)-counts[i]
      for(let j=0;j<min(2,missing);j++)spawn(padX,lo,hi)
    }
    const limit=goal*2+Math.ceil(quota*(deepest-top)/280)
    for(let i=0;i<min(4,Math.ceil(goal*1.25)-visible)&&fish.length<limit;i++){
      spawn(0,max(top,viewTop+10),viewTop+H-12)
    }
  }
  let cursor=null
  function sweep(u,v){
    if(!active||panel)return
    const dx=u-(cursor?.u??u),dy=v-(cursor?.v??v)
    cursor={u,v}
    if(!air)return
    for(const l of loot){
      const a=u-l.ax,b=v-lootY(l)
      const t=clamp((a*dx+b*dy)/(dx*dx+dy*dy||1),0,1)
      if(Math.hypot(a-t*dx,b-t*dy)<max(37,l.size+16))l.hit=true
    }
    if(loot.every(l=>l.hit))settle()
  }
  function tap(e){
    if(!active||panel)return
    const u=e.clientX/scale,v=e.clientY/scale
    if(air){cursor=null;sweep(u,v);return}
    if(boss){cast();return}
    if(x<240&&u<focus-64&&v<water+58&&!hook)return menu('fleet')
    if(!hook)cast()
    target={x:x+u-focus,z:v-water+cam}
  }
  function lootY(l){return l.ay+H*.29*(1-sin(PI*air/2.6))}
  function init(){
    if(!S())restore()
    document.body.insertAdjacentHTML('beforeend',`
      <dialog id="seaPanel"></dialog>
      <section id="seaControls" hidden>
        <div id="seaTop"><button id="seaExit">‹ Beach</button><button id="seaPort">Port</button></div>
        <nav id="seaRail"><button id="seaShop" aria-label="Boats"></button><button id="seaGear" aria-label="Rods"></button><button id="seaBook" aria-label="Fish"></button><button id="seaHelp" aria-label="Help">?</button></nav>
        <div id="seaRead"><div class="frame"><b id="seaZone"></b><span id="seaMiles"></span></div><div class="frame"><span id="seaDepth"></span><span id="seaLine"></span></div></div>
        <div id="seaBalance" class="frame"></div><div id="seaToast" class="frame"></div>
        <div id="seaPad"><button data-dir="ArrowLeft">◀</button><button data-dir="ArrowRight">▶</button><button data-dir="ArrowUp">▲</button><button data-dir="ArrowDown">▼</button></div>
        <button id="seaCast">Cast</button>
      </section>`)
    for(const button of el('seaControls').querySelectorAll('button'))button.classList.add('frame')
    el('seaShop').innerHTML=icon('store')
    el('seaGear').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 21L17 3L20 6V16a3 3 0 0 1-6 0v-2l2 2M4 20l5-6" /></svg>'
    el('seaBook').innerHTML='<svg viewBox="0 0 24 24"><path d="M6 12Q14 2 22 12Q14 22 6 12L2 16V8Z M16 11h1M13 6l-4-3v5"/></svg>'
    el('seaPanel').onclose=e=>{
      if(e.target.open)return
      e.target.replaceChildren()
      panel='';down.clear();target=null;last=0
    }
    el('seaExit').onclick=leave
    el('seaHelp').onclick=()=>menu('help')
    el('seaPort').onclick=()=>{if(boss||air||hook)return;x=z=cam=0;fish=[]}
    el('seaShop').onclick=()=>menu('fleet')
    el('seaGear').onclick=()=>menu('rods')
    el('seaBook').onclick=()=>menu('book')
    el('seaCast').onclick=cast
    for(const b of document.querySelectorAll('#seaPad button')){
      b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down.add(b.dataset.dir)}
      b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>down.delete(b.dataset.dir)
    }
    window.addEventListener('keydown',e=>{
      if(!active||panel||el('moveEditor'))return
      e.stopImmediatePropagation()
      if(e.code==='Escape')return leave()
      e.preventDefault()
      if(e.code==='Space'&&!e.repeat)cast()
      down.add(e.code)
    },true)
    window.addEventListener('keyup',e=>down.delete(e.code))
    window.addEventListener('blur',()=>down.clear())
    canvas.addEventListener('pointerdown',tap)
    canvas.addEventListener('pointermove',e=>{
      sweep(e.clientX/scale,e.clientY/scale)
      if(target&&hook)target={x:x+e.clientX/scale-focus,z:e.clientY/scale-water+cam}
    })
    for(const name of ['pointerleave','pointercancel','pointerup'])canvas.addEventListener(name,()=>cursor=null)
    window.addEventListener('blur',()=>cursor=null)
    for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>target=null)
  }

  function draw(){
    const sy=water-cam,deep=band(cam+H*.5-water)
    const b=bands[deep],night=lighting==='NIGHTTIME'
    const grad=c.createLinearGradient(0,max(sy,0),0,H)
    grad.addColorStop(0,deep>5?'#101734':deep>1?'#064563':'#087b94')
    grad.addColorStop(1,deep>5?'#040618':'#031731')
    c.fillStyle=grad;c.fillRect(0,0,W,H)
    if(sy>0){
      const sky=c.createLinearGradient(0,0,0,water)
      sky.addColorStop(0,night?'#101330':'#3585bb');sky.addColorStop(1,night?'#606099':'#ffce87')
      c.fillStyle=sky;c.fillRect(0,0,W,sy)
      seaOval(c,W*.69,sy-78,31,31,night?'#dbfcff':'#fff9cf')
      for(let i=0;i<34;i++){
        const u=(i*173-x*.17%W+W)%W
        const h=7+32*sin(i*11)**2
        seaPoly(c,'#1635568a',u-65,sy,u-18,sy-h*.6,u,sy-h,u+80,sy)
      }
      for(let u=0;u<W;u+=6)seaBox(c,u,sy+3*sin((u+x)*.06+clock*3),6,3,'#87fff1')
      for(let i=0;i<24;i++)seaBox(c,W*.69+sin(i+clock)*i*3,sy+6+i*3,18+sin(i)*16,2,'#ffecb86a')
    }
    for(let i=0;i<14;i++){
      const u=(i*181-x*.27%W+W+sin(clock+i)*12)%W
      seaPoly(c,b.color+'0b',u,max(0,sy),u+34,max(0,sy),u-160,H,u-220,H)
    }
    for(let i=0;i<96;i++){
      const py=((i*43.3-cam*.8-clock*9)%H+H)%H
      if(py>sy)seaOval(c,((i*146.4-x*.5)%W+W)%W,py,1+i%3*.45,1+i%3*.45,b.color+'66')
    }
    c.font='11px Goldman';c.textAlign='right';c.fillStyle='#cef7ff9c'
    for(let d=Math.ceil(max(0,-sy)/50)*50;d<H-sy;d+=50){
      c.fillText(d+' m',W-13,d+sy-4);seaBox(c,W-30,d+sy,30,1,'#86fff666')
    }
    for(let u=0;u<W+20;u+=15){
      const p=x+u-focus,v=sy+bottom(p)+8*sin(p*.032)**2
      if(v>=H)continue
      seaBox(c,u,v,16,H-v,'#041626')
      seaBox(c,u,v,16,5,b.color+'55')
      if(sin(p*.035)>.38)for(let k=0;k<4;k++){
        const l=12+26*sin(p*.046+k*3)**2
        seaPoly(c,b.color+'70',u+k*4,v+4,u+sin(k+clock)*8,v-l,u+k*4+4,v+4)
      }
    }
    // Thin layers of gravel and coral follow the shelf in world coordinates.
    for(let i=0;i<Math.ceil(W/21)+1;i++){
      const n=floor((x-focus)/21)+i,u=n*21-x+focus,v=sy+bottom(n*21)+10
      if(v>H)continue
      const r=sin(n*316)**2
      seaPoly(c,'#082439',u-11,v+50,u+3,v+16+r*53,u+19,v+42,u+26,H,u-18,H)
      for(let j=0;j<4;j++)seaOval(c,u+j*4,v+18+sin(11*n+j)*5,2+j,1+j*.35,b.color+'35')
      if(n%7===0){
        const coral=deep>=6?'#803859':'#086b72'
        for(let j=-2;j<=2;j++){
          const len=22+18*sin(n+j)
          linePath(coral,4,[u,v,u+4*j,v-13,u+12*j,v-len])
          seaOval(c,u+12*j,v-len,3,3,b.color)
        }
      }
    }
    if(!boss&&x<300){
      const px=focus-145-x
      seaAt(c,px,sy,0,.92,()=>{
        for(const d of [-36,36])seaBox(c,d,-8,8,50,'#583b36')
        seaBox(c,-90,-10,178,11,'#aa6543')
        seaBox(c,-23,-56,46,46,'#2a5875');seaBox(c,-15,-80,30,28,'#ffcb9c')
        seaBox(c,-19,-86,38,10,'#f8f6dd');seaBox(c,-6,-70,3,4,'#102233');seaBox(c,6,-70,3,4,'#102233')
        seaBox(c,-58,-110,116,9,'#fe975d');seaBox(c,-52,-101,5,92,'#563c35')
        seaBox(c,48,-101,5,92,'#563c35');seaBox(c,-53,-131,106,21,'#04182a')
        c.fillStyle='#ffe89f';c.font='bold 13px Goldman';c.textAlign='center';c.fillText('Shipwright',0,-116)
      })
    }
    if(boss){
      const cy=H*.49
      seaAt(c,focus,cy+boss.offset,0,1,()=>seaVessel(c,7,fleet[7][3],clock))
      seaAt(c,focus+W*.45,cy+(boss.foe||0),0,1.3,()=>seaCaptain(c,clock))
      for(const s of boss.shots){
        const color=s.dir>0?'#84fff9':'#ff5448'
        bloom(focus+s.x,cy+s.y,27,color);seaOval(c,focus+s.x,cy+s.y,7,5,'#fff')
      }
      for(let j=0;j<6;j++)seaBox(c,focus+W*.45-58+j*19,cy+(boss.foe||0)-94,17,5,j<boss.hp?'#ff7462':'#331823')
      return
    }
    for(const p of fish){
      if(p.type)continue
      const u=p.x-x+focus,v=p.z+sy
      if(u<-70||u>W+70||v<-70||v>H+70)continue
      drawSeaFish(c,p,u,v,clock,bands[band(p.z)].color)
    }
    const submarine=sub()
    seaAt(c,focus,z+sy+(submarine?0:3*sin(clock*2)),submarine?0:.03*cos(clock*2),1,()=>seaVessel(c,S().boat,fleet[S().boat][3],clock))
    for(const p of fish)if(p.type){
      const u=p.x-x+focus,v=p.z+sy
      bloom(u,v,95,p.type==='pirate'?'#ff8142':'#24cfea',.54)
      if(p.type==='pirate')seaAt(c,u,v,0,1,()=>seaCaptain(c,clock))
      else drawSeaFish(c,p,u,v,clock,b.color)
    }
    if(hook){
      const u=hook.x-x+focus,v=sy+hook.z
      linePath('#f8ebba',1.8,[focus+(submarine?50:5),z+sy,u,v])
      seaAt(c,u,v,submarine?-PI/2:0,1,()=>{
        c.strokeStyle='#ffda65';c.lineWidth=4;c.beginPath();c.arc(-6,0,6,0,PI);c.stroke()
        seaBox(c,-2,-14,4,15,'#faf1bb');seaPoly(c,'#ff9e54',-16,2,-12,-6,-8,2)
      })
      for(let i=0;i<min(5,hook.haul.length);i++)drawSeaFish(c,hook.haul[i],u+sin(i*3)*20,v+i*6,clock,'#a8ffe2')
    }
    if(!hook&&!air&&!boss){
      const rare=fish.find(p=>p.type)
      if(rare){
        const u=clamp(rare.x-x+focus,84,W-84),v=clamp(rare.z+sy-72,90,H-90)
        seaBox(c,u-74,v-16,148,23,'#000c')
        c.font='bold 14px Goldman';c.textAlign='center';c.fillStyle='#ffcb74'
        c.fillText(rare.type==='shark'?'MEGALODON':'THE CAPTAIN',u,v)
      }
    }
    if(air){
      seaBox(c,0,0,W,H,'#03142799')
      for(const l of loot)if(!l.hit)drawSeaFish(c,{...l,size:max(32,l.size)},l.ax,lootY(l),clock,'#ffbe4a')
    }
  }
  let lastWidth,lastHeight
  function setHud(node,key,value){
    if(node[key]!==value)node[key]=value
  }
  function frame(now){
    scale=min(canvas.height/540,canvas.width/520)
    W=canvas.width/scale;H=canvas.height/scale
    focus=W*.35;water=H*.31
    if(panel&&last&&W===lastWidth&&H===lastHeight)return
    lastWidth=W;lastHeight=H
    if(!panel)update(min(.055,max(0,(now-(last||now))/1000)))
    last=now
    c.save();c.scale(scale,scale);draw();c.restore()
    const d=max(0,floor(hook?.z??z))
    setHud(el('seaZone'),'textContent',boss?'The Captain':bands[band(d)].name)
    setHud(el('seaMiles'),'textContent',boss?boss.hp+' / 6 HP':format(floor(x))+' m E')
    setHud(el('seaDepth'),'textContent',boss?'Hull':'Depth '+d+' / '+floor(bottom(x))+' m')
    setHud(el('seaLine'),'textContent',boss?boss.life+' / 5':'Line '+reach()+' m')
    setHud(el('seaBalance'),'textContent','⬡ '+fp(f.points))
    setHud(el('seaToast'),'textContent',air?'Hover or swipe · ×2 FP · '+air.toFixed(1)+'s':clock<until?notice:hook?(hook.back?'Reeling':sub()?'Harpoon':'Descending')+' · '+hook.haul.length+' hooked':boss?'Dodge the red shots':'')
    setHud(el('seaCast'),'textContent',boss?'Fire':hook?(hook.back?'Reeling':'Reel'):sub()?'Harpoon':'Cast')
    setHud(el('seaCast'),'disabled',!!air||!!hook?.back)
    setHud(el('seaShop'),'hidden',x>240||!!boss||!!hook||!!air)
    setHud(el('seaPort'),'disabled',!!boss||!!hook||!!air)
    setHud(el('seaGear'),'disabled',!!hook||!!boss||!!air)
    for(const dir of ['ArrowUp','ArrowDown'])setHud(document.querySelector('[data-dir="'+dir+'"]'),'hidden',!sub())
  }
  return {get active(){return active},init,restore,frame,redeem,beach,board,menu}
})()
