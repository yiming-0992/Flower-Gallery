const TAU=2*Math.PI,{sin,cos,exp,pow,sqrt,abs,max,min,PI}=Math;
let seed=73;
function rand(a=1,b){seed=(Math.imul(1664525,seed)+1013904223)>>>0;let u=seed/4294967296;return b===undefined?u*a:a+(b-a)*u}
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)};
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function local(c,x,y,f,s=1,r=0,ys=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,ys);f();c.restore()}
function stops(g,colors){colors.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(colors.length-1),s));return g}
function grad(c,x,y,X,Y,...colors){return stops(c.createLinearGradient(x,y,X,Y),colors)}
function halo(c,x,y,w,h,color,alpha=1){if(alpha<.001)return;c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=sat(alpha);c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,1),[color,[.3,color+'90'],[.66,color+'22'],color+'00']);c.fillRect(-1,-1,2,2);c.restore()}
function path(c,d,fill,stroke,l=1){let p=typeof d=='string'?new Path2D(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke(p)}return p}
function poly(c,arr,fill,stroke,l=1){let p=new Path2D();arr.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return path(c,p,fill,stroke,l)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
const gold=c=>grad(c,-310,-100,300,20,'#957038','#eed293','#fff6c5','#b48b51','#f9e7aa','#b9915a','#e1cd99')
function star(c,x,y,r,a=1){
 local(c,x,y,()=>{c.globalAlpha*=sat(a);halo(c,0,0,36,36,'#ffdc95',.45);path(c,'M0 -32 Q1 -2 24 0 Q1 2 0 32 Q-1 2 -24 0 Q-1 -2 0 -32','#fff2cd');dot(c,0,0,2,'white')},r/32)
}
function texture(c,strength){
 const {width:w,height:h}=c.canvas,img=c.getImageData(0,0,w,h),a=img.data;
 for(let i=0;i<a.length;i+=4)if(a[i+3]){let n=(rand()+rand()-1)*strength;for(let j=0;j<3;j++)a[i+j]+=n}
 c.putImageData(img,0,0)
}
function point(x,y,r,value,hot){
 x+=540;y-=130
 if(x<7||x>1072||y<7||y>1552||value<=.001)return
 let q=lightField,w=1/(r*r*1.16),X=(x-r*1.1)|0,Y=(y-r*1.1)|0
 for(let j=Y;j<=y+r*1.1;j++){
  let dy=(j-y)*(j-y)*w
  for(let i=X;i<=x+r*1.1;i++){
   let d=1-dy-(i-x)*(i-x)*w
   if(d>0)q[(j*1080+i)*3+hot]+=value*d
  }
 }
}
function shine(c,boost){
 let q=lightField
 for(let i=0,k=0;i<q.length;i+=3,k+=4){
  const a=q[i],b=q[i+1],g=q[i+2]
  if(a+b+g<.002){pix[k+3]=0;continue}
  pix[k]=a*310+b*407+g*126;pix[k+1]=a*337+b*279+g*287;pix[k+2]=a*368+b*131+g*198;pix[k+3]=255
 }
 layer.putImageData(coat,0,0)
 c.save();c.globalCompositeOperation='lighter'
 c.drawImage(layer.canvas,-540,130)
 glare.clearRect(0,0,216,312);glare.drawImage(layer.canvas,0,0,216,312)
 c.globalAlpha=boost;c.drawImage(glare.canvas,-540,130,1080,1560)
 c.globalAlpha=boost*.5;c.filter='blur(12px)';c.drawImage(glare.canvas,-540,130,1080,1560)
 c.restore()
}






// Local coordinates are the central 320x320 part of the first clean frame at 3x.
let bookLayer=surface(1080,1920),layer,coat,glare,pix,lightField,sky,cover,page,verso,backcover,prism,stems,roseArt,thorn
let stars=[],flurries=[],pollen=[],rose=[],foliage=[],ribbon=[],petals=[]
const silk=(c,x,y,X,Y)=>grad(c,x,y,X,Y,'#516588','#bdd5e2','#fffff6','#e5cf9d','#798899','#e5f6ff','#fff8ea','#8a8b84','#ddd7bf')
const brass=(c,x,y,X,Y)=>grad(c,x,y,X,Y,'#725231','#e3be75','#fff1b3','#f2d593','#9f7442','#fff3c8','#ae7d4f')
const shapes=[
'M489 192L381 143L345 109Q407 113 472 138Z',
'M246 296 Q185 257 91 248 Q91 307 183 322 Q219 319 246 296Z',
'M246 486 Q145 419 81 479L54 526Q156 579 224 550Q241 539 246 486Z',
'M646 470 Q717 470 821 503 C771 529 736 576 651 511Z',
'M762 594 Q889 550 904 747Q824 753 784 720Z',
'M650 617 C713 591 744 575 795 636 Q813 668 817 751Q743 772 667 736Q606 704 650 617Z',
'M556 403 C603 464 592 551 624 610 C657 617 669 496 646 415Z',
'M437 309Q338 268 277 352L276 426Q317 331 422 377L468 392Z',
'M373 350 Q403 412 495 423 L543 370Z',
'M491 273Q425 257 381 263Q377 305 438 356Q461 340 526 382Z',
'M476 146 L495 92 Q526 94 601 128L632 183L592 273L466 252Z',
'M375 200Q364 162 418 133Q449 128 497 142L540 299L405 262Z',
'M508 218Q576 201 665 161Q724 176 726 220L737 257Q715 289 666 280Z',
'M440 212Q524 117 611 187Q637 213 696 220Q652 331 599 344Z',
'M490 199 Q543 160 599 191L655 235Q562 235 525 203Q524 258 607 301Z',
'M494 209 Q558 246 600 235Q676 273 708 226L724 276L739 301Q651 255 585 316L452 292Z',
'M481 217 Q577 297 658 267Q701 260 723 307Q760 319 749 337 Q703 307 643 313L517 323Z',
'M501 325Q622 270 718 329Q751 356 718 375L643 390L565 378Z',
'M413 259Q467 328 551 321Q598 379 664 377L645 439Q582 423 503 394Q462 379 413 259Z',
'M368 224L375 204 Q405 192 434 210 Q470 283 508 300Q446 286 433 334Q421 245 368 224Z',
'M422 196 Q444 137 469 136Q465 198 528 265Q465 253 422 196Z',
'M445 203Q501 271 572 303Q642 301 714 332Q653 329 610 362Q538 325 485 327Z',
'M383 260 Q418 258 427 286Q502 318 589 313L645 329Q549 324 518 380L506 388Q460 322 409 332Z',
'M442 253 Q465 284 528 309Q578 311 611 361 C580 335 542 380 505 379Q546 343 459 315Z',
'M515 382 Q558 332 602 357 Q639 373 726 336Q756 367 690 380Q648 394 597 381L550 400Z'
].map(d=>new Path2D(d))
const vines=[
 ['M319 880 C359 770 413 550 482 389',20],
 ['M401 631 Q378 487 337 461 Q312 374 237 291',11],
 ['M368 527 Q376 499 424 384',10],
 ['M351 468 Q313 498 230 483',9],
 ['M389 666 Q444 578 533 548 Q607 518 656 509',14],
 ['M547 540 Q604 600 662 618',10],
 ['M624 528 Q714 547 761 598',9],
 ['M417 546 Q417 525 452 513 Q436 532 431 551Z',3],
 ['M360 499 Q353 484 324 497 L347 506Z',3],
 ['M381 716 Q366 708 348 698 L364 731Z',3]
]
const veins=['M107 267L240 296','M70 521Q153 481 239 484','M652 471L814 505','M768 600Q867 691 896 737','M650 617L813 748','M634 604Q647 531 616 438','M280 390Q328 307 404 332']
function onStem(c,col,wire=1){
 c.lineCap='round'
 for(let i=0;i<vines.length;i++){const [d,r]=vines[i];path(c,d,i>=7?col:null,col,r*wire)}
}
function drawRose(){
 const c=surface(960,960)
 let green=grad(c,264,223,528,711,'#162d3c','#657f71','#536f66','#89a67b','#355652','#2b453d')
 onStem(c,'#162c38',1.38);onStem(c,green);onStem(c,'#e3d892',.12)
 for(let i=0;i<shapes.length;i++){
 c.save();c.shadowColor=i<9?'#030f18ad':'#43334295';c.shadowBlur=11;c.shadowOffsetY=4
 let a=i*2.37,g=i<9?green:grad(c,541-143*cos(a),274-105*sin(a),541+132*cos(a),274+109*sin(a),'#9b99a4','#dee6ed','#fffff9','#f4e8d7','#b5b4bc')
 path(c,shapes[i],g,i<9?'#c3be88':'#fff4d4',2.05)
 c.restore()
 }
 veins.forEach(d=>path(c,d,null,'#e6d4a1',2.55))
 return c.canvas
}
function pin(c,x,y,r){
 local(c,x,y,()=>{
 const g=brass(c,-6,-18,13,27)
 poly(c,[[0,-30],[21,0],[0,30],[-21,0]],g,'#ffefc1',1)
 for(let [pts,col] of [[[[0,-25],[16,0],[0,25],[-16,0]],'#4163a2'],[[[0,-25],[-16,0],[0,5]],'#c1eeff'],[[[-16,0],[0,25],[0,5]],'#274987'],[[[0,25],[16,0],[0,5]],'#6290a9']])poly(c,pts,col)
 poly(c,[[0,-13],[10,0],[0,13],[-10,0]],grad(c,-4,-16,9,11,'#6699b2','#10214a','#4b90b2'))
 dot(c,-3,-8,2,'#fffbd7')
 },r/30)
}
function rect(c,x,y,w,h,r,ink,l=1,fill){
 let p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,fill,ink,l)
}
function foilLeaf(c,x,y,s,a,g){
 local(c,x,y,()=>{
 path(c,'M0 0 Q-22 -18 6 -55 Q25 -29 0 0 M0 0 Q8 -25 6 -55 M3 -16 L-5 -29 M4 -23 L13 -34 M4 -32 L0 -41',null,g,1.8)
 },s,a)
}
function corner(c){
 const g=brass(c,17,17,105,123)
 path(c,'M0 0H144Q120 6 110 21L40 23Q28 26 23 44L21 110Q6 121 0 144Z',g,'#e1ce99',1.4)
 path(c,'M12 133 Q32 67 88 41 Q115 38 100 64 Q80 83 76 57 M11 120 C60 108 8 41 184 20 M39 95 Q69 39 36 34 Q24 62 54 64',null,g,2)
 for(let [x,y,k,a] of [[23,100,.7,.71],[56,67,.65,-.3],[84,42,.93,1.82],[128,26,.7,1],[19,129,.72,2.19]])foilLeaf(c,x,y,k,a,g)
 for(let i=0;i<12;i++)dot(c,12,29+8*i,1.7,'#102245')
 pin(c,14,14,10)
}
function binding(){
 const c=surface(1232,1280);c.scale(2,2)
 let g=brass(c,30,21,577,640),h=silk(c,-213,-227,205,201)
 rect(c,1,1,614,638,18,g,3,grad(c,0,20,549,613,'#101937','#304877','#1a3157','#07112a','#142b4f'))
 halo(c,298,267,291,298,'#5183cd',.35)
 for(let j=-23;j<23;j++){
 let x=j*32;path(c,'M'+x+' 10l410 620 M'+(x+320)+' 10l-410 620',null,'#cedcff0b',1.15)}
 for(let i=0;i<290;i++){let x=rand(65,573),y=rand(27,619);dot(c,x,y,rand(.45,1.67),'#d8eaff77')}
 for(let i of [10,15,33])rect(c,i+28,i,588-2*i,640-2*i,10,g,i==10?3:1.5)
 for(let x of [-1,1])for(let y of [-1,1])local(c,x<0?604:40,y<0?627:13,()=>corner(c),x,0,y)
 c.fillStyle=grad(c,0,0,51,0,'#030d21','#869fc5','#294674','#0a1939','#050f26','#b39862');c.fillRect(0,6,51,628)
 for(let y of [47,68,564,585]){
 c.fillStyle=brass(c,0,0,51,0);c.fillRect(0,y,51,8);c.fillRect(0,y-4,51,1.8)}
 local(c,325,314,()=>{
 for(let i=0;i<3;i++){
 let p=new Path2D();p.ellipse(0,0,190+i*8,236+i*8,0,0,TAU);path(c,p,i===0?'#09193288':null,i==2?g:h,i===1?3.3:1.1)
 }
 for(let i=0;i<80;i++){let a=TAU*i/80;dot(c,202*cos(a),248*sin(a),1.38,g)}
 for(let sign of [-1,1]){
  local(c,0,0,()=>{
  path(c,'M-17 262 C-147 206 -303 138 -170 -95 Q-154 -117 -137 -147 M-110 207 Q-240 198 -234 62 Q-230 -20 -184 -50',null,h,3)
  for(let k=0;k<13;k++){
   let a=(k-5)*.17
   foilLeaf(c,-210*cos(a),233*sin(a),.78,k%2===0?-.69:.75,h)
  }
  for(let [x,y,rot] of [[-198,-61,0],[-205,123,.23],[-152,193,.53],[-191,14,3]])local(c,x,y,()=>path(c,'M0 0Q-15 -3 -39 -34 Q-28 -4 -1 17Z',h),.8,rot)
  },sign,0,sign)
 }
 for(let i of [-1,1]){pin(c,0,248*i,23);star(c,-92*i,118*i,16)}
 c.save();c.shadowBlur=31;c.shadowColor='#050814';c.shadowOffsetY=9
 c.drawImage(roseArt,-203,-207,415,432);c.restore()
 },1,-.085)
 c.fillStyle='#ffedc0';c.font='italic 24px "Palatino Linotype"';c.textAlign='center';c.fillText('For you',326,603)
 texture(c,18);return c.canvas
}
function vellum(left=false){
 let c=surface(924,960);c.scale(1.5,1.5)
 c.fillStyle=grad(c,0,0,610,0,'#705638','#d9bf8c','#ffefd2','#fff9eb','#eace9f');c.fillRect(0,0,616,640)
 for(let i of [19,26])rect(c,i,i,616-i*2,640-i*2,8,'#92572e',1.6)
 if(left){
  c.strokeStyle='#89552777';c.lineWidth=1.5
  for(let row=0;row<10;row++){
   let y=119+row*42,x=80+(row%3===0?37:0)
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<(row===9?23:45);j++){
    let h=8+9*cos(j*15+row*3.42)
    c.bezierCurveTo(x-3,y+9,x+10,y-h,x+8,y)
    x+=8
    if(j%6===5){x+=14;c.moveTo(x,y)}
   }
   c.stroke()
  }
  c.fillStyle='#704225';c.textAlign='center';c.font='italic 32px Georgia';c.fillText('Thorns and all',299,554)
  texture(c,6);return c.canvas
 }
 c.save();c.globalAlpha=.52;c.drawImage(roseArt,115,52,388,438);c.restore()
 c.fillStyle='#825335';c.font='italic 39px Georgia';c.textAlign='center';c.fillText('Yours, always',309,551)
 texture(c,6);return c.canvas
}
function clasp(){
 let c=surface(446,240);c.scale(2,2);c.translate(83,60)
 let g=silk(c,-59,-15,123,31)
 path(c,'M-50 0 Q-6 -48 45 -22 L57 -17 H139 V17 H57 L45 22 Q-13 48 -50 0',g,'#d6b779',2)
 path(c,'M42 0 Q63 -6 86 2 T139 -2 M69 -1L55 -14L59 -2 M105 4L88 14L92 4',null,'#152547',3)
 dot(c,0,0,49,brass(c,-46,-37,40,45));dot(c,0,0,45,'#081b39');dot(c,0,0,39,g)
 for(let k=0;k<12;k++){c.rotate(PI/6);dot(c,0,-42.5,2,'#fff1d2')}
 pin(c,0,0,40)
 return c.canvas
}
function init(){
 seed=8412;roseArt=drawRose();cover=binding();page=vellum();verso=vellum(true);prism=clasp();sky=nightSky()
 for(let j=0;j<452;j++)stars.push([rand(-533,533),rand(0,1920),rand(.62,2.21),rand(TAU),rand(.4,2.34)])
 for(let j=0;j<170;j++)flurries.push([rand(-575,575),rand(790,1982),rand(2,21),rand(1,6),rand(8,33)])
 for(let j=0;j<49;j++)petals.push([rand(TAU),rand(402,1283),rand(-5,5),rand(20,82),rand(0,.45),rand(.49,1.06)])
 for(let j=0;j<3380;j++)pollen.push([rand(1,3.1),rand(-1,1),rand(.63,1.14),rand(-1,1),rand(0,.58),rand(TAU)])
}
function nightSky(){
 const w=648,h=1152,c=surface(w,h),im=c.createImageData(w,h),data=im.data
 const table=Float32Array.from({length:65536},()=>rand())
 function N(x,y){let a=Math.floor(x),b=Math.floor(y),k=(a+b*271)&65535,u=step(0,1,x-a),v=step(0,1,y-b)
 return mix(mix(table[k],table[(k+1)&65535],u),mix(table[(k+271)&65535],table[(k+272)&65535],u),v)}
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
 let x=i/w-.5,y=j/h,k=(i+j*w)*4
 let f=.52*N(5*x,y*11)+.26*N(16*x,23*y)+.14*N(38*x,61*y)+.07*N(x*109,y*174)
 let arm=exp(-((y-.66+x*.31+.14*sin(x*6))**2)*37)
 let cloud=arm*pow(N(x*6+f*3,y*16+f*5)*.38+f*.72,2.5)
 let l=exp(-x*x*2.6-((y-.499)**2)*12),rays=(x+.62)/(y+.18)
 let beam=exp(-pow((rays-.67)*2.6,2))*(.18+.76*N(rays*18,5)+.18*N(rays*53,16))*step(.83,.04,y)
 let noise=rand(-1.9,1.9)
 data[k]=3+10*l+67*beam+cloud*86+noise
 data[k+1]=7+23*l+87*beam+cloud*108+noise
 data[k+2]=20+54*l+116*beam+cloud*144+noise
 data[k+3]=255
 }
 c.putImageData(im,0,0);c.scale(.6,.6)
 // branches in the corners
 function branch(x,y,r,s,depth){
  local(c,x,y,()=>{
   path(c,'M-15 0 Q22 -116 -12 -232 Q32 -167 11 -33L10 0Z','#050a1a')
   for(let j=0;j<4;j++)local(c,0,-31*j-49,()=>path(c,'M0 0 Q-75 -2 -111 -114 Q7 -94 0 0Z','#04091a'),1,j*1.37)
   if(depth>0){branch(0,-159,.74,.82,depth-1);branch(-4,-204,-.19,.89,depth-1)}
  },s,r)
 }
 c.globalAlpha=.59;c.filter='blur(14px)';branch(-113,1747,.34,1.29,3);branch(1185,1480,-.39,1.37,3);branch(943,-286,2.9,.89,3)
 return c.canvas
}
function scene(c,t){
 let op=(1-.64*step(1.96,3.36,t))*step(5.8,3.93,t)
 c.save();c.globalAlpha=op
 if(op>.001)c.drawImage(sky,-540,0,1080,1920)
 c.restore()
 c.save();c.globalCompositeOperation='lighter'
 if(t>3.65){let a=.29*step(3.65,5.5,t);halo(c,-351,68,800,654,'#25539b',a);halo(c,452,1874,834,554,'#486eb6',a*.82)}
 for(let [x,y,r,p,f] of stars){
 let X=x+15*sin(t*.4+p),Y=y-4*t+11*sin(t*.76+p)
 if(Y>420&&Y<1500&&t>5.7)continue
 let a=.1+.8*pow(.5+.5*sin(t*f+p*5),2)
 c.globalAlpha=a*(1-step(3.96,5.7,t)*step(323,419,Y)*step(1574,1500,Y))
 dot(c,X,Y,r*.83,'#e5f5ff')
 if(r>1.95)star(c,X,Y,6+13*a,a*.95)
 }
 c.globalAlpha=op
 halo(c,0,938,593,651,'#94b8ef',.24)
 for(let [x,y,r,p,v] of flurries){
 let X=x+20*cos(p+t*.72),Y=y-t*v
 halo(c,X,Y,r*2,r*2,'#8bcfff',.11+.1*sin(p+t))
 }
 c.restore()
}
function inscription(c,t){
 if(t>1.24)return
 c.save();c.translate(0,-25*step(.69,1.21,t));c.globalAlpha=step(1.22,.63,t)
 c.fillStyle=grad(c,-25,210,25,384,'#a6bada','#fffdec','#effbff','#decda7');c.textAlign='center'
 c.font='111px SimSun,serif'
 Array.from('连刺也爱').forEach((v,i)=>c.fillText(v,(i-1.5)*149,334))
 c.font='italic 44px "Palatino Linotype"';c.fillStyle='#e0d6bc';c.fillText('Thorns and all',0,429)
 for(let s of [-1,1])local(c,183*s,415,()=>{star(c,0,0,10);path(c,'M12 0H144',null,grad(c,0,0,139,0,'#ffdda4','#e7dabc00'),1.8)},s,0,1)
 c.restore()
}


function book(out,t){
 if(t>=3.53)return
 let release=step(.41,.96,t),open=step(.9,2.18,t),fly=step(2.4,3.54,t)
 let a=.351*(1-step(0,1.61,t))-.054*sin(open*PI),tilt=.317+.84*step(.9,2.16,t)
 let h=61,alpha=step(3.51,2.5,t)
 let y=963-27*sin(t*2.65)+411*step(.97,2.16,t)+229*fly
 let lift=step(.31,1.05,t)-step(1.1,2.03,t)
 let scale=1.065+.083*lift-.33*step(1.28,2.25,t)-.11*fly
 const c=bookLayer;c.clearRect(0,0,1080,1920);c.save();c.translate(540,y);c.rotate(-.047*(1-open));c.scale(scale,scale)
 let center=(1-step(.92,1.94,t))*284
 function P(x,y,z){return [(x-center)*cos(a)-sin(a)*z,y*cos(tilt)-((x-center)*sin(a)+z*cos(a))*sin(tilt)]}
 function sheet(ang,z,x,inset=0){
  let L=616-inset*2,H=320-inset
  return [P(x,-H,z),P(x+cos(ang)*L,-H,z+sin(ang)*L),P(x+cos(ang)*L,H,z+sin(ang)*L),P(x,H,z)]
 }
 let front=sheet(0,h-10,5,13),rear=sheet(0,-h,0)
 let ink=brass(c,-270,9,277,53)
 poly(c,rear,'#142247',ink,5)
 poly(c,[rear[1],front[1],front[2],rear[2]],grad(c,256,0,318,0,'#805a34','#ffe9b5','#c09b59','#9d652e'),'#edd3a3',2)
 poly(c,[rear[2],front[2],front[3],rear[3]],grad(c,-317,0,295,0,'#a97c3c','#ffebbe','#bc934f','#fae3a9','#896133'))
 for(let k=1;k<23;k++){
 let f=k/23,p=new Path2D()
 for(let j of [1,2,3])p.lineTo(mix(front[j][0],rear[j][0],f),mix(front[j][1],rear[j][1],f))
 path(c,p,null,k%2?'#301d2370':'#ffefc291',1.12)
 }
 path(c,'M'+rear[1].join(' ')+' L'+rear[2].join(' ')+' L'+rear[3].join(' '),null,'#10264b',17)
 path(c,'M'+rear[1].join(' ')+' L'+rear[2].join(' ')+' L'+rear[3].join(' '),null,'#c7b082',2.4)
 function drawSheet(ang,z,x,tex,inset=0,isCover=false,light=0){
 let [A,B,C,D]=sheet(ang,z,x,inset)
 let dx=(B[0]-A[0])/616,dy=(B[1]-A[1])/616
 if(abs(dx)<.004)return
 c.save();c.transform(dx,dy,0,(D[1]-A[1])/640,...A)
 if(dx<0){c.save();c.translate(616,0);c.scale(-1,1);c.drawImage(verso,0,0,616,640);c.restore()}
 else c.drawImage(tex,0,0,616,640)
 if(isCover&&dx>0){
 let k=t*950-204
 c.globalCompositeOperation='screen'
 c.fillStyle=grad(c,k-143,0,k+139,91,'#ffffff00','#fff1c644','#eaffff00');c.fillRect(0,0,616,640)
 star(c,323,196,18+17*sin(t*6),.85)
 c.globalCompositeOperation='source-over'
 c.save();c.translate(609,327);c.rotate(release*1.38);c.scale(1-release*1.6,1);c.globalAlpha*=step(1,.74,t)
 c.shadowColor='#000719e0';c.shadowBlur=12;c.shadowOffsetY=11;c.drawImage(prism,-211,-60,223,120);star(c,-132,-8,15+13*step(.22,.58,t));c.restore()
 }
 if(light>0){c.fillStyle='rgba(255,242,198,'+light+')';c.fillRect(0,0,616,640)}
 c.restore()
 if(isCover)poly(c,[A,B,C,D],null,'#ccbb91',3)
 }
 drawSheet(0,h-10,5,page,13)
 const angle=open*PI
 if(angle>1.56){
  let L=sheet(angle,h,0),thick=102*step(1.65,2.31,t)
  let x1=L[2],x2=L[3]
  let stack=[x1,x2,[x2[0],x2[1]+thick],[x1[0],x1[1]+thick]]
  if(thick>0){
   poly(c,stack,grad(c,-585,0,0,64,'#976333','#fee8a5','#b79965','#f8da98','#90612f'))
   for(let i=1;i<22;i++){
    let v=i*thick/22
    path(c,'M'+x1[0]+' '+(x1[1]+v)+'L'+x2[0]+' '+(x2[1]+v),null,i%2?'#fadca088':'#35221d77',1.2)
   }
   poly(c,[stack[2],stack[3],[stack[3][0],stack[3][1]+9],[stack[2][0],stack[2][1]+9]],'#102044','#d9c38b',1.2)
  }
  drawSheet(angle,h,0,page,0,true,.14)
 }
 for(let j=0;j<6;j++){
 let f=step(1.11+.082*j,1.99+.11*j,t)
 if(f<=0)continue
 drawSheet(f*PI*.989,h+1.8*j,3,page,12,.0,.32+.21*sin(j))
 }
 if(angle<=1.56)drawSheet(angle,h,0,cover,0,true)
 let a1=step(1.02,1.74,t)*step(3.48,2.46,t)
 c.globalCompositeOperation='lighter'
 halo(c,0,-50,416,185,'#ffdb98',a1*.71)
 halo(c,0,-93,95,261,'#fff3b3',a1)
 c.restore();out.save();out.globalAlpha=alpha;out.drawImage(c.canvas,-540,0);out.restore()
}
function flutter(c,t){
 if(t<1.24||t>5.54)return
 c.save()
 for(let [a,v,spin,r,d,k] of petals){
  let u=t-1.37-d;if(u<0)continue
  let D=1-exp(-u*1.85),phi=a+.54*u
  let x=cos(phi)*v*.87*D+66*sin(3*u+a)
  let y=1180-v*(.67+.52*sin(a))*D-230*u+193*u*u
  if(abs(x)>639||y>2030||y<0)continue
  c.globalAlpha=k*step(0,.23,u)*step(2.86,1.04,u)
  local(c,x,y,()=>{
   let p='M-4 48C-19 9 -60 -13 -36 -40Q-16 -53 -2 -43C9 -37 48 -62 46 -22Q45 16 -4 48Z'
   path(c,p,grad(c,-35,14,41,-29,'#6984a6','#d9e6f0','#fffff9','#d0dfea'),'#ffffeb',1)
   path(c,'M-30 -42 Q-2 -30 11 -44 Q5 -22 -30 -42','#b1c2dd')
   path(c,'M-4 48Q32 15 44 -22Q43 17 -4 48Z','#7b92b1')
  },r/96*(.16+.84*abs(sin(spin*u+a))),a+spin*u,r/96)
 }
 c.restore()
}
function filmFrame(c,w,T){
 c.save();c.fillStyle='#000';c.fillRect(0,0,w,1920);c.translate(540,0)
 scene(c,T);inscription(c,T);book(c,T)
 let k=step(1.11,1.59,T)*step(2.1,1.56,T)
 halo(c,0,1136,610,769,'#ffe3a2',k*.56);halo(c,0,1121,469,20,'#fffff3',k)
 flutter(c,T)
 if(typeof sprout==='function')sprout(c,T)
 c.restore()
}

function prepare(still){
 const ids=surface(960,960),image=surface(960,960),line=surface(960,960)
 image.drawImage(still,320,200,320,320,0,0,960,960)
 onStem(ids,'rgb(1,0,0)',1.23)
 shapes.forEach((p,i)=>path(ids,p,'rgb('+(i+2)+',0,0)'))
 veins.forEach(d=>path(line,d,null,'#ffffff',4.7));onStem(line,'#fff',.23)
 let id=ids.getImageData(0,0,960,960).data,vein=line.getImageData(0,0,960,960).data,photo=image.getImageData(0,0,960,960).data
 const tag=(x,y)=>id[4*(Math.floor(y)*960+Math.floor(x))]-2
 layer=surface(1080,1560);coat=layer.createImageData(1080,1560);lightField=new Float32Array(1080*1560*3);pix=coat.data;glare=surface(216,312)
 seed=21809
 for(let count=0;count<68200;){
  let x=rand(43,911),y=rand(78,890),j=tag(x,y)
  if(j< -1||j>=shapes.length)continue
  let i=4*(Math.floor(y)*960+Math.floor(x)),br=photo[i+1]/255,stem=j===-1,bud=j>=9
  let d=1
  while(d<10&&j===tag(x-d,y)&&j===tag(x+d,y)&&j===tag(x,y-d)&&j===tag(x,y+d))d+=2
  let edge=d<=3,linear=vein[i+3]>165
  if(!stem&&!bud&&rand()>.6)continue
  if(!stem&&!linear&&!edge&&rand()>(bud?.63:.42))continue
  let color=bud?+(rand()<.04):(linear||stem&&rand()<.17?1:2)
  let glow=stem?(edge?.52:.213):bud?(edge?.83:.26):edge||linear?.81:.45
  let energy=glow*(.3+rand()**3*1.67)*(stem?1:bud?.51+br*.68:.57+br*.94)
  if(!edge&&d<9&&!stem&&!linear)energy*=.27
  let r=rand()<.014?rand(1.58,2.76):rand(.55,1.49)
  let rootX=[390,238,242,645,748,654,599,413,448][j]||0
  let rootY=[146,295,484,472,596,620,407,366,390][j]||0
  let baseTime=stem?1.47+(879-y)*.00129:bud?2.06+(j-9)*.016:1.67+(758-rootY)*.00097
  let v=rand(),ph=rand(TAU)
  let p={j,x:x-480,y:y-480,px:rootX-480,py:rootY-480,energy,r,color,ph,seed:v,at:baseTime+v*(stem?.065:.17),f:rand()}
  if(bud)rose.push(p);else foliage.push(p)
  count++
 }
 console.log('sampled',rose.length,'petal points +',foliage.length,'branch points')
}
function sprout(c,T){
 if(T<1.3||T>6.74)return
 lightField.fill(0)
 let age=T-1.3
 for(let [r,x,v,d,delay,ph] of pollen){
  let u=age-delay
  if(u<0)continue
  let R=(1-exp(-u*1.68))*(356+227*v)
  let X=cos(ph+u*.81)*R*(.72+x*.56),Y=1206-(1-exp(-1.61*u))*(608+480*sin(ph+u*.81)*(1+.67*d))+164*u*u-149*u
  let a=step(0,.16,u)*step(2.48,.45,u)
  point(X,Y,r,a*(.25+.7*(.5+.5*sin(5*T+ph))**4),+(ph>2.4))
 }
 let s=step(1.68,3.12,T),u=step(3.95,5.31,T)
 let scale=1.017+.041*sin(T*3+.7),tilt=-.057*cos(T*2.47),ca=cos(tilt),sa=sin(tilt)
 let Y0=953+30*(1-step(1.54,2.68,T))+23*cos(T*3)
 let fade=step(6.74,4.26,T)*(1-.922*step(4.15,5.25,T))
 let glow=step(2.17,3.29,T)*step(5.26,4,T)
 halo(c,68,730,446,379,'#cadfff',glow*.167)
 const emit=(p,x,y,alpha,pulse=1)=>{
   let f=step(4.01+p.seed*.056,5.16+.064*p.f,T)
   let X=mix((x*ca-y*sa)*scale+155*(1-step(2.03,3.16,T)),p.x*.5,f),Y=mix(Y0+(x*sa+y*ca)*scale,960+p.y*.5,f)
   let v=alpha*p.energy*fade*(.69+.79*(.5+.5*sin(6*T+p.ph))**5)
   point(X,Y,p.r*(1.01-.37*f)*pulse,v,p.color)
 }
 for(let p of foliage){
  let a=T-p.at;if(a<0)continue
  if(p.j<0){
    let w=1-step(.03,.38,a)
    emit(p,p.x+67*w*sin(7*a+p.ph),p.y+w*111*p.f,step(0,.23,a)*(.68+.32*step(400,130,p.y)),.94)
  }else{
    let q=step(.01,.62,a),theta=(1-q)*(p.j%2?1.46:-1.15)
    let dx=(p.x-p.px)*q,dy=(p.y-p.py)*q
    let x=p.px+dx*cos(theta)-dy*sin(theta)+(1-q)*63*sin(p.ph)
    let y=p.py+dy*cos(theta)+dx*sin(theta)+(1-q)*53*cos(p.ph)
    emit(p,x,y,step(.03,.55,a),.98)
  }
 }
 // A cupped rose unfurls from its calyx. Each folded petal has its own angular velocity.
 for(let p of rose){
  let a=T-p.at;if(a<0)continue
  let q=step(.008,.931,a),fold=1-q,flight=1-step(.018,.61,a)
  let theta=(.37+sin(p.j*4.3)*.49)*fold
  let dx=(p.x-48)*(.22+.78*q),dy=(p.y+73)*(.54+.46*q)
  let x=48+dx*cos(theta)-dy*sin(theta)
  let y=-73+dy*cos(theta)+dx*sin(theta)
  let R=flight*(91+p.f*307),phase=fold*5.6+p.ph
  let k=step(.04,.76,a)
  x+=R*cos(phase);y+=R*sin(phase)+flight*103
  emit(p,x,y,k*(.23+.77*q),1.04)
 }
 shine(c,.79)
 if(T>1.41&&T<4.98){
  let f=step(1.48,2.44,T),a=step(1.41,1.68,T)*step(2.9,2.41,T)
  let x=3+86*f,y=1379-537*f
  halo(c,x,y,109,129,'#fff4b3',a*.62);star(c,x,y,44,a)
  for(let [px,py,d] of [[-122,202,0],[-70,25,.18],[242,107,.43],[26,-242,.65],[181,-177,1.04],[33,-345,1.23],[-223,9,1.4]]){
    let z=exp(-(((T-2.43-d)/.181)**2)),m=1-.5*u
    star(c,(px*ca-py*sa)*m,960+(px*sa+py*ca)*m,39*z+.1,z)
  }
 }
}


