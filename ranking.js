const rankKinds=['time','best','rolls']
const rankTitles=['Playtime','Best Aura','Rolls']
const rankColors=['#78e9ff','#ffdb81','#bc9aff']
let rankData,rankTab=0,rankLoading=false,rankOffline=false
const updates=[{
  title:'Finn’s Cove & Stella’s Cave',
  changes:[
    'Walk left from town to reach the beach. Meet Finn, cast your line, reel in fish and sell your catch.',
    'Keep regular fish for rod crafting. Upgrade with gold and catches up to Singularity Road. Spend points across six branches with 42 skills.',
    'Walk right from town to find Stella. Craft a Heavenly Potion with 1 Celestial, 1 Exotic and 10 Lucky Potions.',
    'Combine one Godly Potion each of Zeus, Poseidon and Hades with 50 Lucky Potions for a Godlike Potion.'
  ]
},{
  title:'Aura Reworks & Roll Rankings',
  changes:[
    'Oblivion, Memory, Neferkhaf and Fragments of the Crimson Moon have new visual effects.',
    'Global aura announcements now reach every room.',
    'Compare total rolls on the new purple leaderboard. Your existing rolls count too.',
    'Improved profile matching helps prevent duplicate entries on the leaderboards.'
  ]
},{
  title:'Profiles & Leaderboards',
  changes:[
    'Open either board near the snowy hill to compare playtime and best auras across rooms. Playtime tracking starts with this update.',
    'Your profile stays in this browser. Change your display name in Multiplayer. Returning players sync their records with the server.',
    'Potions bought from Mari and Jester now go to Inventory. Use them whenever you need the boost.',
    'At 10,000 rolls, type FREEOBLIVION in chat to claim one Oblivion Potion once per profile.'
  ]
}]
function rankValue(row,i,short=false){
  if(i===2)return (row.rolls||0).toLocaleString('en-US')
  if(i===1){
    const aura=auraIndex.get(row.best)
    return aura?aura.name+(short?'':' · 1 in '+aura.chance.toLocaleString('en-US')):'No aura yet'
  }
  const t=Math.floor(row.seconds)
  return (t>=3600?Math.floor(t/3600)+'h ':'')+Math.floor(t/60)%60+'m'+(short&&t>=3600?'':' '+t%60+'s')
}
function renderRankings(){
  const panel=byId('rankings')
  panel.style.setProperty('--tone',rankColors[rankTab])
  panel.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===rankTab)))
  const me=profileStats()
  byId('rankName').textContent=me.name
  byId('myPlaytime').textContent=rankValue(me,0)
  byId('myBest').textContent=rankValue(me,1)
  byId('myRolls').textContent=rankValue(me,2)
  const list=byId('rankList')
  list.replaceChildren()
  const rows=rankData?.[rankKinds[rankTab]]||[]
  rows.forEach((row,i)=>{
    const line=document.createElement('li')
    for(const text of ['#'+(i+1),row.name,rankValue(row,rankTab)]){
      const cell=document.createElement('span')
      cell.textContent=text
      line.append(cell)
    }
    list.append(line)
  })
  byId('rankStatus').textContent=rankOffline?'Offline · Showing available records':rankLoading?'Refreshing…':rows.length?'All rooms · Top '+rows.length:'No entries yet'
}
async function refreshRankings(){
  if(rankLoading)return
  rankLoading=true
  try{rankData=await fetchLeaders();rankOffline=false}
  catch{rankOffline=true}
  finally{rankLoading=false}
  if(byId('rankings').classList.contains('open'))renderRankings()
}
function openRankings(i){
  rankTab=i
  if(!byId('rankings').classList.contains('open')){
    byId('chat').hidden=true
    togglePanel('rankings')
    refreshRankings()
  }
  renderRankings()
  byId('rankings').scrollTop=0
}
function initRankings(){
  const btn=document.createElement('button')
  btn.id='updateBtn'
  btn.title='Update Log'
  btn.setAttribute('aria-label',btn.title)
  btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 3h13v15a3 3 0 0 0 3 3H6a2 2 0 0 1-2-2ZM17 8h5v11a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/></svg>'
  byId('system').prepend(btn)
  document.body.insertAdjacentHTML('beforeend',`
    <section class="panel-modal" id="updateLog">
      <div class="panel-header">Update Log<button aria-label="Close">×</button></div>
      <button id="openRanks" class="frame">My Profile &amp; Leaderboards ›</button>
    </section>
    <section class="panel-modal" id="rankings">
      <div class="panel-header">Leaderboards<button aria-label="Close">×</button></div>
      <div class="frame" id="rankProfile">
        <small>MY PROFILE</small><strong id="rankName"></strong>
        <span>Playtime</span><b id="myPlaytime"></b>
        <span>Best Aura</span><b id="myBest"></b>
        <span>Rolls</span><b id="myRolls"></b>
      </div>
      <nav>${rankTitles.map(title=>'<button class="frame">'+title+'</button>').join('')}</nav>
      <small id="rankStatus"></small><ol id="rankList"></ol>
    </section>`)
  updates.forEach((entry,index)=>{
    const article=document.createElement('article')
    article.className='frame'
    article.innerHTML='<small>UPDATE '+String(updates.length-index).padStart(2,'0')+'</small><h3>'+entry.title+'</h3><ul>'+entry.changes.map(change=>'<li>'+change+'</li>').join('')+'</ul>'
    byId('updateLog').append(article)
  })
  btn.onclick=()=>{byId('chat').hidden=true;togglePanel('updateLog')}
  byId('openRanks').onclick=()=>openRankings(0)
  for(const id of ['updateLog','rankings'])byId(id).querySelector('.panel-header button').onclick=closeModals
  byId('rankings').querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>openRankings(i))
  refreshRankings()
  setInterval(()=>{if(!document.hidden)refreshRankings()},30000)
  setInterval(()=>{
    if(!byId('rankings').classList.contains('open'))return
    const me=profileStats()
    byId('myPlaytime').textContent=rankValue(me,0)
    byId('myBest').textContent=rankValue(me,1)
    byId('myRolls').textContent=rankValue(me,2)
  },1000)
}
function rankingBounds(i){
  const w=Math.min(196,canvas.width*.18,Math.max(108,canvas.height*.235))
  const h=Math.min(Math.max(44,w*.58),canvas.height*.17)
  return {x:Math.round(canvas.width*.635-w/2+(i-1)*(w+7)),y:Math.round(canvas.height*.302-h),w,h}
}
function handleRankingClick(x,y){
  for(let i=0;i<rankKinds.length;i++){
    const r=rankingBounds(i)
    if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h){
      openRankings(i)
      return true
    }
  }
  return false
}
function drawRankings(){
  for(let i=0;i<rankKinds.length;i++){
    const {x,y,w,h}=rankingBounds(i)
    const color=rankColors[i], small=w<128||h<73
    ctx.save()
    ctx.translate(x,y)
    ctx.fillStyle='#030713'
    for(const px of [.16,.8])ctx.fillRect(px*w,h,5,12)
    ctx.fillStyle='#0c1523'
    ctx.fillRect(-2,-2,w+4,h+4)
    ctx.strokeStyle=color
    ctx.lineWidth=1
    ctx.strokeRect(.5,.5,w-1,h-1)
    ctx.fillStyle=color
    ctx.globalAlpha=.13
    ctx.fillRect(1,1,w-2,h*.33)
    ctx.globalAlpha=1
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='bold '+(small?10:13)+'px Goldman'
    ctx.fillText(rankTitles[i].toUpperCase(),w/2,h*.18,w-8)
    const rows=rankData?.[rankKinds[i]]||[]
    ctx.font=(small?10:12)+'px Goldman'
    ctx.fillStyle='#fff'
    if(!rows.length)ctx.fillText('View ranks ›',w/2,h*.66,w-8)
    else if(small){
      ctx.fillText('#1 '+rows[0].name,w/2,h*.52,w-6)
      ctx.fillStyle=color
      ctx.fillText(rankValue(rows[0],i,true),w/2,h*.81,w-6)
    }else rows.slice(0,3).forEach((row,j)=>{
      const top=h*(.46+j*.2)
      ctx.textAlign='left'
      ctx.fillStyle=j?'#e1eafa':'#ffdc84'
      ctx.fillText((j+1)+'  '+row.name,7,top,w*.46)
      ctx.textAlign='right'
      ctx.fillStyle=color
      ctx.fillText(rankValue(row,i,true),w-7,top,w*.44)
    })
    ctx.restore()
  }
}
