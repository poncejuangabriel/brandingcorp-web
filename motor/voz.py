from kokoro_onnx import Kokoro
import numpy as np, soundfile as sf, json
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
old=json.load(open("t.json"));say={"online":"onláin","stock":"estók"}
sr=24000;out=np.zeros(int(20.2*sr));T=[]
for i,(a0,b0,s) in enumerate(old):
    q=s
    for x,y in say.items(): q=q.replace(x,y)
    ph=k.tokenizer.phonemize(q,"es");print(ph)
    a,_=k.create(q,voice="em_alex",speed=1.08,lang="es")
    j=np.where(abs(a)>.01)[0];a=a[max(0,j[0]-400):j[-1]+1500]
    n=int(a0*sr);out[n:n+len(a)]+=a;e=a0+len(a)/sr;T.append([a0,round(e,2),s])
    nxt=old[i+1][0] if i<5 else 20;print(a0,round(e,2),"sig.",nxt);assert e<nxt
sf.write("voz.wav",out,sr);json.dump(T,open("t.json","w"))
