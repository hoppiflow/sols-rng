// Normalized ground coordinates, used both by the room server and by file:// play.
class CoinField {
  constructor(now=Date.now(),random=Math.random){
    this.random=random
    this.coins=[]
    this.serial=0
    this.revision=0
    for(let i=0;i<4;i++)this.spawn([])
    this.next=now+8000
  }
  spawn(players){
    if(this.coins.length>=8)return
    for(let attempt=0;attempt<32;attempt++){
      const x=.135+this.random()*.73,y=.46+this.random()*.293
      // Leave space for the stalls, spawn areas and HUD.
      if(y<.52&&(Math.abs(x-.245)<.1||Math.abs(x-.72)<.1))continue
      if(x>.77&&Math.abs(y-.58)<.11)continue
      if(Math.abs(x-.5)<.087&&Math.abs(y-.57)<.085)continue
      if(this.coins.some(c=>Math.hypot((c.x-x)*1.5,c.y-y)<.135))continue
      if(players.some(p=>Math.hypot((p.x-x)*1.5,p.y-y)<.095))continue
      this.coins.push({id:++this.serial,x,y})
      this.revision++
      return
    }
  }
  tick(now,players){
    if(now<this.next)return
    this.spawn(players)
    this.next=now+8000
  }
  collect(x,y,width,height){
    // Take at most one per contact, even at small viewport sizes.
    const index=this.coins.findIndex(c=>Math.hypot((c.x-x)*width,(c.y-y)*height)<32)
    if(index<0)return null
    this.revision++
    return this.coins.splice(index,1)[0]
  }
}
if(typeof module!=='undefined')module.exports=CoinField
