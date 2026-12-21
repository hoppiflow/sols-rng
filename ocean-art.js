function seaBox(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function seaOval(c,x,y,w,h,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
}
function seaPoly(c,fill,...p){
  c.fillStyle=fill;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
}
function seaAt(c,x,y,a,k,paint){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);paint();c.restore()
}
function seaVessel(c,i,hue,t){
  const dark='#0d2236',brass='#ffbc50'
  if(i===7){
    seaPoly(c,'#fff59b26',46,-3,230,-64,230,64,46,3)
    seaBox(c,-14,-32,23,20,dark);seaBox(c,0,-41,5,14,hue);seaBox(c,0,-41,12,4,hue)
    seaPoly(c,dark,-32,-6,-54,-21,-54,19,-32,8)
    seaOval(c,0,0,49,21,dark);seaOval(c,1,-2,46,17,hue)
    seaBox(c,-42,6,84,5,'#824721')
    for(let j=-1;j<2;j++){seaOval(c,j*22,-4,9,10,dark);seaOval(c,j*22,-5,6,6,'#77f1ff');seaOval(c,j*22+2,-7,2,2,'white')}
    seaBox(c,37,-3,18,6,'#f8eab9')
    for(let j=0;j<6;j++)seaOval(c,-58-((t*42+j*11)%56),Math.sin(j+t)*9,3,3,'#9aefff99')
    return
  }
  const r=46+i*3
  seaPoly(c,dark,-r,-18,r+11,-18,r-16,9,-r+18,9)
  seaPoly(c,hue,-r,-16,r+7,-16,r-11,-2,-r+10,-2)
  seaBox(c,-r,-21,r*2+10,5,'#ffe9b7')
  seaBox(c,-13,-39,19,18,'#194460');seaBox(c,-11,-53,15,14,'#ffd89f')
  seaBox(c,-13,-55,19,4,dark);seaBox(c,-1,-48,2,3,dark)
  if(i<3){
    seaBox(c,13,-68,3,49,dark);seaPoly(c,'#fff1c8',17,-65,17,-28,48,-28)
    seaPoly(c,hue,13,-68,13,-59,-6,-65)
  }else{
    seaPoly(c,dark,-35,-22,-26,-49,12,-49,33,-22)
    seaPoly(c,'#88dcff',-25,-44,8,-44,21,-30,-28,-30)
    seaBox(c,-34,-51,49,5,hue)
    for(let j=0;j<i-2;j++)seaBox(c,-36+j*10,-13,5,5,brass)
  }
  for(let j=0;j<5;j++)seaBox(c,-r+5+j*18,6+Math.sin(j+t*3)*3,15,2,'#cfffff')
}
function pirateHat(c){
  seaPoly(c,'#100e16',-28,-18,-13,-15,-9,-28,8,-26,15,-16,29,-20,19,-3,-5,1,-20,-6)
  seaPoly(c,'#693629',-25,-17,0,-10,26,-18,16,-7,0,-2,-18,-8)
  seaPoly(c,'#edc16e',-27,-19,0,-12,28,-20,17,-13,0,-9,-18,-14)
  seaPoly(c,'#b52f29',-17,-7,16,-7,15,-3,-16,-2,-23,10)
  seaOval(c,2,-14,5,5,'#ebd3a7')
  for(const d of [-1,1])seaOval(c,2+d*2,-14,1.3,1.6,'#291411')
  seaBox(c,-1,-11,6,4,'#ebd3a7')
  seaPoly(c,'#1b1320',-14,-4,12,2,9,3,-14,-2);seaOval(c,-7,0,4,4,'#140c15')
}
function seaCaptain(c,t){
  seaAt(c,0,Math.sin(t*2)*4,.05*Math.cos(t*2),1,()=>{
    seaPoly(c,'#1a121d',-37,42,-24,-14,19,-19,44,41,4,27)
    for(const d of [-1,1]){
      seaBox(c,13*d-8,20,16,30,'#45202a');seaBox(c,13*d-10,42,19,10,'#161522')
      seaBox(c,29*d-10,-15,21,35,d<0?'#aaa49b':'#271927')
      for(let j=0;j<5;j++)seaBox(c,29*d-10,-13+j*6,21,2,d<0?'#e4d7b4':'#98423b')
    }
    seaBox(c,-21,-18,41,41,'#382328');seaBox(c,-21,8,42,8,'#b42627')
    seaBox(c,-6,9,12,7,'#ffd284');seaBox(c,-16,-47,32,31,'#ecc279')
    seaAt(c,0,-32,-.15,1.12,()=>pirateHat(c))
    seaBox(c,6,-34,3,4,'#211821');seaPoly(c,'#22121a',-7,-25,0,-22,9,-27,4,-21,-2,-20)
    seaPoly(c,'#efe5c7',-12,-19,9,-17,2,4,-5,-4)
    seaBox(c,34,-42,4,78,'#f3d9b2');seaPoly(c,'#ff5539',28,-38,37,-65,45,-38,37,-43)
  })
}
function drawSeaFish(c,p,x,y,t,hue){
  const i=p.id||0,shark=p.type==='shark'||i%6===5
  const colors=['#ffc369','#75e4ca','#ff7a91','#c6abff','#43bef8',hue]
  const color=p.hit?'white':p.type?'#2a8ca7':colors[i%6]
  seaAt(c,x,y,.055*Math.sin(t*3+p.seed),p.size/30,()=>{
    if(p.v<0||p.type)c.scale(-1,1)
    const swim=Math.sin(t*5+p.seed)
    if([17,41,46,52,57].includes(i)){
      seaPoly(c,color,-23,0,1,-29+swim*6,25,-2,1,29-swim*6)
      seaPoly(c,'#06223966',-23,0,1,-10,25,-2,2,9)
      seaPoly(c,color,-19,-3,-56,swim*9,-19,3)
      for(const d of [-1,1])seaOval(c,13,d*4,2,2,'#041527')
      return
    }
    if([29,31,45,58].includes(i)){
      for(let j=12;j>=0;j--)seaOval(c,18-j*5,Math.sin(j*.5+t*4)*6,8-j*.27,7-j*.42,j%2?hue:color)
      seaOval(c,20,swim*6,2,2,'#041527')
      return
    }
    if([36,51].includes(i)){
      seaPoly(c,color,31,0,7,-13,-10,-9,-10,9,7,13)
      seaOval(c,-7,0,10,10,color)
      for(let j=-2;j<=2;j++)seaPoly(c,color,-7,j*3,-19,j*4,-38,j*5+swim*6,-16,j*3+2)
      seaOval(c,-7,-3,3,3,'#051128')
      return
    }
    if([5,12,16,24,37,54,55].includes(i)){
      seaOval(c,0,0,20,18,color)
      for(let k=0;k<12;k++){
        const a=k*tau/12
        seaPoly(c,color,14*Math.cos(a)-3,14*Math.sin(a)-3,27*Math.cos(a),27*Math.sin(a),14*Math.cos(a)+3,14*Math.sin(a)+3)
      }
      if(i>=24){
        seaPoly(c,color,-4,-14,5,-30,18,-22,5,-26,0,-12)
        seaOval(c,18,-22,5,5,'#ffff8e')
      }
      seaOval(c,9,-4,5,5,'#021624');seaOval(c,10,-6,2,2,'white')
      seaPoly(c,'#061b27',4,4,27,3,17,11)
      return
    }
    const h=shark?11:7+(i*7%10),tail=Math.sin(t*7+p.seed)*4
    seaPoly(c,color,-15,0,-37+tail,-h,-32,0,-37+tail,h)
    seaPoly(c,color,-17,-4,shark?-7:4,-h*(shark?2.3:1.45),9,-4)
    seaOval(c,0,0,27,h,color)
    seaPoly(c,'#ecffffb8',-21,4,25,2,13,h,-11,h*.87)
    if(i%3===1)for(let k=-13;k<=3;k+=8)seaBox(c,k,-h*.67,3,h,'#03304c77')
    seaPoly(c,'#032a4f90',1,0,-15,h*1.35,-7,0)
    seaOval(c,15,-3,3.8,3.8,'#071629');seaOval(c,16,-4,1.4,1.4,p.type?'#ff5337':'white')
    if(shark){
      seaPoly(c,'#421d2c',7,3,27,1,18,7)
      for(let j=0;j<4;j++)seaPoly(c,'white',10+j*4,2,14+j*4,2,12+j*4,5)
    }
  })
}
;(()=>{
  const style=(title,color,glow)=>({title,color,glow,font:'bold 24px Georgia',line:true,y:-261})
  sceneStyles.megalodon=style('M E G A L O D O N','#8affff','#009cff')
  sceneStyles.gasharpoon=style('G A S H A R P O O N','#ffdf9a','#ff4829')
  featuredIds.push('megalodon','gasharpoon')
  const c=ctx,{sin,cos}=Math
  const poly=(...p)=>seaPoly(c,...p),oval=(...p)=>seaOval(c,...p)
  const at=(...args)=>seaAt(c,...args)
  function fade(y,end,...colors){
    const g=c.createLinearGradient(0,y,0,end)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function iceShark(t){
    const ice='#d7fbff',light='#79efff',steel='#3d7198',night='#06192f'
    const wave=sin(t*2.7)
    // Articulated crescent tail and dorsal plates.
    at(-110,0,wave*.24,1,()=>{
      poly(steel,5,-12,-29,-23,-58,-65,-46,-6,-64,51,-23,18,8,11)
      poly(ice,-58,-65,-29,-23,4,-12,-29,-16)
      poly('#87bad8',-46,-6,-64,51,-32,7,-4,0)
      poly(light,-64,51,-23,18,-8,12,-29,16)
      poly(night,-44,-31,-29,-15,-19,-6,-34,-10)
    })
    poly(steel,-62,-36,-57,-60,-70,-91,-35,-82,-4,-38)
    poly(ice,-70,-91,-35,-82,-4,-38,-41,-75)
    poly(light,-61,-61,-35,-69,-27,-60,-47,-57)
    poly('#467395',-91,7,-140,56,-82,35,-20,12)
    poly(fade(-54,56,'#ecffff','#74bde2','#17406c','#bedef2'),-137,-8,-83,-34,-36,-49,39,-50,89,-31,121,11,94,49,20,58,-55,39,-98,17,-137,10)
    poly('#c4ecff',-133,-9,-64,-43,29,-54,86,-35,31,-39,-65,-31)
    poly('#f5ffff',-92,17,-45,24,32,28,107,8,92,44,21,58,-48,38)
    poly('#6595b6',-82,-14,-32,-34,54,-38,75,1,25,48,-53,18)
    poly(night,-68,-14,-26,-29,46,-28,53,2,24,39,-54,12)
    // A pulsing spine visible through the gaps between ribs.
    linePath('#1ac8ff',6,[-108,-5,-19,-4,63,-12])
    linePath('white',1.8,[-108,-6,-19,-5,63,-13])
    for(let i=0;i<10;i++){
      const x=-76+i*12,h=14+18*sin(i*.27)
      poly(steel,x,-h,x+10,-h+1,x+6,1,x+13,h+4,x+2,h-2,x-3,0)
      poly(i%2?ice:'#93d6ee',x,-h,x+7,-h,x+1,1,x+9,h+3,x+1,h-3,x-5,0)
      linePath('#faffff',1.4,[x,-h,x-5,0,x+1,h-3])
      bloom(x,-5,17,light,.4+.28*sin(i-t*4))
    }
    at(-20,17,.08*wave,1,()=>{
      poly('#386282',22,-14,-8,25,-105,68,-168,75,-105,43,-35,-8)
      poly('#9bc6df',22,-14,-43,31,-168,75,-105,43,-35,-8)
      poly(ice,-168,75,-105,43,-35,-8,-17,-8,-84,38)
      poly('#479abb',-155,72,-48,42,-8,25,-105,68)
    })
    poly(steel,44,-26,110,-94,83,-19)
    poly('#c9faff',44,-26,110,-94,67,-24)
    poly('#ffffff',110,-94,88,-35,82,-34)
    poly(night,69,4,144,-5,121,41,75,38)
    poly(fade(-42,26,'#e9ffff','#87c3e1','#477a9f'),37,-43,87,-35,122,-18,172,-27,146,11,91,5,72,29,53,31,45,0)
    poly('#d2f6ff',87,-35,122,-18,172,-27,141,-9,73,-25)
    poly(steel,149,-17,172,-27,146,11,128,6)
    poly('#305676',38,-34,86,-22,69,-4,55,15)
    poly(ice,35,-36,83,-26,71,-20,52,-24)
    for(let j=0;j<11;j++){
      const x=91+4.9*j
      poly(ice,x,5,x+5,5,x+1,14+(j%3)*3)
    }
    at(73,24,.09+.095*sin(t*2),1,()=>{
      for(let j=0;j<10;j++){
        const x=16+j*5.2
        poly('#adfaff',x,9-j*.35,x+5,8-j*.35,x+4,-1-j*.35-(j%2)*4)
      }
      poly('#99c7dc',-16,9,15,4,70,2,45,21,7,30,-44,31)
      poly('white',-16,9,15,4,70,2,39,9,0,14)
    })
    bloom(64,-17,35,'#00eaff',1);oval(64,-17,6,5,'white');nova(64,-17,9,'white')
    linePath('#edffff',1,[34,-17,111,-17])
    for(const [x,y] of [[-60,-62],[-118,49],[89,-62],[149,8]])nova(x,y,4+2*sin(t*3+x),ice)
  }
  function wreck(t){
    const gold='#ffc16a',red='#ff3e25',ink='#110d21'
    bloom(0,-29,162,red,.88)
    oval(0,-29,75,75,'#ff912a')
    oval(-3,-31,72,72,fade(-107,42,'#210718','#8b1622','#ff7223'))
    for(let i=0;i<16;i++){
      const a=i*tau/16+.07*t
      at(77*cos(a),-29+77*sin(a),a,1,()=>poly('#ffb655bb',0,-2,13+7*sin(i+t),0,0,2))
    }
    at(0,-6+4*sin(1.7*t),-.055+.04*sin(t),1.08,()=>{
      for(let j=-1;j<=1;j++){
        const x=j*59,y=j? -58:-112
        linePath(ink,5,[x,25,x,y])
        linePath(gold,1,[x-2,10,x-2,y])
        poly('#b52322',x,y,x+19,y-5,x+43,y+sin(t*3)*6,x+22,y+4,x+14,y+11,x,y+9)
        const w=j?24:36
        for(let i=0;i<2;i++){
          const top=y+16+i*(j?27:42),b=top+(j?23:38),k=w+i*5
          linePath(ink,4,[x-k-5,top,x+k+5,top])
          linePath(gold,1,[x-k-5,top-2,x+k+5,top-2])
          for(const d of [-1,1])linePath('#e8a05aab',.8,[x,y,x+d*k,top,x+d*k,15])
          const sail=fade(top,b,'#250d24','#53102a','#b22625')
          for(let n=0;n<9;n++){
            const u=x-k+2*k*n/9,v=u+2*k/9,drift=sin(t*2+j)*4
            poly(sail,u,top,v+.6,top,v+drift+1,b-4*cos(n*4),u+drift,b+4*sin(n*6.7))
          }
        }
      }
      oval(0,-42,14,12,'#ffdb93')
      for(const d of [-1,1]){
        poly(ink,d*2,-41,d*11,-46,d*8,-37,d*3,-37)
        linePath(gold,2,[d*18,-28,-d*18,-15])
      }
      poly(gold,-8,-36,8,-36,6,-27,-6,-27)
      poly(ink,-112,-6,-78,9,65,10,125,-20,85,40,44,55,-55,49,-97,28)
      for(let i=0;i<4;i++)linePath(i===0?gold:'#893531',2,[-108+i*7,-2+i*9,-59,17+i*8,64,16+i*9,117-i*8,-12+i*13])
      for(let i=-5;i<=5;i++){
        const x=i*15,y=27-9*(i/5)**2
        bloom(x,y,13,red,.8);seaBox(c,x-3,y-3,6,6,gold)
      }
      poly('#9f3426',-20,14,0,59,20,14,0,3)
      poly(gold,-13,15,0,44,13,15,0,6)
      nova(0,19,10,'white')
    })
    const sway=5*sin(2*t)
    at(0,sway,0,1,()=>{
      // Split coat tails frame the wearer.
      for(const d of [-1,1]){
        const end=d*(85+10*sin(t*3+d))
        poly(ink,d*20,-22,d*49,-16,end,76,d*70,63,d*76,98,d*37,62,d*19,67)
        poly('#ad1c23',d*37,2,end,76,d*51,47,d*59,77,d*25,42)
        linePath(gold,2,[d*45,-13,end,76])
        poly('#28172a',d*5,25,d*35,25,d*44,65,d*18,64)
        poly(ink,d*12,56,d*44,54,d*52,74,d*16,72)
        linePath(gold,3,[d*15,58,d*44,56])
      }
      poly(fade(-36,50,'#521627','#140f20','#420e1d'),-47,-35,47,-35,31,43,-31,43)
      poly('#ffe1ac',-24,-36,22,-36,0,15)
      poly('#dba677',-16,-21,0,-12,13,-21,0,6)
      for(const d of [-1,1]){
        poly('#90162b',d*15,-26,d*45,-48,d*32,-17,d*39,-12,d*4,11)
        linePath(gold,1.8,[d*43,-46,d*30,-18,d*37,-13,d*6,10])
        for(let i=0;i<4;i++)oval(d*(25-2*i),i*9-8,2,2,gold)
      }
      poly('#ad151e',-36,17,36,13,35,29,-35,32)
      poly(gold,-10,17,10,16,10,30,-10,31)
      poly(ink,-6,20,6,20,6,27,-6,27)
      // The captain's gold face, torn scarf, skull tricorn and glowing eye.
      at(0,-54,-.08+.035*sin(t*2),1.85,()=>{
        poly('#ffce78',-15,-14,15,-14,15,12,10,16,-11,16,-15,11)
        poly('#bf682f',-15,-8,-10,9,-2,16,-11,16,-15,11)
        pirateHat(c)
        poly(ink,3,3,13,-1,10,4,5,5)
        poly(ink,-8,8,2,10,12,6,6,12,-2,12)
        linePath('#ffefd0',1,[-3,10,3,11,9,8])
        bloom(8,3,12,'#ff401e',1);nova(8,3,3,'white')
        linePath(gold,1,[-23,-18,0,-11,23,-18])
        poly('#ff3d26',-18,-20,-35,-35,-23,-29,-24,-34,-10,-20)
        oval(-16,9,2,4,gold)
      })
    })
    for(const d of [-1,1]){
      const lift=24+sin(2*t+d)*7
      const hand=lift-17
      at(42*d,sway-21,-d*.42,1,()=>{
        poly(ink,-17,-10,17,-10,20,37,-17,42)
        for(let j=0;j<6;j++)seaBox(c,-16,-6+j*7,33,5,d<0?'#ead9b8':'#973133')
        poly(gold,-21,-9,0,-18,21,-10,18,-2,-18,-2)
        for(let j=-2;j<=2;j++)linePath(gold,2,[j*7,-4,j*7,5])
      })
      at(d*57,hand,0,1,()=>{
        oval(0,0,15,13,ink)
        for(let j=0;j<3;j++)linePath(gold,2,[-9,j*5-5,8,j*5-6])
        bloom(0,0,26,d<0?'#ff8b38':red,.8)
      })
      for(let i=0;i<18;i++){
        const a=i/17,x=d*(57+63*a),y=hand+a*55+43*sin(a*Math.PI)+sin(t*2+i*.2)*4*sin(a*Math.PI)
        c.beginPath();c.ellipse(x,y,6,i%2?2:4,d*cos(a*2.7),0,tau)
        c.strokeStyle=i%2?'#b84b2a':gold;c.lineWidth=1.6;c.stroke()
      }
      at(d*134,lift,d*.35,1,()=>{
        bloom(0,-73,47,red,.78)
        poly(ink,-6,-74,6,-74,4,103,0,119,-5,103)
        linePath(gold,2,[-3,95,-3,-77])
        for(let j=0;j<14;j++)linePath('#bf4328',2,[-5,j*9-33,5,j*9-37])
        poly('#77122b',0,-128,-25,-49,-8,-60,0,-38,8,-60,25,-49)
        poly(gold,0,-128,-25,-49,-4,-74,0,-48,4,-74,25,-49)
        poly(red,0,-119,-6,-78,0,-62,6,-78)
        nova(0,-82,9,'white')
      })
    }
  }
  for(const id of ['megalodon','gasharpoon']){
    const shark=id==='megalodon',h=sceneStyles[id].glow,l=sceneStyles[id].color
    auraScenes[id]=(t,remote,front)=>{
      if(!front){
        bloom(0,-107,209,h,.54)
        for(let i=0;i<9;i++){
          const x=sin(i*12+t*.28)*180
          poly(h+'18',x,-239,x+24,-230,x*.54,40,x*.4,33)
        }
        if(shark){
          at(0,-123,0,1,()=>{
            for(let i=0;i<5;i++)orbit(105+i*6,t*.6+i*2,t*.6+i*2+3.1,i%2?'#b6ffff80':'#08aaff88',1.4)
          })
          at(9*sin(t),-116+9*sin(t*1.65),-.09+.06*sin(t*1.4),1,()=>iceShark(t))
        }else at(0,-128,0,1,()=>wreck(t))
        oval(0,47,158,29,shark?'#003c6f99':'#480719aa')
        at(0,47,0,1,()=>{
          c.scale(1,.21)
          for(let i=0;i<8;i++)orbit(175-i*10,t+i,t+i+5.4,i%2?h:l,2.4)
          for(let i=0;i<24;i++)at(0,0,i*tau/24-t*.3,1,()=>poly(l,138,-3,i%6?151:190,0,138,3))
        })
      }
      for(let j=0;j<(remote?22:64);j++){
        const a=t*.65+j*2.39
        if(front!==(sin(a)>0))continue
        const x=cos(a)*(147+j%7*7),y=55-(j*41+t*(25+j%7*4))%280
        if(shark){
          oval(x,y,1+j%4,1+j%4,'#a5efff65')
          if(j%3===0)nova(x,y,3+2*sin(t*4+j),'white')
        }else{
          bloom(x,y,11,h,.7)
          poly(l,x-1,y,x+3,y-8,x+1,y+2)
        }
      }
      if(front)for(let k=0;k<4;k++){
        c.beginPath();c.ellipse(0,44-k*3,114+k*17,22+k*3,0,.2+t*.55+k,1.9+t*.55+k)
        c.strokeStyle=k%2?l:h;c.lineWidth=2;c.stroke()
      }
    }
  }
})()
