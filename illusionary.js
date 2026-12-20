sceneStyles.illusionary={title:'i l l u s i o n a r y',color:'#f5fbff',glow:'#344eff',font:'bold 23px Georgia',y:-286,below:true}
featuredIds.push('illusionary')
auraScenes.illusionary=(t,remote,front)=>paintDream(ctx,t,front,remote)

function paintDream(c,t,front,remote=false){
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

function chessReward(){
  if(Math.random()>=1/10000000)return false
  const a=auraIndex.get('illusionary')
  if(!state.inventory[a.id]&&usedSlots()>=inventoryData.limit)inventoryData.limit++
  if(!inventoryData.seen.includes(a.id))inventoryData.seen.push(a.id)
  grantAura(a,true,true)
  recordProfileRoll(a);updateHUD();playerProfile.publish()
  notifyPlayer('Chess reward','Illusionary · 1 in 10,000,000')
  return true
}
async function chessAsset(file,hash,type){
  const res=await fetch('https://unpkg.com/'+file,{integrity:'sha256-'+hash,cache:'force-cache'})
  if(!res.ok)throw Error('Asset unavailable')
  return URL.createObjectURL(new Blob([await res.arrayBuffer()],{type}))
}
let chessLibrary
function openChess(){
  if(byId('dreamRoom'))return
  if(state.autoRoll)autoBtn.click()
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
  #dreamGrid{display:grid;grid-template-columns:repeat(8,1fr);aspect-ratio:1;box-shadow:0 0 32px #2449ff59;outline:2px solid #7789ff;container-type:inline-size}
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
  <header><canvas width="840" height="680"></canvas><div><h2>Illusionary</h2><small>1 IN 10,000,000 · PER MOVE</small></div></header>
  <section><output role="status">Loading chess…</output><div id="dreamGrid"></div>
  <footer><button class="frame" id="dreamExit">‹ Return</button>
  <select class="frame" aria-label="Promote pawn to"><option value="q">Queen</option><option value="r">Rook</option><option value="b">Bishop</option><option value="n">Knight</option></select>
  <button class="frame" id="dreamReset">New game</button></footer></section>`
  document.body.append(room);room.showModal()
  room.onkeydown=e=>e.stopPropagation()
  const grid=byId('dreamGrid'),status=room.querySelector('output'),art=room.querySelector('canvas').getContext('2d')
  let bot,game,selected='',last,ready=false,winner=false,generation=0,urls=[],timer
  function frame(ms){
    if(!room.open)return
    art.setTransform(2,0,0,2,420,506)
    art.clearRect(-210,-253,420,340)
    paintDream(art,ms/1000,false)
    paintDream(art,ms/1000,true)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  function dispose(){
    clearTimeout(timer);bot?.terminate();bot=null;ready=false
    urls.forEach(url=>URL.revokeObjectURL(url));urls=[]
  }
  room.onclose=()=>{generation++;dispose();room.remove()}
  byId('dreamExit').onclick=()=>room.close()
  function draw(){
    const choices=selected?game.moves({square:selected,verbose:true}):[]
    grid.replaceChildren()
    game.board().flat().forEach((piece,i)=>{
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
        if(!ready||game.turn()!=='w'||game.isGameOver())return
        if(choices.some(m=>m.to===sq)){
          last=game.move({from:selected,to:sq,promotion:room.querySelector('select').value})
          selected=''
          if(chessReward())winner=true
          draw()
          if(!game.isGameOver()){
            const moves=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''))
            bot.postMessage('position startpos moves '+moves.join(' '))
            bot.postMessage('go movetime 5000')
          }
        }else{selected=piece?.color==='w'&&selected!==sq?sq:'';draw()}
      }
      grid.append(b)
    })
    const msg=game.isCheckmate()?(game.turn()==='w'?'Checkmate · Stockfish wins':'Checkmate · You win'):
      game.isDraw()?'Draw':game.turn()==='b'?'Stockfish 19 is thinking…':(game.isCheck()?'Check · ':'')+'Your move · White'
    status.textContent=(winner?'Illusionary unlocked! · ':'')+msg
  }
  async function start(lite=false){
    dispose()
    const ticket=++generation
    const retry=()=>{
      if(ticket!==generation||!room.open)return
      if(!lite){start(true);return}
      generation++;dispose();status.textContent='Engine unavailable · New game to retry'
    }
    try{
      status.textContent='Loading Stockfish 19'+(lite?' Lite…':' · 99 MB…')
      chessLibrary??=await import(await chessAsset('chess.js@1.4.0/dist/esm/chess.js','dsfDTw4umrB2Uhpdb+eGqczlN7sbbynTKpyZcLWyMtI=','text/javascript'))
      if(ticket!==generation)return
      game=new chessLibrary.Chess();selected='';last=null
      draw();status.textContent='Loading Stockfish 19'+(lite?' Lite…':' · 99 MB…')
      const base='stockfish@19.0.2/bin/stockfish-19-'+(lite?'lite-':'')+'single.'
      const assets=await Promise.all([
        chessAsset(base+'js',lite?'Lsuod1DcTb1HCFwZdWEJgPDO26h+urLkepH0O6XDQEw=':'4OfYQNQ/3TBw/5A5BXPcdfif82eYrJS52vHlqDND/Qg=','text/javascript'),
        chessAsset(base+'wasm',lite?'7k8RW9stMsrflsraEEoFtewlfXrW9XWCGQtJvHHwlt4=':'mRvt4vJT67CP8B/MSCcPS5yOZrEtW9X41vUus+Ozp0A=','application/wasm')
      ])
      if(ticket!==generation||!room.open){assets.forEach(v=>URL.revokeObjectURL(v));return}
      urls=assets
      bot=new Worker(urls[0]+'#'+encodeURIComponent(urls[1]))
      bot.onerror=retry
      timer=setTimeout(retry,30000)
      bot.onmessage=e=>{
        if(ticket!==generation)return
        const msg=String(e.data)
        if(msg==='uciok'){
          for(const cmd of ['setoption name Skill Level value 20','setoption name UCI_LimitStrength value false','setoption name Hash value 64','ucinewgame','isready'])bot.postMessage(cmd)
        }
        if(msg==='readyok'){clearTimeout(timer);ready=true;draw()}
        if(msg.startsWith('bestmove ')&&game.turn()==='b'){
          const u=msg.split(' ')[1]
          last=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
          draw()
        }
      }
      bot.postMessage('uci')
    }catch{retry()}
  }
  byId('dreamReset').onclick=()=>start()
  start()
}
