"""Fixed camera tests. Only the rig moves. Run with python -X utf8 tools/check_rig.py."""
from render import ROOT, capture
from PIL import Image
from hashlib import sha256

BASE = '.work/verify/'
cases = {}
still = dict(w=368,h=480,ss=1,span=30,samples=24,res=1024,yaw=35)
cases[BASE+'start.png'] = still
for i in range(12):
    cases[BASE+f'eye-{i:02}.png'] = {
        'w':284,'h':228,'span':15.7,'at':[0,22.25,0],'res':1024,'samples':24,
        'head':True,'from':'calm','face':'worried','frame':i,
        'blink':[0,.72,.95,0][i] if i<4 else 0,
    }
for i in range(8):
    a = [0,.16,.43,.8,1,.95,.91,.94][i]
    cases[BASE+f'hold-{i:02}.png'] = dict(
        w=404,h=248,span=18.52,pose='hold',yaw=33,at=[2.93,20.62,0],eye=[0,-.021,1],
        res=1024,samples=24,face='curious',eyes=dict(lookX=.59,lookY=-.23),
        sprite=dict(tilt=1+7*a,left=27+25*a,right=44-21*a,wave=15+35*a,blink=[0,0,0,0,.7,1,0,0][i]))
cases[BASE+'end.png'] = still

def inspect(page, name, opts):
    p=page.evaluate("async()=> (await import('/.work/build/main.js')).inspectPose()")
    assert len(p['contact'])==6 and max(map(abs,p['contact']))<.0001, p
    assert p['guns']==1, p
    if 'hold-' in name:
        assert max(abs(k-v) for k,v in zip(p['dock'],[0,-.198,0]))<.0001, p
    if 'eye-11' in name:
        assert abs(p['blade'][0]-28)<.3 and abs(p['blade'][1]+30)<.3, p
    if 'start' in name:
        print('Height of ear hubs (cm)',p['scale'],'contact errors (cm)',p['contact'])
    if 'eye-' in name:
        print('Wing angles', [round(k,2) for k in p['blade']])

def pixels(name):
    with Image.open(ROOT/BASE/(name+'.png')) as im:
        return sha256(im.convert('RGB').tobytes()).hexdigest()

if __name__=='__main__':
    capture(cases,inspect=inspect)
    assert pixels('start')==pixels('end'), 'Revisiting the same sample changed pixels'
    for seq,count in [('eye',12),('hold',8)]:
        hashes=[pixels(f'{seq}-{i:02}') for i in range(count)]
        assert len(set(hashes[:6]))==6, seq
    print('Same-pose RGB, wheel contact, wing damping, gun count and palm anchor OK')
