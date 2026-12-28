"""Everything fits, on every screen, without scrolling"""
from common import *
OV='''()=>{const R=[],W=innerWidth,H=innerHeight,root=document.querySelector('dialog[open]')||app,d=document.documentElement;if(d.scrollHeight>H+1||d.scrollWidth>W+1)R.push('page scrolls');
for(const e of root.querySelectorAll('button,p,h1,h2,b,input,td,.tab,.hand')){if(e.closest('svg'))continue;const r=e.getBoundingClientRect();if(r.width&&r.height&&(r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1))R.push('outside: '+(e.id||e.textContent.slice(0,20)||e.className))}
const B=[...root.querySelectorAll('button')].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].height);for(const[a,p]of B)for(const[b,q]of B)if(a!==b&&p.left<q.right-2&&q.left<p.right-2&&p.top<q.bottom-2&&q.top<p.bottom-2)R.push('overlap: '+a.textContent.slice(0,12));
for(const q of['.gm','.i','#pg','.st']){const e=root.querySelector(q);if(e&&e.scrollHeight>e.clientHeight+12)R.push('too full: '+q+' '+(e.scrollHeight-e.clientHeight))}return [...new Set(R)].slice(0,4)}'''
with browser() as b:
    for w,h in[(360,560),(390,844),(740,340),(1280,720)]:
        g=page(b,w,h);E=[]
        def ck(n):
            g.wait_for_timeout(40);r=g.evaluate(OV)
            if r:E.append((n,r))
            if os.environ.get('SHOTS'):g.screenshot(path=f"{os.environ['SHOTS']}/{w}_{n}.png")
        ck('home');g.evaluate("rooms();[...'ABCDEFG'].forEach((c,i)=>found.set('AAAA'+c,{name:'Wwwwwwwwwwwwww',n:1+i%6,on:i==5,at:Date.now()+1e6}));list()");ck('rooms');g.evaluate('makeView()');ck('make');g.evaluate('localView()');ck('local')
        g.evaluate("hang();mode='host';net={role:'host',code:'WMWMW',open:true,seats:[1,2,3,4,5,6].map(i=>({name:'Wwwwwwwwwwww'+i})),bus:{up:()=>true,end(){}},timers:[]};lobby()");ck('lobby')
        for n in(2,4,6):
            g.evaluate('''n=>{net=null;mode="local";fresh(["Wwwwwwwwwwwwww","Leo","Alejandrinaaa","Tomas Alberto","Marilena","Bartholomew"].slice(0,n));lastEv=G.ev.id;const p=G.turn;G.P[p].hand=Object.keys(C).filter(k=>!C[k].v&&k!=="storm").flatMap(k=>[k,k]);G.pot=12;G.drawn=5;G.P[p].pts=9;G.P[p].note="You picked up 3 gems! You're last, so you get a free Spyglass. Last round!";refresh()}''',n);ck(f'game{n}')
            ok_all=g.evaluate("[...document.querySelectorAll('.hand button')].reduce((s,e)=>s+ +(e.querySelector('em')?.textContent.slice(1)||1),0)===V.hand.length")
            if not ok_all:E.append((f'game{n}','some cards are hidden'))
            g.evaluate('G.danger=true;G.last="storm";sel=-1;refresh()');ck(f'storm{n}')
            g.evaluate('''mode="host";V=viewOf(G,(G.turn+1)%G.P.length);V.danger=false;V.pend={id:1,p:G.turn,k:"spyglass",to:V.me,can:true,n:1,by:G.turn};V.note="Alejandrinaaa plays Spyglass on you!";draw()''');ck(f'block{n}')
            g.evaluate('mode="local";G.danger=false;G.fin={w:[0],why:"The last round is over."};event(G,"end",{});lastEv=G.ev.id;refresh()');ck(f'end{n}')
        g.evaluate("mode=''")
        for i in range(g.evaluate('HELP.length')):g.evaluate('i=>help(i)',i);g.wait_for_timeout(60);ck(f'help{i}')
        ok(f'{w}x{h}',not E,E[:6]);g.close()
done()
