function initAuraMusic(){
  const tracks={
    gasharpoon:[true,'Mili - Compass [Limbus Company]'],
    megalodon:[true,'DM DOKURO - Hadopelagic Pressure (Theme of The Abyss)'],
    oppression:[true,'Derpcat - Hypocrisy'],
    oblivion:[true,'aakairo - ANAGNORISIS ROSAE ATRAE'],
    crimson_moon:[false,'rocca108 - The End of the world'],
    dreammetric:[false,'Dimitri L Syde, Heyalak Jones, Jim Condelli - Lo Fi Dreams Hip Hop'],
    illusionary:[false,'Spiral Helix - The Weirdos'],
    monarch:[true,'Dutonic - Monarch'],
    hellborn:[true,'King Stephen - Vultures in The Throne Room'],
    pixelation:[true,'t+pazolite - CENSORED!!'],
    luminosity:[true,'Camellia - Dance on the Mars'],
    breakthrough:[true,'Creo - Flow'],
    equinox:[true,'aakairo, rocca108 - EQUINOCTIAL POINT'],
    tree_house:[true,'Spade - The Monument']
  }
  const enabled=document.getElementById('auraMusicOn')
  const volume=document.getElementById('auraVolume')
  volume.value=localStorage.getItem('auraVolume')??35
  const remote=byId('peerMusic'),status=byId('musicStatus'),picker=byId('trackChoice')
  const audio=new Audio()
  audio.loop=true
  audio.volume=volume.value/100
  enabled.checked=localStorage.getItem('auraMusicOn')!=='0'
  remote.checked=localStorage.getItem('peerMusic')==='1'
  let current='',revision=0,localURL='',db
  function database(){
    return db??=new Promise((resolve,reject)=>{
      const req=indexedDB.open('aura-tracks',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('audio')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }
  async function fileFor(id,file){
    const base=await database()
    return new Promise((resolve,reject)=>{
      const tx=base.transaction('audio',file===undefined?'readonly':'readwrite')
      const store=tx.objectStore('audio')
      const req=file===undefined?store.get(id):file?store.put(file,id):store.delete(id)
      tx.oncomplete=()=>resolve(req.result)
      tx.onabort=()=>reject(tx.error)
    })
  }
  for(const id of Object.keys(tracks))picker.add(new Option(auraIndex.get(id).name,id))
  async function describe(){
    const id=picker.value
    const link=byId('trackCredit')
    link.textContent=tracks[id][1]
    const file=await fileFor(id).catch(()=>null)
    if(id===picker.value)byId('trackFileName').textContent=file?.name||(tracks[id][0]?'Built-in track':'Choose a local audio file')
  }
  picker.onchange=describe
  describe()
  async function change(file){
    const id=picker.value
    try{
      await fileFor(id,file)
      describe()
      if(id===current)sync(true)
    }catch{status.textContent='Audio could not be saved on this device.'}
  }
  byId('trackFile').onchange=e=>{
    const file=e.target.files[0]
    if(file)change(file)
    e.target.value=''
  }
  byId('clearTrack').onclick=()=>change(null)
  function select(){
    const own=state.currentAura?.id
    if(enabled.checked&&tracks[own])return own
    if(!remote.checked)return ''
    let nearest='',distance=Infinity
    for(const p of peers.values()){
      if(p.area!==area||!tracks[p.aura?.id])continue
      const d=Math.hypot(p.x*canvas.width-player.x,p.y*canvas.height-player.y)
      if(d<distance){nearest=p.aura.id;distance=d}
    }
    return nearest
  }
  function play(){
    const rev=revision
    audio.play().catch(err=>{
      if(rev===revision&&err.name==='NotAllowedError')status.textContent='Tap to start music'
    })
  }
  async function sync(force=false){
    const id=select()
    if(!force&&current===id)return
    const rev=++revision
    current=id
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    if(localURL)URL.revokeObjectURL(localURL)
    localURL=''
    status.textContent=''
    if(!id)return
    const file=await fileFor(id).catch(()=>null)
    if(rev!==revision)return
    const name=auraIndex.get(id).name
    const unavailable=()=>{if(rev===revision)status.textContent=name+' · Audio unavailable. Choose a file below.'}
    if(!file&&!tracks[id][0])return unavailable()
    audio.onerror=unavailable
    audio.onplaying=()=>{if(rev===revision)status.textContent=name+' · '+tracks[id][1]}
    audio.src=file?(localURL=URL.createObjectURL(file)):'/audio/'+id+'.mp3'
    play()
  }
  for(const el of [enabled,remote])el.onchange=()=>{
    localStorage.setItem(el.id,el.checked?'1':'0')
    sync()
  }
  volume.oninput=()=>{
    localStorage.setItem('auraVolume',volume.value)
    audio.volume=volume.value/100
  }
  const resume=()=>{if(audio.paused&&audio.src&&!audio.error)play()}
  document.addEventListener('pointerdown',resume)
  document.addEventListener('keydown',resume)
  sync()
  setInterval(()=>sync(),350)
}
