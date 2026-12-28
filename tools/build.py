"""Joins the parts in src/ into index.html, the only file the phones load."""
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS=['base','cards','rules','characters','sound','animations','network','screens','play','help']
def build(write=True):
    r=lambda f:open(f'{R}/src/{f}',encoding='utf-8').read()
    s=r('page.html').replace('{{style}}',r('style.css')).replace('{{script}}',''.join(r(n+'.js') for n in JS))
    if write:open(R+'/index.html','w',encoding='utf-8').write(s)
    return s
if __name__=='__main__':print('index.html',len(build()),'characters')
