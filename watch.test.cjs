const assert=require('node:assert/strict')
const monitor=require('./watch.cjs')
const rarity=new Map([['megalodon',100000],['atlas',360000000]])
const prior={watchAt:1000,identity:'DO_NOT_LOG',profile:{seconds:200},game:{
  rolls:1000,inventory:{},gear:{owned:{}},inventoryData:{potions:Array(15).fill(0),effects:[]},
  wallet:{gold:300},fishing:{caught:50,points:2000,sea:{rod:0,boat:-1,rodVersion:2}}
}}
const check=(change,...expected)=>{
  const next=structuredClone(prior)
  change(next.game)
  assert.deepEqual(monitor.scan(prior,next,15,rarity).map(f=>f.reason),expected)
}
check(g=>{g.rolls+=2000;g.inventoryData.effects.push({id:11});g.wallet.gold+=20000})
check(g=>{g.fishing.points=0;g.fishing.sea.boat=0;g.fishing.sea.redeemed=true;g.wallet.gold+=50000})
check(g=>{g.fishing.caught+=100;g.fishing.points+=595000})
check(g=>{g.rolls+=100000;g.fishing.caught+=12000},'ROLL_RATE','FISH_RATE')
check(g=>{g.wallet.gold+=90000;g.fishing.points+=1e6},'GOLD_JUMP','FP_JUMP')
check(g=>{g.fishing.sea.rod=10;g.gear.owned.singularity=1},'OCEAN_PURCHASE','GEAR_GAIN')
check(g=>{g.inventory.megalodon=1;g.inventory.atlas=3},'OCEAN_AURA','RARE_AURA_BURST','RARE_AURA_BURST')
check(g=>{g.inventoryData.potions[4]=100},'RARE_POTION_GAIN')
const messages=[],log=console.log
try{
  console.log=s=>messages.push(s)
  const next=structuredClone(prior)
  next.watchAt=16000
  next.game.rolls+=99999
  monitor.observe({name:'Tester',snapshot:prior,version:10},next,rarity)
  assert.equal(next.game.rolls,100999)
  const row={name:'Tester',id:'DO_NOT_LOG',claim:'DO_NOT_LOG'}
  monitor.repeat(row);monitor.repeat(row)
  assert.equal(messages.length,2)
  assert.match(messages[0],/ROLL_RATE/)
  assert.match(messages[1],/CODE_RETRY/)
  assert.ok(!messages.join().includes('DO_NOT_LOG'))
}finally{console.log=log}
console.log('PASS watch alerts, ordinary rewards, redaction and retry suppression')
