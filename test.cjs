const {spawn}=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert')
const wait=n=>new Promise(r=>setTimeout(r,n))
const url='http://127.0.0.1:18122/'
const server=spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:'18122',PROFILE_DIR:':memory:'},windowsHide:true})
server.stderr.pipe(process.stderr)
const edge=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=19344','--user-data-dir='+fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'aura-edge-')),'about:blank'],{windowsHide:true})
edge.stderr.on('data',d=>{if(/DevTools/.test(d))console.log(String(d))})
let errors=[]
async function tab(address=url){
 const tab=await (await fetch('http://127.0.0.1:19344/json/new?about:blank',{method:'PUT'})).json()
 const ws=new WebSocket(tab.webSocketDebuggerUrl)
 let i=0,pending={}
 ws.onmessage=e=>{
   const m=JSON.parse(e.data)
   if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description)
   if(m.id) pending[m.id](m.result)
 }
 await new Promise(r=>ws.onopen=r)
 function call(method,params={}){return new Promise(r=>{pending[++i]=r;ws.send(JSON.stringify({id:i,method,params}))})}
 await call('Runtime.enable')
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
 await call('Page.navigate',{url:address})
 await wait(600)
 const run=async expression=>{
  const result=await call('Runtime.evaluate',{expression,returnByValue:true})
  if(result.exceptionDetails) throw Error(result.exceptionDetails.exception.description)
  return result.result.value
 }
 run.callCDP=call
 for(let n=0;n<40;n++){
   if(await run("!!document.getElementById('rollCount')"))break
   await wait(200)
 }
 return run
}
async function test(){
 for(let n=0;n<40;n++){try{await fetch('http://127.0.0.1:19344/json/version');break}catch{await wait(250)}}
 const a=await tab()
 console.log(await a(`[time,AURAS.length,byId('rollCount').textContent]`))
 console.log(await a(`(()=>{
 const frameBefore=previousFrame
 if(time<0||animationStep(frameBefore-650)!==0||previousFrame!==frameBefore)throw Error('animation clock moved backwards')
 if(featuredIds.length!==32||featuredIds.some(id=>!auraScenes[id]||!auraIndex.has(id)))throw Error('missing scene')
 if(byId('adminModal')||byId('toggleAdminBtn')||typeof renderAdmin!=='undefined')throw Error('admin panel')
 if(state.rolls!==0||state.currentAura)throw Error('preview changed player')
 if(regularBiomes.includes(kyberIndex)||regularBiomes.includes(glitchIndex)||regularBiomes.includes(dreamIndex))throw Error('rare biome in regular rotation')
 let firstDream=1,firstGlitch=1
 while(!dreamAt(firstDream,88)&&firstDream<20000000)firstDream++
 while(!glitchAt(firstGlitch,88)&&firstGlitch<200000)firstGlitch++
 if(worldAt(firstDream,88).index!==dreamIndex||worldAt(firstDream+191,88).remaining!==1||worldAt(firstDream+192,88).index===dreamIndex)throw Error('dream duration')
 if(worldAt(firstGlitch*60,88).index!==glitchIndex||worldAt(firstGlitch*60+59,88).remaining!==1)throw Error('glitch duration')
 for(const a of AURAS.filter(a=>a.chance>=1000)){
   beginCutscene(a,true)
   for(const f of [.1,.4,.75])drawCutscene(cutscene.start+cutscene.duration*f)
   endCutscene()
 }
 if(state.rolls!==0||state.currentAura)throw Error('cutscene preview granted an aura')
 const visits=[0,0,0,0]
 for(let i=0;i<10000;i++){
   const first=worldAt(900*i,345),last=worldAt(900*i+89,345)
   if(first.merchant!==last.merchant||worldAt(900*i+90,345).merchant||worldAt(900*i+899,345).nextAttempt!==1)throw Error('merchant schedule')
   visits[first.merchant]++
 }
 if(Math.abs(visits[1]+visits[3]-5000)>200||Math.abs(visits[2]+visits[3]-1000)>100||!visits[3])throw Error('merchant rates')
 const actualWorld=worldAt;let forcedMerchant=3,forcedBiome=-1
 worldAt=(...args)=>{const w=actualWorld(...args);w.merchant=forcedMerchant;if(forcedBiome>=0)w.index=forcedBiome;return w};refreshWorld()
 for(const p of merchantPositions()){
   if(!handleMerchantClick(p.x,p.y)||byId('goods').firstElementChild.id!=='merchant'+p.id)throw Error('merchant click')
   closeModals()
 }
 for(const aura of AURAS){
   equipAura(aura)
   for(let j=0;j<12;j++){time=j*.37;drawActor(450,360,aura,player,gear)}
 }
 for(let i=0;i<biomes.length;i++){
   forcedBiome=i;refreshWorld();drawWorld()
   for(const id of ['glitch_aura','oppression'])if(rollPool().includes(auraIndex.get(id))!==(i===glitchIndex))throw Error('exclusive '+id)
   if(world.index!==i||biomes[i].ids.some(id=>nativeBoost(auraIndex.get(id))!==(i===kyberIndex&&id==='pixelation'?2:biomes[i].mult)))throw Error('biome')
 }
 forcedMerchant=1;refreshWorld();wallet.gold=54000
 if(goods.map(g=>g.price).join()!=='4000,3000,6000,10000,5,1,1,50')throw Error('prices')
 for(let i=0;i<6;i++)purchase(3)
 if(wallet.voids!==5||wallet.gold!==4000)throw Error('limit')
 purchase(0)
 forcedMerchant=2;refreshWorld();purchase(4)
 if(inventoryData.potions[0]!==1||inventoryData.potions[4]!==1||inventoryData.effects.length)throw Error('merchant inventory')
 for(const id of [0,4]){inventoryData.potions[id]--;activatePotion(id,1)}
 if(wallet.voids!==0||getCurrentLuck()!==600000)throw Error('trade')
 rewardRoll(AURAS[0])
 if(getCurrentLuck()!==1.25)throw Error('duration')
 activatePotion(10,2);activatePotion(8,1)
 if(getCurrentLuck()!==550001.25)throw Error('one roll luck')
 spendPotionRoll()
 if(getCurrentLuck()!==150001.25)throw Error('charge')
 spendPotionRoll()
 activatePotion(11,1);spendPotionRoll()
 if(!warpActive()||inventoryData.effects.find(e=>e.id===11).left!==1999)throw Error('warp')
 inventoryData.effects=[]
 activatePotion(25,1);activatePotion(27,1);activatePotion(1,1)
 if(speedBonus()!==40)throw Error('tier overlap')
 lastPotionTick-=301000;tickPotions()
 if(speedBonus()!==20||activeEffects().length!==1)throw Error('timer queue')
 inventoryData.effects=[]
 let probability=0
 for(const i of potionIds){
   if(drawPotion(probability+.5/bottles[i].odds)!==i)throw Error('unreachable '+i)
   probability+=1/bottles[i].odds
 }
 if(probability<.088||probability>.091||drawPotion(.99)!==-1)throw Error('drop frequency')
 const rare=auraIndex.get('overture')
 prefs.sceneLimit=rare.chance+1
 if(!shouldPlayScene(rare,true)||shouldPlayScene(rare,false))throw Error('first discovery')
 byId('playNew').click()
 if(shouldPlayScene(rare,true))throw Error('threshold')
 prefs.sceneLimit=rare.chance
 if(!shouldPlayScene(rare,true))throw Error('boundary')
 byId('playNew').click()
 byId('skipAll').click()
 if(shouldPlayScene(rare,true)||shouldPlayScene(rare,false))throw Error('skip all')
 byId('skipAll').click()
 for(const code of ['Space','Escape']){
   beginCutscene(rare)
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   if(cutscene)throw Error(code)
 }
 worldAt=actualWorld;refreshWorld()
 state.rolls=9
 const luck=getCurrentLuck()
 if(luck!==2)throw Error('bonus')
 Object.assign(state.inventory,{common:4,uncommon:2,good:1})
 useRecipe('base')
 if(gear.base!==1||available('common'))throw Error('base')
 togglePanel('shop')
 if(Object.values(recipes).filter(g=>g.hand==='right').length!==22||Object.values(recipes).filter(g=>g.hand==='left'&&g.tier).length!==9)throw Error('gear catalogue')
 for(const [id,g] of Object.entries(recipes)){
   if(id==='base'||g.exclusive)continue
   for(const [k,n] of Object.entries(g.needs)){
     if(k==='base')gear.base=n
     else if(k.startsWith('@')){
       if(!recipes[k.slice(1)])throw Error('missing part '+k)
       gear.owned[k.slice(1)]=n
     }
     else {if(!auraIndex.has(k))throw Error(k);state.inventory[k]=n}
   }
   renderWorkshop()
   const [wear,make]=byId('item-'+id).lastChild.children
   make.click()
   if(g.hand)wear.click()
   if(!gear.owned[id]||(g.hand&&gear[g.hand]!==id)||Object.keys(g.needs).some(k=>available(k))) throw Error(id)
 }
 gear.right='singularity';gear.left='thing'
 if(getCurrentLuck()!==253||speedBonus()!==200)throw Error('singularity / thing')
 gear.left='polar';state.rolls=30
 if(speedBonus()!==2200)throw Error('polar')
 gear.right='frost';gear.left='zenith';state.rolls=9
 if(craft('singularity'))throw Error('craft with missing resources')
 Object.assign(state.inventory,{solar:15,divinus:15,rare:15})
 if(!craft('solar',15)||gear.owned.solar!==15)throw Error('batch')
 equipAura(auraIndex.get('undead_devil'))
 player.x=300
 closeModals()
 joinRoom()
 return [luck,getCurrentLuck(),bonus('speed'),gear]
 })()`))
 const b=await tab(url.replace('127.0.0.1','localhost'))
 await b("player.x=800;joinRoom()")
 await wait(1100)
 console.log(await b("[time,peers.size,Array.from(peers.values())[0]?.aura?.id]"))
 assert(await b("peers.size===1&&player.x!==[...peers.values()][0].tx*canvas.width&&[...peers.values()][0].right==='frost'&&[...peers.values()][0].aura.id==='undead_devil'"))
 assert.equal(await a("world.index+'-'+world.merchant"),await b("world.index+'-'+world.merchant"))
 await a("openChat(true);byId('chatText').value='Hi <b>тест</b>';byId('chatSend').click()")
 await wait(400)
 assert(await b("byId('messages').textContent.includes('Hi <b>тест</b>')&&byId('messages').querySelectorAll('b').length===1"))
 const coin=await a('roomCoins[0]')
 assert(coin&&await b('roomCoins.some(c=>c.id==='+coin.id+')'))
 const beforeGold=await a('wallet.gold')+await b('wallet.gold')
 const compete='player.x='+coin.x+'*canvas.width;player.y='+coin.y+'*canvas.height'
 await Promise.all([a(compete),b(compete)])
 await wait(800)
 assert.equal(await a('wallet.gold')+await b('wallet.gold'),beforeGold+1)
 for(const tab of [a,b])assert(await tab('!roomCoins.some(c=>c.id==='+coin.id+')'))
 await a("player.x=440;equipAura(auraIndex.get('luminosity'));togglePanel('shop')")
 await wait(600)
 assert(await b("[...peers.values()][0].tx===440/1280&&[...peers.values()][0].aura.id==='luminosity'"))
 if(process.env.SHOT)await a("closeModals();player.x=635;equipAura(auraIndex.get('archangel'))")
 await wait(600)
 if(process.env.SHOT)fs.writeFileSync('shot.jpg',Buffer.from((await a.callCDP('Page.captureScreenshot',{format:'jpeg',quality:78})).data,'base64'))
 await b("byId('room').value='other';joinRoom();prefs.sceneLimit=Number.MAX_SAFE_INTEGER;prefs.playNew=false;startRoll()")
 await wait(1800)
 assert(await a('peers.size===0'))
 await a("postChat({global:'luminosity'});void 0")
 await wait(500)
 assert(await b("byId('messages').querySelectorAll('.global').length===1"))
 assert(await b('!state.isCoolingDown&&state.history.length===1'))
 assert(await b(`(()=>{
   prefs.sceneLimit=1000
   prefs.playNew=true
   const original=pickAura
   pickAura=()=>auraIndex.get('overture')
   state.autoRoll=true
   const before=state.inventory.overture||0
   startRoll()
   state.pendingRoll=performance.now()-1;updateCooldown()
   pickAura=()=>AURAS[0]
   if(!cutscene||state.inventory.overture!==before+1||JSON.parse(localStorage.getItem('orbit.v1')).inventory.overture!==before+1)throw Error('rare reward')
   state.cooldownEnd=0
   startRoll()
   if(state.history.length!==2)throw Error('duplicate cinematic roll')
   byId('skipScene').click()
   updateCooldown()
   state.pendingRoll=performance.now()-1;updateCooldown()
   state.autoRoll=false;pickAura=original
   return !cutscene&&state.history.length===3&&state.inventory.overture===before+1
 })()`))
 await wait(500)
 assert(await a("byId('messages').textContent.includes('[GLOBAL] Player rolled Overture')"))
 const offline=await tab(require('node:url').pathToFileURL(require('node:path').resolve('ol (2).html')).href)
 assert(await offline("!state.currentAura&&state.rolls===0&&document.fonts.check('16px Goldman')"))
 console.log(await offline(`(()=>{
   const click=id=>byId(id).click()
   const ground=localField.coins[0],startGold=wallet.gold
   player.x=canvas.width*ground.x;player.y=canvas.height*ground.y
   drawCoins(performance.now());drawCoins(performance.now())
   if(wallet.gold!==startGold+1||localField.coins.includes(ground))throw Error('gold pickup')
   const spots=localField.coins.length
   localField.tick(localField.next,[ground])
   if(localField.coins.length!==spots+1)throw Error('respawn')
   equipAura(auraIndex.get('aegis'));click('ability')
   if(!byId('ability').disabled)throw Error('AEGIS skill')
   for(const [id,n] of Object.entries({common:4,good:1,uncommon:2}))state.inventory[id]=n
   equipAura(AURAS[0])
   click('toggleInvBtn')
   click('protect')
   if(!byId('discard').disabled||canCraft(recipes.base))throw Error('lock')
   byId('auraInfo').querySelector('button').click()
   click('star')
   if(byId('invList').children.length!==1||selected.id!=='common')throw Error('favorites')
   click('protect')
   click('discard');click('discard')
   if(available('common')!==3)throw Error('remove')
   click('protect')
   click('wear')
   if(state.currentAura)throw Error('unequip')
   click('wear')
   if(state.currentAura.id!=='common')throw Error('equip')
   closeModals()
   for(let id of potionIds){
     inventoryData.potions[id]=3
     openBag('items','p'+id)
     byId('quantity').value=2
     click('use')
     if(inventoryData.potions[id]!==1||!inventoryData.effects.some(e=>e.id===id&&e.left>0))throw Error('use '+id)
   }
   return [inventoryData.locked,inventoryData.favorites,potionIds.length]
 })()`))
 await offline.callCDP('Page.reload')
 await wait(800)
 assert(await offline("state.currentAura.id==='common'&&inventoryData.potions[4]===1&&inventoryData.favorites[0]==='common'&&inventoryData.locked[0]==='common'"))
 assert(await offline(`(()=>{
   togglePanel('help')
   byId('buffs').click()
   const charges=wallet.lucky
   rewardRoll(AURAS[0])
   if(getCurrentLuck()!==1||wallet.lucky!==charges||warpActive())throw Error('paused buffs')
   byId('equipLimit').value='1,000';byId('equipLimit').onchange()
   openFilters()
   const choice=byId('filterList').children[3].querySelector('select')
   choice.value='Skip';choice.onchange()
   closeModals()
   pickAura=()=>AURAS[3];completeRollResult()
   if(state.inventory[AURAS[3].id])throw Error('filter')
   pickAura=()=>AURAS[4];completeRollResult()
   if(state.currentAura.id!=='common')throw Error('auto equip threshold')
   for(const a of AURAS.slice(0,8))grantAura(a,false,false)
   grantAura(AURAS[0],false,false)
   grantAura(AURAS[8],false,false)
   return usedSlots()===8&&inventoryData.pending.id===AURAS[8].id
 })()`))
 await offline.callCDP('Page.reload')
 await wait(900)
 assert(await offline(`(()=>{
   if(prefs.buffs||prefs.equipLimit!==1000||prefs.filter.natural!=='Skip'||!inventoryData.pending)return false
   if(rollLabel.textContent!=='Storage full')return false
   wallet.gold=80;byId('rollBtn').click();byId('upgrade').click()
   return wallet.gold===0&&usedSlots()===9&&!inventoryData.pending&&inventoryData.limit===16
 })()`))
 await offline("localStorage.removeItem('orbit.freshStart');localStorage.setItem('testSave',localStorage.getItem('orbit.v1'))")
 await offline.callCDP('Page.reload')
 await wait(900)
 assert(await offline(`(()=>{
   if(localStorage.getItem('testSave')!==localStorage.getItem('orbit.v1')||usedSlots()!==9||prefs.buffs)throw Error('save changed')
   state.inventory={};state.currentAura=null;state.rolls=0
   gear.owned={};inventoryData.potions.fill(0);wallet.gold=wallet.voids=gear.base=0
   openBag('gears');if(byId('bagList').querySelector('.tile'))throw Error('empty gears')
   inventoryData.potions[0]=1;openBag('items','p0');if(byId('bagList').querySelectorAll('.tile').length!==1)throw Error('items')
   byId('use').click();if(byId('bagList').querySelector('.tile'))throw Error('used item')
   closeModals()
   byId('shopBtn').click()
   byId('item-luck').lastChild.children[3].click()
   prefs.filter.rare='Skip'
   pickAura=()=>auraIndex.get('rare')
   completeRollResult()
   selectAutoCraft('solar');selectAutoCraft('luck')
   return !usedSlots()&&!state.currentAura&&autoCraft.deposits.luck.rare===1
 })()`))
 await offline.callCDP('Page.reload')
 await wait(900)
 assert(await offline(`(()=>{
   if(state.rolls!==1||autoCraft.id!=='luck'||autoCraft.deposits.luck.rare!==1)throw Error('auto resume')
   for(const a of AURAS.slice(7,15))state.inventory[a.id]=1
   for(const id of ['rare','rare','divinus','divinus','crystallized']){
     pickAura=()=>auraIndex.get(id);completeRollResult()
   }
   if(gear.owned.luck!==1||autoCraft.id||usedSlots()!==8||inventoryData.pending||state.currentAura)throw Error('full auto')
   state.inventory={}
   selectAutoCraft('solar')
   pickAura=()=>auraIndex.get('solar');completeRollResult();completeRollResult()
   if(state.inventory.solar!==1)throw Error('excess')
   state.inventory.divinus=state.inventory.rare=1
   inventoryData.locked=['rare'];insertStored('solar')
   if(gear.owned.solar||!state.inventory.rare||state.inventory.divinus)throw Error('locked')
   inventoryData.locked=[];insertStored('solar')
   return gear.owned.solar===1&&!autoCraft.id&&state.inventory.solar===1
 })()`))
 const device=async(width,height)=>{
   await offline.callCDP('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true})
   await wait(250)
 }
 await offline.callCDP('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
 await device(390,844)
 await offline("endCutscene();closeModals();prefs.skipAll=true;player.x=130;player.y=385;state.autoRoll=false;state.isCoolingDown=false;state.pendingRoll=0;updateHUD()")
 const touch=(type,...touchPoints)=>offline.callCDP('Input.dispatchTouchEvent',{type,touchPoints})
 const startRollCount=await offline('state.rolls')
 const held={id:1,x:188,y:485}
 await touch('touchStart',{id:1,x:126,y:485})
 await touch('touchMove',held)
 for(let n=0;n<20&&!(await offline("player.x>130"));n++)await wait(100)
 assert(await offline("player.x>130&&!byId('moveStick').hidden"))
 const rollPoint=await offline("(()=>{const b=rollBtn.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,id:2}})()")
 await touch('touchStart',held,rollPoint)
 await touch('touchEnd')
 await wait(750)
 assert(await offline("!touchMovement().x&&byId('moveStick').hidden&&state.rolls==="+(startRollCount+1)))
 for(const [w,h] of [[360,740],[844,390],[320,568]]){
   await device(w,h)
   assert(await offline(`(()=>{
     inventoryData.potions.fill(7)
     openBag('items','p10')
     const within=el=>{const r=el.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=-1}
     if(!within(byId('use'))||!within(byId('categories'))||byId('bagList').clientHeight<85)throw Error('bag layout '+innerWidth)
     if(!within(byId('multiUse')))throw Error('inventory action')
     byId('multiUse').click()
     if(!within(byId('mixUse'))||byId('mixRows').scrollWidth>byId('mixRows').clientWidth+1)throw Error('multi use layout '+innerWidth)
     closeModals()
     return [rollBtn,autoBtn,byId('rail'),byId('system')].every(within)
   })()`))
 }
 assert(await offline(`(()=>{
   inventoryData.effects=[]
   inventoryData.potions.fill(0)
   openBag()
   byId('multiUse').click()
   if(!byId('mixUse').disabled||byId('mixRows').children.length)throw Error('empty selection')
   byId('mixBack').click()
   for(const i of [0,1,4])inventoryData.potions[i]=7
   byId('multiUse').click()
   const qty=id=>document.querySelector('[aria-label="'+bottles[id].name+' quantity"]')
   const set=n=>{qty(0).value=n;qty(0).dispatchEvent(new Event('input'))}
   qty(1).nextElementSibling.click()
   for(const n of [0,8,1.5,'']){
     set(n);byId('mixUse').click()
     if(!byId('mixUse').disabled||inventoryData.potions[1]!==7)throw Error('partial batch')
   }
   byId('mixMax').click()
   if(qty(0).value!=='7'||qty(4).value!=='1')throw Error('max selected')
   set(2)
   byId('mixUse').click()
   const saved=JSON.parse(localStorage.getItem('orbit.v1')).inventoryData
   return byId('bag').classList.contains('open')&&saved.potions[0]===5&&saved.potions[1]===0&&saved.potions[4]===7&&saved.effects.length===2
 })()`))
 const initial=await offline(`(()=>{
   closeModals();endCutscene()
   Object.defineProperty(document,'hidden',{value:true,configurable:true})
   document.dispatchEvent(new Event('visibilitychange'))
   state.autoRoll=true;state.isCoolingDown=false;state.pendingRoll=0
   pickAura=()=>auraIndex.get('common')
   startRoll()
   return state.rolls
 })()`)
 await wait(2400)
 assert(await offline(`(()=>{
   const count=state.rolls
   if(count<${initial}+2)throw Error('background roll stalled')
   state.autoRoll=false
   delete document.hidden
   document.dispatchEvent(new Event('visibilitychange'))
   updateCooldown()
   return state.rolls===count
 })()`))
 const promo=await tab()
 console.log('Checking duplicate logins and single-player announcements')
 await promo("joinRoom();void 0")
 await wait(500)
 assert(await promo("!token&&byId('netInfo').textContent.includes('another tab')"))
 await b("postChat({global:'luminosity'});void 0")
 await wait(600)
 assert(await promo("byId('messages').querySelectorAll('.global').length===1"))
 const before=await promo("inventoryData.potions[4]")
 const submit="openChat(true);byId('chatText').value='FREEOBLIVION';byId('chatSend').click()"
 await promo('state.rolls=9999;'+submit)
 await wait(400)
 assert(await promo("byId('messages').textContent.includes('10,000 rolls')&&!inventoryData.freeOblivion"))
 assert.equal(await promo('inventoryData.potions[4]'),before)
 const early=await fetch(url+'redeem',{method:'POST',headers:{'Content-Type':'application/json',Cookie:'orbit_session='+await promo('profileToken()')},body:JSON.stringify({token:await promo('profileToken()'),code:'FREEOBLIVION',rolls:10000,request:'a'.repeat(64)})})
 assert.equal(early.status,403)
 await promo('state.rolls=10000')
 await promo(submit+';'+submit)
 for(let n=0;n<30&&!await promo('inventoryData.freeOblivion');n++)await wait(100)
 assert.equal(await promo('inventoryData.potions[4]'),before+1)
 const again=await tab()
 await again(submit)
 await wait(400)
 assert(await again("byId('messages').textContent.includes('Already claimed')"))
 assert.equal(await again('inventoryData.potions[4]'),before+1)
 assert(await again("byId('updateBtn').click();byId('updateLog').classList.contains('open')"))
 await again("byId('openRanks').click();openRankings(2)")
 await wait(500)
 assert(await again("byId('rankings').classList.contains('open')&&rankData.best.length>0&&rankData.time.length>0&&rankData.rolls.length>0"))
 const secret=await again('profileToken()')
 const duplicate=await fetch(url+'redeem',{method:'POST',headers:{'Content-Type':'application/json',Cookie:'orbit_session='+secret},body:JSON.stringify({token:'a'.repeat(64),code:'FREEOBLIVION',request:'b'.repeat(64)})})
 assert.equal(duplicate.status,409)
 assert((await (await fetch(url+'leaders')).json()).rolls[0].rolls>0)
 assert(!(await (await fetch(url+'leaders')).text()).includes(secret))
 assert(await offline(`(()=>{
   endCutscene();closeModals()
   player.x=40;crossBoundary(-1)
   if(area!=='cove')return false
   for(let pass=0;pass<2;pass++){
     ctx.fillStyle='#ff00ff';ctx.fillRect(0,0,canvas.width,canvas.height)
     drawCove()
     const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
     for(let i=0;i<pixels.length;i+=4){
       if(pixels[i]===255&&pixels[i+1]===0&&pixels[i+2]===255)throw Error('Stale cove pixels')
     }
     player.x=canvas.width-40;crossBoundary(1)
     player.x=40;crossBoundary(-1)
   }
   byId('destination').click()
   if(!isFishingBusy())return false
   fishingData.caught=1;fishingData.level=42
   openFishingSkills()
   for(let i=0;i<42;i++)byId('anglerTree').querySelector('button:enabled').click()
   if(skillPoints()||!fishingBonus().reroll||!fishingBonus().rescue)return false
   closeModals()
   for(let i=0;i<2;i++){player.x=canvas.width-40;crossBoundary(1)}
   if(area!=='cave')return false
   openCauldron()
   state.currentAura=null;state.inventory.celestial=state.inventory.exotic=1
   inventoryData.potions.fill(0);inventoryData.potions[0]=60
   for(const i of [9,35,36])inventoryData.potions[i]=1
   inventoryData.locked=['celestial']
   if(brewPotion(0)||inventoryData.potions[0]!==60)return false
   inventoryData.locked=[]
   if(brewPotion(0)||inventoryData.potions[0]!==60)return false
   state.inventory.celestial=2
   brewPotion(0);brewPotion(1)
   if(state.inventory.celestial!==0)return false
   return inventoryData.potions[8]===1&&inventoryData.potions[10]===1&&!inventoryData.potions[0]&&JSON.parse(localStorage.getItem('orbit.v1')).fishing.skills.length===42
 })()`))
 assert(!errors.length)
 console.log('PASS')
}
test().catch(e=>{console.error(e,errors.slice(0,2));process.exitCode=1}).finally(()=>{server.kill();edge.kill();setTimeout(()=>process.exit(),300)})

