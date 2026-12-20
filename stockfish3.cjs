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
let engine,building,busy=false
function prepare(){
  if(!building)building=compile().then(file=>{engine=file;console.log('Stockfish 3 ready')}).catch(e=>{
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
  if(busy)return reply(429)
  busy=true
  const p=spawn(engine,[],{stdio:['pipe','pipe','ignore']})
  const timer=setTimeout(()=>p.kill('SIGKILL'),10000)
  let output=''
  p.stdin.on('error',()=>{})
  p.on('error',()=>{})
  res.on('close',()=>p.kill())
  p.stdout.on('data',chunk=>{
    output+=chunk
    const m=output.match(/bestmove ([a-h][1-8][a-h][1-8][qrbn]?)\s/)
    if(m&&!res.writableEnded){
      reply(200,{move:m[1],engine:output.split('\n')[0].slice(0,80)})
      p.kill()
    }
  })
  p.on('close',()=>{
    clearTimeout(timer);busy=false
    if(!res.writableEnded)reply(502)
  })
  p.stdin.write('uci\nsetoption name Threads value 1\nsetoption name Hash value 32\nisready\nposition startpos moves '+moves.join(' ')+'\ngo movetime 2000\n')
}
