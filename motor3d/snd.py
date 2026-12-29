import numpy as np,soundfile as sf,json
d=json.load(open('t.json'));T=d['T'];END=d['END'];sr=48000;N=int(END*sr);m=np.zeros(N);fx=np.zeros(N);rng=np.random.default_rng(3)
def add(b,t,x,v):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x)]+=x*v
A=lambda s:np.arange(int(s*sr))/sr;hz=lambda n:440*2**((n-69)/12)
pz=lambda n,l=.35:(lambda t:(np.sin(2*np.pi*hz(n)*t)+.4*np.sin(4*np.pi*hz(n)*t)*np.exp(-t*9)+.15*np.sin(6*np.pi*hz(n)*t)*np.exp(-t*14))*np.exp(-t*8)*np.minimum(1,t*400))(A(l))
FA=T[9]['b']+.02;H=FA+.42;b=60/104/2
ch=[(41,57,60,65),(38,53,57,62),(43,58,62,67),(36,52,55,60)]
i=0;t=0.
while t<END-.3:
    quiet=(T[3]['a']-.4<t<T[3]['b']+.1) or (T[9]['a']-.6<t<H+.5)
    c=ch[(i//8)%4]
    if not quiet:
        if i%4==0:add(m,t,pz(c[0],.5),.5)
        if i%4==2:add(m,t,pz(c[0]+7,.4),.38)
        if i%2==1:
            for n in c[1:]:add(m,t,pz(n+12,.22),.10)
        x=rng.standard_normal(int(.04*sr))*np.exp(-A(.04)*110);add(m,t,np.diff(x,prepend=0),.07 if i%2 else .035)
    t+=b;i+=1
def th(at,v,f=62):q=A(.35);add(fx,at,np.sin(2*np.pi*(f*q+5*(1-np.exp(-q*35))))*np.exp(-q*13)+.35*np.convolve(rng.standard_normal(len(q)),np.ones(6)/6,'same')*np.exp(-q*45),v)
def wh(at,l=.3,v=.3):q=A(l);add(fx,at,np.convolve(rng.standard_normal(len(q)),np.ones(14)/14,'same')*np.sin(np.pi*q/l)**2,v)
def pop(at,f,v=.2):q=A(.14);add(fx,at,np.sin(2*np.pi*(f*q+f*2*q*q))*np.exp(-q*28),v)
for a in(.18,.3,.45):th(a,.16,90)
wh(.0,.5,.22);pop(T[4]['a']+1.3,800);pop(T[6]['a']+.05,1000)
q=A(.5)  # golpe comico tras "Dos."
add(fx,T[3]['b']+.08,pz(48,.5),.35);add(fx,T[3]['b']+.24,pz(43,.5),.35)
add(fx,T[5]['a']-.13,pz(72,.3)+pz(78,.3),.16)
P=d['px'];K=(T[7]['a']-.12-P)/2.2;th(P+.38*K,.5,55)
x=rng.standard_normal(int(.45*sr));q=A(.45);add(fx,P+.78*K,np.diff(x,prepend=0)*np.exp(-q*8),.10)
th(P+1.4*K,.35,85);wh(P+1.75*K,.4,.35)
q=A(.42);add(fx,FA,np.sin(2*np.pi*(1250*q-1050*q*q))*np.minimum(1,q*20)*.5,.16)
th(H,1.0,58);th(H+.24,.3,80);wh(H+.45,.4,.25)
for k,n in enumerate((65,69,72,77)):add(fx,H+.62+k*.09,pz(n,.6),.22)
v,_=sf.read('voz.wav');v=np.interp(np.arange(0,len(v),44100/48000),np.arange(len(v)),v)[:N];v/=abs(v).max();v=np.pad(v,(0,N-len(v)))
e=np.convolve(abs(v),np.ones(9600)/9600,'same');dk=1-.45*np.clip(e*14,0,1);fd=np.clip((END-np.arange(N)/sr)/.6,0,1)
sf.write('mix.wav',np.tanh(v*.85+(m*.24*dk+fx*.5)*fd),sr);print(N/sr*30)
