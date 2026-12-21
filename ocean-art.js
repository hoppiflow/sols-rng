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
  for(const id of ['megalodon','gasharpoon']){
    const shark=id==='megalodon',h=sceneStyles[id].glow,l=sceneStyles[id].color
    auraScenes[id]=(t,remote,front)=>{
      const c=ctx
      if(!front){
        for(let i=0;i<(remote?6:20);i++){
          const a=t*.22+i*2.4,r=146+19*Math.sin(i+t)
          const x=r*Math.cos(a),y=-95+127*Math.sin(a)
          seaPoly(c,h+'21',x,y,x+Math.cos(a+.8)*28,y+Math.sin(a+.8)*28,0,-103)
          bloom(x,y,48,h,.31)
          if(!shark)nova(x,y,5,l)
        }
        bloom(0,-89,213,h,.69)
        for(let j=0;j<8;j++){
          c.save();c.translate(0,51);c.scale(1,.23);orbit(178-j*11,t+j,t+j+5.25,j%2?h:l,2);c.restore()
        }
        seaAt(c,0,-118+Math.sin(t*1.6)*8,0,1,()=>{
          for(let j=0;j<3;j++)orbit(108+j*7,t+j*2,t+j*2+4,h,2)
          if(shark){
            seaPoly(c,'#0e5773',-85,-45,0,-119,85,-45,181,13,70,37,0,95,-70,37,-181,13)
            seaPoly(c,'#223749',-95,-36,0,-92,95,-36,77,30,0,98,-77,30)
            seaOval(c,0,17,74,68,'#abd9d9');seaOval(c,0,17,67,61,'#420f2a')
            seaOval(c,0,16,53,49,'#03081b')
            for(let k=0;k<8;k++){
              const r=8+(t*22+k*6)%38
              orbit(r,t+k,t+k+3,'#2677959e',1)
            }
            bloom(0,16,40,h,.68);nova(0,16,9,l)
            for(const d of [-1,1]){
              seaPoly(c,'#082944',d*89,2,d*133,23,d*81,68,d*66,34)
              linePath('#77efffb0',2,[0,-93,d*84,-45,d*124,6,d*177,13])
              linePath('#95ffff',1,[d*45,-48,d*68,-39,d*78,-45])
            }
            for(let j=0;j<32;j++){
              const a=j*tau/32
              seaAt(c,66*Math.cos(a),17+60*Math.sin(a),a,1,()=>{
                seaPoly(c,'#f6fffa',2,-6,2,6,-15-j%3*3,0)
              })
            }
            for(const d of [-1,1]){
              bloom(d*65,-39,22,l);nova(d*65,-39,9,'white')
              for(let j=0;j<4;j++)linePath(h,2,[d*(82+j*12),-21,d*(94+j*13),1])
            }
          }else{
            for(let j=0;j<22;j++){
              const a=j*tau/22+t*.12
              linePath(j%2?h:l,2,[54*Math.cos(a),54*Math.sin(a),118*Math.cos(a),118*Math.sin(a)])
            }
            seaOval(c,0,0,84,84,'#291324')
            for(let k=0;k<3;k++)orbit(86+4*k,t+k*2,t+1.9+k*2,l,1.5)
            for(let k=0;k<12;k++){
              const a=k*tau/12+t*.3
              const x=77*Math.cos(a),y=77*Math.sin(a)
              bloom(x,y,25,h,.51);nova(x,y,k%3?4:9,l)
            }
            for(const d of [-1,1])seaAt(c,d*66,0,d*.63,1,()=>{
              seaBox(c,-4,-89,8,210,'#bb763e');seaPoly(c,l,-18,-60,0,-132,18,-60,1,-75)
              bloom(0,-103,26,h)
            })
            seaAt(c,0,0,0,1.48,()=>seaCaptain(c,t))
          }
        })
      }
      if(front)for(let k=0;k<5;k++){
        c.beginPath();c.ellipse(0,47-k*4,120+k*14,22+k*3,0,.2+t*.25+k,2+t*.25+k)
        c.strokeStyle=k%2?l:h;c.lineWidth=2;c.stroke()
      }
      for(let j=0;j<(remote?16:56);j++){
        const a=t*.95+j*2.39
        if(front!==(Math.sin(a)>0))continue
        const x=Math.cos(a)*(143+j%6*8),y=50-(j*41+t*42)%260
        if(shark&&j%9===0)drawSeaFish(c,{type:'shark',size:32,seed:j},x,y,t,h)
        else if(shark){seaOval(c,x,y,3,3,'#80eaff80');nova(x,y,2,l)}
        else{bloom(x,y,16,h,.65);nova(x,y,4,l)}
      }
      if(!shark)for(const d of [-1,1])for(let i=0;i<18;i++){
        const a=t+d+i*.14
        if(front!==(Math.sin(a)>0))continue
        c.beginPath();c.ellipse(d*(86+i*5),-179+i*12+sinWave(a),7,4,i%2?1.1:.25,0,tau)
        c.lineWidth=2;c.strokeStyle=i%2?l:h;c.stroke()
      }
    }
  }
  function sinWave(a){return 12*Math.sin(a)}
})()
