/* ---------- Sound: everything is synthesized here ---------- */
let AC=null,master,bus,quiet=false,tune=null,step=0,nextAt=0;try{quiet=localStorage.getItem("ls-quiet")==="1"}catch{}
const hz=n=>440*2**((n-69)/12);
/* iPhones stop the sound when you leave the browser, and the old audio can stay silent for good.
   So the first touch after coming back starts a new one. Only a finished touch counts on iOS. */
let stale=false;const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
function wake(e){
  if(AC&&e&&(AC.state==="closed"||IOS&&(stale||AC.state!=="running"))){const o=AC;AC=null;nextAt=0;o.onstatechange=null;try{o.close()?.catch?.(()=>{})}catch{}}
  if(!AC){if(!e)return;stale=false;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();{const c=AC;let ran=false;c.onstatechange=()=>{if(c.state==="running")ran=true;else if(ran)stale=true}}master=AC.createGain();master.gain.value=quiet?0:.8;const c=AC.createDynamicsCompressor();master.connect(c);c.connect(AC.destination);
    bus=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=bus.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=bus;s.loop=true;f.type="lowpass";f.frequency.value=420;g.gain.value=.035;l.frequency.value=.11;lg.gain.value=.022;l.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(master);s.start();l.start()}
  if(AC.state!=="running"&&document.visibilityState==="visible")AC.resume().catch(()=>{});
}
function tone(n,t=0,d=.3,v=.2,type="triangle",to){if(!AC)return;const a=AC.currentTime+t,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(hz(n),a);if(to!=null)o.frequency.exponentialRampToValueAtTime(hz(to),a+d);
  g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(master);o.start(a);o.stop(a+d+.02)}
function hiss(t=0,d=.3,v=.2,from=600,to=2600,type="bandpass"){if(!AC)return;const a=AC.currentTime+t,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=bus;f.type=type;f.frequency.setValueAtTime(from,a);f.frequency.exponentialRampToValueAtTime(to,a+d);
  g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+d*.3);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(f);f.connect(g);g.connect(master);s.start(a,Math.random());s.stop(a+d+.02)}
const run=(a,gap,d,v,ty,t=0)=>a.forEach((n,i)=>tone(n,t+i*gap,d,v,ty));
const SND={tap:()=>tone(76,0,.06,.08,"square"),draw:()=>hiss(0,.22,.3),t1:()=>run([79,84],.07,.25,.16),t2:()=>run([79,83,88],.07,.28,.17),t3:()=>run([76,79,84,91],.07,.4,.18),
  storm:()=>{tone(45,0,1.1,.5,"sine",24);hiss(0,1.1,.5,1800,90,"lowpass");hiss(.35,.9,.25,900,70,"lowpass")},shield:()=>{run([72,76,79,84],.05,.7,.13,"sine");hiss(0,.5,.1,3000,7000)},
  hit:()=>{run([67,63,58,51],.12,.3,.17,"sawtooth");tone(40,0,.4,.35,"sine",28)},save:()=>{run([72,76,79,84],.08,.3,.17);hiss(.1,.15,.08,5000,8000)},bold:()=>run([72,76,79,84,88,91],.07,.4,.18),
  spyglass:()=>{tone(70,0,.35,.12,"sine",86);tone(74,.18,.35,.1,"sine",90)},compass:()=>run([84,81,84,79],.09,.12,.12,"square"),seagull:()=>{tone(88,0,.16,.12,"sawtooth",80);tone(90,.18,.22,.12,"sawtooth",79)},
  wave:()=>{hiss(0,.9,.5,250,1800);tone(48,.3,.5,.2,"sine",36)},oil:()=>run([62,69,74],.1,.35,.15,"sine"),tick:()=>tone(88,0,.05,.07,"square"),stop:()=>{for(let i=0;i<5;i++)tone(82-i*2,i*.07,.07,.09,"square");tone(43,.38,.5,.4,"sine",31);hiss(.38,.45,.22,1600,300)},raft:()=>{tone(55,0,.12,.25,"triangle",48);tone(55,.14,.12,.25,"triangle",48);run([74,79,83],.09,.35,.15,"triangle",.28)},
  turn:()=>run([74,81],.11,.3,.14,"sine"),start:()=>{[50,57,62].forEach(n=>tone(n,.1,.5,.13,"sawtooth"));hiss(0,.5,.3);tone(38,.75,.5,.5,"sine",26);hiss(.75,.35,.35,2500,300);[62,69,74,78].forEach(n=>tone(n,.8,.9,.1,"sawtooth"))},
  win:()=>{const m=[[67,0,.16],[71,.16,.16],[74,.32,.16],[79,.48,.34],[76,.84,.16],[79,1,.16],[83,1.16,.9]];for(const [n,t,d] of m){tone(n,t,d+.15,.2,"square");tone(n-12,t,d+.15,.14)}[[55,59,62],[60,64,67],[55,62,71]].forEach((c,i)=>c.forEach(n=>tone(n,[0,.84,1.16][i],[.8,.3,1.5][i],.09,"sawtooth")));run([91,95,98,103],.09,.5,.08,"sine",1.35);for(let i=0;i<4;i++)hiss(1.2+i*.3,.35,.14,1200,5000)},
  lose:()=>run([67,64,60,55],.22,.5,.14,"triangle")};
const snd=k=>{if(!quiet)SND[k]?.()};
/* A slow, quiet loop under the game */
setInterval(()=>{if(!AC||quiet||AC.state!=="running"||!mode||!V){nextAt=0;return}if(nextAt<AC.currentTime)nextAt=AC.currentTime+.05;const R=[50,46,53,48],Q=[0,7,12,16,19,16,12,7];
  while(nextAt<AC.currentTime+.5){const r=R[(step>>3)%4],i=step%8,t=nextAt-AC.currentTime;if(i===0)tone(r-12,t,1.6,.09,"sine");if(i%2===0||(step>>3)%2)tone(r+Q[i]+(r===50&&i===3?-1:0),t,.5,.028,"triangle");step++;nextAt+=.29}},200);
function sound(){quiet=!quiet;try{localStorage.setItem("ls-quiet",quiet?"1":"0")}catch{}wake(true);if(master)master.gain.value=quiet?0:.8}
