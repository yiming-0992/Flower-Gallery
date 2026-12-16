const lily=false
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
 data[k]=lily?24+77*l+124*beam+cloud*104+noise:2+6*l+101*beam+cloud*59+noise
 data[k+1]=lily?3+16*l+68*beam+cloud*48+noise:14+43*l+148*beam+cloud*111+noise
 data[k+2]=lily?11+28*l+51*beam+cloud*42+noise:21+43*l+134*beam+cloud*118+noise
 data[k+3]=255
 }
 c.putImageData(im,0,0);c.scale(.6,.6)
 // branches in the corners
 function branch(x,y,r,s,depth){
  local(c,x,y,()=>{
   path(c,'M-15 0 Q22 -116 -12 -232 Q32 -167 11 -33L10 0Z','#021417')
   for(let j=0;j<4;j++)local(c,0,-31*j-49,()=>path(c,'M0 0 Q-75 -2 -111 -114 Q7 -94 0 0Z','#021319'),1,j*1.37)
   if(depth>0){branch(0,-159,.74,.82,depth-1);branch(-4,-204,-.19,.89,depth-1)}
  },s,r)
 }
 c.globalAlpha=lily?0:.55;c.filter='blur(14px)';branch(-113,1747,.34,1.29,3);branch(1185,1480,-.39,1.37,3);branch(943,-286,2.9,.89,3)
 return c.canvas
}


let layer,coat,glare,pix,lightField,sky,stars=[],pollen=[],petals=[],flower=[],dust=[]
function ring(c,x,y,w,h,fill,stroke,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}}
function rect(c,x,y,w,h,r,fill,g,l=1){let p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,fill,g,l)}
function pearl(c,x,y,r){
 dot(c,x,y,r+1,'#4c352e')
 dot(c,x,y,r,stops(c.createRadialGradient(x-r*.35,y-r*.45,r*.07,x,y,r),['white','#fff6d2','#d9aed0','#806065','#ffe0aa']))
}
function init(){
 seed=lily?25365:11398;sky=nightSky()
 for(let j=0;j<343;j++)stars.push([rand(-530,530),rand(0,1920),rand(.62,2.28),rand(TAU),rand(.4,2.34)])
 for(let j=0;j<72;j++)petals.push([rand(TAU),rand(433,1321),rand(-5,5),rand(21,99),rand(0,.57),rand(.49,1.06)])
 for(let j=0;j<5310;j++)pollen.push([rand(1,3.16),rand(-1,1),rand(.63,1.14),rand(-1,1),rand(0,.55),rand(TAU)])
 for(let j=0;j<102;j++)dust.push([rand(-542,542),rand(0,2080),rand(6,52),rand(TAU)])
 design()
}
function scene(c,t){
 let op=(1-.65*step(1.96,3.36,t))*step(5.82,3.88,t)
 c.save();c.globalAlpha=op
 if(op>.0001)c.drawImage(sky,-540,0,1080,1920)
 c.globalCompositeOperation='lighter'
 halo(c,0,915,625,713,lily?'#ff8b45':'#77f8dc',.22*op)
 for(let [x,y,r,p] of dust)halo(c,x+34*cos(t+p),y-33*t,r,r,lily?'#f59558':'#a7ffe5',op*(.075+.06*sin(t+p)))
 c.globalAlpha=1
 if(t>3.65){let a=.25*step(3.65,5.5,t);halo(c,-351,68,800,654,lily?'#942f23':'#08676c',a);halo(c,452,1874,834,554,lily?'#85362d':'#218c81',a*.7)}
 for(let [x,y,r,p,f] of stars){
  let X=x+15*sin(t*.4+p),Y=y-4*t+11*sin(t*.76+p),a=.1+.8*pow(.5+.5*sin(t*f+p*5),2)
  c.globalAlpha=a*(1-step(3.96,5.7,t)*step(323,419,Y)*step(1574,1500,Y))
  dot(c,X,Y,r*.83,lily?'#ffe6ab':'#e5f5ff')
  if(r>1.95)star(c,X,Y,6+13*a,a*.95)
 }
 c.restore()
 if(t>1.25)return
 c.save();c.translate(0,-27*step(.68,1.23,t));c.globalAlpha=step(1.22,.66,t)
 c.fillStyle=grad(c,-25,210,25,380,lily?'#e6ab66':'#9cd2cf','#fffdec','#fffdeb','#decda7');c.textAlign='center'
 c.font='110px SimSun,serif'
 Array.from(lily?'比翼相守':'远方来信').forEach((v,i)=>c.fillText(v,(i-1.5)*150,332))
 c.font='italic 45px "Palatino Linotype"';c.fillStyle='#ffeabc';c.fillText(lily?'Side by side':'A letter on the wind',0,426)
 for(let s of [-1,1])local(c,(lily?157:217)*s,415,()=>{star(c,0,0,11);path(c,'M12 0H144',null,grad(c,0,0,139,0,'#ffdda4','#e7dabc00'),1.8)},s,0,1)
 c.restore()
}
function prepare(still){
 const pic=surface(960,1440),lines=surface(960,1440)
 for(let c of [pic,lines]){c.scale(3,3);c.translate(-320,-120)}
 pic.drawImage(still,0,0)
 for(let d of contours)path(lines,d,null,'#fff',1.36)
 for(let d of stamens)path(lines,d,null,'#f00',1.6)
 const img=pic.getImageData(0,0,960,1440).data,inks=lines.getImageData(0,0,960,1440).data
 layer=surface(1080,1560);coat=layer.createImageData(1080,1560);lightField=new Float32Array(1080*1560*3);pix=coat.data;glare=surface(216,312)
 const read=(i)=>img[i+1]/255
 seed=8203
 for(let attempts=0;flower.length<(lily?73800:56200)&&attempts<1600000;attempts++){
  let x=rand(345,613),y=rand(lily?240:169,lily?514:559),i=4*(Math.floor((y-120)*3)*960+Math.floor((x-320)*3))
  let b=read(i),a=inks[i+3]/255,fil=a>.31&&inks[i+1]<127
  if(b<.093&&a<.2)continue
  let contrast=max(abs(read(i+24)-read(i-24)),abs(read(i+23040)-read(i-23040)))
  let edge=max(a,step(.052,.31,contrast))
  if(rand()>.28+.61*edge+.08*b)continue
  let j=cluster(x,y),[u,v]=centers[j],phi=Math.atan2(y-v,x-u)
  let color=fil||rand()<(lily?.057:.008)?1:(img[i+1]-img[i+2]>14?2:0)
  let energy=(.136+.534*edge)*(rand()**2*1.85+.26)*(.39+b*.85)*(fil?1.9:1)
  let seed=rand(),theta=rand(TAU),r=rand()<.016?rand(1.8,2.86):rand(.58,1.51)
  let at=lily?1.37+j*.205+.153*(.5+.5*cos(6*phi))+.11*seed:1.25+.00415*(v-188)+.094*seed
  flower.push({x:x-480,y:y-360,u:u-480,v:v-360,phi,j,seed,theta,r,at,color,energy})
 }
 console.log('flower particles',flower.length)
}
function spray(c,t){
 if(t<1.05||t>4.88)return
 c.save()
 for(let [a,v,spin,r,d,k] of petals){
  let u=t-1.14-d;if(u<0)continue
  let D=1-exp(-u*1.87),phi=a+.42*u
  let x=cos(phi)*v*.85*D+69*sin(3*u+a)
  let y=1074-v*(.49+.5*sin(a))*D-207*u+201*u*u
  if(!lily){x+=154*sin(u*2);y-=74}
  if(abs(x)>641||y>2030||y<0)continue
  c.globalAlpha=k*step(0,.28,u)*step(3.14,1.22,u)
  local(c,x,y,()=>{
   path(c,lily?'M0 59Q-61 -13 13 -63Q-3 -45 12 -24Q28 4 0 59':'M0 52C-6 2 -49 -12 -39 -37Q-18 -29 -11 -53Q6 -35 21 -47Q39 6 0 52',grad(c,-33,14,24,-21,lily?'#bc7043':'#549f9e','#ffffef','#fffff9',lily?'#ffd495':'#a3dcdf'),'#ffffeb',1)
   path(c,'M0 50Q-14 12 -5 -26',null,'#d1b88d',1.22)
  },r/90*(.15+.85*abs(sin(spin*u+a))),a+spin*u,r/90)
 }
 c.restore()
}
function bloom(c,t){
 if(t<1.09||t>5.65)return
 lightField.fill(0)
 let phase=t-1.07
 for(let [r,x,v,d,delay,ph] of pollen){
  let u=phase-delay
  if(u<0)continue
  let R=(1-exp(-u*1.68))*(324+243*v),X=cos(ph+u*.81)*R*(.72+x*.56),Y=997-(1-exp(-1.61*u))*(460+531*sin(ph+u*.81)*(1+.64*d))+181*u*u-148*u
  if(!lily){X+=134*sin(u*2);Y-=81}
  let a=step(0,.16,u)*step(2.33,.39,u)
  point(X,Y,r,a*(.25+.7*(.5+.5*sin(5*t+ph))**4),+(ph>(lily?1.7:4.38)))
 }
 let h=step(3.96,5.24,t),zoom=lily?3.22+.08*sin(3*t):2.82+.06*sin(3*t)
 let fade=step(5.64,4.64,t)*(1-.88*step(4.16,5.21,t))
 let tilt=lily?-.066*cos(t*2.54):.128*sin(t*4.9)*exp(-.39*(t-2))
 let ca=cos(tilt),sa=sin(tilt)
 halo(c,0,915,523,631,lily?'#ffbe72':'#acfffc',step(1.44,3.23,t)*step(5.22,3.88,t)*.13)
 for(let p of flower){
  let dt=t-p.at;if(dt<0)continue
  let q=step(0,lily?1.24:.86,dt),flight=1-step(0,lily?.84:.57,dt)
  let dx=p.x-p.u,dy=p.y-p.v
  let X,Y
  if(lily){
   let f=1-q,theta=f*(.98+.39*sin(p.phi*6))
   X=(p.u*(1-.67*f)+(dx*cos(theta)-dy*sin(theta))*(.14+.86*q))*zoom
   Y=(p.v*(1-.67*f)+(dx*sin(theta)+dy*cos(theta))*(.34+.66*q))*zoom+108*f-52
  }else{
   let b=(1-q)*sin(p.j*4.7)*1.64+.095*sin(t*6+p.j)*q
   X=(p.u+(dx*cos(b)-dy*sin(b))*(.19+.81*q))*zoom
   Y=(p.v+(dx*sin(b)+dy*cos(b))*(.32+.68*q))*zoom-53*(1-q)
  }
  let radius=flight*(67+p.seed*383),phase=p.theta+4.26*flight
  X+=radius*cos(phase);Y+=radius*sin(phase)
  let hinge=lily?0:459,scale=step(4.01+.06*p.seed,5.18+.04*p.seed,t)
  let x=mix(X*ca-(Y+hinge)*sa,p.x*1.5,scale),y=mix(950+X*sa+(Y+hinge)*ca-hinge,960+p.y*1.5,scale)
  let v=step(0,.49,dt)*(.16+.84*q)*p.energy*fade*(.71+.84*(.5+.5*sin(6*t+p.theta))**5)
  point(x,y,p.r*(1.04-.43*scale),v,p.color)
 }
 shine(c,.82)
 for(let j=0;j<centers.length;j++){
  let [u,v]=centers[j],pulse=exp(-(((t-2.35-(lily?j*.362:(v-250)*.0044))/.212)**2))
  if(pulse<.01)continue
  let X=(u-480)*zoom,Y=(v-360)*zoom+(lily?-52:459)
  star(c,X*ca-Y*sa,950+X*sa+Y*ca-(lily?0:459),pulse*(lily?61:32),pulse)
 }
}
function filmFrame(c,w,t){
 c.save();c.fillStyle='#000';c.fillRect(0,0,w,1920);c.translate(540,0)
 scene(c,t);box(c,t)
 let k=step(.88,1.34,t)*step(2.06,1.38,t)
 halo(c,0,984,615,789,lily?'#ffc16a':'#aafff9',k*.68);halo(c,0,973,529,24,'#fffff3',k)
 spray(c,t);bloom(c,t)
 c.restore()
}

const centers=[[445,261],[476,269],[423,324],[468,334],[432,359],[470,377],[496,364],[488,407],[449,410],[474,468],[539,460],[554,400]]
function cluster(x,y){
 if(x>516&&y>390)return y>419?10:11
 if(y>451)return 9
 if(x<461&&y>401)return 8
 if(x>474&&y>394)return 7
 if(y<299)return x<460?0:1
 let m=1e9,j=0
 for(let i=2;i<7;i++){let [u,v]=centers[i],d=(x-u)**2+(y-v)**2;if(d<m){m=d;j=i}}
 return j
}
const contours=[
'M446 239Q430 256 424 285Q415 295 411 304Q415 310 427 306Q436 300 453 307Q459 302 455 281M400 246Q412 267 419 271L432 265Q440 248 458 258',
'M464 282Q471 252 492 255Q514 261 497 276Q485 280 496 302Q484 305 471 300Q457 311 464 282M485 274Q511 271 512 290Q505 325 498 332',
'M457 314Q427 309 414 324Q401 328 413 342Q424 348 440 339M466 316C448 318 435 324 437 352Q435 364 454 359Q472 369 484 353C499 334 493 317 466 316M466 321Q452 323 457 339Q469 351 477 335Q478 322 466 321',
'M430 349Q397 360 429 385Q438 390 445 370M460 364Q436 364 443 396Q447 405 459 400Q468 407 477 400Q492 403 490 379Q484 355 460 364M492 352Q525 375 534 368Q527 382 503 378Q519 394 489 390',
'M476 403Q471 435 490 443Q510 435 501 415Q513 412 499 391M457 405Q441 417 413 417Q407 424 421 435Q415 453 432 454Q440 464 461 451Q452 435 457 405M448 414Q428 445 432 452',
'M474 460Q455 472 457 498Q464 494 472 503Q486 505 486 496Q486 470 474 460',
'M537 424Q531 453 515 465Q483 495 513 498Q524 526 544 510Q566 524 556 486Q585 465 548 451Q543 424 537 424M518 468Q528 474 533 467Q547 470 563 461M546 396Q562 398 566 416Q548 419 546 396']
const stamens=['M452 212Q454 241 461 262M461 298L462 315M474 403L475 468M541 364Q535 406 537 431M447 264Q442 271 447 277M469 369L468 377M449 411L455 403']
let panel,bell
function glassBloom(c,x,y,s,a){
 local(c,x,y,()=>{
  path(c,'M0 -51C-32 -23 -15 -7 -48 7Q-45 21 -31 18Q-25 40 -10 34Q4 54 13 34Q34 42 36 20Q54 21 48 4C21 8 29 -38 0 -51',grad(c,-37,-12,37,28,'#459897','#a7d8c8','#fcffec','#85c4ba','#fff8db'),'#ffffe6',1.6)
  path(c,'M-7 -36Q-4 1 -30 18M5 -32Q5 8 26 26M-2 -11Q2 24 -9 35',null,'#5c9897',1.7)
  path(c,'M-23 -19Q-4 -71 0 -51Q16 -49 23 -26Q2 -34 0 -20L-6 -33Z','#c6b575','#ffecc6',1.2)
  pearl(c,0,17,5)
 },s,a)
}
function design(){
 let c=surface(340,630);c.translate(12,315)
 let g=brass(c,0,-227,292,235),sg=silk(c,0,-157,303,142)
 rect(c,0,-285,291,570,8,grad(c,3,-253,293,281,'#145460','#52908c','#063242','#021925','#065355','#2e9695'),g,6)
 rect(c,10,-274,271,548,4,null,sg,2)
 c.save();c.clip(path(c,'M20 -265H271V266H20Z'))
 for(let i=0;i<7;i++){
  let x=i*103-405
  poly(c,[[x,270],[x+314,-270],[x+333+i*4,-270],[x+19+i*4,270]],i%2?'#cfffff10':'#abffff09')
 }
 for(let i=0;i<14;i++)path(c,'M0 '+(252-4*i)+' Q150 '+(176-i*8)+' 287 '+(252-18*i),null,'#8cead553',1.4)
 c.restore()
 for(let j=0;j<2;j++)local(c,0,0,()=>{
  path(c,'M20 -71V-208Q83 -206 86 -263H273M20 -261H112Q108 -182 22 -182M28 -252Q91 -245 33 -216Z',null,g,3.6)
  path(c,'M36 -179Q97 -157 115 -247Q203 -208 277 -249',null,g,2)
  for(let r of [14,9,5])ring(c,132,-248,r,r,r===5?sg:null,g,1.7)
 },1,0,j?-1:1)
 path(c,'M167 -266Q20 -201 83 -58Q147 74 42 167M67 -119Q65 -172 122 -177M91 -30Q56 -49 40 6M98 51Q114 81 134 86M60 149Q118 115 155 170',null,g,4)
 for(let [x,y,a] of [[96,-190,.85],[68,-130,-.97],[82,-59,-.39],[93,-36,1.05],[98,37,-1.35],[66,113,-.7],[89,137,1.76]])local(c,x,y,()=>{
 path(c,'M0 0Q-30 -42 5 -83Q25 -32 0 0Z',grad(c,-20,-10,22,-67,'#113b37','#2f9384','#bbd399'),g,1.6)
 path(c,'M0 0Q-9 -32 5 -83',null,'#d9e596',1.4)
 },.85,a)
 for(let args of [[121,-155,.53,-.57],[88,-36,.74,-.45],[45,28,.61,.22],[88,94,.8,.15],[143,112,.54,-.78],[47,184,.47,.39],[174,185,.77,-.72]])glassBloom(c,...args)
 for(let i=0;i<13;i++)pearl(c,268,36*i-213,i%3==0?5:2)
 texture(c,8);panel=c.canvas
 c=surface(440,440);c.translate(220,220)
 g=brass(c,-150,-127,153,95);sg=silk(c,-160,-100,150,74)
 ring(c,0,-152,28,32,null,g,7)
 ring(c,0,0,196,196,null,g,2)
 ring(c,0,0,187,187,null,g,4)
 for(let j=0;j<48;j++)local(c,0,0,()=>dot(c,0,196,j%6?2.4:6,g),1,j*TAU/48)
 rect(c,-35,-148,70,33,11,g,'#fff4c3',2)
 let shell='M-149 95C-76 45 -161 -118 0 -128C161 -118 76 45 149 95Q30 140 -149 95Z'
 path(c,shell,grad(c,-141,0,141,0,'#004857','#9ce2ce','#17555b','#0c4647','#258889','#acf8e1','#16676e','#e5feeb'),g,6)
 path(c,'M-106 -34Q-80 -146 42 -109C-88 -88 -63 4 -106 -34','#ffffff9a')
 path(c,'M-123 62Q-2 99 123 62M-118 51Q3 89 118 51',null,g,3)
 for(let i=-4;i<=4;i++)pearl(c,i*23,44-i*i,4)
 ring(c,0,96,149,25,'#053134',g,5)
 ring(c,0,96,137,16,null,'#f6f9c9',2)
 glassBloom(c,0,-14,.97,0)
 texture(c,6);bell=c.canvas
}
function box(c,t){
 if(t>3.32)return
 let swing=.044*sin(5*t)*exp(-.8*t),o=step(.74,1.91,t),lift=step(.95,2.81,t),pull=step(.06,.56,t)*step(1.03,.56,t)
 let g=brass(c,-329,-301,301,298)
 c.save();c.translate(0,513);c.rotate(swing);c.translate(0,408+pull*45)
 c.save();c.globalAlpha=step(2.61,1.5,t)
 for(let dir of [-1,1]){
  path(c,'M0 '+(-443-lift*537)+'L'+(dir*262)+' '+(-293-lift*537),null,g,5)
  for(let k=1;k<9;k++)pearl(c,dir*k*29,-443+k*16.5-lift*537,k%2?3.6:6)
 }
 ring(c,0,-449-lift*537,21,24,'#072a31',g,6)
 for(let side of [-1,1]){
  local(c,side*(8+351*o),-12-44*o,()=>{
   c.drawImage(panel,-303,-315)
   star(c,-271,-235,18+12*sin(t*7+side))
  },(1-.59*o)*(-side),side*.39*o,1)
 }
 for(let side of [-1,1])local(c,0,side*(292+lift*537)-12,()=>{
  rect(c,-309,-26,618,52,8,g,'#ffe9b1',2)
  rect(c,-304,-17,608,34,5,grad(c,-294,6,305,-12,'#1e6067','#02131a','#0b4e50','#174145'),g,3)
  for(let j=-12;j<=12;j++){
   if(j%2)pearl(c,j*24,0,4.3)
   else local(c,j*24,0,()=>path(c,'M-17 0Q-8 -1 0 -12Q5 -2 17 0Q6 1 0 12Q-8 2 -17 0Z',g))
  }
 },1,side*lift*.135)
 c.restore()
 let rise=step(.79,2.53,t)
 c.translate(0,-30-475*rise)
 c.save();c.globalAlpha=step(2.8,1.59,t)
 let sway=.43*sin(t*6.8)*step(0,.53,t)*exp(-.45*t)
 for(let j=-2;j<=2;j++)if(j){
  let u=step(.77,.99,t),x=j*(53+94*o),len=(abs(j)==1?247:191)+o*288
  c.save();c.globalAlpha*=u
  local(c,x*o,82-39*o,()=>{
   path(c,'M0 0V100',null,g,2.4)
   rect(c,-10,89,20,len-89,7,silk(c,-12,0,13,0),g,2)
   pearl(c,0,len+7,11)
   star(c,0,len+8,22)
  },1,sway*.64+.42*sin(t*7+j*.79)*o)
  c.restore()
 }
 local(c,0,89,()=>{
  path(c,'M0 0V305',null,g,4)
  pearl(c,0,47,22);pearl(c,0,83,9)
  local(c,0,258,()=>{
   let col=grad(c,-38,0,43,162,'#fffefa','#b9f2dc','#5ab4ad','#d7edcc')
   path(c,'M-38 0H38Q52 79 36 175L0 152L-38 175Q-25 85 -38 0Z',col,g,2.5)
   c.fillStyle='#205457';c.font='34px SimSun';c.textAlign='center';c.fillText('念',1,70);c.fillText('你',1,118)
   pearl(c,0,14,7)
  },1,sway*1.8-.14)
 },1,sway)
 c.drawImage(bell,-220,-220)
 star(c,-85,-77,31+12*cos(t*9));star(c,140,94,21)
 c.restore();c.restore()
}