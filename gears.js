// Recipe keys without a prefix are aura IDs. @ denotes crafted inventory.
const hands={left:'Left',right:'Right'}
const recipes={
  base:{name:'Gear Basing',color:'#9fe9ed',needs:{common:4,uncommon:2,good:1}},
  catalyst:{name:'Singularity Catalyst',color:'#ffbb58',needs:{gargantua:1,sirius:2,orion:5,galaxy:5,comet:30}}
}
function defineGear(hand,id,tier,name,color,luck,speed,needs,passive=''){
  recipes[id]={hand,tier,name,color,luck,speed,needs,passive}
}
const right=(...args)=>defineGear('right',...args)
const left=(...args)=>defineGear('left',...args)
right('luck',1,'Luck Glove','#62f6ac',25,0,{rare:3,divinus:2,crystallized:1})
right('desire',1,'Desire Glove','#ff6378',40,0,{rage:1,ruby:1,diaboli:1,bleeding:1})
right('lunar',1,'Lunar Device','#bfa7ff',0,15,{lunar:1,divinus:1,rare:1})
right('solar',1,'Solar Device','#ffbd50',50,0,{solar:1,divinus:1,rare:1})
right('frost',1,'Frozen Gauntlet','#80d5ff',150,-25,{glacier:1,permafrost:1})
right('aqua',2,'Aqua Device','#38d6ff',0,10,{aquamarine:1,aquatic:1,nautilus:1},'Rainy adds 90% speed.')
right('shining',2,'Shining Star','#fff293',50,0,{star_rider:1,starlight:1},'Starfall adds 200% luck.')
right('eclipse',2,'Eclipse Device','#ff9860',50,15,{eclipse:1,'@solar':1,'@lunar':1})
right('exo',3,'Exo Gauntlet','#87f7ca',100,20,{magnetic:2,precious:2,gilded:3,sidereum:1,exotic:1,undead:1})
right('windstorm',3,'Windstorm Device','#89ffe9',115,25,{wind:25,stormal:1,aquatic:1,sidereum:4,precious:12})
right('subzero',4,'Subzero Device','#b4edff',150,30,{permafrost:2,crystallized:600,aquatic:2,glacier:60,sidereum:10,magnetic:20,precious:40})
right('galactic',5,'Galactic Device','#ad9bff',250,30,{'@eclipse':1,galaxy:1,sapphire:100,solar:15,magnetic:62,comet:3,diaboli:80,lunar:15})
right('volcanic',5,'Volcanic Device','#ff8045',290,35,{'@solar':1,'@windstorm':1,hades:1,rage_heated:10,diaboli:140,rage:1000,bleeding:55})
right('exoflex',6,'Exoflex Device','#ff9fe4',340,35,{'@exo':1,arcane:3,jade:5,exotic:50,undead:37,sidereum:350,starlight:80,aquamarine:1000,forbidden:2000,rare:30000})
right('holo',6,'Hologrammer','#59faff',395,35,{magnetic_rp:2,virtual:2,kyawthuite:2,twilight:3,comet:30,starlight:80,player:600,rage_heated:145,magnetic:830,diaboli:1645,forbidden:4000},'15% chance to duplicate a potion drop.')
right('ragnaroker',7,'Ragnaröker','#ff6248',455,40,{zeus:3,poseidon:3,hades:3,star_rider:75,lunar:175,solar:175,rage_heated:230,sidereum:800,lostsoul:350,ash:1450,rage:23000,diaboli:3200},'Hell, Windy or Rainy add 45% luck and 5% speed.')
right('starshaper',8,'Starshaper','#a5d6ff',700,50,{'@galactic':1,'@gravity':1,'@solar':15,'@lunar':15,starscourge:2,hypervolt:3,galaxy:3,gravitational:6,comet:90,star_rider:200,solar:1500,lunar:1500,sidereum:2700,magnetic:5600})
right('neuralyzer',9,'Neuralyzer','#cb66ff',850,70,{'@holo':1,chromatic:2,origin:7,virtual:18,twilight:10,unbound:20,exotic:400,starlight:250,flushed:2000,lostsoul:2500})
right('genesis',10,'Genesis Drive','#ceffff',1200,100,{'@neuralyzer':1,chromatic_genesis:1,matrix:2,chromatic:2,hypervolt:10,origin:10,virtual:30,bounded:200,aether:200,exotic:400,watt:2400,powered:4000})
right('heavenly',11,'Heavenly Device','#ffdf94',1500,120,{'@genesis':1,archangel:1,prophecy:1,icarus:10,faith:15,hope:175,divinus_angel:600})
right('singularity',12,'Singularity Device','#ffa952',2200,200,{'@catalyst':1,'@starshaper':1,'@galactic':1,'@gravity':1,'@solar':1,'@lunar':1,centurion:1,astronaut:1,vega:1,constella:10,pulsar:10,pleiades:15,starscourge_radiant:2,starscourge:25,galaxy:50,orion:100,starlight:6000,powered:12900,solar:20000,lunar:20000})
right('frozen',0,'Frozen Glove','#94efff',150,50,{},'Exclusive')
recipes.frozen.exclusive=true
recipes.singularity.alias='Singularity Gauntlet'
left('gem',1,'Gemstone Gauntlet','#ff9ee2',0,0,{topaz:1,ruby:1,emerald:1,sapphire:1,aquamarine:1,quartz:1},'Random +0–30% luck or speed every 10 rolls.')
left('matter',2,'Dark Matter Device','#be82ff',0,0,{ink:1,glock:1,ash:1},'0.1% chance of 1 Point per bonus roll.')
left('jackpot_glove',3,'Jackpot Gauntlet','#ffdb52',77,7,{jackpot:77,gilded:77,rare:777},'Earn 77 extra gold on Jackpot.')
left('flesh',3,'Flesh Device','#e36d82',0,0,{astral:1,hazard:30,corrosive:15,undead:10,crystallized:6000,ink:190,bleeding:30},'Replace the tenth-roll bonus with ×1.3 luck on every roll.')
left('gravity',8,'Gravitational Device','#a397ff',0,0,{gravitational:1,bounded:3,exotic:5,magnetic:75,diaboli:152,sidereum:31,nautilus:5,precious:152},'×6 luck every 10 rolls.')
left('shader',8,'Darkshader','#ba80ff',0,0,{arcane_dark:1,twilight:5,undefined:20,leak:1150,lunar:2700,hazard:2250,bleeding:3500,diaboli:14800,ink:22000,forbidden:37000},'Bonus every 5 rolls. After every 20 rolls the next two bonuses are ×2.5.')
left('polar',9,'Pole Light Core Device','#98faff',500,0,{sirius:3,blizzard:3,hypervolt:4,origin:5,jade:100,permafrost:300,solar:5000,sidereum:7250,magnetic:9000},'Polar Shift grants +2,000% speed for 5 rolls after every 30 rolls.')
left('thing',10,'The Thing','#d9ff76',0,0,{'@flesh':1,parasite:20,symbiosis:50,hazard_rays:600,leak:4000,hazard:6000,bleeding:10000},'×11 luck every 10 rolls.')
left('unfathomable',11,'Unfathomable Ruins','#99ffb4',0,0,{ruins:1,runic:3,ethereal:4,l_harnessed:10,origin:15,twilight:50,kyawthuite:50,jade:50,flow:2000,flora:10000},'No regular bonus. ×14 luck for 100 rolls after every 1,000 rolls.')
// Preserve the original 2D gear and its IDs for existing saves.
left('pulse',0,'Pulse','#61deff',0,10,{base:1,natural:3,rare:1})
left('echo',0,'Echo','#ff9df2',20,20,{base:3,star1:2,wind:1,crystallized:3})
left('zenith',0,'Zenith','#fff2a1',60,30,{base:5,solar:1,lunar:1,star2:2})
const gear={left:'',right:'',owned:{},base:0,points:0,gem:0}
for(const [id,recipe] of Object.entries(recipes))recipe.id=id
function gearInfo(g){
  return [g.luck&&'Luck +'+format(g.luck)+'%',g.speed&&'Speed '+(g.speed>0?'+':'')+format(g.speed)+'%',g.passive].filter(Boolean).join(' · ')
}
function matchesGear(g,q){
  return [g.name,g.alias||''].some(name=>name.toLowerCase().replaceAll('ö','o').includes(q.toLowerCase().replaceAll('ö','o')))
}
function afterMilestone(every,duration){
  return state.rolls>=every&&state.rolls%every<duration
}
function bonus(stat){
  let n=Object.keys(hands).reduce((sum,h)=>sum+(recipes[gear[h]]?.[stat]||0),0)
  const biome=biomes[world.index].name
  if(gear.right==='aqua'&&biome==='Rainy'&&stat==='speed')n+=90
  if(gear.right==='shining'&&biome==='Starfall'&&stat==='luck')n+=200
  if(gear.right==='ragnaroker'&&['Hell','Windy','Rainy'].includes(biome))n+=stat==='luck'?45:5
  if(gear.left==='gem'&&(stat==='luck'?gear.gem>0:gear.gem<0))n+=Math.abs(gear.gem)
  if(gear.left==='polar'&&stat==='speed'&&afterMilestone(30,5))n+=2000
  return n
}
function rollMultiplier(){
  if(gear.left==='flesh')return 1.3
  if(gear.left==='unfathomable')return afterMilestone(1000,100)?14:1
  if(gear.left==='shader')return (state.rolls+1)%5===0?(afterMilestone(20,10)?2.5:2):1
  if((state.rolls+1)%10!==0)return 1
  return gear.left==='thing'?11:gear.left==='gravity'?6:2
}
function gearReward(a){
  if(gear.left==='jackpot_glove'&&a.id==='jackpot')wallet.gold+=77
  if(state.rolls%10===0){
    gear.gem=Math.floor(Math.random()*31)*(Math.random()<.5?1:-1)
    if(gear.left==='matter'&&Math.random()<.001)gear.points++
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports={recipes}
