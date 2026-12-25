"""Verify the stage 5 delivery and play the actual MP4 locally at its nominal rate."""
import subprocess, json, sys
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
from boards import out,base,starts,run,board
from board_audio import samples

movie=out/'01-animatic.mp4'
folder=base/'hd'
def stream(*cmd):
    return subprocess.check_output([*cmd])
def verify(size=(960,540),log=None,source=None,sound=None):
    # Reuse timing and contact assertions for the same cut at different render sizes.
    source=source or folder
    sound=sound or folder/'track.wav'
    info=json.loads(stream('ffprobe','-v','error','-count_frames','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate,channels,duration:format=duration,size','-of','json',movie))
    v,a=info['streams']
    assert (v['width'],v['height'],v['r_frame_rate'],int(v['nb_read_frames']))==(*size,'30/1',1500)
    assert float(a['duration'])==float(v['duration'])==50.0
    if log is None:log=json.loads((folder/'frames.json').read_text(encoding='utf8'))
    for i in range(1500):
        if 1200<=i<1230:continue
        data=log[f'{i:04}']
        assert data['f']==i
        if i>=180:assert data['S']==sum(s<=i for s in starts)
    glitches=[i for i in range(430) if log[f'{i:04}']['glitch']]
    assert glitches==[i+j for i in range(60,421,60) for j in (8,9)]
    cues=[('让画面更有电影感',[438,442,446,454,458,464,469,476],503),
        ('加点爆炸',[561,566,577,583],605),('让主角更可爱',[678,685,690,701,712,719],749),
        ('再可爱点。',[795,797,799,802,804],819),('还要更可爱！',[845,846,849,850,852,853],868),
        ('搞毛啊！',[1091,1100,1109,1118],1185)]
    for text,cuts,end in cues:
        for i in range(cuts[0],end+1):
            assert log[f'{i:04}']['text']==text[:sum(c<=i for c in cuts)],i
    for i in range(1062,1091):
        assert log[f'{i:04}']['text']=='还要更可爱！'[:6-sum(c<=i for c in [1064,1070,1075,1079,1083,1087])],i
    # Check the actual distal contact on the phone and the on-screen playhead.
    touch=[log[str(i)]['miss'] for i in range(1435,1440)]
    assert max(touch)<.001,touch
    assert min(log[str(i)]['miss'] for i in (1423,1448))>5
    assert all(not log[str(i)]['text'] for i in range(1230,1500))
    positions=[log[str(i)]['position'] for i in range(1444,1484)]
    assert positions[0]==1 and positions[-1]==0 and all(a>b for a,b in zip(positions,positions[1:]))
    print('Phone: fingertip miss (cm)',touch,flush=True)
    # Frame-space and world-space checks refer to the actual distal pad.
    down=[1064,1070,1075,1079,1083,1087]
    clearances=[]
    for f0,f1 in zip([1059]+down,down):
        r=log[f'{f1:04}']
        assert abs(r['travel']+.61)<1e-6 and r['miss']<.001
        assert np.linalg.norm(np.subtract(r['contact'],r['del']))<6
        openFrames=[log[f'{i:04}'] for i in range(f0+1,f1)]
        clearances.append(max(s['del'][1]-s['contact'][1] for s in openFrames))
    assert min(clearances)>21,clearances
    for i in [1091,1100,1109,1118]:
        assert log[f'{i:04}']['miss']<.001
    print('Finger clearance above red key (pixels)',clearances,flush=True)
    freeze=(source/'1199.png').read_bytes()
    assert all((source/f'{i}.png').read_bytes()==freeze for i in range(1200,1230))
    assert all((source/f'{i:04}.png').read_bytes()==(source/f'{i+1:04}.png').read_bytes() for i in range(130,180,2))
    pcm=samples(sound)
    dec=np.frombuffer(stream('ffmpeg','-nostdin','-v','error','-i',movie,'-vn','-ar','48000','-ac','2','-f','s16le','pipe:1'),dtype='<i2').reshape(-1,2)
    peaks=[float(np.max(abs(x[1920000:1968000]))) for x in (pcm,dec)]
    assert peaks==[0,0],peaks
    print(info,glitches,peaks,flush=True)
    # Inspect discontinuities, including the end-to-start cut.
    frames=np.frombuffer(stream('ffmpeg','-nostdin','-v','error','-i',movie,'-an','-vf','scale=160:90,format=gray','-f','rawvideo','pipe:1'),dtype=np.uint8).reshape(-1,90,160).astype('float32')
    gaps=np.abs(frames-np.roll(frames,1,axis=0)).mean((1,2))
    assert gaps[0]<10, gaps[0]
    print('Largest changes in luma',[(int(i),round(float(gaps[i]),2)) for i in np.argsort(gaps)[-21:]],'loop',float(gaps[0]),'freeze max',float(max(gaps[1200:1230])),flush=True)
    print('Stationary <0.2',np.where(gaps<.2)[0].tolist()[:100],flush=True)
    (folder/'check.json').write_text(json.dumps(dict(info=info,glitches=glitches,silent=peaks,delta=gaps.tolist())))
    board(folder/'decoded',[0,47,68,89,155,178,197,227,263,286,322,352,387,398,422,463,506,540,610,646,668,723,768,834,871,895,918,969,1018,1049,1076,1118,1139,1155,1185,1199,1279,1324,1397,1489],4,384,out/'story.jpg')
    d=folder/'decoded'
    board(d,[8,19,36,49,79,89,97,106,140,152,158,168,196,207,216,230,251,266,279,292,316,320,340,352,375,387,396,414],4,338,out/'worlds.jpg')
    board(d,[j+t for j in down for t in [-2,-1,0,1]],4,320,out/'delete.jpg')
    board(d,[754,769,828,855,875,884,891,899,908,1262,1284,1324],3,412,out/'detail.jpg')
    prior=out.parent/'animatic-v4'/'01-animatic.mp4'
    if size==(960,540) and prior.exists():
        pick='+'.join(f'eq(n,{f})' for f in [515,529,537,1435,1473])
        run(['-i',prior,'-i',movie,'-filter_complex',f"[0:v][1:v]hstack=inputs=2,select='{pick}',scale=1200:338:flags=lanczos,tile=1x5:padding=4:color=0x152438",'-frames:v','1','-q:v','2',out/'compare.jpg'])
    board(d,[1320,1352,1365,1382,1405,1425,1435,1447,1466,1473,1499,0],3,416,out/'return.jpg')
    board(d,[503,507,509,513,519,525,529,534,538,544,553,560],3,416,out/'cinema.jpg')
    run(['-i',movie,'-ss','14','-t','5.5','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out/'cinema.mp4'])
    splice=('[0:v]split=2[a][b];[a]trim=start_frame=1230:end_frame=1500,setpts=PTS-STARTPTS[v1];'
            '[b]trim=end_frame=60,setpts=PTS-STARTPTS[v2];[0:a]asplit=2[c][d];'
            '[c]atrim=start=41:end=50,asetpts=PTS-STARTPTS[a1];[d]atrim=end=2,asetpts=PTS-STARTPTS[a2];'
            '[v1][a1][v2][a2]concat=n=2:v=1:a=1[video][audio]')
    run(['-i',movie,'-filter_complex',splice,'-map','[video]','-map','[audio]','-c:v','libx264','-crf','15',
          '-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out/'loop.mp4'])
    preview=json.loads(stream('ffprobe','-v','error','-count_frames','-show_entries','stream=duration,nb_read_frames','-of','json',out/'loop.mp4'))
    assert int(preview['streams'][0]['nb_read_frames'])==330
    assert all(float(s['duration'])==11 for s in preview['streams'])
    if size==(960,540):double_preview()
def double_preview():
    # Concatenate picture without the AAC encoder delay. Loop the decoded
    # samples on the exact 50 s boundary and encode the full track once.
    picture=folder/'picture.mp4'
    run(['-i',movie,'-map','0:v','-c','copy',picture])
    (folder/'twice.txt').write_text(("file '"+picture.as_posix()+"'\n")*2,encoding='utf8')
    run(['-f','concat','-safe','0','-i',folder/'twice.txt','-i',movie,
         '-map','0:v','-map','1:a','-af','atrim=end_sample=2400000,aloop=loop=1:size=2400000',
         '-c:v','copy','-c:a','aac','-b:a','192k',folder/'twice.mp4'])
    streams=json.loads(stream('ffprobe','-v','error','-show_entries','stream=start_time,duration,nb_frames','-of','json',folder/'twice.mp4'))['streams']
    assert int(streams[0]['nb_frames'])==3000
    assert all(float(s['start_time'])==0 and float(s['duration'])==100 for s in streams),streams
def playback():
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,args=['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling'])
        page=b.new_page(viewport={'width':960,'height':540})
        def serve(route):
            if route.request.url.endswith('movie.mp4'):
                return route.fulfill(path=movie,content_type='video/mp4')
            return route.fulfill(body='<body style="margin:0"><video style="width:960px" preload="auto" src="movie.mp4"></video></body>',content_type='text/html')
        page.route('**/*',serve)
        page.goto('http://movie.local/')
        results=page.evaluate("""async()=>{
          let v=document.querySelector('video'),frames=0,pts=0,last=0,drops=[],at=performance.now()
          function sample(now,m){
            frames++
            if(m.mediaTime-last>.055)drops.push(Math.round(m.mediaTime*30))
            last=m.mediaTime;pts=m.presentedFrames
            if(!v.ended)v.requestVideoFrameCallback(sample)
          }
          v.requestVideoFrameCallback(sample)
          const ended=new Promise((ok,no)=>{v.onended=()=>ok(1);v.onerror=()=>no(v.error.message);setTimeout(()=>no('timer'),65000)})
          await v.play();await ended
          const q=v.getVideoPlaybackQuality()
          return {seconds:(performance.now()-at)/1000,clock:v.currentTime,speed:v.playbackRate,pts,callbacks:frames,total:q.totalVideoFrames,dropped:q.droppedVideoFrames,missedCallbacks:drops}
        }""")
        print(results,flush=True)
        (folder/'playback.json').write_text(json.dumps(results,indent=2))
        b.close()
if __name__=='__main__':
    verify()
    if '--play' in sys.argv:playback()
