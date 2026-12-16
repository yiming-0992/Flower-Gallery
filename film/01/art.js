const lily=true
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

const centers=[[438,320],[519,354],[462,398]]
const cluster=(x,y)=>y<346&&x<503&&y<370-(x-445)*.53?0:x>502&&y<421||x>473&&y<353?1:2
const contours=[
'M438 324Q441 265 465 256Q501 264 510 273M436 324Q451 293 471 285Q494 282 498 301Q481 297 473 319',
'M436 324Q407 274 379 311Q368 320 382 346M438 325Q421 295 409 283Q436 305 442 322M435 326Q418 311 399 320Q401 353 415 358',
'M513 358Q515 322 532 300Q544 320 532 338M515 358Q576 286 591 336Q582 320 569 341',
'M515 360Q594 327 596 397Q578 384 551 397Q541 410 532 402M514 360Q532 361 554 371',
'M463 401Q497 360 479 342Q511 343 507 367Q538 385 522 411Q482 405 482 425Q466 434 463 401',
'M462 399Q411 338 391 367Q366 377 373 410Q378 429 444 418L462 399M463 400Q415 407 391 393',
'M462 397Q451 458 423 444M461 419Q444 422 423 423Q394 469 443 499Q445 477 461 448Q495 474 498 493Q545 459 526 422Q496 416 484 431M469 422Q515 443 518 457']
const stamens=['M438 324Q430 283 414 263M437 321Q420 283 410 277M435 318Q430 289 429 269M515 356Q539 316 539 296M515 357Q545 325 551 317M514 356Q528 333 523 306M464 402Q435 370 398 377M464 401Q453 371 433 365M465 403Q425 380 416 389M466 400Q471 389 456 380']
let wing,base,cap
function lacquer(c,x,y,w,h){
 let g=brass(c,x,y,x+w,y+h)
 rect(c,x,y,w,h,9,grad(c,x,y,x+w,y+h,'#461218','#b7432e','#881323','#500615','#a42e28','#461217'),g,5)
 rect(c,x+8,y+8,w-16,h-16,5,null,'#3e0510',5)
 rect(c,x+13,y+13,w-26,h-26,3,null,g,2)
}
function medallion(c,x,y,r){
 let g=brass(c,x-r,y-r,x+r,y+r)
 ring(c,x,y,r,r,'#500819',g,6);ring(c,x,y,r-8,r-8,'#9e2e25',g,2)
 for(let j=0;j<12;j++)local(c,x,y,()=>path(c,'M0 0Q-20 -29 0 -55Q19 -29 0 0',j%2?'#e49347':g,'#fff2ae',1.2),r/77,j*PI/6)
 pearl(c,x,y,r*.24)
}
function crane(c){
 const g=brass(c,-182,-140,48,141),iv=grad(c,-111,-94,20,87,'#dcb379','#fff9cc','#fffef0','#dec49a','#91603d')
 path(c,'M-83 21C-140 8 -165 55 -209 55Q-173 77 -127 65L-193 93Q-153 102 -73 62',g,'#f9e29d',2)
 for(let i=0;i<11;i++)local(c,-79,19,()=>{
  let h=174-i*6
  path(c,'M0 18Q-44 -79 -7 -'+h+'Q-1 -120 15 -66Q33 -23 0 18',grad(c,0,-h,0,18,'#331e24','#634344','#ecb974','#fffde1','#e8b975'),g,2)
  path(c,'M0 18Q-20 -74 -7 -'+h,null,'#ffdf92',1.6)
 },1,-1.32+i*.137)
 path(c,'M-160 43Q-112 -12 -48 8C4 21 13 12 -13 -29C-46 -83 -35 -148 32 -147Q52 -144 52 -129Q44 -116 25 -119C-6 -118 -12 -82 6 -52C44 4 45 38 0 55Q-59 87 -160 43Z',iv,g,2.5)
 path(c,'M46 -137L99 -99L44 -123Z',g,'#f5c984',1.5)
 path(c,'M-10 -133Q11 -160 38 -144Q20 -129 -10 -133','#e13423',g)
 path(c,'M47 -131Q14 -132 -5 -114Q-38 -78 -2 -25Q-35 -116 38 -119Z','#211520')
 dot(c,35,-132,4.5,'#250916');dot(c,36,-133,1.5,'#fff5bd')
 for(let j=0;j<9;j++)local(c,-23,30,()=>path(c,'M0 0Q-70 -28 -123 -7Q-37 13 0 0',iv,'#cf944d',1.6),1-j*.048,j*.16-.21)
}
function design(){
 let c=surface(742,738);c.translate(371,358)
 let g=brass(c,-340,-280,301,210)
 poly(c,[[-326,-255],[-266,-335],[269,-335],[326,-255]],grad(c,-188,-334,-174,-255,'#fbd585','#922c1f','#e35e35','#730918'),g,7)
 for(let j=0;j<7;j++)path(c,'M'+(-302+j*6)+' '+(-269-j*8)+'H'+(302-j*6),null,'#fff39c55',2)
 lacquer(c,-320,-249,640,542)
 rect(c,-297,-225,594,487,4,'#68101b',g,2)
 for(let j=0;j<4;j++)local(c,0,9,()=>{
  path(c,'M-272 -207H-198V-184H-252V-122H-272Z',g)
  path(c,'M-265 -197H-220V-192H-265V-150',null,'#8c331f',4)
  pearl(c,-229,-158,7)
 },j&1?1:-1,0,j>1?1:-1)
 for(let side of [-1,1])local(c,0,0,()=>{
  rect(c,212,292,78,32,6,g,'#451514',3)
  rect(c,220,295,61,21,2,'#3b0b16',g,2)
 },side,0,1)
 lacquer(c,-334,250,668,47);lacquer(c,-336,-263,672,76)
 for(let j=-8;j<=8;j++)local(c,37*j,-225,()=>{
 path(c,'M0 -17L17 0L0 17L-17 0Z',null,g,1.6);dot(c,0,0,4,g)
 })
 for(let j=-9;j<=9;j++)dot(c,j*33,274,3.4,g)
 for(let r of [181,187,206])ring(c,0,29,r,r,null,g,r==187?4:1.4)
 for(let i=0;i<72;i++)local(c,0,29,()=>dot(c,0,196,i%6?2.7:4.5,g),1,i*TAU/72)
 texture(c,13);base=c.canvas
 c=surface(650,680);c.translate(325,340);crane(c);texture(c,8);wing=c.canvas
}
function box(c,t){
 if(t>3.27)return
 let press=step(.14,.76,t)*step(1.11,.77,t),o=step(.77,1.84,t),rise=step(1.04,2.38,t),flight=step(.82,2.83,t)
 let s=1.1+.07*step(0,.77,t)-.096*press-.42*rise
 c.save()
 halo(c,0,1380,438,60,'#ff8237',.38*(1-rise))
 halo(c,0,1398,438,43,'#210006',.83*(1-rise))
 local(c,0,983-16*sin(t*3)+43*press+460*rise,()=>{
  c.save();c.globalAlpha=step(2.4,1.43,t)
  c.drawImage(base,0,171,742,567,-371,-187,742,567)
  let lift=step(.69,1.58,t),ang=lift*1.92,dy=-209-206*sin(ang*.88)
  poly(c,[[-320,-187],[-267,-283],[267,-283],[320,-187]],grad(c,0,-287,0,-187,'#581528','#ed8831','#fff0a9'),brass(c,-309,0,325,0),6)
  if(lift>0){
   poly(c,[[-298,-197],[-254,-269],[254,-269],[298,-197]],grad(c,0,-265,0,-195,'#301320','#ffbe4a','#fff5bd'),'#ffeca7',3)
   halo(c,0,-244,465,287,'#ffbc58',o)
  }
  c.save()
  c.translate(0,-280)
  let k=1-.67*step(0,.55,lift)
  c.drawImage(base,0,0,742,171,-371,93-171*k-252*lift,742,171*k)
  if(lift>0){
   let h=lift*159,g=brass(c,-315,-125,310,42)
   poly(c,[[-275,0],[-312,-h],[312,-h],[275,0]],grad(c,0,-h,0,0,'#bc4830','#830f16','#4b0912'),g,5)
   path(c,'M-248 0L-283 '+(-.85*h)+'H283L248 0',null,g,3)
   local(c,0,-h*.5,()=>medallion(c,0,0,49),lift)
  }
  c.restore()
  for(let z of [-1,1]){
   star(c,z*316,-228-247*lift,22+14*sin(7*t+z));star(c,z*219,273,12)
  }
  c.restore()
 },s)
 for(let dir of [-1,1]){
  c.save();c.globalAlpha=step(2.78,1.79,t)
  let x=100*s+318*flight,y=983-16*sin(3*t)+43*press+27*s-650*flight
  local(c,-dir*x,y,()=>{
   c.drawImage(wing,-325,-340)
  },s*dir*(1+.46*o),dir*(.036*sin(5*t)+.71*o),s*(1+.55*o))
  c.restore()
 }
 c.save();c.globalAlpha=step(1.35,.84,t)
 local(c,0,1018-16*sin(t*3)+43*press-70*o,()=>{
  let g=brass(c,-28,0,32,0)
  for(let dir of [-1,1])local(c,0,19,()=>{
   path(c,'M0 0Q-58 80 0 111Q49 76 0 0',null,g,5)
   for(let j=-12;j<=12;j++)path(c,'M0 91Q'+j+' 141 '+(j*1.7)+' 192',null,j%3?g:'#a6291f',1.8)
   pearl(c,0,96,13)
  },.93,dir*(.24+.45*o))
  medallion(c,0,0,49);star(c,-29,-34,26+17*sin(6*t))
 },s*(1-.51*o),PI*.82*o)
 c.restore();c.restore()
}