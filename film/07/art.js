const K=2, title="春的谢幕"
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
  let z=r/105*(1+u*.22)
  fade(c,k*step(0,.24,u)*step(K===1||K===2?2.53:3.13,K===1||K===2?.95:1.23,u),()=>local(c,x,y,()=>{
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
  if(K===3)Y+=178-180*sin(PI*sat(u))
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
 let k=step(burst-.24,burst+.14,t)*step(burst+.89,burst+.22,t)
 halo(c,0,961,587,693,ink,k*.6);halo(c,0,967,527,28,'#fffde1',k*.89)
 scatter(c,t,false);bloom(c,t);scatter(c,t,true);c.restore()
}

const bounds=[342,599,199,528,78500],zoom=3.16,burst=1.35,speed=1.04
const centers=[[444,337,3.35],[508,390,2.65],[544,260],[447,493,3.06],[558,348],[485,444]]
const lines=[
'M349 340Q346 302 376 289Q373 263 399 262Q412 240 431 245Q446 235 468 248Q486 237 495 256Q519 248 517 281Q537 282 537 306Q558 317 531 350Q538 369 504 387Q496 424 469 422Q442 441 422 415Q389 426 369 399Q367 385 369 377Q342 363 349 340',
'M371 373C391 357 385 320 423 361Q438 368 450 351Q454 379 434 393Q412 420 374 399M418 411Q460 403 485 381Q508 363 524 365',
'M385 319Q355 281 395 301Q410 289 405 317Q416 367 454 349M397 294Q417 265 444 279Q469 298 470 318',
'M381 269C428 260 453 242 485 278Q522 284 478 331Q493 301 453 285M431 245Q470 248 491 270',
'M418 337Q420 306 456 323Q427 324 439 356Q440 336 465 334Q446 311 437 308Q464 299 479 324Q482 351 450 350',
'M461 346C496 341 496 301 521 311Q563 327 513 348Q472 355 458 388Q450 376 461 346M446 403Q475 379 497 392Q480 408 446 403',
'M493 415L566 491M506 383Q546 377 578 418M422 428Q410 451 418 469L440 430']
function identify(x,y,r,g,b,e){
 if(r>g*.825&&b<r*1.26&&x<547&&y<433&&y>239&&r>44||e>.2&&x<541&&y<430)return [0,r-b>46?1:0,1.48+Math.hypot(x-444,y-337)*.0048]
 if(b>g*1.08||g<29||x<400||x>586||r>g*1.25)return
 let j=y>474&&x<485?3:y<302?2:x>530&&y<365?4:y>421?5:1
 return [j,g-b>15?2:0,1.37+(y-200)*.0024]
}
function unfold(p,q,t){
 let f=1-q,a=f*(p.j===0?1.98:-.84),dx=(p.x-p.u)*(.19+.81*q),dy=(p.y-p.v)*q
 return [p.u+dx*cos(a)-dy*sin(a)+32*f+16,p.v+dy*cos(a)+dx*sin(a)+122*f]
}
let flake,frame,side,topPanel,curtain,set,trim
function velvet(c,x,y,w,h,n){
 let g=grad(c,x,y,x+w,y,'#2c031b','#81143f','#32071f')
 rect(c,x,y,w,h,0,g)
 for(let i=0;i<n;i++){
  let a=x+w*i/n,z=w/n
  rect(c,a,y,z+1,h,0,grad(c,a,y,a+z,y,'#31041e','#761437','#cd4355','#97143a','#500625','#320520'))
 }
 rect(c,x,y,w,h,0,grad(c,x,y,x,y+h,'#1d0316c2','#f03a2f15','#28032a52','#10051cbb'))
}
function paintSky(c){
 rect(c,-540,0,1080,1920,0,grad(c,0,0,0,1920,'#140a20','#723a55','#51264a','#140918'))
 halo(c,0,860,655,869,'#ee805a',.62)
 for(let s of [-1,1])local(c,0,0,()=>{
  path(c,'M-551 0H-88Q-287 694 -568 999Z','#120919','#ebaa62',12)
  c.save();c.clip(new Path2D('M-551 0H-88Q-287 694 -568 999Z'))
  c.transform(1,0,-.37,1,0,0);velvet(c,-586,0,780,1060,8);c.restore()
  for(let j=0;j<3;j++)path(c,'M-566 '+(1000+j*39)+'Q-245 700 '+(-75+j*16)+' 0',null,brass(c,-533,84,-212,786),j===1?7:2)
  for(let j=0;j<4;j++)path(c,'M-546 '+(1620+j*56)+'Q-351 '+(1430+j*56)+' 0 '+(1430+j*56),null,'#f0af7554',3)
 },s,0,1)
}
function bunting(c,x,y,w,h){
 let g=brass(c,x,y,x+w,y+64)
 for(let i=0;i<3;i++){
 let a=x+w*i/3,b=a+w/3
 path(c,'M'+a+' '+y+'Q'+(a+w/6)+' '+(y+h)+' '+b+' '+y,grad(c,a,y,b,y+h,'#c44854','#550836','#28031a'),g,5)
 for(let j=1;j<14;j++){
 let u=j/14;dot(c,a+w*u/3,y+2*h*u*(1-u)+7,j==7?6:3,g)
 }
 }
}
function ornament(c,x,y,r){
 local(c,x,y,()=>{
 let g=brass(c,-53,0,47,31)
 for(let j=0;j<14;j++)local(c,0,0,()=>{
 path(c,'M0 0C-34 -23 -17 -51 8 -49Q28 -51 7 -19Z',j%2?g:'#ffecc3','#9f6633',1.4)
 },1-.048*j,j*2.47)
 pearl(c,0,0,9)
 },r/50)
}
function design(){
 flake=tile(128,128,c=>path(c,'M-5 54Q-66 -2 -42 -42Q-34 -57 -9 -48Q6 -38 29 -54Q76 -43 33 14Q3 32 -5 54',grad(c,-47,-45,29,23,'#dd948d','#ffddca','#fff9ea','#fff1df','#c1727a')))
 frame=tile(760,724,c=>{
  let g=brass(c,-306,-263,267,243)
  for(let s of [-1,1])local(c,0,0,()=>{
   rect(c,-352,-327,92,649,7,grad(c,-352,0,-260,0,'#32102d','#631c3c','#260e29'),g,7)
   for(let i=0;i<6;i++)rect(c,-347+i*14,-256,13,487,4,brass(c,-347+i*14,0,-335+i*14,0))
   for(let y of [-269,245,277,-299])rect(c,-361,y,113,23,7,g,'#582c21',2)
   for(let y of [-213,-117,-21,75,171])pearl(c,-308,y,8)
   ornament(c,-306,-268,52)
  },s,0,1)
  rect(c,-368,299,736,45,7,g,'#471223',4)
  rect(c,-356,306,712,28,5,'#320d24',g,3)
  for(let x=-320;x<=320;x+=32)pearl(c,x,321,5.7)
  path(c,'M-364 -320H364V-273Q295 -277 260 -208Q0 -348 -260 -208Q-282 -274 -364 -273Z','#581334',g,9)
  bunting(c,-262,-245,524,123)
  for(let x of [-1,1])local(c,0,0,()=>{
   path(c,'M0 -296Q-152 -221 -212 -282Q-244 -306 -199 -299Q-172 -295 -195 -278Q-170 -255 0 -296',g,g,4)
  },x,0,1)
  ornament(c,0,-285,66)
 },12)
 side=tile(282,654,c=>{
  velvet(c,-141,-327,282,654,6)
  let g=brass(c,-111,-327,134,280)
  for(let i of [0,12,24])rect(c,-141+i,-327+i,282-2*i,654-2*i,7,null,g,5)
  for(let j=-2;j<=2;j++)ornament(c,0,j*108,j?36:63)
 })
 topPanel=tile(710,280,c=>{
  let g=brass(c,-284,-111,323,143)
  rect(c,-355,-140,710,280,4,grad(c,-350,0,352,0,'#25091f','#75213b','#48142c'),g,11)
  rect(c,-331,-119,662,238,4,null,g,6)
  for(let j=-3;j<=3;j++)ornament(c,j*88,0,j?29:75)
 })
 curtain=tile(298,613,c=>{
  velvet(c,-149,-307,298,614,7)
  for(let x of [125,136,146])path(c,'M'+x+' -306V306',null,brass(c,0,-302,0,308),x===136?5:2)
  for(let y of [274,290])path(c,'M-149 '+y+'H149',null,gold(c),4)
  for(let j=0;j<19;j++)pearl(c,-141+16*j,282,4.5)
 },15)
 set=tile(663,658,c=>{
  rect(c,-332,-329,664,658,0,grad(c,0,-313,0,317,'#112046','#2c6e9e','#ea9593','#361735'))
  halo(c,-21,62,266,300,'#ffe1b0',.54)
  ring(c,0,63,123,123,'#ffeed1')
  for(let j=0;j<212;j++)dot(c,rand(-331,331),rand(-320,61),rand(.6,2.3),'#ffefd4')
  for(let s of [-1,1])local(c,0,0,()=>{
   path(c,'M-331 -260Q-169 53 -285 143L-321 241Q-99 197 1 243V332H-331Z','#281631')
   for(let i=0;i<74;i++)local(c,rand(-347,-197),rand(-164,244),()=>path(c,'M0 0Q-17 -54 58 -66Q49 -14 0 0','#171328'),rand(.46,1.52),rand(-1,1))
  },s,0,1)
 })
}
function atmosphere(c,t){
 for(let s of [-1,1])local(c,s*404,0,()=>{
 let col=grad(c,0,0,0,1492,'#ffeba348','#ffe7bc18','#ffd19b00')
 poly(c,[[0,0],[-224,1445],[199,1445]],col)
 },1,s*(.36+.233*sin(t*3.1)))
}
function box(c,t){
 if(t>3.29)return
 let q=step(.56,1.93,t),push=step(1.23,3.22,t),turn=-.36+.36*step(.01,1.25,t),s=1+.33*q+1.44*push,h=.23*(1-step(.11,1.49,t))
 fade(c,step(2.93,1.82,t),()=>{
  begin(c,0,979,s,turn,h)
  cube(0,330,644,0,set,topPanel,side)
  flush()
  let [x,y]=project([0,0,330])
  local(c,x,y,()=>{
   c.transform(1,-sin(turn)*sin(h)/cos(h),0,1,0,0);c.save();c.beginPath();c.rect(-329,-318,658,636);c.clip()
   for(let side of [-1,1])local(c,0,0,()=>{
    let w=302*(1-q*.95)
    for(let j=0;j<45;j++){
     let u=j/45,y=-310+j*14
     c.drawImage(curtain,0,u*613,298,14,-296,y,w*(1-q*.63*sin(PI*u)),15)
    }
   },side,0,1)
   c.restore()
   c.drawImage(frame,-380,-362)
   for(let i of [-1,1])star(c,i*322,-244,20+14*sin(t*4+i))
  },s*cos(turn),0,s*cos(h))
 })
 fade(c,step(.69,1.31,t)*step(2.94,1.91,t),()=>{
  for(let i of [-1,1]){
   local(c,i*295*s,683,()=>{
    poly(c,[[-14,0],[16,0],[206,721],[-229,721]],grad(c,0,0,0,728,'#ffdf9a8c','#ffca7744','#ffdc7800'))
   },1,i*.72)
  }
 })
}