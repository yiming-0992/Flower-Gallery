// Optional particle renderer. Supply your own 960x720 sampling still.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const root=path.join(__dirname,'..')
const i=Number(process.argv[2]),file=process.argv[3]
if(!Number.isInteger(i)||i<0||i>8||!file)throw Error('node tools/render.cjs 0 flower.png [--preview]')
const still=fs.readFileSync(file).toString('base64')
process.chdir(root)
const preview=process.argv.includes('--preview')
;(async()=>{
 const b=await chromium.launch({headless:true,channel:process.env.BROWSER||'chrome'})
 let child
 try{
  const page=await b.newPage({offline:true})
  fs.mkdirSync('work',{recursive:true})
  await page.addScriptTag({path:'film/'+String(i).padStart(2,'0')+'/art.js'})
  await page.evaluate(async s=>{
   const cv=document.createElement('canvas')
   cv.width=1080;cv.height=1920
   const ctx=cv.getContext('2d',{alpha:false})
   const img=new Image()
   img.src='data:image/png;base64,'+s
   await img.decode()
   if(img.width!==960||img.height!==720)throw Error('Use a 960 x 720 PNG')
   init(ctx,1080);prepare(img)
   window.captureFrame=t=>{
    filmFrame(ctx,1080,t,img)
    return cv.toDataURL('image/jpeg',.96).split(',')[1]
   }
  },still)
  const frame=async n=>Buffer.from(await page.evaluate(t=>window.captureFrame(t),n/60),'base64')
  if(preview){fs.writeFileSync('work/preview'+i+'.jpg',await frame(199));return}
  child=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-',
    '-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p',
    '-c:v','libx264','-preset','fast','-crf','16','-colorspace','bt709','work/intro'+i+'.mp4'],{stdio:['pipe','ignore','inherit']})
  const result=once(child,'close')
  for(let n=0;n<240;n++){
   if(!child.stdin.write(await frame(n)))await once(child.stdin,'drain')
  }
  child.stdin.end()
  if((await result)[0])throw Error('FFmpeg failed')
 }finally{
  if(child&&child.exitCode===null)child.kill()
  await b.close()
 }
})().catch(err=>{console.error(err);process.exitCode=1})
