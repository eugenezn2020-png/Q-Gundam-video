"""Make a silent half-speed arm comparison from the two original 30 fps encodes.
Left = archived version. Right = rerender. Same source frames and crop on both sides.
"""
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'out/rig/motion'
WORK=ROOT/'.work/arms'
BEFORE=ROOT/'archive/rig-motion-v1/motion/01-motion.mp4'
AFTER=OUT/'01-motion.mp4'
MOVIE=OUT/'01-arms-compare.mp4'
# Start, end (exclusive), left, top, width, height. No tracking or interpolation.
SHOTS=[
    (0,156,144,0,1440,1080),
    (166,205,842,324,1008,756),
    (275,303,700,360,960,720),
    (303,340,140,312,1024,768),
    (366,397,430,174,1200,900),
    (397,429,264,0,1440,1080),
]
def ff(*args):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y',*args],check=True)
def pair(start,width,height,x,y,w,h,frames,path):
    seek=f'{start/30:.8f}'
    filters=f'trim=end_frame={frames},setpts=PTS-STARTPTS,crop={w}:{h}:{x}:{y},scale={width}:{height}:flags=lanczos'
    graph=f'[0:v]{filters}[a];[1:v]{filters}[b];[a][b]hstack,drawbox=x=iw/2-2:y=0:w=4:h=ih:c=0x152631:t=fill'
    if path.suffix=='.mp4':
        graph+=',setpts=2*PTS'
        outputs=['-r','15','-c:v','libx264','-threads','6','-crf','16','-pix_fmt','yuv420p',
                 '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709']
    else:
        outputs=['-frames:v','1']
    ff('-ss',seek,'-i',BEFORE,'-ss',seek,'-i',AFTER,'-an','-filter_complex',graph,*outputs,path)

def main():
    WORK.mkdir(parents=True,exist_ok=True)
    chunks=[]
    for start,end,x,y,w,h in SHOTS:
        clip=WORK/f'clip-{start:03}.mp4'
        pair(start,864,648,x,y,w,h,end-start,clip)
        chunks.append(f"file '{clip.name}'")
    record=WORK/'clips.txt'
    record.write_text('\n'.join(chunks)+'\n',encoding='utf-8')
    ff('-f','concat','-i',record,'-c','copy','-movflags','+faststart',MOVIE)
    print(MOVIE, MOVIE.stat().st_size, sum(b-a for a,b,*_ in SHOTS), 'frames')
    # The separate pistol grip sits below the old axial grip. Use a wider
    # crop on both views of that frame to include fingertips in both poses.
    panels=[(180,1032,550,636,400),(316,372,558,636,400),(384,560,224,954,600)]
    files=[]
    for f,x,y,w,h in panels:
        pic=WORK/f'compare-{f}.png'
        pair(f,636,400,x,y,w,h,1,pic)
        files.extend(['-i',pic])
    ff(*files,'-filter_complex','vstack=inputs=3,drawbox=x=0:y=398:w=iw:h=4:c=0x152631:t=fill,drawbox=x=0:y=798:w=iw:h=4:c=0x152631:t=fill','-frames:v','1',OUT/'hand-detail.png')

if __name__=='__main__':
    main()
