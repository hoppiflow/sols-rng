function initAuraMusic(){
  const tracks={
    gasharpoon:['92E0X59wzeg','Mili - Compass [Limbus Company]'],
    megalodon:['cG_EgFBhG2c','DM DOKURO - Hadopelagic Pressure (Theme of The Abyss)'],
    oppression:['9EJMrJPVAg0','Derpcat - Hypocrisy'],
    oblivion:['5P6x4gH3iD4','aakairo - ANAGNORISIS ROSAE ATRAE'],
    dreammetric:['7VMBr9Xt-1c','Dimitri L Syde, Heyalak Jones, Jim Condelli - Lo Fi Dreams Hip Hop'],
    illusionary:['pkOTpqn3528','Spiral Helix - The Weirdos'],
    monarch:['6IRWs2H11DM','Dutonic - Monarch'],
    hellborn:['m3tzD_vs3RI','King Stephen - Vultures in The Throne Room'],
    pixelation:['rIPOOoQxquE','t+pazolite - CENSORED!!'],
    luminosity:['XKCATwiuvnE','Camellia - Dance on the Mars'],
    breakthrough:['MM87r7GjzW8','Creo - Flow'],
    equinox:['lI4QZihN0YI','aakairo, rocca108 - EQUINOCTIAL POINT'],
    tree_house:['qAVGFCT-yNc','Spade - The Monument']
  }
  const enabled=document.getElementById('auraMusicOn')
  const volume=document.getElementById('auraVolume')
  enabled.checked=localStorage.getItem('auraMusicOn')==='1'
  volume.value=localStorage.getItem('auraVolume')??35
  const panel=document.createElement('aside')
  panel.style.cssText='position:fixed;top:max(48px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:12;background:#040915ed;border:1px solid #accafa;color:white;font-size:12px;max-width:96vw;padding:4px;pointer-events:auto'
  panel.innerHTML='<div style="display:flex;align-items:center;gap:6px"><button type="button" style="color:white;background:#162337;border:1px solid #889db8;padding:5px;font:inherit;cursor:pointer"></button><a target="_blank" rel="noopener" style="color:#addbff;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></a></div><div></div>'
  panel.hidden=true
  document.body.append(panel)
  const toggle=panel.querySelector('button'), link=panel.querySelector('a'), slot=panel.lastChild
  let current,player,api
  function youtube(){
    if(window.YT?.Player)return Promise.resolve()
    if(!api)api=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      const timer=setTimeout(reject,12000)
      window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve()}
      script.onerror=()=>{clearTimeout(timer);reject()}
      script.src='https://www.youtube.com/iframe_api'
      document.head.append(script)
    })
    return api
  }
  function sync(force=false){
    const track=tracks[state.currentAura?.id]
    if(!force && current===track)return
    current=track
    player?.destroy()
    player=null
    slot.replaceChildren()
    panel.hidden=!track
    if(!track)return
    const [id,title]=track
    toggle.textContent=enabled.checked?'Stop music':'Play music'
    link.href='https://www.youtube.com/watch?v='+id
    link.textContent=title
    link.title=title+' (YouTube)'
    if(!enabled.checked)return
    const frame=document.createElement('iframe')
    frame.title=title
    frame.allow='autoplay; encrypted-media; fullscreen'
    frame.referrerPolicy='strict-origin-when-cross-origin'
    frame.style.cssText='display:block;width:min(356px,92vw);height:200px;border:0;margin-top:4px'
    const params=new URLSearchParams({enablejsapi:1,playsinline:1,playlist:id,loop:1,origin:location.origin})
    frame.src='https://www.youtube.com/embed/'+id+'?'+params
    slot.append(frame)
    youtube().then(()=>{
      if(!frame.isConnected)return
      player=new YT.Player(frame,{events:{
        onReady:e=>{
          if(!frame.isConnected)return
          e.target.setVolume(Number(volume.value))
          e.target.playVideo()
        },
        onError:()=>{if(frame.isConnected)link.textContent='Open on YouTube'}
      }})
    }).catch(()=>{api=null;if(frame.isConnected)link.textContent='Open on YouTube'})
  }
  enabled.onchange=()=>{
    localStorage.setItem('auraMusicOn',enabled.checked?'1':'0')
    sync(true)
  }
  toggle.onclick=()=>{enabled.checked=!enabled.checked;enabled.onchange()}
  volume.oninput=()=>{
    localStorage.setItem('auraVolume',volume.value)
    player?.setVolume?.(Number(volume.value))
  }
  sync()
  setInterval(()=>sync(),300)
}
