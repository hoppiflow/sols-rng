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
  if(!cloudState){
    mode.onchange()
    if(sessionStorage.getItem('orbit.sessionEnded')){
      sessionStorage.removeItem('orbit.sessionEnded')
      mode.value='login';mode.onchange()
      message('Session ended. Your account was opened elsewhere or expired. Local backup kept.')
      panel.showModal()
    }
    return
  }
  watch=new EventSource('/account')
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
