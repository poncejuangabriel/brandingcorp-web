import numpy as np,soundfile as sf
sr=48000;DUR=23.9;N=int(DUR*sr);m=np.zeros(N);fx=np.zeros(N);rng=np.random.default_rng(7)
def add(b,t,x,v):
    i=max(0,int(t*sr));x=x[:max(0,N-i)];b[i:i+len(x)]+=x*v
T=lambda d:np.arange(int(d*sr))/sr
hz=lambda n:440*2**((n-69)/12)
kick=(lambda t:np.sin(2*np.pi*(50*t+7*(1-np.exp(-t*30))))*np.exp(-t*10))(T(.35))
hat=np.diff(rng.standard_normal(int(.05*sr)),prepend=0)*np.exp(-T(.05)*100)
snap=np.diff(rng.standard_normal(int(.18*sr)),prepend=0)*np.exp(-T(.18)*32)
def pluck(n,d=.5):t=T(d);f=hz(n);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.15*np.sin(6*np.pi*f*t))*np.exp(-t*8)
b=60/124;ch=[(48,(60,64,67)),(45,(57,60,64)),(41,(57,60,65)),(43,(59,62,67))]
for i in range(int(DUR/b)):
    s=i*b;ba,tr=ch[(i//4)%4]
    if s>22.9:break
    if s>=3.6:
        add(m,s,kick,.5)
        if i%2:add(m,s,snap,.1)
    add(m,s+b/2,hat,.12)
    t=T(b*.8);add(m,s,np.tanh(1.6*np.sin(2*np.pi*hz(ba-12+12*(i%2))*t))*np.exp(-t*5),.2)
    for k in(0,1):add(m,s+k*b/2,pluck(tr[(i*2+k)%3]+12),.085)
def bell(at,n=64,v=.3):
    t=T(2.2);f=hz(n);x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r,a,d in((.5,.5,1.4),(1,.8,2),(1.19,.5,2.6),(1.5,.35,3),(2,.45,3.6),(2.74,.22,5),(4.1,.12,8)));add(fx,at,x*np.minimum(1,t*400),v)
def wh(at,d=.4,v=.35):
    t=T(d);x=np.convolve(rng.standard_normal(len(t)),np.ones(12)/12,'same');add(fx,at-d*.6,x*np.sin(np.pi*t/d)**2,v)
def th(at,v=.6):t=T(.3);add(fx,at,np.sin(2*np.pi*(70*t+5*(1-np.exp(-t*40))))*np.exp(-t*14)+.25*rng.standard_normal(len(t))*np.exp(-t*60),v)
def pop(at,f=700,v=.16):t=T(.12);add(fx,at,np.sin(2*np.pi*(f*t+f*2*t*t))*np.exp(-t*32),v)
for i in range(5):th(.1+i*.2,.2)
th(1.55,.6);pop(2.78,700,.3);pop(3.15,1200,.25)
for a in(3.8,15.7,19.85):wh(a)
for i in range(12):pop(4.5+i*.06,600+i*50,.1)
O=[7.04,7.77,8.52,9.34,10.08,10.62,11.52,12.05,12.52,13.19,14.36,14.8]
for i,a in enumerate(O):bell(a,64,.24 if i<11 else .34)
for a in(17.55,17.95,18.35):pop(a,1000,.22)
th(18.8,.8);bell(20.0,67,.26);bell(20.5,72,.22);pop(21.95,900,.25);pop(22.05,1300,.25)
v,r=sf.read('voz.wav');v=np.interp(np.arange(0,len(v),r/sr),np.arange(len(v)),v)[:N];v=np.pad(v,(0,N-len(v)));v/=abs(v).max()
e=np.convolve(abs(v),np.ones(9600)/9600,'same');d=1-.5*np.clip(e*14,0,1);fade=np.clip((DUR-np.arange(N)/sr)/1,0,1)
sf.write('mix.wav',np.tanh(v*.85+(m*.42*d+fx*.42*(.5+.5*d))*fade),sr)
