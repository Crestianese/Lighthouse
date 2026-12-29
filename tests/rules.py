"""Rules, cards and balance"""
from common import *
with browser() as b:
    g=page(b)
    for k,v in g.evaluate('''()=>{const o={},B="block",mk=(k,h,n=2)=>{const G=newGame([..."ABC"].slice(0,n));G.turn=0;G.pot=6;h.forEach((x,i)=>G.P[i].hand=[...x]);G.P[0].hand.unshift(k);act(G,0,{a:"play",i:0,k,to:1});return G},bl=(G,p)=>act(G,p,{a:"block"});
     for(let n=2;n<=MAX;n++){const G=newGame([..."ABCDEF"].slice(0,n)),L=newGame([..."ABCDEF"].slice(0,n),false),s=G.d.filter(k=>k==="storm").length;o["deck "+n+": size, Storm share and no Blocks on one phone"]=G.d.length===deckOf(n).all&&L.d.length===G.d.length&&!L.d.includes(B)&&Math.abs(s/G.d.length-.133)<.006}
     o["2 players: 60 cards, 8 Storms"]=deckOf(2).all===60&&DECK(2).storm===8;
     let G=mk("wave",[[],[]]);o["Wave"]=G.P[1].extra===2;G=mk("raft",[[],[]]);o["Raft saves half"]=G.P[0].pts===3&&G.pot===3;G=mk("stop",[[],[]]);o["Anchor ends the turn"]=G.turn===1&&G.P[0].pts===6;G=mk("seagull",[[],["lantern"]]);o["Seagull steals"]=G.P[0].hand.join()==="lantern"&&!G.P[1].hand.length;
     G=mk("wave",[[],[B]]);o["waits for a Block"]=!!G.pend;bl(G,1);o["Block"]=!G.pend&&!G.P[1].extra;G=mk("wave",[[B],[B]]);bl(G,1);bl(G,0);o["Block a Block"]=!G.pend&&G.P[1].extra===2;G=mk("wave",[[B],[B,B]]);bl(G,1);bl(G,0);bl(G,1);o["third Block"]=!G.pend&&!G.P[1].extra;
     G=mk("wave",[[],[B]]);act(G,1,{a:"pass"});o["let it happen"]=G.P[1].extra===2;G=mk("wave",[[],[B]]);act(G,1,{a:"time"});o["players can't skip the clock"]=!!G.pend;act(G,-1,{a:"time"});o["time runs out"]=G.P[1].extra===2;o["who holds a Block is secret"]=!("ask" in viewOf(mk("wave",[[],[B]]),0).pend);
     o["few Lanterns: at most 1 in the deck for every 4 Storms"]=[2,3,4,5,6].every(n=>DECK(n).lantern*4<=DECK(n).storm);
     G=newGame(["A","B","C"]);G.turn=G.start=0;o["who is next"]=nextOf(G)===1;G.P[1].out=true;o["next skips players who are out"]=nextOf(G)===2;G.turn=2;G.final=true;o["no next in the last turn"]=nextOf(G)===-1;
     G=newGame(["A","B"]);const V=viewOf(G,1-G.turn);o["rivals don't see the gems at risk"]=V.pot===null&&V.risk===0;
     G=newGame(["A","B"]);for(let i=0;i<3;i++){G.turn=0;G.danger=false;G.d.unshift("storm");act(G,0,{a:"draw"});act(G,0,{a:"hit"})}o["3 Storms without Lantern: out"]=G.P[0].out&&G.fin.w.join()==="1";return o}''').items():ok(k,v)
    for n,r in g.evaluate('''()=>[2,3,4,5,6].map(n=>{let err="",first=0,none=0,K=n===2?1200:500;for(let q=0;q<K&&!err;q++){const G=newGame([..."ABCDEF"].slice(0,n)),S=G.d.filter(k=>k==="storm").length,s0=G.turn,h=Array(n).fill(0);let seen=0,s=0;while(!G.fin){if(++s>6000){err="endless game";break}if(G.pend){const i=G.pend.ask[0];act(G,i,{a:wantsBlock(G,i)?"block":"pass"});continue}const p=G.turn,m=think(G,p),d=G.danger;if(G.P[p].out)err="an eliminated player moves";if(m.a==="hit")h[p]++;act(G,p,m);if(!d&&G.danger)seen++;if(seen+G.d.filter(k=>k==="storm").length!==S)err="Storms miscounted"}
       G.P.forEach((x,i)=>{if(x.light!==3-h[i]||x.out!==(h[i]===3))err="lives miscounted"});if(G.fin?.w.includes(s0))first++;if(G.fin?.why.startsWith("All"))none++}return [n,{err,first:first/K*n,none:none/K}]})'''):ok(f'{n} players, whole games',not r['err'] and .7<r['first']<1.3 and r['none']<.2,r)
done()
