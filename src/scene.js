
const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)'),pi=Math.PI,tau=2*pi
const sky=$('sky'),sparks=$('sparks')
let W,H,dpr,dots=[],particles=[],pointer={x:0,y:0},anim=0,seed=0
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function fit(c){
 c.width=Math.ceil(W*dpr);c.height=Math.ceil(H*dpr)
 const g=c.getContext('2d');g.scale(dpr,dpr);return g
}
function halo(g,x,y,r,rgb,a){
 let f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,'rgba('+rgb+','+a+')');f.addColorStop(1,'rgba('+rgb+',0)')
 g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
}
function pin(g,x,y,r,a,col='#ffdf9e'){
 g.save();g.translate(x,y);g.globalAlpha*=a
 if(r>2)halo(g,0,0,r*2.3,'255,202,120',.32)
 g.scale(r*.84,r*1.23);g.fillStyle=col
 g.fill(new Path2D('M0 -1 Q.06 -.09 1 0 Q.06 .09 0 1 Q-.06 .09 -1 0 Q-.06 -.09 0 -1'))
 g.restore()
}
function seedSky(){
 seed=25233;W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,2)
 const g=fit(sky);fit(sparks)
 let narrow=W/H<1.15,unit=Math.min(W/1380,H/880),r=Math.sqrt(W*H)
 halo(g,W*.16,H*.34,.5*r,'50,73,127',.19);halo(g,W*.89,H*.67,.44*r,'40,88,125',.22)
 for(let i=0;i<360;i++){
 let p=random(),x=W*p,y=H*(.76-.6*p+.095*Math.sin(p*8)+.39*(random()-.5))
 halo(g,x,y,(17+random()*86)*unit,'121,149,211',.008+random()*.02)
 }
 for(let i=0;i<Math.min(2400,W*H/733);i++){
 let x=random()*W,y=random()*H,s=.13+Math.pow(random(),3)*.86
 g.globalAlpha=.12+random()*.55;g.beginPath();g.fillStyle=i%3?'#ccdcfa':'#ffe0ab';g.arc(x,y,s,0,tau);g.fill()
 }
 g.globalAlpha=1
 function stroke(d,col,width=1,fill){
 let p=new Path2D(d)
 if(fill){g.fillStyle=fill;g.fill(p)}
 g.lineWidth=width;g.strokeStyle=col;g.stroke(p)
 }
 const line='#c8ad7c',sub='#c7ac77a6'
 function shape(x,y,s,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);fn();g.restore()}
 function leaf(x,y,s,angle){
 shape(x,y,s,angle,()=>{
 stroke('M0 0Q-33 -60 12 -123Q44 -27 0 0Z',line,1.25,'#152638')
 stroke('M0 0Q-2 -69 12 -123',line,.93)
 for(let j=0;j<11;j++){
 let t=(j+1)/13,y=-107*t,x=9*t*t
 stroke('M'+x+' '+y+'q-10 -11 '+(-15*Math.sin(pi*t))+' -24M'+x+' '+y+'q11 -9 '+(19*Math.sin(pi*t))+' -16',sub,.67)
 }
 })
 }
 function petal(x,y,s,a,b){
 shape(x,y,s,a,()=>{
 let v=b?'M0 0C-10 -18 -66 -50 -31 -87Q-21 -100 0 -97C26 -109 53 -87 39 -67Q36 -39 0 0Z':'M0 0C-12 -29 -58 -58 -43 -79C-30 -96 -10 -82 13 -103Q52 -79 35 -51Q19 -18 0 0Z'
 stroke(v,'#dcc38b',1.6,'#192a40')
 for(let j=-4;j<=4;j++)stroke('M0 -2Q'+(j*7)+' -36 '+(j*6)+' '+(-83+Math.abs(j)*6+random()*16),sub,.67)
 })
 }
 function blossom(x,y,s,a){
 shape(x,y,s,a,()=>{
 for(let j=0;j<6;j++)petal(0,0,.88+random()*.22,j*tau/6+.18,true)
 for(let j=0;j<5;j++)petal(0,0,.66+random()*.12,j*tau/5+.68,false)
 for(let j=0;j<16;j++){
 let t=j*2.4,r=10+random()*25,u=r*Math.sin(t),v=r*Math.cos(t)
 stroke('M0 0Q'+u+' 0 '+u+' '+v,line,1.28)
 g.fillStyle='#ffe2a4';g.beginPath();g.arc(u,v,2.48,0,tau);g.fill()
 }
 })
 }
 function vine(mirror){
 g.save();g.translate(mirror?W:0,H);let scale=narrow?Math.min(W/1235,H/1700):Math.min(W/1820,H/856)
 g.scale(mirror?-scale:scale,scale);g.globalAlpha=narrow?.21:.52
 if(mirror)g.transform(1,.03,.044,.92,12,-8)
 stroke('M-10 -2C207 -47 70 -294 218 -422Q280 -480 250 -532M65 -41Q69 -218 -26 -293M9 -7Q182 -12 254 -160Q298 -249 335 -254M109 -182Q198 -235 192 -317M158 -321Q120 -411 14 -445',line,1.5)
 stroke('M-10 -5C182 -71 57 -321 218 -422M-1 -19Q201 -89 29 -324Q-5 -365 40 -397M7 5Q188 -20 238 -133',sub,1)
 for(let p of [[44,-12,.9,1.63],[111,-42,1.13,1.53],[206,-94,.78,1.21],[246,-147,.9,1.37],[265,-182,.58,.25],[281,-211,.6,1.13],[115,-193,.65,-.69],[161,-222,.84,.91],[133,-268,.97,-.8],[154,-324,.83,-.12],[176,-363,.61,1.05],[211,-413,.68,.92],[52,-125,.97,-.73],[45,-192,.58,-.67],[85,-402,.5,-.09],[201,-404,.61,-.65]])leaf(...p)
 blossom(89,-103,mirror?1.14:1.03,mirror?.2:1.1);blossom(15,-303,.66,-.21)
 blossom(196,-307,mirror?.4:.56,-.91);blossom(264,-489,.32,1.1)
 for(let [x,y] of [[209,-183],[152,-21],[91,-312],[282,-391],[314,-222],[174,-433]])pin(g,x,y,6+random()*4,1)
 g.restore()
 }
 vine(false);vine(true)
 g.save()
 let S=Math.max(.65,unit)
 for(let j of [0,1]){
 g.save();if(j){g.translate(W,0);g.scale(-1,1)}
 let w=narrow?W*.23:Math.min(W*.316,H*.56)
 let grad=g.createLinearGradient(0,0,w,0)
 grad.addColorStop(0,'#ebdaab38');grad.addColorStop(.45,'#d7bb8a87');grad.addColorStop(1,'#dfbe7305')
 let t=narrow?H*.195:Math.max(118,H*.181)
 for(let f of [0,9])stroke('M-30 '+(t+f)+' Q'+(w*.66)+' '+(t+f+4)+' '+w+' -28',grad,.78)
 for(let k=1;k<=5;k++){
 let u=k/6,x=-30*(1-u)**2+w*1.32*u*(1-u)+w*u*u,y=t*(1-u*u)-28*u*u+8*u*(1-u),len=(k===2?55:k===4?32:14)*S
 if(narrow&&k>2||y<85)continue
 stroke('M'+x+' '+y+'v'+len,'#ebcc8199',.79);pin(g,x,y+len,k===2?7*S:3*S,.9)
 }
 g.restore()
 }
 g.restore()
 dots=Array.from({length:Math.min(106,Math.round(W*H/11100)+12)},(_,i)=>[random()*W,random()*H,random()*tau,i%4===1?2.2+random()*4:.63+random()*1.19])
 paintStars(0,true)
}
function paintStars(t,once=false){
 const g=sparks.getContext('2d')
 g.clearRect(0,0,W,H)
 if(!$('home').hidden)for(let [x,y,q,s] of dots){
  let a=.27+.63*(.5+.5*Math.sin(t*.0014+q))**3
  let X=x+pointer.x*s*1.72,Y=y+pointer.y*s*1.23+3*Math.sin(q+.00044*t)
  if(s>=2)pin(g,X,Y,s,a)
  else {g.fillStyle='rgba(255,224,161,'+a+')';g.beginPath();g.arc(X,Y,s*.73,0,tau);g.fill()}
 }
 for(let p of particles){
  let u=(t-p.t)/p.life;if(u<0||u>=1)continue
  let d=p.v*(1-(1-u)**3)
  pin(g,p.x+Math.cos(p.a)*d,p.y+Math.sin(p.a)*d+u*u*45,p.r*(1-u)+.6,Math.sin(Math.PI*u)**.55)
 }
 particles=particles.filter(p=>t-p.t<p.life)
 if(!once)anim=requestAnimationFrame(paintStars)
}
function burst(x,y,n=19){
 if(reduced.matches)return
 for(let j=0;j<n;j++)particles.push({x,y,v:24+random()*(n>10?142:46),a:j*tau/n+random()*.42,t:performance.now()+random()*91,life:410+random()*459,r:2+random()*6})
}
function loop(){
 cancelAnimationFrame(anim);if(!reduced.matches&&!document.hidden&&!$('home').hidden)anim=requestAnimationFrame(paintStars);else paintStars(0,true)
}
let pending=0
window.addEventListener('resize',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(seedSky)})
document.addEventListener('visibilitychange',loop);reduced.addEventListener('change',loop)
seedSky();loop()