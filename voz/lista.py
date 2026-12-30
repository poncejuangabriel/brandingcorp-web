# Narración nueva: elige tomas, las coloca seguidas y mide las pausas internas (para sincronizar objetos con cada palabra)
from lib import *
import json,soundfile as sf,difflib,sys
G=json.load(open(sys.argv[1]));out=sys.argv[2]  # [[frase, pausa_despues, velocidad],...]
t=tts();r=asr();SR=44100;V=[np.zeros(int(.12*SR))];T=[];P=[]
nm=lambda x:re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',x.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ')).strip()
for s0,gap,sp in G:
    q=s0.replace('online','onláin').replace('stock','estoc');best=None
    for k in range(10):
        a,sr=say(t,q,5,sp+.025*(k%4),20);j=np.where(abs(a)>.012)[0];a=a[max(0,j[0]-700):j[-1]+2600]
        h=hear(r,a,sr);m,sd=f0(a,sr);z=difflib.SequenceMatcher(None,nm(h),nm(s0)).ratio();sc=z*10+(3 if ('?' in h)==('?' in s0) else 0)+min(sd,6)*.2
        if not best or sc>best[0]:best=(sc,a,h,round(z,3))
    a=best[1];a=a/np.sqrt(np.mean(a**2))*.11;a=np.tanh(a*1.1);n=500;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    a0=sum(map(len,V))/SR;V.append(a);V.append(np.zeros(int(gap*SR)));T.append([round(a0,2),round(a0+len(a)/SR,2),s0])
    e=np.convolve(abs(a),np.ones(441)/441,'same')[::441];q=e<.012;ps=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>=5 and i>5 and j<len(q)-8:ps.append([round(a0+i/100,2),round(a0+j/100,2)])
        i=max(j,i+1)
    P.append(ps);print(T[-1],best[2:],ps,flush=True)
sf.write(out+'/voz.wav',np.concatenate(V),SR);json.dump(T,open(out+'/t.json','w'),ensure_ascii=False);print('total',sum(map(len,V))/SR)
