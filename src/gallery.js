
const home=$('home'),screenEl=$('screen'),collection=$('collection'),flash=$('flash'),film=$('film'),portrait=$('portrait')
let index=-1,cut=0,muted=false,busy=false,lastButton,objectURL='',ticket=0,sleepID,noticeID,hot
const delay=ms=>new Promise(f=>setTimeout(f,ms))
const time=v=>'0:'+String(Math.floor(v||0)).padStart(2,'0')
function message(s){
 clearTimeout(noticeID);$('notice').textContent=s;$('notice').hidden=false;noticeID=setTimeout(()=>$('notice').hidden=true,2800)
}
function encodeLabel(i){return items[i].name+' · '+items[i].title}
function choose(button,on){
 if(!on&&button!==hot)return
 if(hot)hot.classList.remove('hot')
 hot=on?button:null
 if(on){
  button.classList.add('hot')
  $('aura').style.setProperty('--tone','#'+items[+button.dataset.i].color+'20')
  let r=button.querySelector('img').getBoundingClientRect()
  burst(r.left+r.width*.76,r.top+r.height*.3,5)
 }
 $('aura').style.opacity=on?'1':'0'
}
for(let [i,item] of items.entries()){
 let b=document.createElement('button');b.type='button';b.className='gift';b.dataset.i=i
 b.style.cssText='--n:'+i+';--c:#'+item.color
 b.setAttribute('aria-label','开启'+item.name+'礼盒')
 b.innerHTML='<div class="stage"><i class="glow"></i><i class="orbit"></i><div class="raise"><div class="tilt"><div class="float"><img draggable="false" alt=""></div></div></div></div><span class="name">'+item.name+'</span>'
 b.querySelector('img').src=item.icon;collection.append(b)
 b.onpointerenter=e=>{if(e.pointerType!=='touch'&&!busy)choose(b,true)}
 b.onpointermove=e=>{
  if(e.pointerType==='touch'||reduced.matches||busy)return
  let r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  b.style.setProperty('--rx',(-y*18)+'deg');b.style.setProperty('--ry',(x*24)+'deg')
 }
 b.onpointerleave=()=>{choose(b,false);b.style.removeProperty('--rx');b.style.removeProperty('--ry')}
 b.onclick=()=>enter(i)
}
document.addEventListener('pointermove',e=>{pointer.x=e.clientX/W-.5;pointer.y=e.clientY/H-.5})
function syncMute(){
 film.muted=muted
 document.querySelectorAll('.sound').forEach(b=>{b.setAttribute('aria-pressed',String(!muted));b.title=muted?'开启声音':'静音';b.setAttribute('aria-label',b.title)})
}
document.querySelectorAll('.sound').forEach(b=>b.onclick=()=>{muted=!muted;syncMute()})
syncMute()
// @embedded-reader
function unload(){
 ticket++;film.pause();film.removeAttribute('src');film.load()
 if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';clearTimeout(sleepID)
}
function configure(i,k){
 const blob=file(i,k)
 unload();index=i;cut=k
 let item=items[i]
 objectURL=URL.createObjectURL(blob)
 film.src=objectURL;film.muted=muted;film.setAttribute('aria-label',encodeLabel(i)+(k?'纯花语':'完整版'))
 $('tint').style.backgroundImage='url("'+item.icon+'")'
 $('flowerName').textContent=item.name
 $('subtitle').textContent=item.title
 $('count').textContent=String(i+1).padStart(2,'0')+' / 09'
 $('download').querySelector('span').textContent=k?'下载纯花语':'下载 MP4'
 $('caption').textContent='FLOWER  '+String(i+1).padStart(2,'0')
 $('full').setAttribute('aria-pressed',String(!k));$('only').setAttribute('aria-pressed',String(!!k))
 $('switcher').style.setProperty('--cut',k)
 $('format').textContent='1080 × 1920  ·  60 帧/秒  ·  '+item.dur[k].toFixed(1)+' 秒'
 $('download').setAttribute('aria-label','下载'+item.name+(k?'纯花语':'完整版')+' MP4')
 $('seek').max=item.dur[k];$('duration').textContent=time(item.dur[k])
 $('replay').hidden=true
 progress();wake()
}
function wake(){
 portrait.classList.remove('quiet');clearTimeout(sleepID)
 if(!film.paused&& !film.ended)sleepID=setTimeout(()=>portrait.classList.add('quiet'),1900)
}
function playNow(){
 let v=ticket
 const action=film.play()
 if(action)action.catch(e=>{if(v===ticket&&e.name!=='AbortError'){$('replay').textContent='点击播放';$('replay').hidden=false;wake()}})
}
function animate(el,seq,ms,ease='ease-in-out'){
 if(reduced.matches)return Promise.resolve()
 return el.animate(seq,{duration:ms,easing:ease,fill:'none'}).finished.catch(()=>{})
}
async function enter(i){
 if(busy||home.hidden)return
 busy=true;lastButton=collection.children[i]
 let stage=lastButton.querySelector('.stage'),box=stage.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2
 flash.style.setProperty('--x',x+'px');flash.style.setProperty('--y',y+'px')
 try{
  
  if(!reduced.matches){
   burst(x,y,41)
   animate(stage,[{transform:'scale(1)'},{transform:'scale(.91)',offset:.24},{transform:'scale(1.17) translateY(-6px)',offset:.7},{transform:'scale(1.27)'}],515,'cubic-bezier(.34,.02,.68,1)')
   await delay(115)
   let circle=document.createElement('i')
   circle.style.cssText='position:fixed;z-index:4;pointer-events:none;left:'+x+'px;top:'+y+'px;width:4px;height:4px;border-radius:50%;background:#fffdf4;box-shadow:0 0 3px 2px #fff2c477'
   document.body.append(circle)
   animate(circle,[{transform:'scale(1)',opacity:.2},{transform:'scale(72)',opacity:.87},{transform:'scale(250)',opacity:0}],585).then(()=>circle.remove())
   flash.style.opacity=1
   await animate(flash,[{opacity:0},{opacity:.09,offset:.26},{opacity:1}],340)
  }
  // @embedded-wait
  configure(i,0)
  choose(lastButton,false);home.hidden=true;screenEl.hidden=false;loop()
  $('return').focus({preventScroll:true})
  playNow()
  if(film.readyState<2)await Promise.race([new Promise(f=>film.addEventListener('loadeddata',f,{once:true})),delay(420)])
  if(!reduced.matches){
   animate($('panel'),[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],560,'cubic-bezier(.2,.75,.3,1)')
   animate(portrait,[{transform:'scale(.955)'},{transform:'scale(1)'}],695,'cubic-bezier(.17,.75,.35,1)')
   flash.style.opacity=0;await animate(flash,[{opacity:1},{opacity:0}],401,'cubic-bezier(.29,.04,.23,1)')
  }
 }catch(e){message(e.message)}
 finally{flash.style.opacity=0;busy=false}
}
async function change(i,k){
 if(busy||screenEl.hidden||(index===i&&cut===k))return
 busy=true;let old=index
 try{
  film.pause();portrait.style.opacity=.14
  await animate(portrait,[{opacity:1},{opacity:.14}],136)
  configure(i,k);playNow()
  if(film.readyState<2)await Promise.race([new Promise(f=>film.addEventListener('loadeddata',f,{once:true})),delay(360)])
  portrait.style.opacity=1
  if(i!==old)animate($('flowerName'),[{opacity:.15,transform:'translateY(8px)'},{opacity:1,transform:'none'}],328)
  await animate(portrait,[{opacity:.14},{opacity:1}],245)
 }catch(e){message(e.message)}finally{portrait.style.opacity=1;busy=false}
}
async function back(){
 if(busy||screenEl.hidden)return
 busy=true;film.pause()
 if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
 home.hidden=false;loop()
 await animate(screenEl,[{opacity:1},{opacity:0}],290)
 screenEl.hidden=true;unload();index=-1;busy=false
 lastButton?.focus({preventScroll:true})
}
$('return').onclick=back;$('shuffle').onclick=()=>enter(Math.floor(Math.random()*9))
$('only').onclick=()=>change(index,1);$('full').onclick=()=>change(index,0)
$('next').onclick=()=>change((index+1)%9,cut);$('prev').onclick=()=>change((index+8)%9,cut)
$('download').onclick=()=>{
 if(!objectURL)return
 if(busy){message('切换中，请稍候');return}
 const b=items[index],a=document.createElement('a')
 a.href=objectURL;a.download=b.name+'·'+(cut?'纯花语':b.title+'·完整版')+'.mp4'
 document.body.append(a);a.click();a.remove()
 message('已发起下载，请查看浏览器下载列表')
}
function progress(){
 if(index<0)return
 let p=film.currentTime,d=items[index].dur[cut]
 $('seek').value=p;$('seek').style.setProperty('--p',p/d*100+'%');$('now').textContent=time(p)
}
function toggle(){if(film.paused||film.ended)playNow();else film.pause()}
$('pause').onclick=$('replay').onclick=toggle
film.onclick=()=>{if(portrait.classList.contains('quiet'))wake();else toggle()}
portrait.onpointermove=e=>{if(e.pointerType!=='touch')wake()}
film.onplay=()=>{$('stateIcon').setAttribute('d','M7 5V19M17 5V19');$('pause').setAttribute('aria-label','暂停');$('replay').hidden=true;wake()}
film.onpause=()=>{$('stateIcon').setAttribute('d','M7 4L19 12L7 20Z');$('pause').setAttribute('aria-label','播放');wake()}
film.onended=()=>{$('replay').textContent='再看一次';$('replay').hidden=false;wake()}
film.ontimeupdate=progress
$('seek').oninput=()=>{film.currentTime=+$('seek').value;$('replay').hidden=true;wake()}
$('fullScreen').onclick=async()=>{try{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(portrait.requestFullscreen)await portrait.requestFullscreen()
 else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
 else message('此浏览器暂不支持全屏')
 }catch{message('此浏览器暂不支持全屏')}}
document.addEventListener('keydown',e=>{
 if(busy)return
 if(screenEl.hidden){
  const i=Array.from(collection.children).indexOf(document.activeElement)
  const shift={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key]
  if(i>=0&&shift){e.preventDefault();collection.children[(i+shift+9)%9].focus()}
  return
 }
 if(e.key==='Escape'&&!document.fullscreenElement)back()
 if(e.target.tagName==='INPUT')return
 if(e.key==='ArrowLeft')$('prev').click()
 if(e.key==='ArrowRight')$('next').click()
 if(e.code==='Space'&&(e.target===$('return')||!['BUTTON','INPUT'].includes(e.target.tagName))){e.preventDefault();toggle()}
})