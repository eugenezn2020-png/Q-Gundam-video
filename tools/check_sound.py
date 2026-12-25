"""Measure stage seven's actual 50 second file and run the two-pass listening check."""
from soundtrack import MOVIE,MASTER,SOURCE,OUT,STEMS,WORK,NAMES,F,L,SR,read,ff,measure
from foley7 import DELETES,WORDS
import subprocess,sys,json
if __name__=='__main__' and '--forest' in sys.argv:
    from forest_score import MOVIE,MASTER,OUT,STEMS,WORK
import numpy as np
from playwright.sync_api import sync_playwright
import check_boards as cb

def twice():
    cb.movie=MOVIE
    cb.folder=WORK
    cb.double_preview()
    playback(WORK/'twice.mp4',WORK)

def playback(movie,folder):
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,args=['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling'])
        page=b.new_page(viewport={'width':1280,'height':720})
        page.goto(movie.as_uri())
        play=page.evaluate("""async () => {
            const v=document.querySelector('video')
            let last=0,cross=false
            const track=(time,m)=>{
               if(last<50 && m.mediaTime>=50)cross=true
               last=m.mediaTime
               if(!v.ended)v.requestVideoFrameCallback(track)
            }
            v.requestVideoFrameCallback(track)
            const done=new Promise((ok,no)=>{
                v.onended=()=>ok()
                v.onerror=()=>no(v.error.message)
                setTimeout(()=>no('timeout'),125000)
            })
            await v.play()
            await done
            const q=v.getVideoPlaybackQuality()
            return {seconds:v.currentTime,rate:v.playbackRate,total:q.totalVideoFrames,dropped:q.droppedVideoFrames,cross}
        }""")
        b.close()
    print('Playback',play,flush=True)
    assert play['seconds']==100 and play['rate']==1 and play['cross']
    (folder/'playback.json').write_text(json.dumps(play,indent=2),encoding='utf8')
    return play


def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
        'stream=codec_name,sample_rate,width,height,nb_frames,start_time,duration,channels,r_frame_rate:format=size,duration',
        '-of','json',str(path)]))
def picture(path):
    return ff('-i',path,'-an','-map','0:v:0','-c:v','copy','-f','hash','-hash','sha256','-').decode().strip()
def validate():
    report=probe(MOVIE)
    video,audio=report['streams']
    assert (video['width'],video['height'],video['r_frame_rate'],video['nb_frames'])==(1280,720,'30/1','1500')
    assert all(float(x['start_time'])==0 and float(x['duration'])==50 for x in (video,audio))
    assert (audio['sample_rate'],audio['channels'])==('48000',2)
    report['same_video']=picture(SOURCE)==picture(MOVIE)
    assert report['same_video']
    report['video_payload']=picture(MOVIE)
    report['levels']={'mp4':measure(MOVIE),'wav':measure(MASTER)}
    assert abs(report['levels']['mp4']['i']+14)<.35 and report['levels']['mp4']['tp']<-1.
    def silent(x):
        peak=float(np.max(np.abs(x[1200*F:1230*F])))
        assert peak==0.,peak
        return peak
    add=np.zeros((L,2),np.float64)
    report['freeze_peak']={}
    for name in NAMES:
        s=read(STEMS/(name+'.wav'))
        assert s.shape==(L,2) and np.max(np.abs(s))<1
        add+=s
        report['freeze_peak'][name]=silent(s)
        if name=='fx':
            gains={str(i):round(20*np.log10(float(np.sqrt(np.mean(s[i*F:(i+1)*F]**2)))),2)
                   for i in [*DELETES,*WORDS,1139,1185,1186,1435]}
            assert min(gains.values())>-33
            report['fx_attack_dbfs']=gains
    wav=read(MASTER)
    assert wav.shape==(L,2)
    report['freeze_peak']['master']=silent(wav)
    report['stem_sum_error']=float(np.abs(add-wav).max())
    assert report['stem_sum_error']<5e-7
    mp4=read(MOVIE)[:L]
    assert mp4.shape==(L,2)
    report['freeze_peak']['aac']=silent(mp4)
    assert abs(len(read(OUT/'01-mix.mp3'))-L)<=1152
    # Verify the head and tail are not offset by codec priming or padding.
    overlap=np.concatenate((mp4[-SR*4:],mp4[:SR*3]))
    ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-c:a','pcm_s16le',WORK/'join.wav',data=overlap.tobytes())
    report['cut_step']=dict(wav=float(np.abs(wav[0]-wav[-1]).max()),aac=float(np.abs(mp4[0]-mp4[-1]).max()),
                            near_p99=float(np.percentile(np.abs(np.diff(overlap[SR*4-4800:SR*4+4800],axis=0)),99)))
    report['correlations']=[]
    for a,b in [(0,2),(35,40),(46,50)]:
        x=mp4[a*SR:b*SR]
        y=wav[a*SR:b*SR]
        report['correlations'].append(round(float(np.corrcoef(x.ravel(),y.ravel())[0,1]),5))
    assert min(report['correlations'])>.97
    play=WORK/'playback.json'
    if play.exists() and play.stat().st_mtime>=MOVIE.stat().st_mtime:report['twice']=json.loads(play.read_text())
    (OUT/'checks.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print('QA',report['levels'],report['freeze_peak'],report['stem_sum_error'],report['cut_step'],report['correlations'])
if __name__=='__main__':
    if '--play' in sys.argv:twice()
    validate()
