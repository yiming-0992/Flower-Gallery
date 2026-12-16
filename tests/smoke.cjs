const {chromium}=require('playwright'),fs=require('fs'),url=require('url'),path=require('path'),crypto=require('crypto')
const where=n=>url.pathToFileURL(path.resolve(n)).href
const wait=t=>new Promise(r=>setTimeout(r,t))
const target=path.resolve(process.argv.slice(2).find(x=>x.endsWith('.html'))||path.join(__dirname,'../index.html'))
const doc=fs.readFileSync(target)
const marker=Buffer.from('<script>const items=')
const start=doc.indexOf(marker)+marker.length
const spec=JSON.parse(doc.subarray(start,doc.indexOf('];',start)+1).toString('utf8'))
const catalog=require('../src/flowers.json')
for(let [i,row] of spec.entries())row.hash=catalog[i].hash
const edge=process.argv.includes('edge')
;(async()=>{
const b=await chromium.launch({headless:true,channel:edge?'msedge':'chrome',args:['--disable-background-networking']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true,offline:true})
 let errors=[]
 p.on('pageerror',e=>{errors.push(e.message.slice(0,200)); console.log('Error',errors.at(-1))})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,140))})
 const shot=async name=>{
  if(process.env.SHOTS){
   fs.mkdirSync(process.env.SHOTS,{recursive:true})
   await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:94})
  }
 }
 let started=Date.now()

const assert=require('assert/strict')
p.setDefaultTimeout(9000)
if(edge){await p.emulateMedia({reducedMotion:'reduce'});await p.setViewportSize({width:390,height:844})}
await p.goto(where(target),{timeout:60000})
console.log('offline',edge?'Edge':'Chrome',Date.now()-started)
await wait(edge?140:1150);if(!edge)await shot('gallery')
async function playing(i,k){
 await p.waitForFunction(([i,k])=>!busy&&index===i&&cut===k&&film.readyState>=2&&!film.paused&&film.currentTime>.04,[i,k])
 const state=await p.evaluate(()=>[film.videoWidth,film.videoHeight,film.duration,film.muted,$('flowerName').textContent])
 assert(Math.abs(state[2]-spec[i].dur[k])<.06);state[2]=spec[i].dur[k];assert.deepEqual(state,[1080,1920,spec[i].dur[k],false,spec[i].name])
}
async function download(i,k){
 const event=p.waitForEvent('download')
 await p.click('#download')
 const dl=await event
 const filename=dl.suggestedFilename()
 assert(filename.startsWith(spec[i].name)&&filename.endsWith('.mp4')&&filename.includes(k?'纯花语':'完整版'),filename)
 const hash=crypto.createHash('sha256')
 for await(const chunk of await dl.createReadStream())hash.update(chunk)
 assert.equal(hash.digest('hex'),spec[i].hash[k])
 await dl.delete()
}
for(let i=0;i<9;i++){
 if(edge&&i>0)await p.click('#next')
 else await p.locator('.gift').nth(i).click()
 await playing(i,0)
 if(i===0){
  await p.click('#top .sound');assert(await p.evaluate(()=>film.muted));await p.click('#top .sound')
  await p.click('#pause');assert(await p.evaluate(()=>film.paused));await p.click('#pause')
  await p.evaluate(()=>{film.currentTime=film.duration-items[index].dur[1]-.32})
  await p.waitForFunction(()=>film.currentTime>film.duration-items[index].dur[1]+.65)
  await shot(edge?'mobile-full':'watch')
 }
 await download(i,0)
 await p.click('#only');await playing(i,1);await download(i,1)
 if(i===2)await p.evaluate(async()=>{film.pause();film.currentTime=1.14;await new Promise(r=>film.addEventListener('seeked',r,{once:true}))})
 if(i===2)await shot(edge?'mobile-pure':'pure')
 if(i===2)await p.evaluate(()=>film.play())
 if(i===6){
  await p.evaluate(()=>film.currentTime=film.duration-.15)
  await p.waitForFunction(()=>film.ended&&!$('replay').hidden);await p.click('#replay');await playing(i,1)
 }
 if(edge){await p.click('#full');await playing(i,0)}
 if(!edge||i===8){await p.click('#return');await p.waitForFunction(()=>!busy&&!home.hidden&&screenEl.hidden)}
 console.log(i,'both verified',Date.now()-started)
}
await p.click('#shuffle')
await p.waitForFunction(()=>!busy&&index>=0&&!film.paused)
await p.click('#prev');await p.waitForFunction(()=>!busy)
await p.keyboard.press('Escape')
await p.waitForFunction(()=>!busy&&!home.hidden&&screenEl.hidden)
console.log('PASS',Date.now()-started)
if(errors.length)throw Error('page errors')
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,390));process.exitCode=1})