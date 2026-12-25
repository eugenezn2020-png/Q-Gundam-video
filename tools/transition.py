"""Only the two Stage 4 transitions. Film frame 30 is local frame 0."""
import argparse,json,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageChops
from render import capture,ROOT
from pathlib import Path

dest=ROOT/'out/transition'
base=ROOT/'.work/regen'
allframes=range(30,180)
events=[60,120]
review=[30,39,47,51,56,58,59,*range(60,71),73,76,80,84,87,89,91,94,97,99,103,110,115,119,*range(120,131),134,138,144,148,150,152,154,156,162,166,172,178]
def call(args):
    subprocess.run(['ffmpeg','-loglevel','error','-nostdin','-y',*args],check=True,cwd=ROOT)
def rel(p):return p.relative_to(ROOT).as_posix()
def png(path):
    with Image.open(path) as im:return im.convert('RGB')
def board(folder,frames,cols,width,out,labels=True):
    height=round(width*9/16)
    count=(len(frames)+cols-1)//cols
    sheet=Image.new('RGB',((width+4)*cols-4,(height+4)*count-4),'#14212f')
    draw=ImageDraw.Draw(sheet)
    face=ImageFont.truetype(str(ROOT/'assets/fonts/Inter-var.woff'),max(12,width//26))
    for i,f in enumerate(frames):
        im=png(folder/f'{f:04}.png').resize((width,height),Image.Resampling.LANCZOS)
        x,y=(i%cols)*(width+4),(i//cols)*(height+4)
        sheet.paste(im,(x,y))
        if labels:
            txt=f'F{f:04}'
            pos=(x+6,y+4)
            draw.text(pos,txt,font=face,fill='#ffffff',stroke_width=2,stroke_fill='#14212f')
    sheet.save(out,quality=95,subsampling=0)
def collect(folder,frames,draft):
    folder.mkdir(parents=True,exist_ok=True)
    opts=dict(w=640,h=360,ss=1.22,res=1024,samples=16) if draft else dict(w=1920,h=1080,ss=1.25,res=2048,samples=52,shutter=True)
    log={}
    def inspect(page,path,settings):
        info=page.evaluate('window.frameData')
        log[Path(path).stem]=info
        assert abs(min(v[0] for v in info['feet']))<1e-4,info
        assert all(abs(c)<1 for v in info['feet'] for c in v[1:]),info
        assert max(map(abs,info['pet']))<.96,info
        assert max(abs(n) for p in info['tips'] for n in p)<.99,info
        assert info['glitch']=={68:1,69:2,128:1,129:2}.get(info['f'],0),info
    cases={rel(folder/f'{f:04}.png'):dict(regen=f,**opts) for f in frames}
    repeat=[f for f in [178,129,126,121,103,70,67,62,30] if f in frames]
    for f in repeat:cases[rel(folder/f'again{f}.png')]=dict(regen=f,**opts)
    capture(cases,inspect=inspect)
    (folder/'poses.json').write_text(json.dumps(log,indent=1))
    for f in repeat:
        assert log[f'{f:04}']==log[f'again{f}']
        diff=ImageChops.difference(png(folder/f'{f:04}.png'),png(folder/f'again{f}.png'))
        assert not diff.getbbox(),(f,diff.getbbox())
    # A warm cache can hide order-dependent set textures. Start with the last
    # world in a fresh browser, as when resuming a partial render.
    if not draft:
        capture({rel(folder/f'cold{f}.png'):dict(regen=f,**opts) for f in repeat},inspect=inspect)
        for f in repeat:
            assert log[f'{f:04}']==log[f'cold{f}']
            diff=ImageChops.difference(png(folder/f'{f:04}.png'),png(folder/f'cold{f}.png'))
            assert not diff.getbbox(),('fresh',f,diff.getbbox())
    for f in range(130,180,2):
        if f in frames and f+1 in frames:
            assert (folder/f'{f:04}.png').read_bytes()==(folder/f'{f+1:04}.png').read_bytes(),f
    print('Wheel, clip, eye timing, repeat and clay checks OK.',flush=True)
def masks():
    directory=base/'mask'
    fs=[s+j for s in events for j in range(8)]
    capture({rel(directory/f'{f:04}.png'):dict(regen=f,mask=True,w=640,h=360,res=768,samples=6) for f in fs})
    for f in fs:
        h=png(directory/f'{f:04}.png').histogram()
        old,new=h[255],h[511]
        ratio=new/(new+old)
        print(f,old,new,round(ratio,3))
        if f%60<5:assert new==0
        if f%60 in [6,7]:assert .19<ratio<.83
    board(directory,fs,4,244,directory/'coverage.png')
def encode(folder,draft):
    from regen_sound import sound
    out=folder if draft else dest
    out.mkdir(exist_ok=True,parents=True)
    sound(folder/'regeneration.wav')
    soundfile=folder/'regeneration.wav'
    movie=out/'01-regeneration.mp4'
    call(['-framerate','30','-start_number','30','-i',str(folder/'%04d.png'),'-i',str(soundfile),
          '-map','0:v','-map','1:a','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
          '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','16',
          '-preset','slow','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','5',str(movie)])
    check=folder/'decoded';check.mkdir(exist_ok=True)
    call(['-i',str(movie),'-an','-vf','scale=800:450:flags=lanczos','-start_number','30',str(check/'%04d.png')])
    assert len(list(check.glob('*.png')))==150
    board(check,range(30,180,15),2,528,out/'contact.jpg')
    board(check,[s+i for s in events for i in range(10)],4,480,out/'frames.jpg')
    for s in events:board(check,range(s-1,s+11),3,480,out/f'turn-{s}.jpg')
    print(movie,movie.stat().st_size)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--draft',action='store_true')
    p.add_argument('--mask',action='store_true')
    p.add_argument('--review',action='store_true')
    p.add_argument('--encode-only',action='store_true')
    p.add_argument('--render-only',action='store_true')
    p.add_argument('--name',default=None)
    args=p.parse_args()
    folder=base/(args.name or ('preview' if args.draft else 'final'))
    if args.mask:masks()
    elif args.review:
        collect(folder,review,True)
        board(folder,review,5,270,folder/'sheet.jpg')
    else:
        if not args.encode_only:collect(folder,allframes,args.draft)
        if not args.render_only:encode(folder,args.draft)
