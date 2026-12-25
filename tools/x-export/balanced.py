from pathlib import Path
import subprocess as sp,sys,json,time,hashlib
base=Path('.work/x-export')
base.mkdir(parents=True,exist_ok=True)
src=Path('out/gmini_final_1080p.mp4')
frames=Path('.work/finish8/frames')
outfile=base/'balanced.mp4'
ff=['ffmpeg','-nostdin','-v','error','-y']
vfilter='scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p'
def encode(inargs,sink,rate,n,audio=False):
    opts=['-map','0:v:0','-c:v','libx264','-preset','slow','-threads','10','-profile:v','high','-level:v','4.1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-g','60','-keyint_min','6','-bf','2','-refs','4','-pix_fmt','yuv420p','-b:v',str(rate)+'k','-maxrate','18000k','-bufsize','24000k','-x264-params','zones=120,179,b=1.55/360,435,b=1.78/436,441,b=1.28/480,605,b=1.08','-passlogfile',str(base/('bal-'+str(n)+'-'+str(rate)))]
    for k in (1,2):
        args=ff+['-progress',str(base/(f'progress-{n}-{k}.txt'))]+inargs
        if k==2 and audio:args+=['-i',str(src)]
        args+=opts+['-pass',str(k)]
        if audio:args+=['-vf',vfilter]
        if k==1:args+=['-an','-f','null','-']
        else:
            if audio:args+=['-map','1:a:0','-c:a','copy','-map_metadata','1']
            args+=['-movflags','+faststart',str(sink)]
        print('Pass',k,rate,flush=True)
        sp.run(args,check=True)
def tests():
    names=[*range(64,88),*range(649,677),*range(1062,1090)]
    ref=base/'sample.yuv'
    with sp.Popen(ff+['-f','image2pipe','-c:v','png','-framerate','30','-i','pipe:0','-vf',vfilter,'-f','rawvideo',str(ref)],stdin=sp.PIPE) as p:
        for i in names:p.stdin.write((frames/f'{i:04}.png').read_bytes())
        p.stdin.close()
        assert p.wait()==0
    ins=['-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-framerate','30','-i',str(ref)]
    for rate in (5500,8000):
        path=base/f'clip{rate}.mp4'
        encode(ins,path,rate,len(names))
        sp.run(ff+['-i',str(path),*ins,'-lavfi',f'libvmaf=n_threads=8:log_fmt=json:log_path=.work/x-export/sample{rate}.json','-f','null','-'],check=True)
        print(rate,path.stat().st_size,json.loads((base/f'sample{rate}.json').read_text())['pooled_metrics']['vmaf'])
if __name__=='__main__':
    if 'test' in sys.argv:tests()
    else:
        assert not outfile.exists()
        assert all((frames/f'{i:04}.png').exists() for i in range(1500)) and not (frames/'1500.png').exists()
        encode(['-threads','5','-framerate','30','-start_number','0','-i',str(frames/'%04d.png')],outfile,int(sys.argv[1]),1500,True)
        print(outfile.stat().st_size)