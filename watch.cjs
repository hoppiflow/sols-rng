// Observation only. Never return decisions to gameplay or log whole requests.
const {recipes}=require('./gears.js')
const rodCosts=[0,1150,7500,27500,70000,150000,250000,400000,550000,780000,1100000]
const boatCosts=[2000,8500,30000,95000,260000,650000,1400000,3000000]
const rarePotions={4:'Oblivion',7:'Transcendent',8:'Godlike',10:'Heavenly',11:'Warp'}
const challenge=new Set(['memory','neferkhaf','crimson_moon','leviathan','oppression','oblivion','hellborn','monarch','megalodon','gasharpoon'])
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0
const qty=v=>v===true?1:count(v)
const sum=items=>Array.isArray(items)?items.reduce((a,b)=>a+count(b),0):0
const hasWarp=g=>Array.isArray(g.inventoryData.effects)&&g.inventoryData.effects.some(e=>[7,11].includes(e?.id))
const potions=g=>g.inventoryData.potions||[]
function scan(old,next,seconds,rarity){
  const flags=[]
  const flag=(reason,before,after,detail={})=>{
    if(flags.length<10)flags.push({reason,before,after,...detail})
  }
  const a=old.game,b=next.game
  const rolls=b.rolls-a.rolls
  const f=a.fishing||{},g=b.fishing||{},u=f.sea||{},v=g.sea||{}
  const caught=count(g.caught)-count(f.caught)
  const warp=hasWarp(a)||hasWarp(b)||[7,11].some(i=>count(potions(a)[i])>count(potions(b)[i]))
  if(seconds!=null){
    const window=seconds+5
    if(rolls>window*(warp?400:25))flag('ROLL_RATE',a.rolls,b.rolls,{warp})
    if(caught>window*100+250)flag('FISH_RATE',count(f.caught),count(g.caught))
    const play=count(old.profile?.seconds),now=count(next.profile?.seconds)
    if(play&&now-play>seconds+120)flag('PLAYTIME_JUMP',play,now)
    const allowance=(!u.redeemed&&v.redeemed?50000:0)+rolls*14+window*20+1000
    if(count(b.wallet.gold)-count(a.wallet.gold)>allowance)flag('GOLD_JUMP',count(a.wallet.gold),count(b.wallet.gold))
  }
  if(caught<0)flag('FISH_ROLLBACK',count(f.caught),count(g.caught))
  const fp=count(g.points),prior=count(f.points)
  // Include unsold beach catches, skill bonuses and the legacy Leviathan exchange.
  const available=prior+Math.max(0,caught)*6000+sum(f.bag)*1000+count(f.kraken)*250+Math.max(0,count(a.inventory.leviathan)-1)*1000+100
  const price=(list,from,to)=>list.slice(from+1,to+1).reduce((x,y)=>x+y,0)
  const rod=count(v.rod),boat=Number.isInteger(v.boat)?v.boat:-1
  const rodSpend=v.rodVersion===2?price(rodCosts,u.rodVersion===2?count(u.rod):0,rod):0
  const boatSpend=price(boatCosts,Number.isInteger(u.boat)?u.boat:-1,boat)
  if(fp>available)flag('FP_JUMP',prior,fp,{caught})
  if(rodSpend+boatSpend&&fp+rodSpend+boatSpend>available)
    flag('OCEAN_PURCHASE',prior,fp,{rod,boat,rodSpend,boatSpend,caught})
  if(rod>10&&v.rodVersion===2)flag('ROD_LEVEL',count(u.rod),rod)
  const level=[1,2,4,6,9,12,15,18][count(g.rod)]
  if(count(g.rod)>count(f.rod)&&(!level||count(g.level)<level))flag('BEACH_ROD',count(f.rod),count(g.rod),{level:count(g.level)})
  for(const [id,recipe] of Object.entries(recipes)){
    const before=qty(a.gear.owned?.[id]),after=qty(b.gear.owned?.[id])
    if(after<=before)continue
    let missing=0
    for(const [key,n] of Object.entries(recipe.needs)){
      if(key.startsWith('@')||key==='base')continue
      missing+=Math.max(0,n*(after-before)-count(a.inventory[key])-count(a.autoCraft?.deposits?.[id]?.[key]))
    }
    if(recipe.exclusive||missing>rolls+1)flag('GEAR_GAIN',before,after,{id,missing,rolls})
  }
  if(a.inventoryData.freeOblivion&&!b.inventoryData.freeOblivion)flag('CODE_RESET',1,0,{code:'FREEOBLIVION'})
  if(u.redeemed&&!v.redeemed)flag('CODE_RESET',1,0,{code:'OPENSEAS'})
  const total=sum(potions(b))-sum(potions(a))
  if(total>220+rolls*2)flag('POTION_JUMP',sum(potions(a)),sum(potions(b)))
  for(const [i,item] of Object.entries(rarePotions)){
    const before=count(potions(a)[i]),after=count(potions(b)[i])
    const refund=u.rod>0&&!u.rodVersion&&v.rodVersion===2?10:0
    const rewards=Math.max(0,Object.keys(b.achievements?.rewards||{}).length-Object.keys(a.achievements?.rewards||{}).length)
    if(after-before>refund+rewards+6+Math.floor(rolls/1000))flag('RARE_POTION_GAIN',before,after,{item})
  }
  const gains=[]
  for(const [id,odds] of rarity){
    if(odds<1e8&&!challenge.has(id))continue
    const before=count(a.inventory[id]),after=count(b.inventory[id])
    if(after<=before)continue
    gains.push({id,before,after})
    if(['megalodon','gasharpoon'].includes(id)&&(boat!==7||(id==='megalodon'&&rod!==10)))
      flag('OCEAN_AURA',before,after,{id,rod,submarine:boat===7})
  }
  if(gains.reduce((n,r)=>n+r.after-r.before,0)>=3+Math.floor(rolls/5000))
    for(const {id,before,after} of gains)flag('RARE_AURA_BURST',before,after,{id,rolls})
  return flags
}
function report(source,name,version,seconds,flags){
  if(!flags.length)return
  const player=String(name).replace(/[^\p{L}\p{N} _-]/gu,'').slice(0,16)
  console.log('ORBIT_WATCH '+JSON.stringify({time:new Date().toISOString(),source,player,version,seconds,flags}))
}
function observe(row,next,rarity){
  try{
    const previous=row.snapshot.watchAt
    const seconds=Number.isSafeInteger(previous)&&previous<=next.watchAt?Math.round((next.watchAt-previous)/1000):null
    report('account',row.name,row.version+1,seconds,scan(row.snapshot,next,seconds,rarity))
  }catch{console.warn('ORBIT_MONITOR scan unavailable')}
}
const reportedCodes=new Set()
setInterval(()=>reportedCodes.clear(),60000).unref()
function repeat(row){
  if(reportedCodes.has(row.id))return
  reportedCodes.add(row.id)
  try{report('profile',row.name,undefined,null,[{reason:'CODE_RETRY',code:'FREEOBLIVION',before:1,after:1}])}catch{}
}
function profile(previous,row){
  try{
    if(!previous?.watchAt)return
    const seconds=Math.max(0,Math.round((row.watchAt-previous.watchAt)/1000))
    const flags=[]
    for(const [key,limit] of [['rolls',400*(seconds+5)],['seconds',seconds+120],['caught',100*(seconds+5)+250]]){
      const before=count(previous[key]),after=count(row[key])
      if(after-before>limit)flags.push({reason:'PROFILE_'+key.toUpperCase(),before,after})
    }
    const added=row.owned.filter(id=>!previous.owned?.includes(id))
    if(added.length>=3)flags.push({reason:'CHALLENGE_BURST',before:previous.owned?.length||0,after:row.owned.length,added})
    report('profile',row.name,undefined,seconds,flags)
  }catch{console.warn('ORBIT_MONITOR profile scan unavailable')}
}
module.exports={observe,repeat,scan,profile}
