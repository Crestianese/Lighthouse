/* ---------- Clock: every move has its own time ---------- */
const MOVE=30000,BLOCK=12000;let clk=null,clkT=0,myTid="",myEnd=0,tickId="",ticks=[];
function clock(){
  if(!G||G.fin){clearTimeout(clkT);clk=null;return}const key=[G.turn,G.n,G.drawn,G.plays,G.danger,G.pend?.id||0].join();if(clk?.key===key)return;
  const tot=G.pend?BLOCK:MOVE,wait=G.ev.t==="start"?3000:0;clk={key,id:rnd(5),tot,end:Date.now()+tot+wait};clearTimeout(clkT);clkT=setTimeout(timeUp,tot+wait+(mode==="host"?700:0))
}
const timed=v=>{v.tid=clk?.id||"";v.tot=clk?.tot||0;return v};
function timeUp(){
  if(!G||G.fin||!clk||mode==="guest"||!mode)return;
  if(mode!=="host"&&($("dl").open||$("tg").open||document.visibilityState!=="visible")){clkT=setTimeout(()=>{if(!clk)return;if($("dl").open||$("tg").open||document.visibilityState!=="visible")return timeUp();clk=null;refresh()},700);return}
  if($("tg").open)$("tg").close();const p=G.turn;
  if(G.pend)act(G,-1,{a:"time"});
  else{act(G,p,{a:G.danger?lamp(G,p)>=0?"shield":"hit":G.drawn<G.min?"draw":"save"});G.P[p].note="Time's up! "+G.P[p].note}
  sel=-1;if(mode==="local"&&G.turn!==p&&!G.fin){clk=null;clearTimeout(clkT);cover()}else refresh()
}
const clockBar=(v,c)=>v.tid?`<span class="${c}"><i style="animation-duration:${v.tot}ms;animation-delay:${Math.round(Math.max(0,myEnd-Date.now())-v.tot)}ms"></i></span>`:"";
function ticking(v,mine){if(v.tid===tickId)return;tickId=v.tid;ticks.forEach(clearTimeout);ticks=mine&&v.tid?[5,4,3,2,1].map(s=>setTimeout(()=>{if(V?.tid===v.tid)snd("tick")},Math.max(0,myEnd-Date.now()-s*1000))):[]}
/* ---------- Moves ---------- */
function refresh(){clock();if(clk){myTid=clk.id;myEnd=clk.end}if(mode==="local"){V=timed(viewOf(G,G.turn));draw()}else if(mode==="solo"||mode==="host"){V=timed(viewOf(G,0));draw();if(mode==="host")net.push?.();referee();robots()}}
function move(m){sel=-1;if(mode==="guest"){net.do({...m,tid:V.tid});return draw()}const was=G.turn;act(G,mode==="local"?G.turn:0,m);if(mode==="local"&&G.turn!==was&&!G.fin){clk=null;clearTimeout(clkT);cover()}else refresh()}
function think(G,p){const j=G.P[p],know=j.peek[0];if(G.danger)return{a:lamp(G,p)>=0?"shield":"hit"};const need=goalOf(G)-score(G,p),lim=Math.max(1,Math.min(j.light>1?5:3,need));
  const i=j.hand.findIndex(k=>canPlay(G,p,k)&&(k==="compass"?know==="storm":k==="raft"?G.pot>=4:k==="stop"?know==="storm"||G.min-G.drawn>1||j.light===1&&G.drawn===0:k==="spyglass"?G.pot>=2:true));if(i>=0){const k=j.hand[i],R=rivals(G,p,k).sort((a,b)=>G.P[b].pts-G.P[a].pts);return{a:"play",i,k,to:R[0]}}return G.drawn>=G.min&&(G.pot>=lim||know==="storm")?{a:"save"}:{a:"draw"}}
/* The computer decides if it blocks; people have the time on the clock */
const wantsBlock=(G,i)=>G.pend.n?(G.pend.n%2?same(G,G.pend.p,i):G.pend.to!==null&&same(G,G.pend.to,i))?Math.random()<.75:Math.random()<.08:G.pend.to===i||G.pend.k==="raft"&&G.pot>=5||Math.random()<.2;
let refId=0;function referee(){if(!G||!G.pend||G.fin){refId=0;return}if(refId===G.pend.id)return;const id=refId=G.pend.id;
  const go=(p,a)=>{if(G?.pend?.id===id&&(mode==="solo"||mode==="host")){act(G,p,{a});refresh()}};
  G.pend.ask.forEach(i=>{if(i&&(mode==="solo"||Date.now()-(net?.seats?.[i]?.last||0)>15000))setTimeout(()=>{if(G?.pend?.id===id)go(i,wantsBlock(G,i)?"block":"pass")},1300)})}
let botT=0;function robots(){clearTimeout(botT);if(!G||G.fin||G.pend)return;const s=net?.seats?.[G.turn],bot=mode==="solo"?G.turn!==0:mode==="host"&&G.turn>0&&Date.now()-(s?.last||0)>25000;if(!bot)return;
  botT=setTimeout(()=>{if(!G||G.fin||G.pend)return;act(G,G.turn,think(G,G.turn));refresh()},G.ev.t==="start"?3000:G.ev.t==="draw"?1100:1700)}
const shown=new Set();let lane=0;
function emote(o){if(!o||typeof o.id!=="string"||!REACT.includes(o.e)||!V||!V.P[o.p]||shown.has(o.id))return;shown.add(o.id);if(shown.size>200)shown.delete(shown.values().next().value);snd("tap");
  const d=document.createElement("div");d.className="emo";d.style.left=[50,21,79][lane++%3]+"%";d.innerHTML=`<span>${emoji(o.e)}</span>${who(o.p)}<b>${esc(V.P[o.p].name)}${V.fin&&!V.fin.w.includes(o.p)?` → ${V.tm?V.fin.w.length===V.P.length?"everyone":TEAMS[V.fin.w[0]%2]:esc(V.fin.w.map(i=>V.P[i].name).join(", "))}`:""}</b>`;fx2.append(d);while(fx2.children.length>6)fx2.firstChild.remove();setTimeout(()=>d.remove(),2600)}
const fresh=(n,tm=false)=>{wipe();refId=0;clk=null;seen=-1;G=newGame(n,mode!=="local",tm)};
app.onclick=e=>{const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;const a=b.dataset.a,er=t=>{const x=app.querySelector(".er");if(x)x.textContent=t};if(a!=="sound"&&a!=="emo")snd("tap");setName();
  const named=()=>{if(me)return true;er("Enter your name first.");$("nm")?.focus();return false};
  switch(a){
  case"sound":sound();b.innerHTML=ICON();b.setAttribute("aria-pressed",!quiet);snd("t1");return;case"help":return help(0);case"home":if(mode==="host"||mode==="guest")store(null);return home();
  case"rooms":return rooms();case"make":return makeView();case"local":return localView();case"more":page++;return list();
  case"open":case"private":if(named())host(a==="open");return;case"go":if(named())join(b.dataset.c);return;
  case"code":{const c=$("cd").value.toUpperCase().replace(/[^A-Z0-9]/g,"");if(!named())return;if(!isCode(c)){er("A room code has 5 letters or numbers.");return $("cd").focus()}return join(c)}
  case"resume":{const s=stored();if(!s)return home("That room has expired.");me=me||s.seats?.[0].name||"Player";return s.role==="host"?host(s.open,s):join(s.code,s.key)}
  case"solo":mode="solo";fresh([me||"You","Robo Gull"]);return refresh();
  case"team":mode="solo";fresh([me||"You","Seal","Crab","Whale"],true);return refresh();
  case"tm":net.tm=!teamsOn(net);lobby();net.push?.();return;case"mix":net.seats.splice(1,0,net.seats.pop());lobby();net.push?.();return;
  case"golocal":case"golocalT":{const n=[0,1,2,3,4,5].map(i=>clean($("p"+i).value)).filter(Boolean);if(n.length<2||new Set(n).size<n.length){$("le").textContent=n.length<2?"Type at least 2 names.":"Use a different name for each player.";return}if(a==="golocalT"&&!teamable(n.length)){$("le").textContent="Teams need 4 or 6 names.";return}mode="local";fresh(n,a==="golocalT");return cover()}
  case"ready":return refresh();case"start":fresh(net.seats.map(s=>s.name),teamsOn(net));return refresh();case"again":{const n=G.P.map(p=>p.name);fresh(n,G.tm);return mode==="local"?cover():refresh()}
  case"leave":if(V?.fin||Date.now()-sure<4000){if(mode==="host"||mode==="guest")store(null);return home()}sure=Date.now();b.textContent="Leave?";b.classList.add("sure");setTimeout(()=>{if(b.isConnected){b.textContent="✕";b.classList.remove("sure")}},4000);return;
  case"share":return navigator.share({title:"Lighthouse Storm",text:"Join my room: "+net.code,url:location.href.split("#")[0]+"#"+net.code}).catch(()=>{});
  case"peek":return peekShow(V.peek);case"face":emoOn=!emoOn;return draw();
  case"emo":{const o={id:rnd(6),p:V.me,e:b.dataset.e};if(mode==="guest"){emote(o);net.emo(o)}else if(mode==="host")net.relay(o);else emote(o);return}
  case"sel":{const i=+b.dataset.i;sel=sel===i?-1:i;emoOn=false;return draw()}
  case"play":{const x=V.hand[sel],m={a:"play",i:sel,k:x.k};if(x.k!=="seagull"&&x.k!=="wave")return move(m);if(x.to.length===1)return move({...m,to:x.to[0]});
    $("tb").innerHTML=x.to.map(t=>`<button class="big" data-t="${t}">${esc(V.P[t].name)}</button>`).join("")+'<button class="s">Cancel</button>';$("tb").onclick=q=>{const z=q.target.closest("button");if(!z)return;$("tg").close();if(z.dataset.t)move({...m,to:+z.dataset.t})};return $("tg").showModal()}
  case"draw":case"save":case"shield":case"hit":case"block":case"pass":return move({a})}
};
