import numpy as n, wave, subprocess, sys
from pathlib import Path
sr=48000; full=13.0
rng=n.random.default_rng(4117)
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
# A three-beat music box phrase in F. The two chimes follow the seals.
for at,notes in [(0,[41,48,57,60,64]),(2.24,[38,45,53,60,65]),(4.59,[34,41,50,57,60]),(6.84,[36,43,52,57,62]),(9,[41,48,57,60,64])]:
 chord(at,notes,.012)
for at,k,v in [(0,53,.102),(.044,60,.064),(.117,69,.128),(.5,72,.081),(.897,76,.072),(1.44,45,.13),(1.51,53,.078),(1.78,60,.070),(2.11,65,.055),(2.46,69,.063),(2.78,72,.075),(3.08,77,.102),(3.78,76,.074),(4.36,72,.101),(4.84,69,.054),(5.34,46,.087),(5.62,53,.066),(6,60,.051),(6.38,65,.042),(6.8,69,.043),(7.21,72,.054),(7.8,48,.068),(8.17,55,.06),(8.55,64,.038),(8.96,67,.049),(9.33,72,.053),(9.74,76,.042),(10.12,41,.076),(10.5,53,.068),(10.88,60,.061),(11.24,69,.055),(11.65,65,.066),(11.72,72,.049)]:
 note(at,k,v,rng.uniform(-.46,.46))
note(.66,81,.041,-.51,True)
note(.98,84,.045,.51,True)
for i,k in enumerate([77,81,84,88,89,93,96,100,101]):
 note(1.43+i*.091,k,.028-i*.0016,n.sin(i*.7)*.74,True)
for a,k in [(3.04,89),(3.52,93),(4.13,88),(4.79,84),(5.06,81),(11.71,84)]:note(a,k,.026,rng.uniform(-.48,.48),True)
# A bowed harmonic behind the petals
for at,key,dur,level in [(1.05,65,2.71,.026),(2.39,69,2.15,.021),(3.34,72,2.59,.022),(4.67,69,2,.011),(9.62,65,3,.014)]:
 x=t[:round(sr*dur)];f=440*2**((key-69)/12)
 env=n.sin(n.pi*x/dur)**2
 for j in [-1,1]:
  y=2*n.pi*f*x*(1+j*.0018)+.42*n.sin(x*30)
  add(at,(n.sin(y)+.18*n.sin(y*2)+.09*n.sin(3*y))*env*level,j*.55)
x=t[:sr*2]
for i in [-1,1]:
 z=rng.standard_normal(len(x));z=n.convolve(z,n.hanning(42)/21,'same')
 add(.74+i*.05,.118*z*n.exp(-((x-.72)/.23)**2),i*.79)
 add(1.46,.058*z*n.exp(-((x-.43)/.53)**2),i*.75)
add(1.47,.16*n.sin(2*n.pi*(44*x+6*(1-n.exp(-x*26))))*n.exp(-x*7)*n.minimum(1,x*139))
def save(name,a):
 with wave.open(name,'wb') as w:
  w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((n.tanh(a)*32760).astype('<i2').tobytes())
def smooth(x):return (1-n.cos(n.pi*n.clip(x,0,1)))*.5

# The instrumental runs by itself. An optional first argument supplies a
# user-owned recording to be mixed after the 5.5-second opening.
out=Path(__file__).resolve().parents[2]/'work'/'music'/Path(__file__).parent.name
out.mkdir(parents=True,exist_ok=True)
save(str(out/'opening.wav'),song[:264000]*smooth((5.5-t[:264000])/.48)[:,None])
song*=(1-.46*smooth((t-4.96)/.6)+.13*smooth((t-11.93)/.67))[:,None]

if len(sys.argv)>1:
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-vn','-ar',str(sr),'-ac','2','-f','f32le','-'])
    v=n.frombuffer(raw,dtype='<f4').reshape(-1,2)[:len(song)-264000]
    v=v*smooth((len(v)/sr-t[:len(v)])/.064)[:,None]
    song[264000:264000+len(v)]+=.92*v
save(str(out/('mix.wav' if len(sys.argv)>1 else 'instrumental.wav')),song*smooth((full-t)/1.26)[:,None])
