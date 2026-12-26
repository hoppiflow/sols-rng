// Foot-anchored models. Outfit hooks share Classic's shoulder, hip and head transforms.
const npcColors={
  dealer:['#ffce94','#c87844','#622036','#281324','#ffcf69'],
  jake:['#f8ce32','#c38a19','#2069c4','#114489','#ffe075'],
  mari:['#ffce94','#ca7949','#b33e39','#682334','#ffd566'],
  jester:['#231335','#0b0b1c','#733cc0','#381859','#eda4ff'],
  finn:['#ffbd76','#c67a43','#156374','#122e49','#ffa43c'],
  stella:['#c9e6f4','#7899bf','#101328','#050820','#8beaff'],
  ship:['#ffc28a','#ac6340','#285985','#142844','#ffbb50'],
  pirate:['#efbf74','#af5e38','#492730','#241727','#ef5341']
}
function drawNPC(c,id,x,feet,scale){
  const [skin,edge,coat,dark,trim]=npcColors[id]
  const phase=Object.keys(npcColors).indexOf(id)*1.37
  const ink='#101522',white='#fff2db',gold='#ffd675',t=time+phase
  function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
  function poly(color,...p){
    c.fillStyle=color;c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  function gem(x,y,r,color){
    poly(color,x,y-r,x+r*.7,y,x,y+r,x-r*.7,y)
    poly('#ffffffaa',x,y-r,x,y,x-r*.7,y)
  }
  function both(fn){for(const d of [-1,1]){c.save();c.scale(d,1);fn();c.restore()}}
  function leg(h){
    box(dark,-7,-2,14,h+2);box(coat,-7,-2,11,h-7)
    box(ink,-7,h-8,14,8);box(trim,-7,h-8,14,2)
    box('#ffffff34',-6,h-4,9,1)
  }
  function arm(d){
    if(id==='jake')return
    const fabric=id==='pirate'&&d<0?'#ccbaa2':id==='finn'?'#d75b29':coat
    box(dark,-6,-5,12,25);box(fabric,-6,-5,10,23)
    box('#ffffff42',-6,-5,11,1.5)
    box(trim,-6,15,12,2)
    if(id==='ship')box(white,-6,11,12,2)
    if(id==='pirate'||id==='jester'){
      for(let j=0;j<3;j++)box(d<0?white:trim,-6,j*5,12,1)
    }
    if(id==='stella')box(trim,-6,1,12,1)
  }
  function torso(y){
    if(id==='jake')return
    box(dark,-15,y,30,1-y);box(coat,-15,y,27,-y)
    box('#ffffff35',-14,y,27,1)
    if(id==='stella'||id==='mari'){
      poly(dark,-14,-8,14,-8,20,27,-20,27)
      poly(coat,-13,-6,5,-6,10,25,-18,25)
      box(trim,-20,24,40,1.5)
      for(const d of [-1,1])gem(13*d,19,3,trim)
    }
    if(id==='finn'){
      for(const d of [-1,1]){
        box(trim,d*10-4,y,8,31);box(white,d*10-4,y+11,8,3)
        box('#a94422',d*10-4,-12,8,6)
      }
    }else{
      poly(id==='pirate'?white:trim,-13,y,12,y,0,y+14)
      poly(dark,-10,y,10,y,0,y+10)
      box(ink,-15,-7,30,6);box(gold,-4,-7,8,6);box(dark,-2,-6,4,4)
      if(id==='ship')for(const d of [-1,1])for(let i=0;i<2;i++)oval(gold,8*d,-18+i*6,1.4,1.4)
      if(id==='mari')poly('#512d27',10,y,15,y,-11,-1,-15,-1)
      if(id==='jester')for(const d of [-1,1])gem(9*d,-13,4,trim)
      if(id==='pirate')box(trim,-15,-9,30,3)
      gem(0,y+12,4,trim)
    }
  }
  function head(){
    if(id==='jake'){
      oval('#050509',0,-9,23,5.5)
      const g=c.createLinearGradient(-12,0,12,0)
      g.addColorStop(0,'#090a0d');g.addColorStop(.24,'#303137');g.addColorStop(.74,'#101116');g.addColorStop(1,'#040408')
      c.fillStyle=g;c.beginPath();c.roundRect(-12,-27,24,18,[6,6,1,1]);c.fill()
      oval('#23242a',0,-25,10,2.4)
      box('#08080b',-12,-15,24,4);box('#292932',-11,-15,22,.8)
      oval('#0a0a0d',0,-10,22,3.3)
    }else if(id==='finn'){
      box('#edac40',-14,-21,28,13);box('#be4334',-14,-14,28,4)
      oval('#ffd36a',0,-9,24,3);box(white,-8,9,16,5);box(white,-5,13,10,3)
      for(const d of [-1,1])box(white,d*10-2,3,4,9)
    }else if(id==='dealer'){
      box(ink,-13,-26,26,18);box('#b73742',-13,-15,26,5)
      box(ink,-19,-10,38,4);gem(6,-14,4,gold)
      box(ink,-11,-1,22,6);box(gold,-1,0,2,2)
    }else if(id==='ship'){
      box(white,-14,-18,28,10);box(ink,-14,-11,28,4)
      oval('#193351',0,-7,15,2);gem(0,-12,4,gold)
      box('#743926',-10,9,20,4)
    }else if(id==='pirate'){
      c.save();c.translate(2,-3);pirateHat(c);c.restore()
    }else if(id==='mari'){
      both(()=>{box('#612332',10,-9,5,21);oval('#ac4332',13,12,4,5);oval(gold,12,7,2,2)})
      oval('#902439',0,-12,16,10);box(trim,-16,-11,32,3)
      oval('#632037',0,-9,21,2.4);gem(9,-12,5,gold)
      poly('#ffb15e',10,-15,19,-27,18,-18,12,-13)
    }else if(id==='jester'){
      both(()=>{
        const y=-13+Math.sin(t*2)*2
        poly(coat,-1,-8,1,-17,12,-23,23,y,16,y-1,12,-13,10,-7)
        poly(trim,4,-17,12,-23,9,-14)
        oval(gold,22,y,3,3)
      })
      box(dark,-14,-11,28,5);gem(0,-9,5,trim)
    }else{
      both(()=>{
        poly('#7895b6',8,-10,16,-7,18,8,12,23,9,14,12,6)
        poly('#bcd4e0',6,-10,15,-9,11,8,9,1)
      })
      c.rotate(-.08)
      oval('#54718b',0,-10,37,6)
      poly('#080d20',-38,-12,-15,-15,-3,-34,11,-37,8,-30,18,-13,37,-10,16,-8,-14,-8)
      box('#357363',-15,-16,30,4);box(gold,4,-17,6,5);box(dark,5,-16,4,3)
      poly('#73ad54',-13,-15,-26,-20,-17,-22,-19,-29,-10,-22,1,-23)
      gem(-13,-19,4,'#deff7e')
      box(gold,-34,-10,.7,14);gem(-34,4,2.5,gold)
    }
  }
  c.save();c.translate(x,feet);c.scale(scale,scale)
  drawClassic(c,0,-46,{},null,null,'',{skin,edge,eyes:id==='jester'?white:ink,phase,leg,arm,coat:torso,head})
  c.restore()
}
