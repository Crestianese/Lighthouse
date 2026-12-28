"""Raises the game version everywhere, so open phones update by themselves and load the new video."""
import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def sub(f,L):
    s=open(R+f).read()
    for a,b in L:s,n=re.subn(a,b,s);assert n==1,(f,a,n)
    open(R+f,'w').write(s)
v=int(re.search(r'const VERSION=(\d+)',open(R+'/src/base.js').read())[1])+1
d=float(os.popen(f'ffprobe -v error -show_entries format=duration -of csv=p=0 "{R}/how-to-play.mp4"').read())
sub('/src/base.js',[(r'const VERSION=\d+',f'const VERSION={v}')]);sub('/src/help.js',[(r'mp4\?v=\d+',f'mp4?v={v}'),(r'jpg\?v=\d+',f'jpg?v={v}'),(r'Watch: \d+ seconds',f'Watch: {d:.0f} seconds')])
sub('/sw.js',[(r'const V="lighthouse-storm-\d+"',f'const V="lighthouse-storm-{v}"')]);open(R+'/version.txt','w').write(f'{v}\n');print('version',v)
