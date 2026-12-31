// The winter track resets independently of permanent roll talents.
const winterPassStep=5000,rollPointStep=25000,skillGoal=1500000
const rollBranches=[
  ['Fortune','✦','#87f7ca','Luck',[5,5,10,10,20]],
  ['Momentum','»','#80d7ff','Roll speed',[2,3,4,5,6]],
  ['Prosperity','◈','#ffd37b','Coins per roll',[1,1,1,2,2]],
  ['Alchemy','⚗','#dfafff','Extra potion chance',[1,1,2,2,4]]
]
function restoreSeason(data){
  const w=data.polarPass||{}
  const rolls=Math.min(500000,Number.isSafeInteger(w.rolls)?Math.max(0,w.rolls):0)
  inventoryData.polarPass={rolls,claimed:Math.min(Math.floor(rolls/winterPassStep),Number.isSafeInteger(w.claimed)?Math.max(0,w.claimed):0)}
  // Old North Star profiles only recorded rolls on the pass, up to 500k.
  inventoryData.skillRolls=Number.isSafeInteger(data.skillRolls)
    ?Math.min(skillGoal,Math.max(0,data.skillRolls)):rolls
  inventoryData.rollSkills=rollBranches.map((_,i)=>{
    const n=data.rollSkills?.[i]
    return Number.isInteger(n)&&n>=0&&n<=5?n:0
  })
  if(skillPoints()<0)inventoryData.rollSkills.fill(0)
}
restoreSeason({})
function skillPoints(){
  return Math.floor(inventoryData.skillRolls/rollPointStep)-inventoryData.rollSkills.reduce((s,n)=>s+n*(n+1)/2,0)
}
function skillBonus(i){
  return rollBranches[i][4].slice(0,inventoryData.rollSkills[i]).reduce((a,b)=>a+b,0)
}
function skillProgressText(){
  const n=inventoryData.skillRolls
  return format(n)+' / 1,500,000 rolls · '+(n===skillGoal?'All points earned':format(rollPointStep-n%rollPointStep)+' to next SP')
}
function seasonRoll(){
  const p=inventoryData.polarPass
  if(p.rolls<500000){
    p.rolls++
    if(p.rolls%winterPassStep===0)notifyPlayer('Winter Pass','Level '+p.rolls/winterPassStep+' · Reward ready')
  }
  if(inventoryData.skillRolls<skillGoal){
    inventoryData.skillRolls++
    if(inventoryData.skillRolls%rollPointStep===0)notifyPlayer('Roll skills','+1 skill point')
  }
  if(seasonPanel.classList.contains('open'))seasonProgress()
}
const seasonRewards=Array.from({length:100},(_,i)=>{
  const t=1+Math.floor(i/10)
  const milestone=[10,11,8,4,7,10,11,8,4,null][t-1]
  const [kind,id,count]=[
    ['snow',0,25*t],['box',0,2*t],['potion',30,2*t],['gold',0,5000*t],
    ['box',1,t],['potion',33,2*t],['potion',57,t],['snow',0,50*t],
    ['box',2,Math.ceil(t/3)],t===10?['aura',0,1]:['potion',milestone,t>5?2:1]
  ][i%10]
  const name=kind==='box'?potionGifts[id].tier+' Gift Box':kind==='potion'?bottles[id].name:kind==='snow'?'Snowflakes':kind==='gold'?'Coins':'Santa Clause'
  const color=kind==='box'?potionGifts[id].color:kind==='potion'?bottles[id].color:kind==='snow'?'#9aeaff':'#ffd785'
  return {kind,id,count,name,color}
})
function claimSeason(){
  const p=inventoryData.polarPass,to=Math.floor(p.rolls/winterPassStep)
  if(to<=p.claimed)return
  const old=JSON.stringify(inventoryData),gold=wallet.gold,owned=state.inventory.santa_clause||0
  for(const r of seasonRewards.slice(p.claimed,to)){
    if(r.kind==='box')inventoryData.giftBoxes[r.id]+=r.count
    if(r.kind==='potion'){inventoryData.potions[r.id]+=r.count;potionActivity(r.id,'pass',r.count)}
    if(r.kind==='gold')wallet.gold+=r.count
    if(r.kind==='snow')inventoryData.snowflakes=(inventoryData.snowflakes||0)+r.count
    if(r.kind==='aura'){
      state.inventory.santa_clause=owned+1
      if(!inventoryData.seen.includes('santa_clause'))inventoryData.seen.push('santa_clause')
    }
  }
  const n=to-p.claimed
  p.claimed=to
  if(!saveGame()){
    Object.assign(inventoryData,JSON.parse(old));wallet.gold=gold;state.inventory.santa_clause=owned
    return notifyPlayer('Winter Pass','Save failed. Try again.')
  }
  refreshBar();updateHUD();renderSeason()
  notifyPlayer('Winter Pass',to===100?'Santa Clause · Special storage':n+' rewards claimed')
}
document.body.insertAdjacentHTML('beforeend',`<style>
#season{width:min(920px,95vw);padding:17px;background:linear-gradient(130deg,#112c3bf7,#061223fa 60%,#1d1223fa);border:1px solid #96cfde;color:#ecf9ff;font:14px Goldman;gap:14px}
#season>*{flex:none}
#season button{padding:9px;border:1px solid #ffffff42;background:#061225aa}
#season button:hover:not(:disabled),#season .on{background:#21526b;border-color:#94faff}
#season button:disabled{opacity:.55}
#season header,#season footer,#season .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#season header b{margin-right:auto;letter-spacing:2px;color:#a7efff}
#season h2{font:italic bold 34px Georgia;color:#ffdd96;margin:6px 0}
#season .hero{padding:20px;background:radial-gradient(circle at 87% 45%,#ad323e,#501e35 34%,#102535 78%);border:1px solid #e8c78880;position:relative;overflow:hidden}
#season .hero:after{content:'❄';position:absolute;right:4%;top:-54px;font:190px Georgia;color:#fff4}
#season .hero>*{position:relative;z-index:1}
#season small{font:13px Arial;color:#bfdaeb}
#season progress{width:100%;height:9px;accent-color:#66e8db}
#season .gridPass{display:grid;grid-template-columns:repeat(5,1fr);gap:9px}
#season .reward{display:flex;flex-direction:column;justify-content:space-between;padding:10px;min-height:110px;border:1px solid var(--tone);background:linear-gradient(155deg,color-mix(in srgb,var(--tone) 16%,transparent),#050b19);color:var(--tone)}
#season .reward b{font-size:13px}
#season .reward strong{font-size:21px}
#season footer{justify-content:space-between}
#season .branches{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
#season .branch{text-align:center;color:var(--tone);background:#0003;padding:10px}
#season .branch button{display:block;width:100%;position:relative;margin-top:16px;min-height:50px;color:var(--tone)}
#season .branch button:before{content:'';position:absolute;bottom:100%;left:50%;height:17px;width:2px;background:currentColor}
#season .branch .learned{background:color-mix(in srgb,var(--tone) 19%,transparent);border-color:currentColor;opacity:1}
#season .branch .next{border-color:currentColor;opacity:1}
#season .branch b{font-size:17px}
#season .branch small{display:block;margin-top:4px}
#season .primary{background:#145344;border-color:#86f4ce;color:#afffe2}
@media(max-width:680px){#season{padding:9px;font-size:12px}#season .gridPass,#season .branches{grid-template-columns:repeat(2,1fr)}#season header b{width:100%}#season .hero{padding:10px}#season button{padding:7px}}
</style><section id="season" class="panel-modal"><header><b>❄ NORTH STAR</b><button>Winter Pass</button><button>Roll Skills</button><button aria-label="Close">×</button></header><main></main></section>`)
const seasonPanel=byId('season'),seasonMain=seasonPanel.querySelector('main')
const seasonKey=document.createElement('button')
seasonKey.className='frame';seasonKey.textContent='❄';seasonKey.style.color='#9bf5ff'
seasonKey.setAttribute('aria-label','Winter Pass & Roll Skills')
byId('rail').append(seasonKey)
let skillPage=false,seasonPage=0
seasonKey.onclick=()=>{
  togglePanel('season')
  seasonPage=Math.min(9,Math.floor(inventoryData.polarPass.claimed/10))
  renderSeason()
}
seasonPanel.querySelectorAll('header button').forEach((btn,i)=>btn.onclick=()=>{
  if(i===2)return closeModals()
  skillPage=i===1;renderSeason()
})
function seasonProgress(){
  const p=inventoryData.polarPass,n=Math.floor(p.rolls/winterPassStep)
  const btn=byId('passClaim')
  if(skillPage){
    if(inventoryData.skillRolls%rollPointStep===0&&byId('nextSP').textContent!==skillProgressText())renderSeason()
    else byId('nextSP').textContent=skillProgressText()
  }else if(btn){
    if(p.rolls%winterPassStep===0&&btn.dataset.level!==String(n))return renderSeason()
    byId('passCount').textContent='Level '+n+' / 100   ·   '+format(p.rolls)+' / 500,000 rolls'
    byId('passMeter').value=p.rolls
  }
}
function renderSeason(){
  seasonPanel.querySelectorAll('header button').forEach((b,i)=>b.classList.toggle('on',i===Number(skillPage)))
  const p=inventoryData.polarPass,n=Math.floor(p.rolls/winterPassStep),start=seasonPage*10
  if(!skillPage){
    seasonMain.innerHTML=`<div class="hero"><small>FREE SEASON  01   /   LEVEL 100 REWARD</small><h2>Santa Clause</h2>Event aura · Special storage</div>
    <div style="margin:15px 0"><div id="passCount"></div><progress id="passMeter" max="500000"></progress><small>Every 5,000 season rolls unlocks one reward.</small></div>
    <div class="gridPass">${seasonRewards.slice(start,start+10).map((r,j)=>{
      const level=start+j+1
      return '<div class="reward" style="--tone:'+r.color+'"><small>LV '+level+' · '+(level<=p.claimed?'Claimed':level<=n?'Ready':'Locked')+'</small><strong>'+(r.kind==='aura'?'✦ EVENT':'×'+format(r.count))+'</strong><b>'+r.name+'</b></div>'
    }).join('')}</div>
    <footer style="margin-top:14px"><div class="bar"><button id="passPrev">‹</button> ${seasonPage+1} / 10 <button id="passNext">›</button></div><button id="passClaim" class="primary" data-level="${n}">Claim all · ${n-p.claimed}</button></footer>`
    byId('passClaim').onclick=claimSeason;byId('passClaim').disabled=p.claimed>=n
    byId('passPrev').disabled=!start;byId('passNext').disabled=start===90
    byId('passPrev').onclick=()=>{seasonPage--;renderSeason()}
    byId('passNext').onclick=()=>{seasonPage++;renderSeason()}
    seasonProgress();return
  }
  const points=skillPoints()
  seasonMain.innerHTML=`<footer><b>${format(points)} SP available</b><small id="nextSP">${skillProgressText()}</small><button id="resetSP">Reset · Free</button></footer>
  <div class="branches" style="margin:12px 0">${rollBranches.map(([name,icon,color,stat,values],i)=>{
    const rank=inventoryData.rollSkills[i],unit=i===2?'':'%'
    return '<div class="branch" style="--tone:'+color+'"><b>'+icon+' '+name+'</b><small>'+stat+' +'+skillBonus(i)+unit+'</small>'+values.map((v,j)=>
      '<button data-branch="'+i+'" data-tier="'+j+'" class="'+(j<rank?'learned':j===rank?'next':'')+'" '+(rank!==j||points<j+1?'disabled':'')+'>+'+v+unit+'<small>'+(j<rank?'✓ Learned':(j+1)+' SP'+(j>rank?' · Locked':''))+'</small></button>').join('')+'</div>'
  }).join('')}</div><small>1 SP per 25,000 rolls since North Star launched. Learn each branch from top to bottom. Alchemy can duplicate a potion dropped by rolling.</small>`
  function apply(next){
    const old=inventoryData.rollSkills
    inventoryData.rollSkills=next
    if(skillPoints()<0||!saveGame()){inventoryData.rollSkills=old;notifyPlayer('Skills','Change not saved')}
    updateRollStats();renderSeason()
  }
  byId('resetSP').onclick=()=>{if(confirm('Refund all skill points?'))apply([0,0,0,0])}
  seasonMain.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.branch,next=[...inventoryData.rollSkills]
    if(next[i]!==+b.dataset.tier)return
    next[i]++;apply(next)
  })
}
