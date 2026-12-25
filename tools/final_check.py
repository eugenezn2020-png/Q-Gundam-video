"""Check release media including actual AAC, picture timing and the two-play join."""
import json,sys,subprocess
import numpy as np
from PIL import Image
from delivery import WORK,ROOT,OUT,MAIN,POSTER,LOOP,frame_path,MASTER
from check_sound import probe,playback
from soundtrack import read,ff,measure,SR,L,F,NAMES,SOURCE
from continuous import STEMS
from transition import board

def check_streams(path,count):
    meta=probe(path)
    v,a=meta['streams']
    assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],int(v['nb_frames']))==(1920,1080,'30/1','h264',count)
    assert (int(a['sample_rate']),a['channels'],a['codec_name'])==(48000,2,'aac')
    assert all(float(s['start_time'])==0 and float(s['duration'])==count/30 for s in [v,a])
    return meta

def luma(path):
    raw=ff('-threads',4,'-i',path,'-map','0:v','-vf','scale=160:90:flags=area,format=gray','-f','rawvideo','-')
    return np.frombuffer(raw,dtype='uint8').reshape(-1,90,160)

def check_audio():
    stems=np.zeros((L,2),float)
    for name in NAMES:
        x=read(STEMS/(name+'.wav'))
        assert x.shape==(L,2)
        stems+=x
        if name=='music':
            rms=20*np.log10(1e-12+np.std(x[40*SR:].reshape(40,-1),axis=1))
            assert min(rms)>-45
        else:
            assert not np.any(x[1200*F:1230*F])
    master=read(MASTER)
    assert np.max(abs(stems-master))<5e-7
    aac=read(MAIN)[:L]
    double=read(LOOP)[:L*2]
    assert len(master)==len(aac)==L and len(double)==2*L
    levels=measure(MAIN)
    assert abs(levels['i']+14)<.5 and levels['tp']< -1
    # Compare decoded files to the uncompressed master across the held image and splice.
    joins=np.concatenate([master[-4*SR:],master[:4*SR]])
    seam=double[L-4*SR:L+4*SR]
    def corr(a,b):return round(float(np.corrcoef(a.ravel(),b.ravel())[0,1]),6)
    scores=[corr(aac[40*SR:41*SR],master[40*SR:41*SR]),corr(seam,joins),
            corr(double[L+40*SR:L+41*SR],master[40*SR:41*SR])]
    assert min(scores)>.97
    ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-c:a','pcm_s16le',WORK/'join.wav',data=seam.tobytes())
    return dict(wav=measure(MASTER),mp4=levels,loop=measure(LOOP),music_last_10s_dBFS_250ms=[round(float(t),2) for t in rms],
                audio_correlations=scores,freeze_music_dbfs=round(float(20*np.log10(np.std(aac[40*SR:41*SR]))),2))

def check_picture():
    assert all(frame_path(i).read_bytes()==frame_path(1199).read_bytes() for i in range(1200,1230))
    assert all(frame_path(i).read_bytes()==frame_path(i+1).read_bytes() for i in range(130,180,2))
    assert POSTER.read_bytes()==frame_path(632).read_bytes()
    meta={}
    for s in range(1,29):
        meta.update(json.loads((WORK/f's{s:02}.json').read_text(encoding='utf8'))['frames'])
    glitches=[i for i in range(430) if meta[str(i)]['glitch']]
    assert glitches==[j+k for j in range(60,421,60) for k in (8,9)]
    assert max(meta[str(i)]['miss'] for i in [1064,1070,1075,1079,1083,1087,1091,1100,1109,1118,*range(1435,1440)])<.001
    original=luma(SOURCE)
    final=luma(MAIN)
    assert final.shape==original.shape==(1500,90,160)
    difference=np.abs(original.astype('int16')-final).mean((1,2))
    gaps=np.abs(final.astype('int16')-np.roll(final,1,axis=0)).mean((1,2))
    assert gaps[0]<10 and max(gaps[1200:1230])<1
    # Actual decoded frame samples in the double-play file, including the centre cut.
    d=WORK/'decoded'
    d.mkdir(exist_ok=True)
    moments=[*range(1183,1191),*range(1198,1203),*range(1227,1231),*range(1433,1437),*range(1494,1506)]
    select='+'.join(f'eq(n,{n})' for n in moments)
    ff('-threads',4,'-i',LOOP,'-an','-vf',f"select='{select}',scale=360:202:flags=lanczos",'-fps_mode','passthrough',
       '-frames:v',len(moments),'-start_number',0,d/'part%02d.png')
    for j,i in enumerate(moments):(d/f'part{j:02}.png').replace(d/f'{i:04}.png')
    board(d,moments[-12:],4,360,OUT/'gmini_seam.jpg')
    board(d,moments[:20],4,300,WORK/'ending.jpg')
    result=dict(frames=len(final),glitch_frames=glitches,seam_luma_change=round(float(gaps[0]),3),
                freeze_max_change=round(float(max(gaps[1200:1230])),3),
                mean_change_vs_stage6=round(float(difference.mean()),3),max_change_vs_stage6=round(float(difference.max()),3),
                largest_differences=np.argsort(difference)[-12:].tolist())
    print(result,flush=True)
    return result

if __name__=='__main__':
    report=dict(main=check_streams(MAIN,1500),loop=check_streams(LOOP,3000))
    if '--play' in sys.argv:playback(LOOP,WORK)
    report['audio']=check_audio()
    print('Audio',report['audio']['mp4'],flush=True)
    report['picture']=check_picture()
    play=WORK/'playback.json'
    if play.exists() and play.stat().st_mtime>LOOP.stat().st_mtime:report['playback']=json.loads(play.read_text())
    (OUT/'gmini_checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
