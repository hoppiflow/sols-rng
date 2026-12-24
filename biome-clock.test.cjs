const assert=require('node:assert/strict')
const {roomBiomeClock}=require('./biome-clock.js')
const created=1798300859876
const clock=roomBiomeClock(created,427)
const at=s=>clock.at(created+s*1000)
assert.equal(at(0).remaining,60)
assert.equal(at(59.999).remaining,1)
const {biomeCommand}=require('./biome-clock.js')
const sibling=roomBiomeClock(created,427)
for(const name of ['Normal','Windy','Snowy','Rainy','Starfall','Hell','Corruption','Null','Heaven','Glitched','Dreamspace','Kyberspace']){
  const duration=name==='Dreamspace'?192:name==='Kyberspace'?300:60
  const event=biomeCommand(name.toLowerCase(),created)
  clock.setOverride(event)
  assert.deepEqual(at(0),{name,remaining:duration})
  assert.equal(clock.odds(created),name==='Kyberspace'?1000000:10000000)
  assert.equal(at(duration-1).remaining,1)
  assert.deepEqual(at(duration),sibling.at(created+duration*1000))
}
clock.setOverride(biomeCommand('reset',created))
assert.equal(biomeCommand('unknown',created),undefined)
assert.equal(at(60).remaining,60)
const seen=new Set()
for(let s=0;s<4000000;){
  const state=at(s)
  const {name,remaining}=state
  const length={Dreamspace:192,Glitched:60,Kyberspace:300}[name]||60
  assert.equal(remaining,length)
  assert.equal(clock.odds(created+s*1000),name==='Kyberspace'?1000000:10000000)
  if(!seen.has(name)){
    const late=roomBiomeClock(created,427)
    assert.deepEqual(late.at(created+(s+17)*1000),at(s+17))
    assert.equal(at(s+remaining-1).remaining,1)
    seen.add(name)
  }
  // Dreamspace can start in a regular biome at any second.
  if(!name){
    for(let i=1;i<length;i++){
      if(at(s+i).name){s+=i;break}
      if(i===length-1)s+=length
    }
  }else s+=length
  if(seen.size===4)break
}
assert.equal(seen.size,4)
assert.equal(at(0).remaining,60)
console.log('PASS room timers, late join, rewind and chess odds')
