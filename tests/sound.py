"""Every sound makes itself heard and none is too loud"""
from common import *
with browser() as b:
    r=page(b).evaluate('''async()=>{const o={};for(const k in SND){const c=new OfflineAudioContext(1,132300,44100);AC=c;master=c.createGain();master.gain.value=.8;master.connect(c.destination);bus=c.createBuffer(1,88200,44100);const d=bus.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND[k]();o[k]=(await c.startRendering()).getChannelData(0).reduce((m,v)=>Math.max(m,Math.abs(v)),0)}return [o,Object.keys(C).filter(k=>C[k].t==="Action"&&!SND[k])]}''')
    ok(f'{len(r[0])} sounds',all(.015<v<1.6 for v in r[0].values()),{k:round(v,3) for k,v in r[0].items() if not .015<v<1.6});ok('every action card has its sound',not r[1],r[1])
done()
