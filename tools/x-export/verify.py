from encode import *
import numpy as np
def probe(path,*options):
    return json.loads(sp.check_output(['ffprobe','-v','error',*options,'-of','json',str(path)]))
def packets(path):
    return probe(path,'-select_streams','a:0','-show_packets','-show_data_hash','sha256','-show_entries','packet=pts,dts,duration,size,data_hash,side_data_list')['packets']
a,b=packets(src),packets(outfile)
assert a==b and len(a)==2345
info=probe(outfile,'-show_entries','stream=width,height,codec_name,avg_frame_rate,r_frame_rate,pix_fmt,nb_frames,duration,start_time,bit_rate,channels,sample_rate:format=size,duration')
v,au=info['streams']
assert (v['width'],v['height'],v['avg_frame_rate'],v['r_frame_rate'],v['nb_frames'])==(1920,1080,'30/1','30/1','1500')
assert all(float(s['duration'])==50 and float(s['start_time'])==0 for s in [v,au])
print(info,'audio packets matched:',len(a),'smaller %',(1-outfile.stat().st_size/src.stat().st_size)*100,flush=True)
args=['-i',str(outfile),'-an']
sp.run(ff+args+['-vf',r'select=not(mod(n\,15)),scale=160:90:flags=lanczos,tile=10x10:padding=2','-frames:v','1','-q:v','2',str(base/'contact.jpg')],check=True)
sp.run(ff+args+['-vf',r"select='between(n,1184,1189)+between(n,1433,1435)',scale=280:158,tile=3x3:padding=2",'-frames:v','1','-q:v','1',str(base/'motion.jpg')],check=True)
sp.run(ff+['-threads','4','-i',str(outfile),'-threads','4','-i',str(src),'-filter_complex','[0:v][1:v]libvmaf=n_threads=10:log_fmt=json:log_path=.work/x-export/reference.json','-an','-f','null','-'],check=True)
m=json.loads((base/'reference.json').read_text())
scores=np.array([row['metrics']['vmaf'] for row in m['frames']])
assert len(scores)==1500
print('full VMAF',scores.mean(),'1st percentile',np.percentile(scores,1),'min',scores.min(),'worst frames',scores.argsort()[:8])
