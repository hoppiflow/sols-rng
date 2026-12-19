/* Sunset cove. Cache the distant shore and sand, animate only the water and dock. */
const coveScene=(()=>{
  const backdrop=document.createElement('canvas'),tau=Math.PI*2
  const {sin,cos}=Math
  let g,w,h,u
  function layout(){
    w=canvas.width;h=canvas.height
    u=Math.max(.56,Math.min(w/1060,h/670,1.8))
  }
  function box(c,x,y,width,height){g.fillStyle=c;g.fillRect(x,y,width,height)}
  function oval(c,x,y,a,b){
    g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fillStyle=c;g.fill()
  }
  function poly(c,...p){
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.closePath();g.fillStyle=c;g.fill()
  }
  function line(c,size,...p){
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.strokeStyle=c;g.lineWidth=size;g.stroke()
  }
  function grad(y,b,...colors){
    const brush=g.createLinearGradient(0,y,0,b)
    colors.forEach((v,i)=>brush.addColorStop(i/(colors.length-1),v))
    return brush
  }
  const shore=x=>h*(.665-.053*cos(x/w*7)+.018*sin(x/w*13))
  function palm(x,y,s){
    g.save();g.translate(x,y);g.scale(s,Math.abs(s))
    oval('#94544b47',5,0,55,9)
    poly('#623f42',-12,0,1,-108,40,-211,54,-211,20,-105,13,0)
    poly('#ba7051',3,0,12,-107,50,-211,55,-211,20,-105,13,0)
    for(let i=0;i<8;i++){
      const X=i*2+Math.max(0,i-4)*8,Y=-i*25
      line('#462d3a',4,X-9,Y,X+11,Y+3)
    }
    g.translate(45,-208)
    for(let i=0;i<8;i++){
      g.save();g.scale(i%2?-1:1,1);g.rotate(-1.22+Math.floor(i/2)*.61)
      const length=112+sin(i*8)*28
      poly(i%3?'#124e4e':'#116059',0,0,31,-24,67,-22,length,32,70,6,56,-8,61,6,29,-5,37,7)
      poly('#278368',0,0,31,-24,67,-22,length,32,61,-13,36,-15)
      g.restore()
    }
    oval('#503239',-5,6,10,12);oval('#74433c',11,10,9,10)
    g.restore()
  }
  function paint(){
    backdrop.width=w;backdrop.height=h;g=backdrop.getContext('2d')
    let seed=910
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const horizon=.244*h,sun=.68*w
    box(grad(0,horizon,'#352f6d','#ba6088','#ff9a79','#ffd881'),0,0,w,horizon+1)
    const glow=g.createRadialGradient(sun,h*.19,0,sun,h*.19,150*u)
    glow.addColorStop(0,'#ffe896');glow.addColorStop(1,'#ffb05400')
    box(glow,0,0,w,horizon)
    oval('#fff1ba',sun,.204*h,.066*h,.066*h)
    for(let i=0;i<18;i++){
      const x=random()*w,y=random()*horizon*.85
      for(let j=0;j<4;j++)box('#ffdeae38',x-24*j*u,y+j*4*u,random()*100*u,4*u)
    }
    for(let j=0;j<2;j++){
      for(let i=0;i<2;i++){
        g.save();g.translate(i?w:0,horizon);g.scale(i?-1:1,1)
        const size=w*(i?.27:.49)*(j?.68:1)
        for(let x=0;x<size;x+=9){
          const height=h*(1-x/size)*(.087+.04*sin(x*.05+j)+.024*random())*(j?.7:1)
          box(j?'#334265':'#804e73',x,-height,10,height+1)
        }
        g.restore()
      }
    }
    g.save();g.translate(w*.82,horizon);g.scale(u,u)
    poly('#eee0c5',-14,0,-8,-72,8,-72,14,0)
    poly('#98424f',-12,-19,-10,-38,10,-38,12,-19)
    box('#2c2947',-12,-76,24,7);box('#fff29c',-8,-89,16,13)
    poly('#362a46',-14,-89,0,-100,14,-89)
    poly('#ffea8d30',-8,-85,-188,-107,-188,-61,-8,-77)
    g.restore()
    box(grad(horizon,h*.78,'#59628c','#125976','#087d8e','#25b5bb','#9adbc3'),0,horizon,w,h-horizon)
    for(let i=0;i<580;i++){
      let x=random()*w,y=horizon+random()*h*.5
      box(i%2?'#91fcf62b':'#0738682b',x,y,(3+random()*35)*u,u*1.6)
    }
    box(grad(h*.6,h,'#f3c27b','#da895e','#754552'),0,h*.76,w,h*.24)
    const sand=grad(h*.59,h,'#f3c27b','#da895e','#754552')
    for(let x=0;x<w;x+=2){
      const y=shore(x)
      box('#ffd698',x,y,2,18*u)
      box(sand,x,y+13*u,2,h-y)
    }
    for(let i=0;i<400;i++){
      const x=random()*w,y=shore(x)+random()*h*.42+8
      oval(i%2?'#7131433d':'#fff1c14d',x,y,(1+random()*4)*u,1.3*u)
      if(i%42===0){
        g.save();g.translate(x,y);g.scale(u,u*.7);g.rotate(i)
        for(let j=0;j<5;j++){poly('#d95040',-3,0,0,-12,4,0);g.rotate(tau/5)}
        oval('#ffb067',0,0,3,3);g.restore()
      }
    }
    palm(w*.025,h*.73,u*.96);palm(w*.96,h*.724,-u*1.24)
    palm(w*.9,h*.76,-u*.66)
  }
  function dock(t){
    const x=w*.36,y=h*.48,width=135*u,end=h*.77
    g.save();g.translate(x,y)
    const height=end-y,n=Math.ceil(height/(17*u)),step=height/n
    box('#18314666',-width*.5+7,4,width+6,height+8)
    box('#412a38',-width*.5,0,width,height)
    for(let i=0;i<n;i++){
      const v=i*step,left=-width*.5+sin(i*5)*1.5
      box(i%3===0?'#ab5e40':'#c27747',left,v,width,step-1)
      box('#f1aa66',left,v,width,2)
      box('#82403077',left+width*(.23+.16*sin(i)),v+step*.5,width*.38,1.6)
      for(const sign of [-1,1])oval('#53313b',sign*width*.42,v+step*.5,1.8*u,1.8*u)
    }
    for(const sign of [-1,1]){
      const a=sign*width*.49
      for(let i=0;i<4;i++){
        const v=height*i/3
        if(i)line('#563339',4*u,a,v-height/3-30*u,a+sign*7*u,v-height/6-13*u,a,v-30*u)
        box('#673c39',a-7*u,v-38*u,14*u,41*u)
        box('#bd7447',a-6*u,v-38*u,5*u,41*u)
        oval('#f5b871',a,v-38*u,7*u,4*u)
        box('#ffce8b',a-8*u,v-29*u,16*u,5*u)
      }
    }
    g.restore()
    const foot=h*.52,dx=w*.6-x,dy=h*.43-foot+sin(t*3)*3
    g.save();g.translate(x,foot);g.scale(u,u)
    oval('#44253980',0,1,25,6)
    for(const s of [-1,1]){
      box('#23344b',s*9-6,-23,12,23)
      box('#4b2d35',s*9-8,-6,16,7)
      box('#ffc492',s*22-5,-31,10,11)
      box('#ed7640',s*22-6,-46,12,16)
    }
    box('#1b5b67',-16,-47,32,29)
    for(const s of [-1,1])box('#ff9f3c',s*10-5,-47,10,27)
    box('#f8ae7a',-15,-69,30,24)
    for(const s of [-1,1])box('#392837',s*7-2,-61,4,6)
    box('#fff3d3',-13,-51,26,6);box('#fff3d3',-8,-45,16,6)
    box('#a96131',-25,-71,50,5);box('#ffd079',-27,-75,54,6)
    box('#f4ba50',-15,-88,30,14);box('#aa4342',-15,-79,30,5)
    line('#301d35',5,19,-18,58,-80,83,-91)
    line('#f4cb84',2,19,-19,58,-81,83,-92)
    line('#fffde5bc',1,83,-91,dx/u,dy/u)
    g.restore()
    oval('#ff644a',x+dx,foot+dy,5*u,7*u)
    oval('#fff7cf',x+dx,foot+dy-4*u,5*u,3*u)
  }
  function label(x,y,text,color){
    g.font='bold '+Math.max(11,14*u)+'px Goldman'
    const a=g.measureText(text).width/2+10
    box('#102037ed',x-a,y-13,a*2,26)
    box(color,x-a,y+11,a*2,2)
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=color
    g.fillText(text,x,y)
  }
  function draw(){
    layout()
    if(backdrop.width!==w||backdrop.height!==h||!backdrop.ready){paint();backdrop.ready=true}
    g=ctx;g.save();g.drawImage(backdrop,0,0)
    const t=performance.now()/1000
    for(let i=0;i<54;i++){
      const f=i/54
      box('#ffdc8777',w*.68+sin(i*73+t*.7)*w*(.023+f*.08),h*(.245+.341*f),u*(14+10*sin(t*3+i)),2*u)
    }
    for(let i=0;i<16;i++){
      const s=i%2?1:-1
      const x=((.32+i*.136+t*(.016+.002*(i%4)))%1)*w
      const y=h*(.34+.22*(.5+.5*sin(i*43+t*.41)))
      g.save();g.translate(s>0?x:w-x,y);g.scale(s*u,u)
      oval('#043d57a6',0,0,10,4)
      const v=sin(i+t*8)*3
      poly('#043d57a6',-8,0,-16,-5+v,-16,5+v)
      g.restore()
    }
    for(let i=0;i<2;i++){
      g.beginPath()
      for(let x=0;x<w+6;x+=5){
        g.lineTo(x,shore(x)+u*(6*sin(t*1.4+x*.02)+2*sin(t*3+x*.07)-i*13))
      }
      g.strokeStyle=i?'#b8f5e770':'#fff3d4dd';g.lineWidth=i?2:5*u;g.stroke()
    }
    for(let i=0;i<3;i++){
      const phase=(t*.55+i/3)%1
      g.globalAlpha=1-phase;g.beginPath()
      g.ellipse(w*.6,h*.43,(10+phase*58)*u,(6+phase*19)*u,0,0,tau)
      g.strokeStyle='#e7fff9';g.lineWidth=2;g.stroke()
    }
    g.globalAlpha=1
    dock(t)
    label(w*.36,h*.52-109*u,'Finn','#ffdc90')
    label(w*.6,h*.43-36*u+sin(t*2)*2,'Fish here','#8dfdec')
    g.restore()
  }
  function click(x,y){
    layout()
    if((Math.abs(x-.36*w)<=72*u&&y>=Math.min(h*.48-40*u,h*.52-109*u-15)&&y<=h*.77+6)||
       (Math.abs(x-.6*w)<=Math.max(47,70*u)&&y>=h*.43-36*u-18&&y<=h*.43+30*u)){
      openFishing()
      return true
    }
    return false
  }
  return {draw,click}
})()
function drawCove(){coveScene.draw()}
function handleCoveClick(x,y){return coveScene.click(x,y)}
