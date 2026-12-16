import numpy as n, wave, subprocess, sys
from pathlib import Path
sr=48000; full=16.6
rng=n.random.default_rng(975)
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
for at,notes in [(0,[38,50,57,61,66]),(2.7,[35,47,54,62,69]),(6,[31,43,50,59,64]),(9.1,[33,45,52,59,62]),(12,[38,45,54,61,66])]:
 chord(at,notes,.013)
for at,k,v in [(0,50,.11),(.08,69,.13),(.62,73,.094),(1.46,38,.088),(1.53,62,.09),(1.64,66,.085),(1.79,69,.1),(1.96,76,.10),(2.69,73,.086),(3.24,71,.075),(3.79,66,.066),(4.35,47,.095),(4.93,62,.058),(5.49,66,.063),(6.04,69,.063),(6.82,43,.08),(6.86,71,.08),(7.94,66,.074),(8.48,62,.064),(9.02,45,.092),(9.6,64,.073),(10.11,69,.066),(10.64,71,.055),(11.24,73,.069),(11.98,50,.085),(12.02,69,.074),(12.65,66,.067),(13.35,64,.054),(14.03,62,.069),(14.11,69,.035)]:
 note(at+1.3*(at>4),k,v,rng.uniform(-.45,.45))
note(4.17,73,.088,-.26)
note(4.61,69,.080,.29)
note(5.07,64,.069,-.18)
for j,k in enumerate([85,88,90,93,97,100,102,105]):note(2.35+j*.096,k,.016+(.003 if j==3 else 0),.48-.132*j,True)
note(3.23,78,.052,-.23,True)
note(3.85,81,.029,.38,True)
note(4.81,78,.024,-.08,True)
for i,k in enumerate([81,85,88,90,93,97]):note(1.5+i*.065,k,.036,-.72+i*.26,True)
# silk swish, opening sparkle, low impact
x=t[:sr*2]
for i in [-1,1]:
 z=rng.standard_normal(len(x)); z=n.convolve(z,n.hanning(29)/14,'same')
 add(.93,.115*z*n.exp(-((x-.565)/.19)**2),i*.67)
 add(1.48,.062*z*n.exp(-((x-.28)/.43)**2),i*.81)
add(1.48,.17*n.sin(2*n.pi*(48*x+6*(1-n.exp(-x*22))))*n.exp(-x*8)*n.minimum(1,x*125))
def save(name,a):
 with wave.open(name,'wb') as w:
  w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((n.tanh(a)*32760).astype('<i2').tobytes())
def smooth(x):return (1-n.cos(n.pi*n.clip(x,0,1)))*.5

# The instrumental runs by itself. An optional first argument supplies a
# user-owned recording to be mixed after the 5.5-second opening.
out=Path(__file__).resolve().parents[2]/'work'/'music'/Path(__file__).parent.name
out.mkdir(parents=True,exist_ok=True)
save(str(out/'opening.wav'),song[:264000]*smooth((5.5-t[:264000])/.48)[:,None])
song*=(1-.46*smooth((t-4.96)/.6)+.13*smooth((t-15.45)/.67))[:,None]

if len(sys.argv)>1:
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-vn','-ar',str(sr),'-ac','2','-f','f32le','-'])
    v=n.frombuffer(raw,dtype='<f4').reshape(-1,2)[:len(song)-264000]
    v=v*smooth((len(v)/sr-t[:len(v)])/.064)[:,None]
    song[264000:264000+len(v)]+=.92*v
save(str(out/('mix.wav' if len(sys.argv)>1 else 'instrumental.wav')),song*smooth((full-t)/1.26)[:,None])
