import numpy as n, wave, subprocess, sys
from pathlib import Path
sr=48000; full=15.2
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
# Music in C major / A minor. A four-note phrase answers the line about thorns.
for at,notes in [(0,[45,52,60,67]),(2.38,[41,48,57,64]),(4.9,[36,43,55,64]),(7.58,[40,47,55,60]),(10.2,[41,48,57,65]),(12.58,[36,43,55,64])]:
 chord(at,notes,.0106)
for a,k,w in [(0,57,.093),(.05,64,.111),(.14,72,.103),(.64,71,.074),(1.22,67,.079),(1.42,41,.101),(1.77,48,.066),(2.01,57,.068),(2.26,60,.068),(2.51,64,.058),(2.75,67,.063),(3,72,.096),(3.38,76,.095),(4.12,74,.083),(4.71,72,.088),(5.08,67,.069),(5.51,48,.078),(5.6,55,.056),(6.23,60,.057),(6.88,64,.059),(7.53,52,.068),(7.6,67,.055),(8.22,71,.066),(8.9,67,.061),(9.45,64,.047),(10.11,53,.073),(10.75,60,.05),(11.03,64,.04),(11.44,69,.057),(12.1,67,.05),(12.63,48,.062),(12.74,60,.05),(13.46,64,.041),(14.05,60,.068),(14.12,67,.043)]:
 note(a,k,w,rng.uniform(-.51,.51))
for a,k,l,p in [(.533,95,.019,.35),(.72,91,.022,.33),(2.31,79,.023,-.16),(2.54,84,.033,-.57),(2.82,88,.025,.53),(3.11,91,.027,.12),(3.38,96,.017,.43),(4.14,91,.017,-.37),(5.04,84,.019,-.22),(13.5,79,.011,.12)]:
 note(a,k,l,p,True)
for at,key,dur,level in [(.13,52,3.12,.022),(1.38,60,3.27,.024),(2.36,64,2.74,.025),(3.01,67,2.7,.017),(4.02,72,3.01,.015),(7.17,59,3.9,.010),(9.54,60,3.57,.011),(11.88,64,3.2,.014)]:
 x=t[:round(sr*dur)];f=440*2**((key-69)/12);env=n.sin(n.pi*x/dur)**2
 for j in [-1,1]:
  y=2*n.pi*f*x*(1+j*.00135)+.38*n.sin(x*30)
  add(at,(n.sin(y)+.16*n.sin(2*y)+.077*n.sin(3*y))*env*level,j*.53)
x=t[:sr*2]
# silver clasp click and the layered whisper of the pages
for j in range(2):
 a=.57+.123*j
 add(a,.057*(n.sin(2*n.pi*(1581-j*364)*x)+.33*n.sin(2*n.pi*3590*x))*n.exp(-x*71),.39)
 add(a,rng.normal(0,.052,len(x))*n.exp(-x*270),.39)
for j in range(6):
 z=rng.standard_normal(len(x));z=n.convolve(z,n.hanning(16)/8,'same')
 add(1.14+j*.099,.086*z*n.exp(-((x-.231)/.072)**2),.7-j*.29)
for i in [-1,1]:
 z=rng.standard_normal(len(x));z=n.convolve(z,n.hanning(48)/24,'same')
 add(.94+i*.06,.138*z*n.exp(-((x-.58)/.29)**2),i*.63)
 add(1.69,.072*z*n.exp(-((x-.38)/.55)**2),i*.79)
add(1.47,.123*n.sin(2*n.pi*(49*x+6*(1-n.exp(-x*29))))*n.exp(-x*6)*n.minimum(1,x*135))
def save(name,a):
 with wave.open(name,'wb') as w:
  w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((n.tanh(a)*32760).astype('<i2').tobytes())
def smooth(x):return (1-n.cos(n.pi*n.clip(x,0,1)))*.5

# The instrumental runs by itself. An optional first argument supplies a
# user-owned recording to be mixed after the 5.5-second opening.
out=Path(__file__).resolve().parents[2]/'work'/'music'/Path(__file__).parent.name
out.mkdir(parents=True,exist_ok=True)
save(str(out/'opening.wav'),song[:264000]*smooth((5.5-t[:264000])/.48)[:,None])
song*=(1-.46*smooth((t-4.96)/.6)+.13*smooth((t-14.36)/.67))[:,None]

if len(sys.argv)>1:
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',sys.argv[1],'-vn','-ar',str(sr),'-ac','2','-f','f32le','-'])
    v=n.frombuffer(raw,dtype='<f4').reshape(-1,2)[:len(song)-264000]
    v=v*smooth((len(v)/sr-t[:len(v)])/.064)[:,None]
    song[264000:264000+len(v)]+=.92*v
save(str(out/('mix.wav' if len(sys.argv)>1 else 'instrumental.wav')),song*smooth((full-t)/1.26)[:,None])
