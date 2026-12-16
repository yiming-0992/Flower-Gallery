const K=1, title="月下长伴"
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
  if(K===2){y-=234;x+=127*sin(2*u)}
  if(abs(x)>687||y>2050||y<0)continue
  let z=r/105*(1+u*.22)
  fade(c,k*step(0,.24,u)*step(K===1?2.53:3.13,K===1?.95:1.23,u),()=>local(c,x,y,()=>{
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

const bounds=[259,697,240,492,75200],zoom=2.3,burst=1.29,speed=.98
const centers=[[447,310,2.74],[480,387,3.2],[420,389,3.53],[540,326,2.65],[460,351],[472,450],[588,411],[637,426],[502,426],[409,343],[480,360]]
const lines=['M272 270Q334 281 414 349M269 343Q328 318 387 337M499 370Q601 365 690 356M604 364L591 398M602 365L638 406M554 331Q591 337 606 360',
'M444 310C420 287 441 244 458 256Q471 261 457 300Q489 280 495 302Q494 322 457 319Q429 355 412 339Q406 327 423 314Q385 310 395 289Q406 275 444 310',
'M480 386C445 357 485 342 485 381Q517 365 519 391Q517 408 488 396C512 438 477 450 473 401Q445 429 438 409Q436 395 472 389',
'M416 383Q381 350 375 379Q368 391 403 393C359 436 406 446 420 399Q442 458 435 395Q459 370 440 362Q430 355 416 383']
function identify(x,y,r,g,b,e){
 let branch=x<375||x<422&&y<354&&g>=r*.92||x>508&&y>350&&y<377||x>562&&y<382
 if(branch){
  if(x<375&&y>344||x>660&&y>382)return
  return [10,x<413?2:1,1.25+(699-x)*.0015]
 }
 if(r<g*.96||r<41&&e<.1)return
 let j=0,m=1e9
 for(let i=0;i<10;i++){let [u,v]=centers[i],d=(x-u)**2+(y-v)**2;if(d<m){m=d;j=i}}
 return [j,b>120&&rand()<.32?0:1,1.44+(651-x)*.00139+(y-264)*.0013]
}
function unfold(p,q,t){
 let f=1-q
 if(p.j===10)return [p.x+f*117,p.y+f*82*sin(p.x*.024)]
 let a=f*(1.74+sin(p.j)),dx=(p.x-p.u)*q,dy=(p.y-p.v)*q
 return [p.u+dx*cos(a)-dy*sin(a),p.v+dy*cos(a)+dx*sin(a)-f*48]
}
let plates=[],caps=[],flake,moon,branchTex
function gilt(c,x,y,z,a=0){
 local(c,x,y,()=>{
 for(let i=0;i<4;i++)local(c,0,0,()=>{
 path(c,'M0 0C-28 -24 -26 -52 -5 -56Q23 -62 15 -26Q14 -13 0 0Z',grad(c,-16,0,15,-40,'#a1470c','#ffac12','#ffe17b','#fff2ac'),'#ffe7a6',1.8)
 path(c,'M-1 -6Q-5 -13 -4 -31',null,'#fff8b6',1.3)
 },1,PI*i/2)
 dot(c,0,0,9,'#983e08');for(let j=0;j<3;j++)dot(c,5*cos(j*2.1),5*sin(j*2.1),3,'#fff883')
 },z,a)
}
function sprig(c,x,y,a,s){
 local(c,x,y,()=>{
 let g=brass(c,-278,0,202,0)
 path(c,'M-207 38Q-47 -33 221 -38M6 -14Q67 -46 74 -68M-124 18Q-103 31 -84 53',null,g,6)
 for(let j=0;j<8;j++)local(c,-171+j*49,22-j*9,()=>{
 path(c,'M0 0Q26 -38 110 -4Q42 16 0 0',grad(c,0,-13,92,0,'#202a16','#c8b66a','#435332'),g,1.3)
 path(c,'M0 0Q42 -7 106 -4',null,'#ffeeb4',1.6)
 },.83,j%2?.65:-.8)
 for(let [x,y,z] of [[-113,29,.43],[-81,54,.34],[-53,6,.48],[18,-7,.69],[56,22,.43],[84,-14,.4],[119,-53,.31],[181,-28,.33],[-180,7,.23]])gilt(c,x,y,z,x)
 },s,a)
}
function paintSky(c){
 rect(c,-540,0,1080,1920,0,grad(c,0,0,0,1920,'#060b17','#192b4b','#647190','#1e2d48','#050c18'))
 halo(c,231,927,814,810,'#ffba62',.46)
 for(let i=0;i<6;i++){
  let y=920+76*i,arr=[[-554,1360]]
  for(let x=-554;x<557;x+=8)arr.push([x,y-abs(x)*.36+94*sin(i*5+x*.009)+48*sin(.023*x-i*8)+rand(-8,8)])
  arr.push([555,1373])
  poly(c,arr,grad(c,0,y-135,0,1380,['#938177','#6c6170','#454761','#252e49','#102039','#0c1323'][i],'#162743'),'#ffcd8859',1.4)
 }
 rect(c,-540,1336,1080,602,0,grad(c,0,1336,0,1900,'#394159','#10192d','#060a11'))
 for(let j=0;j<660;j++){
  let x=rand(-560,552),y=rand(1339,1908),w=rand(8,179)
  path(c,'M'+x+' '+y+'h'+w,null,abs(x-118)<105?'#fbc78249':'#afcce41f',rand(.6,3.3))
 }
}
function atmosphere(c,t){
 let s=1+.1*sin(t*2),k=step(.39,2.4,t)
 local(c,178-174*k,754-104*k,()=>c.drawImage(moon,-395,-395),s+.42*k)
 if(t>1.85)fade(c,step(3.89,2.34,t),()=>halo(c,4,771,450,444,'#17203d',step(1.85,2.72,t)))
 for(let i=0;i<5;i++){
 let a=(t*.48+i/5)%1;ring(c,102,1401+67*a,33+511*a,5+54*a,null,'rgba(255,218,133,'+(.46*sin(a*PI))+')',2)
 }
 local(c,-525,574,()=>c.drawImage(branchTex,-451,-163),1.16,.32+.055*sin(t*2))
 local(c,553,1320,()=>c.drawImage(branchTex,-451,-163),1.19,-.63+.05*sin(t*1.9))
}
function design(){
 moon=tile(790,790,c=>{
 halo(c,0,0,386,386,'#ffbf69',.77)
 ring(c,0,0,234,234,grad(c,-205,-224,169,195,'#fff9c5','#ffe29b','#e3a752'),'#ffffe8',3)
 for(let j=0;j<270;j++){let a=rand(TAU),d=rand(211);halo(c,d*cos(a),d*sin(a),21,19,'#c68e47',rand(.14))}
 },7)
 branchTex=tile(902,326,c=>{sprig(c,0,0,0,2);c.globalCompositeOperation='source-atop';rect(c,-451,-163,902,326,0,'#050a16ab')})
 flake=tile(128,128,c=>gilt(c,0,0,1.03))
 for(let k=0;k<3;k++){
 plates.push(tile(650,162,(c,w,h)=>{
 let g=brass(c,-317,-22,319,41)
 rect(c,-325,-81,w,h,0,grad(c,-298,-84,310,84,'#0a1015','#293958','#101725','#040710','#273451'),g,8)
 rect(c,-322,-69,644,138,0,null,g,4)
 for(let i=0;i<3;i++){
 let arr=[[-320,65]]
 for(let j=-320;j<=320;j+=6)arr.push([j,33+17*sin(j*.026+i)+9*sin(j*.064+i)+7*i])
 arr.push([320,65]);poly(c,arr,i==2?g:'#293252',g,1.5)
 }
 for(let s of [-1,1])local(c,s*263,-9,()=>{
 path(c,'M-37 -37H36V34H13V-15H-37ZM-29 12H-13V29H-29Z',null,g,3)
 },s,0,1)
 if(k===0)sprig(c,0,-7,-.04,.93)
 if(k===1){
  for(let i=-2;i<=2;i++)ring(c,i*74,-5,34,34,null,g,1.8)
  for(let i of [-2,-1,1,2])gilt(c,i*74,-6,.37,.57*i)
  ring(c,0,0,58,58,'#1a202f',g,6);dot(c,0,0,48,g);dot(c,13,-9,39,'#152035');gilt(c,23,-9,.47)
 }
 if(k===2)for(let j=-2;j<=2;j++){
  path(c,'M'+(j*71-51)+' 8q-52 -14 7 -24q17 -48 44 -12q48 -23 53 16q59 5 4 14Z',null,g,2.7)
  gilt(c,j*71,-13,.29,j*.32)
 }
 },13))
 caps.push(tile(650,650,c=>{
 let g=brass(c,-312,-274,298,309)
 rect(c,-325,-325,650,650,5,grad(c,-320,-290,305,315,'#15182a','#485371','#0d1120','#1d2d4b'),g,12)
 rect(c,-301,-301,602,602,4,null,g,4)
 for(let r of [157,176,244,253,277])ring(c,0,0,r,r,null,g,4)
 for(let j=0;j<20;j++)gilt(c,211*cos(j*PI/10),211*sin(j*PI/10),.54,j)
 for(let x of [-241,241])for(let y of [-241,241])gilt(c,x,y,.84,.65)
 dot(c,0,0,142,g);dot(c,33,-18,117,'#172439');sprig(c,0,23,-.2,.68)
 },9))
 }
}
function box(c,t){
 if(t>3.5)return
 let spin=step(.28,2.31,t),up=step(.61,2.44,t),angle=.51-.73*spin
 halo(c,0,1378,460,48,'#110c0b',.8*(1-up))
 for(let i=0;i<3;i++){
 let q=step(.49+i*.144,2.34+i*.14,t),a=angle+q*[2.14,-2.61,3.46][i]
 let y=996+(1-i)*(153+379*up)+86*q*i
 fade(c,step(2.89,1.48+i*.16,t),()=>{
 begin(c,(i-1)*168*q,y-151*q,1.03+.04*up*sin(t*4)-.35*up,a,.344+.35*up,.09*q*(i-1))
 cube(0,315,159,0,plates[i],caps[i],plates[i]);flush()
 let p=project([-170,63,316]);star(c,p[0],p[1],19+14*sin(t*7+i*2))
 })
 }
 fade(c,step(.68,1.45,t)*step(3.19,2.11,t),()=>{
 for(let j=0;j<4;j++){
 let a=spin*4.1+j*PI*.5
 local(c,0,990+105*cos(a),()=>{
 ring(c,0,0,449,141,null,grad(c,-449,0,449,0,'#ffc28702','#ffd54ea0','#fffcc4','#ffc53300'),1.9)
 let x=449*cos(a),y=141*sin(a);gilt(c,x,y,.71+.26*sin(a),a);star(c,x,y,33)
 },1,a*.184-.54)
 }
 })
}