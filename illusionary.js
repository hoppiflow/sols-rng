sceneStyles.illusionary={title:'i l l u s i o n a r y',color:'#f5fbff',glow:'#344eff',font:'bold 23px Georgia',y:-286,below:true}
featuredIds.push('illusionary')
auraScenes.illusionary=(t,remote,front)=>paintDream(ctx,t,front,remote,true)

function paintDream(c,t,front,remote=false,equipped=false){
  c.save()
  const blue='#2840ff',ice='#cedcff',white='#ffffff',night='#050935'
  const pulse=1+.06*Math.sin(t*3)
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function path(color,w,...points){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function ring(r,color,w,start=0,len=tau){
    c.beginPath();c.arc(0,0,r,start,start+len);c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function glyph(text,x,y,size,color){
    c.font='bold '+size+'px "Segoe UI Symbol",Georgia,serif';c.textAlign='center'
    c.fillStyle=color;c.fillText(text,x,y)
  }
  if(equipped){
    const cy=-141+6*Math.sin(t*1.6)
    if(!front){
    glow(0,-95,210,'#0e26ffc4')
    glow(0,42,104,'#6589ffbd')
    c.save();c.translate(0,48);c.transform(1,.05,-.38,.42,0,0)
    for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
      c.fillStyle=(i+j)%2?'#101b73':'#e5edff'
      c.fillRect(i*20,j*20,20.4,20.4)
    }
    c.strokeStyle='#89baff';c.lineWidth=3;c.strokeRect(-80,-80,160,160)
    c.restore()
      c.save();c.translate(0,cy)
      for(let k=0;k<4;k++){
        c.save();c.rotate(.65*Math.sin(t*.7+k*2));c.scale(1,.28+k*.05)
        ring(193+k*9,'#98aeff99',1,t+k,3.8);c.restore()
      }
      for(let j=0;j<3;j++){
        c.save();c.translate(0,14-j*11);c.rotate(.15*Math.sin(t+j*2))
        c.scale(1,.33+.07*Math.sin(t+j));c.rotate((j%2?-1:1)*t*.36)
        const r=125-18*j
        ring(r,night,27);ring(r+14,ice,2);ring(r-14,white,2)
        for(let i=0;i<24;i++){
          c.rotate(tau/24)
          if(j===0&&i%2===0)glyph(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/2],0,6-r,21,white)
          else path(i%2?blue:white,5,0,-r+8,0,-r-9)
        }
        c.restore()
      }
      c.save();c.rotate(.18*Math.sin(t*.83));c.scale(1,.27)
      ring(172,'#000643',23);ring(174,'#0813ef',15,t,5.9)
      ring(188,blue,3,-t,5);ring(160,blue,4,t*2,4);c.restore()
      glow(0,-23,108,'#7396ff')
    for(let i=0;i<(remote?14:38);i++){
      const a=i*2.4+t*.075,r=60+130*Math.sin(i*18+t*.5)**2
      path(i%4?'#aabaff52':ice,i%3?.7:2,0,0,r*Math.cos(a),r*Math.sin(a)*.74)
    }
      c.save();c.translate(0,-20);c.rotate(-.27+.11*Math.cos(t))
      c.shadowBlur=remote?0:12;c.shadowColor=ice;glyph('♜',0,5,88,white);c.restore()
      glow(0,-22,35*pulse,white)
      for(let i=0;i<4;i++){
        const a=i*tau/4+t*.67,x=69*Math.cos(a),y=-22+25*Math.sin(a)
        glow(x,y,21,blue);glyph('✷',x,y+11,34,blue);glyph('✧',x,y+6,18,white)
      }
      for(const [x,y,msg] of [[-164,-45,'00 : 00  /  ∞'],[158,83,'ドリームステート'],[161,-67,'choose your move']]){
        path(ice,.7,0,-16,x*.63,y,x,y)
        c.fillStyle='#02062ce6';c.fillRect(x-61,y-8,122,16)
        glyph(msg,x,y+4,11,ice)
      }
      c.restore()
    }
  for(let i=0;i<6;i++){
    const a=t*.49+i*tau/6,y=Math.sin(a)
    if((y>0)!==front)continue
    const x=89*Math.cos(a),h=28+y*29+6*Math.cos(t*2+i)
    glow(x,h-12,31,i%2?'#547fff':'#ffffff')
    glyph('♜♞♝♟♛♟'[i],x,h,28,i%2?white:night)
  }
  for(let i=0;i<(remote?12:36);i++){
    if(Boolean(i%2)!==front)continue
    const a=i*2.4+t*.27,x=(90+i%11*8)*Math.cos(a),y=75-((i*37+t*31)%321)
    const s=1+2*Math.cos(t*3+i)**4
    path(ice,1,x-s,y,x+s,y);path(white,1,x,y-s*2,x,y+s*2)
  }
    c.restore()
    return
  }
  if(!front){
    glow(0,-95,210,'#0e26ffc4')
    glow(0,42,104,'#6589ffbd')
    c.save();c.translate(0,48);c.transform(1,.05,-.38,.42,0,0)
    for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
      c.fillStyle=(i+j)%2?'#101b73':'#e5edff'
      c.fillRect(i*20,j*20,20.4,20.4)
    }
    c.strokeStyle='#89baff';c.lineWidth=3;c.strokeRect(-80,-80,160,160)
    c.restore()
    c.save();c.translate(0,-142+Math.sin(t)*6);c.rotate(-.08+.04*Math.sin(t))
    glow(0,-8,140,'#446fff')
    for(let i=0;i<(remote?14:38);i++){
      const a=i*2.4+t*.075,r=60+130*Math.sin(i*18+t*.5)**2
      path(i%4?'#aabaff52':ice,i%3?.7:2,0,0,r*Math.cos(a),r*Math.sin(a)*.74)
    }
    c.save();c.scale(1,.34)
    for(const [r,w,col] of [[136,5,blue],[125,2,white],[118,22,night],[106,2,ice],[90,8,'#1525bb'],[73,3,white],[46,12,night]])ring(r,col,w)
    for(let i=0;i<60;i++){
      c.save();c.rotate(i*tau/60+t*.21)
      path(ice,i%5?1:3,0,-103,0,i%5?-98:-86)
      if(i%5===0)glyph(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-111,17,white)
      c.restore()
    }
    for(let i=0;i<3;i++){
      ring(158+i*9,i===0?blue:'#6e91ff',i===0?13:2,t*(i+1)*.52+i,4.3)
      ring(62+i*6,ice,2,-t+i,1.8)
    }
    c.rotate(-t*1.6);path(white,5,0,-94,0,25);path(ice,3,-15,0,58,43)
    c.restore()
    glow(0,-23,76*pulse,'#ffffff')
    c.save();c.rotate(-.22+.08*Math.sin(t))
    c.shadowBlur=remote?0:18;c.shadowColor=white
    glyph('♚',0,-12,85,white);c.restore()
    for(const d of [-1,1]){
      const x=d*(122+8*Math.cos(t)),y=d*48
      path(ice,1,0,0,x*.75,y,x,y,x+d*45,y)
      c.fillStyle=blue;c.fillRect(x-31,y-6,62,12)
      glyph(d===1?'DREAM STATE':'∞  /  00:00',x,y+3,8,white)
    }
    c.restore()
  }
  for(let i=0;i<6;i++){
    const a=t*.49+i*tau/6,y=Math.sin(a)
    if((y>0)!==front)continue
    const x=89*Math.cos(a),h=28+y*29+6*Math.cos(t*2+i)
    glow(x,h-12,31,i%2?'#547fff':'#ffffff')
    glyph('♜♞♝♟♛♟'[i],x,h,28,i%2?white:night)
  }
  for(let i=0;i<(remote?12:36);i++){
    if(Boolean(i%2)!==front)continue
    const a=i*2.4+t*.27,x=(90+i%11*8)*Math.cos(a),y=75-((i*37+t*31)%321)
    const s=1+2*Math.cos(t*3+i)**4
    path(ice,1,x-s,y,x+s,y);path(white,1,x,y-s*2,x,y+s*2)
  }
  c.restore()
}

function currentChessOdds(){
  const now=Date.now()+clockOffset
  const solo=!lobbyClock&&forcedBiome(soloBiome,now)
  if(solo)return solo.name==='Kyberspace'?1000000:10000000
  return lobbyClock?.odds(now)??chessOdds(Math.floor(now/1000))
}
function chessReward(awarded=false,odds=currentChessOdds()){
  if(!awarded&&Math.random()>=1/odds)return false
  const a=auraIndex.get('illusionary')
  if(!state.inventory[a.id]&&usedSlots()>=inventoryData.limit)inventoryData.limit++
  if(!inventoryData.seen.includes(a.id))inventoryData.seen.push(a.id)
  grantAura(a,true,true)
  recordProfileRoll(a);updateHUD();playerProfile.publish()
  revealDream(odds)
  notifyPlayer('Chess reward','Illusionary · 1 in '+format(odds))
  return true
}
async function chessAsset(file,hash,type){
  const res=await fetch('https://unpkg.com/'+file,{integrity:'sha256-'+hash,cache:'force-cache'})
  if(!res.ok)throw Error('Asset unavailable')
  return URL.createObjectURL(new Blob([await res.arrayBuffer()],{type}))
}
// Dream Knight uses the pinned chess.js 1.4.0 board for move generation only.
// Runs in a dedicated worker so searching never blocks rolls or input.
function dreamKnight(){
  const price={p:100,n:325,b:342,r:510,q:955,k:20000}
  const square=i=>'abcdefgh'[i&7]+(8-(i>>4))
  const key=m=>m.from*128+m.to
  const book={
    e2e4:'c7c5',d2d4:'g8f6',c2c4:'e7e5',g1f3:'g8f6',
    'e2e4 c7c5 g1f3':'d7d6','e2e4 c7c5 b1c3':'b8c6',
    'e2e4 c7c5 g1f3 d7d6 d2d4':'c5d4',
    'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4':'g8f6',
    'd2d4 g8f6 c2c4':'e7e6','d2d4 g8f6 g1f3':'d7d5',
    'd2d4 g8f6 c2c4 e7e6 b1c3':'f8b4'
  }
  function evaluate(g){
    let score=0,phase=0,king=0,bw=0,bb=0
    const pawns=new Int8Array(20)
    for(let i=0;i<120;i++){
      if(i&8){i+=7;continue}
      const p=g._board[i]
      if(!p)continue
      const x=i&7,y=i>>4,s=p.color==='w'?1:-1,r=s===1?7-y:y
      const center=7-Math.abs(x-3.5)-Math.abs(y-3.5)
      let v=price[p.type]
      switch(p.type){
        case 'p':
          pawns[x+1+(s===1?0:10)]++
          v+=r*r*3+center*3+(x===3||x===4?r*4:0)
          break
        case 'n':v+=center*12-(r===0?12:0);phase++;break
        case 'b':v+=center*5+(r?10:0);phase++;if(s===1)bw++;else bb++;break
        case 'r':v+=r===6?26:0;phase+=2;break
        case 'q':v+=center*2;phase+=4;break
        case 'k':{
          let safety=(x<=2||x>=6?32:0)-r*18
          for(const d of [-1,0,1]){
            const a=g._board[i-s*16+d]
            if(a?.type==='p'&&a.color===p.color)safety+=10
          }
          king+=s*(safety-center*10);v+=center*10
        }
      }
      score+=s*v
    }
    for(let i=1;i<=8;i++)for(const off of [0,10]){
      const n=pawns[i+off]
      if(!n)continue
      const j=i+10-off
      score+=(off?-1:1)*((!pawns[j-1]&&!pawns[j]&&!pawns[j+1]?26:0)-14*(n-1)-(!pawns[i+off-1]&&!pawns[i+off+1]?12:0))
    }
    score+=Math.round(king*Math.min(24,phase)/24)+(bw>1?32:0)-(bb>1?32:0)
    return (g._turn==='w'?score:-score)+8
  }
  function choose(g,ms){
    const table=new Map(),path=new Set(),killers=[],history=new Int32Array(16384)
    const timeout={},end=performance.now()+ms
    let nodes=0,best=g._moves()[0]
    function search(depth,alpha,beta,ply){
      if((++nodes&127)===0&&performance.now()>end)throw timeout
      const hash=g._hash
      if(path.has(hash)||g._halfMoves>=100)return 0
      const saved=table.get(hash),start=alpha,check=g.isCheck()
      if(saved&&saved.depth>=depth&&ply&&(saved.bound===0||saved.bound===1&&saved.score>=beta||saved.bound===-1&&saved.score<=alpha))return saved.score
      const quiet=depth<=0&&!check
      if(quiet){
        const stand=evaluate(g)
        if(stand>=beta)return stand
        alpha=Math.max(alpha,stand)
      }
      if(ply>=26)return evaluate(g)
      let moves=g._moves({legal:false})
      if(quiet)moves=moves.filter(m=>m.captured||m.promotion)
      for(const m of moves){
        const id=key(m)
        m.order=id===saved?.id?1e7:m.promotion?50000+price[m.promotion]:m.captured?30000+price[m.captured]*12-price[m.piece]:killers[ply]===id?22000:Math.min(history[id],19000)
      }
      moves.sort((a,b)=>b.order-a.order)
      let count=0,chosen,scoreBest=-1e6
      path.add(hash)
      for(const m of moves){
        g._makeMove(m)
        if(g._isKingAttacked(m.color)){g._undoMove();continue}
        count++
        let value
        if(count===1)value=-search(depth-1,-beta,-alpha,ply+1)
        else{
          const reduce=depth>=3&&count>5&&!check&&!m.captured&&!m.promotion&&!g.isCheck()?1:0
          value=-search(depth-1-reduce,-alpha-1,-alpha,ply+1)
          if(value>alpha&&(reduce||value<beta))value=-search(depth-1,-beta,-alpha,ply+1)
        }
        g._undoMove()
        if(value>scoreBest){chosen=m;scoreBest=value}
        alpha=Math.max(alpha,value)
        if(alpha>=beta){
          if(!m.captured&&depth>0){killers[ply]=key(m);history[key(m)]+=depth*depth}
          break
        }
      }
      path.delete(hash)
      if(!count&&!quiet)return check?-100000+ply:0
      if(depth>0&&chosen){
        table.set(hash,{id:key(chosen),depth,score:alpha,bound:alpha>=beta?1:alpha<=start?-1:0})
        if(!ply)best=chosen
      }
      return alpha
    }
    try{
      for(let d=1;d<=12;d++)if(search(d,-110000,110000,0)>99000)break
    }catch(e){if(e!==timeout)throw e}
    return square(best.from)+square(best.to)+(best.promotion||'')
  }
  self.onmessage=async({data})=>{
    try{
      const opening=book[data.moves.join(' ')]
      if(opening)return self.postMessage(opening)
      const {Chess}=await import(data.library)
      self.postMessage(choose(new Chess(data.fen),650))
    }catch{self.postMessage(null)}
  }
}
let chessLibrary,chessRulesURL,duelSession
async function duelSend(action,fields={}){
  const r=await fetch('/duel',{method:'POST',headers:{'X-Player':token,'Content-Type':'application/json'},
    body:JSON.stringify({action,id:duelSession?.id,...fields})})
  if(!r.ok)throw Error(r.status===429?'Please slow down':'Player busy or unavailable')
}
function refreshDuelList(){
  const list=byId('duelList')
  const key=JSON.stringify([...peers].map(([id,p])=>[id,p.name]))
  if(key===list.dataset.key)return
  list.dataset.key=key;list.hidden=!token
  list.textContent=peers.size?'Chess · Challenge a player':'Chess · Waiting for another player'
  for(const [target,p] of peers){
    const b=document.createElement('button')
    b.className='frame';b.style.cssText='display:block;width:100%;padding:9px;margin:5px 0;color:#afceff'
    b.textContent='♞  '+p.name
    b.onclick=()=>duelSend('invite',{target}).catch(e=>notifyPlayer('Chess',e.message))
    list.append(b)
  }
}
function clearDuel(){
  byId('duelInvite')?.remove()
  duelSession?.room?.close()
  duelSession=null
  const list=byId('duelList')
  list.hidden=true;delete list.dataset.key
}
function receiveDuel(e){
  if(e.type==='wait'||e.type==='invite'){
    if(byId('dreamRoom')||document.querySelector('dialog[open]')){
      duelSend('leave',{id:e.id}).catch(()=>{});return
    }
    duelSession={id:e.id,queue:[]}
    const modal=document.createElement('dialog')
    modal.id='duelInvite';modal.className='frame'
    modal.style.cssText='position:fixed;margin:auto;width:min(340px,90vw);text-align:center;padding:24px;color:white;background:#080e27'
    modal.innerHTML='<strong>Chess</strong><p style="margin:15px"></p><button class="frame" style="padding:10px">Accept</button> <button class="frame" style="padding:10px">Decline</button>'
    const [yes,no]=modal.querySelectorAll('button')
    const inviting=e.type==='wait'
    modal.querySelector('p').textContent=inviting?'Waiting for '+e.name+'…':e.name+' invited you to play chess.'
    yes.hidden=inviting
    if(inviting)no.textContent='Cancel'
    yes.onclick=()=>{yes.disabled=true;duelSend('accept').catch(()=>{yes.disabled=false})}
    no.onclick=()=>duelSend('leave').catch(clearDuel)
    modal.oncancel=ev=>{ev.preventDefault();no.click()}
    document.body.append(modal);modal.showModal()
    return
  }
  const d=duelSession
  if(!d||e.id!==d.id)return
  if(e.type==='end'){clearDuel();notifyPlayer('Chess',e.reason);return}
  if(e.type==='start'){
    byId('duelInvite')?.remove()
    closeModals()
    Object.assign(d,e);openChess(d)
  }else if(d.receive)d.receive(e)
  else d.queue.push(e)
}
function openChess(match=null){
  if(byId('dreamRoom'))return
  const wasRolling=state.autoRoll
  if(!wasRolling&&!autoBtn.disabled&&!inventoryData.pending&&!cutscene)autoBtn.click()
  for(const key in keys)keys[key]=false
  const room=document.createElement('dialog')
  room.id='dreamRoom'
  room.innerHTML=`<style>
  #dreamRoom{position:fixed;inset:0;margin:0;max-width:none;max-height:none;width:100vw;height:100dvh;color:#f5f7ff;background:radial-gradient(ellipse at 24% 54%,#121a57,#050923 45%,#020316);border:none;overflow:auto}
  #dreamRoom[open]{display:flex;align-items:center;justify-content:center;gap:4vw}
  #dreamRoom canvas{width:min(43vw,69vh);display:block}
  #dreamRoom header{text-align:center}
  #dreamRoom h2{letter-spacing:.28em;font:small-caps bold clamp(18px,3vw,42px) Georgia;text-shadow:0 0 16px #455cff}
  #dreamRoom section{width:min(47vw,76dvh,780px)}
  #dreamRoom footer{display:flex;justify-content:space-between;margin-top:12px;gap:8px}
  #dreamRoom .frame{padding:10px;font-size:clamp(11px,1vw,16px)}
  #dreamRoom output{display:block;color:#9ebfff;min-height:44px;text-align:center;padding:6px}
  #dreamGrid{display:grid;grid-template:repeat(8,minmax(0,1fr))/repeat(8,minmax(0,1fr));width:100%;aspect-ratio:1;box-shadow:0 0 32px #2449ff59;outline:2px solid #7789ff;container-type:inline-size}
  #dreamGrid button{min-width:0;min-height:0;padding:0;display:grid;place-items:center}
  #dreamGrid button{position:relative;font:10cqw/1 "Segoe UI Symbol","DejaVu Sans",serif;color:#080e32;background:#b8c9fb;text-shadow:0 1px 1px #fff9}
  #dreamGrid .dark{background:#465b9e}
  #dreamGrid .ivory{color:white;text-shadow:0 2px 3px #010619;-webkit-text-stroke:.2cqw #16215d}
  #dreamGrid .last{box-shadow:inset 0 0 0 100px #ffe76354}
  #dreamGrid .pick{background:#6ad7fa}
  #dreamGrid .legal:after{content:'';position:absolute;inset:36%;background:#20ffbbbe;border-radius:50%;box-shadow:0 0 5px #0c487f}
  #dreamRoom small{color:#abbbff;font-size:11px}
  #dreamRoom select{background:#171f4d}
  @media(max-aspect-ratio:1/1){
    #dreamRoom[open]{flex-direction:column;gap:0}
    #dreamRoom canvas{height:20dvh;width:25dvh;margin:auto}
    #dreamRoom section{width:min(92vw,56dvh)}
    #dreamRoom header{display:flex;align-items:center;gap:6px}
    #dreamRoom h2{letter-spacing:.08em}
  }</style>
  <header><canvas width="840" height="680"></canvas><div><h2>Illusionary</h2><small id="chessOddsLabel"></small></div></header>
  <section><button id="matchRolls" class="frame" style="width:100%;padding:5px;color:#99ffc2"></button><output role="status">Loading chess…</output><div id="dreamGrid"></div>
  <footer><button class="frame" id="dreamExit">‹ Return</button>
  <select class="frame" aria-label="Promote pawn to"><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option></select>
  <button class="frame" id="dreamReset">New game</button></footer></section>`
  document.body.append(room);room.showModal()
  room.onkeydown=e=>e.stopPropagation()
  const grid=byId('dreamGrid'),status=room.querySelector('output'),art=room.querySelector('canvas').getContext('2d')
  const side=match?.color||'w'
  const rollControl=byId('matchRolls')
  function showRolls(){
    const odds=currentChessOdds()
    room.querySelector('#chessOddsLabel').textContent='1 IN '+format(odds)+' · PER MOVE'+(odds===1000000?' · KYBERSPACE ×10':'')
    rollControl.disabled=autoBtn.disabled||!!inventoryData.pending
    rollControl.textContent=format(state.rolls)+' rolls · '+(inventoryData.pending?'Storage full':autoBtn.disabled?'Auto at 100 rolls':'Auto '+(state.autoRoll?'ON':'OFF'))
  }
  rollControl.onclick=()=>{autoBtn.click();showRolls()}
  showRolls()
  const counter=setInterval(showRolls,300)
  if(match){
    match.room=room
    byId('dreamReset').hidden=true
    byId('dreamExit').textContent='Leave match'
    const header=room.querySelector('header')
    header.style.cssText='display:block;width:min(340px,90vw);text-align:left'
    header.innerHTML='<strong></strong><small id="chessOddsLabel" style="display:block;color:#81bbff"></small><div role="log" style="height:min(25vh,220px);overflow:auto;overflow-wrap:anywhere;background:#040819;padding:8px;margin:8px 0"></div><form style="display:flex"><input maxlength="200" class="frame" style="min-width:0;flex:1" placeholder="Private match chat" autocomplete="off"><button class="frame">Send</button></form>'
    header.firstChild.textContent='vs '+match.name+' · You play '+(side==='w'?'White':'Black')
    const log=header.querySelector('[role=log]'),form=header.querySelector('form'),input=form.querySelector('input')
    function line(text,name,title){
      const p=document.createElement('p');if(name){
        const label=document.createElement('b')
        label.textContent=name;displayTitle(label,title,name)
        p.append(label,': ',text)
      }else p.textContent=text
      log.append(p)
      if(log.children.length>80)log.firstChild.remove()
      log.scrollTop=log.scrollHeight
    }
    form.onsubmit=ev=>{
      ev.preventDefault()
      const text=input.value.trim()
      if(text)duelSend('text',{text}).then(()=>{if(input.value.trim()===text)input.value=''}).catch(e=>line(e.message))
    }
    match.line=line
  }
  let game,selected='',last,ready=false,winner=false,generation=0,controller
  function frame(ms){
    if(!room.open)return
    art.resetTransform()
    art.clearRect(0,0,art.canvas.width,art.canvas.height)
    art.setTransform(1.82,0,0,1.82,420,487)
    paintDream(art,ms/1000,false,false,true)
    paintDream(art,ms/1000,true,false,true)
    requestAnimationFrame(frame)
  }
  if(!match)requestAnimationFrame(frame)
  function dispose(){
    controller?.terminate();ready=false
  }
  room.onclose=()=>{
    clearInterval(counter)
    if(!wasRolling&&state.autoRoll)autoBtn.click()
    generation++;dispose();room.remove()
    if(match&&duelSession===match){duelSend('leave').catch(()=>{});duelSession=null}
  }
  byId('dreamExit').onclick=()=>room.close()
  function draw(){
    const choices=selected?game.moves({square:selected,verbose:true}):[]
    grid.replaceChildren()
    const board=game.board().flat()
    if(side==='b')board.reverse()
    board.forEach((piece,i)=>{
      if(side==='b')i=63-i
      const sq='abcdefgh'[i%8]+(8-Math.floor(i/8))
      const b=document.createElement('button')
      b.classList.toggle('dark',!!((i+Math.floor(i/8))%2))
      b.classList.toggle('last',last?.from===sq||last?.to===sq)
      b.classList.toggle('pick',selected===sq)
      b.classList.toggle('legal',choices.some(m=>m.to===sq))
      b.setAttribute('aria-label',sq+(piece?' '+piece.color+piece.type:''))
      if(piece){
        b.textContent='♚♛♜♝♞♟'['kqrbnp'.indexOf(piece.type)]
        b.classList.toggle('ivory',piece.color==='w')
      }
      b.onclick=()=>{
        if(!ready||game.turn()!==side||game.isGameOver())return
        if(choices.some(m=>m.to===sq)){
          if(match){
            ready=false
            duelSend('move',{from:selected,to:sq,promotion:room.querySelector('select').value,ply:game.history().length})
              .catch(e=>{ready=true;match.line(e.message)})
            return
          }
          last=game.move({from:selected,to:sq,promotion:room.querySelector('select').value})
          selected=''
          if(chessReward())winner=true
          draw()
          if(!game.isGameOver()){
            const moves=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''))
            reply(moves,generation)
          }
        }else{selected=piece?.color===side&&selected!==sq?sq:'';draw()}
      }
      grid.append(b)
    })
    const msg=game.isCheckmate()?(game.turn()===side?'Checkmate · You lose':'Checkmate · You win'):
      game.isDraw()?'Draw':game.turn()!==side?(match?'Opponent’s move':'Dream Knight is thinking…'):(game.isCheck()?'Check · ':'')+'Your move · '+(side==='w'?'White':'Black')
    status.textContent=(winner?'Illusionary unlocked! · ':'')+msg
  }
  function reply(moves,ticket){
    const url=URL.createObjectURL(new Blob(['('+dreamKnight.toString()+')()'],{type:'text/javascript'}))
    function fail(){
      if(ticket!==generation)return
      controller?.terminate()
      const retry=document.createElement('button')
      retry.className='frame';retry.textContent='Retry Dream Knight'
      retry.onclick=()=>{draw();reply(moves,ticket)}
      status.replaceChildren(retry)
    }
    try{
      controller=new Worker(url,{type:'module'})
      controller.onerror=fail
      controller.onmessage=({data:move})=>{
        if(ticket!==generation)return
        controller.terminate()
        try{last=game.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move[4]})}
        catch{return fail()}
        draw()
      }
      controller.postMessage({moves,fen:game.fen(),library:chessRulesURL})
    }catch{fail()}
    finally{URL.revokeObjectURL(url)}
  }
  async function start(){
    dispose()
    const ticket=++generation
    try{
      status.textContent='Loading chess…'
      chessRulesURL??=await chessAsset('chess.js@1.4.0/dist/esm/chess.js','dsfDTw4umrB2Uhpdb+eGqczlN7sbbynTKpyZcLWyMtI=','text/javascript')
      chessLibrary??=await import(chessRulesURL)
      if(ticket!==generation)return
      game=new chessLibrary.Chess();selected='';last=null;ready=true
      if(match){
        match.receive=e=>{
          if(e.type==='text')return match.line(e.text,e.name,e.title)
          if(e.type!=='move'||e.ply!==game.history().length)return
          last=game.move({from:e.from,to:e.to,promotion:e.promotion})
          if(e.reward&&last.color===side)winner=chessReward(true,e.odds)
          selected='';ready=true;draw()
        }
        match.queue.splice(0).forEach(match.receive)
      }
      draw()
    }catch{status.textContent='Chess unavailable · New game to retry'}
  }
  byId('dreamReset').onclick=()=>start()
  start()
}

function revealDream(odds=currentChessOdds()){
  const layer=document.createElement('canvas'),c=layer.getContext('2d')
  layer.width=800;layer.height=600
  layer.style.cssText='position:fixed;inset:0;margin:auto;width:min(100vw,120vh);height:auto;pointer-events:none;z-index:9999'
  const room=byId('dreamRoom')||document.body
  room.append(layer)
  const start=performance.now(),still=matchMedia('(prefers-reduced-motion: reduce)').matches
  function frame(now){
    const t=(now-start)/1000
    if(t>3.2||!layer.isConnected){layer.remove();return}
    layer.style.opacity=Math.min(1,t*6,(3.2-t)*2)
    c.clearRect(0,0,800,600)
    c.save();c.translate(400,350)
    const halo=c.createRadialGradient(0,-70,50,0,-70,300)
    halo.addColorStop(0,'#03062aff');halo.addColorStop(1,'#02042000')
    c.fillStyle=halo;c.fillRect(-400,-350,800,600)
    const phase=still?1:t
    for(let i=0;i<48;i++){
      const angle=i*2.4,r=60+(phase*85+i*41)%220
      c.fillStyle=i%2?'#9ebaff':'#465bff'
      c.fillRect(Math.cos(angle)*r,-70+Math.sin(angle)*r,3,3)
    }
    paintDream(c,phase,false);paintDream(c,phase,true)
    c.textAlign='center';c.shadowColor='#1427ff';c.shadowBlur=14
    c.fillStyle='#fff';c.strokeStyle='#030529';c.lineWidth=6
    c.font='bold 46px Georgia'
    c.strokeText('I L L U S I O N A R Y',0,145);c.fillText('I L L U S I O N A R Y',0,145)
    c.font='bold 22px Georgia'
    c.strokeText('Chess reward  ·  1 in '+format(odds),0,184);c.fillText('Chess reward  ·  1 in '+format(odds),0,184)
    c.restore();requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
