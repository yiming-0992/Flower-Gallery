const K=0, title="未寄的信"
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
  fade(c,k*step(0,.24,u)*step(3.13,1.23,u),()=>local(c,x,y,()=>{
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

const bounds=[391,595,255,449,58200],speed=.91,zoom=4.23,burst=1.09,lines=[]
const centers=[[404,338],[411,385],[422,346],[431,354],[433,378],[433,333],[445,411],[450,290],[454,334],[453,314],[444,322],[464,366],[465,384],[476,411],[482,395],[477,302],[477,327],[493,361],[496,370],[496,295],[500,413],[504,389],[506,349],[516,274],[524,358],[525,330],[529,298],[528,415],[540,273],[551,380],[556,337],[574,361],[577,435],[535,317],[498,285],[424,328],[461,353],[557,321],[484,319]]
for(let [i,p] of centers.entries())if(i%3===0)p.push(2.33+(p[0]-400)*.007)
function identify(x,y,r,g,b,e){
 if(r<50||r<g*.95){
 if(g<14||y<304||y>425||x<406||x>551||r>1.33*g||rand()>.113)return
 return [12,2,1.48+rand(.61)]
 }
 let m=174,j=-1
 for(let i=0;i<centers.length;i++){let [u,v]=centers[i],d=(x-u)**2+(y-v)**2;if(d<m){j=i;m=d}}
 if(j<0)return
 let [u,v]=centers[j],ang=Math.atan2(y-v,x-u)*14
 if(m>15&&cos(ang)<-.48&&rand()<.89)return
 return [j,r-b>60||m<12?1:0,1.29+(centers[j][0]-400)*.0047+.18*cos(j*1.4)]
}
function unfold(p,q,t){
 let f=1-q,a=f*2.22,dx=(p.x-p.u)*q,dy=(p.y-p.v)*q
 return [p.u*(1-.82*f)+dx*cos(a)-dy*sin(a),p.v*(1-.71*f)+dy*cos(a)+dx*sin(a)+90*f]
}
let side,mail,inside,lid,letter,flake
function paintSky(c){
 rect(c,-540,0,1080,1920,0,grad(c,-440,14,380,1909,'#17130b','#514228','#2a2416','#090906'))
 c.save();c.filter="blur(23px)";for(let j=0;j<6;j++){
  let x=j*233-802
  poly(c,[[x,0],[x+166,0],[x+1211,1780],[x+981,1780]],grad(c,0,0,0,1621,'#ffd89118','#ffcf6e4c','#ffbd4900'))
 }
 c.restore();halo(c,-435,456,728,790,'#ffd38c',.51)
 c.save();c.filter='blur(13px)'
 for(let s of [-1,1])for(let j=0;j<4;j++)local(c,s*617,1891,()=>{
  let g=grad(c,-5,0,0,-1144,'#070605','#191c0c','#453d16')
  path(c,'M0 0Q226 -572 3 -1211',null,g,13)
  for(let i=0;i<13;i++)local(c,103*sin(i*.24),-1021+i*62,()=>path(c,'M0 0Q-175 41 -206 -154Q-67 -135 0 0',g),i%2?1:-1,i*.419,1)
 },rand(.79,1.43),s*rand(-.17,.39))
 c.restore()
}
function atmosphere(c,t){halo(c,-194+115*sin(2*t),854,729,780,'#ffdf88',.18)}
function daisy(c,x,y,r,k=0){
 local(c,x,y,()=>{
 c.save();c.shadowColor='#431c1248';c.shadowBlur=6;c.shadowOffsetY=5
 for(let i=0;i<15;i++)local(c,0,0,()=>path(c,'M0 0C-11 -16 -14 -48 0 -48C15 -48 9 -21 0 0',grad(c,0,-48,0,-5,'#fffffa','#fffcda','#b59e6c'),'#a57844',.77),1,i*TAU/15)
 c.restore();dot(c,0,0,14,'#91502a');dot(c,0,-1,12,'#ecaa2b');for(let j=0;j<25;j++)dot(c,rand(-8,8),rand(-8,8),1.2,'#ffeca1')
 },r/48,k)
}
function paper(c,w,h){
 rect(c,-w/2,-h/2,w,h,0,grad(c,-w/2,-h/2,w/2,h/2,'#b7945c','#fff2c2','#d3b67b','#f7e2a9'),'#ffc571',6)
 for(let j=0;j<1100;j++)dot(c,rand(-w/2,w/2),rand(-h/2,h/2),rand(.2,2),'#91592e29')
}
function landscape(c){
 for(let i=-3;i<=3;i++){
 let x=i*74,y=85+34*sin(4*i)
 path(c,'M'+(x-23)+' 221Q'+(x+34)+' 145 '+x+' '+y,null,'#536735',5)
 local(c,x+4,y+46,()=>path(c,'M0 0Q6 -31 44 -34Q33 1 0 0','#506330'),i%2?-1:1,.27,1)
 daisy(c,x,y,rand(33,56),i)
 }
}
function design(){
 mail=tile(640,446,(c,w,h)=>{
 paper(c,w,h)
 rect(c,-307,-209,614,418,0,'#55633e','#80441e',4)
 rect(c,-298,-200,596,400,0,null,'#eec579',3)
 poly(c,[[-291,-187],[291,-187],[291,189],[-291,189]],grad(c,-270,0,112,100,'#ffedc7','#bf9a65','#ead1a0'),'#ffefc8',4)
 poly(c,[[-291,189],[0,-46],[291,189]],'#f4deb1','#ab815a',3)
 c.save();c.beginPath();c.rect(-290,-185,580,372);c.clip();landscape(c);c.restore()
 poly(c,[[-291,-189],[291,-189],[21,28],[-17,28]],grad(c,0,-178,0,35,'#fff3cf','#e7cca0'),'#936131',3)
 textAt(c,'To you',0,-103,49,'#694127')
 for(let i=0;i<2;i++)ring(c,0,0,63-i*9,63-i*9,grad(c,-51,-51,53,57,'#ec813f','#7f170e','#bf3216','#601513'),'#e99e45',4)
 daisy(c,0,0,41)
 },21)
 side=tile(640,446,(c,w,h)=>{
 paper(c,w,h);rect(c,-309,-213,618,426,0,'#445034','#a66c3c',5)
 rect(c,-290,-191,580,382,0,null,'#cfa767',4)
 for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)daisy(c,122*j,124*i,31)
 rect(c,-41,-223,82,446,0,grad(c,-41,0,41,0,'#5c3d14','#ffda8c','#ad783e'),'#fae79f',5)
 })
 inside=tile(640,446,(c,w,h)=>{paper(c,w,h);rect(c,-302,-205,604,410,0,'#f4dbad','#bb8341',4);for(let i=-2;i<=2;i++)daisy(c,i*110,45*cos(i*2),43)})
 lid=tile(660,660,(c,w,h)=>{
 paper(c,w,h)
 for(let r of [307,292])rect(c,-r,-r,2*r,2*r,10,null,'#61613e',5)
 for(let i=-1;i<=1;i+=2)rect(c,i*180-34,-330,68,660,1,grad(c,i*180-34,0,i*180+34,0,'#3a492a','#858c56','#445538'),'#dfb776',4)
 for(let i=0;i<18;i++)daisy(c,222*cos(i*TAU/18),222*sin(i*TAU/18),rand(29,53))
 textAt(c,'Just for you',0,33,71,'#644023')
 },18)
 letter=tile(448,283,(c,w,h)=>{paper(c,w,h);poly(c,[[-224,-142],[224,-142],[0,26]],'#fff4d6','#bf8d5a',2);dot(c,0,19,28,'#a83b24');daisy(c,0,19,20)})
 flake=tile(128,128,c=>path(c,'M-2 60C-15 3 -40 -50 1 -57Q42 -64 -2 60',grad(c,-28,5,31,19,'#e0ad68','#fffef1','#fffce5','#c4944f')))
}
function box(c,t){
 if(t>3.2)return
 let close=step(.02,.61,t),open=step(.55,1.65,t),drop=step(1.01,2.67,t)
 let scale=1.01+.157*close-.63*drop,y=988+40*close+416*drop
 let yaw=-.47+.38*close+.79*open,el=.386+.35*open-.1*close
 halo(c,0,1419,494,81,'#090806',.84*(1-drop))
 fade(c,step(2.58,1.72,t),()=>{
 begin(c,0,y,scale,yaw,el,.023*sin(4*t))
 face(lid,[-300,210,-300],[300,210,-300],[-300,210,300])
 for(let j=0;j<4;j++){
  let a=1.87*step(.77+j*.061,1.64+j*.071,t)
  let pt=(x,r)=>xyz(x,210-r*cos(a),300+r*sin(a),j*PI/2)
  face(j%2?side:mail,pt(-300,420),pt(300,420),pt(-300,0),inside)
 }
 flush()
 let pt=project([0,0,300])
 star(c,pt[0],pt[1],45*step(.06,.48,t)+.5,step(.07,.43,t)*step(.9,.49,t))})
 fade(c,step(1.46,.85,t),()=>{
 let h=step(.48,1.48,t)
 begin(c,-310*h,y-630*h,scale*(1+.19*h),yaw-.64*h,el+.45*h,-.68*h)
 cube(-233,313,54,0,inside,lid,inside);flush()
 })
 if(t>.81){
 for(let j=0;j<9;j++){
  let a=t-.81-.079*j,u=step(0,1.19,a),dir=j%2?1:-1
  fade(c,step(0,.25,a)*step(1.74,.71,a),()=>{
  local(c,dir*(101+j*55)*u,1074-(671+248*cos(j*3.81))*sin(u*1.99)+202*u*u,()=>{
   c.drawImage(letter,-224,-141)
  },.19+.33*u,dir*(1.15*u-.21)*cos(j*3.45),(.18+.33*u)*cos(a*4+j))
  })
 }
 }
}