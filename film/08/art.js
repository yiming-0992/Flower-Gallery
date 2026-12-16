const K=3, title="一颗真心"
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






const silk=(c,x,y,X,Y)=>grad(c,x,y,X,Y,'#516588','#bdd5e2','#fffff6','#e5cf9d','#798899','#e5f6ff','#fff8ea','#8a8b84','#ddd7bf')
const brass=(c,x,y,X,Y)=>grad(c,x,y,X,Y,'#725231','#e3be75','#fff1b3','#f2d593','#9f7442','#fff3c8','#ae7d4f')

let layer,coat,glare,pix,lightField,sky,stars=[],pollen=[],petals=[],flower=[],dust=[]
function ring(c,x,y,w,h,fill,stroke,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
function rect(c,x,y,w,h,r,fill,g,l=1){let p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,fill,g,l)}
function pearl(c,x,y,r){
 dot(c,x,y,r+1,'#4c352e')
 dot(c,x,y,r,stops(c.createRadialGradient(x-r*.35,y-r*.45,r*.07,x,y,r),['white','#fff6d2','#d9aed0','#806065','#ffe0aa']))
}


const ink=['#ffcb7a','#ffca62','#ffc7bc','#c4eaff'][K],cool=['#96753a','#193e77','#603850','#493a76'][K],eng=['An unsent letter','Under the same moon','One last bloom','A true heart'][K]
function textAt(c,s,x,y,size,color){c.fillStyle=color;c.font='italic '+size+'px "Palatino Linotype"';c.textAlign='center';c.fillText(s,x,y)}
function tile(w,h,paint,grain=9){
 let c=surface(w,h);c.lineJoin='round';c.lineCap='round';c.translate(w/2,h/2);paint(c,w,h)
 if(grain)texture(c,grain);return c.canvas
}
function fade(c,a,f){if(a<=0)return;c.save();c.globalAlpha*=sat(a);f();c.restore()}
let drawList=[],cam,ctx3
function begin(c,x,y,s,yaw,pitch,roll=0){ctx3=c;cam={x,y,s,yaw,pitch,roll};drawList=[]}
function xyz(x,y,z,a){return [x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]}
function project([x,y,z]){
 let a=cam.pitch,b=cam.roll
 ;[x,y,z]=xyz(x,y,z,cam.yaw)
 let v=y*cos(a)+z*sin(a),d=z*cos(a)-y*sin(a)
 return [cam.x+cam.s*(x*cos(b)-v*sin(b)),cam.y+cam.s*(x*sin(b)+v*cos(b)),d]
}
function face(tex,p0,p1,p2,back,shine=0,priority=0){
 let [x,y,z]=project(p0),[u,v,w]=project(p1),[a,b,d]=project(p2)
 u-=x;v-=y;a-=x;b-=y
 let cross=u*b-v*a
 if(cross<0&&!back||abs(cross)<15)return
 let c=ctx3,im=cross<0?back:tex,W=im.width,H=im.height,depth=(w+d)/2+priority
 let light=abs(cross)/(Math.hypot(u,v,(w-z)*cam.s)*Math.hypot(a,b,(d-z)*cam.s))
 drawList.push([depth,()=>{c.save();c.transform(u/W,v/W,a/H,b/H,x,y);c.drawImage(im,-.6,-.6,W+1.2,H+1.2)
 c.fillStyle='rgba(12,4,16,'+sat(.49*(1-light)-shine)+')';c.fillRect(0,0,W,H)
 if(shine>0){c.fillStyle='rgba(255,241,185,'+sat(shine*.72)+')';c.fillRect(0,0,W,H)}
 c.restore()}])
}
function flush(){drawList.sort((a,b)=>a[0]-b[0]);for(let [d,draw] of drawList)draw();drawList=[]}
function cube(y,r,h,turn,front,top,other,offset=0){
 for(let i=0;i<4;i++){
  let p=(x,t)=>{let q=xyz(x,t,r,i*PI/2+turn);q[0]+=offset;return q}
  face(i%2?other:front,p(-r,y-h/2),p(r,y-h/2),p(-r,y+h/2))
 }
 if(top){let q=(x,z)=>{let p=xyz(x,y-h/2,z,turn);p[0]+=offset;return p};face(top,q(-r,-r),q(r,-r),q(-r,r))}
}
function init(){
 seed=154863+K*317
 for(let j=0;j<268;j++)stars.push([rand(-540,540),rand(0,2100),rand(.6,2.33),rand(TAU),rand(1,3)])
 for(let j=0;j<75;j++)petals.push([rand(TAU),rand(326,1096),rand(-6,6),rand(21,95),rand(0,.62),rand(.45,1.2)])
 for(let j=0;j<4920;j++)pollen.push([rand(1,2.92),rand(.1,1),rand(.61,1.11),rand(-1,1),rand(0,.58),rand(TAU)])
 for(let j=0;j<86;j++)dust.push([rand(-574,574),rand(0,1940),rand(4,56),rand(TAU)])
 sky=tile(1080,1920,c=>{c.translate(0,-960);paintSky(c)},5)
 design()
}
function scene(c,t){
 let opacity=(1-.72*step(1.8,3.28,t))*step(5.65,4.09,t)
 fade(c,opacity,()=>{
 local(c,0,944,()=>c.drawImage(sky,-540,-960),1.025+.099*step(.28,2.63,t))
 atmosphere(c,t)
 for(let [x,y,r,p] of dust)halo(c,x+43*cos(t+p),y-49*t,r,r,ink,.085+.055*sin(t+p))
 })
 if(t>3.8){let a=.25*step(3.8,5.45,t);halo(c,-352,29,790,606,cool,a);halo(c,437,1915,837,535,cool,a)}
 for(let [x,y,r,p,f] of stars){
  let X=x+15*sin(t*.5+p),Y=y-t*9+10*sin(p+t*.7),a=.09+.73*pow(.5+.5*sin(t*f+p*4),2)
  fade(c,a*(1-step(3.85,5.59,t)*step(320,416,Y)*step(1585,1503,Y)),()=>{
   dot(c,X,Y,r,ink)
   if(r>2.09)star(c,X,Y,4+12*a,a)
  })
 }
 fade(c,step(1.16,.53,t),()=>{
  c.translate(0,-60*step(.48,1.34,t))
  c.shadowColor='#12090f';c.shadowBlur=26;c.fillStyle=grad(c,-85,217,41,366,ink,'#ffffed','#fffdeb',ink);c.textAlign='center'
  c.font='109px SimSun,serif'
  Array.from(title).forEach((v,i)=>c.fillText(v,(i-1.5)*148,324))
  textAt(c,eng,0,416,43,'#ffedce');let width=c.measureText(eng).width/2+47
  for(let s of [-1,1])local(c,width*s,404,()=>{star(c,0,0,10);path(c,'M12 0H120',null,grad(c,0,0,119,0,ink,ink+'00'),1.7)},s,0,1)
 })
}
function prepare(still){
 let im=surface(1920,1440),mask=surface(1920,1440)
 im.drawImage(still,0,0,1920,1440);mask.scale(2,2)
 for(let d of lines)path(mask,d,null,'#fff',1.33)
 let a=im.getImageData(0,0,1920,1440).data,m=mask.getImageData(0,0,1920,1440).data
 layer=surface(1080,1560);coat=layer.createImageData(1080,1560);lightField=new Float32Array(1080*1560*3);pix=coat.data;glare=surface(216,312)
 seed=8232+K
 let [x1,x2,y1,y2,N]=bounds
 for(let i=0;i<2200000&&flower.length<N;i++){
  let x=rand(x1,x2),y=rand(y1,y2),k=4*(Math.floor(y*2)*1920+Math.floor(x*2)),r=a[k],g=a[k+1],b=a[k+2],br=max(r,g)/255
  let e=m[k+3]/255
  if(br<.06&&e<.1)continue
  let info=identify(x,y,r,g,b,e);if(!info)continue
  let [j,col,at]=info
  let edge=max(e,step(16,84,max(abs(a[k+13]-a[k-11]),abs(a[k+23041]-a[k-23039]))))
  if(rand()>.28+.14*br+.58*edge)continue
  let energy=(.163+.52*edge)*(.3+rand()**2*1.72)*(.45+br*.91)
  if(K===1)energy*=.88
  let [cx,cy]=centers[j]
  flower.push({x:x-480,y:y-360,u:cx-480,v:cy-360,j,col,at:at+rand(.155),energy,seed:rand(),ph:rand(TAU),r:rand()<.018?rand(1.74,2.52):rand(.53,1.45)})
 }
 console.log('particles',flower.length)
}
function scatter(c,t,front){
 if(t<.94||t>5.08)return
 for(let [a,v,spin,r,d,k] of petals){
  if(front!==(r>69))continue
  let u=t-burst-d;if(u<0)continue
  let D=1-exp(-u*1.83),phi=a+.63*u
  let x=cos(phi)*v*.89*D+88*sin(3*u+a),y=1073-v*(.53+.57*sin(a))*D-190*u+188*u*u
  if(K===1){x+=93*cos(u*3);y+=93*sin(3*u+a)}
  if(K===2){x+=Math.sign(x)*134*D;y-=234;x+=127*sin(2*u)}
  if(abs(x)>687||y>2050||y<0)continue
  let z=r/(K===3?167:105)*(1+u*.22)
  fade(c,k*step(0,.24,u)*step(K!==0?2.53:3.13,K!==0?.95:1.23,u),()=>local(c,x,y,()=>{
    if(front&&u>.74)c.filter='blur(2.8px)'
    c.drawImage(flake,-64,-64,128,128)
  },z*(.19+.81*abs(sin(spin*u+a))),a+spin*u,z))
 }
}
function bloom(c,t){
 if(t<burst||t>5.65)return
 lightField.fill(0)
 for(let [r,x,v,d,delay,ph] of pollen){
  let u=t-burst-delay;if(u<0)continue
  let a=step(0,.15,u)*step(2.26,.38,u),R=(1-exp(-u*2.1))*(267+271*v),ang=ph+u*(K===1?2.65:.61)
  let X=cos(ang)*R*(.53+.78*x),Y=1044-(1-exp(-1.7*u))*(374+490*sin(ang)*(1+.54*d))+171*u*u-132*u
  if(K===1)Y=930-330*u+142*u*u+sin(ang)*R*.49+158*d
  if(K===3)Y+=338-180*sin(PI*sat(u))
  point(X,Y,r,a*(.23+.72*(.5+.5*sin(6*t+ph))**4),+(ph>(K===1?1.14:3.97)))
 }
 let q=step(3.96,5.22,t),fade=step(5.61,4.75,t)*(1-.89*step(4.11,5.25,t))
 let tilt=.058*sin(2.57*t+K),ca=cos(tilt),sa=sin(tilt),z=zoom*(1+.041*sin(t*3.32))
 halo(c,0,951,518,510,ink,step(1.68,3.1,t)*step(5.23,3.88,t)*.128)
 for(let p of flower){
  let dt=t-p.at;if(dt<0)continue
  let o=step(0,speed,dt),flight=1-step(.01,speed*.76,dt)
  let [X,Y]=unfold(p,o,t)
  let R=flight*(63+p.seed*291)/z,phase=p.ph+5*flight
  X=(X+R*cos(phase))*z;Y=(Y+R*sin(phase))*z
  let f=step(4.01+.055*p.seed,5.18+.05*p.seed,t)
  let x=mix(X*ca-Y*sa,p.x*1.5,f),y=mix(948+X*sa+Y*ca,960+p.y*1.5,f)
  let v=step(0,.34,dt)*(.16+.84*o)*p.energy*fade*(.73+.84*(.5+.5*sin(6*t+p.ph))**5)
  point(x,y,p.r*(1.035-.41*f),v,p.col)
 }
 shine(c,.73)
 for(let j=0;j<centers.length;j++){
  let [x,y,delay]=centers[j];if(!delay)continue
  let p=exp(-(((t-delay)/.148)**2))
  if(p>.01){let X=(x-480)*z,Y=(y-360)*z;star(c,X*ca-Y*sa,948+X*sa+Y*ca,p*(K===0?19:41),p)}
 }
}
function filmFrame(c,w,t){
 c.save();c.fillStyle='#000';c.fillRect(0,0,w,1920);c.translate(540,0)
 scene(c,t);box(c,t)
 let k=step(K===3?burst-.04:burst-.24,burst+.14,t)*step(burst+.89,burst+.22,t)
 halo(c,0,K===3?1404:961,587,693,ink,k*.6);halo(c,0,K===3?1404:967,527,28,'#fffde1',k*.89)
 scatter(c,t,false);bloom(c,t);scatter(c,t,true);c.restore()
}

const bounds=[354,628,201,522,77400],zoom=2.94,burst=1.15,speed=.93
const centers=[[417,283,2.64],[558,374,3.01],[438,445,3.51],[480,256],[517,327],[433,394],[496,433]]
const lines=['M365 281Q363 238 382 235Q381 201 416 211Q443 208 458 222Q467 252 489 263Q478 298 460 300Q470 314 453 315Q439 345 435 321Q417 336 393 329Q363 316 379 296Z',
'M371 277Q394 300 413 290Q455 304 457 246Q456 218 436 219M378 249Q410 256 402 272Q427 250 449 245Q431 273 432 292Q414 317 389 299M401 283Q410 291 432 272',
'M506 374Q516 365 509 341Q537 326 538 313Q568 308 587 319Q611 320 607 351Q618 365 605 379Q624 396 604 419Q571 448 551 420Q531 426 534 397Q518 395 506 374',
'M518 350Q523 395 551 383Q580 399 597 370Q624 349 585 325M559 374Q555 320 576 343Q569 360 561 384M579 382Q598 409 612 389M562 400L554 424',
'M370 443Q376 417 394 417Q419 380 451 391Q490 375 490 418Q502 425 496 438Q517 441 501 474Q516 494 488 502Q452 529 435 493Q390 511 370 443',
'M375 438Q401 410 422 433Q425 478 459 455Q475 442 468 411M437 449Q424 419 459 422Q469 410 458 402Q481 392 490 427Q489 469 446 494M386 471Q430 508 451 469M474 455Q506 470 504 446',
'M477 219Q468 254 500 316L515 397M513 232L505 348M505 438L491 333M420 389L439 381M522 309L534 306']
function identify(x,y,r,g,b,e){
 let j=y<335&&x<470?0:x>506&&y>=315&&y<432&&x+y>849?1:x<507&&y>=386?2:y<298?3:y<381?4:x<464?5:6
 if(j>2&&g<22&&e<.2)return
 if(r<22&&e<.1)return
 return [j,j>=3?2:r>b+13?1:0,j<3?1.42+.24*j+Math.hypot(x-centers[j][0],y-centers[j][1])*.002:1.21+(497-y)*.0027]
}
function unfold(p,q,t){
 let f=1-q,a=(p.j===1?-1:1)*f*1.33,dx=(p.x-p.u)*(.2+.8*q),dy=(p.y-p.v)*(.35+.65*q)
 return [p.u*(1-.71*f)+dx*cos(a)-dy*sin(a),p.v*(1-f)+dy*cos(a)+dx*sin(a)+99*f]
}
let jewel,plate,tileBlue,cap,flake,wave,facets=[],spark=[]
function droplet(c,x,y,r){
 local(c,x,y,()=>{
 path(c,'M0 -65C-10 -20 -43 -3 -43 19A43 43 0 0 0 43 19C43 -3 10 -20 0 -65Z',grad(c,-40,-4,24,48,'#99ecff','#ffffff','#6cb0ef','#353175','#95f6ff','#ffe4fe'),'#efffff',2)
 path(c,'M-31 14Q-34 0 -6 -23Q-23 4 -16 17Q-29 33 -31 14','#ffffffd5')
 path(c,'M-14 45Q28 45 35 15Q34 43 -5 55Z','#dffeff')
 dot(c,-17,28,4,'white')
 },r/55)
}
function opal(c,x,y,s,rot){
 local(c,x,y,()=>{
 let g=silk(c,-151,-88,126,97)
 let outline='M0 126L-132 -7L-127 -70L-75 -111L-33 -107L0 -72L33 -107L75 -111L127 -70L132 -7Z'
 path(c,outline,grad(c,-130,-19,96,85,'#c6faff','#b687e4','#613498','#d39df3'),g,11)
 let vs=[[0,126],[-132,-7],[-127,-70],[-75,-111],[-33,-107],[0,-72],[33,-107],[75,-111],[127,-70],[132,-7]]
 let inner=[[0,55],[-66,-12],[-68,-51],[-49,-61],[-21,-52],[0,-37],[21,-52],[49,-61],[68,-51],[66,-12]]
 for(let i=0;i<10;i++){
  let j=(i+1)%10
  poly(c,[vs[i],vs[j],inner[j]],['#9395f5','#f8f8ff','#a8daff','#449beb','#a4c9ed','#a087fb','#ffe1ff','#93c5ff','#506bca','#365ebc'][i],'#ffffff9a')
  poly(c,[vs[i],inner[i],inner[j]],['#c1eaff','#5773bf','#7865b5','#ddddff','#4d4caf','#eef5ff','#887ee6','#482490','#c3a5ff','#dbbfff'][i],'#feffffa9')
 }
 poly(c,inner,grad(c,-34,-71,24,48,'#f0f6ff','#8478c7','#7355af','#dda8f8','#a4eaff'),'#d2e6ff',2)
 path(c,'M-127 -70L-76 -109L-47 -102L-108 -53Z','#fff')
 star(c,-80,-95,34)
 },s,rot)
}
function paintSky(c){
 rect(c,-540,0,1080,1920,0,grad(c,-203,0,268,1920,'#080f27','#282555','#795d96','#889fce','#181734','#080b1d'))
 for(let j=0;j<31;j++){
  let x=rand(-800,551),w=rand(31,186)
  poly(c,[[x,0],[x+w,0],[x+w+350,1442],[x+400,1442]],grad(c,x,0,x+w+364,1442,'#dbedff00','#aca1ff0f','#a5faff12','#fff3fa00'))
 }
 halo(c,-250,1037,760,619,'#dea4df',.67)
 for(let s of [-1,1])local(c,0,0,()=>{
 for(let i=0;i<13;i++){
  let x=rand(288,625),y=rand(601,1336),w=rand(24,87)
  poly(c,[[x-w,1436],[x-w,y+122],[x,y],[x+w,y+125],[x+w,1436]],grad(c,x,y,x,1445,'#d9eaff4a','#595a8e','#31366f'),'#b1e1fd45',2)
  poly(c,[[x-w,y+122],[x,y],[x+3,1435],[x-w,1435]],'#413d7567','#bceaff56')
 }
 },s,0,1)
 rect(c,-540,1373,1080,550,0,grad(c,0,1373,0,1920,'#b6d0ee','#5e6eac','#312858','#060d27'))
 for(let i=0;i<570;i++){
  let x=rand(-581,581),y=rand(1374,1822),w=rand(3,115)
  path(c,'M'+x+' '+y+'h'+w,null,'#e2e4ff42',rand(.5,2.4))
 }
}
function atmosphere(c,t){
 for(let i=0;i<5;i++){
 let a=(t*.33+i/5)%1
 ring(c,0,1432+45*a,48+a*566,4+a*64,null,'rgba(242,245,255,'+(.81*sin(a*PI))+')',2)
 }
 for(let [x,y,s,p] of facets){
 let u=(y+2010-83*t)%2010
 ring(c,x+36*cos(p+t),u,s,s,stops(c.createRadialGradient(x+36*cos(p+t),u,s*.01,x+36*cos(p+t),u,s),['#ffd9ff2b','#a0eaff06','#dfedff3b']),'#dedfff40',1)
 }
}
function nacre(c,w,h){
 let g=silk(c,-w*.5,-h*.5,w*.5,h*.5)
 rect(c,-w/2,-h/2,w,h,0,grad(c,-w/2,h*.25,w/2,-h*.31,'#354686','#8d8ac6','#4b538f','#9179ab','#263b69'),g,12)
 for(let j=0;j<28;j++){
 let x=rand(-w/2,w/2),y=rand(-h/2,h/2)
 poly(c,[[x,y],[x+rand(-260,251),y+rand(-220,216)],[x+rand(-201,179),y+rand(-313,319)]],j%2?'#faf8ff13':'#092c5915','#a6f1ff37',1.1)
 }
 for(let z of [12,24])rect(c,-w/2+z,-h/2+z,w-z*2,h-z*2,2,null,g,3)
}
function design(){
 for(let i=0;i<48;i++)facets.push([rand(-579,574),rand(0,1991),rand(4,43),rand(TAU)])
 for(let i=0;i<143;i++)spark.push([rand(TAU),rand(257,671),rand(3,16),rand(.35)])
 flake=tile(128,128,c=>droplet(c,0,0,50))
 jewel=tile(348,326,c=>opal(c,0,0,1.03,0),3)
 tileBlue=tile(566,516,(c,w,h)=>{
 nacre(c,w,h)
 let g=silk(c,-201,55,207,-47)
 for(let j=0;j<22;j++)local(c,0,0,()=>{
 path(c,'M0 -210Q-120 -81 0 0Q92 -97 0 -210Z',null,g,2.6)
 pearl(c,0,-203,6.7)
 },1,j*TAU/22)
 droplet(c,0,0,89)
 })
 plate=tile(324,516,(c,w,h)=>{
 nacre(c,w,h)
 let g=silk(c,-151,76,118,-217)
 for(let dir of [-1,1])local(c,0,0,()=>{
 path(c,'M-131 -87Q-85 -135 -119 -203L-62 -222Q-85 -180 -34 -141Q38 -93 146 -224',null,g,5)
 path(c,'M-113 -189Q-26 -211 -18 -156Q-99 -124 -113 -189',g,'#fff',1.6)
 for(let j=0;j<7;j++)pearl(c,-89+j*31,-92-47*cos(j*.86),5)
 },1,0,dir)
 ring(c,162,0,211,211,null,g,6);ring(c,162,0,201,201,null,g,2)
 for(let j=-12;j<=12;j++)pearl(c,162-191*cos(j*.12),191*sin(j*.12),4.9)
 })
 cap=tile(324,566,(c,w,h)=>{nacre(c,w,h);for(let j=-2;j<=2;j++)local(c,0,j*85,()=>path(c,'M-115 0Q-45 -56 0 0Q60 55 115 0Q55 -49 0 0Q-45 46 -115 0',null,silk(c,-112,0,112,0),4),1)})
}
function box(c,t){
 if(t>3.51)return
 let q=step(.68,2.22,t),lift=step(.12,.79,t),rise=step(.92,2.54,t)
 let angle=.46*(1-lift),pitch=.36-.17*lift+.39*q,y=997-75*lift-399*rise
 let s=.97+.13*lift-.45*q
 halo(c,0,1417,465,61,'#3b2564',.67*(1-q))
 fade(c,step(2.61,1.49,t),()=>{
 for(let dir of [1,-1]){
  begin(c,dir*586*q,y,s,angle+dir*q*.97,pitch,dir*q*.71)
  let x=dir*310
  face(plate,[x,-255,275],[0,-255,275],[x,255,275],plate)
  face(cap,[x,-255,-275],[0,-255,-275],[x,-255,275],cap)
  if((dir<0&&cam.yaw>0)||(dir>0&&cam.yaw<0))face(tileBlue,[x,-255,-275],[x,-255,275],[x,255,-275],tileBlue)
  else face(tileBlue,[0,-255,-275],[0,-255,275],[0,255,-275],tileBlue)
  flush()
 }
 })
 let impact=step(.62,1.16,t),d=step(.49,.88,t)
 fade(c,step(.9,.775,t),()=>{
 let X=sin(angle)*275*s,Y=y+sin(pitch)*275*s+d*167
 local(c,X,Y,()=>{
 c.drawImage(jewel,-174,-163)
 star(c,91,35,17+14*cos(t*12))
 },s*(1+.33*lift-.97*d),-.081*cos(t*5))
 })
 if(t>.73&&t<1.23){
 let y=1128+278*step(.81,1.13,t)
 fade(c,step(.73,.876,t)*step(1.23,1.12,t),()=>{halo(c,0,y,128,136,'#c3faff',.7);droplet(c,0,y,55)})
 }
 if(t>1.1){
 let a=t-1.1
 fade(c,step(3.26,1.73,t),()=>{
 for(let j=0;j<4;j++){
 let k=sat((a-j*.09)*.88);if(!k)continue
 ring(c,0,1404,712*k,127*k,null,'rgba(239,254,255,'+(1-k)+')',6-4*k)
 }
 for(let [p,r,z,delay] of spark){
 let u=a-delay;if(u<=0)continue
 let x=cos(p)*r*(1-exp(-u*3)),y=1415+sin(p)*83-(r+279)*sin(2.41*u)
 if(u<1.34)fade(c,step(1.4,.87,u),()=>droplet(c,x,y,z))
 }
 })
 }
}