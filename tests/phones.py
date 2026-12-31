"""Whole games between phones, coming back after leaving, reactions, Blocks and the clock"""
from common import *
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
def play(D,n=900,at={}):
    a=D[0];i=0
    while i<n and not a.evaluate('!!G.fin'):
        if i in at:at[i]()
        c=a.evaluate('clk.id');k=a.evaluate('G.pend?G.pend.ask[0]:G.turn');g=D[k];g.wait_for_function('c=>V&&V.tid===c&&!net?.move',arg=c,timeout=20000)
        g.evaluate('m=>move(m)',a.evaluate('G.pend?{a:Math.random()<.5?"block":"pass"}:think(G,G.turn)'));a.wait_for_function('c=>G.fin||clk.id!==c',arg=c,timeout=20000);i+=1
    for g in D[1:]:g.wait_for_function('V.fin',timeout=15000)
    return len({g.evaluate('JSON.stringify(V.P)') for g in D})==1
with browser() as b:
    with phones(b) as(dev,room):
        D,code=room(['Ana','<b>Ben','Cleo'],True);a,B,c=D
        def guest():B.reload();B.click('[data-a=resume]');B.wait_for_selector('.gm',timeout=15000);ok('a guest reloads and comes back',True)
        def boss():
            s=a.evaluate('JSON.stringify([G.d,G.P])');a.reload();a.click('[data-a=resume]');a.wait_for_selector('.gm');ok('the host reloads and the game goes on',a.evaluate('JSON.stringify([G.d,G.P])')==s);a.wait_for_function('net.seats.slice(1).every(s=>s.id)',timeout=20000)
        ok('3 phones, open room, whole game',play(D,at={6:guest,12:boss}))
        a.evaluate('fx.innerHTML="";fx.className=""');n=B.evaluate('REACT.length')
        for g in D:g.evaluate("window.LOG=[];new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>LOG.push(n.textContent)))).observe(fx2,{childList:true})")
        for g in(a,B):g.evaluate('REACT.forEach(e=>{const o={id:rnd(6),p:V.me,e};net.role==="host"?net.relay(o):(emote(o),net.emo(o))})');g.wait_for_timeout(900)
        ok('every reaction arrives, both ways',all(g.evaluate('LOG.length')==2*n for g in D),[g.evaluate('LOG.length') for g in D])
        D,_=room(['P%d'%i for i in range(6)]);ok('6 phones, whole game',play(D))
        D,_=room(['P%d'%i for i in range(4)],teams=True);ok('4 phones in teams, mixed partners',play(D) and all(g.evaluate('V.tm') for g in D));ok('everyone sees the same winner',len({g.evaluate('app.querySelector(".i h2").textContent') for g in D})==2 or a.evaluate('G.fin.w.length')==4)
    with phones(b,fast=True) as(dev,room):
        D,_=room(['Ana','Ben']);a,B=D
        def setup(js):a.evaluate('()=>{G.pend=null;G.danger=false;G.plays=0;G.min=1;G.drawn=0;G.pot=0;'+js+';clk=null;refresh()}');B.wait_for_timeout(250)
        setup('G.turn=1;G.d.unshift("shell")');a.wait_for_function('G.drawn===1',timeout=12000);ok('time out: a card is drawn',True);a.wait_for_function('G.turn===0',timeout=9000);ok('time out again: gems are kept',a.evaluate('G.P[1].pts')==1)
        setup('G.turn=0;G.P[1].hand=["block"];G.P[0].hand=["wave","block"]');a.evaluate('move({a:"play",i:0,k:"wave",to:1})');B.click('[data-a=block]');a.click('[data-a=block]');B.wait_for_function('!V.pend&&!net.move');ok('Block a Block between phones',a.evaluate('G.P[1].extra')==2)
        i=dev('Ida',UA);i.click('[data-a=solo]');i.wait_for_timeout(300);i.evaluate("window.old=AC;Object.defineProperty(document,'visibilityState',{get:()=>window.hid?'hidden':'visible',configurable:true});hid=true;document.dispatchEvent(new Event('visibilitychange'));hid=false;document.dispatchEvent(new Event('visibilitychange'))");i.evaluate('fx.innerHTML="";fx.className=""');i.tap('.i h2');i.wait_for_timeout(400);ok('iPhone: sound is back after leaving',i.evaluate('AC!==old&&AC.state==="running"'))
done()
