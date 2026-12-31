// The field owns a single floating stick. A tap without a drag still selects a stall.
const touchMovement=(()=>{
  const field=document.getElementById('game')
  const stick=document.createElement('div')
  stick.id='moveStick'
  stick.hidden=true
  stick.setAttribute('aria-hidden','true')
  const knob=stick.appendChild(document.createElement('i'))
  field.after(stick)
  const motion={x:0,y:0}
  const deadZone=8,travel=42
  let drag=null,action=null
  const blocked=()=>document.body.classList.contains("atSea")||document.body.classList.contains('cinema')||
    document.querySelector('.panel-modal.open')||document.activeElement===document.getElementById('chatText')

  // Some touch browsers dispatch a compatibility click even after a captured drag.
  const cancelled=new Set()
  let ignored=null
  function ignoreClick(e){
    ignored={id:e.pointerId,x:e.clientX,y:e.clientY,until:performance.now()+600}
  }
  document.addEventListener('click',e=>{
    if(!ignored||!e.detail||performance.now()>ignored.until)return
    const same=e.pointerId>0?e.pointerId===ignored.id:Math.hypot(e.clientX-ignored.x,e.clientY-ignored.y)<24
    if(!same)return
    ignored=null
    e.preventDefault()
    e.stopImmediatePropagation()
  },true)
  function stop(){
    if(drag)cancelled.add(drag.id)
    if(action)cancelled.add(action.id)
    motion.x=motion.y=0
    stick.hidden=true
    drag=null
    action=null
  }
  document.addEventListener('pointerdown',e=>{
    cancelled.delete(e.pointerId)
    if(e.pointerType==='mouse'||ignored?.id===e.pointerId)ignored=null
    if(e.pointerType!=='touch'&&e.pointerType!=='pen')return
    if(blocked())return
    if(e.target===field&&e.pointerType==='touch'&&window.orbitTouch?.(e.clientX))return
    if(e.target===field&&!drag){
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
      field.setPointerCapture(e.pointerId)
      stick.style.left=e.clientX+'px'
      stick.style.top=e.clientY+'px'
      knob.style.transform=''
      stick.hidden=false
    }else if(drag&&!e.isPrimary&&!action){
      // A secondary contact may not generate a native click. Dispatch once on release.
      const button=e.target.closest('#ability,#rollBtn,#autoBtn')
      if(!button||button.disabled)return
      action={id:e.pointerId,button}
      button.setPointerCapture(e.pointerId)
    }
  },true)
  field.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    const distance=Math.hypot(dx,dy)
    const speed=Math.min(1,Math.max(0,distance-deadZone)/(travel-deadZone))
    if(speed>0)drag.moved=true
    motion.x=speed*dx/(distance||1)
    motion.y=speed*dy/(distance||1)
    const scale=Math.min(1,travel/(distance||1))
    knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
  })
  function release(e){
    if(cancelled.delete(e.pointerId)){
      if(e.type==='pointerup')ignoreClick(e)
      return
    }
    if(e.pointerId===drag?.id){
      if(e.type==='pointerup'&&(drag.moved||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>deadZone))ignoreClick(e)
      drag=null
      stick.hidden=true
      motion.x=motion.y=0
    }
    if(e.pointerId===action?.id){
      const {button}=action
      action=null
      if(e.type!=='pointerup')return
      ignoreClick(e)
      if(!blocked()&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))button.click()
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release,true)
  for(const name of ['blur','resize','pagehide'])window.addEventListener(name,stop)
  document.addEventListener('visibilitychange',stop)
  document.getElementById('chatText').addEventListener('focus',stop)
  const observer=new MutationObserver(()=>{
    if((drag||action)&&blocked())stop()
  })
  for(const el of [document.body,...document.querySelectorAll('.panel-modal')]){
    observer.observe(el,{attributeFilter:['class']})
  }
  return ()=>motion
})()

// Layout belongs to the device, independent of the player's cloud save.
const mobileLayout=(()=>{
  const mobile=matchMedia('(any-pointer:coarse),(max-width:700px),(max-height:550px)')
  const key=()=> 'orbit.controls.v1.'+(innerWidth>innerHeight?'wide':'tall')
  const read=()=>{try{return JSON.parse(localStorage.getItem(key()))||{}}catch{return {}}}
  const controls=()=>[...document.querySelectorAll('#rail button,#netBtn,#chatBtn,#worldBtn,#autoBtn,#rollBtn,#hotbar,#seaControls button:not(#seaHelp)')]
  const id=b=>b.id||b.dataset.dir||b.getAttribute('aria-label')
  const clamp=(n,max)=>Math.max(0,Math.min(n,max))
  let editor,positions,drag
  function move(b,x,y){
    b.style.translate=''
    const r=b.getBoundingClientRect()
    if(!r.width)return
    b.style.translate=(clamp(x*(innerWidth-r.width),innerWidth-r.width)-r.x)+'px '+(clamp(y*(innerHeight-r.height),innerHeight-r.height)-r.y)+'px'
  }
  function apply(data=read()){
    for(const b of controls()){
      const p=data[id(b)]
      if(mobile.matches&&Array.isArray(p))move(b,...p)
      else b.style.translate=''
    }
  }
  function finish(){
    editor?.remove();editor=drag=null
    document.body.classList.remove('movingButtons')
    apply()
  }
  function edit(){
    closeModals()
    positions=read()
    editor=document.createElement('div')
    editor.id='moveEditor'
    editor.innerHTML='<div class="frame">Drag buttons <button>Reset</button><button>Cancel</button><button>Save</button></div>'
    document.body.append(editor)
    document.body.classList.add('movingButtons')
    const [reset,cancel,save]=editor.querySelectorAll('button')
    reset.onclick=()=>{positions={};apply(positions)}
    cancel.onclick=finish
    save.onclick=()=>{localStorage.setItem(key(),JSON.stringify(positions));finish()}
    const tools=editor.firstElementChild
    tools.onpointerdown=e=>{
      if(e.target!==tools)return
      const r=tools.getBoundingClientRect()
      tools.style.top=(r.top<innerHeight/2?'85%':'15%')
    }
    editor.onpointerdown=e=>{
      if(e.target!==editor||drag)return
      const x=e.clientX,y=e.clientY
      for(const b of controls().reverse()){
        const r=b.getBoundingClientRect()
        if(!r.width||x<r.left||x>r.right||y<r.top||y>r.bottom)continue
        drag={b,r,x,y,p:e.pointerId}
        editor.setPointerCapture(e.pointerId)
        break
      }
    }
    editor.onpointermove=e=>{
      if(!drag||drag.p!==e.pointerId)return
      const {b,r,x,y}=drag
      const p=[clamp((r.x+e.clientX-x)/Math.max(1,innerWidth-r.width),1),clamp((r.y+e.clientY-y)/Math.max(1,innerHeight-r.height),1)]
      positions[id(b)]=p
      move(b,...p)
    }
    editor.onlostpointercapture=()=>drag=null
  }
  window.addEventListener('load',()=>{
    const row=document.createElement('div')
    row.className='frame wide'
    row.innerHTML='Mobile controls <button class="frame">Edit layout</button>'
    document.getElementById('options').append(row)
    row.querySelector('button').onclick=edit
    const refresh=()=>{row.hidden=!mobile.matches;finish()}
    refresh()
    window.addEventListener('resize',()=>requestAnimationFrame(refresh))
    new MutationObserver(()=>{if(!editor)apply()}).observe(document.body,{attributes:true,attributeFilter:['class']})
    const observer=new ResizeObserver(()=>{if(!editor)apply()})
    for(const node of document.querySelectorAll('#seaPad,#seaRail,#hotbar,#system'))observer.observe(node)
  })
  return {edit,mobile}
})()
