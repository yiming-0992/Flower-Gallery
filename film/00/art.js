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
function floret(c,x,y,s,ink='#ebc992',num=6){
 local(c,x,y,()=>{for(let i=0;i<num;i++){c.rotate(TAU/num);path(c,'M0 -4 C-11 -12 -7 -22 0 -25 C8 -21 10 -11 0 -4Z',null,ink,1.4);path(c,'M0 -5 Q-2 -10 0 -16',null,ink,1)}dot(c,0,0,2.7,ink)},s)
}
// Foil engraved sprigs, with a separate vein for each leaf.
function sprig(c,x,y,s,r,col){
 local(c,x,y,()=>{
 path(c,'M0 0 Q-2 -58 53 -115 M9 -50 Q-11 -85 -8 -106 M18 -67 Q50 -62 77 -90 M1 -22 Q23 -45 44 -42 M3 -34 Q-25 -49 -28 -72',null,col,1.25)
 for(let [a,b,ang,k] of [[-8,-105,-.2,.65],[-5,-82,-1,.8],[35,-96,-.15,.62],[41,-70,.95,.66],[44,-42,1.3,.9],[4,-39,-1.2,1],[-26,-63,-.98,.55],[26,-42,.38,.69]]){
 local(c,a,b,()=>{path(c,'M0 0 C-13 -12 -8 -24 6 -41 C9 -25 15 -12 0 0 M0 0 Q-1 -16 6 -41 M1 -12 L7 -22 M0 -15 L-4 -23 M2 -23 L-1 -29',null,col,1.2)},k,ang)}
 floret(c,62,-127,.72,col);floret(c,88,-95,.44,col,5);floret(c,-32,-83,.55,col,5)
 },s,r)
}
function texture(c,strength){
 const {width:w,height:h}=c.canvas,img=c.getImageData(0,0,w,h),a=img.data;
 for(let i=0;i<a.length;i+=4)if(a[i+3]){let n=(rand()+rand()-1)*strength;for(let j=0;j<3;j++)a[i+j]+=n}
 c.putImageData(img,0,0)
}
function sheet(c,a,b,d,e,fn){
 c.save();c.transform((b[0]-a[0])/500,(b[1]-a[1])/500,(e[0]-a[0])/350,(e[1]-a[1])/350,...a);c.beginPath();c.rect(-.6,-.6,501.2,351.2);c.clip();fn();c.restore()
}
function bow(){
 const c=surface(1500,1400);c.scale(2,2);c.translate(375,430);
 // satin bow, strips between cubic boundaries with travelling woven highlights
 function bez(a,t){let b=1-t;return [0,1].map(j=>b*b*b*a[j]+3*b*b*t*a[j+2]+3*b*t*t*a[j+4]+t*t*t*a[j+6])}
 function ribbon(a,b,colors,phase=0,crease=1){
 let w=540,h=158,strip=surface(w,h),im=strip.createImageData(w,h);
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
 let u=i/(w-1),v=j/(h-1),k=(u+.035*sin(v*3.14+phase)*sin(u*PI))* (colors.length-1),l=Math.floor(k),p=mix(colors[l],colors[min(l+1,colors.length-1)],step(0,1,k-l))
 let q=v*6.28+phase+.9*sin(u*5+phase),fold=sin(q*2)*.085+sin(q*3)*.033+.09*cos(q);
 let m=p+crease*(fold*(.24+1.25*pow(abs(2*u-1),2))+.066*cos(v*PI))+.02*sin(v*210)+rand(-.035,.035);
 if(j<3||j>=h-3)m=.91+.13*cos(u*16)
 if(j==4||j==h-5)m*=.72
 let idx=(j*w+i)*4;im.data[idx]=max(0,304*m+21);im.data[idx+1]=max(0,291*m-9);im.data[idx+2]=max(0,257*m-41+34*m*m);im.data[idx+3]=255
 }
 strip.putImageData(im,0,0);
 let count=185;
 for(let i=0;i<count;i++){
 let p=bez(a,i/count),q=bez(b,i/count),P=bez(a,(i+1)/count),Q=bez(b,(i+1)/count)
 let vx=(P[0]-p[0]+Q[0]-q[0])/2,vy=(P[1]-p[1]+Q[1]-q[1])/2
 let n=ceilDist(p,q)
 for(let j=0;j<n;j++){
 let f=(j+.5)/n,fx=mix(p[0],q[0],f),fy=mix(p[1],q[1],f);
 c.save();let dx=mix(P[0]-p[0],Q[0]-q[0],f),dy=mix(P[1]-p[1],Q[1]-q[1],f);
 c.transform(dx,dy,(q[0]-p[0])/n,(q[1]-p[1])/n,fx,fy)
 c.drawImage(strip.canvas,i*w/count,j*h/n,w/count,h/n,-.45,-.65,1.93,1.3)
 c.restore()
 }
 }
 }
 function ceilDist(p,q){return 5}
 const light=[.39,.79,.94,.78,.59,.73,.96,.75,.53]
 // tails curling over the rim
 c.shadowColor='#000b0cbd';c.shadowBlur=29;c.shadowOffsetY=24
 path(c,'M10 -83 Q-205 -60 -229 122 L-148 160 Q-128 -48 20 -51 M0 -80 Q174 -72 169 180 L236 97 Q245 -43 0 -103','#00131698')
 c.shadowBlur=c.shadowOffsetY=0
 ribbon([-10,-108,-152,-104,-210,-73,-233,148],[13,-58,-168,-12,-91,45,-149,184],[.35,.8,.95,.63,.87,.99,.54,.71,.92],1)
 ribbon([0,-101,153,-107,196,-55,246,113],[-6,-64,122,-1,90,58,173,180],[.25,.7,.9,.74,.96,.62,.48,.86,.99],2.8)
 // two folded loops
 ribbon([-11,-81,-122,-28,-238,-32,-247,-165],[-12,-120,-81,-121,-186,-81,-191,-166],[.25,.43,.7,.89,.69,.37,.16,.4],1)
 ribbon([0,-86,113,-17,232,-20,247,-156],[4,-118,97,-100,173,-83,193,-152],[.3,.65,.77,.55,.28,.18,.38],2)
 ribbon([-251,-141,-284,-321,-93,-260,5,-138],[-217,-92,-235,-203,-100,-132,4,-90],[.61,.92,.78,.99,.89,.64,.42,.71,.31],2.8)
 ribbon([242,-119,277,-310,110,-280,-1,-130],[213,-89,209,-203,92,-140,-6,-85],[.52,.79,.97,.71,.87,.98,.61,.47,.75,.38],5.6)
 halo(c,-5,-107,73,59,'#221409',.6)
 ribbon([-42,-138,-25,-153,23,-153,39,-137],[-33,-68,-17,-51,13,-54,28,-70],[.49,.75,.87,.99,.7,.48],1.1,.48)
 return c.canvas
}


function night(W){
 const ratio=.49, c=surface(Math.ceil(W*ratio),Math.ceil(1920*ratio)),w=c.canvas.width,h=c.canvas.height
 let table=Array.from({length:65536},()=>rand())
 function N(x,y){let i=Math.floor(x),j=Math.floor(y),a=step(0,1,x-i),b=step(0,1,y-j),k=(i+311*j)&65535;
 return mix(mix(table[k],table[(k+1)&65535],a),mix(table[(k+311)&65535],table[(k+312)&65535],a),b)}
 let im=c.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let x=(i-w*.5)/ratio,y=j/ratio,X=x/540,Y=(y-920)/760;
  let n=.55*N(x*.003+4,y*.003)+.26*N(x*.0067,y*.0067)+.12*N(x*.016,y*.016)+.07*N(x*.04,y*.04);
  let v=exp(-X*X*.56-Y*Y*1.76),broad=exp(-X*X*.088-Y*Y*.92)
  let u=(x-390)/(y+630),beam=(N(u*12,38)*.65+N(u*34,5)*.26+N(u*113,60)*.09)
  let fog=(.22+n*n*1.85)*broad,water=step(1250,1490,y),grain=rand(-2,2);
  let l=v*.55+fog*.47+(beam-.38)*.57*exp(-pow((u+.31)*1.72,2))*step(1340,100,y)
  l*=1-.92*water
  if(y>1250){
   let a=N(x*.009,y*.19)*.56+N(x*.019,y*.31)*.27+N(x*.004,y*.095)*.17
   l+=water*(.17+pow(a,5)*3.5)*exp(-X*X*.82-pow((y-1370)/300,2))
  }
  let k=4*(i+j*w)
  d[k]=2+15*l+grain+max(0,l-.85)*60;d[k+1]=9+57*l+grain;d[k+2]=15+60*l+grain;d[k+3]=255
 }
 c.putImageData(im,0,0)
 c.scale(ratio,ratio);c.translate(W/2,0)
 for(let i=0;i<W*.051;i++){
  let x=rand(-W/2,W/2),y=rand(70,1460),r=rand(5,57)
  let col=rand()<.35?'#e9d399':'#7cccc1'
  if(abs(x)<230)continue
  halo(c,x,y,r*2,r*2,col,rand(.035,.15));dot(c,x,y,r*.65,col+'09')
 }
 return c.canvas
}
function petalImage(k){
 const c=surface(254,320);c.translate(127,280)
 let pet=new Path2D('M0 0 C-48 -19 -114 -123 -95 -200 C-88 -247 -42 -270 -7 -264 C28 -278 96 -250 99 -181 C104 -127 74 -60 0 0')
 let g=grad(c,-85,-185,76,-147,...(k===0?['#9facad','#f2f5ea','#fffdf6','#d9e4e3','#93b3b6']:k===1?['#759899','#dce7ea','#f5f1de','#d7dedd','#8ba6a3']:['#3f635e','#739791','#9ab9a8','#41665c','#254840']))
 path(c,pet,g);c.save();c.clip(pet)
 c.fillStyle=grad(c,10,-4,-18,-270,'#143639da','#41646356','#ffffff00','#fffef353');c.fillRect(-120,-280,240,290)
 for(let j=0;j<82;j++){
 let x=rand(-124,124);path(c,'M0 0 Q'+(x*.96)+' -140 '+x+' -275',null,rand()<.5?'#fcfff52a':'#58675813',rand(.35,1.4))
 }
 c.restore();path(c,pet,null,'#fbfcf481',1.55);texture(c,7);return c.canvas
}
let leaves,sky,specks,drift,blast,letters;
function init(c,w){
 seed=785;leaves=[0,1,2].map(petalImage)
 specks=Array.from({length:460},()=>[rand(-2390,2390),rand(35,1770),rand(.9,4),rand(6.28),rand(.5,1.9)])
 drift=Array.from({length:60},(_,i)=>[rand(305,2260)*(i%2?1:-1),rand(90,1690),rand(13,68),rand(7),rand(.23,.78)])
 drift.push([-377,576,53,3.1,.88],[434,758,38,.4,.68],[360,1184,51,2,.73],[-440,1195,61,3.6,.9],[239,1430,41,5,.8],[-243,1375,29,4,.8])
 blast=Array.from({length:394},(_,i)=>{
 let angle=rand(-2.2,2.2),vel=rand(570,1650)
 return [sin(angle)*vel,cos(angle)*vel,rand(.0,.14),rand(-7,7),rand(7),i<62?rand(31,109):rand(1,5),rand(370,680),rand(.6,1.8)]
 })
 sky=night(w);luxury()
}
function ripples(c,y,t,energy){
 c.save();c.translate(0,y);c.scale(1,.158);c.globalCompositeOperation='screen';
 for(let j=0;j<6;j++){
 let f=((t*.11+j/6)%1+1)%1,r=120+f*630+energy*70;
 c.globalAlpha=sin(f*PI)*.52
 c.strokeStyle=grad(c,-r,0,r,0,'#253a3d00','#85c6bb','#5b9b960e','#cba673','#467f8300','#689697','#2e4a4e00');
 c.lineWidth=3.4
 c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
 for(let i=0;i<13;i++){let a=i*18.7+j*79+t*.12
 c.strokeStyle=i%3?'#f7e7c751':'#8bfffc5c';c.lineWidth=i%2?2:4
 c.beginPath();c.arc(0,0,r+7*sin(i*34+j),a,a+.08+.057*sin(j-i));c.stroke()}
 }
 c.restore()
}
function windPetal(c,x,y,r,a,turn,op,k=0){
 if(op<.002)return;
 local(c,x,y,()=>{c.globalAlpha*=sat(op);c.drawImage(leaves[k],-127,-143)},r/282*(.15+.85*abs(sin(turn))),a,r/282)
}
function atmosphere(c,w,t,E){
 c.drawImage(sky,-w/2,0,w,1920)
 halo(c,0,895,615,702,'#76e5d8',.09+E*.41)
 for(let [x,y,r,p,f] of specks){
 if(abs(x)>w/2+50)continue;
 let Y=y-27*sin(t*f*.6+p)-7*t,X=x+19*sin(t*.4+p)
 let a=.12+.87*pow(.5+.5*sin(f*t+p*7),2)
 if(r>3.51){halo(c,X,Y,r*6,r*6,'#ffe1a3',a*.33);if(r>3.92)star(c,X,Y,r*4,a)}
 dot(c,X,Y,r*.72,'rgba(255,227,173,'+a+')')
 }
 for(let [x,y,r,p,a] of drift){
 if(abs(x)>w/2+130)continue
 let X=x+19*sin(.62*t+p),Y=y+32*sin(.7*t+p)+9*t
 windPetal(c,X,Y,r,p+.3*t+sin(p+t*.6)*.3,.9*t+p,a,1)
 }
 ripples(c,1382,t,E);halo(c,0,1384,386,72,'#000104',.93)
 halo(c,-46,1399,282,14,'#ecdaae',.18)
}
function title(c,t,opacity){
 c.save();c.globalAlpha=opacity;c.translate(0,18*(1-opacity))
 const g=grad(c,-12,269,18,409,'#f0ce94','#fffcea','#fff8dc','#d9b574')
 c.fillStyle=g;c.font='112px "SimSun","Songti SC","Noto Serif CJK SC",serif';c.textAlign='center';
 c.shadowColor='#ffe0ac47';c.shadowBlur=22
 Array.from('花开予你').forEach((s,i)=>c.fillText(s,(i-1.5)*144,395))
 c.shadowBlur=0;
 c.font='italic 44px "Palatino Linotype",Georgia,serif';c.fillStyle='#e7d1a7';c.fillText('A flower for you',0,483)
 for(let side of [-1,1]){
 local(c,side*208,470,()=>{path(c,'M10 0 H113',null,grad(c,0,0,113,0,'#efdaaa','#efdaaa00'),1.8);star(c,0,0,10)},side,0,1)
 }
 c.restore()
}


// A lacquered casket. Faces are textured separately and hinged about their bottom edge.
let boxFace,sideFace,edgeFace,bowLayer
function jewel(c,x,y,r){
 local(c,x,y,()=>{
  dot(c,0,2,25,'#011615')
  dot(c,0,0,24,grad(c,-14,-21,11,23,'#ffffcd','#9d581d','#eed289','#fffed9','#916026'))
  dot(c,0,0,20,'#0d302e')
  let palette=['#52eed7','#b3ffec','#26bdb5','#1c6f79','#07656c','#248282','#88ffdd','#1d8783','#226d7f','#eaffea','#258075','#00ad95']
  for(let i=0;i<12;i++){
   let a=(i+.5)*PI/6,b=a+PI/6
   poly(c,[[0,0],[cos(a)*19,sin(a)*19],[cos(b)*19,sin(b)*19]],palette[i])
  }
  poly(c,Array.from({length:8},(_,i)=>[cos(i*PI/4)*12,sin(i*PI/4)*12]),grad(c,-6,-9,4,9,'#004450','#063438','#038e85','#b3ffee'))
  dot(c,-7,-9,2.7,'white')
 },r/24)
}
function engraving(c,x,y,r){
 local(c,x,y,()=>{
  let g=grad(c,-80,-48,87,24,'#6a4721','#efce7b','#fff0b9','#98602b','#ffecaa','#a97138','#ffe7a1')
  c.shadowColor='#001217';c.shadowBlur=14;c.shadowOffsetY=9;dot(c,0,0,76,g);c.shadowBlur=0;c.shadowOffsetY=0
  dot(c,0,0,72,'#0b3435');dot(c,0,0,70,g);dot(c,0,0,68,'#06212a')
  for(let i=0;i<36;i++){c.rotate(TAU/36);dot(c,0,-64,1.6,'#ffda95')}
  for(let i=0;i<8;i++){
    c.rotate(PI/4)
    path(c,'M0 -15 Q-25 -38 0 -59 Q25 -38 0 -15',grad(c,-15,-42,15,-42,'#724220','#eab76c','#fff1aa','#aa712d','#5e3215'),'#ffe6ad',1.4)
    path(c,'M0 -20 Q-12 -39 0 -51 Q10 -34 0 -20','#0f5153')
    path(c,'M0 -24L-2 -39L0 -46L2 -39Z','#fbeabd')
  }
  jewel(c,0,0,22)
 },r)
}
function plaque(side,lid){
 const H=lid?84:354,c=surface(1000,H*2);c.scale(2,2)
 const ink=grad(c,0,5,491,H*.75,'#936128','#efc578','#fff4c5','#c58138','#86562d','#ffde8c','#fffce1','#ac7232')
 c.fillStyle=grad(c,0,0,500,35,...(side?['#094047','#031721','#031322','#09343b']:['#082b35','#164f52','#0c4447','#09343a','#011a28']));c.fillRect(0,0,500,H)
 c.fillStyle=grad(c,0,0,0,H,...(lid?['#aee9e44a','#00000010','#12221902','#030b129f']:['#000b1ad9','#020d12aa','#03131a10','#03091a05','#000717ab']));c.fillRect(0,0,500,H)
 for(let k=0;k<14;k++){
 c.save();c.translate(50+k*32,0);c.transform(1,0,-.75,1,0,0);c.fillStyle=k%2?'#52dbce05':'#0d1e2409';c.fillRect(0,0,32,H);c.restore()
 }
 halo(c,160,H*.65,242,200,'#39a798',side?.13:.24)
 c.fillStyle=ink
 for(let j of [0,H-7])c.fillRect(0,j,500,7)
 c.fillStyle='#ffecac';c.fillRect(0,1,500,1.6);c.fillRect(0,H-6,500,1.3)
 c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(2,2,496,H-4)
 if(lid){
 for(let j of [14,H-16])c.fillRect(0,j,500,1.6)
 for(let i=0;i<16;i++){
   let x=i*32+10;poly(c,[[x,29],[x+4,42],[x,55],[x-4,42]],ink)
   dot(c,x+16,42,2,ink)
 }
 }else{
 for(let p of [14,20]){
 c.strokeStyle=ink;c.lineWidth=p===14?2:1;c.strokeRect(p,p,500-2*p,H-2*p)
 }
 for(let i=0;i<2;i++){
 local(c,500*i,0,()=>{
  sprig(c,44,325,1.26,.04,ink);sprig(c,82,330,.99,.48,ink)
  path(c,'M26 116 Q31 58 82 58 Q46 55 43 36 Q66 55 95 39 M29 326L29 244Q35 320 127 326Z',null,ink,2.4)
  path(c,'M20 304 Q40 293 62 312 Q55 309 43 308 Q41 323 36 334 L20 334 Z',ink)
  dot(c,38,310,6,'#fff0ba');jewel(c,39,308,5)
  for(let j=0;j<27;j++){let x=rand(43,179),y=rand(95,312);dot(c,x,y,rand(.35,1.65),ink)}
 },i?-1:1,0,1)
 }
 local(c,250,177,()=>{
 for(let j=0;j<2;j++){c.rotate(PI);path(c,'M-86 0 Q-81 -55 -37 -78 Q-6 -88 0 -123 Q6 -88 37 -78 Q81 -55 86 0',null,ink,1.7);poly(c,[[0,-89],[-4,-94],[0,-107],[4,-94]],ink)}
 })
 engraving(c,250,177,1.01)
 c.font='italic 22px "Palatino Linotype"';c.textAlign='center';c.fillStyle='#ffdfa5';c.fillText('For you',250,320)
 }
 texture(c,13);return c.canvas
}
function luxury(){
 seed=315;boxFace=plaque(false,false);sideFace=plaque(true,false);edgeFace=plaque(false,true);bowLayer=bow()
 const c=bowLayer.getContext('2d');c.save();c.resetTransform();c.scale(2,2);c.translate(375,430);engraving(c,-3,-104,.435);c.restore()
}
function face(c,tex,a,b,d,e,glint,shade=0){
 c.save();c.transform((b[0]-a[0])/500,(b[1]-a[1])/500,(e[0]-a[0])/350,(e[1]-a[1])/350,...a)
 c.drawImage(tex,-.7,-.7,501.4,351.4)
 if(glint>-128&&glint<630){
 c.globalCompositeOperation='screen';c.fillStyle=grad(c,glint-128,0,glint+68,79,'#fff2be00','#ffe38b11','#fff4c333','#ffefa50b','#ffeabb00');c.fillRect(0,0,500,350)
 }
 if(shade){c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,15,27,'+shade+')';c.fillRect(0,0,500,350)}
 c.restore()
}
function casket(c,t){
 const u=t-1.50,press=step(.93,1.37,t)-step(1.37,1.59,t),kick=step(1.37,1.63,t)-step(1.63,1.9,t)
 let a=.47-.22*step(0,1.44,t)+.38*step(1.4,2.37,t),el=.225+.096*step(.18,1.4,t)-.16*kick
 let front=cos(a),s=sin(a),tilt=sin(el),cp=cos(el),bounce=step(0,.57,u),Z=882-22*sin(t*2.45)+press*48-37*kick
 let scale=1.015+.067*step(.12,1.24,t)+.105*kick
 let shine=1040*(t-.12)-145
 function P(x,y,z){return [x*front-z*s,(x*s+z*front)*tilt+y*cp]}
 let A=227
 const hinge=PI*.53*(1-pow(1-step(.018,.695,u),1.44))
 const spread=327*sin(hinge),H=327-327*cos(hinge)
 let lit=step(.98,1.51,t)*step(2.42,1.69,t)
 c.save();c.globalAlpha=step(.66,.245,u)
 local(c,0,Z+bounce*354+max(0,u-.5)*760,()=>{
 let p1=P(-A,327,A),p2=P(A,327,A),p3=P(A,327,-A),p4=P(-A,327,-A)
 poly(c,[p1,p2,p3,p4],'#715834','#ffe19e',4)
 for(let i of [-1,1]){
  let p=P(-A,H,-A-spread),q=P(A,H,-A-spread),b=P(-A-spread,H,-A),e=P(-A-spread,H,A)
  if(i<0){poly(c,[p,q,p3,p4],grad(c,0,-20,0,335,'#126762','#ffdc89','#433220'),'#ffd599',3)}
  else poly(c,[b,e,p1,p4],grad(c,-355,60,-119,320,'#153d3d','#fff0b0','#ac6425'),'#ffde98',3)
 }
 halo(c,0,71,382,342,'#ffdb92',lit*.95)
 let lf=P(-A,H,A+spread),rt=P(A,H,A+spread),rf=P(A+spread,H,A),rb=P(A+spread,H,-A)
 face(c,sideFace,rf,rb,p3,p2,shine-500,.12);face(c,boxFace,lf,rt,p2,p1,shine)
 if(hinge>.93){c.save();c.globalAlpha*=step(.93,1.32,hinge);poly(c,[lf,rt,p2,p1],'#d2ae70','#ffebaf',3);poly(c,[rf,rb,p3,p2],'#b28954','#ffebaf',3);c.restore()}
 if(u<0){let g=P(-A*.04,154,A);star(c,...g,32*exp(-pow((t-.585)/.15,2)),.8)}
 },scale,.014*sin(t*4)+.042*press*sin(25*t),scale*(1-.102*press))
 c.restore()
 if(u<.84){
 const fly=max(u,0),lift=step(1.06,1.49,t)*23+fly*2050-510*fly*fly
 c.save();c.globalAlpha=step(.779,.41,u)
 local(c,515*fly*fly,Z-lift,()=>{
 let w=242,y=-83,k=7
 let F=P(-w,y,w),G=P(w,y,w),J=P(w,y,-w),K=P(-w,y,-w),B=P(-w,k,w),D=P(w,k,w),E=P(w,k,-w)
 poly(c,[F,G,J,K],grad(c,-166,-180,21,30,'#7da39c','#236163','#064351','#0c4851'),'#ffe0a7',3)
 face(c,edgeFace,F,G,D,B,shine+27);face(c,edgeFace,G,J,E,D,shine-473,.29)
 poly(c,[P(-48,y,w),P(48,y,w),P(48,y,-w),P(-48,y,-w)],gold(c))
 halo(c,-6,-86,255,83,'#00131f',.99)
 local(c,0,0,()=>{c.drawImage(bowLayer,-375,-430,750,700)},1.03,(a-.42)*.12+.05*sin(3*t),1+.08*press)
 star(c,-15,-118,16+12*sin(t*6),.81)
 },scale,.014*sin(t*4)+.042*press*sin(25*t)+1.74*fly,scale*(1-.08*press))
 c.restore()
 }
}


let dust=[],mist=[],cores=[],orb=[],sparks=[],coat,lightField,glare,layer,pix;
const ease=x=>1-pow(1-sat(x),3)
function prepare(still){
 seed=92665
 const targets=[], tmp=surface(960,720);tmp.drawImage(still,0,0)
 const data=tmp.getImageData(0,0,960,720).data
 // Fold concentric rings of particles around axes in the plane of each petal.
 for(let k=0;k<4;k++){
 const n=[8,7,6,5][k],count=[2430,1730,1230,830][k]
 for(let j=0;j<n;j++){
  const a=TAU*(j+.52*(k%2))/n+k*.08+.11+rand(-.051,.051),r=[392,302,211,133][k]*rand(.9,1.1)
  const curl=rand(.85,1.12),bend=rand(-.12,.12)
  for(let i=0;i<count;i++){
   let isEdge=rand()<.29, v=rand(-1,1),l=rand(),gl=rand(),ph=rand(TAU)
   if(isEdge){v=Math.sign(v)*(1+rand(-.018,.018));l=.5+.5*cos(rand(PI))}
   else if(i%4===0){v=Math.round(v*3)/3+rand(-.02,.02)}
   let half=(.268+k*.035)*pow(sin(l*PI),.54)*(.48+.72*l)
   const along=l*.87+.135
   const lateral=half*v
   const z=.029+.113*v*v*sin(l*PI)+.109*k*l+.05*sin(l*PI)+bend*v*l*.6+.16*pow(l,4)*curl
   dust.push({a:a+bend*l*.5,r:along*r,v:lateral*r,z:z*r+rand(-1.4,1.4),ph,k,j,l,
     delay:rand(0,.208)+k*.017,edge:isEdge,
     gl:(isEdge?1.21:.47)*(.37+pow(gl,3)*1.79)*(.48+.52*l),size:rand()<.036?rand(1.6,2.9):rand(.78,1.58),
     heat:rand()<.027?1:0,sx:rand(-260,260),sv:rand(45,695)})
  }
 }
 }
 for(let i=0;i<1700;i++){
 let r=pow(rand(),.64)*78,ph=rand(TAU)
 dust.push({a:ph,r:r,v:0,z:rand(24,82)+r*.34,k:4,j:0,ph:rand(TAU),l:rand(),delay:rand(.1,.45),edge:false,gl:rand(.26,1.48),size:rand(.8,2),heat:1,sx:rand(-120,120),sv:rand(230,530)})
 }
 // Match to real points on the supplied jasmine. Sort into angular sectors so paths don't cross the centre.
 for(let i=0;i<dust.length;i++){
  let x,y,b
  let attempts=0;do{if(++attempts>20000)throw Error('Please use a brighter flower near the image center');x=rand(354,631);y=rand(194,593);b=data[(Math.floor(y)*960+Math.floor(x))*4+1]}while(b<15||rand(255)>b*.93)
  targets.push({x:(x-480)*1552/960,y:(y-360)*1552/960+960,ang:Math.atan2(y-390,x-512),br:b})
 }
 dust.forEach(p=>p.ang=Math.atan2(sin(p.a+.58)*p.r+cos(p.a+.58)*p.v,cos(p.a+.58)*p.r-sin(p.a+.58)*p.v))
 targets.sort((a,b)=>a.ang-b.ang);dust.sort((a,b)=>a.ang-b.ang)
 dust.forEach((p,i)=>p.to=targets[i])
 for(let i=0;i<3400;i++)mist.push([rand(6.28),rand(95,942),rand(180,1250),rand(-1.25,1.44),rand(0,.4),rand(.55,2.5),rand(-1,1)])
 for(let i=0;i<1870;i++)orb.push([rand(TAU),rand(-1,1),rand(.34,2.24),rand(0,8),rand(0,1)])
 for(let i=0;i<110;i++)sparks.push([rand(TAU),rand(300,816),rand(.4,1.9),rand(.4,1),rand(.47,1.62),rand(0,4)])
 layer=surface(1080,1560);coat=layer.createImageData(1080,1560);lightField=new Float32Array(1080*1560*2)
 pix=coat.data;glare=surface(216,312)
 console.log('particles',dust.length)
}
function point(x,y,r,value,hot){
 x+=540;y-=130
 if(x<7||x>1072||y<7||y>1552||value<=.001)return
 let q=lightField,w=1/(r*r*1.16),X=(x-r*1.1)|0,Y=(y-r*1.1)|0
 for(let j=Y;j<=y+r*1.1;j++){
  let dy=(j-y)*(j-y)*w
  for(let i=X;i<=x+r*1.1;i++){
   let d=1-dy-(i-x)*(i-x)*w
   if(d>0)q[(j*1080+i)*2+hot]+=value*d
  }
 }
}
function shine(c,boost){
 let q=lightField
 for(let i=0,k=0;i<q.length;i+=2,k+=4){
  const a=q[i],b=q[i+1]
  if(a+b<.002){pix[k+3]=0;continue}
  pix[k]=a*254+b*390;pix[k+1]=a*337+b*207;pix[k+2]=a*365+b*78;pix[k+3]=255
 }
 layer.putImageData(coat,0,0)
 c.save();c.globalCompositeOperation='lighter'
 c.drawImage(layer.canvas,-540,130)
 glare.clearRect(0,0,216,312);glare.drawImage(layer.canvas,0,0,216,312)
 c.globalAlpha=boost;c.drawImage(glare.canvas,-540,130,1080,1560)
 c.globalAlpha=boost*.5;c.filter='blur(12px)';c.drawImage(glare.canvas,-540,130,1080,1560)
 c.restore()
}
function nebula(c,T){
 const u=T-1.5,flow=step(-.2,.27,u),end=step(6.68,4.18,T)
 if(u<-.2||!end)return;
 lightField.fill(0)
 // A double helix of light, followed by suspended embers
 for(let [a,v,h,d,size,scale,s] of mist){
 let age=max(0,u-size),f=ease(age/1.88),dist=f*v,angle=a+d*(1-exp(-age*2))
 let X=cos(angle)*dist,Y=890-sin(angle)*dist*.92-h*f*.5+age*age*148
 let m=step(0,.18,age)*step(2.45,.55,age)
 point(X,Y,scale*(.86+.33*f),m*(.22+sin(age*5+a)**4),+(s<.51))
 }
 for(let [a,j,r,p,v] of orb){
  let u1=max(0,u-.09),amt=step(0,.54,u1)*step(3.62,.99,u1),z=a+u1*2.22
  let b=(.6+v*.4)*sin(z*2+p)*j
  let R=(174+324*ease(u1/1.31))*(1+.15*b)+j*23
  let x=cos(z)*R,y=950+sin(z)*R*.285+156*cos(z)-475*(v-.5)*(.036+abs(j)*.34)+48*sin(p+u1)
  point(x,y,r,amt*(.32+.6*sin(4*u+p)**6),+(p<4.9))
 }
 let rise=ease((u-.045)/1.2), open=step(.12,1.49,u),morph=step(4.15,5.32,T)
 let scale=(.18+.82*rise)*(1+.065*sin(3.6*u-2))
 let yaw=-1.88+2.25*ease(u/2.41)+.275*(u-1.78)
 let angle=.94- .51*open+.083*sin(3.82*u),s=sin(angle),b=cos(angle)
 let cx=12*sin(2*u),cy=936+80*(1-rise)-223*sin(rise*PI)+46*sin(u*2.63+.5)
 const energy=step(-.05,.46,u)*step(5.78,4.5,T)
 halo(c,cx,cy,485,396,'#45bfbf',.12*energy)
 for(let p of dust){
  let age=u-p.delay
  if(age<0)continue
  const k=p.k,l=p.l,z=age*.9
  const gate=step(0,.61,age), unfold=step(.04,1.29,age-.049*k)
  const f=(1-unfold)*(1.06-.25*l)+.096*sin(age*3+p.j*.72)*l+.052*k
  let a=p.a+yaw+(.4-.4*unfold)*l,rad=p.r*cos(f)-p.z*sin(f)*.36,H=p.z*cos(f)+p.r*sin(f)
  let wide=(.2+.8*unfold)*p.v
  let X=rad*cos(a)-wide*sin(a),Y=rad*sin(a)+wide*cos(a)
  let dep=Y*s+H*b,M=scale*1480/(1480-dep)
  let x=cx+X*M,y=cy+M*(Y*b-H*s)
  const scatter=1-step(0,.89,age)
  x+=scatter*(p.sx*sin(age*4+p.ph)+p.sv*sin(age*5+p.ph)*.31)
  y+=scatter*(90-p.sv*sin(age*3))*.88
  let m=step(3.92+.18*l,5.18+.24*(.5+.5*cos(p.ph)),T)
  let curl=sin(m*PI)
  x=mix(x,p.to.x,m)+curl*(52*sin(m*3+p.a)+20*sin(p.a))
  y=mix(y,p.to.y,m)+curl*(31*cos(m*4+p.a)-55*sin(m*PI))
  let atten=mix(1,.078,morph),twinkle=.75+.54*pow(.5+.5*sin(T*6+p.ph*7),5)
  let lit=p.gl*gate*twinkle*atten*end*(.21+.79*unfold)
  if(k===4)lit*=.49;else lit*=.18+.82*step(.07,.63,p.l)
  point(x,y,p.size*mix(1.09,.61,m)*(.74+.26*unfold),lit,p.heat)
 }
 shine(c,.84)
 const drift=step(2.26,3.15,T)*step(5.3,3.96,T)
 if(drift>0){
 for(let i=0;i<17;i++){
  let a=TAU*i/17+T*.29,rr=384+94*cos(i*7.3+T*1.32),phase=.5+.5*sin(T*5+i*2.18)
  star(c,cos(a)*rr,cy+sin(a)*rr*.91,5+phase**3*19,drift*phase*.94)
 }
 }
}
function drifting(c,t,above){
 for(let [vx,vy,d,spin,p,r,g,drag] of blast){
 if((p>4.5)!==above)continue
 const u=t-d;if(u<=0)continue
 let D=(1-exp(-drag*u))/drag,x=vx*D+45*sin(p+3*u)*u,y=862-vy*D+g*u*u*.46
 let a=step(2.44,.74,u)*step(0,.085,u)
 if(abs(x)>682||y< -100||y>2050||!a)continue
 if(r>10){
 let k=1+u*.21,blur=above&&r>85
 c.save()
 if(blur)c.filter='blur(4px)'
 windPetal(c,x,y,r*k,p+.56*spin*u,p+.75*spin*u,a*(blur?.77:.95),+(p>4.8))
 c.restore()
 }else{
 c.save();c.globalAlpha=a
 path(c,'M'+x+' '+y+' l'+(-vx*.031*exp(-drag*u))+' '+((vy*exp(-drag*u)-g*u*.92)*.031),null,'#ffdc906e',r*.82)
 if(r>4.25)star(c,x,y,r*3,a);else dot(c,x,y,r*.71,'#ffedbc')
 c.restore()
 }
 }
}
function comet(c,t,front){
 if(t>2.24)return
 c.save();c.globalCompositeOperation='lighter'
 for(let k=0;k<2;k++){
 let h=-1.83+t*3.1+k*PI
 for(let i=0;i<185;i++){
 let f=i/185,a=h-3.33*f,z=sin(a)
 if((z>0)!==front)continue
 let rr=402-112*step(.97,1.44,t)+450*step(1.5,2.33,t)
 let x=rr*cos(a),y=1020+rr*(.23*z-.28*cos(a))-242*step(.52,1.53,t)+f*88
 let op=(1-f)**1.88*(.59+.27*z)*step(2.1,1.3,t)
 c.globalAlpha=op
 if(i===0)star(c,x,y,29)
 dot(c,x,y,2.7-1.9*f,'#ffe4a2')
 if(i%2===0)halo(c,x,y,10,10,'#e7af58',.25)
 for(let j=1;j<=3;j++){
 let e=f*34+5
 dot(c,x+cos(i*13.67*j)*e,y+sin(i*27.12*j)*e,1.7+.86*sin(i*j),'#ffdf90')
 }
 }
 }
 c.restore()
}
function filmFrame(c,w,t,src){
 const u=t-1.5,E=step(-.14,.097,u)*step(.61,.124,u)
 c.save();c.translate(540,0);c.fillStyle='#000';c.fillRect(-540,0,1080,1920)
 let op=(1-.695*step(1.95,2.99,t))*step(6.3,3.2,t)
 if(op>0){
 c.save();c.globalAlpha=op;atmosphere(c,w,t,E);c.restore()
 }
 if(t<1.28)title(c,t,step(1.28,.65,t))
 if(t<2.48){
 comet(c,t,false);casket(c,t);comet(c,t,true)
 let gl=step(1.01,1.48,t)*step(2.23,1.59,t)
 halo(c,0,881,379,106,'#ffe4a6',gl)
 halo(c,0,876,514,17,'#ffcf73',gl)
 }
 if(t>1.49&&t<5.7)drifting(c,u,false)
 if(t>3.44){
  let a=step(3.44,5.48,t)
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=a
  halo(c,-301,146,773,540,'#166567',.31);halo(c,296,1810,842,516,'#155963',.26)
  for(let [x,y,r,p,f] of specks){
   if(abs(x)>549)continue
   let Y=y+25*sin(t*f*.47+p)-3*t
   if(Y>392&&Y<1518&&abs(x)<482)continue
   let m=(.21+.48*pow(.5+.5*sin(f*t+p*7),2))
   if(r>3.71)star(c,x,Y,r*3.1,m)
   dot(c,x,Y,r*.47,'rgba(255,227,173,'+m+')')
  }
  for(let i=0;i<8;i++){
   let x=sin(i*9.78)*485+39*sin(t*.7+i),y=(i%2?1518:72)+i*39+26*sin(i+t*.51)
   windPetal(c,x,y,16+22*(i%3),i+t*.4,i+t*.6,.37,1)
  }
  c.restore()
 }
 nebula(c,t)
 if(t>1.49&&t<5.7)drifting(c,u,true)
 if(E>0){halo(c,0,859,640,733,'#ffe4ad',E*.69);halo(c,0,862,813,52,'#fffeda',E*.87)}
 c.restore()
}




