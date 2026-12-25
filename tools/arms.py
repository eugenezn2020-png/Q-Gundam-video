"""Full 30 fps hand audit in torso coordinates, independent of camera and root translation."""
import json, argparse
import numpy as np
from render import ROOT, capture

def sample(dest):
    dest.parent.mkdir(exist_ok=True,parents=True)
    def read(page,name,opts):
        data=page.evaluate('()=>window.armSamples()')
        dest.write_text(json.dumps(data))
    capture({'.work/arms/probe.png':dict(frame=319,w=320,h=180,motion=True,samples=3,res=384)},inspect=read)

def load(file):
    frames=json.loads(file.read_text())
    a={k:np.array([[r[k] for r in pair] for pair in frames]) for k in frames[0][0]}
    norm=lambda x:np.linalg.norm(x,axis=-1)
    delta=lambda x:np.diff(x,axis=0,prepend=x[0:1])
    def angular(q):
        v=np.abs(np.sum(q[1:]*q[:-1],axis=-1))
        return np.pad(np.rad2deg(2*np.arccos(v.clip(0,1))),((1,0),(0,0)))
    for k in ['uq','eq','wq']:a[k+'step']=angular(a[k])
    for k in 'sew':
        a[k+'speed']=norm(delta(a[k]))
        a[k+'acc']=norm(delta(delta(a[k])))
        a[k+'acc'][:2]=0  # no second difference available yet
    a['fstep']=np.abs(delta(a['finger'])).max(axis=-1)
    a['space']=norm(np.diff(a['tips'],axis=2)).min(axis=2)
    a['opposed']=norm(a['tips']-a['thumb'][:,:,None,:]).min(axis=2)
    return a

def report(a):
    for i,name in enumerate(('R','L')):
        for lo,hi in [(0,118),(118,156),(156,244),(244,345),(345,384),(384,429),(429,510)]:
            def val(k):
                x=a[k][lo:hi,i]
                j=x.argmin() if k in ('opposed','space') else x.argmax()
                return f'{k} {x[j]:.2f}@{j+lo}'
            print(name,lo,*map(val,['bend','flex','uqstep','eqstep','wqstep','eacc','wacc','fstep','space','opposed']))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--name',default='now')
    p.add_argument('--read',action='store_true')
    p.add_argument('--check',action='store_true',help='Check this 510-frame test clip for pose regressions')
    opts=p.parse_args()
    path=ROOT/'.work'/'arms'/(opts.name+'.json')
    if not opts.read:sample(path)
    data=load(path)
    report(data)
    if opts.check:
        assert data['w'].shape==(510,2,3)
        assert all(np.isfinite(v).all() for v in data.values())
        # Clip-specific thresholds, in degrees or centimetres. Center distances
        # flag collapsed joints only. They are not mesh clearance measurements.
        for label,limit in [('bend',60),('uqstep',15),('eqstep',23),('wqstep',15),('fstep',9)]:
            assert data[label].max()<limit,(label,data[label].max())
        for label,limit in [('space',.87),('opposed',.70)]:
            assert data[label].min()>limit,(label,data[label].min())
        print('Both arms OK across 510 poses')
