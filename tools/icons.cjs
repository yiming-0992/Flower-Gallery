const {chromium}=require('playwright')
const fs=require('fs'),spec=require('../src/flowers.json')
process.chdir(require('node:path').join(__dirname,'..'))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(let [i,{name}] of spec.entries()){
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(e.message))
 await p.addScriptTag({path:'film/'+String(i).padStart(2,'0')+'/art.js'})
 const item=await p.evaluate((i)=>{
  const c=document.createElement('canvas');c.width=1080;c.height=1920
  let r=c.getContext('2d');init(r,1080);r.clearRect(0,0,1080,1920);r.save();r.translate(540,0)
  if(i===0)casket(r,0)
  else if(i===2)drawBox(r,0)
  else if(i===4)book(r,0)
  else box(r,0)
  r.restore()
  let a=r.getImageData(0,0,1080,1920).data,x1=1080,x2=0,y1=1920,y2=0
  for(let y=0;y<1920;y++)for(let x=0;x<1080;x++){let k=(y*1080+x)*4;if(a[k+3]<160)continue;x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)}
  let w=x2-x1,h=y2-y1
  let target=document.createElement('canvas');target.width=550;target.height=550;let o=target.getContext('2d')
  o.imageSmoothingQuality='high'
  let s=505/Math.max(w,h)
  o.setTransform(s,0,0,s,275-(x1+x2)*s/2,275-(y1+y2)*s/2);o.drawImage(c,0,0)
  return {w,h,data:target.toDataURL('image/webp',.973).split(',')[1]}
 },i)
 console.log(name,item.w,item.h)
 fs.writeFileSync('src/icons/'+i+'.webp',Buffer.from(item.data,'base64'));await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})