"""Render and validate the 17-second rig reel separately from the short film."""
import argparse, hashlib, json, subprocess, sys
from pathlib import Path
from PIL import Image
from render import ROOT, capture

N=510
OUT=ROOT/'out'/'rig'/'motion'
WORK=ROOT/'.work'/'motion'
FPS=30

def frame_opts(f,quick=False):
    moving=f<149 or 348<=f<428 or 453<=f<=489
    return dict(frame=f,motion=True,w=640 if quick else 1920,h=360 if quick else 1080,
        ss=1 if quick else 1.25,res=768 if quick else 1536,samples=16 if quick else 44,
        shutter=1 if quick else 4 if moving else 2)

def render_frames(dest,quick,first,last):
    cases={str((dest/f'{f:04}.png').relative_to(ROOT)):frame_opts(f,quick) for f in range(first,last+1)}
    capture(cases)

def validate():
    test=WORK/'validation'
    checks=[319,388,129,126,133,17,31,465,197,290,75,423,503,341,225,318,178]
    def measure(p,name,opts):
        if opts['frame']==checks[0] and 'again' not in name:
            rows=p.evaluate('()=>window.sweep()')
            assert len(rows)==N
            assert max(row[3] for row in rows[384:]) < .01, 'Grip detached'
            assert max(row[2] for row in rows[429:]) < .01, 'Left wrist detached'
            assert max(row[12] for row in rows[429:]) < .01, 'Fore-end detached'
            assert min(row[11] for row in rows) > 0, 'Stock crossed shoulder envelope'
            assert min(row[10] for row in rows[389:])>1
            assert all(-.003<=min(row[8:10])<.003 for row in rows[:456]+rows[484:]), 'Foot height'
            assert .65<rows[319][4]<.80 and rows[328][7]<1.3
            (test/'motion.json').write_text(json.dumps(rows))
    cases={str((test/f'{f:04}{suffix}.png').relative_to(ROOT)):frame_opts(f,True)
        for suffix,seq in [('',checks),('-again',reversed(checks))] for f in seq}
    test.mkdir(exist_ok=True,parents=True)
    capture(cases,inspect=measure)
    def pixels(name):
        with Image.open(test/name) as im: return hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
    for f in checks:
        assert pixels(f'{f:04}.png')==pixels(f'{f:04}-again.png'),f
    print('Contact frames, 510 pose samples and 17 repeat RGB renders OK.')

def encode(dest,quick=False):
    from foley import write_sound
    track=WORK/'rig.wav'
    write_sound(track)
    movie=WORK/'draft.mp4' if quick else OUT/'01-motion.mp4'
    for f in range(N):
        if not (dest/f'{f:04}.png').is_file():raise RuntimeError(f'Missing frame {f}')
    def ff(*args):
        subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y',*args],check=True)
    ff('-framerate',str(FPS),'-i',dest/'%04d.png','-i',track,
        '-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v','libx264','-threads','8','-crf','16' if quick else '14','-preset','medium',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',
        '-c:a','aac','-b:a','224k','-ar','48000',movie)
    ff('-i',movie,'-vf',"select='not(mod(n,15))',scale=320:180,tile=5x7:padding=3:color=0x182632",'-frames:v','1',
        (WORK if quick else OUT)/'contact.png')
    if not quick:
        ff('-i',movie,'-vf',"select='eq(n,185)'",'-frames:v','1',OUT/'poster.png')
    print(movie,movie.stat().st_size)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--quick',action='store_true')
    p.add_argument('--first',type=int,default=0)
    p.add_argument('--last',type=int,default=N-1)
    p.add_argument('--check',action='store_true')
    p.add_argument('--frames-only',action='store_true')
    p.add_argument('--encode-only',action='store_true')
    args=p.parse_args()
    src=WORK/('draft' if args.quick else 'final')
    src.mkdir(parents=True,exist_ok=True)
    OUT.mkdir(parents=True,exist_ok=True)
    if args.check:
        validate()
    else:
        if not args.encode_only: render_frames(src,args.quick,args.first,args.last)
        if not args.frames_only:encode(src,args.quick)
