import json,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
R=48000;J=json.load(open('t.json'));GU=json.load(open('guion_final.json'));ID=[e['id'] for e in GU['escenas']];v=resample_poly(sf.read('voz.wav')[0],2,1);N=len(v);m=np.zeros(N);fx=np.zeros(N);rng=np.random.default_rng(4)
def add(b,t,a,g=1):
    i=int(t*R)
    if i<N:a=a[:N-i];b[i:i+len(a)]+=a*g
E=lambda d,k:np.exp(-np.arange(int(d*R))/R*k);T=lambda d:np.arange(int(d*R))/R
f=lambda n:440*2**((n-69)/12)
kick=np.sin(2*np.pi*(48*T(.28)+70/28*(1-np.exp(-28*T(.28)))))*E(.28,14)
hp=butter(4,6500,'hp',fs=R,output='sos');hat=sosfilt(hp,rng.normal(size=int(.06*R)))*E(.06,70)
bp=butter(2,[900,3200],'bp',fs=R,output='sos');clap=sosfilt(bp,rng.normal(size=int(.16*R)))*E(.16,28)
pl=lambda n:sum(np.sin(2*np.pi*f(n)*h*T(.45))*E(.45,8+5*h)/h**1.6 for h in(1,2,3,4))
ba=lambda n:np.tanh(1.8*np.sin(2*np.pi*f(n)*T(.24)))*E(.24,8)
B=60/118;S=B/2;bars=[(50,[62,69,74,77]),(48,[60,67,72,76]),(55,[62,67,71,79]),(57,[64,69,72,76])]
pat=[0,2,1,3,2,0,3,1]
for i in range(int(N/R/S)):
    root,ch=bars[(i//8)%4];t=i*S;q=i%8
    if q%2==0:add(m,t,kick,.55)
    if q in(2,6):add(m,t,clap,.32)
    add(m,t,hat,.16 if q%2 else .07);add(m,t,pl(ch[pat[q]]),.13)
    if q in(0,3,6):add(m,t,ba(root-12),.2)
ding=lambda n:pl(n)+.6*np.pad(pl(n+7),(int(.07*R),0))[:int(.45*R)]
def wh(d=.35):
    z=rng.normal(size=int(d*R));return sosfilt(butter(2,[500,2600],'bp',fs=R,output='sos'),z)*np.sin(np.pi*np.arange(len(z))/len(z))**2
boom=(np.sin(2*np.pi*(38*T(1.1)+60/9*(1-np.exp(-9*T(1.1)))))+.5*sosfilt(butter(2,500,'lp',fs=R,output='sos'),rng.normal(size=int(1.1*R))))*E(1.1,4)
pop=np.sin(2*np.pi*(420*T(.09)+1800*T(.09)**2))*E(.09,30);O=dict(duelo=4,sacar=5.4,guardar=5.4,tormenta=5.4,farol=4.4,acciones=5,balsa=4.4,ancla=4.2,bloqueo=5,tiempo=5,secreto=5,victoria=4.6,final=3.4)
def br(ns,g=.5):
    z=np.zeros(int(1.2*R))
    for n in ns:
        a=sum(np.sin(2*np.pi*f(n)*h*T(1.2))/h for h in range(1,7))*E(1.2,3.2);z+=a*g/len(ns)
    return z
mel=np.zeros(int(3*R))
for n,t,l in[(67,0,.16),(71,.16,.16),(74,.32,.16),(79,.48,.34),(76,.84,.16),(79,1,.16),(83,1.16,.9)]:add(mel,t,br([n,n-12],.7)[:int((l+.25)*R)]*np.linspace(1,0,int((l+.25)*R)))
EF=[('duelo',0,wh(.5),.4),('duelo',.75,boom,.5),('duelo',.8,br([50,62,69,74]),.35),('sacar',.85,wh(),.3),('sacar',1.9,ding(84),.35),('sacar',2.55,wh(),.3),('sacar',3.6,ding(86),.35),('guardar',3,pop,.5),('guardar',3.7,ding(88),.45),('tormenta',1.0,boom,.75),('tormenta',2.1,wh(.5),.3),('farol',1,ding(81),.4),('farol',1.2,ding(88),.3),('balsa',.3,ding(79),.35),('balsa',1.7,wh(.4),.3),('balsa',2.3,ding(86),.45),('secreto',.9,wh(),.3),('ancla',.3,wh(.45),.35),('ancla',.72,boom,.4),('ancla',1.2,ding(84),.35),('bloqueo',.3,wh(),.3),('bloqueo',1.1,wh(.3),.35),('bloqueo',1.45,boom,.55),('bloqueo',1.6,ding(86),.4),('bloqueo',3.4,wh(.3),.35),('bloqueo',3.6,boom,.5),('tiempo',3.1,ding(81),.4),('tiempo',3.2,wh(),.3),('victoria',1.65,mel,.55),('final',1.9,pop,.5),('final',2.05,ding(86),.45)]+[('tiempo',.5+i*.4,pop,.3) for i in range(6)]+[('acciones',.4+i*.45,pop,.45) for i in range(4)]+[('victoria',.15+i*.2,pop,.35) for i in range(3)]+[('final',.1+i*.15,pop,.35) for i in range(4)]
for s,t,a,g in EF:
    if s in ID:i=ID.index(s);add(fx,J['starts'][i]+t*J['durs'][i]/O[s],a,g)
env=np.abs(v);k=int(.12*R);env=np.convolve(env,np.ones(k)/k,'same');duck=1-.62*np.clip(env/.05,0,1)
sf.write('musica.wav',np.tanh(.8*m)*.7,R);sf.write('efectos.wav',np.clip(fx*.6,-1,1),R);m*=duck*np.clip(np.arange(N)/R/.05,0,1);x=GU['volumen_voz']*v+GU['volumen_musica']*m+GU['volumen_efectos']*fx;n=int(.9*R);x[-n:]*=np.linspace(1,0,n)**1.3
x=np.tanh(x*1.05);sf.write('mix.wav',np.stack([x,x],1)*.9,R);r=lambda a:20*np.log10(np.sqrt(np.mean(a**2)));print('voz',r(v),'musica',r(.5*m),'fx',r(.55*fx))
