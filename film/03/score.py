import numpy as n, wave, subprocess, sys
from pathlib import Path
sr=48000; full=14.4
rng=n.random.default_rng(12945)
t=n.arange(round(sr*full))/sr
song=n.zeros((len(t),2))
def add(at,z,pan=0):
 a=round(sr*at)
 if a>=len(t):return
 z=z[:len(t)-a];song[a:a+len(z)]+=z[:,None]*n.sqrt([1-pan,1+pan])
def note(at,key,v=.15,pan=0,bell=False):
 f=440*2**((key-69)/12);x=t[:sr*5]
 z=n.zeros(len(x))
 for i,(m,w,b) in enumerate([(1,1,1.4),(2.002,.25,1.1),(3.007,.075,.6),(4.02,.033,.52),(5.04,.014,.19)] if not bell else [(1,1,.94),(2.78,.14,.31),(4.19,.05,.15)]):
  z+=w*n.cos(2*n.pi*f*m*x+.4*i)*n.exp(-(1.25+f/1880)*x/b)
 z*=v*(1-n.exp(-x*(260 if bell else 90)))*n.clip(5-x,0,1)
 add(at,z,pan)
 for i in range(1,9):add(at+.069*i+rng.uniform(0,.031),z*.26*.776**i,rng.uniform(-.9,.9))
def chord(at,ns,level):
 for i,k in enumerate(ns):
  f=440*2**((k-69)/12)
  x=t[:sr*7];v=level*n.sin(n.pi*n.minimum(1,x/6.7))**1.8
  for delta in [-.0024,.0024]:
   add(at+i*.039,(n.sin(2*n.pi*f*(1+delta)*x)+.13*n.sin(4*n.pi*f*x))*v,delta*310)

K=0

# Piano, plucked strings, a suspended waltz and a glass harmonica
bars=[
 [[48,55,62,64],[45,52,60,67],[41,48,57,64],[43,50,59,62],[48,55,60,64],[41,48,57,60],[48,55,60,64]],
 [[38,45,54,62],[43,50,59,62],[45,52,57,64],[47,54,62,66],[43,50,59,66],[45,52,61,64],[38,45,54,62]],
 [[43,50,55,58],[39,46,55,62],[46,53,58,62],[41,48,57,63],[43,50,58,62],[39,46,55,62],[38,45,54,62],[43,50,58,62]],
 [[41,48,57,64],[40,47,55,60],[38,45,53,60],[43,50,59,64],[45,52,60,64],[41,48,57,64],[36,43,55,64]]][K]
phrase=[[76,79,74,72,71,72,76,72,69,67,64,65,67,72,71,69,67,64,62,64,60],
 [69,74,76,78,81,78,76,74,71,69,66,69,74,71,76,78,74,69,71,66,62],
 [70,74,79,81,82,81,79,77,74,72,75,70,69,62,67,70,74,72,70,69,66,69,67,62],
 [72,76,79,83,84,79,76,74,72,76,71,67,69,72,76,74,71,69,67,64,60]][K]
dt=(full-1.24)/(len(phrase)-1)
for i,ch in enumerate(bars):
 a=i*3*dt
 chord(a,ch,.012)
 for j,k in enumerate(ch):
  offset=[j*.107,j*.052,0 if j==0 else dt*(1+(j-1)*.05),j*.202][K]
  note(a+offset,k,(.074 if a<5.3 else .048)*.87**j,(j-1.5)*.32)
 if K==2:
  for j in (1,2,3):note(a+dt*2+j*.015,ch[j],.024,.28)
for i,k in enumerate(phrase):
 a=i*dt
 note(a,k,(.087 if a<5.43 else .045)*(.83 if i%3 else 1),rng.uniform(-.53,.53),K==3 and i%3==1)
 if K==1:
  x=t[:sr*3];f=440*2**((k-69)/12)
  add(a,(.041 if a<5 else .019)*n.sin(2*n.pi*f*x+.19*n.sin(27*x)+.78*(1-n.exp(-x*20)))*n.exp(-x*2.25)*n.minimum(1,180*x),-.32)
 if i<7 and K!=2:note(a+.14,k+12,.012,.51,True)
x=t[:sr*2]
def rustle(a,w,g,p,b):
 z=rng.normal(0,1,len(x));z=n.convolve(z,n.hanning(b)*2/b,'same')
 add(a-w*2,g*z*n.exp(-((x-2*w)/w)**2),p)
def hit(a,k,w):
 add(a,w*n.cos(2*n.pi*k*x)*n.exp(-x*44),.06)
if K==0:
 hit(.55,950,.06);hit(.63,567,.065)
 for i in range(5):rustle(1+i*.115,.083,.061,-.8+i*.38,12)
 for i,k in enumerate((84,86,88,91,96)):note(1.6+.174*i,k,.023,-.8+i*.4,True)
elif K==1:
 for i in range(3):
  rustle(1.04+i*.256,.18,.126,.73-i*.65,90)
  hit(.72+i*.254,262*2**(i*5/12),.069)
 for i,k in enumerate([81,86,90,93,98]):note(1.34+i*.27,k,.027,.37,True)
elif K==2:
 for i in [-1,1]:
  rustle(1.12,.4,.126,i*.75,35);rustle(2.04,.36,.098,-i*.8,76)
 note(.28,82,.033,0,True);note(.63,79,.035,0,True)
else:
 for i in range(3):
  add(1.12+.197*i,.131*.64**i*n.sin(2*n.pi*(590*x+1400*x*x))*n.exp(-19*x)*n.minimum(1,x*440),(-1)**i*.38)
 for i,k in enumerate([79,83,84,88,91,96]):note(1.19+i*.13,k,.024,.53,True)
rustle(1.51,.38,.11,0,61)
add(1.33,.096*n.sin(2*n.pi*(44*x+4*(1-n.exp(-x*32))))*n.exp(-x*4)*n.minimum(1,x*90))
def save(name,a):
 with wave.open(name,'wb') as w:
  w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((n.tanh(a)*32760).astype('<i2').tobytes())
def smooth(x):return (1-n.cos(n.pi*n.clip(x,0,1)))*.5

# The instrumental runs by itself. An optional first argument supplies a
# user-owned recording to be mixed after the 5.5-second opening.
out=Path(__file__).resolve().parents[2]/'work'/'music'/Path(__file__).parent.name
out.mkdir(parents=True,exist_ok=True)
save(str(out/'opening.wav'),song[:264000]*smooth((5.5-t[:264000])/.48)[:,None])
song*=(1-.46*smooth((t-4.96)/.6)+.13*smooth((t-full+1.4)/.67))[:,None]

if len(sys.argv)>1:
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-vn','-ar',str(sr),'-ac','2','-f','f32le','-'])
    v=n.frombuffer(raw,dtype='<f4').reshape(-1,2)[:len(song)-264000]
    v=v*smooth((len(v)/sr-t[:len(v)])/.064)[:,None]
    song[264000:264000+len(v)]+=.82*v
save(str(out/('mix.wav' if len(sys.argv)>1 else 'instrumental.wav')),song*smooth((full-t)/1.26)[:,None])
