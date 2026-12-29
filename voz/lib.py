import sherpa_onnx as s,numpy as np,glob,re,unicodedata,librosa
D=glob.glob('sherpa-onnx-supertonic-3*')[0]+'/'
def tts():
    c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(D+'duration_predictor.int8.onnx',D+'text_encoder.int8.onnx',D+'vector_estimator.int8.onnx',D+'vocoder.int8.onnx',D+'tts.json',D+'unicode_indexer.bin',D+'voice.bin'),num_threads=2));return s.OfflineTts(c)
def say(t,x,sid,sp=1.05,steps=16):
    g=s.GenerationConfig();g.sid=sid;g.speed=sp;g.num_steps=steps;g.extra={'lang':'es'};a=t.generate(x,g);return np.array(a.samples,dtype=np.float32),a.sample_rate
W='sherpa-onnx-whisper-turbo/turbo-'
def asr(): return s.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='es',num_threads=2)
def hear(r,a,sr):
    st=r.create_stream();a=np.concatenate([np.zeros(sr//4),a,np.zeros(sr//2)]).astype(np.float32);st.accept_waveform(sr,a);r.decode_stream(st);return st.result.text.strip()
def f0(a,sr):
    x=librosa.resample(a,orig_sr=sr,target_sr=16000);f,v,_=librosa.pyin(x,fmin=70,fmax=420,sr=16000);f=f[v];return np.median(f),12*np.std(np.log2(f)) if len(f) else 0
