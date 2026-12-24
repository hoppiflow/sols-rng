const assert=require('node:assert/strict')
const {Readable}=require('node:stream')
const {randomBytes}=require('node:crypto')
const rows=[]
async function memory(filter,change,insert){
  if(insert){
    if(rows.some(r=>r.login===change.login))return null
    rows.push(structuredClone(change))
    return structuredClone(change)
  }
  const row=rows.find(r=>Object.entries(filter).every(([k,v])=>r[k]===v))
  if(row)return structuredClone(Object.assign(row,change))
}
const ownerIdentity=randomBytes(32).toString('hex')
const messages=[]
const handle=require('./accounts.cjs')(memory,require('node:crypto').createHash('sha256').update(ownerIdentity).digest('hex'),async(method,args)=>{
  assert.equal(method,'orbit_feedback')
  if(args.kind_arg==='inbox')return {letters:messages}
  messages.push(args.message_arg)
  return {sent:true}
})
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
    await handle(req,{setHeader(k,v){cookie=v.split(';')[0]},writeHead(s){status=s;return this},end(v){result=JSON.parse(v)}},
      (data,send)=>send(200,{biome:data.biome}))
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
  const owner=device(),other=device()
  await owner('inspect',{name},401)
  await a('inbox',{},403)
  await a('feedback',{kind:'inbox',message:'test'},400)
  const blocked=device()
  await blocked('register',{name:'Mydgjy',snapshot})
  await blocked('inspect',{name},403)
  await blocked('inspect',{name:'Mydgjy'})
  assert.equal((await a('inspect',{name:'Mydgjy'})).name,'Mydgjy')
  const ownerSave=structuredClone({...snapshot,identity:ownerIdentity})
  ownerSave.game.wardrobe.worn=[20,20,20,20]
  await owner('register',{name:'Hoppi',snapshot:ownerSave})
  await a('biome',{name:'Hoppi',biome:'Hell'},403)
  assert.equal((await owner('biome',{biome:'Hell'})).biome,'Hell')
  assert.equal((await owner('save',{version:1,snapshot:ownerSave})).canInspect,true)
  await a('feedback',{kind:'suggestion',message:'  New biome  '})
  await blocked('feedback',{kind:'complaint',message:'Check roll count'})
  assert.deepEqual((await owner('inbox')).letters,['New biome','Check roll count'])
  const before=structuredClone(rows)
  const view=await owner('inspect',{name})
  assert.deepEqual(rows,before)
  assert.deepEqual(view.auras,[['memory',1]])
  assert.equal(view.fp,23)
  assert.equal(view.gold,700)
  assert.deepEqual(view.clothes,['010'])
  assert.ok(!JSON.stringify(view).includes(snapshot.identity))
  assert.ok(!['session','pass','recovery','identity','snapshot','settings','profile'].some(k=>k in view))
  await owner('inspect',{name:'Absent'},404)
  const pass=(await owner('watch')).join('').match(/event: wardrobe\ndata: ([a-f0-9]+)/)[1]
  assert.equal(handle.ownerOutfit(pass),true)
  const restored=await other('login',{name:'Hoppi'})
  assert.deepEqual(restored.snapshot.game.wardrobe.worn,[20,20,20,20])
  assert.equal(handle.ownerOutfit(pass),false)
  await owner('inspect',{name},401)
  assert.deepEqual(await other('inspect',{name}),view)
  const firstStream=await a('watch')
  assert.doesNotMatch(firstStream.join(''),/event: wardrobe/)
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
  console.log('PASS migration, second device, stale write, rotation, logout, read-only inventory access')
}
test().catch(e=>{console.error(e);process.exitCode=1})
