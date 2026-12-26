// The same profile write records the stake and either the payout or an open hand.
const tables=['Slots','Plinko','Horse Racing','Blackjack','Lottery']
const tableColors=['#ff6587','#6feaff','#f8c56d','#6dffc2','#cda3ff']
function casinoTravel(enter){
  if(enter&&!inventoryData.casinoPass)return
  closeModals()
  area=enter?'casino':'library'
  player.x=canvas.width*(enter?.5:.43)
  player.y=canvas.height*.72
  byId('destination').textContent=enter?'Back to Library':'Leave Library · E'
}
function dealerLayout(){
  const w=canvas.width,h=canvas.height
  return {x:w*.285,y:h*.59,hatch:w*.423,hy:h*.596,s:Math.min(w/810,h/600,1.8)}
}
function drawDealer(){
  const {x,y,hatch,hy,s}=dealerLayout()
  ctx.save()
  ctx.translate(hatch,hy);ctx.scale(s,s)
  const open=inventoryData.casinoPass
  ctx.fillStyle=open?'#0c0914':'#182430'
  ctx.fillRect(-41,-20,82,40)
  for(let i=0;i<5;i++){
    ctx.fillStyle=open?'#815334':'#2d4d62'
    ctx.fillRect(open?-31+i*3:-38,-18+i*7.5,open?62-6*i:76,open?3:6)
  }
  ctx.strokeStyle=open?'#ffcd68':'#907b52';ctx.lineWidth=3
  ctx.strokeRect(-40,-20,80,40)
  ctx.strokeRect(-6,9,12,6)
  ctx.restore()
  drawNPC(ctx,'dealer',x,y,s*1.14)
  ctx.save()
  ctx.font='bold '+Math.max(11,14*s)+'px Goldman';ctx.textAlign='center'
  ctx.fillStyle='#160c19';ctx.fillRect(x-40*s-7,y-143*s-5,80*s+14,21*s+5)
  ctx.fillStyle='#ffdc87';ctx.fillText('Dealer',x,y-127*s)
  if(open)ctx.fillText('Casino ↓',hatch,hy-29*s)
  ctx.restore()
}
function machineLayout(){
  const w=canvas.width,h=canvas.height
  const s=Math.min(w/1050,h/670)
  if(w<640&&h>w)return tables.map((_,i)=>({x:w*(i<3?.25+i*.26:.39+(i-3)*.26),y:h*(i<3?.39:.57),s:Math.min(w/680,h/1200)}))
  return tables.map((_,i)=>({x:w*(.5+(i-2)*.173),y:h*.525,s}))
}
function casinoClick(x,y,walking=false){
  if(area==='library'){
    const d=dealerLayout(),margin=walking?42:16
    if(Math.abs(x-d.hatch)<40*d.s+margin&&Math.abs(y-d.hy)<20*d.s+margin){
      if(inventoryData.casinoPass)casinoTravel(true)
      else showDealer()
      return true
    }
    if(Math.abs(x-d.x)<31*d.s+margin&&y>d.y-119*d.s-margin&&y<d.y+margin){
      showDealer();return true
    }
  }else if(area==='casino'){
    const layout=machineLayout()
    const i=layout.findIndex(d=>Math.abs(x-d.x)<Math.max(26,81*d.s)&&y>d.y-199*d.s&&y<d.y+(walking?canvas.height*.12:18))
    if(i>=0){openTable(i);return true}
  }
  return false
}
function drawCasino(t){
  const w=canvas.width,h=canvas.height,g=ctx
  g.save()
  function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
  rect(0,0,w,h,'#160d20')
  for(let i=0;i<15;i++){
    rect(w*i/15,0,w/15-2,h*.49,i%2?'#46162c':'#321528')
    rect(w*i/15,0,3,h*.48,'#995638')
  }
  for(const y of [.07,.09,.43,.47])rect(0,h*y,w,3,'#c28745')
  rect(0,h*.48,w,h*.52,'#240f1e')
  for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    rect(i*w/16,h*(.48+j*.052),w/16-1,h*.052-1,(i+j)%2?'#341a2a':'#482336')
  }
  rect(w*.105,h*.55,w*.79,h*.45,'#9b6239')
  rect(w*.11,h*.56,w*.78,h*.44,'#57162a')
  for(let i=0;i<17;i++)for(const d of [.13,.87]){
    g.save();g.translate(w*d,h*(.58+i*.032));g.rotate(Math.PI/4)
    rect(-3,-3,6,6,'#cb8746');g.restore()
  }
  g.textAlign='center'
  for(const d of [.19,.81]){
    rect(w*d-2,0,4,h*.196,'#c18343')
    for(let i=-2;i<=2;i++){
      const x=w*d+i*w*.019,y=h*.2-Math.abs(i)*6
      rect(x-5,y-7,10,14,'#ffe58f')
      hearthLight(g,x,y,w*.06,'#ffa23755')
    }
  }
  g.font='bold '+Math.min(h*.052,w*.055)+'px Goldman'
  g.shadowColor='#f0972b';g.shadowBlur=14;g.fillStyle='#ffdf98'
  g.fillText('◆ CASINO ◆',w*.5,h*.194)
  g.shadowBlur=0
  machineLayout().forEach(({x,y,s},i)=>{
    const color=tableColors[i]
    g.save();g.translate(x,y);g.scale(s,s)
    g.fillStyle='#311322';g.beginPath();g.moveTo(80,-194);g.lineTo(91,-202);g.lineTo(91,-6);g.lineTo(80,3);g.fill()
    g.fillStyle='#905043';g.beginPath();g.moveTo(-79,-194);g.lineTo(-68,-202);g.lineTo(91,-202);g.lineTo(80,-194);g.fill()
    rect(-79,-194,159,197,'#120d1b');rect(-74,-190,148,185,'#582839')
    rect(-69,-184,138,169,'#251824');rect(-65,-181,130,38,color)
    rect(-62,-178,124,32,'#140c1d')
    g.font='bold 15px Goldman';g.fillStyle=color;g.fillText(tables[i],0,-157,119)
    rect(-64,-136,128,83,'#080e1a')
    g.fillStyle=color;g.shadowColor=color;g.shadowBlur=12;g.font='bold 39px Georgia'
    g.fillText(['777','⠿','♞','A♠','№'][i],0,-83)
    g.shadowBlur=0
    rect(-72,-50,144,14,'#986342')
    for(let j=0;j<6;j++)rect(-59+j*22,-47,9,7,Math.floor(t*4+j+i)%3?color:'#693739')
    rect(-20,-28,40,9,'#0e0913')
    for(let j=0;j<2;j++)rect(-36+62*j,27,9,38,'#422338')
    rect(-44,22,88,17,'#723150');rect(-44,19,88,6,'#d58a60')
    g.restore()
  })
  g.restore()
}

function initCasino(){
  document.body.insertAdjacentHTML('beforeend',`<style>
  #casinoPanel{width:min(540px,94vw);background:linear-gradient(145deg,#2c1226fa,#090918fa);border:1px solid #e5b370;color:#ffe9be;padding:14px;font:14px/1.45 Goldman;overscroll-behavior:contain}
  #casinoPanel.open{display:grid;gap:10px}
  #casinoPanel :is(select,button){padding:9px;color:#ffecc1;background:#28192a;font:inherit;border:1px solid #ae8054;max-width:100%}
  #casinoPanel select{display:block;width:100%;margin-top:4px}
  #casinoPanel button:disabled{opacity:.55}
  #casinoPanel .play{color:#8fffc4;border-color:#76dc9e;background:#13332a}
  #casinoPanel small{color:#c6bbd6}
  #casinoPanel canvas{display:block;width:100%;background:#080913;border:1px solid #886238}
  #casinoPanel strong{white-space:pre-line}
  #casinoPanel footer{display:flex;gap:8px;flex-wrap:wrap}
  </style><section class="panel-modal" id="casinoPanel"></section>`)
}
function casinoPanel(title){
  const p=byId('casinoPanel')
  if(!p.classList.contains('open'))togglePanel('casinoPanel')
  p.replaceChildren()
  const header=document.createElement('div')
  header.className='panel-header'
  header.textContent=title
  const close=document.createElement('button')
  close.textContent='×';close.onclick=closeModals
  header.append(close);p.append(header)
  return p
}
function casinoSave(change){
  const bag=JSON.stringify(inventoryData),items={...state.inventory}
  change()
  if(!saveGame()){
    for(const k of Object.keys(inventoryData))delete inventoryData[k]
    Object.assign(inventoryData,JSON.parse(bag))
    Object.assign(state.inventory,items)
    alert('Save failed. No exchange was made.')
    return false
  }
  pruneStorage();saveGame();updateHUD();renderWorkshop()
  return true
}
function showDealer(){
  const p=casinoPanel('Dealer · The hidden floor')
  if(inventoryData.casinoPass){
    p.insertAdjacentHTML('beforeend','<strong>Access granted</strong><small>The hatch beside me leads to the casino. Your pass is permanent.</small><button class="play">Go downstairs</button>')
    p.querySelector('.play').onclick=()=>casinoTravel(true)
    return
  }
  const j=ingredientCount('jackpot'),m=ingredientCount('matrix')
  p.insertAdjacentHTML('beforeend',`<span>Bring me these auras and I’ll unlock the hatch beside me for good.</span>
  <strong>Jackpot · ${format(j)} / 100<br>Matrix · ${format(m)} / 1</strong>
  <small>Only unlocked, unequipped copies count. Handing them over consumes them.</small>
  <button class="play">Hand over auras</button>`)
  const btn=p.querySelector('.play')
  btn.disabled=j<100||m<1
  btn.onclick=()=>{
    if(area!=='library'||inventoryData.casinoPass||ingredientCount('jackpot')<100||ingredientCount('matrix')<1)return showDealer()
    if(!confirm('Spend 100 Jackpot and 1 Matrix to unlock the casino permanently?'))return
    if(casinoSave(()=>{
      state.inventory.jackpot-=100;state.inventory.matrix--
      inventoryData.casinoPass=true
    }))showDealer()
  }
}
function prizeFor(a,n){
  const tier=challengeTier(a.id)
  const rarity=a.chance
  const scale=n/2, reduction=n===8?1:0
  if(tier==='Challenge+'||tier==='Challenge'){
    const plus=tier==='Challenge+'
    const prize=plus?[[10,2*scale-reduction],[8,scale]]:[[10,scale],[9,scale-reduction]]
    if(n>=4)prize.push([4,plus?scale:scale/2])
    return prize
  }
  const base=rarity>=1e9?[[10,rarity>=3e9?3:2],[8,1]]:rarity>=1e8?[[10,1],[9,1]]:
    rarity>=1e7?[[9,1],[5,1]]:rarity>=1e6?[[5,1],[6,1]]:
    rarity>=1e5?[[5,1]]:rarity>=1e4?[[0,3],[1,2]]:rarity>=1000?[[0,2]]:[[0,1]]
  const prize=base.map(([id,count])=>[id,count*scale])
  if(n>=4&&rarity>=1e8&&rarity<=1e9)prize.push([7,n/4])
  return prize
}
function prizeLabel(prize){return prize.map(([id,n])=>bottles[id].name+' ×'+n).join(' + ')}
function creditPrize(prize){
  for(const [id,n] of prize){
    inventoryData.potions[id]+=n
    potionActivity(id,'casino',n)
    if(id===7){
      inventoryData.casinoTransWon=(inventoryData.casinoTransWon||0)+n
      inventoryData.casinoTransLeft=(inventoryData.casinoTransLeft||0)+n
    }
  }
}
function casinoDraw(n){return Math.floor(Math.random()*n)}
function openTable(i,last=''){
  if(area!=='casino'||!inventoryData.casinoPass)return
  if(i===3&&inventoryData.blackjack)return showHand()
  const p=casinoPanel(tables[i])
  p.insertAdjacentHTML('beforeend',`<canvas width="480" height="154"></canvas>
    <strong role="status"></strong>
    <label>Aura · 1 copy<select id="stakeAura"></select></label>
    <label>Multiplier<select id="stakeFactor"></select></label>
    <label id="pickLabel"><span></span><select id="stakePick"></select></label>
    <small id="stakeOdds"></small><strong id="stakePrize"></strong>
    <small>Every bet consumes one aura, even on a win. Locked and equipped copies are protected.</small>
    <button class="play">Place bet</button>`)
  const select=byId('stakeAura'),factor=byId('stakeFactor'),pick=byId('stakePick'),play=p.querySelector('.play')
  const board=p.querySelector('canvas'),status=p.querySelector('strong')
  status.textContent=last
  const pool=AURAS.filter(a=>ingredientCount(a.id)>0).sort((a,b)=>a.chance-b.chance)
  select.add(new Option('Choose an aura',''))
  for(const a of pool)select.add(new Option(a.name+' · '+(challengeTier(a.id)||'1 in '+format(a.chance))+' · ×'+ingredientCount(a.id),a.id))
  for(const n of [2,4,8])factor.add(new Option(n+'×',n))
  byId('pickLabel').hidden=i===0||i===3
  byId('pickLabel').firstChild.textContent=['','Target pocket','Your horse','','Ticket number'][i]
  function preview(){
    const a=auraIndex.get(select.value),n=Number(factor.value)
    play.disabled=!a
    byId('stakeOdds').textContent=(i===3?'Beat the dealer, then pass a '+(200/n)+'% draw. Dealer stands on 17. Ties lose.':(100/n)+'% to win · '+['Match all three symbols','Land in your pocket','Finish first','','Match your number'][i])
    byId('stakePrize').textContent=a?'Win · '+prizeLabel(prizeFor(a,n)):pool.length?'Choose a stake to preview your reward.':'No available copies. Unlock or unequip an aura first.'
    paintGame(board,i,n,Number(pick.value),null,0)
  }
  factor.onchange=()=>{
    pick.replaceChildren()
    for(let k=0;k<Number(factor.value);k++)pick.add(new Option('#'+(k+1),k))
    preview()
  }
  factor.onchange()
  select.onchange=pick.onchange=preview
  play.onclick=()=>{
    const a=auraIndex.get(select.value),n=Number(factor.value),choice=Number(pick.value)
    if(!a||play.disabled||area!=='casino'||!ingredientCount(a.id))return openTable(i,'Choose an available aura.')
    const prize=prizeFor(a,n)
    if(!confirm('Spend 1 '+a.name+' at '+n+'×? The aura will be consumed.\nWin: '+prizeLabel(prize)))return
    const result=casinoDraw(n),won=result===(i===0?0:choice)
    if(!casinoSave(()=>{
      state.inventory[a.id]--
      if(i===3)inventoryData.blackjack={id:a.id,n,you:[dealCard(),dealCard()],dealer:[dealCard(),dealCard()]}
      else if(won)creditPrize(prize)
    }))return
    if(i===3)return showHand()
    for(const el of p.querySelectorAll('select,.play'))el.disabled=true
    status.textContent='Playing…'
    const start=performance.now()
    const outcome=won?'Won · '+prizeLabel(prize):'No win · '+a.name+' spent'
    function frame(now){
      if(!board.isConnected||!p.classList.contains('open'))return notifyPlayer(tables[i],outcome)
      const f=Math.min(1,(now-start)/1750)
      paintGame(board,i,n,choice,result,f)
      if(f<1)return requestAnimationFrame(frame)
      status.textContent=outcome
      play.disabled=false;play.textContent='New round';play.onclick=()=>openTable(i)
    }
    requestAnimationFrame(frame)
  }
}

function paintGame(board,i,n,choice,result,f){
  const c=board.getContext('2d'),accent=tableColors[i],idle=result===null
  c.clearRect(0,0,480,154)
  c.textAlign='center';c.textBaseline='middle'
  const text=(s,x,y,size,color=accent)=>{
    c.font='bold '+size+'px Goldman, sans-serif';c.fillStyle=color;c.fillText(s,x,y)
  }
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  if(i===0){
    const symbols=['7','◆','♠','♥','★']
    for(let k=0;k<3;k++){
      const x=125+115*k
      c.fillStyle='#281628';c.fillRect(x-50,17,100,120)
      const spin=f<.5+k*.24
      const index=idle?k:spin?(Math.floor(f*24)+k)%5:k===2&&result?1+result%4:0
      text(symbols[index],x,78,64,index===0?'#ffe075':accent)
    }
  }else if(i===1){
    const step=432/n
    for(let r=0;r<7;r++)for(let k=0;k<18;k++)dot(27+24*k+(r%2)*12,19+r*15,2.4,'#487398')
    for(let k=0;k<n;k++){
      c.fillStyle=choice===k?'#217486':'#1f263d';c.fillRect(25+step*k,123,step-3,26)
      text(k+1,24+(k+.5)*step,136,16,'white')
    }
    const x=idle?240:240+((result+.5)*step-216)*f+17*Math.sin(f*7*Math.PI)
    dot(x,9+121*f-7*Math.abs(Math.sin(f*7*Math.PI)),7,'#ffce4d')
  }else if(i===2){
    for(let k=0;k<n;k++){
      const y=5+(k+.5)*144/n
      c.fillStyle=k===choice?'#634024':'#202235';c.fillRect(14,y-70/n,450,135/n)
      text(k+1,34,y,15,'white')
      text('♞',65+f*(k===result?369:263+38*Math.sin(k*27+result+f*10)),y,Math.min(34,143/n),k===choice?accent:'#fff')
    }
    c.fillStyle='#ffcb6e';c.fillRect(447,4,3,146)
  }else if(i===3){
    text('A ♠   10 ♥',240,63,45);text('Hit or stand · Reach 21 without going over',240,119,15,'white')
  }else{
    const drawn=idle?-1:f<1?Math.floor(f*32)%n:result
    for(let k=0;k<n;k++){
      const x=240+(k-(n-1)/2)*56
      dot(x,79,24,k===drawn?accent:k===choice?'#885ea3':'#252441')
      text(k+1,x,80,20,k===drawn?'#140e24':'white')
    }
    text('Your ticket · '+(choice+1),240,127,15)
  }
}
function dealCard(){return casinoDraw(13)+1}
function handTotal(cards){
  let total=cards.reduce((sum,k)=>sum+Math.min(k,10),0)
  return cards.includes(1)&&total<=11?total+10:total
}
function showHand(){
  const hand=inventoryData.blackjack,a=auraIndex.get(hand?.id)
  if(!a||![2,4,8].includes(hand.n)||![hand.you,hand.dealer].every(v=>Array.isArray(v)&&v.length>=2&&v.length<=22&&v.every(k=>Number.isInteger(k)&&k>=1&&k<=13)))return
  const p=casinoPanel('Blackjack · '+hand.n+'×')
  const cards=v=>v.map(k=>[null,'A',2,3,4,5,6,7,8,9,10,'J','Q','K'][k]).join('   ')
  p.insertAdjacentHTML('beforeend','<strong></strong><span></span><small></small><footer><button class="play">Hit</button><button>Stand</button></footer>')
  const [hit,stand]=p.querySelectorAll('footer button')
  const info=p.querySelector('strong'),status=p.querySelector('span')
  const prize=prizeFor(a,hand.n)
  p.querySelector('small').textContent=a.name+' · '+prizeLabel(prize)+' · Dealer stands on 17. Ties lose. Closing saves your hand.'
  function update(done=false){
    info.textContent='Dealer   '+(done?cards(hand.dealer)+'   ('+handTotal(hand.dealer)+')':cards(hand.dealer.slice(0,1))+'   ?')+'\nYou   '+cards(hand.you)+'   ('+handTotal(hand.you)+')'
  }
  function move(take){
    if(inventoryData.blackjack!==hand||area!=='casino')return
    let done=false,win=false,beat=false
    if(!casinoSave(()=>{
      if(take)hand.you.push(dealCard())
      const score=handTotal(hand.you)
      if(take&&score<21)return
      done=true
      while(score<=21&&handTotal(hand.dealer)<17)hand.dealer.push(dealCard())
      const d=handTotal(hand.dealer)
      beat=score<=21&&(d>21||score>d)
      win=beat&&casinoDraw(hand.n)<2
      if(win)creditPrize(prize)
      delete inventoryData.blackjack
    }))return closeModals()
    update(done)
    if(!done)return
    hit.hidden=true;stand.textContent='New round';stand.onclick=()=>openTable(3)
    status.textContent=win?'Won · '+prizeLabel(prize):beat?'Dealer beaten · Multiplier draw missed':'Dealer wins'
  }
  hit.onclick=()=>move(true);stand.onclick=()=>move(false)
  update()
  if(handTotal(hand.you)>=21)move(false)
}
