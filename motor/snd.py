import numpy as np,soundfile as sf
sr=48000;N=int(20.2*sr);m=np.zeros(N);fx=np.zeros(N);rng=np.random.default_rng(1)
def add(b,t,x,v):
    i=int(t*sr);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*v
T=lambda d:np.arange(int(d*sr))/sr
kick=(lambda t:np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*9))(T(.4))
hat=rng.standard_normal(int(.05*sr))*np.exp(-T(.05)*90);hat=np.diff(hat,prepend=0)
t=T(.25);clap=np.diff(rng.standard_normal(len(t)),prepend=0)*np.exp(-t*24)
b=60/112;no=[45,45,48,43]
for i in range(int(20.2/b)):
    s=i*b
    if s>18.9:break
    if not 13.8<s<14.2: add(m,s,kick,.55)
    if i%2:add(m,s,clap,.10)
    add(m,s+b/2,hat,.12);add(m,s+b/4,hat,.05);add(m,s+3*b/4,hat,.05)
    f=440*2**((no[(i//4)%4]-69)/12)
    for o in(0,.5,.75):
        t=T(b*.45);add(m,s+o*b,np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*7),.20)
    if i%4==0:
        t=T(b*4);
        for k in(12,19,24):add(m,s,np.sin(2*np.pi*f*2**(k/12)*t)*np.minimum(1,t*6)*np.exp(-t*.9),.035)
def wh(at,d=.4,v=.16):
    t=T(d);x=rng.standard_normal(len(t));x=np.convolve(x,np.ones(12)/12,'same');add(fx,at-d*.6,x*np.sin(np.pi*t/d)**2,v*2.2)
def th(at,v=.6):t=T(.3);add(fx,at,np.sin(2*np.pi*(70*t+5*(1-np.exp(-t*40))))*np.exp(-t*14)+.25*rng.standard_normal(len(t))*np.exp(-t*60),v)
def pop(at,f=700,v=.16):t=T(.12);add(fx,at,np.sin(2*np.pi*(f*t+f*2*t*t))*np.exp(-t*32),v)
for a in(1.0,2.55,5.95,10.45,12.35,13.75,15.8):wh(a)
for a in(.35,.6,.9,3.2,3.5,3.8,4.1,4.4):th(a,.22)
for a in(1.5,4.92,11.35,13.8,14.92):th(a,.7)
for i in range(4):pop(6.6+i*.12,600+i*80)
for i in range(5):pop(7.97+i*.13,800+i*90)
pop(9.85,1000,.25);pop(13.38,900,.25);pop(13.48,1300,.25);pop(18.75,900,.25);pop(18.85,1300,.25)
v,_=sf.read('voz.wav');v=np.interp(np.arange(0,len(v),44100/48000),np.arange(len(v)),v)[:N];v=np.pad(v,(0,N-len(v)));v/=abs(v).max()
e=np.convolve(abs(v),np.ones(9600)/9600,'same');d=1-.5*np.clip(e*14,0,1)
fade=np.clip((20.2-np.arange(N)/sr)/1.2,0,1)
sf.write('mix.wav',np.tanh(v*.85+(m*.38*d+fx*.45)*fade),sr)
