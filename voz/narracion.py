from lib import *
import json,soundfile as sf,difflib
old=json.load(open('../reel/t.json'));t=tts();r=asr();SR=44100;v=np.zeros(int(20.2*SR));T=[]
nm=lambda x:re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',x.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ')).replace('  ',' ').strip()
for i,(a0,_,s0) in enumerate(old):
    lim=(old[i+1][0] if i<5 else 19.6)-a0-.12;q=s0.replace('online','onláin').replace('stock','estoc');best=None
    for k in range(12):
        a,sr=say(t,q,5,1.05+.035*(k%6),20);j=np.where(abs(a)>.012)[0];a=a[max(0,j[0]-700):j[-1]+2600]
        if len(a)/SR>lim: continue
        h=hear(r,a,sr);m,sd=f0(a,sr);z=difflib.SequenceMatcher(None,nm(h),nm(s0)).ratio();sc=z*10+(3 if ('?' in h)==('?' in s0) else 0)+min(sd,6)*.2
        if not best or sc>best[0]:best=(sc,a,h,round(z,3))
    a=best[1];a=a/np.sqrt(np.mean(a**2))*.11;a=np.tanh(a*1.1);n=500;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    p=int(a0*SR);v[p:p+len(a)]+=a;T.append([a0,round(a0+len(a)/SR,2),s0]);print('OK',T[-1][:2],round(lim,2),best[2:],flush=True)
sf.write('../reel/voz.wav',v,SR);json.dump(T,open('../reel/t.json','w'))
