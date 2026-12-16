import numpy as n, wave, subprocess, sys
from pathlib import Path
sr=48000; full=14.5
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

lily=False


# Each set has its own motif, voicing, opening movement and trailing cadence.
if lily:
 changes=[(0,[38,45,54,62]),(2.41,[43,50,59,62]),(4.83,[38,45,57,66]),(7.24,[35,42,54,62]),(9.66,[43,50,59,66]),(12.1,[40,47,55,62]),(14.5,[45,52,59,64]),(16.9,[38,45,54,62])]
 melody=[(0,62),(.18,69),(.45,74),(.85,76),(1.22,78),(1.56,81),(1.95,78),(2.42,71),(2.75,74),(3.08,78),(3.72,76),(4.14,74),(4.86,69),(5.25,66),(5.52,62),(6.73,69),(7.25,71),(8.11,74),(9.07,69),(9.67,67),(10.41,71),(11.28,74),(12.11,76),(13.24,71),(14.52,69),(15.41,64),(16.3,66),(16.91,62),(17.1,69),(17.23,74)]
 bells=[(.45,86),(1.35,90),(1.57,93),(1.88,98),(2.41,86),(2.78,90),(3.1,93),(4.88,81)]
else:
 changes=[(0,[41,48,57,64]),(2.02,[43,50,59,64]),(4.05,[40,47,55,62]),(6.08,[45,52,60,67]),(8.11,[41,48,57,64]),(10.15,[43,50,59,64]),(12.2,[36,43,55,64])]
 melody=[(0,72),(.34,76),(.84,79),(1.34,83),(1.71,84),(2.05,81),(2.73,79),(3.39,74),(4.06,76),(4.39,72),(5.09,67),(5.62,64),(6.07,69),(6.73,71),(7.41,72),(8.13,69),(8.78,67),(9.44,64),(10.15,62),(10.88,67),(11.7,71),(12.22,72),(12.89,67),(13.21,64)]
 bells=[(.07,84),(.31,88),(.79,91),(.9,88),(1.36,93),(1.51,96),(1.86,91),(2.14,88),(2.58,86),(2.82,83),(3.07,79),(3.72,88),(4.04,84),(5.02,79),(12.28,84)]
for a,ns in changes:
 chord(a,ns,.012)
 for i,k in enumerate(ns):
  note(a+i*(.089 if lily else .168),k,(.074 if a<5.4 else .049)*.88**i,(i-1.5)*.26)
for a,k in melody:note(a,k,.089 if a<5.45 else .041,rng.uniform(-.45,.45))
for i,(a,k) in enumerate(bells):note(a,k,.023 if lily else .042,rng.uniform(-.71,.71),True)
x=t[:2*sr]
for j in [-1,1]:
 z=rng.standard_normal(len(x));z=n.convolve(z,n.hanning(48)/24,'same')
 add(.65+j*.06,.128*z*n.exp(-((x-.59)/.28)**2),j*.72)
 if lily:
  for i in range(3):
   add(.78+i*.39,.081*z*n.exp(-((x-.37)/.107)**2),j*.66)
  add(.69,.063*n.sin(2*n.pi*(664+j*73)*x)*n.exp(-x*31),j*.64)
 else:
  add(.09,.065*z*n.sin(x*1.57)**2,j*.75)
  for i in range(3):
   freq=1318.5*2**((j*2+3*i)/12)
   add(.53+i*.46+j*.083,.017*(n.sin(2*n.pi*freq*x)+.28*n.cos(2*n.pi*freq*2.67*x))*n.exp(-x*3.9)*(1-n.exp(-x*305)),j*.54)
add(1.21,.094*n.sin(2*n.pi*(52*x+6*(1-n.exp(-x*29))))*n.exp(-x*5)*n.minimum(1,x*99))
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
    song[264000:264000+len(v)]+=.79*v
save(str(out/('mix.wav' if len(sys.argv)>1 else 'instrumental.wav')),song*smooth((full-t)/1.26)[:,None])
