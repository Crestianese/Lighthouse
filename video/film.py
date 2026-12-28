import subprocess,sys,json,os
from playwright.sync_api import sync_playwright
GAME=os.environ['JUEGO'];J=json.load(open('t.json'));GU=json.load(open('guion_final.json'))
def enc(o):return subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -framerate 30 -i - -vf scale=in_range=pc:out_range=tv,format=yuv420p -c:v libx264 -crf 22 -preset medium -movflags +faststart'.split()+[o],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None);g=b.new_page(viewport={'width':720,'height':1280});g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script('window.BROKERS=[]');g.goto('file://'+GAME);g.add_style_tag(content='svg{display:block;width:100%;height:auto}');g.evaluate('([j,u,f])=>{window.TT=j;window.GUION=u;window.FACTS=f}',[J,GU,json.load(open('datos.json'))]);g.evaluate(open(os.environ['AQUI']+'/film.js').read());D=g.evaluate('DUR')
    if len(sys.argv)<2:
        for i,s in enumerate(J['starts']):g.evaluate('t=>F(t)',s+J['durs'][i]*.72);g.screenshot(path=f'v{i}.png')
    else:
        os.makedirs('escenas',exist_ok=True);f=enc('v.mp4');n=round(D*30);st=[round(s*30) for s in J['starts']]+[n];e=None
        for i in range(n):
            if i in st:
                if e:e.stdin.close();assert e.wait()==0
                k=st.index(i);e=enc(f"escenas/{k+1:02}_{GU['escenas'][k]['id']}.mp4")
            g.evaluate('t=>F(t)',i/30);f.stdin.write(g.screenshot(type='jpeg',quality=92));g.evaluate('t=>F(t,false)',i/30);e.stdin.write(g.screenshot(type='jpeg',quality=92))
        for q in(e,f):q.stdin.close();assert q.wait()==0
        subprocess.run('ffmpeg -y -loglevel error -i v.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 128k -shortest -movflags +faststart how-to-play.mp4'.split(),check=True)
        g.evaluate('t=>F(t,false)',J['starts'][0]+J['durs'][0]*.72);g.screenshot(path='how-to-play.jpg',type='jpeg',quality=82)
        h=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
        open('subtitulos.srt','w').write('\n'.join(f"{i}\n{h(a)} --> {h(z)}\n{t}\n" for i,(a,z,t) in enumerate(J['caps'],1)))
