/* ---------- Animations ---------- */
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches,fx=$("fx"),fx2=$("fx2");let fxT=0,lastEv=null,wasOn=false;const seenPts={};
function show(html,ms,c=""){clearTimeout(fxT);fx.className=c;fx.innerHTML=html;fxT=setTimeout(()=>{fx.innerHTML="";fx.className=""},ms)}
const shake=()=>{if(!calm())app.animate([0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}px)`})),{duration:380})};
function versus(P,tm){const n=P.length;
  show(`<div class="vs" style="--p:${n}">${(tm?[...P.keys()].sort((a,b)=>a%2-b%2):[...P.keys()]).map((i,k)=>[P[i],i,k]).map(([p,i,k])=>`<div class="bd ${(tm?i:k)%2?"rt":""}" style="background:${INKS[tm?i%2:i]};--h:${COL[tm?i%2:i]};flex:1"><span class="ray"></span>${who(i)}<b>${esc(p.name)}</b></div>`).join("")}<div class="vv" style="top:${100*Math.floor(n/2)/n}%${n>4?";scale:.75":""}">VS</div><p class="dk">${deckOf(n).all} cards in the deck, ${deckOf(n).q.storm} Storms</p></div>`,3000,"tapme");snd("start")}
function confetti(){if(calm())return;const c=document.createElement("canvas"),w=c.width=innerWidth,h=c.height=innerHeight,x=c.getContext("2d"),t0=performance.now();c.className="cf";fx.append(c);
  const B=Array.from({length:130},(_,i)=>({x:w*(i%2?.05:.95),y:h*.75,u:(i%2?1:-1)*(1+Math.random()*7)*w/420,v:-(7+Math.random()*13)*h/800,r:Math.random()*6,s:5+Math.random()*8,c:[...COL,"#fff"][i%5],d:Math.random()*500}));
  (function f(now){if(!c.isConnected)return;const t=now-t0;x.clearRect(0,0,w,h);for(const b of B){if(t<b.d)continue;b.x+=b.u;b.y+=b.v;b.v+=.3*h/800;b.u*=.985;b.r+=.12;x.save();x.translate(b.x,b.y);x.rotate(b.r);x.scale(1,Math.cos(b.r*2));x.fillStyle=b.c;x.fillRect(-b.s/2,-b.s/2,b.s,b.s*.6);x.restore()}requestAnimationFrame(f)})(t0)}
const TXT={wave:"Draw 2 more!",seagull:"Card stolen!",spyglass:"Peek!",compass:"New course!",oil:"+1 life!",stop:"Turn over!",raft:"Half is safe!"};
/* Only the player who used the Spyglass sees this: the cards leave the deck, turn over, and go back */
function peekShow(a){
  show(`<div class="pk"><b>${a.length>1?"Next 2 cards":"Next card"}</b><div class="pr">${a.map((k,i)=>`<div class="pc" style="--i:${i}"><div class="in"><div>${BACK}</div><div class="fc2">${card(k)}</div></div><i>${i?"Then":"First"}</i></div>`).join("")}</div><p>Tap to put them back</p></div>`,5200,"tapme");
  a.forEach((k,i)=>setTimeout(()=>{if(fx.querySelector(".pk"))snd(k==="storm"?"hit":C[k].v?"t"+C[k].v:"draw")},750+i*450))}
function play(ev,P,v){
  if(!ev||ev.id===lastEv)return;const first=lastEv===null;lastEv=ev.id;if(first&&ev.t!=="start")return;
  const N=i=>esc(P[i].name),me=v?.me,k=ev.k;
  if(ev.t==="start")return versus(P,v?v.tm:G?.tm);
  if(ev.t==="draw"){const c=v&&v.last!=="back"&&C[v.last]?.v;return snd(c?"t"+c:"draw")}
  if(ev.t==="storm"){snd("storm");shake();return show('<div class="fl"></div><svg class="bolt" viewBox="0 0 60 120"><path d="M36 0 6 66h20L16 120 56 46H34L48 0z" fill="#ffc93c"/></svg>',900)}
  if(ev.t==="shield"){snd("shield");return show(ev.by!==undefined&&ev.by!==ev.p?`<div class="duel solo"><div class="ro2"><div class="gl">${who(ev.p)}</div><div>${who(ev.by,"hop")}</div></div><b>Saved by ${N(ev.by)}!</b></div>`:`<div class="duel solo"><div class="gl">${who(ev.p)}</div><b>Blocked!</b></div>`,ev.by!==undefined&&ev.by!==ev.p?1900:1300)}
  if(ev.t==="hit"){snd("hit");shake();return show(`<div class="duel solo">${who(ev.p,"ouch")}<b class="bad">${ev.w?"Out!":"-1 life"}</b></div>`,1400)}
  if(ev.t==="save"){snd(ev.b?"bold":ev.v?"save":"draw");return ev.v?show(`<div class="duel solo">${who(ev.p,"hop")}<b>+${ev.v-ev.b} ${ev.v-ev.b===1?"gem":"gems"}</b>${ev.b?`<b class="bn">+${+ev.b} bonus</b>`:""}</div>`,ev.b?2000:1300):0}
  if(ev.t==="ask")return snd(v?.pend?.can?"turn":"draw");
  if(ev.t==="block"){snd("shield");return show(`<div class="duel"><div class="ro2"><div class="a">${who(ev.p,"hop")}<i>${N(ev.p)}</i></div><div class="a">${who(ev.to,"ouch")}<i>${N(ev.to)}</i></div><div class="cd wall">${card("block")}</div></div><b class="pop">${C[k].n} blocked!</b></div>`,1700)}
  if(ev.t==="play"){snd(k);if(k==="spyglass"&&ev.p===me&&v?.peek.length)return peekShow(v.peek);if(ev.back)setTimeout(()=>snd("shield"),250);const say=(ev.back?"Block blocked! ":"")+TXT[k];return ev.to==null?show(`<div class="duel solo"><div class="ro2">${who(ev.p,"hop")}<div class="cd">${card(k)}</div></div><b>${say}</b></div>`,ev.back?2000:1300):
    show(`<div class="duel"><div class="ro2"><div class="a">${who(ev.p,"lunge")}<i>${N(ev.p)}</i></div><div class="a">${who(ev.to,"flip ouch late")}<i>${N(ev.to)}</i></div><div class="cd fly">${card(k)}</div></div><b class="pop">${say}</b></div>`,ev.back?2200:1600)}
  if(ev.t==="win"){const mine=mode==="local"||ev.w.includes(me);snd(mine?"win":"lose");show(`<div class="win"><span class="beam"></span><div class="ro2">${ev.w.map(i=>`<div class="a">${who(i,"champ")}<i>${N(i)}</i></div>`).join("")}</div><b>${mine&&!(v?.tm&&mode==="local")?"Victory!":(v?.tm?ev.w.length===P.length?"It's a tie!":TEAMS[ev.w[0]%2]+" wins!":ev.w.map(N).join(" and ")+(ev.w.length>1?" win!":" wins!"))}</b></div>`,mine?4600:3000,"tapme");if(mine)confetti()}
}
const bar=(x,i,goal,pot=0)=>`<div class="pb" role="progressbar" aria-label="${esc(x.name)}'s points" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(goal,x.pts)}"><i data-bar="${i}" style="width:${Math.min(100,100*x.pts/goal)}%;background:${COL[V?.tm?i%2:i]}"></i>${pot?`<u style="width:${Math.min(100-Math.min(100,100*x.pts/goal),100*pot/goal)}%;background-color:${COL[V?.tm?i%2:i]}"></u>`:""}</div>`;
function bars(v){v.P.forEach((x,i)=>{const e=app.querySelector(`[data-bar="${i}"]`),n=tsum(v,i),o=seenPts[i]??n,w=p=>Math.min(100,100*p/v.goal)+"%";if(e&&o!==n&&!calm())e.animate([{width:w(o)},{width:w(n)}],{duration:700,easing:"ease-out"});seenPts[i]=n});}
fx.onclick=()=>{if(fx.className==="tapme"){clearTimeout(fxT);fx.innerHTML="";fx.className=""}};
for(const t of["touchend","pointerup","click","keydown"])addEventListener(t,wake,true);
document.addEventListener("visibilitychange",()=>{if(!AC)return;if(document.visibilityState==="visible")wake();else{stale=true;AC.suspend().catch(()=>{})}});

