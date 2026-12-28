import os,json,numpy as np,soundfile as sf
import hashlib,subprocess
C=os.environ['AQUI']+'/cache/voz';os.makedirs(C,exist_ok=True);K=[None];usados=set()
def modelo():
    if K[0] is None:
        M=os.path.expanduser('~/.cache/lighthouse-video');os.makedirs(M,exist_ok=True)
        for n in('kokoro-v1.0.onnx','voices-v1.0.bin'):
            if not os.path.exists(f'{M}/{n}'):subprocess.run(['curl','-fsSL','-o',f'{M}/{n}.tmp','https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'+n],check=True);os.rename(f'{M}/{n}.tmp',f'{M}/{n}')
        from kokoro_onnx import Kokoro
        K[0]=Kokoro(f'{M}/kokoro-v1.0.onnx',f'{M}/voices-v1.0.bin')
    return K[0]
def decir(s):
    """Each sentence is recorded once and kept in cache/voz"""
    h=hashlib.sha1(f"{GU['voz']}|{GU['velocidad']}|{s}".encode()).hexdigest()[:16];usados.add(h+'.flac');f=f'{C}/{h}.flac'
    if not os.path.exists(f):
        a,sr=modelo().create(s,voice=GU['voz'],speed=GU['velocidad'],lang='en-us');sf.write(f,trim(a),sr);print('grabada:',s)
    return sf.read(f)
import os
GU=json.load(open('guion_final.json'));L=[e['voz'] for e in GU['escenas']];os.makedirs('voz',exist_ok=True)
SR=24000;PRE,GAP,POST=.22,.10,.38;out=[];caps=[];st=[];du=[];t=0
def trim(a):
    i=np.where(np.abs(a)>.012)[0];return a[max(0,i[0]-600):i[-1]+1400]
for sc in L:
    st.append(t);x=[np.zeros(int(SR*PRE))];c=t+PRE
    for j,s in enumerate(sc):
        a,sr=decir(s);assert sr==SR;d=len(a)/SR
        w=s.split();ch=[];cur=[]
        for q in w:
            if cur and (len(' '.join(cur+[q]))>18 or cur[-1][-1] in '.?!,'):ch.append(' '.join(cur));cur=[]
            cur.append(q)
        ch.append(' '.join(cur));i=1
        while i<len(ch):
            if len(ch[i])<8 and len(ch[i-1]+ch[i])<22 and ch[i-1][-1] not in '.?!,':ch[i-1:i+1]=[ch[i-1]+' '+ch[i]]
            else:i+=1
        n=[len(z)+2+(3 if z[-1] in '.?!,' else 0) for z in ch];u=c
        for z,m in zip(ch,n):e=u+d*m/sum(n);caps.append([round(u,3),round(e,3),z]);u=e
        x+= [a]+([np.zeros(int(SR*GAP))] if j<len(sc)-1 else []);c+=d+(GAP if j<len(sc)-1 else 0)
    x.append(np.zeros(int(SR*(POST if sc is not L[-1] else 1.1))));x=np.concatenate(x);x=x[:len(x)//800*800];out.append(x);sf.write(f"voz/{len(out):02}_{GU['escenas'][len(out)-1]['id']}.wav",x,SR);du.append(len(x)/SR);t+=len(x)/SR
v=np.concatenate(out);sf.write('voz.wav',v,SR);json.dump({'starts':st,'durs':du,'caps':caps},open('t.json','w'));print(round(t,2),[round(z,2) for z in du],np.abs(v).max())

for f in os.listdir(C):
    if f not in usados:os.remove(f'{C}/{f}')
