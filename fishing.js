const fishingData={level:1,xp:0,rod:0,caught:0,skills:[],bag:[],seen:[],points:0,kraken:0}
const rodShop=[
  ['Bamboo Rod',1,0,'#e1c582'],['River Rod',2,100,'#9bffa2'],
  ['Coral Rod',4,420,'#ff9b88'],['Glacier Rod',6,980,'#81f1ff'],
  ['Lunar Rod',9,2100,'#b2b7ff'],['Abyssal Rod',12,4600,'#727fff'],
  ['Celestial Rod',15,8500,'#ffdb75'],['Singularity Road',18,16000,'#db87ff']
]
// Name, ticket weight, Fish Points, experience, scale color.
const fishTable=[
  ['Silver Minnow',32,1,10,'#b2d8ea'],['Reed Carp',25,2,12,'#b5ebad'],
  ['Amber Perch',18,3,16,'#ffc079'],['Sapphire Trout',12,5,20,'#5edaff'],
  ['Moonfin',7,10,30,'#a9a8ff'],['Ghost Koi',3.6,18,44,'#ffffff'],
  ['Royal Marlin',1.8,30,70,'#ffcb51'],['Rift Eel',.5,60,120,'#e08aff'],
  ['Void Leviathan',.1,100,250,'#ff72c3']
]
const beachGoods=[[10,1,1500,1],[0,1,3,100],[8,1,5000,1],...runeIds.map(id=>[id,1,bottles[id].biome===-1?2500:500,Infinity])]
const fp=n=>format(n)+' FP'
function restoreFishing(data){
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
  ocean.restore(data?.sea)
  fishingData.level=count(data?.level)||1
  fishingData.xp=count(data?.xp)
  fishingData.caught=count(data?.caught)
  fishingData.points=count(data?.points)
  fishingData.autoUnlocked=data?.autoUnlocked===true
  fishingData.kraken=count(data?.kraken)
  fishingData.shopPeriod=count(data?.shopPeriod)
  fishingData.bought=beachGoods.map((_,i)=>count(data?.bought?.[i]))
  // Earlier rotations allowed three Heavenly purchases.
  fishingData.bought[0]=Math.min(fishingData.bought[0],beachGoods[0][3])
  fishingData.individualHeavenly=true
  fishingData.rod=Math.min(rodShop.length-1,count(data?.rod))
  fishingData.skills=Array.isArray(data?.skills)?[...new Set(data.skills.filter(x=>typeof x==='string'))]:[]
  fishingData.bag=Array.from({length:fishTable.length*2},(_,i)=>count(data?.bag?.[i]))
  fishingData.seen=fishingData.bag.map((n,i)=>!!(n||data?.seen?.[i]))
}
function isFishingBusy(){
  return !!byId('fishing')?.classList.contains('open')
}
function openBeachShop(){
  if(area!=='cove')return
  if(!byId('beachShop').classList.contains('open'))togglePanel('beachShop')
  updateBeachShop(true)
}
function updateBeachShop(force=false){
  const f=fishingData
  const now=Math.floor((Date.now()+clockOffset)/1000)
  const period=Math.floor(now/10800)
  if(f.shopPeriod<period){
    f.bought.fill(0)
    f.shopPeriod=period
    force=true
  }
  const left=(f.shopPeriod+1)*10800-now
  byId('beachTimer').textContent='Restocks every 3 hours · '+Math.floor(left/3600)+'h '+merchantTimer(left%3600)
  if(!force)return
  byId('beachBalance').textContent='Fish Points · '+fp(f.points)
  const list=byId('beachGoods')
  list.replaceChildren()
  const unlock=document.createElement('div')
  unlock.className='fishRow'
  unlock.style.color='#81ffcf'
  unlock.innerHTML='<div>Auto Fishing<small>Permanent · Normal catches at Finn’s pier</small></div><button class="frame"></button>'
  const buy=unlock.lastElementChild
  buy.textContent=f.autoUnlocked?'Owned':fp(50000)
  buy.disabled=f.autoUnlocked||f.points<50000
  buy.onclick=()=>{
    if(area!=='cove'||f.autoUnlocked||f.points<50000)return
    f.points-=50000
    f.autoUnlocked=true
    if(!saveGame()){f.points+=50000;f.autoUnlocked=false;return}
    updateBeachShop(true)
    refreshWorld()
    notifyPlayer('Auto Fishing','Unlocked · Open Fish at Finn’s pier')
  }
  list.append(unlock)
  beachGoods.forEach(([id,count,cost,limit],i)=>{
    const p=bottles[id]
    list.insertAdjacentHTML('beforeend',`<div class="fishRow" style="color:${p.color}"><div>${p.name} ×${count}<small>${Number.isFinite(limit)?(limit-f.bought[i])+' / '+limit+' left':'10 min · One active rune'}</small></div><button class="frame" ${f.bought[i]>=limit||f.points<cost?'disabled':''}>${fp(cost)}</button></div>`)
    list.lastElementChild.querySelector('button').onclick=()=>{
      if(area!=='cove'||period!==Math.floor((Date.now()+clockOffset)/10800000))return updateBeachShop(true)
      if(f.bought[i]>=limit||f.points<cost)return
      if(Number.isFinite(limit))f.bought[i]++
      f.points-=cost
      collectPotion(id,count)
      saveGame()
      updateHUD()
      updateBeachShop(true)
    }
  })
}
function openFishing(){
  if(!byId('fishing').classList.contains('open'))togglePanel('fishing')
  byId('fishTabs').firstElementChild.click()
}
function openWhirlpool(kind){
  if(area!=='cove'||!['kraken','leviathan'].includes(kind)||!whirlpoolActive(kind))return
  openFishing()
  byId('fishCast').dispatchEvent(new CustomEvent('whirlpool',{detail:kind}))
}
function initFishing(){
  const f=fishingData
  restoreFishing(f)
  document.body.insertAdjacentHTML('beforeend',`
    <section class="panel-modal" id="fishing">
      <div class="panel-header">Finn’s Fishing Pier<button aria-label="Close">×</button></div>
      <div id="fishStats"></div>
      <nav id="fishTabs"><button class="frame">Fish</button><button class="frame">Rods</button><button class="frame">Catch</button><button class="frame">Skills</button></nav>
      <div id="fishBody"></div>
    </section>`)
  const panel=byId('fishing'),body=byId('fishBody'),tabs=byId('fishTabs')
  panel.querySelector('.panel-header button').onclick=closeModals
  const need=()=>f.level===1?30:40+12*f.level
  const gold=n=>'Ⓒ '+format(n)
  const price=i=>Math.round(fishTable[i>>1][2]*(i%2?4*fishingBonus().mutantPrice:1)*fishingBonus().price)
  const total=()=>f.bag.reduce((sum,n,i)=>sum+n*price(i),250*f.kraken)
  // Upgrade i uses the regular variant of fish i-1. Keep luminous catches safe.
  const materials=[0,2,3,3,4,4,3,3]
  const canCraftRod=i=>i===f.rod+1&&f.level>=rodShop[i][1]&&wallet.gold>=rodShop[i][2]&&f.bag[(i-1)*2]>=materials[i]
  const fishIcon=color=>`<svg viewBox="0 0 42 24" style="color:${color}" aria-hidden="true">
    <path d="M10 12Q18 3 26 6L34 11L26 18Q18 21 10 12L2 19L4 12L2 5Z M15 8L22 2L25 7M15 16L22 22L24 17" fill="currentColor"/>
    <path d="M10 12L22 15L33 12M23 7Q20 11 24 17" stroke="#052740" opacity=".55"/>
    <circle cx="27" cy="10" r="2" fill="#06101f" stroke="white" stroke-width="1"/></svg>`
  let cast=null,held=false,tab=0,frame,auto=false,recast
  function stop(){
    clearTimeout(recast);auto=false;cast=null;held=false;cancelAnimationFrame(frame)
  }
  new MutationObserver(()=>{if(!panel.classList.contains('open'))stop()}).observe(panel,{attributes:true,attributeFilter:['class']})
  function draw(next=tab,message=''){
    stop()
    tab=next
    Array.from(tabs.children).forEach((el,i)=>el.classList.toggle('active',i===tab))
    byId('fishStats').innerHTML=`<b>Lv. ${f.level}</b><span>${f.xp} / ${need()} XP</span><strong>${tab===1?gold(wallet.gold):fp(f.points)}</strong>`
    if(tab===1){
      body.innerHTML=rodShop.map(([name,level,cost,color],i)=>{
        const recipe=i>f.rod?'<small>'+fishTable[i-1][0]+' (regular) '+f.bag[(i-1)*2]+'/'+materials[i]+'</small>':''
        return `<div class="fishRow" style="color:${color}">
        <svg viewBox="0 0 40 40"><path d="M5 36L31 4Q36 6 36 11M36 11V26q0 6-4 3"/><path d="M6 35L13 26" stroke-width="5"/><circle cx="17" cy="29" r="4"/></svg>
        <div>${name}<small>Lv. ${level} · +${i*10}% reel · +${i*20}% rare</small>${recipe}</div>
        <button class="frame" ${canCraftRod(i)?'':'disabled'}>${i===f.rod?'Equipped':i<f.rod?'Owned':'Craft<br>'+gold(cost)}</button></div>`
      }).join('')
      body.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
        const cost=rodShop[i][2]
        if(!canCraftRod(i))return
        f.bag[(i-1)*2]-=materials[i]
        wallet.gold-=cost;f.rod=i;saveGame();refreshWorld();draw()
      })
      body.insertAdjacentHTML('afterbegin','<button class="frame fishAction" id="oceanRods">Open Seas · 10 Deepwater Rods</button>')
      byId('oceanRods').onclick=()=>ocean.menu('rods')
    }else if(tab===2){
      body.innerHTML=`<button class="frame fishAction" ${!total()?'disabled':''}>Sell all · ${fp(total())}</button>
        <p>${format(f.caught)} caught · ${f.seen.filter(Boolean).length} / ${f.bag.length} discovered · ✦ Luminous ×4</p>`
      body.firstElementChild.onclick=()=>{
        f.points+=total();f.kraken=0;f.bag.fill(0);saveGame();draw()
      }
      fishTable.forEach(([name,,, ,color],n)=>{
        const i=n*2
        body.insertAdjacentHTML('beforeend',`<div class="fishRow" style="color:${color}">${fishIcon(color)}
          <div>${name}<small>${fp(price(i))} each · ${f.seen[i]?'✓':'–'} Regular · ${f.seen[i+1]?'✓':'–'} ✦</small></div>
          <b>×${f.bag[i]} · ✦ ${f.bag[i+1]}</b></div>`)
      })
      body.insertAdjacentHTML('beforeend',`<div class="fishRow" style="color:#ff879e">✦ <div>Kraken<small>250 FP each · Whirlpool</small></div><b>×${f.kraken}</b></div>`)
    }else{
      body.innerHTML=`<div id="fishSea">
        <b style="color:${rodShop[f.rod][3]}">${rodShop[f.rod][0]}</b>
        <div id="fishLane"><i></i>${fishIcon('#ffdc72')}</div>
        <progress max="1" value=".5" aria-label="Catch progress"></progress>
        <div role="status">${message||'Ready to cast'}</div></div>
        <button class="frame fishAction" id="fishCast">Cast line</button>
        <p>Keep the fish inside the green zone. Hold the button or Space to move right. Release to move left.</p>`
      if(f.autoUnlocked){
        body.insertAdjacentHTML('beforeend','<button class="frame fishAction" id="fishAuto">Auto Fishing · OFF</button>')
        byId('fishAuto').onclick=()=>{
          if(auto)return draw(0,'Auto Fishing stopped')
          if(area!=='cove'||cast?.kind)return
          auto=true
          byId('fishAuto').textContent='Auto Fishing · ON'
          if(!cast)start()
        }
      }
      const button=byId('fishCast')
      button.addEventListener('whirlpool',e=>start(e.detail))
      button.onclick=()=>{if(!cast)start()}
      button.onpointerdown=e=>{
        if(!cast)return
        button.setPointerCapture(e.pointerId)
        held=true
      }
      button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{held=false}
    }
  }
  function start(kind=''){
    clearTimeout(recast)
    if(kind&&byId('fishAuto'))byId('fishAuto').hidden=true
    const perks=fishingBonus()
    const bonus=(1+f.rod*.2)*perks.rare
    const weights=fishTable.map((fish,i)=>fish[1]*(i>=4?bonus:1))
    function choose(){
      let ticket=Math.random()*weights.reduce((a,b)=>a+b,0)
      return weights.findIndex(w=>(ticket-=w)<0)
    }
    const index=perks.reroll?Math.max(choose(),choose()):choose()
    const tier=kind==='leviathan'?2:kind==='kraken'?1:0
    const width=(.245+f.rod*.009)*perks.zone*[1,.74,.68][tier]
    cast={index,width,perks,kind,tier,phase:Math.random()*tau,elapsed:0,last:performance.now(),zone:.5,
      progress:.38+perks.start,rescue:perks.rescue,wait:(.8+Math.random()*1.4)*perks.wait}
    if(kind)body.querySelector('#fishSea b').textContent=tier===2?'LEVIATHAN · Extreme':'KRAKEN · Hard'
    byId('fishCast').textContent='Waiting for a bite…'
    body.querySelector('[role=status]').textContent='Line cast'
    body.querySelector('#fishLane i').style.width=width*100+'%'
    frame=requestAnimationFrame(step)
  }
  function step(now){
    if(!cast||!panel.classList.contains('open'))return stop()
    const c=cast,dt=Math.max(0,Math.min(.06,(now-c.last)/1000))
    c.last=now
    frame=requestAnimationFrame(step)
    if(auto&&area!=='cove')return draw(0)
    if(cutscene||document.hidden)return
    if(c.wait>0){
      c.wait-=dt
      if(c.wait>0)return
      byId('fishCast').textContent=auto?'Auto reeling…':'Hold to reel →'
      body.querySelector('[role=status]').textContent='Hooked! Track the fish'
    }
    c.elapsed+=dt
    const t=c.elapsed*[1.6+c.index*.09,2.4,2.48][c.tier]*c.perks.fishSpeed
    const target=.5+.26*Math.sin(t)+.11*Math.sin(2.4*t+c.phase)+.055*Math.sin(4.1*t-c.phase)
    if(auto&&!c.kind)held=target>c.zone
    c.zone=Math.min(1-c.width/2,Math.max(c.width/2,c.zone+(held?1:-1)*(.87+.09*c.tier)*dt))
    const inside=Math.abs(target-c.zone)<c.width/2
    const gain=[.2,.11,.1][c.tier]*(1+f.rod*.1)*c.perks.speed
    c.progress+=dt*(inside?gain:-[.22,.26,.26][c.tier]*c.perks.loss)
    const lane=byId('fishLane')
    lane.firstElementChild.style.left=c.zone*100+'%'
    lane.lastElementChild.style.left=target*100+'%'
    lane.classList.toggle('miss',!inside)
    body.querySelector('progress').value=c.progress
    if(c.progress>=1)return land(c.index)
    if(c.progress<=0){
      if(!c.rescue)return finishCast('The fish got away')
      c.rescue=false;c.progress=.45;c.zone=target
      body.querySelector('[role=status]').textContent='Master rescue! Keep reeling'
    }
  }
  function land(index){
    if(cast.kind){
      const leviathan=cast.kind==='leviathan'
      if(!leviathan)f.kraken++
      f.caught++
      if(leviathan)return draw(0,awardLeviathan())
      saveGame()
      draw(0,'Kraken caught · Sell for 250 FP')
      return
    }
    const perks=cast.perks
    const special=Math.random()<.03+perks.mutation
    const count=Math.random()<perks.triple?3:Math.random()<perks.double?2:1
    const id=index*2+Number(special)
    const [name,,,base]=fishTable[index]
    const xp=Math.round(base*perks.xp*(special?perks.mutantXp:1))*count
    const points=Math.random()<perks.coin?perks.coinAmount:0
    f.points+=points
    f.bag[id]+=count;f.seen[id]=true;f.caught+=count;f.xp+=xp
    const level=f.level
    while(f.xp>=need()){f.xp-=need();f.level++}
    saveGame()
    finishCast((special?'✦ ':'')+name+' ×'+count+' · +'+xp+' XP'+(points?' · +'+fp(points):'')+(level!==f.level?' · Level up!':''))
  }
  function finishCast(message){
    const repeat=auto
    draw(0,message)
    if(repeat){
      auto=true
      byId('fishAuto').textContent='Auto Fishing · ON'
      recast=setTimeout(()=>{
        if(auto&&!cast&&isFishingBusy()&&area==='cove'&&tab===0)start()
      },850)
    }
  }
  Array.from(tabs.children).forEach((el,i)=>el.onclick=()=>{
    if(i===3){stop();openFishingSkills()}
    else draw(i)
  })
  window.addEventListener('keydown',e=>{
    if(e.code!=='Space'||!panel.classList.contains('open')||tab!==0||cutscene)return
    e.preventDefault()
    if(!cast&&!e.repeat)start()
    held=true
  })
  window.addEventListener('keyup',e=>{if(e.code==='Space')held=false})
  window.addEventListener('blur',()=>{held=false})
}
