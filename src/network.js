/* ---------- Messages between phones ----------
   Phones talk through public MQTT servers, all at once, so one can fail.
   Everything about a game is encrypted between the host and each player. */
const BROKERS=window.BROKERS||["wss://broker.emqx.io:8084/mqtt","wss://test.mosquitto.org:8081/mqtt","wss://broker.hivemq.com:8884/mqtt"],PFX="lighthouse-storm/v13/";
const enc=new TextEncoder(),dec=new TextDecoder(),rnd=(n=9)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(36).padStart(2,"0")).join("");
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function makeBus(onup){
  const subs=new Map(),seen=new Set(),links=[];let dead=false;
  const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pkt=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);return new Uint8Array([h,...l,...body])};
  const link=url=>{const L={up:false};let ws,buf=new Uint8Array(0),wait=1500,ping,heard=0;links.push(L);
    L.send=p=>{if(L.up&&ws.readyState===1)ws.send(p)};L.kick=()=>{if(!dead&&(!ws||ws.readyState>1))open()};L.again=()=>{if(dead)return;const o=ws;L.up=false;open();try{o?.close()}catch{}};L.close=()=>{try{ws.close()}catch{}};
    const got=(h,b)=>{const t=h>>4;if(t===2){if(b[1]===0){L.up=true;wait=1500;let i=1;for(const s of subs.keys())L.send(pkt(0x82,[0,i++,...str(s),0]));onup?.()}else ws.close()}
      if(t===3){const n=b[0]<<8|b[1],topic=dec.decode(b.subarray(2,2+n));let d;try{d=JSON.parse(dec.decode(b.subarray(2+n+((h&6)?2:0))))}catch{return}if(!d||typeof d!=="object"||typeof d._!=="string"||seen.has(d._))return;seen.add(d._);if(seen.size>800)seen.delete(seen.values().next().value);subs.get(topic)?.(d)}};
    function open(){if(dead)return;let w;try{w=ws=new WebSocket(url,"mqtt")}catch{return}buf=new Uint8Array(0);w.binaryType="arraybuffer";
      w.onopen=()=>w.send(pkt(0x10,[...str("MQTT"),4,2,0,60,...str("ls"+rnd(8))]));
      w.onmessage=e=>{heard=Date.now();const a=new Uint8Array(e.data),c=new Uint8Array(buf.length+a.length);c.set(buf);c.set(a,buf.length);buf=c;
        for(;;){if(buf.length<2)return;let i=1,n=0,m=1,x;do{if(i>=buf.length)return;x=buf[i++];n+=(x&127)*m;m*=128}while(x&128);if(n>65536)return w.close();if(buf.length<i+n)return;const h=buf[0],b=buf.slice(i,i+n);buf=buf.slice(i+n);got(h,b)}};
      w.onclose=()=>{if(w!==ws)return;L.up=false;clearInterval(ping);if(!dead)setTimeout(L.kick,wait=Math.min(12000,wait*1.6))};clearInterval(ping);heard=Date.now();ping=setInterval(()=>{if(L.up&&Date.now()-heard>32000)return L.again();L.send(new Uint8Array([0xC0,0]))},10000)}
    open()};
  BROKERS.forEach(link);
  return{up:()=>links.some(l=>l.up),kick:()=>links.forEach(l=>l.kick()),on(t,f){const fresh=!subs.has(PFX+t);subs.set(PFX+t,f);if(fresh)links.forEach(l=>l.send(pkt(0x82,[1,subs.size&255,...str(PFX+t),0])))},
    pub(t,d){const p=pkt(0x30,[...str(PFX+t),...enc.encode(JSON.stringify({...d,_:rnd(8)}))]);links.forEach(l=>l.send(p))},again:()=>links.forEach(l=>l.again()),end(){setTimeout(()=>{dead=true;links.forEach(l=>l.close())},250)}};
}
const keys=async()=>{const k=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},false,["deriveKey"]);return{k,pub:b64(await crypto.subtle.exportKey("raw",k.publicKey))}};
const secretWith=async(k,pub)=>crypto.subtle.deriveKey({name:"ECDH",public:await crypto.subtle.importKey("raw",un64(pub),{name:"ECDH",namedCurve:"P-256"},false,[])},k.privateKey,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
const seal=async(a,o)=>{const i=crypto.getRandomValues(new Uint8Array(12));return{i:b64(i),d:b64(await crypto.subtle.encrypt({name:"AES-GCM",iv:i},a,enc.encode(JSON.stringify(o))))}};
const unseal=async(a,m)=>JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:un64(m.i)},a,un64(m.d))));
const topicOf=async c=>b64(await crypto.subtle.digest("SHA-256",enc.encode("ls6"+c))).replace(/[^A-Za-z0-9]/g,"").slice(0,16);
const ABC="ABCDEFGHJKMNPQRSTUVWXYZ23456789",isCode=c=>typeof c==="string"&&/^[A-Z2-9]{5}$/.test(c),awake=()=>navigator.wakeLock?.request("screen").catch(()=>{});
const NONET="No connection. Check this phone's internet and try again.",store=o=>{try{o?localStorage.setItem("ls-room13",JSON.stringify({...o,at:Date.now()})):localStorage.removeItem("ls-room13")}catch{}},stored=()=>{try{const s=JSON.parse(localStorage.getItem("ls-room13"));return s&&isCode(s.code)&&Date.now()-s.at<3*36e5?s:null}catch{return null}};
let net=null;
function hang(){if(!net)return;const N=net;net=null;N.dead=true;(N.timers||[]).forEach(clearInterval);N.bus.end()}
/* Teams are on only while 4 or 6 people are in the room */
const teamsOn=N=>!!N.tm&&teamable(N.role==="host"?N.seats.length:N.names.length);
/* Host */
async function host(open,old){
  hang();mode="host";off="";const code=old?.code||[...crypto.getRandomValues(new Uint8Array(5))].map(x=>ABC[x%ABC.length]).join("");
  const N=net={role:"host",code,open,tm:!!old?.tm,seats:old?old.seats.map(s=>({...s,last:0})):[{name:me}],who:new Map(),rev:Date.now(),timers:[]};
  const info=()=>N.open&&N.bus.pub("info",{code,name:N.seats[0].name,n:N.seats.length,on:!!G});let lastInfo=0;
  N.bus=makeBus(()=>{if(net!==N)return;if(!V)lobby();info()});if(old){G=old.G;if(G){lastEv=G.ev.id;for(const i in seenPts)delete seenPts[i]}}G?refresh():lobby();awake();
  try{N.kp=await keys();N.topic=await topicOf(code)}catch{return home("This browser can't play online. Open the game from its web link.")}if(N.dead)return;
  const send=async(id,o)=>{const w=N.who.get(id);if(w){const m=await seal(w.a,o);if(!N.dead)N.bus.pub("g/"+id,{t:"e",...m})}};
  const away=()=>N.seats.filter((s,i)=>i&&G&&Date.now()-s.last>15000).map(s=>s.name);
  N.push=()=>{clock();const aw=away();off=aw.length?`${aw.join(" and ")} ${aw.length>1?"are":"is"} away. The computer is helping.`:"";N.seats.forEach((s,i)=>{if(i&&s.id)send(s.id,{t:"s",rev:++N.rev,ack:s.q||0,emos:N.emos.filter(x=>Date.now()-x.at<9000).map(({id,p,e})=>({id,p,e})),off:aw.filter(n=>n!==s.name).length?off:"",names:N.seats.map(x=>x.name),tm:teamsOn(N),v:G?timed(viewOf(G,i)):null,left:clk?clk.end-Date.now():0})});store({role:"host",code,open:N.open,tm:N.tm,G,seats:N.seats.map(({name,key})=>({name,key}))})};
  N.emos=[];N.relay=o=>{if(N.emos.some(x=>x.id===o.id))return;N.emos=[...N.emos.filter(x=>Date.now()-x.at<9000),{...o,at:Date.now()}].slice(-8);emote(o);N.tell({t:"emo",o})};
  N.tell=o=>N.seats.forEach((s,i)=>i&&s.id&&send(s.id,o));
  N.bus.on("ask",()=>{if(N.open&&Date.now()-lastInfo>900){lastInfo=Date.now();setTimeout(info,Math.random()*400)}});
  N.bus.on("h/"+N.topic,async d=>{if(net!==N||typeof d.id!=="string"||!/^[a-z0-9]{8,40}$/.test(d.id))return;
    if(d.t==="hi"&&typeof d.pub==="string"&&d.pub.length<200){let w=N.who.get(d.id);if(!w||w.pub!==d.pub){try{w={pub:d.pub,a:await secretWith(N.kp.k,d.pub)}}catch{return}if(N.who.size>60)N.who.delete(N.who.keys().next().value);N.who.set(d.id,w)}N.bus.pub("g/"+d.id,{t:"wel",pub:N.kp.pub});return}
    if(d.t!=="e")return;const w=N.who.get(d.id);if(!w){N.bus.pub("g/"+d.id,{t:"rehi"});return}let m;try{m=await unseal(w.a,d)}catch{return}if(net!==N||!m)return;let s=N.seats.find(x=>x.id===d.id);
    if(m.a==="join"&&typeof m.key==="string"&&m.key.length<60){
      if(!s){s=N.seats.find(x=>x.key&&x.key===m.key);if(s)s.id=d.id}
      if(!s){const no=G?"That game has already started.":N.seats.length>=MAX?"That room is full.":"";if(no)return send(d.id,{t:"no",no});let n=clean(m.name)||"Player",b=n,i=2;while(N.seats.some(x=>x.name===n))n=b.slice(0,11)+" "+i++;s={name:n,key:m.key,id:d.id,q:0};N.seats.push(s);snd("turn");if(!G)lobby();info()}
      s.last=Date.now();if(s.bye)s.bye=false;N.push();if(G)draw();return}
    if(!s){N.bus.pub("g/"+d.id,{t:"rehi"});return}const was=Date.now()-s.last>15000;s.last=Date.now();
    if(m.a==="bye"){s.last=0;if(!G){N.seats.splice(N.seats.indexOf(s),1);lobby();info()}N.push();if(G)draw()}
    if(m.a==="emo"){if(V&&typeof m.id==="string"&&m.id.length<30&&REACT.includes(m.e))N.relay({id:m.id,p:N.seats.indexOf(s),e:m.e});return}
    if(m.a==="move"&&G&&Number.isInteger(m.q)){if(m.q>(s.q||0)){s.q=m.q;const x=m.m||{};if(x.tid!==clk?.id)return N.push();act(G,N.seats.indexOf(s),{a:x.a,i:x.i,k:x.k,to:x.to});refresh()}else N.push()}else if(was&&G){N.push();draw()}});
  N.timers.push(setInterval(()=>{if(!G){const n=N.seats.length;N.seats=N.seats.filter((s,i)=>!i||Date.now()-s.last<22000);if(n!==N.seats.length){lobby();info()}}const o=off;N.push();if(o!==off&&G)draw();robots()},4000));
}
/* Guest */
async function join(code,key=rnd(12)){
  hang();mode="guest";off="";const N=net={role:"guest",code,key,id:rnd(10),names:[],q:0,rev:0,timers:[],t0:Date.now(),rx:0};N.bus=makeBus(()=>N.hello?.());lobby();awake();
  try{N.kp=await keys();N.topic=await topicOf(code)}catch{return home("This browser can't play online. Open the game from its web link.")}if(N.dead)return;
  const say=async o=>{if(!N.a)return;const m=await seal(N.a,o);if(!N.dead)N.bus.pub("h/"+N.topic,{t:"e",id:N.id,...m})};N.say=say;
  N.hello=()=>{if(!N.a)N.bus.pub("h/"+N.topic,{t:"hi",id:N.id,pub:N.kp.pub});else if(!N.in)say({a:"join",key,name:me})};
  N.bus.on("g/"+N.id,async d=>{if(net!==N)return;if(d.t==="rehi"){if(N.a){N.a=null;N.in=false;N.hello()}return}
    if(d.t==="wel"&&!N.a){try{N.a=await secretWith(N.kp.k,d.pub)}catch{return}return N.hello()}if(d.t!=="e"||!N.a)return;let m;try{m=await unseal(N.a,d)}catch{return}if(net!==N)return;N.rx=Date.now();
    if(m.t==="no")return home(m.no);if(m.t==="end")return home("The host closed the room.");if(m.t==="emo"){N.mine=N.mine.filter(x=>x.id!==m.o?.id);return emote(m.o)}
    if(m.t==="s"&&m.rev>N.rev){if(Array.isArray(m.emos)&&V)m.emos.forEach(o=>{N.mine=N.mine.filter(x=>x.id!==o?.id);emote(o)});N.rev=m.rev;N.in=true;N.names=m.names;N.tm=m.tm===true;if(N.move&&m.ack>=N.move.q)N.move=null;N.q=Math.max(N.q,m.ack);store({role:"guest",code,key});const j=JSON.stringify([m.v,m.off]);if(j===N.old&&V)return;N.old=j;off=m.off;if(m.v){if(m.v.tid!==myTid){myTid=m.v.tid;myEnd=Date.now()+(+m.left||0)}V=m.v;draw()}else{V=null;lobby()}}});
  N.mine=[];N.emo=o=>{N.mine.push({...o,at:Date.now()});say({a:"emo",id:o.id,e:o.e})};
  N.do=m=>{if(N.move)return;N.move={a:"move",q:++N.q,m};say(N.move)};
  N.hello();N.timers.push(setInterval(()=>{const now=Date.now();if(!N.in){N.hello();if(now-N.t0>16000&&!V){if(!N.bus.up()&&now-N.t0>40000)return home(NONET);if(N.bus.up()&&!N.slow){N.slow=true;off="No answer yet. Check the code, or ask the host to go back to the game. We'll keep trying.";lobby()}}}else{if(N.move)say(N.move);N.mine=N.mine.filter(x=>now-x.at<9000);N.mine.forEach(o=>say({a:"emo",id:o.id,e:o.e}))}
    if(N.rx&&now-N.rx>15000&&off!=="Waiting for the host's phone…"){off="Waiting for the host's phone…";N.old="";V?draw():lobby()}},1500),setInterval(()=>N.in&&say({a:"ping"}),5000));
}
/* Open rooms */
let found=new Map(),page=0;
function rooms(err=""){
  hang();mode="rooms";V=G=null;found=new Map();page=0;const N=net={role:"look",timers:[],t0:Date.now()};N.bus=makeBus(()=>{N.bus.pub("ask",{});});
  N.bus.on("info",d=>{if(!isCode(d.code)||!Number.isInteger(d.n)||d.n<1||d.n>MAX)return;if(found.size>60&&!found.has(d.code))return;found.set(d.code,{name:clean(d.name)||"Player",n:d.n,on:!!d.on,at:Date.now()});list()});
  N.timers.push(setInterval(()=>{N.bus.pub("ask",{});for(const[k,r]of found)if(Date.now()-r.at>14000)found.delete(k);list()},3500));roomsView(err);list();
}
/* Phones cut the connection while another app is open, so connect again on return */
let leftAt=0;function back(){if(!net)return;awake();const gone=leftAt&&(IOS||Date.now()-leftAt>800);leftAt=0;if(!gone)return net.bus.kick();if(net.role==="host"){net.seats.forEach(s=>s.last=Date.now());if(G&&!G.fin&&G.turn===0){clk=null;refresh()}}net.rx=net.rx?Date.now():0;net.bus.again()}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")back();else leftAt=Date.now()});addEventListener("pageshow",e=>{if(e.persisted){leftAt=leftAt||1;back()}});addEventListener("online",()=>net?.bus.kick());

