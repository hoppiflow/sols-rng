const fs=require('node:fs/promises')
const os=require('node:os')
const path=require('node:path')
const {spawn,execFile}=require('node:child_process')
const run=require('node:util').promisify(execFile)
const commit='aa2368a6878a867fe63247ee2adf2fde3dfe22be'
async function compile(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'sf3-'))
  const res=await fetch('https://codeload.github.com/official-stockfish/Stockfish/tar.gz/'+commit,{signal:AbortSignal.timeout(30000)})
  if(!res.ok)throw Error('Stockfish download '+res.status)
  const data=Buffer.from(await res.arrayBuffer())
  if(require('node:crypto').createHash('sha256').update(data).digest('hex')!=='0ab5ed323530bd6efdd7b3208fc1bfafa8d0b703302f105f4bfd662a140daf09')throw Error('Unexpected Stockfish source')
  await fs.writeFile(path.join(dir,'source.tgz'),data)
  await run('tar',['-xzf','source.tgz'],{cwd:dir})
  const cwd=path.join(dir,'Stockfish-'+commit,'src')
  const files=(await fs.readdir(cwd)).filter(f=>f.endsWith('.cpp'))
  const exe=path.join(dir,'stockfish3')
  await run('g++',['-std=gnu++11','-O2','-DNDEBUG','-DIS_64BIT','-pthread','-include','cstdint','-include','cstdlib','-include','cstring',...files,'-o',exe],{cwd,timeout:180000})
  return exe
}
let engine,building,worker,current,ready=false
const queue=[]
const cache=new Map()
function pump(){
  if(current||!ready||!worker)return
  while(queue.length){
    const job=queue.shift()
    if(job.res.destroyed)continue
    if(cache.has(job.position)){job.reply(200,cache.get(job.position));continue}
    current=job
    const p=worker
    job.timer=setTimeout(()=>p.kill('SIGKILL'),5000)
    p.stdin.write('position startpos moves '+job.position+'\ngo movetime 200\n')
    return
  }
}
function start(){
  if(worker)return
  const p=worker=spawn(engine,[],{stdio:['pipe','pipe','ignore']})
  const timeout=setTimeout(()=>p.kill('SIGKILL'),12000)
  let name='Stockfish 3'
  p.stdin.on('error',()=>p.kill())
  p.on('error',()=>{})
  require('node:readline').createInterface({input:p.stdout}).on('line',line=>{
    if(worker!==p)return
    if(line.startsWith('Stockfish '))name=line.slice(0,80)
    if(line==='uciok')p.stdin.write('setoption name Threads value 1\nsetoption name Hash value 32\nisready\n')
    if(line==='readyok'){clearTimeout(timeout);ready=true;pump()}
    if(!current||!line.startsWith('bestmove '))return
    const job=current
    current=null
    clearTimeout(job.timer)
    const m=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/)
    if(m){
      const result={move:m[1],engine:name}
      if(cache.size>=1024)cache.delete(cache.keys().next().value)
      cache.set(job.position,result)
      if(!job.res.destroyed)job.reply(200,result)
    }else if(!job.res.destroyed)job.reply(400)
    pump()
  })
  p.on('close',()=>{
    clearTimeout(timeout)
    worker=null;ready=false
    if(current){
      clearTimeout(current.timer)
      if(!current.res.destroyed)current.reply(503)
      current=null
    }
    if(queue.length)setTimeout(start,250)
  })
  p.stdin.write('uci\n')
}
function prepare(){
  if(!building)building=compile().then(file=>{engine=file;start();console.log('Stockfish 3 ready')}).catch(e=>{
    console.error('Stockfish 3 build failed',String(e.stderr||e.message).slice(0,1200))
    setTimeout(()=>{building=null},60000).unref()
  })
}
if(process.env.RENDER)prepare()

module.exports=async function chess(req,res){
  const reply=(status,data={})=>res.writeHead(status,{'Content-Type':'application/json'}).end(JSON.stringify(data))
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(400)
  let moves
  try{
    let raw=''
    for await(const chunk of req){raw+=chunk;if(raw.length>6000)return reply(413)}
    moves=JSON.parse(raw).moves
    if(!Array.isArray(moves)||moves.length>600||moves.length%2!==1||moves.some(m=>typeof m!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m)))return reply(400)
  }catch{return reply(400)}
  if(!engine){prepare();return reply(503)}
  const position=moves.join(' ')
  if(cache.has(position))return reply(200,cache.get(position))
  if(queue.length>=20)return reply(429)
  queue.push({position,res,reply})
  start()
  pump()
}
