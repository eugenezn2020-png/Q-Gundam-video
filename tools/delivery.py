"""Render delivery files from the 1,500 native Full HD frames. Run after continuous.py."""
import argparse,json,shutil,subprocess,time
from pathlib import Path
from final_frames import WORK,frame_path,ROOT,starts
from continuous import MASTER
from soundtrack import ff
OUT=ROOT/'out'
MAIN=OUT/'gmini_final_1080p.mp4'
LOOP=OUT/'gmini_loop_check.mp4'
POSTER=OUT/'poster_frame.png'
SHEET=OUT/'gmini_contact.jpg'
AAC=['-ar','48000','-ac','2','-c:a','aac','-b:a','320k','-movflags','+faststart']
def wait_shot(s,follow):
    meta=WORK/f's{s:02}.json'
    deadline=time.monotonic()+1800
    while not meta.is_file():
        if not follow or time.monotonic()>deadline:raise FileNotFoundError(meta)
        time.sleep(.85)
    return json.loads(meta.read_text(encoding='utf8'))['key']

def encode(follow):
    # Read only complete shots. This allows CPU encode to overlap the rest of the GPU render.
    temp=WORK/'picture-sound.mp4'
    key=wait_shot(1,follow)
    cmd=['ffmpeg','-hide_banner','-nostdin','-v','error','-y','-f','image2pipe','-framerate','30','-threads','4','-c:v','png','-i','pipe:0',
         '-i',MASTER,'-map','0:v','-map','1:a','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
         '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-profile:v','high',
         '-crf','14','-preset','medium','-threads','8',*AAC,'-metadata','title=01 和小精灵',temp]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        try:
            for s in range(1,29):
                assert wait_shot(s,follow)==key, f'Inconsistent settings in S{s:02}'
                for i in range(starts[s-1],starts[s]):
                    proc.stdin.write(frame_path(i).read_bytes())
                print('Encoded input',s,starts[s]-1,flush=True)
        finally:proc.stdin.close()
        if proc.wait()!=0:raise RuntimeError('H.264 encoder error')
    temp.replace(MAIN)
    shutil.copyfile(frame_path(632),POSTER)
    ff('-i',MAIN,'-an','-vf',r'select=not(mod(n\,15)),scale=288:162:flags=lanczos,tile=10x10:padding=2:color=0x101721',
       '-frames:v',1,'-q:v',2,SHEET)
    print('Main bytes',MAIN.stat().st_size,flush=True)

def loop():
    # Copy the H.264 samples twice. Encode the two WAV cycles as a single AAC stream,
    # so codec priming is applied once at t=0 instead of also at t=50.
    picture=WORK/'picture.mp4'
    ff('-i',MAIN,'-map','0:v:0','-c','copy',picture)
    playlist=WORK/'repeat.ffconcat'
    playlist.write_text("ffconcat version 1.0\nfile picture.mp4\nduration 50.0\nfile picture.mp4\nduration 50.0\n",encoding='ascii')
    ff('-f','concat','-i',playlist,'-i',MASTER,'-map','0:v','-map','1:a','-af','aloop=loop=1:size=2400000',
       '-c:v','copy',*AAC,'-metadata','title=01 和小精灵 · 双遍循环',LOOP)
    print('Loop bytes',LOOP.stat().st_size,flush=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--follow',action='store_true')
    ap.add_argument('--loop-only',action='store_true')
    args=ap.parse_args()
    if not args.loop_only:encode(args.follow)
    loop()
