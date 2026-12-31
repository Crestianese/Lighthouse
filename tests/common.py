import os,sys,time,threading,subprocess,http.server,functools,contextlib,shutil,tempfile
from playwright.sync_api import sync_playwright
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T);bad=[]
def ok(name,cond,info=''):
    print(('  ok   ' if cond else '  FAIL ')+name+(f'  {info}' if info!='' and not cond else ''));cond or bad.append(name)
def done():sys.exit(1 if bad else 0)
CHROME=os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
@contextlib.contextmanager
def browser():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=CHROME,args=['--no-proxy-server','--autoplay-policy=no-user-gesture-required'])
        try:yield b
        finally:b.close()
def page(b,w=390,h=664):
    g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:ok('page error',False,e));g.add_init_script('window.BROKERS=[]');g.goto(f'file://{R}/index.html');return g
@contextlib.contextmanager
def phones(b,fast=False):
    """Several phones joined through a message server that runs here. fast: short clocks"""
    if not os.path.isdir(T+'/node_modules'):subprocess.run(['npm','i','--silent','--no-audit','--no-fund'],cwd=T,check=True)
    d=tempfile.mkdtemp();s=open(R+'/index.html').read()
    if fast:s=s.replace('MOVE=30000,BLOCK=12000','MOVE=4000,BLOCK=3000');assert 'MOVE=4000' in s
    open(d+'/index.html','w').write(s);open(d+'/version.txt','w').write('0')
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(*a):pass
    hs=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=d));threading.Thread(target=hs.serve_forever,daemon=True).start()
    br=subprocess.Popen(['node',T+'/broker.cjs'],stdout=subprocess.PIPE,text=True);ports=br.stdout.readline().split()
    def dev(n,ua=None):
        c=b.new_context(viewport={'width':375,'height':667},has_touch=True,is_mobile=True,**({'user_agent':ua} if ua else {}));g=c.new_page();g.on('pageerror',lambda e:ok('page error '+n,False,e));g.add_init_script('window.BROKERS='+str([f'ws://127.0.0.1:{x}' for x in ports]));g.goto(f'http://127.0.0.1:{hs.server_port}/');g.fill('#nm',n);return g
    def room(names,open_=False,teams=False):
        D=[dev(n) for n in names];a=D[0];a.click('[data-a=make]');a.click('[data-a=open]' if open_ else '[data-a=private]');a.wait_for_selector('.code');code=a.inner_text('.code')
        for g in D[1:]:
            g.click('[data-a=rooms]')
            if open_:g.click(f'[data-c="{code}"]',timeout=15000)
            else:g.fill('#cd',code);g.click('[data-a=code]')
        a.wait_for_function('n=>net.seats.length===n',arg=len(D),timeout=20000)
        if teams:a.click('[data-a=tm]');a.click('[data-a=mix]');D[1].wait_for_selector('.li .t1');D=[D[0],D[-1],*D[1:-1]]
        a.click('[data-a=start]')
        for g in D:g.wait_for_selector('.gm',timeout=10000);g.evaluate('fx.innerHTML="";fx.className=""')
        return D,code
    try:yield dev,room
    finally:br.kill();hs.shutdown();shutil.rmtree(d,ignore_errors=True)
