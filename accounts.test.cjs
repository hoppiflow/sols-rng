const assert=require('node:assert/strict')
const {Readable}=require('node:stream')
const {randomBytes}=require('node:crypto')
const rows=[]
async function memory(filter,change,insert){
  if(insert){
    if(rows.some(r=>r.login===change.login))return null
    rows.push(structuredClone(change))
  }
  const row=rows.find(r=>Object.entries(filter).every(([k,v])=>r[k]===v))
  if(row)return structuredClone(Object.assign(row,change))
}
const handle=require('./accounts.cjs')(memory)
const name='Test'+randomBytes(5).toString('hex')
const password=randomBytes(16).toString('hex')
const snapshot={identity:randomBytes(32).toString('hex'),game:{rolls:25000,inventory:{memory:1},gear:{base:41},wallet:{gold:700},inventoryData:{freeOblivion:true},fishing:{points:23},wardrobe:{owned:['010']}}}
function device(){
  let cookie=''
  return async(action,fields={},expected=200)=>{
    const headers={'content-type':'application/json','x-orbit':'1',cookie}
    if(action==='watch'){
      const res=new (require('node:events').EventEmitter)()
      const messages=[]
      res.writeHead=()=>res
      res.write=msg=>messages.push(msg)
      res.end=msg=>{messages.push(msg);res.emit('close')}
      await handle({method:'GET',headers:{cookie,accept:'text/event-stream'}},res)
      return messages
    }
    const body=JSON.stringify({name,password,action,...fields})
    let status,result
    const req=Readable.from([body])
    Object.assign(req,{method:'POST',headers,socket:{remoteAddress:'localhost'}})
    await handle(req,{setHeader(k,v){cookie=v.split(';')[0]},writeHead(s){status=s;return this},end(v){result=JSON.parse(v)}})
    assert.equal(status,expected,action)
    return result
  }
}
async function test(){
  const a=device(),b=device()
  const first=await a('register',{snapshot})
  await b('register',{snapshot},409)
  await b('login',{password:'incorrect-password'},401)
  const updated=structuredClone(snapshot)
  updated.game.rolls++
  const saved=await a('save',{version:first.version,snapshot:updated})
  await a('save',{version:first.version,snapshot},409)
  const firstStream=await a('watch')
  assert.match(firstStream[0],/connected/)
  const second=await b('login')
  assert.match(firstStream.at(-1),/revoked/)
  assert.match((await a('watch'))[0],/revoked/)
  const activeStream=await b('watch')
  assert.match(activeStream[0],/connected/)
  assert.deepEqual(second.snapshot,updated)
  await a('save',{version:saved.version,snapshot:updated},401)
  const reset=await a('recover',{code:first.recovery,password:password+'2'})
  assert.match(activeStream.at(-1),/revoked/)
  assert.notEqual(reset.recovery,first.recovery)
  await b('recover',{code:first.recovery},401)
  await b('login',{},401)
  await a('logout',{version:reset.version})
  await a('resume',{},401)
  assert.deepEqual((await b('login',{password:password+'2'})).snapshot,updated)
  assert.deepEqual(rows[0].original,snapshot)
  console.log('PASS migration, second device, stale write, rotation, logout')
}
test().catch(e=>{console.error(e);process.exitCode=1})
