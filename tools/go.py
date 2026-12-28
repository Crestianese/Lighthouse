"""One command for every update.
   python3 tools/go.py plan              which parts changed, what will be tested, and if the video must change
   python3 tools/go.py test [all|rules|screens|phones|sound]
   python3 tools/go.py publish "message" build, test what changed, refresh the video, raise the version and push"""
import subprocess,sys,os,time,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from build import build,R
from concurrent.futures import ThreadPoolExecutor
# part: what it holds, which tests it needs
MAP={'base':('version and small helpers',['screens']),'cards':('card texts and drawings',['screens']),'rules':('rules, deck and goal',['rules','screens']),'characters':('players\' characters and colors',['screens']),
'sound':('sound effects and music',['sound']),'animations':('duel, attacks, reactions and victory',['screens']),'network':('rooms and messages between phones',['phones']),'screens':('home, rooms, lobby and game screen',['screens']),
'play':('buttons, clock and computer player',['screens','phones']),'help':('How to play pages',['screens']),'style':('sizes, colors and layout',['screens']),'page':('page frame',['screens'])}
sh=lambda c,**k:subprocess.run(c,shell=True,cwd=R,text=True,capture_output=True,**k)
def changed():
    f=[l[3:].split(' -> ')[-1].strip('"') for l in sh('git status --porcelain -uall').stdout.splitlines()];return sorted({os.path.basename(x).split('.')[0] for x in f if x.startswith('src/')}),f
def plan():
    p,f=changed();t=sorted({x for a in p for x in MAP.get(a,('',['rules','screens','phones','sound']))[1]});return p,t,f
def test(names):
    with ThreadPoolExecutor(2) as ex:rs=list(ex.map(lambda n:(n,time.time(),subprocess.run([sys.executable,f'{R}/tests/{n}.py'],text=True,capture_output=True),time.time()),names))
    good=True
    for n,a,r,b in rs:
        fails=[l for l in r.stdout.splitlines() if 'FAIL' in l];good&=r.returncode==0;print(f"{'ok  ' if r.returncode==0 else 'FAIL'} {n} ({b-a:.0f} s, {r.stdout.count('  ok ')} checks)");[print(l) for l in fails]
        if r.returncode and not fails:print(r.stderr[-900:])
    return good
def video():return subprocess.run([sys.executable,R+'/video/datos.py','--check'],text=True,capture_output=True)
c=sys.argv[1] if len(sys.argv)>1 else 'plan';t0=time.time();build()
if c=='plan':
    p,t,_=plan();print('changed parts:',', '.join(p) or 'none');[print(f'  {x}: {MAP[x][0]}') for x in p if x in MAP];print('tests:',', '.join(t) or 'none');print(video().stdout.strip())
    if not p:print('parts:');[print(f'  src/{k}: {v[0]}') for k,v in MAP.items()]
elif c=='test':
    a=sys.argv[2:] or plan()[1];sys.exit(0 if test(['rules','sound','screens','phones'] if a==['all'] else a) else 1)
elif c=='publish':
    m=sys.argv[2];p,t,_=plan();print('changed parts:',', '.join(p) or 'none')
    if not test(t):sys.exit('Not published: fix the tests first.')
    v=video();print(v.stdout.strip());script=sh('git status --porcelain video/guion.json video/film.js video/mezcla.py').stdout.strip()
    if v.returncode and not script and '--same-script' not in sys.argv:sys.exit('Not published: the rules changed. Update video/guion.json (or add --same-script if the narration is still right).')
    if v.returncode or script or {'cards','characters'}&set(p):
        r=subprocess.run([R+'/video/hacer.sh'],text=True,capture_output=True);print('\n'.join(l for l in r.stdout.splitlines() if l.startswith(('escenas','grabada')) or re.fullmatch(r'[\d.]+',l)))
        if r.returncode:sys.exit(r.stdout[-600:]+r.stderr[-900:])
    print(subprocess.run([sys.executable,R+'/video/version.py'],text=True,capture_output=True,check=True).stdout.strip());build()
    r=sh('git add -A && git commit -qm "$M" && git push origin main',env={**os.environ,'M':m})
    if r.returncode:sys.exit(r.stdout+r.stderr)
    h=sh('git rev-parse HEAD').stdout.strip();print('pushed',h[:7])
    for _ in range(30):
        time.sleep(6);s=sh('gh api "repos/Crestianese/Lighthouse/actions/runs?per_page=1" --jq \'.workflow_runs[0]|"\\(.head_sha) \\(.status) \\(.conclusion)"\'').stdout.split()
        if s[:2]==[h,'completed']:print('GitHub Pages:',s[2]);break
    else:print('GitHub Pages is still publishing')
    print(f'done in {time.time()-t0:.0f} s')
