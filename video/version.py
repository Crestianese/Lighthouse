"""Raises the game version everywhere, so open phones update by themselves and load the new video."""
import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));I=R+'/index.html';s=open(I).read();v=int(re.search(r'const VERSION=(\d+)',s)[1])+1
s,a=re.subn(r'const VERSION=\d+',f'const VERSION={v}',s);s,b=re.subn(r'(how-to-play\.(?:mp4|jpg)\?v=)\d+',rf'\g<1>{v}',s);assert a==1 and b==2,(a,b)
d=os.popen(f'ffprobe -v error -show_entries format=duration -of csv=p=0 "{R}/how-to-play.mp4"').read().strip()
if d:s=re.sub(r'Watch: \d+ seconds',f'Watch: {float(d):.0f} seconds',s)
open(I,'w').write(s);open(R+'/version.txt','w').write(f'{v}\n');w=open(R+'/sw.js').read();w,c=re.subn(r'lighthouse-storm-\d+"',f'lighthouse-storm-{v}"',w,count=1);assert c==1;open(R+'/sw.js','w').write(w);print('version',v)
