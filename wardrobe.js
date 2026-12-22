const wardrobe={owned:[],worn:[0,0,0,0]}
let ownerOutfitPass=''
function hasClothing(slot,id){
  if(id===20)return !!ownerOutfitPass
  return id===21||wardrobe.owned.includes(''+slot+id)
}
const wearSlots=['Helmet','Jacket','Pants','Shoes']
const collections=[
  null,
  ['Neon Ronin','#271838','#ff527d','#9e2858'],
  ['Star Pilot','#edf3ff','#61f8ff','#476890'],
  ['Dungeon Knight','#606384','#ffda7e','#222442'],
  ['Kaiju Unit 07','#7843bb','#b4ff50','#332052'],
  ['Pixel Racer','#d64228','#ffe37f','#6c2330'],
  ['Moon Ninja','#263852','#a1bfff','#11192d'],
  ['Warp Marine','#36584a','#ffc35b','#192e2a'],
  ['Arcade Phantom','#101727','#20f5df','#176475'],
  ['Whiteout','#ffffff','#fff1ad','#67717b'],
  ['Sky Seraph','#f8fbff','#ffe768','#2761d3'],
  ['Web Slinger','#c62133','#fffafa','#14447d'],
  ['Palm Island','#143669','#26d4cf','#007768'],
  ['Lone Wolf','#9698a0','#dddde4','#494450'],
  ['Acorn Scout','#a9481c','#ffab49','#552218'],
  ['Ink Pup','#edf5ff','#ff939c','#10121b'],
  ['Midnight Maid','#191823','#ffffff','#888aa3'],
  ['Chain Denim','#232329','#d6d5dc','#101014'],
  ['Varsity F','#19191c','#f6f6f4','#08080b'],
  ['Captain’s Tricorn','#361a16','#e8bf68','#140d10'],
  ['Blind Signal','#10182a','#b5d7ff','#040711'],
  ['Retro Angler','#183757','#ffcc57','#101727']
]
const fitsSlot=(s,id)=>Number.isInteger(id)&&id>0&&id<collections.length&&
  (![9,10,12,19].includes(id)||s===0)&&(![13,17].includes(id)||s===2)&&(id!==18||s===1)
function claimSeraph(){
  const key='010'
  if(wardrobe.owned.includes(key))return notifyPlayer('Wardrobe','Sky Seraph already owned.')
  wardrobe.owned.push(key)
  if(!saveGame()){
    wardrobe.owned.pop()
    return notifyPlayer('Wardrobe','Could not save. Please retry.')
  }
  notifyPlayer('Code Redeemed','Sky Seraph unlocked · Wardrobe / Helmet')
  if(byId('closet').classList.contains('open'))renderWardrobe()
}
function restoreWardrobe(data){
  if(!Array.isArray(data?.owned))return
  wardrobe.owned=[...new Set(data.owned.filter(key=>typeof key==='string'&&/^[0-3][1-9]\d?$/.test(key)&&fitsSlot(+key[0],+key.slice(1))))]
  wardrobe.worn=wearSlots.map((_,s)=>{
    const id=data.worn?.[s]
    return fitsSlot(s,id)&&(hasClothing(s,id)||(id===20&&cloudState?.name?.toLowerCase()==='hoppi'))?id:0
  })
}
// Cache the noisy fabric once, including its little eyes.
let signalFabric
function signalCloth(){
  if(signalFabric)return signalFabric
  const tile=document.createElement('canvas')
  tile.width=tile.height=160
  const g=tile.getContext('2d')
  let n=713
  function rand(){n=n*16807%2147483647;return n/2147483647}
  g.fillStyle='#060b16';g.fillRect(0,0,160,160)
  for(let i=0;i<3000;i++){
    g.fillStyle=rand()<.5?'#adc9ee6e':'#5471a557'
    g.fillRect(rand()*160,rand()*160,rand()*5,rand()*6)
  }
  g.strokeStyle='#030713dc'
  for(let i=0;i<105;i++){
    g.lineWidth=1+rand()*5;g.beginPath();g.moveTo(65,105)
    g.quadraticCurveTo(rand()*160,rand()*160,rand()*260-50,rand()*260-50);g.stroke()
  }
  for(const [x,y,r] of [[22,42,18],[105,108,27],[45,141,12],[139,23,15]]){
    g.save();g.translate(x,y);g.rotate(rand()-.5)
    for(const [color,w,h] of [['#02040b',1.45,1],['#819dbe',1,.56],['#071021',.63,.65],['#000209',.46,.5]]){
      g.fillStyle=color;g.beginPath();g.ellipse(0,0,r*w,r*h,0,0,Math.PI*2);g.fill()
    }
    g.fillStyle='#cadfff';g.fillRect(-r*.34,-r*.32,3,3);g.restore()
  }
  return signalFabric=tile
}
function drawNewSet(c,id,slot,box,poly,both){
  const dark='#090e17',cream='#ffce9d',white='#eaf4ff'
  function oval(fill,x,y,w,h){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  if(id===20){
    if(slot===0){
      const t=time*.78
      for(let i=0;i<6;i++){
        const a=t+i*Math.PI/3
        c.save();c.translate(Math.cos(a)*39,Math.sin(a)*31+4);c.rotate(Math.sin(a)*.55)
        const gl=c.createRadialGradient(-3,-2,0,-2,-1,7)
        gl.addColorStop(0,'#e1eeff');gl.addColorStop(.42,'#677f9d');gl.addColorStop(1,'#192637')
        oval(gl,0,0,8.5,4);oval('#101924',1,.5,3.8,3.6);c.restore()
      }
      both(()=>poly('#060e1c',13,-9,21,-4,25,11,20,7,18,19,15,4))
      box('#1b2b40',-16,-16,32,31);box('#080c14',-15,-15,30,29);box('#02050d',-13,-13,26,25)
      c.shadowColor='#9dbcff';c.shadowBlur=6
      both(()=>poly('#cce3ff',10,0,3,-5,5,0,3,5))
      c.shadowBlur=0
      for(let j=-12;j<=12;j+=1.2)box('#9fc7ff19',j,-12,.34,23)
      box('#6d93bb',10,12,2,.75)
    }else{
      const [w,h]=slot===1?[31,35]:slot===3?[15,11]:slot===4?[12.5,33]:[14,32]
      c.drawImage(signalCloth(),-w/2,slot===3?-1:0,w,h)
      if(slot===1){
        for(const [x,y,r] of [[-5,10,1.08],[4,12,-.79],[-1,8,.28]]){
          c.save();c.translate(x,y);c.rotate(r)
          box('#ceab2f',-10,-2.1,20,4.2)
          c.fillStyle=dark;c.font='900 3px Arial';c.textAlign='center';c.textBaseline='middle'
          c.fillText('CAUTION',0,.1)
          for(const j of [-9,8])box(dark,j,-2,1.1,4)
          c.restore()
        }
      }
    }
    return
  }
  if(slot===0){
    c.fillStyle=cream;c.beginPath();c.roundRect(-12.6,-11.6,25.2,23.2,5);c.fill()
    for(const d of [-1,1])oval(dark,4*d,-2,1.35,2.1)
    c.beginPath();c.arc(0,1.5,4.8,.12*Math.PI,.88*Math.PI);c.strokeStyle=dark;c.lineWidth=1.35;c.stroke()
    poly('#93580d',-14,4,-16,-11,-9,-18,2,-20,14,-15,14,4,11,0,10,-8,-10,-8,-12,4)
    poly('#e7a620',-16,-9,-13,-16,-6,-19,-8,-16,5,-22,4,-18,12,-20,10,-16,16,-14,11,-8)
    poly('#ffe478',-13,-11,-10,-17,-4,-18,-9,-14,2,-20,-4,-11,7,-19,4,-10)
    box('#24418f',-5,-10,11,2)
    poly('#922524',-18,-10,-10,-8,12,-8,18,-11,14,-6,-12,-6)
    box('#e9e9ee',11,-23,2,6);box('#226bc5',11,-21,2,2);box('#c62535',11,-19,2,2)
  }else if(slot===1){
    box('#126394',-15,0,30,35)
    both(()=>{
      poly('#191b21',6,0,15,0,16,35,6,35,7,12)
      poly('#353740',6,0,13,2,10,9,13,11,6,21)
      poly('#101217',0,17,6,12,4,17,6,21,2,19,0,23)
    })
    oval(cream,0,0,6,3)
  }else if(slot===4){
    box(cream,-6,0,12,32);box('#1b1c21',-6.5,0,13,15);box('#373842',-6,1,11,2)
    box(dark,-6,13,12,2)
  }else if(slot===2){
    box('#15171b',-7,0,14,32);box('#25272e',-5,0,9,30)
    for(let i=0;i<6;i++)poly('#404148',-6,3+i*4,5,5+i*4,3,6+i*4)
    box('#676870',5,0,1,25)
  }else{
    box('#16443e',-7,-1,14,10);box('#267064',-6,0,11,7)
    box('#b2c7d1',-7,7,16,3);oval(white,5,5,4,4);box('#f6f7ee',-6,7,14,1.6)
  }
}
function wearPart(c,slot,id,x,y,sx=1,sy=1,side=1){
  if(!collections[id])return
  const [,base,light,dark]=collections[id],ink='#080d1a'
  c.save()
  c.translate(x,y);c.scale(sx*side,sy)
  function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function poly(color,...p){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  function both(fn){for(const d of [-1,1]){c.save();c.scale(d,1);fn();c.restore()}}
  if(id===20||id===21)drawNewSet(c,id,slot,box,poly,both)
  else if(id===19){pirateHat(c)}else if(id>=10){
    drawCostume(c,slot,id,base,light,dark,ink,box,poly,both)
  }else if(slot===0&&id===9){
    const shell=c.createRadialGradient(4,-15,1,1,-7,22)
    shell.addColorStop(0,'white');shell.addColorStop(.4,'#f9fcff');shell.addColorStop(.78,'#b8bdc4');shell.addColorStop(1,'#515661')
    both(()=>{
      poly('#888e97',8,7,17,-8,26,-13,23,-6,12,10)
      poly('#faffff',9,8,18,-8,26,-13,18,-2)
      poly('#c4cbd2',11,10,23,-6,27,-7,26,-3)
    })
    poly('#444954',-16,-2,-12,-12,-5,-17,6,-17,13,-12,16,0,11,12,0,15,-11,11)
    poly(shell,-15,-2,-11,-12,-5,-17,6,-17,12,-12,15,-1,9,10,0,13,-10,10)
    poly('#6b6e74',-14,-3,-9,-5,0,-3,9,-5,14,-3,9,7,0,9,-10,6)
    poly('#050507',-12,-2,-9,-4,0,-2,9,-4,12,-2,8,5,0,7,-8,5)
    both(()=>{
      poly('#efefef',1,9,10,6,14,-1,12,9,3,12)
      for(const [r,color] of [[6,'#92949a'],[5,'#393b41'],[3.6,'#101113'],[2.3,'#050505']]){
        c.fillStyle=color;c.beginPath();c.arc(11,10,r,0,Math.PI*2);c.fill()
      }
    })
  }else if(slot===0){
    both(()=>{
      if(id===1||id===4)poly(light,5,-8,19,-23,14,-7)
      if(id===3||id===6)poly(dark,7,-8,23,-12,17,-3,11,3)
      if(id===8)poly(base,4,-10,15,-20,14,0)
    })
    if(id===5)box(light,-3,-20,6,10)
    poly(dark,-15,-7,-9,-15,9,-15,15,-7,15,9,8,13,-8,13,-15,9)
    poly(base,-14,-6,-8,-14,8,-14,14,-6,12,7,0,11,-12,7)
    poly(ink,-13,-5,13,-5,11,4,0,6,-11,4)
    if(id===2||id===5||id===7)box(light,-10,-3,20,5)
    else both(()=>poly(light,2,1,11,-3,9,1,2,3))
    if(id===3)box(light,-1,-13,2,24)
    if(id===1||id===6)box(light,-15,-9,30,3)
    if(id===4)poly(light,-5,-14,5,-14,0,-5)
    if(id===8)box(light,-6,8,12,1)
    both(()=>{box(dark,12,-4,4,10);box(light,13,-2,2,5)})
  }else if(slot===1){
    box(base,-15,0,30,35);box(dark,-15,27,30,8);box(ink,-1,0,2,34)
    both(()=>{
      poly(dark,0,9,9,-2,15,0,15,7,3,16)
      poly(light,2,10,14,2,14,5,2,13)
      if(id%2)box(dark,4,19,9,6)
      else poly(dark,2,14,14,8,14,22,2,25)
      box(light,6,19,6,1.5)
      if(id===4||id===7)box(light,12,10,2,15)
    })
    if(id===1||id===6)poly(light,-16,0,14,-2,12,4,-14,7)
    if(id===5||id===8)box(light,-15,25,30,2)
    box(light,-3,28,6,4)
  }else if(slot===4){
    box(base,-5.5,0,11,23);box(dark,-6,0,12,8);box(light,-6,5,12,2)
    box(light,-5.5,18,11,2)
  }else if(slot===2){
    box(dark,-6.5,0,13,32);box(base,-4,1,10,26)
    box(light,4,0,2,22)
    if(id%2)box(dark,-5,11,11,8)
    else box(ink,-5,6,11,3)
    box(light,-3,14,7,1.5)
  }else if(slot===3){
    box(dark,-6.5,-2,13,11);box(base,-6.5,2,15,6);box(ink,-7,8,16,2)
    box(light,-7,6,16,2);box(light,-3,0,7,1)
    if(id%2)poly(light,1,3,9,-3,6,3)
  }
  c.restore()
}
// Bake the ragged spiral once so multiplayer avatars share a single texture.
let inkFabric
function pupFabric(){
  if(inkFabric)return inkFabric
  inkFabric=document.createElement('canvas')
  inkFabric.width=inkFabric.height=160
  const g=inkFabric.getContext('2d'),img=g.createImageData(160,160)
  for(let y=0;y<160;y++)for(let x=0;x<160;x++){
    const u=x-84,v=y-78,r=Math.hypot(u,v)
    const noise=Math.sin(x*.71+y*.42)+Math.sin(y*.97-x*.33)+Math.sin(x*17+y*23)
    const wave=Math.cos(Math.atan2(v,u)*9+r*.24+noise*.44+Math.sin(x*.28)*.55)
    const shade=wave>.21||r<13+noise*2?20:224
    img.data.set([shade+noise*9,shade+noise*9+4,shade+noise*9+13,255],(y*160+x)*4)
  }
  g.putImageData(img,0,0)
  return inkFabric
}
function drawCostume(c,s,id,b,l,d,k,box,p,both){
  const white='#fff',gold='#ffd245'
  function oval(color,x,y,a,r=a,angle=0){
    c.beginPath();c.ellipse(x,y,a,r,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function line(color,width,...points){
    c.beginPath();c.strokeStyle=color;c.lineWidth=width
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function bow(x,y){
    p(k,x-5,y-3,x+5,y+3,x+5,y-3,x-5,y+3)
    oval('#414055',x,y,1.4)
  }
  if(id===10){
    both(()=>{
      for(let j=0;j<4;j++){
        p(gold,11,7,23-j*1.6,-7-j*4,17,2-j*2,14,9)
        line(l,1.6,13,6,22-j*1.6,-6-j*4)
      }
    })
    oval('#a9b5d1',0,-1,16,16);oval(b,0,-3,15.6,16)
    box(l,-14,-8,28,20);oval(l,0,2,16,11)
    c.fillStyle=k;c.beginPath();c.roundRect(-13.5,-6,27,16,6);c.fill()
    line('#424660',1,-11,3,-11,-1,-8,-4,-4,-4)
    p(gold,0,-25,3,-10,10,-7,3,-5,0,3,-3,-5,-10,-7,-3,-10)
    p(d,0,-23,2,-9,8,-7,2,-6,0,1,-2,-6,-8,-7,-2,-9)
    p('#79deff',0,-19,0,-7,-2,-8)
  }else if(id===12){
    box(b,-14,-12,28,10);oval(b,0,-11,14,7)
    for(const y of [-12,-6])line(l,1.4,-14,y,-9,y-2,-4,y,2,y-2,8,y,14,y-2)
    oval('#ec7140',0,-16,11,3)
    line('#964933',6,0,-16,-2,-24,0,-32)
    for(let i=0;i<3;i++)line('#d58b51',1,-4,-20-i*3,1,-21-i*3)
    both(()=>{
      oval(gold,4,-30,3,4)
      for(let j=0;j<3;j++){
        c.save();c.translate(0,-31);c.rotate(j*.48)
        p(d,0,0,6,-10,13,-13,22,-12,29,-5,19,-7,21,-4,12,-6,14,-3)
        line('#16ba96',1.4,0,0,9,-9,17,-11,24,-9);c.restore()
      }
    })
  }else if(id===13){
    box(b,-7.6,0,15,15);box(d,-7.6,0,15,2)
    p(d,-7.6,16,-7.6,3,2,1,0,9)
    p(l,-7.6,16,-5,6,1,3,-2,10)
    p(k,-6,6,0,4,-3,8);oval(gold,-3.3,6.1,1)
    oval(k,-7.5,14,2.6,2)
    box('#f5cd30',-6.5,15,13,9)
  }else if(id===11){
    function web(x,y,w,h){
      for(let i=-2;i<=2;i++)line('#580f26',.65,x,y,x+i*w/2,y-h,x,y,x+i*w/2,y+h)
      for(const a of [-.8,-.4,.4,.8])line('#650e23',.65,x-w,y+a*h,x,y+a*h*.78,x+w,y+a*h)
    }
    if(s===0){
      oval(b,0,0,15,16);web(0,0,12,12)
      both(()=>{
        p(k,1,4,13,-7,11,3,7,7,3,7)
        p(l,3,4,11,-4,9,3,6,5)
      })
    }else if(s===1){
      box(d,-15,0,30,35);box(b,-15,0,30,9);box(b,-8,7,16,23);box(b,-15,28,30,7)
      web(0,16,8,16);oval(k,0,13,2.5,5)
      both(()=>{for(let j=0;j<4;j++)line(k,1,1,13,6,8+j*3,8,4+j*6)})
    }else if(s===2){
      box(d,-7,0,14,32);box(b,-7,16,14,16);line('#5382ac',1,5,0,5,16)
    }else if(s===4){
      box(d,-6,0,12,23);box(b,-6,0,12,8);box(b,-6,14,12,17);web(0,22,6,8)
    }else{box(b,-7,-3,15,12);web(0,3,7,6);box(k,-7,8,16,2)}
  }else if(id===17){
    const wash=c.createLinearGradient(-7,0,7,0)
    wash.addColorStop(0,d);wash.addColorStop(.58,'#414145');wash.addColorStop(1,d)
    box(wash,-7.5,0,15,32);box('#38373c',-7.5,0,15,4)
    for(let j=0;j<15;j++)box('#ffffff18',j-7.5,0,.4,27)
    for(let j=0;j<3;j++)box('#101014',j*5-6,0,1.4,4)
    line('#838188',.6,0,4,3,7,7,8)
    box('#bababe',-7,29,14,3);box('#696970',-7,29,14,1)
    if(c.getTransform().a>0){
      line(l,.65,-1,3,0,9,3,12,5,5)
      for(const x of [0,3]){oval(l,x,12,1.6);oval(d,x,12,.9)}
    }
  }else if(id===18){
    if(s===4){
      box(l,-5.7,0,11.4,32);box('#d2d3d8',4,0,1.7,32)
      for(let j=0;j<3;j++)box(b,-6,26+j*2,12,1.3)
    }else{
      box(b,-15,0,30,35);box(d,-.7,4,1.4,30)
      both(()=>{
        p(l,0,0,11,0,5,5,0,6);line('#b9bac1',.55,3,4,3,14)
        line(d,1.3,10,20,13,28)
        for(let j=0;j<2;j++)box(l,4,31+j*2,11,.7)
      })
      for(let j=0;j<5;j++)oval('#75757b',0,8+5*j,.6)
      c.fillStyle=l;c.textAlign='center';c.font='bold 11px Georgia';c.fillText('F',-9,16)
      c.font='bold 3px Arial';c.fillText('LOUIS V.',9,12,10);c.fillText('PARIS',9,15,7)
    }
  }else if(id===15){
    if(s!==0){
      const [w,h]=[null,[30,35],[15,32],[16,10],[12,32]][s]
      c.drawImage(pupFabric(),-w/2,0,w,h)
      if(s===2&&c.getTransform().a<0){
        line('#808daa',1,7,0,9,18,14,26)
        box('#373c52',3,6,4,16);box('#adbcd4',4,7,1,14);oval('#eaf3ff',5,17,1.8)
      }
      return
    }
    const frost='#b1c6e3',thorn='#481824'
    both(()=>{
      for(let j=0;j<4;j++)p(j%2?frost:white,10,-10,25-j,-20+j*4,20,-11+j*3,11,-4)
      oval(b,16,-9,5,10,-.23);oval(l,16,-9,3,6,-.23);oval(d,18,-6,1.6,3)
    })
    oval(frost,0,2,13,12);oval(b,0,1,12,12)
    oval(b,0,-10,16,11)
    both(()=>{
      oval(d,6,3,3.8,4);oval(white,5,1.5,1.1)
      oval(d,11,-8,2.1,3,-.6);oval(d,8,-17,2,1.4)
      oval('#626c80',6,-12,2.1);oval(white,5.5,-12.5,.9)
      line(d,.55,0,-9,2,-8,4,-9)
      line(frost,2,13,-5,13,9,15,24);line(white,1,13,-5,13,9,15,24)
      oval(b,15,25,2.7);oval(d,15.5,25,1.3)
      line(thorn,1.5,0,-19,8,-18,16,-16)
      p(thorn,8,-17,11,-24,11,-16,16,-20,14,-15)
    })
    p(thorn,-2,-18,0,-26,2,-18)
    oval(d,0,-10,1.6,1);oval(l,0,-7,1.3,1.7);box(d,-2,10,4,.65)
  }else{
    const maid=id===16
    if(s===0){
      oval(b,0,-9,15,6)
      if(maid){
        for(let i=-3;i<=3;i++)oval(white,i*4,-15+i*i*.62,3.8,5,i*.2)
        bow(0,-11)
      }else both(()=>{
        oval(d,11,-15,5,8,-.5);oval(l,11,-15,3,6,-.5)
        p(b,10,-19,18,-25,15,-17)
      })
    }else if(s===1){
      if(!maid){
        oval(d,22,13,13,19,.55);oval(b,26,6,11,12);oval(l,29,6,7);oval(d,30,9,5)
      }
      box(b,-15,0,30,35)
      if(maid){
        box(white,-15,24,30,11)
        both(()=>{line(white,4,14,0,10,24);line(k,1.5,4,25,-4,29,4,33);bow(11,24)})
        for(let i=-3;i<=3;i++)oval(white,i*3,6,2,2)
        bow(0,6)
      }else{
        oval(l,0,15,6,8);oval(d,0,10,7,4);line(d,2,0,10,2,4)
      }
    }else if(s===4){
      oval(b,0,7,7,9);box(maid?white:d,-6,12,12,3)
    }else if(s===2){
      box(maid?white:'#f5cd30',-6.5,0,13,25)
      p(b,-8,0,7,0,18,19,10,21,-8,21)
      for(let i=0;i<4;i++)p(maid?d:l,-7+i*3,0,-6+i*6,20,-9+i*6,20)
      if(maid){
        p(white,-8,0,5,0,13,14,-8,16)
        line(k,1,-8,12,11,11)
        for(let i=0;i<6;i++)oval(white,-6+i*3.5,15-i*.25,2.3)
      }
    }else{
      box(b,-7,-2,15,11);oval(b,1,5,9,5)
      if(maid){box(white,-6,0,13,3);bow(1,2)}
      else{
        both(()=>{oval(d,5,-2,2,3);oval(k,3,2,1.3)})
        oval(white,0,6,6,3.5);oval(k,0,4,2)
      }
    }
  }
}
// Draw clothes in limb-local coordinates so sleeves, shoes and gloves follow the joints.
function drawClassic(c,x,y,actor,w=[],equipment,pose,npc){
  w=w||[]
  const moving=actor.moving,dir=moving?(actor.facing??1):0
  const phase=moving?actor.walkTime*4.36:0,swing=Math.sin(phase)
  const clock=time+(npc?.phase||0),breath=Math.sin(clock*1.45),lean=moving?.115*dir:.012*breath
  const hip=-32+(moving?2.3*Math.cos(2*phase):0)
  const top=-34+(moving?0:breath*.85)
  function block(x,y,w,h,base,side,light,r=1.1){
    c.fillStyle=side;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
    c.fillStyle=base;c.beginPath();c.roundRect(x,y,w-2.4,h-1.6,r);c.fill()
    c.fillStyle=light;c.fillRect(x+r*.6,y+.35,w-r*1.2-1.4,1.1)
  }
  function yellow(x,y,w,h,r){block(x,y,w,h,npc?.skin||'#f8ce32',npc?.edge||'#c38a19','#ffffff57',r)}
  function leg(d){
    c.save()
    c.translate(d*(dir?4:7.6),hip)
    const theta=moving?-d*swing*(dir?.58:.1):-d*.025
    const lift=moving?Math.max(0,d*(dir||1)*Math.cos(phase))*7:0
    const length=moving?(-hip-lift-6*Math.abs(Math.sin(theta)))/Math.cos(theta):32
    c.rotate(theta)
    block(-7,-2,14,length+2,d===dir?'#408237':'#54a33d','#326c2f','#71bf51')
    if(npc)npc.leg(length,d)
    wearPart(c,2,w[2],0,-2,1,(length+2)/32,d)
    wearPart(c,3,w[3],0,length-9,1,1,d)
    c.restore()
  }
  function arm(d){
    c.save()
    c.translate(d*(dir?14:21.8),top+5)
    c.rotate(moving?d*swing*(dir?.79:.19)-dir*.09:-d*(.04+.03*breath))
    yellow(-6,-5,12,32)
    if(npc)npc.arm(d)
    wearPart(c,4,w[1],0,-5,1,1,d)
    if(equipment)drawGlove(0,21,equipment[d<0?'right':'left'])
    c.restore()
  }
  c.save()
  c.translate(x,y+46)
  c.fillStyle='#0006';c.beginPath();c.ellipse(0,0,26,6,0,0,Math.PI*2);c.fill()
  const far=dir||1
  leg(far);leg(-far)
  c.translate(0,hip);c.rotate(lean)
  arm(far)
  block(-15,top,30,1-top,'#2069c4','#114489','#4f94eb')
  if(npc)npc.coat(top)
  wearPart(c,1,w[1],0,top,1,-top/34)
  arm(-far)
  c.translate(dir*2,top-12.5);c.rotate(-lean*.8)
  yellow(-12.5,-11.5,25,23,4.6)
  if(pose==='crown'){
    c.fillStyle='#facc15';c.beginPath();c.moveTo(-11,-10);c.lineTo(-7,-23)
    c.lineTo(0,-16);c.lineTo(7,-23);c.lineTo(11,-12);c.closePath();c.fill()
  }
  if(pose==='flushed'||pose==='lobotomy'){
    c.fillStyle=pose==='lobotomy'?'#4ade80':'#f87171'
    for(const d of [-1,1]){c.beginPath();c.arc(d*6+dir*3,2,3,0,Math.PI*2);c.fill()}
  }
  c.fillStyle=c.strokeStyle=npc?.eyes||'#172134'
  const blink=clock%4.32<.16
  for(const x of [-4.3,4.3]){
    c.beginPath();c.ellipse(x+dir*4,-2,1.65,blink?.4:2.05,0,0,Math.PI*2);c.fill()
  }
  c.lineWidth=1.45;c.lineCap='round';c.beginPath();c.arc(dir*4,1.3,4.55,.09*Math.PI,.91*Math.PI);c.stroke()
  wearPart(c,0,w[0],0,0)
  if(npc)npc.head()
  c.restore()
}
function drawClothes(c,w,y,pose,swing){
  const sit=pose==='meditate',h=sit?12:pose==='float'?20:32
  for(const d of [-1,1]){
    const x=(sit?10:7.5)*d,top=y+14-(sit?0:swing*d*.5)
    wearPart(c,2,w[2],x,top,sit?1.3:1,h/32,d)
    wearPart(c,3,w[3],x,top+h-9,1,1,d)
    if(pose==='gun'&&d>0){
      c.save();c.translate(16,y-17);c.rotate(-Math.PI/2);wearPart(c,4,w[1],0,0,1,.8);c.restore()
    }else{
      const lifted=d<0&&['cola','honey'].includes(pose)
      const arm=sit?-14:pose==='quartz'?-42:lifted?-34:-20+(pose==='gun'||['cola','honey'].includes(pose)?0:d*swing)
      wearPart(c,4,w[1],d*(sit?17:21.5),y+arm,1,sit?.65:1)
    }
  }
  wearPart(c,1,w[1],0,y-20)
}
let wearSlot=0,tryId=1
const wearPrice=id=>id===9?10000000000:10000
function openWardrobe(){
  if(!byId('closet').classList.contains('open'))togglePanel('closet')
  wearSlot=0;tryId=wardrobe.worn[0]||1
  renderWardrobe()
}
function renderWardrobe(){
  const worn=wardrobe.worn[wearSlot],key=''+wearSlot+tryId
  const owned=hasClothing(wearSlot,tryId),price=wearPrice(tryId)
  const name=collections[tryId][0]+([9,10,12,19].includes(tryId)?'':tryId===13?' Shorts':[14,16].includes(tryId)&&wearSlot===2?' Skirt':' '+wearSlots[wearSlot])
  byId('wearTitle').textContent=name
  byId('wearTitle').style.color=collections[tryId][2]
  byId('wearGold').textContent='Ⓒ '+format(wallet.gold)
  const buy=byId('wearBuy')
  buy.disabled=!owned&&wallet.gold<price
  buy.textContent=owned?(worn===tryId?'Unequip':'Equip'):'Buy & equip · Ⓒ '+format(price)
  buy.onclick=()=>{
    if(!owned){
      if(tryId>=19||tryId===10||wallet.gold<price||wardrobe.owned.includes(key))return
      wallet.gold-=price;wardrobe.owned.push(key)
    }
    wardrobe.worn[wearSlot]=worn===tryId?0:tryId
    if(!saveGame()){
      wardrobe.worn[wearSlot]=worn
      if(!owned){wallet.gold+=price;wardrobe.owned.pop()}
      notifyPlayer('Wardrobe','Could not save. Reload and retry.')
    }
    refreshWorld();renderWardrobe()
  }
  Array.from(byId('wearTabs').children).forEach((el,s)=>el.classList.toggle('active',s===wearSlot))
  const list=byId('wearList')
  list.replaceChildren()
  for(let id=1;id<collections.length;id++){
    if(id===20&&!ownerOutfitPass)continue
    if((id===19&&!wardrobe.owned.includes("019"))||!fitsSlot(wearSlot,id)||(id===10&&!wardrobe.owned.includes('010')))continue
    const b=document.createElement('button'),c=document.createElement('canvas'),text=document.createElement('span'),cost=document.createElement('small')
    b.className='frame'+(tryId===id?' chosen':'')
    b.style.setProperty('--c',collections[id][2])
    c.width=160;c.height=124
    const g=c.getContext('2d')
    if(id===12)wearPart(g,0,id,80,103,2.2,2.2)
    else if(wearSlot===0)wearPart(g,0,id,80,68,2.7,2.7)
    else if(wearSlot===1)wearPart(g,1,id,80,9,3,3)
    else for(const d of [-1,1])wearPart(g,wearSlot,id,80+d*22.5,wearSlot===2?14:46,3,3,d)
    text.textContent=collections[id][0]
    cost.textContent=worn===id?'Equipped':id===20?'Exclusive':id===21?'Free':hasClothing(wearSlot,id)?'Owned':'Ⓒ '+format(wearPrice(id))
    b.append(c,text,cost)
    b.onclick=()=>{tryId=id;renderWardrobe()}
    list.append(b)
  }
  const g=byId('wearPreview').getContext('2d'),w=wardrobe.worn.slice()
  w[wearSlot]=tryId
  g.clearRect(0,0,320,420)
  g.save();g.translate(160,248);g.scale(3.1,3.1)
  drawClassic(g,0,0,{moving:false},w,null,'')
  g.restore()
}
function initWardrobe(){
  document.body.insertAdjacentHTML('beforeend',`<section class="panel-modal" id="closet">
    <div class="panel-header">Wardrobe<button aria-label="Close">×</button></div>
    <div class="tabs" id="wearTabs"></div>
    <div id="wearBody"><div class="frame" id="wearModel"><small>PREVIEW</small><canvas id="wearPreview" width="320" height="420"></canvas><strong id="wearTitle"></strong></div><div id="wearList"></div></div>
    <footer><span id="wearGold"></span><button class="frame green" id="wearBuy"></button></footer>
  </section>`)
  byId('closet').querySelector('button').onclick=closeModals
  wearSlots.forEach((name,s)=>{
    const b=document.createElement('button')
    b.textContent=name;b.className='frame'
    b.onclick=()=>{wearSlot=s;tryId=wardrobe.worn[s]||1;renderWardrobe();byId('wearList').scrollTop=0}
    byId('wearTabs').append(b)
  })
  setInterval(()=>{
    if(!byId('closet').classList.contains('open'))return
    byId('wearGold').textContent='Ⓒ '+format(wallet.gold)
    byId('wearBuy').disabled=!hasClothing(wearSlot,tryId)&&wallet.gold<wearPrice(tryId)
  },500)
}
