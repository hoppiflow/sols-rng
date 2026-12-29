const rankKinds=['time','best','rolls','fish','challenge','challengePlus']
const rankTitles=['Playtime','Best Aura','Rolls','Fish Caught','Challenge','Challenge+']
const rankColors=['#78e9ff','#ffdb81','#bc9aff','#85ffcb','#ffb573','#ff7397']
let rankData,rankTab=0,rankLoading=false,rankOffline=false
const updates=[{
  title:'New Year Festival',
  changes:[
    'All ten New Year auras now have Event rarity and their own unlimited Special tab in Aura Storage.',
    'Snow has covered the town! Each roll has a 5% chance to give you a Snowflake during Aurora or Snowy and a 1% chance elsewhere.',
    'Spend 50 Snowflakes at the Christmas tree for a chance at Christmastide, Skyforge, Express, Atlas Yuletide or Krampus. Other spins award Normal, Rare or Mega Potion Gift Boxes.',
    'Aurora has a 5% chance to appear at dawn for four minutes. Northern, Parol, Frostveil and Snow Spirit are twice as likely during Aurora.',
    'Meet Lime beside the tree for four Festival Preparation quests. Upgrade Winter Blessing to +1 Luck, earn 1,000 Snowflakes and unlock the exclusive Frozen aura.',
    'Updated the Krampus, Northern and Frostveil effects and fixed duplicate leaderboard entries.'
  ]
},{
  title:'Aura Soundtracks',
  changes:[
    'Equip an aura to hear its looping soundtrack in the game. No external player is needed.',
    '11 tracks are available for Oppression, Oblivion, Monarch, Hellborn, Pixelation, Luminosity, Breakthrough, Equinox, Tree House, Gasharpoon and Megalodon.',
    'Adjust the volume in Settings or turn on music from nearby players. Your own soundtrack takes priority.'
  ]
},{
  title:'Casino · Potion Rewards',
  changes:[
    'Regular auras rated from 1 in 100 million through 1 in 1 billion earn 1 extra Transcendent Potion on a 4× win or 2 on an 8× win.',
    'Challenge wins include 1 Oblivion Potion at 4× or 2 at 8×. Challenge+ wins include 2 at 4× or 4 at 8×.',
    'At 8×, Challenge also pays 4 Heavenly and 3 Godly (Zeus). Challenge+ also pays 7 Heavenly and 4 Godlike.'
  ]
},{
  title:'The Hidden Casino',
  changes:[
    'Find the Dealer in the library. Trade 100 Jackpot and 1 Matrix to unlock the hatch permanently.',
    'Play Slots, Plinko, Horse Racing, Blackjack or Lottery. Choose 2×, 4× or 8× and preview your potion rewards before betting.',
    'Rarer auras earn better prizes. Each bet consumes one aura, even on a win. Locked and equipped copies are protected.',
    'You can leave a Blackjack hand and finish it later.'
  ]
},{
  title:'Hide Roll',
  changes:[
    'Turn on Hide Roll in Settings to hide aura previews and results at the top of the screen. Auto Roll and cutscenes keep working.'
  ]
},{
  title:'Town · Cozy Cottages',
  changes:[
    'Visit the library on the left or the winter garden on the right. Tap a door or press E near it to enter.',
    'Meet other players by the fireplace. Use Leave to return to the same door.'
  ]
},{
  title:'Merchant & Biome Sounds',
  changes:[
    'Mari and Jester each have their own arrival sound. Glitched, Dreamspace and Kyberspace also have distinct alerts.',
    'Turn each sound on or off separately in Settings.'
  ]
},{
  title:'Player Forum',
  changes:[
    'The Player Forum replaces the suggestion box in the top-left corner. New ideas and complaints are public.',
    'Open a discussion to read and post comments. You can edit your own posts and comments or change the category of a post.',
    'Find older messages in My Posts. They stay private unless you choose to publish them.'
  ]
},{
  title:'HYPER-VOLT · Power Saving Mode',
  changes:['HYPER-VOLT rarity increased from 1 in 7,500,000 to 1 in 7,000,000,000.',
  'Jake saw the electricity bill.']
},{
  title:'Dreammetric · Beyond the Sea',
  changes:['Dreammetric · Challenge+ · 1 in 320,000,000 in Dreamspace only. Runes do not apply.',
  'Reach 1,000,000 m east of port for Beyond the Sea. Two new titles and achievement rewards.',
  'Gasharpoon now transforms your arm. Megalodon and the Captain have separate sound alerts.',
  'Select players on leaderboards to view cloud inventories. Send suggestions and reports from the envelope menu.']
},{
  title:'Open Seas · Deepwater Rods',
  changes:['Hover over airborne fish or swipe across them for double FP.',
    'Ocean rods now have 10 levels. Previous ocean rods have been reset. Owners receive 10 random Heavenly, Oblivion or Godlike Potions once.']
},{
  title:'Open Seas',
  changes:['Buy the skiff for 2,000 FP at Finn’s Cove. Tap again to set sail. Visit the shipwright on the left.',
    '8 vessels and 60 species. Catch fish on the way out and back with either hook and sweep over airborne fish for a bonus.',
    'Submarine encounters · Megalodon and Gasharpoon each grant a Challenge+ aura, achievement and title. Defeat the Captain for his tricorn.',
    'Enter OPENSEAS in chat for a Warp Potion and 50,000 coins.']
},{
  title:'Beyond a Billion',
  changes:[
    'Six global auras join the pool. Pixelation (1.1B), Breakthrough (2B), Equinox (2.5B) and Tree House (3.8B) can appear anywhere.',
    'Challenge+ · Hellborn (2.2B) requires Hell. Monarch (3B) requires Corruption. Runes cannot unlock or boost either aura.',
    'Earn Beyond Infinity for a 1B+ find, Infernal Heir for Hellborn and Crown of Ruin for Monarch. Each includes a potion.'
  ]
},{
  title:'Doomday Balance',
  changes:[
    'Transcendent Potion drops at 1 in 300,000. Its 20,000-roll cooldown starts when the effect ends or is removed.',
    'Stella now needs 2 Celestial, 1 Exotic and 10 Lucky Potions for a Heavenly Potion.',
    'Beach Shop stocks one Heavenly Potion per 3-hour rotation for 1,500 FP.',
    'Fixed duplicate leaderboard entries for a player with multiple profile IDs.'
  ]
},{
  title:'Twilight Rebalance',
  changes:[
    'Twilight rarity increased from 1 in 6,000,000 to 1 in 600,000,000.',
    'We found two spare zeroes and finally gave them a home.'
  ]
},{
  title:'Eclipse',
  changes:[
    'Lunar gets ×10 odds by day and Solar gets ×10 at night.',
    'Rune of Eclipse · 500 FP at the Beach Shop. Boost both auras to ×10 for 10 minutes.',
    'Rune of Everything includes Eclipse. The time bonus and rune bonus do not stack.'
  ]
},{
  title:'Tides & Titles',
  changes:[
    'Leviathan is now Challenge. Keep your first catch and earn 1,000 FP per duplicate. Existing extras convert on login.',
    'Each title achievement grants one random potion, including previously earned titles. Heavenly, Godlike, Oblivion and Transcendent each have a 25% chance.',
    'Unlock Auto Fishing for 50,000 FP in the Beach Shop. Toggle it in Fish. Whirlpool catches remain manual.',
    'Jester sells a Transcendent Potion for 50 Void Coins per visit.',
    'Encounter Glitched for the Data Ghost title and Dreamspace for Dreamweaver. Title effects now cover the player card.'
  ]
},{
  title:'Achievements & Titles',
  changes:['Open the trophy menu to track achievements and equip titles. Titles appear in the player list and chat.', 'Earn permanent luck at 10, 20 and 30 achievements. The 40 milestone is reserved for a future update.', 'Breakthrough and consecutive global tracking starts now. Illusionary has a new chess reward animation.']
},{
  title:'Lobby Chess',
  changes:[
    'Challenge another player in Multiplayer. White moves first. Match chat is private to both players.',
    'Auto roll runs during chess after 100 rolls. Toggle it above the board. Full storage pauses rolling.',
    'Each legal move you play has a 1 in 10,000,000 chance to unlock Illusionary.'
  ]
},{
  title:'Illusionary · The Dream Board',
  changes:[
    'Challenge Dream Knight, a new local chess opponent. No server startup or engine download. Return at any time.',
    'Every legal move you play has a 1 in 10,000,000 chance to unlock Illusionary. Bot moves do not count.',
    'Illusionary surrounds you with a floating chessboard, orbiting clocks and a radiant white king.',
    'Update refreshes now wait for cloud saves and avoid duplicate writes on exit.'
  ]
},{
  title:'Runes & Background Rolls',
  changes:[
    'Buy 10-minute runes in the Beach Shop. One rune runs at a time. Everything excludes Glitched and Dreamspace.',
    'Higher potion tiers run first. Weaker buffs keep their remaining time.',
    'Auto roll continues in a hidden tab while your browser allows it. Closing the tab stops rolling. Missed time is never replayed.',
    'Rankings include offline accounts. Kraken and Leviathan sounds can be muted separately in Settings.'
  ]
},{
  title:'Wardrobe',
  changes:[
    'Open the shirt icon to preview and mix helmets, jackets, pants and shoes. Your outfit follows you into other rooms.',
    'Collect 32 pieces for 10,000 gold each. The Whiteout head costs 10,000,000,000 gold. Cosmetics do not change stats.'
  ]
},{
  title:'Deep Waters & Challenge Auras',
  changes:[
    'Fishing takes more precision. Sell regular catches for 1–100 Fish Points each and check the shop every three hours for new stock.',
    'Cast into whirlpools to catch a Kraken worth 250 Fish Points or earn the Leviathan aura.',
    'Open the Fish Caught board at the beach to compare lifetime catches.',
    'Challenge tracks current owners of Memory, Neferkhaf and Fragments of the Crimson Moon. Challenge+ tracks Oppression, Leviathan and Oblivion.',
    'Fixed trails left by moving players in town.'
  ]
},{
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
    'Potions bought from Mari and Jester now go to Inventory. Use them whenever you need the boost.'
  ]
}]
function rankValue(row,i,short=false){
  if(i>=4){
    const names=(row.owned||[]).filter(id=>challengeTier(id)===rankTitles[i]).map(id=>auraIndex.get(id)?.name||id)
    return names.length+'/'+AURAS.filter(a=>challengeTier(a.id)===rankTitles[i]).length+' · '+names.join(', ')
  }
  if(i===3)return (row.caught||0).toLocaleString('en-US')
  if(i===2)return (row.rolls||0).toLocaleString('en-US')
  if(i===1){
    const aura=auraIndex.get(row.best)
    if(!aura)return 'No aura yet'
    return short?aura.name:aura.name+' · '+(challengeTier(aura.id)||'1 in '+aura.chance.toLocaleString('en-US'))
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
  byId('myFish').textContent=rankValue(me,3)
  const hint=byId('rankHint')
  hint.hidden=rankTab<4
  if(!hint.hidden)hint.textContent='Current owners · '+AURAS.filter(a=>challengeTier(a.id)===rankTitles[rankTab]).map(a=>a.name).join(' / ')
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
    line.tabIndex=0;line.setAttribute('role','button')
    line.title='View inventory · '+row.name
    line.onclick=()=>window.viewPlayerInventory?.(row.name)
    line.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();line.click()}}
    list.append(line)
  })
  byId('rankStatus').textContent=rankOffline?'Offline · Showing available records':rankLoading?'Refreshing…':rows.length?'Select a player to view inventory · '+rows.length+' players':'No entries yet'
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
        <span>Fish Caught</span><b id="myFish"></b>
      </div>
      <nav>${rankTitles.map(title=>'<button class="frame">'+title+'</button>').join('')}</nav>
      <small id="rankHint" hidden></small><small id="rankStatus"></small><ol id="rankList"></ol>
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
    byId('myFish').textContent=rankValue(me,3)
  },1000)
}
function rankingBounds(i){
  if(i===3){
    const w=Math.min(196,Math.max(83,canvas.width*.17)),h=Math.min(104,Math.max(47,w*.57),canvas.height*.2)
    return {x:Math.round(canvas.width*.815-w/2),y:Math.round(canvas.height*.61-h),w,h}
  }
  const w=Math.min(196,canvas.width*.18,Math.max(108,canvas.height*.235))
  const h=Math.min(Math.max(44,w*.58),canvas.height*.17)
  return {x:Math.round(canvas.width*.635-w/2+(i-1)*(w+7)),y:Math.round(canvas.height*.302-h),w,h}
}
function handleRankingClick(x,y){
  for(let i=0;i<3;i++){
    const r=rankingBounds(i)
    if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h){
      openRankings(i)
      return true
    }
  }
  return false
}
function drawRankings(){
  for(let i=0;i<3;i++)drawRankingBoard(i)
}
function handleFishBoardClick(x,y){
  const r=rankingBounds(3)
  if(x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h)return false
  openRankings(3)
  return true
}
function drawFishBoard(){drawRankingBoard(3)}
function drawRankingBoard(i){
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
