"""Reads the rules straight from ../index.html, and compares them with the ones the video was made with.
   python3 datos.py --check   exit code 1 and a list of differences when the video is out of date
   python3 datos.py DIR       writes DIR/datos.json and DIR/guion_final.json for the render"""
import json,os,sys
from playwright.sync_api import sync_playwright
A=os.path.dirname(os.path.abspath(__file__))
def leer():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None);g=b.new_page();g.add_init_script('window.BROKERS=[]');g.goto('file://'+os.path.dirname(A)+'/index.html')
        return g.evaluate('''()=>{const G=newGame(["A","B"]),T=G.d.filter(k=>k==="storm").length;return {maximo:MAX,meta:[2,3,4,5,6].map(goal),equipos:[4,6].map(n=>TGOAL[n]),vidas:G.P[0].light,mazo:[2,3,4,5,6].map(n=>deckOf(n).all),tormentas:[2,3,4,5,6].map(n=>DECK(n).storm),riesgo:Math.round(100*T/G.d.length),mano_inicial:G.P[0].hand.length,limite_mano:HAND,acciones_por_turno:PLAYS,premio:[4,6].map(bold),jugada:MOVE/1000,bloqueo:BLOCK/1000,cartas:Object.fromEntries(Object.entries(C).map(([k,c])=>[k,c.n+": "+c.d]))}}''')
def palabras(n):
    U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();D='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
    return U[n] if n<20 else D[n//10]+('-'+U[n%10] if n%10 else '') if n<100 else str(n)
d=leer();viejo=A+'/datos_video.json'
if '--check' in sys.argv:
    v=json.load(open(viejo)) if os.path.exists(viejo) else {};a=[]
    for k in sorted(set(d)|set(v)):
        x,y=v.get(k),d.get(k)
        if k=='cartas':
            x,y=x or {},y or {}
            for c in sorted(set(x)|set(y)):
                if x.get(c)!=y.get(c):a.append(f"card {c}: video={x.get(c)!r} game={y.get(c)!r}")
        elif x!=y:a.append(f"{k}: video={x} game={y}")
    print('The video matches the game.' if not a else 'THE VIDEO IS OUT OF DATE:\n- '+'\n- '.join(a));sys.exit(bool(a))
o=sys.argv[1];g=json.load(open(A+'/guion.json'));n={k:int(d[k]) for k in('jugada','bloqueo','vidas','riesgo','maximo')}
for e in g['escenas']:
    e['titulo']=e['titulo'].format(**n);e['voz']=[t.format(**{k:palabras(x) for k,x in n.items()}) for t in e['voz']]
json.dump(d,open(o+'/datos.json','w'),indent=1,ensure_ascii=False);json.dump(g,open(o+'/guion_final.json','w'),indent=1,ensure_ascii=False)
