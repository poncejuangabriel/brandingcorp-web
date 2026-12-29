from lib import *
import json,soundfile as sf,difflib
F=[("S","¿Qué haces ahí metido?",None,.16),
("D","He comprado cien camisetas para el gimnasio.",None,.18),
("S","¿Y cuántas has vendido?",None,.38),
("D","Dos. Y una es la mía.",None,.36),
("S","Pues en mi otro gimnasio las pides desde el móvil.",None,.28),
("D","¿Cómo que otro gimnasio?",None,.26),
("S","Sí, y tienen tienda online. Tú pides tu camiseta, y BrandingCorp la estampa y la envía al gimnasio.","Sí, y tienen tienda onláin. Tú pides tu camiseta, y Branding Corp la estampa y la envía al gimnasio.",.22),
("D","¿Y cuántas hay que pedir?",None,.16),
("S","Una. No hay pedido mínimo.",None,.6),
("D","¿Alguien usa la XXL?","¿Alguien usa la doble equis ele?",.3)]
nm=lambda x:re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',x.lower().replace('ñ','~')) if not unicodedata.combining(c)).replace('~','ñ')).replace('branding corp','brandingcorp').replace('  ',' ').strip()
t=tts();r=asr();out=[];T=[];c=.3;SR=44100
for w,s0,q,g in F:
    if s0.startswith('Dos.'):
        def one(x,want):
            c=[]
            for k in range(9):
                a,sr=say(t,x,5,1.0+.02*(k%3),20);i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-700):i[-1]+2600];h=hear(r,a,sr);c.append((difflib.SequenceMatcher(None,nm(h),want).ratio(),min(f0(a,sr)[1],6),a,h))
            return max(c,key=lambda q:(round(q[0],2),q[1]))
        A=one('Dos.','dos');B=one('Y una es la mía.','y una es la mia');best=(0,np.concatenate([A[2],np.zeros(int(.30*SR)),B[2]]),A[3]+' / '+B[3],1,1)
    else: best=None
    for k in range(0 if best else 10):
        a,sr=say(t,q or s0,1 if w=='S' else 5,1.06+.02*(k%4),20)
        i=np.where(abs(a)>.012*1)[0];a=a[max(0,i[0]-700):i[-1]+2600]
        h=hear(r,a,sr);m,sd=f0(a,sr);z=difflib.SequenceMatcher(None,nm(h).replace('doble xl','xxl').replace('doble x l','xxl'),nm(s0)).ratio()
        ok=(('?' in h)==('?' in s0));sc=z*10+(4 if ok else 0)+min(sd,6)*.2
        if not best or sc>best[0]:best=(sc,a,h,round(z,3),round(sd,1))
    a=best[1];a=a/np.sqrt(np.mean(a**2))*.11;a=np.tanh(a*1.1);n=int(.012*SR);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    T.append(dict(w=w,a=round(c,3),b=round(c+len(a)/SR,3),s=s0));out.append((c,a));print(w,round(len(a)/SR,2),best[2:],flush=True);c+=len(a)/SR+g
END=round(c+3.0,2);v=np.zeros(int(END*SR))
for s,a in out:i=int(s*SR);v[i:i+len(a)]+=a
a=out[6][1];e=np.convolve(abs(a),np.ones(2200)/2200,'same');lo,hi=int(len(a)*.42),int(len(a)*.68);q=np.argmin(e[lo:hi])+lo;px=T[6]['a']+q/SR+.05;print('corte',px,T[6])
sf.write('../reel3d/voz.wav',v,SR);h=SR/30;env=[float(np.sqrt(np.mean(v[int(i*h):int((i+1)*h)]**2)+1e-9)) for i in range(int(END*30))];m=np.percentile([x for x in env if x>.01],95)
json.dump(dict(T=T,END=END,px=round(px,3),env=[round(min(1,x/m),3) for x in env]),open('../reel3d/t.json','w'));print(END)
