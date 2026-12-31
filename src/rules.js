/* ---------- Rules ---------- */
const HAND=99,PLAYS=2,bold=n=>n>=6?4:n>=4?2:0,goal=n=>[30,25,22,20,18][n-2];
/* Cards for 2, 3, 4, 5 and 6 players. The share of each card is the same, with about 1 Storm in every 7 or 8 cards */
const MAX=6,KIND=["storm","shell","pearl","anchor","lantern","block","stop","spyglass","compass","seagull","wave","raft"],COUNT=[[8,12,10,6,2,4,3,4,4,4,4,3],[11,16,14,8,2,5,5,6,5,6,6,4],[12,18,15,9,2,6,6,6,6,7,6,5],[14,21,17,10,2,7,7,8,8,8,7,6],[16,24,20,12,3,8,8,9,9,8,9,6]];
const DECK=(n,b=true)=>{const q=Object.fromEntries(KIND.map((k,i)=>[k,COUNT[n-2][i]]));if(!b){["spyglass","compass","raft"].forEach((k,i)=>q[k]+=Math.floor((q.block+2-i)/3));q.block=0}return q};
let EV=Date.now()%1e9;const event=(G,t,o)=>G.ev={id:++EV,t,...o};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Teams, for 4 or 6 players: every other seat is on the same team, and their gems count together */
const TEAMS=["Blue team","Orange team"],TGOAL={4:40,6:45},teamable=n=>n===4||n===6;
const same=(G,a,b)=>G.tm?a%2===b%2:a===b,score=(G,i)=>G.P.reduce((s,x,k)=>s+(same(G,i,k)?x.pts:0),0),goalOf=G=>G.tm?TGOAL[G.P.length]:goal(G.P.length);
/* Whose Lantern can stop the Storm: your own first, then a partner's. -1 if nobody has one */
const lamp=(G,p)=>G.P[p].hand.includes("lantern")?p:G.P.findIndex((x,i)=>i!==p&&same(G,i,p)&&!x.out&&x.hand.includes("lantern"));
function newGame(names,b=true,tm=false){
  const n=names.length,q=DECK(n,b),d=[];for(const k in q)for(let i=0;i<q[k];i++)d.push(k);mix(d);
  const P=names.map(name=>({name,light:3,pts:0,hand:["lantern"],out:false,extra:0,peek:[],note:""}));
  for(const p of P)while(p.hand.length<3){const i=d.findIndex(k=>C[k].t==="Action");p.hand.push(d.splice(i,1)[0])}
  const G={d,P,turn:0,start:0,final:false,gift:0,kept:0,pot:0,min:1,drawn:0,plays:0,danger:false,last:null,hid:-1,n:0,fin:null,pend:null,pub:"",tm:!!tm&&teamable(n)};
  G.turn=G.start=Math.floor(Math.random()*n);say(G,-1,"",`${P[G.turn].name} goes first. The deck has ${G.d.length} cards, and ${q.storm} are Storms.`);event(G,"start");return G;
}
const alive=G=>G.P.map((_,i)=>i).filter(i=>!G.P[i].out);
function say(G,p,mine,all){G.pub=all;G.P.forEach((x,i)=>x.note=i===p?mine:all)}
function best(G,why){const L=alive(G),sc=i=>score(G,i)*20+G.P.reduce((s,x,k)=>s+(same(G,i,k)?x.light:0),0),mx=Math.max(...L.map(sc));end(G,L.filter(i=>sc(i)===mx),why)}
function next(G){const from=G.turn;G.P[G.turn].peek=[];const gift=G.gift;G.gift=0;let round=false;do{G.turn=(G.turn+1)%G.P.length;if(G.turn===G.start)round=true}while(G.P[G.turn].out);
  if(round&&G.final)return best(G,"The last round is over.");const j=G.P[G.turn];G.drawn=G.plays=G.kept=0;G.pot=gift;G.min=1+j.extra;j.extra=0;
  if(gift){G.found={p:G.turn,v:gift,id:++EV,a:same(G,from,G.turn)};j.note+=` You picked up ${gm(gift)} that ${G.P[from].name} lost!`}
  if(G.P.every(x=>x===j||x.out||x.pts>j.pts)&&!(G.tm&&score(G,G.turn)>=score(G,G.turn+1))&&j.hand.length<HAND){const i=G.d.findIndex(k=>C[k].t==="Action");if(i>=0){const k=G.d.splice(i,1)[0];j.hand.push(k);G.free={p:G.turn,k,id:++EV};j.note+=` You're last, so you get a free ${C[k].n}.`}}}
function bank(G){const j=G.P[G.turn],b=G.pot+(G.pot?bold(G.drawn):0);j.pts+=b;G.pot=0;return b}
function end(G,w,why){if(G.tm)w=G.P.map((_,i)=>i).filter(i=>w.some(k=>same(G,i,k)));G.fin={w,why};G.danger=false;event(G,"win",{w})}
const rivals=(G,p,k)=>alive(G).filter(i=>!same(G,i,p)&&(k!=="seagull"||G.P[i].hand.length));
const canPlay=(G,p,k)=>!G.fin&&!G.pend&&!(k==="stop"&&G.drawn>=G.min)&&!G.danger&&G.turn===p&&G.plays<PLAYS&&C[k].t==="Action"&&!(k==="seagull"&&!rivals(G,p,k).length)&&!(k==="compass"&&G.d.length<2)&&!(k==="raft"&&G.pot<2);
function act(G,p,m){
  if(G.fin||!m)return;
  if(G.pend){const q=G.pend;if(m.a==="time"&&p===-1)return settle(G,q);if(!q.ask.includes(p))return;
    if(m.a==="block"){const j=G.P[p],i=j.hand.indexOf("block");if(i<0)return;j.hand.splice(i,1);G.n++;G.last="block";G.hid=-1;const c=q.n?"Block":C[q.k].n,to=q.n?q.by:q.p;event(G,"block",{p,to,k:q.n?"block":q.k});
      say(G,p,`You blocked ${G.P[to].name}'s ${c}!`,`${j.name} blocked ${G.P[to].name}'s ${c}!`);G.P[to].note=`${j.name} blocked your ${c}!`;
      q.n++;q.by=p;q.id=++EV;q.ask=alive(G).filter(i=>!same(G,i,p)&&G.P[i].hand.includes("block"));if(!q.ask.length)settle(G,q);return}
    if(m.a==="pass"){q.ask=q.ask.filter(i=>i!==p);if(!q.ask.length)settle(G,q)}return}
  if(p!==G.turn)return;const j=G.P[p],N=j.name;
  if(m.a==="draw"&&!G.danger){
    const k=G.d.shift();G.drawn++;G.n++;G.last=k;G.hid=k==="storm"?-1:p;j.peek.shift();
    event(G,k==="storm"?"storm":"draw",{p});if(k==="storm"){G.danger=true;{const l=lamp(G,p);say(G,p,l<0?"You drew a Storm, and you have no Lantern.":l===p?"You drew a Storm! Block it with your Lantern?":`You drew a Storm! ${G.P[l].name} can save you with a Lantern.`,`${N} hit a Storm!`)}return}
    if(C[k].v){G.pot+=C[k].v;say(G,p,`You found ${C[k].n.toLowerCase()}!`,`${N} drew a card.`);
      if(!G.d.some(x=>C[x].v)){bank(G);best(G,"All the gems have been found.")}}
    else if(j.hand.length>=HAND)say(G,p,`Your hand is full, so the ${C[k].n} is lost.`,`${N} drew a card.`);
    else{j.hand.push(k);G.kept++;say(G,p,`You got a card: ${C[k].n}.`,`${N} drew a card.`)}
  }else if((m.a==="shield"||m.a==="hit")&&G.danger){
    const l=lamp(G,p);if(m.a==="shield"&&l<0)return;
    G.danger=false;
    if(m.a==="shield"){const L=G.P[l];event(G,"shield",{p,by:l});L.hand.splice(L.hand.indexOf("lantern"),1);if(l===p)say(G,p,"Your Lantern blocked the Storm!",`${N} blocked a Storm with a Lantern.`);else{say(G,p,`${L.name} saved you with a Lantern!`,`${L.name} saved ${N} with a Lantern.`);L.note=`Your Lantern saved ${N}!`}}
    else{event(G,"hit",{p,w:j.light===1});const lost=G.pot;j.light--;G.gift=Math.floor(lost/2);G.pot=0;
      if(j.light)say(G,p,`You lost 1 life and ${gm(lost)}.`,`${N} lost 1 life and the gems at risk.`);
      else{j.out=true;j.hand=[];j.peek=[];say(G,p,"You have no lives left. You're out!",`${N} has no lives left and is out!`);const L=alive(G);if(L.every(i=>same(G,i,L[0])))return end(G,L,G.tm?`The ${TEAMS[p%2]} has no lives left.`:`${N} has no lives left.`)}next(G)}
  }else if(m.a==="save"&&!G.danger&&G.drawn>=G.min){
    const x=G.pot?bold(G.drawn):0,b=bank(G);const how=x?`: ${b-x} + ${x} bonus for drawing ${G.drawn} cards`:"";event(G,"save",{p,v:b,b:x});say(G,p,`You kept ${gm(b)}${how}.`,`${N} kept ${gm(b)}${how}.`);
    reach(G,j);next(G)
  }else if(m.a==="play"){
    const k=j.hand[m.i];if(!k||k!==m.k||!canPlay(G,p,k))return;const need=k==="seagull"||k==="wave",r=G.P[m.to];
    if(need&&!rivals(G,p,k).includes(m.to))return;
    j.hand.splice(m.i,1);G.plays++;G.n++;G.last=k;G.hid=-1;const q={id:++EV,p,k,to:need?m.to:null,n:0,by:-1,ask:alive(G).filter(i=>!same(G,i,p)&&G.P[i].hand.includes("block"))};
    if(q.ask.length){G.pend=q;event(G,"ask",{p,k,to:q.to});say(G,p,`You play ${C[k].n}. Will anyone block it?`,`${N} plays ${C[k].n}${need?" on "+r.name:""}.`);if(need)r.note=`${N} plays ${C[k].n} on you!`;return}
    fire(G,q)
  }
}
/* An action card takes effect, unless a rival blocked it */
function settle(G,q){G.pend=null;if(q.n%2)return;fire(G,q);if(q.n&&!G.fin)G.P.forEach(x=>x.note="The Block was blocked! "+x.note)}
function fire(G,{p,k,to,n}){
  const j=G.P[p],N=j.name,r=G.P[to];event(G,"play",{p,k,to,back:n>0});G.last=k;G.hid=-1;{
    if(k==="stop"){const b=bank(G);say(G,p,b?`You dropped anchor and kept ${gm(b)}.`:"You dropped anchor. No draw this turn!",`${N} dropped anchor and ended the turn.`);reach(G,j);return next(G)}
    if(k==="spyglass"){j.peek=G.d.slice(0,2);say(G,p,"You looked ahead.",`${N} used a Spyglass.`)}
    if(k==="compass"){G.d.push(G.d.shift());j.peek.shift();say(G,p,"The next card went to the bottom.",`${N} used a Compass.`)}
    if(k==="raft"){const b=Math.ceil(G.pot/2);j.pts+=b;G.pot-=b;say(G,p,`${gm(b)} safe! You can keep drawing.`,`${N} made ${gm(b)} safe with a Raft.`);reach(G,j)}
    if(k==="wave"){r.extra+=2;say(G,p,`${r.name} must draw 2 extra cards.`,`${N} sent a Wave at ${r.name}.`);r.note=`${N} sent you a Wave! Draw at least ${1+r.extra} cards.`}
    if(k==="seagull"&&r.hand.length){const x=r.hand.splice(Math.floor(Math.random()*r.hand.length),1)[0];j.hand.push(x);say(G,p,`You stole a ${C[x].n}.`,`${N} stole a card from ${r.name}.`);r.note=`${N} stole your ${C[x].n}.`}
  }
}
function reach(G,j){if(score(G,G.P.indexOf(j))>=goalOf(G)&&!G.final){G.final=true;G.pub+=" Last round!";G.P.forEach(x=>x.note+=" Last round!")}}
/* Who plays after this turn. -1 when the game ends with this turn */
function nextOf(G){if(G.fin)return -1;let i=G.turn,round=false;do{i=(i+1)%G.P.length;if(i===G.start)round=true}while(G.P[i].out);return round&&G.final?-1:i}
/* What one player is allowed to see */
const viewOf=(G,p)=>({me:p,turn:G.turn,pot:p===G.turn||G.fin?G.pot:null,min:G.min,pend:G.pend&&{id:G.pend.id,p:G.pend.p,k:G.pend.k,to:G.pend.to,n:G.pend.n,by:G.pend.by,can:G.pend.ask.includes(p)},drawn:G.drawn,plays:G.plays,danger:G.danger,n:G.n,ev:G.ev,fin:G.fin,final:G.final,left:G.d.length,storms:G.d.filter(k=>k==="storm").length,risk:p===G.turn&&G.d.length?Math.round(100*G.d.filter(k=>k==="storm").length/G.d.length):0,goal:goalOf(G),tm:G.tm,lamp:G.danger&&p===G.turn?lamp(G,p):-1,
  last:G.hid>=0&&G.hid!==p?"back":G.last,hand:G.P[p].hand.map(k=>({k,ok:canPlay(G,p,k),to:canPlay(G,p,k)?rivals(G,p,k):[]})),peek:G.P[p].peek,next:nextOf(G),found:G.found?.p===p?{v:G.found.v,id:G.found.id,a:G.found.a}:null,free:G.free?.p===p?{k:G.free.k,id:G.free.id}:null,note:G.P[p].note,
  P:G.P.map((x,i)=>({name:x.name,light:x.light,out:x.out,pts:x.pts,cards:x.hand.length-(i===G.turn&&i!==p&&!G.fin?Math.min(G.kept,x.hand.length):0)}))});

const deckOf=n=>{const q=DECK(n),all=Object.values(q).reduce((a,b)=>a+b)-2*n;return{q,all,act:Object.keys(q).filter(k=>C[k].t==="Action").reduce((a,k)=>a+q[k],0)-2*n}};

