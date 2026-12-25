"""Stage 5. Film frame numbers are zero based. Rebuild with python -X utf8 tools/boards.py --full."""
import sys,subprocess,argparse,json,shutil,os
from pathlib import Path
from render import capture,ROOT
from transition import board,rel
from PIL import Image,ImageChops
base=ROOT/'.work/boards-v5'
out=ROOT/'out/animatic-v5'
starts=[0,60,120,180,240,300,360,420,504,561,615,675,750,795,845,900,930,990,1026,1062,1089,1140,1170,1200,1230,1290,1350,1410,1500]
beats=[0,11,32,47,59,64,68,75,89,103,118,124,129,140,156,166,179,183,188,195,207,218,227,238,245,253,263,276,282,291,298,306,317,325,336,344,351,359,365,372,384,396,402,414,419,425,430,448,477,503,508,522,537,547,560,565,588,610,619,632,648,661,665,671,678,688,720,732,749,753,765,774,782,793,800,815,824,837,843,851,865,870,879,888,897,903,910,919,929,932,943,950,961,969,975,987,990,1001,1015,1024,1029,1040,1049,1057,1062,1075,1083,1091,1100,1118,1132,1139,1144,1152,1158,1163,1169,1173,1179,1185,1188,1194,1199,1230,1250,1270,1290,1310,1330,1350,1367,1376,1384,1394,1403,1410,1425,1435,1440,1458,1463,1484,1492,1499]
def run(args):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*map(str,args)],check=True,cwd=ROOT)
def render(label,frames,hd=False):
    path=base/label
    path.mkdir(exist_ok=True,parents=True)
    meta=path/'frames.json'
    cache=json.loads(meta.read_text(encoding='utf8')) if meta.exists() else {}
    opts=dict(w=960,h=540,ss=1.25,res=1280,samples=21) if hd else dict(w=480,h=270,ss=1.04,res=704,samples=8)
    def receive(page,name,opts):
        info=page.evaluate('window.frameData')
        if info.get("f",0)<0:return
        cache[Path(name).stem]=info
        if int(Path(name).stem)%30==0:meta.write_text(json.dumps(cache,ensure_ascii=False),encoding='utf8')
    freeze=path/'1199.png'
    if max(frames)>=1230 and 1199 not in frames and not freeze.exists():frames=[1199]+list(frames)
    # The captured phone texture is read back from this exact render.
    # Rewind samples already rendered in this very cut. The phone plays
    # 17 leading frames of the opening glide before its glass fills the lens.
    jobs={}
    def make_pre(f):
        image=path/'lead'/f'{f}.png'
        jobs[rel(image)]=dict(board=f-1500,**opts)
        return image
    for f in frames:
        if f>=1483:make_pre(f)
    # Short reverse runs keep the same action in view long enough to read.
    rewind=[*range(1199,1184,-2),*range(896,883,-2),*range(673,666,-1),
            *range(539,522,-3),*range(349,332,-3),99,97,95,93,91]
    assert len(rewind)==39
    for i in frames:
        if 1200<=i<1230:continue
        extra={}
        if 1444<=i<1483:
            phase=(i-1444)/39
            n=rewind[i-1444]
            src=path/f'{n:04}.png'
            if n not in frames and not src.exists():
                src=base/'hd'/src.name
                if not src.exists():jobs[rel(src)]=dict(board=n,**opts)
            extra=dict(replay='/'+rel(src),position=1-phase)
        if i>=1483:extra=dict(replay='/'+rel(path/'lead'/f'{i}.png'),position=0)
        jobs[rel(path/f'{i:04}.png')]=dict(board=i,freeze='/'+rel(freeze),**extra,**opts)
    if jobs:capture(jobs,inspect=receive)
    if freeze.exists():
        for i in range(1200,1230):shutil.copyfile(freeze,path/f'{i:04}.png')
    meta.write_text(json.dumps(cache,ensure_ascii=False),encoding='utf8')
    if len(frames)<=205:
        for i in range(0,len(frames),40):
            board(path,frames[i:i+40],5,316,path/f'beat{i//40}.jpg')
def encode(path):
    from board_audio import mix
    out.mkdir(exist_ok=True,parents=True)
    movie=out/'01-animatic.mp4'
    mix(path)
    run(['-framerate','30','-start_number','0','-i',path/'%04d.png','-i',path/'track.wav','-map','0:v','-map','1:a','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','16','-preset','medium','-threads','8','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','50',movie])
    run(['-i',movie,'-vf',"select=not(mod(n\\,15)),scale=256:144:flags=lanczos,tile=10x10:padding=2:color=0x152438",'-frames:v','1','-q:v','2',out/'contact.jpg'])
    d=path/'decoded';d.mkdir(exist_ok=True)
    run(['-i',movie,'-an','-vf','scale=480:270:flags=lanczos','-start_number','0',d/'%04d.png'])
    assert len(list(d.glob('*.png')))==1500
    for i in range(0,1500,75):board(d,range(i,i+75),  5,201,path/f'run{i//75:02}.jpg')
    board(d,list(range(1493,1500))+list(range(8)),3,364,out/'loop.jpg')
    board(d,[476,583,719,804,853,1063,1087,1091,1100,1109,1118,1144,1185,1188,1199,1262,1340,1457],3,360,out/'type.jpg')
    print(movie,movie.stat().st_size)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--name',default=None)
    p.add_argument('--full',action='store_true')
    p.add_argument('--encode',action='store_true')
    p.add_argument('--from-frame',type=int,default=0)
    p.add_argument('--to-frame',type=int,default=1499)
    p.add_argument('--frames',nargs='+',type=int)
    a=p.parse_args()
    label=a.name or ('hd' if a.full or a.encode else 'test')
    if not a.encode:
        frames=a.frames or (list(range(a.from_frame,a.to_frame+1)) if a.full else [i for i in beats if a.from_frame<=i<=a.to_frame])
        render(label,frames,a.full)
    if a.encode or (a.full and a.to_frame==1499 and not a.frames):encode(base/label)
