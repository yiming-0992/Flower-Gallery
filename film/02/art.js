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
  pix[k]=a*365+b*402+g*116;pix[k+1]=a*327+b*181+g*272;pix[k+2]=a*311+b*76+g*156;pix[k+3]=255
 }
 layer.putImageData(coat,0,0)
 c.save();c.globalCompositeOperation='lighter'
 c.drawImage(layer.canvas,-540,130)
 glare.clearRect(0,0,216,312);glare.drawImage(layer.canvas,0,0,216,312)
 c.globalAlpha=boost;c.drawImage(glare.canvas,-540,130,1080,1560)
 c.globalAlpha=boost*.5;c.filter='blur(12px)';c.drawImage(glare.canvas,-540,130,1080,1560)
 c.restore()
}



// Drawing coordinates follow the 360 x 320 crop at (320,200), enlarged 2.5 times.
// The first three contours are the two leaves and the shadow under the flower.
const pieces=[
'M546 354 Q735 295 804 477 Q778 612 571 604 L487 533 Z',
'M368 579 Q521 589 523 671 Q507 742 456 757 Q368 715 368 579Z',
'M133 320Q112 204 277 188Q445 110 573 236Q702 367 563 577Q362 716 184 554Z',
'M315 334 Q172 323 105 394 Q88 481 206 513 L398 388Z',
'M255 253 Q153 184 71 275 Q58 284 78 339 L170 405 L390 386Z',
'M146 289 Q126 240 157 171 Q179 162 239 166 Q299 119 404 216 L398 425 Q294 426 193 362Z',
'M333 493 C226 490 130 478 134 562 Q144 633 170 629 L255 633 Q375 590 399 449Z',
'M346 592 Q366 701 458 704 Q456 665 511 664 C536 627 474 581 430 489Z',
'M455 198 Q517 144 542 159 C611 189 642 153 618 277 Q627 311 651 316 Q706 331 640 415 L411 395Z',
'M547 332 Q588 353 647 401 Q684 431 670 504 Q632 540 591 543 L412 462Z',
'M374 465 C452 398 577 444 598 542 Q607 564 584 602 Q581 651 549 657 Q512 667 492 658 Q454 625 397 621Z',
'M177 375 C208 354 314 319 379 405 Q434 467 428 567 Q412 656 299 677 C265 678 230 619 227 576 Q200 551 138 548 Q101 439 177 375Z',
'M202 360 Q127 303 148 231 Q154 179 235 169 Q268 146 280 112 Q304 85 374 112 Q390 121 417 154 Q502 157 441 217 C384 237 390 289 379 399 Q271 314 202 360Z',
'M297 546 Q325 404 437 382 Q541 434 493 564 Q483 611 457 631 Q339 616 297 546Z',
'M338 312 C278 214 370 209 419 201 Q441 193 461 215 Q508 242 520 266 Q528 294 537 337 C549 412 469 380 403 415Z',
'M379 408 Q487 300 535 344 C563 392 631 382 617 438 Q624 484 608 492 Q544 495 478 543 Q400 542 379 408Z',
'M264 418 Q268 348 323 317 Q386 321 413 267 Q385 367 390 442 Q411 537 353 574 Q280 616 270 574 L260 545 Q185 481 264 418Z',
'M303 462 Q289 522 342 549 Q380 571 393 525 Q420 469 439 432 Q443 382 408 371 Q345 365 303 462Z',
'M337 350 C379 340 400 282 406 273 Q471 254 520 302 Q552 339 539 403 Q504 357 453 352 Q412 349 363 415Z',
'M437 437 Q436 382 407 374 Q460 346 499 381 Q524 398 558 411 Q561 456 524 476 Q503 449 468 436 Q440 415 437 437Z',
'M326 333 Q359 346 360 397 Q320 448 381 468 Q371 501 299 479 Q266 416 326 333Z',
'M357 426 Q358 363 404 359 Q436 351 465 381 Q404 360 391 426 Q380 451 357 426Z',
'M362 433 Q403 421 409 405 Q403 482 345 478 Q310 450 346 392 Q341 429 362 433Z'
].map(s=>new Path2D(s))
const dews=[[298,452,22],[335,454,10],[291,403,12],[318,346,8],[334,332,9],[347,337,5],[395,212,8],[410,205,10],[482,231,6],[508,263,10],[522,292,6],[531,383,16],[578,420,17],[595,410,7],[564,388,6],[201,396,6],[212,383,5],[496,451,6],[461,438,11],[463,550,5],[549,591,8]]
let dust=[],layer,coat,lightField,pix,glare,back,porcelain,seal,doors=[],stars=[],motes=[],frags=[],hands=[],pearlDew
function dew(c,x,y,r,opaque=1){
 c.save();c.globalAlpha*=opaque
 let g=stops(c.createRadialGradient(x+r*.3,y+r*.42,0,x,y,r),['#ffeccdec','#ffe7ce40','#3c162ca6','#ffece9a6'])
 dot(c,x,y,r,g);dot(c,x-r*.39,y-r*.45,r*.19,'#fffde6');c.restore()
}
function roseGold(c,x,y,X,Y){
 return grad(c,x,y,X,Y,'#682f21','#d4875e','#ffe4b2','#fffbdb','#c3794d','#783921','#f0af76','#fff0c0','#8d4d2d')
}
function pearl(c,x,y,r){
 c.save();c.shadowColor='#531a1698';c.shadowOffsetY=r*.24;c.shadowBlur=r*.44
 let g=stops(c.createRadialGradient(x-r*.32,y-r*.44,0,x,y,r),['#fff','#fff4df','#eed1be','#ac7866','#ffefcb'])
 dot(c,x,y,r,g);c.restore()
}
function flowerTexture(){
 const c=surface(900,800)
 pieces.forEach((p,i)=>{
 c.save()
 let a=i*2.159+1,g=grad(c,390-cos(a)*194,402-sin(a)*190,390+cos(a)*180,402+sin(a)*190,...(i<2?['#1f322a','#48664a','#7a9b65','#394e32']:['#c49585','#f6ded0','#fffdf5','#fffbed','#fce0ce']))
 c.shadowColor='#692826a3';c.shadowBlur=19;c.shadowOffsetY=10;path(c,p,g,'#fff2ce',2);c.restore()
 })
 dews.forEach(([x,y,r])=>dew(c,x,y,r))
 texture(c,7);return c.canvas
}
function leaf(c,x,y,s,a){
 local(c,x,y,()=>{
 c.save();c.shadowColor='#64392488';c.shadowOffsetY=4;c.shadowBlur=5
 path(c,'M0 0 C-33 -20 -34 -79 7 -113 C22 -59 52 -45 0 0Z',grad(c,-28,-41,25,-56,'#0f3229','#47705a','#8c9766','#224333','#13362a'),'#d4a972',1.4)
 c.restore()
 path(c,'M0 0 Q-9 -54 7 -113 M-2 -25 L14 -52 M-3 -42 L-22 -66 M-2 -57 L15 -83 M-1 -71 L-13 -84',null,'#fff1b591',1.3)
 dew(c,6,-43,6)
 },s,a)
}
function bouquet(c,x,y,s,a){
 local(c,x,y,()=>{
 let g=roseGold(c,-115,-47,105,138)
 for(let i=0;i<2;i++)local(c,0,0,()=>{
 path(c,'M-4 0 Q104 10 183 54 M82 13 Q113 -5 135 2 M126 28 Q161 34 173 13',null,g,3)
 for(let j=0;j<6;j++){let x=119+11*j,y=-4-4*j;pearl(c,x,y,rand(2.4,6.4))}
 leaf(c,89,14,.64,1.15);leaf(c,67,26,.71,2.18);leaf(c,126,32,.52,1.82)
 for(let j=0;j<3;j++)pearl(c,164+j*16,39+j*5,7-j)
 },1,i*1.69)
 for(let [u,v,r,a] of [[8,44,1.19,2.79],[18,67,.8,2.36],[37,-1,.88,1.09],[21,40,1,2.08]])leaf(c,u,v,r,a)
 c.save();c.shadowBlur=19;c.shadowOffsetY=9;c.shadowColor='#63262a9c';c.drawImage(porcelain,-135,-133,300,267);c.restore()
 c.drawImage(porcelain,42,-5,122,109)
 },s,a)
}
function border(c,x,y,w,h,r,col,l){
 const p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,null,col,l)
}
function makeDoor(sign){
 const c=surface(720,1008);c.scale(2.4,2.4)
 if(sign>0){c.translate(300,0);c.scale(-1,1)}
 let g=roseGold(c,0,0,290,399)
 c.fillStyle=grad(c,0,0,258,401,'#cf927a','#fff2d7','#f4d6bc','#fbe6d1','#edbda5','#d4a082');c.fillRect(0,0,300,420)
 let shell=grad(c,0,0,285,374,'#ffefe1','#e7c5b9','#fff6e7','#fae1d6','#e6b3a6','#f9d5c4')
 let pp=new Path2D();pp.roundRect(11,11,288,398,[32,2,2,32]);path(c,pp,shell,g,4)
 c.save();c.clip(pp)
 for(let j=-22;j<=44;j++){
 let x=j*17;path(c,'M'+x+' 0l168 420 M'+x+' 0l-168 420',null,'#b8706a20',1.7)
 }
 for(let i=0;i<17;i++)for(let j=0;j<10;j++)dot(c,14+i*17,42*j,1.7,'#fff8e9bf')
 c.restore()
 c.strokeStyle=g;c.lineWidth=2
 for(let j of [0,1])local(c,0,j*420,()=>{
 path(c,'M25 200 L25 91 Q75 91 75 30 H280 M28 32 Q39 52 47 60 Q52 35 28 32 M40 41 L62 38 M31 57 L36 67',null,g,1.8)
 path(c,'M26 120 Q39 83 77 79 Q78 52 110 31 M75 78 Q61 52 84 45 M48 79 Q41 65 28 81',null,g,1.5)
 for(let i=0;i<9;i++)pearl(c,102+i*20,16,2.87)
 },1,0,j?-1:1)
 for(let y of [87,332]){c.fillStyle=g;c.fillRect(0,y-24,14,48);pearl(c,8,y,5)}
 // Paired inlaid gardenias opposite each other across the seam.
 if(sign<0)bouquet(c,96,106,.798,-.16)
 else local(c,0,420,()=>bouquet(c,102,112,.84,-.1),1,0,-1)
 local(c,14,sign<0?394:28,()=>{
 path(c,'M8 1 Q88 -26 104 -90 Q134 -173 240 -118 M117 -102 Q179 -159 164 -213 M65 -33 Q95 -63 65 -127 M43 -16 Q56 -83 14 -105',null,g,2.4)
 for(let i=0;i<10;i++){
 local(c,111+6*i,-95-i*10,()=>path(c,'M0 0 Q10 -22 27 -20 Q17 0 0 0Z',g),.87,i%2?-.22:-1.28)
 }
 leaf(c,49,-19,.7,-.2);leaf(c,94,-53,.63,.92);leaf(c,105,-92,.65,-.82)
 c.drawImage(porcelain,14,-135,131,116)
 pearl(c,56,-122,6);pearl(c,133,-54,6)
 },.9,0,sign<0?.9:-.9)
 c.fillStyle=g;c.fillRect(0,0,300,9);c.fillRect(0,411,300,9);c.fillRect(291,0,9,420);c.fillRect(0,0,6,420)
 texture(c,11);return c.canvas
}
function band(c,x,y,r,a,b=1,wide=7){
 local(c,x,y,()=>{
 let p=new Path2D();p.arc(0,0,r,0,TAU)
 path(c,p,null,roseGold(c,-r*.8,-r*.95,r,r),wide);path(c,p,null,'#ffebac',.78)
 star(c,-r*.707,-r*.707,wide*1.92,.95)
 },1,a,b)
}
function makeSeal(){
 let c=surface(590,590);c.scale(2.5,2.5);c.translate(118,118)
 let g=roseGold(c,-82,-84,79,88)
 for(let i=0;i<16;i++)local(c,0,0,()=>path(c,'M-14 -75 Q-4 -111 0 -112 Q4 -111 14 -75Z',g,'#fff0c9',1),1,i*PI/8)
 dot(c,0,0,89,g);dot(c,0,0,83,'#692f26');dot(c,0,0,81,g);dot(c,0,0,70,grad(c,-53,-72,45,60,'#7c253a','#a4404c','#5a1827','#401525'))
 for(let i=0;i<48;i++){let a=i*TAU/48;pearl(c,cos(a)*76,sin(a)*76,3.64)}
 for(let i=0;i<2;i++){pearl(c,0,i?94:-94,6);star(c,0,i?44:-44,7)}
 return c.canvas
}


function skyTexture(){
 const w=666,h=1184,c=surface(w,h),im=c.createImageData(w,h),rgba=im.data
 const table=Array.from({length:65536},()=>rand())
 function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=step(0,1,x-i),b=step(0,1,y-j),k=(i+317*j)&65535
 return mix(mix(table[k],table[(k+1)&65535],a),mix(table[(k+317)&65535],table[(k+318)&65535],a),b)
 }
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
 let x=i/w-.5,y=j/h,v=exp(-x*x*2.2-((y-.481)**2)*19)
 let q=.5*noise(x*4,y*9)+.29*noise(x*9,y*19)+.14*noise(x*23,y*52)+.07*noise(x*60,y*117)
 let cloud=.5*noise(x*6,y*39+q*3)+.31*noise(x*14,y*67+q*5)+.19*noise(x*49,y*135+q*9)
 let silk=pow(cloud,3)*exp(-((y-.675)**2)*71)
 let rim=exp(-((y-.59)**2)*38),glow=v*pow(q,1.44)*1.22
 let u=(j*w+i)*4,n=rand(-2.3,2.3)
 rgba[u]=13+40*v+91*glow+136*silk+rim*16+n;rgba[u+1]=6+10*v+55*glow+79*silk+rim*4+n
 rgba[u+2]=16+15*v+54*glow+89*silk+rim*7+n;rgba[u+3]=255
 }
 c.putImageData(im,0,0);c.scale(w/1080,w/1080);c.translate(540,0)
 for(let i=0;i<122;i++){
 let x=rand(-575,575),y=rand(45,1710),r=rand(4,63)
 if(abs(x)<318)continue
 halo(c,x,y,r*1.59,r*1.59,'#ffba8f',rand(.08,.23));dot(c,x,y,r*.65,'#fff8e70c')
 }
 return c.canvas
}
function init(){
 seed=213
 porcelain=flowerTexture();seal=makeSeal();doors=[makeDoor(-1),makeDoor(1)]
 back=skyTexture()
 stars=Array.from({length:380},()=>[rand(-538,538),rand(0,1920),rand(2,10),rand(.62,3),rand(.43,1.58)])
 for(let i=0;i<1930;i++)motes.push([rand(TAU),rand(15,99),rand(.53,2.53),rand(-1,1),rand(0,6)])
 for(let i=0;i<68;i++)frags.push([rand(TAU),rand(480,1470),rand(-5,5),rand(.29,1.46),rand(.2,1.3),rand(37,104)])
}
function ambience(c,t){
 let strength=1-.66*step(1.97,3.2,t)-.34*step(3.5,5.61,t)
 if(strength>0){
 c.save();c.globalAlpha=strength;c.drawImage(back,-540,0,1080,1920)
 halo(c,30,903,661,739,'#ffa45e',.32)
 // incomplete lunar halos framing the two rings
 c.globalCompositeOperation='lighter'
 local(c,0,939,()=>{
 for(let k=0;k<3;k++){
 c.strokeStyle=grad(c,0,-488,0,476,'#fdb98b00','#ffe9bb6c','#ffc47509','#ffdeb228','#ffeac000')
 c.lineWidth=k===1?1.9:1;c.beginPath();c.arc(0,0,[431,445,452][k],0,TAU);c.stroke()
 }
 for(let j=0;j<8;j++){let a=j*PI*.25+t*.156;star(c,445*cos(a),445*sin(a),j%2?7:17,.82)}
 },1,t*.07)
 halo(c,-5,1309,442,69,'#ffb97d',.33)
 c.restore()
 }
 c.save();c.globalCompositeOperation='lighter'
 for(let [x,y,p,r,h] of stars){
 let Y=y-t*9+sin(t*.92+p)*14, a=.24+.62*pow(.5+.5*sin(2*h*t+p*4),3)
 let visible=1-step(2,5.3,t)*step(342,435,Y)*step(1540,1440,Y)
 if(visible<.01)continue
 c.globalAlpha=a*(.5+.5*strength)*visible
 dot(c,x+14*cos(p+t*.8),Y,r,'#ffcf98')
 if(r>2.61)star(c,x+14*cos(p+t*.8),Y,5+14*(.5+.5*cos(p+t*3)),.73)
 }
 c.restore()
}
function header(c,t){
 let alpha=step(1.33,.56,t)
 if(!alpha)return
 c.save();c.translate(0,-30*(1-alpha));c.globalAlpha=alpha;c.textAlign='center'
 c.fillStyle=grad(c,0,255,0,394,'#e7aa73','#fff3cf','#fff3da','#e9aa86')
 c.font='106px SimSun,serif'
 Array.from('永恒之约').forEach((ch,i)=>c.fillText(ch,(i-1.5)*149,372))
 c.font='italic 43px "Palatino Linotype"';c.fillStyle='#ffdcb2';c.fillText('A promise in bloom',0,467)
 for(let sign of [-1,1])local(c,sign*230,452,()=>{
 path(c,'M0 0H114',null,grad(c,0,0,114,0,'#ffe6b9cc','#ffe4b000'),1.5);star(c,0,0,9)
 },sign,0,1)
 c.restore()
}
function drawBox(c,t){
 const open=step(1.13,2.25,t),v=step(0,1.17,t),lift=step(.7,1.5,t),a=.092*(1-v)
 let y=1000-18*sin(PI*t*.91)+67*open
 const s=1.03+.099*lift+.14*open
 let split=step(1.3,2.4,t),depth=88+11*cos(t*3)
 let A=step(2.51,1.75,t)
 if(t<2.52){
 c.save();c.globalAlpha=A
 local(c,0,y,()=>{
 let g=roseGold(c,-300,-240,300,200)
 let x=56*(1-v)
 // Ivory lacquer body, beveled base and rosewood lining
 poly(c,[[-304,-207],[-255+x,-211-depth],[244+x,-211-depth],[304,-207]],grad(c,-250,-271,300,-165,'#cf997d','#fff6d9','#efc5af','#ffeddb'),g,6)
 
 poly(c,[[304,-207],[244+x,-211-depth],[244+x,141],[304,205]],'#ad7360',g,8)
 c.fillStyle=grad(c,0,-210,0,222,'#36101f','#9e3f44','#551321');c.fillRect(-305,-214,610,435)
 border(c,-305,-214,610,435,5,g,14)
 c.fillStyle=g;c.fillRect(-310,214,620,16)
 c.fillStyle='#83362f';c.fillRect(-303,230,606,8)
 c.fillStyle=g;c.fillRect(-287,238,574,8)
 for(let i of [-1,1]){pearl(c,246*i,249,15);pearl(c,246*i,257,10)}
 halo(c,0,4,353,220,'#ffcf90',open)
 if(open>.05){
 for(let j=0;j<5;j++){
 c.save();c.translate(0,0);c.rotate(j*TAU/5-t*.52);path(c,'M0 0 Q-135 -91 0 -192Q121 -81 0 0',null,'#ffeac5aa',2);c.restore()
 }}
 for(let i of [-1,1]){
 let angle=2.24*step(1.11+(i>0?.065:0),2.04+(i>0?.05:0),t)
 c.save();c.translate(i*(300+split*210),0)
 let skew=-i*sin(angle)*.22,f=cos(angle)
 c.transform(f,skew,0,1+.18*sin(angle),0,0)
 c.drawImage(doors[(i+1)/2],i<0?0:-300,-210,300,420)
 let loc=900*(t-.13)-500-i*150
 c.fillStyle=grad(c,loc-126,-80,loc+67,-41,'#fff3ce00','#fff8d96b','#ffecb900');c.fillRect(i<0?0:-300,-210,300,420)
 if(f<0){c.fillStyle='#441229cd';c.fillRect(i<0?0:-300,-210,300,420)}
 c.restore()
 }
 // Full porcelain flower and enamel leaves set into the crown
 local(c,x*.38,-249,()=>{
 leaf(c,-55,1,1.57,-1.44);leaf(c,39,13,1.39,1.42);leaf(c,19,4,1.35,1.02);leaf(c,-40,4,1.22,-.95)
 c.save();c.shadowBlur=23;c.shadowColor='#591911c2';c.shadowOffsetY=13
 c.drawImage(porcelain,-119,-119,262,231);c.restore()
 star(c,16,-20,16+10*sin(t*6))
 },1.04,.02,.84)
 // An enamel rosette splits away as the rings float up
 let lock=step(1.36,.82,t)
 if(lock>0)local(c,0,1,()=>{c.shadowColor='#58211399';c.shadowBlur=14;c.shadowOffsetY=7;c.drawImage(seal,-118,-118,236,236)},lock,t*t*.38)
 halo(c,0,0,17+open*283,302,'#ffd191',step(.8,1.44,t))
 },s,a,s)
 c.restore()
 }
}
function vows(c,t){
 if(t>3.12)return
 let fly=step(.57,1.64,t),orbit=step(1.36,2.95,t),Y=1000-18*sin(PI*t*.91)-111*fly+34*orbit
 c.save();c.translate(0,Y);c.rotate(.075+fly*-.36+.54*orbit)
 for(let i of [-1,1]){
  let X=(21+122*fly)*(1-orbit)*i, r=32+185*fly+239*orbit
  c.save();c.globalAlpha=step(2.37,1.51,t)
  band(c,X,0,r,i*.47*orbit,1-.51*orbit,7+5*fly)
  c.restore()
 }
 c.globalCompositeOperation='lighter'
 for(let j=0;j<motes.length;j++){
 let [a,v,r,b,h]=motes[j],i=j%2?1:-1,q=a+i*.53*t
 let T=step(1.4,2.81,t),R=32+185*fly+239*orbit+v*b*(.1*fly+1.2*T)
 let x=cos(q)*R+i*(21+122*fly)*(1-orbit),y=sin(q)*R*(1-.39*orbit)+T*(i*241*sin(q*2)-112*b)+v*b*T*2.8
 let alpha=step(.45,1.35,t)*step(3.03,1.68,t)*(.44+.48*cos(h+t*4)**2)
 c.globalAlpha=alpha;dot(c,x,y,r,'#ffab65')
 if(j%75===0)star(c,x,y,17,alpha)
 }
 c.restore()
}
function scattered(c,t){
 let u=t-1.44
 if(u<0||u>3.24)return
 let d=1-exp(-u*1.35)
 c.save()
 for(let [a,v,rv,depth,p,w] of frags){
 let x=cos(a+u*.32)*v*d*.76,y=934+sin(a+u*.32)*v*d*.74-u*310+u*u*228
 if(abs(x)>676||y>2030||y<0)continue
 c.globalAlpha=step(0,.23,u)*step(2.29,1.08,u)*.78
 local(c,x,y,()=>{
 c.rotate(rv*u);c.scale(.35+abs(sin(3*u+p))*.72,1)
 path(c,'M0 35 Q-35 17 -35 -13 C-34 -38 -15 -27 -7 -38 Q2 -47 23 -37 Q53 -23 21 19Z',grad(c,-31,21,25,-23,'#c5786c','#fff3df','#ffe7d4','#bc7670'),'#f6d7b7',1)
 path(c,'M-4 28 Q26 9 24 -30 Q42 -18 25 9Z','#fff6de99')
 dew(c,5,-10,6)
 },w/81*depth)
 }
 c.restore()
}


// Label the visible petal at each sample, preserving curled edges and occlusion.
function prepare(still){
 const ids=surface(900,800),pic=surface(900,800)
 pic.drawImage(still,320,200,360,320,0,0,900,800)
 const photo=pic.getImageData(0,0,900,800).data
 pieces.forEach((piece,i)=>path(ids,piece,'rgb('+(i+1)+',0,0)'))
 let id=ids.getImageData(0,0,900,800).data
 layer=surface(1080,1560);coat=layer.createImageData(1080,1560);lightField=new Float32Array(1080*1560*3)
 pix=coat.data;glare=surface(216,312)
 seed=1682
 let info=pieces.map(()=>[0,0,0])
 for(let i=0;i<id.length;i+=4)if(id[i+3]&&id[i]){let a=info[id[i]-1];a[0]+=(i/4)%900-383;a[1]+=Math.floor(i/3600)-412;a[2]++}
 info=info.map(([x,y,n])=>Math.atan2(y/n,x/n))
 const label=(x,y)=>id[4*(Math.floor(y)*900+Math.floor(x))]-1
 
 for(let k=0;k<60500;){
 let X=rand(58,817),Y=rand(87,765),j=label(X,Y),i=4*(Math.floor(Y)*900+Math.floor(X))
 if(j<0||j>=pieces.length||photo[i+1]<9)continue
 let d=1
 while(d<11&&j===label(X-d,Y)&&j===label(X+d,Y)&&j===label(X,Y-d)&&j===label(X,Y+d))d+=2
 const leaf=j<2
 let edge=d<=3,light=photo[i+1]/237
 if(!edge&&rand()>(leaf?.25:.3+.42*light))continue
 let x=X-383,y=Y-412,base=info[j],ang=Math.atan2(y,x),R=Math.hypot(x,y),q=rand()
 let hi=edge?1:0,ink=pow(light,.75)
 let value=(edge?1.36:.38)*(.16+ink)*(.28+q**3*1.86)
 if(!edge&&d<=9)value*=.089
 if(leaf)value=(edge?1.09:.51)*(.43+q**3)*(.39+1.52*light)
 const v=rand()
 let sz=v>.986?rand(2.1,3.68):rand(.62,1.89)
 let kind=leaf?2:rand()<(edge?.105:.021)?1:0
 let phi=rand(TAU),S=rand(),curl=rand(),lift=(j<2?-.18:(j-9)*.023+.038*cos(ang*3+j))*R
 let depth=j<2?-68:(j-10)*4.6+lift*.54+(edge?7:0)
 const dirX=cos(base),dirY=sin(base)
 dust.push({x,y,j,u:x*dirX+y*dirY,v:y*dirX-x*dirY,cx:dirX,cy:dirY,R,base,ang,delay:.1*rand()+.33*(j/23)+(.13*j)%0.091,
  edge,gl:value,size:sz,kind,phi,S,curl,z:depth,finalX:(X-400)*1360/2400,finalY:960+(Y-400)*1360/2400})
 k++
 }
 for(let i=0;i<4096;i++)hands.push([rand(TAU),rand(136,920),rand(.55,2.6),rand(.37,1),rand(1,4.76),rand()])
 console.log('gardenia points',dust.length)
}
function flowerMotion(T){
 const t=T-1.37,B=step(1.67,3.38,T),A=step(3.82,5.32,T)
 let center=939+91*(1-step(1.62,2.59,T))-126*sin(PI*step(1.6,2.79,T))+19*cos(T*3.1)
 let size=(.48+.86*step(1.68,3.1,T))*(.96+.043*sin(4*T))
 let angle=-.41+.68*step(2.22,4.52,T)
 let tilt=.86-.79*step(1.75,3.14,T)+.048*sin(T*4)
 return {t,B,A,center,size,angle,tilt}
}
function bloom(c,T){
 if(T<1.31||T>6.61)return
 const {t,B,A,center,size,angle,tilt}=flowerMotion(T)
 lightField.fill(0)
 const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt)
 for(let [a,r,s,m,g,offset] of hands){
  let u=t-offset*.24;if(u<0)continue
  let f=1-exp(-u*2.4),theta=a+f*g,rx=(117+r*f)*(1+.19*sin(4*theta+g))
  let x=cos(theta)*rx,y=1000+sin(theta)*rx*.76-164*u+74*u*u
  let v=step(0,.35,u)*step(3.23,.61,u)*m*(.45+.79*sin(u*4+a)**4)
  point(x,y,s,v,+(offset>.26))
 }
 let reveal=step(1.4,1.96,T)*step(6.51,4.66,T)
 for(let p of dust){
  let u=t-p.delay
  if(u<0)continue
  let unfold=step(.07,1.27,u),m=step(3.96+p.S*.074,5.17+p.S*.1,T)
  let bend=(1-unfold)*1.31+.096*sin(p.j*4.9+T*2.1)
  let radial=p.u*cos(bend),tangent=p.v*(.36+.64*unfold)
  let x=p.cx*radial-p.cy*tangent,y=p.cy*radial+p.cx*tangent
  let z=p.z+p.u*sin(bend),pY=y*ct-z*st
  let M=1530*size/(1530-(y*st+z*ct))
  let X=(x*ca-pY*sa)*M,Y=center+(pY*ca+x*sa)*M
  let w=1-step(.04,1.21,u),q=p.ang+3.8*w+p.phi*.365,R=p.R*.86+165*p.curl
  X=mix(X,cos(q)*R,w);Y=mix(Y,949+sin(q)*R*.68+97*cos(q*3),w)
  X=mix(X,p.finalX,m)+sin(m*PI)*(17*p.cy+17*sin(p.ang*3))
  Y=mix(Y,p.finalY,m)-sin(m*PI)*(12*p.cx+11*cos(p.ang*3))
  let alpha=step(.0,.72,u)*(.17+.83*unfold)*(.72+.66*(.5+.5*sin(6.29*T+p.phi))**5)
  let dim=(1-.95*A)*reveal*(.56+.44*step(2.46,3.19,T))
  point(X,Y,p.size*(1.08-.43*m),p.gl*alpha*dim,p.kind)
 }
 shine(c,.9)
 // Specular dew moves with the spiral, then settles on the real photographed drops.
 let k=step(2.62,3.37,T)*step(5.37,4.05,T)
 if(k>0){
 for(let j=0;j<dews.length;j++){
 let [x,y,r]=dews[j],u=x-383,v=y-412
 let X=mix((u*ca-v*sa)*size,(x-400)*1360/2400,A),Y=mix(center+(u*sa+v*ca)*size,960+(y-400)*1360/2400,A)
 dew(c,X,Y,r*.83*size,k*.84);star(c,X-r*.29,Y-r*.32,r*1.5,k*(.5+.5*sin(T*7.2+j*4.6))**4)
 }
 }
}
function filmFrame(c,w,t,still){
 c.save();c.fillStyle='#000';c.fillRect(0,0,w,1920);c.translate(540,0)
 ambience(c,t)
 if(t<2.53){header(c,t);drawBox(c,t)}
 vows(c,t)
 if(t>1.25&&t<2.66){
 let e=step(1.23,1.68,t)*step(2.48,1.79,t)
 halo(c,0,983,595,506,'#ffca83',.96*e);halo(c,0,975,606,64,'#ffefb7',.91*e)
 halo(c,-12,997,254,300,'#ffffdf',.71*e)
 }
 scattered(c,t)
 bloom(c,t)
 if(t>=3.89){
 let z=step(3.89,5.69,t)
 c.save();c.globalCompositeOperation='lighter'
 halo(c,280,128,708,540,'#8d4149',z*.195);halo(c,-342,1820,804,513,'#8e4439',z*.18)
 for(let i of [-1,1]){
 local(c,0,i===1?222:1675,()=>{
 c.globalAlpha=.58*z
 band(c,-27,0,43,.22,.96,2.6);band(c,27,0,43,-.22,.96,2.6)
 for(let j of [-1,1]){local(c,j*98,0,()=>{
 path(c,'M0 0H178',null,grad(c,0,0,178,0,'#f0c8a8bb','#f0c8a800'),1.47);star(c,0,0,8,z)
 },j,0,1)}
 },i===1?.91:.65)
 }
 c.restore()
 }
 c.restore()
}

