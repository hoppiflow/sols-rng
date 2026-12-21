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
