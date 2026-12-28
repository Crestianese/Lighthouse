"""Draws the video scene by scene. A scene whose pictures did not change is taken from cache/escenas.
   film.py          one still per scene
   film.py full     the whole video
   film.py --list   only says which scenes would be drawn"""
import subprocess,sys,json,os,hashlib,shutil
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
A=os.environ['AQUI'];C=A+'/cache/escenas'
def pagina(p):
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None);g=b.new_page(viewport={'width':720,'height':1280});g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script('window.BROKERS=[]');g.goto('file://'+os.environ['JUEGO']);g.add_style_tag(content='svg{display:block;width:100%;height:auto}')
    g.evaluate('([j,u,f])=>{window.TT=j;window.GUION=u;window.FACTS=f}',[json.load(open(x)) for x in('t.json','guion_final.json','datos.json')]);g.evaluate(open(A+'/film.js').read());return g
def dibujar(x):
    a,b,f=x
    with sync_playwright() as p:
        g=pagina(p);e=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -framerate 30 -i - -vf scale=in_range=pc:out_range=tv,format=yuv420p -c:v libx264 -crf 22 -preset medium -video_track_timescale 15360'.split()+[f+'.tmp.mp4'],stdin=subprocess.PIPE)
        for i in range(a,b):g.evaluate('t=>F(t)',i/30);e.stdin.write(g.screenshot(type='jpeg',quality=92))
        e.stdin.close();assert e.wait()==0
    os.rename(f+'.tmp.mp4',f)
if __name__=='__main__':
    J=json.load(open('t.json'));ids=[e['id'] for e in json.load(open('guion_final.json'))['escenas']];m=sys.argv[1] if len(sys.argv)>1 else ''
    with sync_playwright() as p:
        g=pagina(p)
        if not m:
            for i,s in enumerate(J['starts']):g.evaluate('t=>F(t)',s+J['durs'][i]*.72);g.screenshot(path=f'v{i}.png')
            sys.exit()
        os.makedirs(C,exist_ok=True);n=round(g.evaluate('DUR')*30);st=[round(s*30) for s in J['starts']]+[n];L=[]
        for k,i in enumerate(ids):
            h=g.evaluate('([a,b])=>{let s="";for(let i=a;i<b;i++){F(i/30);s+=document.getElementById("fs").innerHTML+"\\n"}return s}',[st[k],st[k+1]])
            L.append((st[k],st[k+1],f"{C}/{i}_{hashlib.sha1(h.encode()).hexdigest()[:14]}.mp4"))
        g.evaluate('t=>F(t,false)',J['starts'][0]+J['durs'][0]*.72);g.screenshot(path='how-to-play.jpg',type='jpeg',quality=82)
    falta=[x for x in L if not os.path.exists(x[2])];print('escenas por dibujar:',', '.join(os.path.basename(x[2]).split('_')[0] for x in falta) or 'ninguna')
    if m=='--list':sys.exit()
    with ProcessPoolExecutor(max(1,min(4,os.cpu_count() or 1))) as ex:list(ex.map(dibujar,falta))
    open('lista.txt','w').write(''.join(f"file '{x[2]}'\n" for x in L));ok={os.path.basename(x[2]) for x in L}
    for f in os.listdir(C):
        if f not in ok:os.remove(C+'/'+f)
    subprocess.run('ffmpeg -y -loglevel error -f concat -safe 0 -i lista.txt -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 128k -shortest -movflags +faststart how-to-play.mp4'.split(),check=True)
