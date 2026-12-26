// Guests keep their original keys. Account changes switch one pointer only after all writes succeed.
const cloudState=(()=>{try{return JSON.parse(localStorage.getItem('orbit.cloud'))}catch{return null}})()
const gameStorage={
  key:k=>(cloudState?.prefix||'')+k,
  getItem(k){return localStorage.getItem(this.key(k))},
  setItem(k,v){localStorage.setItem(this.key(k),v)}
}
let saveBeforeUpdate=async()=>{}
function initAccounts(){
  if(location.protocol==='file:')return
  const button=document.createElement('button')
  button.textContent=cloudState?'☁':'♙'
  button.title='Account'
  button.setAttribute('aria-label','Account')
  byId('system').append(button)
  const panel=document.createElement('dialog')
  panel.addEventListener('keydown',e=>e.stopPropagation())
  panel.id='accountPanel'
  panel.innerHTML=`
    <style>
    #accountPanel{margin:auto;width:min(410px,94vw);padding:20px;color:white;background:#060f1b;border:1px solid #86ceff;font:15px Goldman;user-select:text}
    #accountPanel::backdrop{background:#010719bf}
    #accountPanel :is(input,button,select){padding:10px;border:1px solid #64819d;margin:5px 0;width:100%;background:#102335}
    #accountPanel p{color:#9eeaff;line-height:1.45;margin:12px 0;overflow-wrap:anywhere}
    #accountPanel button:hover{background:#1d4660}
    #accountPanel code{display:block;color:#ffdd85;font:16px monospace;overflow-wrap:anywhere;user-select:all}
    </style>
    <h2>Account</h2><p id="accountStatus" role="status"></p>
    <form id="cloudForm">
      <select aria-label="Action"><option value="register">Create account · Keep this progress</option><option value="login">Sign in</option><option value="recover">Reset password</option></select>
      <input id="cloudName" placeholder="Nickname · 3–16 characters" autocomplete="username" maxlength="16" minlength="3" required>
      <input id="cloudCode" placeholder="Recovery code" autocomplete="off" hidden>
      <input id="cloudPass" type="password" placeholder="Password · 10+ characters" minlength="10" maxlength="128" autocomplete="new-password" required>
      <input id="cloudConfirm" type="password" placeholder="Repeat password" autocomplete="new-password" required>
      <button>Continue</button>
    </form>
    <code></code>
    <button id="cloudSave">Save now</button><button id="cloudLogout">Save &amp; sign out</button>
    <button id="cloudClose">Close</button>`
  document.body.append(panel)
  const form=byId('cloudForm'),mode=form.querySelector('select'),status=byId('accountStatus')
  const close=byId('cloudClose'),logout=byId('cloudLogout'),save=byId('cloudSave')
  const fields={game:'orbit.v1',profile:'orbit.profile.v1',settings:'orbit.settings',chimes:'orbit.chimes',identity:'orbit.profile.token'}
  let pending=false,locked=false,failed=false,flight,refreshing=false
  function snapshot(){
    const result={}
    for(const [field,key] of Object.entries(fields)){
      const raw=gameStorage.getItem(key)
      result[field]=['identity','chimes'].includes(field)?raw:JSON.parse(raw)
    }
    if(!result.game?.inventoryData||!result.identity)throw Error('Local save unavailable. Keep this browser open.')
    return result
  }
  async function request(action,extra={}){
    const body=JSON.stringify({action,...extra})
    const r=await fetch('/account',{method:'POST',headers:{'Content-Type':'application/json','X-Orbit':'1'},body,
      keepalive:body.length<15000,signal:AbortSignal.timeout(18000)})
    if(!r.ok){
      const err=Error(({400:'Check nickname (letters, digits, _ or -), password and save.',401:'Invalid credentials or expired session.',409:action==='register'?'Nickname already taken.':'Save conflict. Local copy kept.',429:'Too many attempts. Try later.',413:'Save too large. Local copy kept.'})[r.status]||'Cloud unavailable. Your local save is safe.')
      err.status=r.status;throw err
    }
    return r.json()
  }
  function activate(data){
    const prefix='orbit.user.'+data.name+'.'+data.version+'.'
    const s=data.snapshot
    if(!s?.game?.inventoryData||!s.identity)throw Error('Invalid save. Local progress kept.')
    s.profile={...s.profile,name:data.name}
    for(const [field,key] of Object.entries(fields)){
      if(s[field]!=null)localStorage.setItem(prefix+key,['identity','chimes'].includes(field)?s[field]:JSON.stringify(s[field]))
    }
    localStorage.setItem('orbit.cloud',JSON.stringify({prefix,name:data.name,version:data.version}))
  }
  function message(value){status.textContent=value}
  let watch
  function endSession(){
    watch?.close()
    failed=true
    state.autoRoll=false
    const current=JSON.parse(localStorage.getItem('orbit.cloud'))
    if(current?.prefix===cloudState.prefix){
      localStorage.removeItem('orbit.cloud')
      sessionStorage.setItem('orbit.sessionEnded','1')
    }
    location.reload()
  }
  function error(e){
    message(e.message)
    if(!cloudState)return
    button.textContent='⚠'
    if(e.status===409){
      failed=true
      save.textContent='Load cloud save · Keep local backup'
      save.onclick=async()=>{
        try{activate(await request('resume'));location.reload()}catch(err){message(err.message)}
      }
      message('Another save was detected. Load the cloud copy to continue.')
      if(!panel.open)panel.showModal()
      return
    }
    if(e.status===401)endSession()
  }
  async function sync(){
    if(!cloudState||failed)return
    if(flight)return flight
    const version=cloudState.version
    const payload=snapshot()
    const marker=cloudState.prefix+'pendingSync'
    const prior=localStorage.getItem(marker)
    payload.writeId=crypto.randomUUID()
    localStorage.setItem(marker,payload.writeId)
    flight=request('save',{version,snapshot:payload}).catch(async e=>{
      if(e.status!==409)throw e
      const remote=await request('resume')
      if(remote.name!==cloudState.name||remote.snapshot.identity!==payload.identity)throw e
      const previous=remote.snapshot.writeId
      const ownWrite=previous&&previous===prior
      const canonical=game=>JSON.stringify(game,function(key,value){
        if(this===game.inventory&&value===0)return undefined
        if(key==='left'&&typeof this.id==='number'&&typeof value==='number')return undefined
        if(!value||typeof value!=='object'||Array.isArray(value))return value
        return Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]]))
      })
      const sameProgress=canonical(remote.snapshot.game)===canonical(payload.game)&&
        (payload.game.inventoryData.effects||[]).every((item,i)=>item.left<=remote.snapshot.game.inventoryData.effects[i].left)
      if(!ownWrite&&!sameProgress)throw e
      if(remote.snapshot.game.rolls>payload.game.rolls)throw e
      return request('save',{version:remote.version,snapshot:payload})
    }).then(data=>{
      if(JSON.parse(localStorage.getItem('orbit.cloud'))?.prefix!==cloudState.prefix)throw Error('Account changed.')
      if(data.canInspect){byId('inspectBtn').hidden=false;byId('mailInbox').hidden=false}
      cloudState.version=data.version
      localStorage.setItem('orbit.cloud',JSON.stringify(cloudState))
      if(localStorage.getItem(marker)===payload.writeId)localStorage.removeItem(marker)
      button.textContent='☁'
      message(cloudState.name+' · Saved '+new Date().toLocaleTimeString())
    }).finally(()=>{flight=null})
    return flight
  }
  button.onclick=()=>{if(!panel.open)panel.showModal()}
  panel.oncancel=e=>{if(locked||pending)e.preventDefault()}
  close.onclick=()=>{if(locked)location.reload();else if(!pending){panel.close();form.reset();mode.onchange()}}
  save.hidden=logout.hidden=!cloudState
  form.hidden=!!cloudState
  mode.onchange=()=>{
    const login=mode.value==='login',recover=mode.value==='recover'
    byId('cloudCode').hidden=!recover;byId('cloudCode').required=recover
    byId('cloudConfirm').hidden=login;byId('cloudConfirm').required=!login
    byId('cloudPass').autocomplete=login?'current-password':'new-password'
    message(mode.value==='register'?'Link this guest save · '+format(state.rolls)+' rolls. Your guest copy stays on this device.':'Load your cloud progress. Guest progress stays separate.')
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(pending)return
    pending=true
    const action=mode.value,password=byId('cloudPass').value,name=byId('cloudName').value.trim()
    try{
      if(action!=='login'&&password!==byId('cloudConfirm').value)throw Error('Passwords do not match.')
      if(action==='register'&&(!lastProfile||lastProfile!==gameStorage.getItem('orbit.v1')))throw Error('Reload to verify your local progress.')
      if(state.autoRoll)autoBtn.click()
      if(state.pendingRoll)throw Error('Finish the current roll and try again.')
      message('Connecting…')
      const data=await request(action,{name,password,code:byId('cloudCode').value,snapshot:action==='register'?snapshot():undefined})
      if(data.recovery){
        panel.querySelector('code').textContent=data.recovery
        form.hidden=true;locked=true;close.textContent='I saved my code · Continue'
      }
      activate(data)
      if(!data.recovery)return location.reload()
      message('Save this recovery code privately. It is shown only once and replaces any previous code.')
    }catch(e){error(e)}
    finally{pending=false}
  }
  window.addEventListener('storage',e=>{
    if(e.key==='orbit.cloud'&&JSON.parse(e.newValue)?.prefix!==cloudState?.prefix)location.reload()
  })
  initMailbox(request,panel)
  if(!cloudState){
    window.viewPlayerInventory=()=>panel.showModal()
    mode.onchange()
    if(sessionStorage.getItem('orbit.sessionEnded')){
      sessionStorage.removeItem('orbit.sessionEnded')
      mode.value='login';mode.onchange()
      message('Session ended. Your account was opened elsewhere or expired. Local backup kept.')
      panel.showModal()
    }
    return
  }
  initInventoryViewer(panel,request)
  watch=new EventSource('/account')
  watch.addEventListener('wardrobe',e=>{
    ownerOutfitPass=e.data
    if(byId('closet').classList.contains('open'))renderWardrobe()
  })
  watch.addEventListener('revoked',endSession)
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  byId('nickname').value=cloudState.name
  byId('nickname').readOnly=true
  message(cloudState.name+' · Syncing…')
  save.onclick=()=>sync().catch(error)
  logout.onclick=async()=>{
    if(pending)return
    pending=true
    try{
      if(state.autoRoll)autoBtn.click()
      if(state.pendingRoll)throw Error('Finish the current roll and try again.')
      if(!failed){
        if(flight)await flight
        await sync()
        await request('logout',{version:cloudState.version})
      }
      localStorage.removeItem('orbit.cloud')
      if(!failed)for(const key of Object.values(fields))localStorage.removeItem(cloudState.prefix+key)
      location.reload()
    }catch(e){error(e);pending=false}
  }
  const autosave=()=>{if(!pending&&!refreshing)sync().catch(error)}
  saveBeforeUpdate=async()=>{
    if(failed||pending)throw Error('Check your account before refreshing.')
    refreshing=true
    try{
      if(flight)await flight
      await sync()
    }catch(e){refreshing=false;throw e}
  }
  setInterval(autosave,15000)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autosave()})
  window.addEventListener('pagehide',autosave)
  autosave()
}

// Read-only view. Keep the selected player's data out of the local save.
function initInventoryViewer(panel,request){
  if(byId('inspectBtn'))return
  const open=document.createElement('button')
  open.hidden=true
  open.id='inspectBtn'
  open.textContent='Player inventories'
  panel.insertBefore(open,byId('cloudSave'))
  const view=document.createElement('dialog')
  view.id='inventoryViewer'
  view.innerHTML=`
    <style>
    #inventoryViewer{margin:auto;background:#06111df7;color:white;border:1px solid #8ce2ff;width:min(680px,95vw);max-height:90dvh;padding:14px;font:14px Goldman}
    #inventoryViewer::backdrop{background:#010710bc}
    #inventoryViewer form,#inventoryViewer header{display:flex;align-items:center;justify-content:space-between;gap:8px}
    #inventoryViewer :is(button,input){background:#10263b;border:1px solid #579bbc;padding:10px;min-width:0}
    #inventoryViewer input{flex:1;font-size:16px}
    #inventoryViewer p{color:#a7d4ee;font-size:12px;line-height:1.55;margin:9px 0}
    #inventoryViewer article{overflow:auto;max-height:54dvh;overscroll-behavior:contain}
    #inventoryViewer h3{margin:14px 0 5px;color:#8ce2ff}
    #inventoryViewer section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:4px}
    #inventoryViewer section div{display:flex;justify-content:space-between;gap:6px;padding:8px;background:#102234}
    #inventoryViewer b{color:#ffdc84}
    </style>
    <header><strong>Player inventories</strong><button aria-label="Close">✕</button></header>
    <p>Read only · Latest cloud save · Checks every 15 seconds</p>
    <form><input list="viewerNames" required maxlength="16" placeholder="Account nickname" aria-label="Account nickname" autocomplete="off"><datalist id="viewerNames"></datalist><button>View</button></form>
    <p role="status">Enter an account name. Guest inventories are stored locally.</p>
    <article></article>`
  document.body.append(view)
  const input=view.querySelector('input'),body=view.querySelector('article'),status=view.querySelector('[role=status]')
  let timer,selected='',sequence=0,loading=false
  function render(d){
    const scroll=body.scrollTop
    body.replaceChildren()
    const section=(title,rows)=>{
      const items=rows.filter(([label,n])=>label&&n>0)
      if(!items.length)return
      const heading=document.createElement('h3'),grid=document.createElement('section')
      heading.textContent=title
      for(const [label,n,color] of items){
        const line=document.createElement('div'),value=document.createElement('b')
        line.textContent=label
        if(color)line.style.color=color
        value.textContent=format(n);line.append(value);grid.append(line)
      }
      body.append(heading,grid)
    }
    section('Balances',[['Gold',d.gold],['Void Coins',d.voids],['Fish Points',d.fp],['Points',d.points]])
    const auras=d.auras.map(([id,n])=>[auraIndex.get(id),n]).filter(([a])=>a)
    auras.sort(([a],[b])=>Number(!!challengeTier(b.id))-Number(!!challengeTier(a.id))||b.chance-a.chance)
    section('Auras · '+auras.length,auras.map(([a,n])=>[a.name,n,a.color]))
    section('Potions & runes',d.items.map(([i,n])=>[bottles[i]?.name,n,bottles[i]?.color]))
    section('Gear & materials',[['Gear Basing',d.base],...d.gear.map(([id,n])=>[recipes[id]?.name,n,recipes[id]?.color])])
    section('Fishing',[[rodShop[d.beachRod]?.[0],1],['Ocean rod · Level '+d.rod,d.rod?1:0],['Boat · Level '+d.boat,d.boat?1:0],['Kraken',d.kraken],...d.fish.map(([i,n])=>[(i%2?'Luminous ':'')+(fishTable[i>>1]?.[0]||'Fish'),n])])
    section('Wardrobe',d.clothes.map(k=>[collections[+k.slice(1)]?.[0]+' · '+wearSlots[+k[0]],1]))
    body.scrollTop=scroll
  }
  async function check(){
    if(!view.open||!selected||loading||document.hidden)return
    const seq=++sequence
    loading=true
    try{
      const data=await request('inspect',{name:selected})
      if(seq!==sequence)return
      render(data)
      status.textContent=data.name+' · '+format(data.rolls)+' rolls · Checked '+new Date().toLocaleTimeString()
    }catch(e){
      if(seq!==sequence)return
      body.replaceChildren()
      status.textContent=e.status===404?'No cloud account found. Check the nickname.':e.status===400?'Enter a valid nickname.':e.status===403||e.status===401?'This account cannot view other inventories.':'Cloud unavailable. Retrying…'
      if(e.status<500)selected=''
    }finally{if(seq===sequence)loading=false}
  }
  view.querySelector('form').onsubmit=e=>{
    e.preventDefault();sequence++;loading=false;selected=input.value.trim()
    body.replaceChildren();status.textContent='Loading…';check()
  }
  view.onkeydown=e=>e.stopPropagation()
  view.querySelector('header button').onclick=()=>view.close()
  view.onclose=()=>{
    clearInterval(timer);sequence++;loading=false;selected='';input.value=''
    body.replaceChildren();status.textContent='Enter an account name.'
  }
  window.viewPlayerInventory=name=>{
    if(!view.open)view.showModal()
    clearInterval(timer)
    timer=setInterval(check,15000)
    input.value=name
    if(name)view.querySelector('form').requestSubmit()
  }
  open.onclick=async()=>{
    view.showModal()
    timer=setInterval(check,15000)
    try{
      const data=await fetchLeaders()
      const names=[...new Set(data.rolls.map(p=>p.name))].sort()
      byId('viewerNames').replaceChildren(...names.map(name=>new Option(name,name)))
    }catch{} // Exact nickname lookup works without the leaderboard.
  }
}

function initMailbox(request,account){
  const button=document.createElement('button')
  button.title='Player Forum'
  button.setAttribute('aria-label',button.title)
  button.id='mailButton'
  button.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 3h16v11H9l-5 4v-4H2zM20 8h2v11h-3v3l-5-3h-4M5 7h10M5 10h6"/></svg>'
  byId('updateBtn').after(button)
  const box=document.createElement('dialog')
  box.id='mailBox'
  box.innerHTML=`<style>
  #mailBox{margin:auto;padding:14px;width:min(650px,95vw);max-height:90dvh;color:white;background:linear-gradient(145deg,#102338,#050b15 70%);border:1px solid #86ceff;font:14px Goldman;overflow:auto;overscroll-behavior:contain}
  #mailBox::backdrop{background:#010719bf}
  #mailBox :is(textarea,button,select){border:1px solid #506e8a;background:#102338;color:white;padding:8px;font:inherit;cursor:pointer}
  #mailBox button:is(:hover,[aria-pressed=true]),#mailBox .primary{background:#194461;border-color:#76deff;color:#aff5ff}
  #mailBox textarea{display:block;width:100%;height:130px;resize:vertical;user-select:text;font:16px/1.45 Arial;cursor:text;margin:10px 0}
  #mailBox :is(header,nav,footer){display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  #mailBox header{justify-content:space-between;font-size:18px}
  #mailBox article{background:#07121f;border:1px solid #28465e;border-left:3px solid #67d8ff;padding:12px;margin:9px 0;overflow-wrap:anywhere}
  #mailBox article[data-kind=complaint]{border-left-color:#ff996d}
  #mailBox article[data-kind=reply]{margin-left:14px;border-left-color:#607997}
  #mailBox p{white-space:pre-wrap;user-select:text;font:16px/1.45 Arial;color:#edf6ff;margin:8px 0}
  #mailBox small{color:#aac9df;line-height:1.55}
  #mailBox article b{color:#8ce4ff}
  #mailBox footer{margin:8px 0 0}
  #mailBox [role=status]{color:#ffdc95}
  #mailBox [hidden]{display:none}
  #mailBox .preview{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  #mailBox .discussion{padding-top:12px;border-top:1px solid #42648a;justify-content:space-between}
  </style>
  <header><b>Player Forum</b><button aria-label="Close">✕</button></header>
  <nav><button data-tab="suggestion">Ideas</button><button data-tab="complaint">Complaints</button><button data-tab="mine">My Posts</button><button id="mailInbox" data-tab="inbox" hidden>Archive</button><button class="primary">+ New Post</button></nav>
  <div role="status"></div><section></section><button hidden id="mailMore">Load more</button>`
  document.body.append(box)
  const list=box.querySelector('section'),status=box.querySelector('[role=status]'),more=byId('mailMore')
  let tab='suggestion',thread=null,version=0
  const nav=box.querySelector('nav'),heading=box.querySelector('header b')
  const route=()=>location.hash.match(/^#forum\/(suggestion|complaint|mine|inbox)(?:\/([1-9]\d{0,14}))?$/)
  function navigate(id=null){
    const hash='#forum/'+tab+(id?'/'+id:'')
    if(location.hash!==hash)history.pushState(null,'',hash)
    if(!box.open)box.showModal()
    load(id)
  }
  function restore(){
    const match=route()
    if(!match){if(box.open)box.close();return}
    if(!cloudState)return
    tab=match[1]
    navigate(Number(match[2])||null)
  }
  function add(parent,tag,label,click){
    const el=document.createElement(tag)
    el.textContent=label
    if(click)el.onclick=click
    parent.append(el)
    return el
  }
  function reset(){
    version++
    list.replaceChildren()
    more.hidden=true
    status.textContent=''
    box.scrollTop=0
    for(const b of box.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===tab)
  }
  function card(item,detail=false){
    const article=add(list,'article','')
    article.dataset.kind=item.kind||'reply'
    add(article,'b',item.sender+'  ')
    add(article,'small',[item.kind,item.is_public===false?'Private archive':'',new Date(item.created_at).toLocaleString(),item.edited_at?'edited':''].filter(Boolean).join(' · '))
    const message=add(article,'p',item.message)
    if(!detail)message.className='preview'
    const actions=add(article,'footer','')
    if(!detail)add(actions,'button',item.is_public?'Open discussion · '+item.replies+' comments':'View',()=>navigate(item.id)).className='primary'
    if(item.mine)add(actions,'button','Edit',()=>compose(item.kind?'edit':'editReply',item))
  }
  function fail(e){
    status.textContent=e.status===429?'Please wait a few seconds and try again.':e.status===401?'Sign in again to continue.':'Forum unavailable. Please try again.'
  }
  async function load(id=null,cursor=null){
    if(!cursor){
      reset()
      thread=id
      nav.hidden=!!id
      heading.textContent=id?'Discussion #'+id:'Player Forum'
      if(id)add(list,'button','‹ Back to forum',()=>navigate())
    }
    const current=++version
    more.disabled=true
    status.textContent='Loading…'
    try{
      const data=await request('forum',{op:id?'thread':'list',kind:tab,id,cursor})
      if(current!==version)return
      status.textContent=''
      if(id&&!cursor){
        card(data.topic,true)
        if(data.topic.is_public){
          const bar=add(list,'header','')
          bar.className='discussion'
          add(bar,'b','Comments')
          add(bar,'button','+ Comment',()=>compose('reply',data.topic)).className='primary'
        }
      }
      for(const row of data.items)card(row,!!id)
      if(!data.items.length&&!cursor&&(!id||data.topic.is_public))add(list,'p',id?'No comments yet.':'No posts yet.')
      more.hidden=data.items.length<20
      more.onclick=()=>load(id,data.items.at(-1).id)
    }catch(e){if(current===version)fail(e)}
    finally{if(current===version)more.disabled=false}
  }
  function compose(op,item={}){
    reset()
    const current=version,editing=op.startsWith('edit'),comment=op==='reply'||op==='editReply'
    const form=add(list,'form','')
    let kind,publish
    if(!comment){
      kind=add(form,'select','')
      kind.setAttribute('aria-label','Category')
      kind.append(new Option('Idea','suggestion'),new Option('Complaint','complaint'))
      kind.value=item.kind||(tab==='complaint'?tab:'suggestion')
    }else add(form,'b',editing?'Edit comment':'Reply to '+item.sender)
    const area=add(form,'textarea','')
    area.placeholder=comment?'Write a comment…':'Describe your idea or issue…'
    area.maxLength=1000
    area.required=true
    area.value=editing?item.message:''
    if(item.is_public===false){
      const label=add(form,'label','Publish this private message to all players')
      publish=document.createElement('input')
      publish.type='checkbox'
      label.prepend(publish)
      add(form,'br','')
    }
    add(form,'small','Public posts and comments show your nickname. Never share passwords, recovery codes or personal details.')
    const actions=add(form,'footer','')
    const submit=add(actions,'button',editing?'Save changes':comment?'Comment':'Publish')
    submit.className='primary'
    add(actions,'button','Cancel',()=>load(thread)).type='button'
    area.focus()
    form.onsubmit=async e=>{
      e.preventDefault()
      if(!area.value.trim()||submit.disabled)return
      if(publish?.checked&&!confirm('Make this message visible to all players?'))return
      submit.disabled=true
      try{
        const data=await request('forum',{op,id:item.id,kind:kind?.value,message:area.value.trim(),publish:!!publish?.checked})
        if(current!==version)return
        if(!comment&&tab!=='mine')tab=kind.value
        navigate(data.id)
      }catch(e){if(current===version){submit.disabled=false;fail(e)}}
    }
  }
  box.onkeydown=e=>e.stopPropagation()
  box.querySelector('header button').onclick=()=>box.close()
  for(const b of box.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;navigate()}
  box.querySelector('nav .primary').onclick=()=>compose('post')
  box.onclose=()=>{
    if(box.open)return
    reset()
    if(route())history.replaceState(null,'',location.pathname+location.search)
  }
  button.onclick=()=>{
    if(!cloudState){account.showModal();return}
    navigate()
  }
  window.addEventListener('hashchange',restore)
  restore()
}
