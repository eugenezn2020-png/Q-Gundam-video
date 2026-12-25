"""Stage 7 preview. Edit the supplied Sound take, synthesize only foley, and stream-copy picture."""
import json, subprocess
from pathlib import Path
import numpy as np
import foley7 as sound
from foley7 import SR,F,L,DELETES,TYPING,WORDS

ROOT=Path(__file__).resolve().parents[1]
AUDIO=ROOT/'audio'
STEMS=AUDIO/'stems'
WORK=ROOT/'.work'/'mix7'
OUT=ROOT/'out'/'sound'
SOURCE=ROOT/'out'/'animation'/'01-stage6.mp4'
MOVIE=OUT/'01-stage7.mp4'
MASTER=OUT/'01-mix.wav'
NAMES=['music','voice','mech','fx','room']
TAKE=AUDIO/'source'/'original.wav'
TARGET=-14.0
def ff(*args,data=None):
    return subprocess.run(['ffmpeg','-hide_banner','-nostdin','-y','-v','error',*map(str,args)],
                          input=data,stdout=subprocess.PIPE,check=True).stdout
def read(path):
    return np.frombuffer(ff('-i',path,'-map','0:a:0','-ar',SR,'-ac',2,'-f','f32le','-'),'<f4').reshape(-1,2)
def save(path,x):
    ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-c:a','pcm_s24le',path,data=np.asarray(x,dtype='<f4').tobytes())
def measure(path):
    result=subprocess.run(['ffmpeg','-v','info','-nostdin','-i',str(path),'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,check=True)
    txt=result.stderr.decode('utf8',errors='replace')
    info=json.loads(txt[txt.rindex('{'):txt.rindex('}')+1])
    return {k:float(info['input_'+k]) for k in ['i','tp','lra']}
def db(x):
    return 10**(x/20)
def ride(x,points):
    f=np.arange(len(x))/F
    pos,levels=zip(*points)
    x*=db(np.interp(f,pos,levels))[:,None]
def cut(x):
    # The 1-frame handles are silent to keep transform coding away from the freeze.
    x[1197*F:1199*F]*=np.linspace(1,0,2*F)[:,None]
    x[1199*F:1231*F]=0
    x[1231*F:1233*F]*=np.linspace(0,1,2*F)[:,None]
def music():
    source=read(TAKE)
    assert source.shape==(42*SR,2)
    x=np.zeros((L,2),np.float32)
    # The first two seconds sit immediately before the opening on a loop.
    x[1440*F:]=source[:2*SR]
    x[:1140*F]=source[2*SR:40*SR]
    # Pocket for the weapon catch, then sync the recorded ending with the beam.
    x[1155*F:1200*F]=source[40*SR:round(41.5*SR)]
    x[1139*F:1140*F]*=np.linspace(1,0,F)[:,None]
    x[1155*F:1155*F+240]*=np.linspace(0,1,240)[:,None]
    # The same acoustic transition as the picture: submerge the score, open up on paper.
    water=x[300*F:361*F]
    low=ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-af','lowpass=f=1150:p=2,lowpass=f=1680:p=2','-f','f32le','-',data=water.tobytes())
    filt=np.frombuffer(low,'<f4').reshape(-1,2)
    blend=np.interp(np.arange(len(water))/F,[0,5,55,61],[0,.97,.97,0])[:,None]
    water+=(filt-water)*blend
    # Preserve the short musical rests. The second key region deliberately gets more room.
    ride(x,[(0,-2),(40,-1.7),(60,-2.5),(98,-1.9),(120,-1),(129,1.75),(173,1.75),
        (181,-.6),(231,-.8),(240,1),(244,7.1),(296,7.1),(301,4.8),(353,4.8),
        (360,1.1),(411,1.4),(422,-.8),(460,-2),(494,-3.4),(502,-5),(508,-3.8),
        (517,-1.8),(543,-2.2),(561,-4.3),(584,-4),(598,-2.6),(606,-5.7),(628,-4.5),
        (634,1.2),(659,1.2),(662,-4.9),(672,-2.4),(687,1.6),(745,1.6),(750,0),
        (818,.4),(839,0),(842,-5.7),(862,-5.9),(869,-2.9),(881,-2.1),(897,-3.6),
        (908,-3),(916,0),(927,1.4),(944,1.2),(964,-2),(979,.5),(989,-.7),
        (1006,-1.8),(1037,-2.8),(1059,-5.1),(1089,-5.6),(1119,-5.3),(1131,-2.2),
        (1139,-4.6),(1155,-3.3),(1174,-2.2),(1185,-4.2),(1198,-6.3),(1440,-6),
        (1450,-5.6),(1476,-2.9),(1499,-2)])
    # Local dips, at the character and prop attacks, rather than pumping the whole bus.
    gain=np.ones(L)
    for hits,amount in [(sum(TYPING,[]),1.65),(DELETES+WORDS,2.4),
                        ([11,29,76,104,134,156,196,216,321,378,395,431,507,513,
                          662,721,750,777,820,869,891,906,967,989,1034,1139,1158,1185],2.75)]:
        for f in hits:
            a=round((f-1)*F)
            b=round((f+(3.1 if amount<2.7 else 6.1))*F)
            u=np.arange(b-a)/F
            gain[a:b]=np.minimum(gain[a:b],db(np.interp(u,[0,.92,1.82,u[-1]],[0,-amount,-amount,0])))
    x*=gain[:,None]
    return x
def build():
    sound.rng=np.random.default_rng(717104)
    buses={'music':music(),'voice':sound.voices(),'mech':sound.mechanics(),'room':sound.ambience(),'fx':sound.effects()}
    ride(buses['voice'],[(0,0),(120,-.4),(201,1.25),(282,-.7),(360,0),(638,0),(662,.6),(689,-1),(807,-.6),(863,.5),(902,0),(928,1),(984,-.6),(1109,-.4),(1187,.9),(1231,-1.9),(1360,-1),(1390,-2),(1499,0)])
    ride(buses['mech'],[(0,1.6),(81,1.2),(170,.7),(257,.2),(438,.6),(598,1.1),(679,0),(895,.5),(932,-.7),(977,-.5),(1008,-2),(1061,0),(1139,-1),(1158,.4),(1188,0),(1231,-2.5),(1430,-2),(1478,1.6),(1499,1.6)])
    ride(buses['room'],[(0,0),(167,-1),(180,-3),(221,-4),(248,0),(295,-1),(300,-3.8),(356,-3),(374,0),(615,0),(626,-2),(659,-2),(676,0),(1200,0),(1231,1),(1346,1),(1390,-1),(1482,0)])
    ride(buses['fx'],[(0,0),(111,.4),(176,.2),(184,-2.5),(223,-2.5),(240,0),(299,-.1),(359,-1.4),(398,-1.4),
        (427,.7),(486,1.4),(507,-1.1),(529,0),(557,1.7),(595,1.1),(605,-2.55),(620,-2.55),(637,-3),(661,-2.4),
        (682,.6),(872,-.9),(913,-.8),(1026,0),(1062,1.1),(1089,1.1),(1118,.6),(1139,-1.6),(1184,-2.2),(1197,-1.4),
        (1231,-3.8),(1435,-3),(1444,-2.2),(1477,-1.5),(1499,0)])
    # Keep the short calls behind the glass accents, and expose the key return springs.
    ride(buses['voice'],[(0,-2.2),(185,-2.2),(221,-.3),(361,-1.1),(418,-2.1),(499,-1.3),
        (569,-.3),(656,-.7),(663,-1.4),(724,-1.2),(940,-2),(970,-1.5),(1098,-.4),(1198,-.7),
        (1330,-2.7),(1397,-2.7),(1499,-2.2)])
    ride(buses['music'],[(0,0),(378,0),(396,1.4),(413,0),(852,0),(869,1.1),(880,.2),(897,0),
        (1038,0),(1060,-.4),(1119,-.7),(1141,0),(1179,0),(1185,-2.3),(1194,-2.3),(1440,0)])
    for k,y in buses.items():
        cut(y)
        assert np.isfinite(y).all()
    return buses
def limit_envelope(x,boost,ceiling):
    # Common look-ahead gain across all stems. 1 ms peak buckets, smooth 6 ms attack and 74 ms release.
    peak=np.abs(x).reshape(-1,96).max(axis=1)
    db_reduction=np.maximum(0,20*np.log10(np.maximum(peak,1e-8))+boost-ceiling)
    g=db_reduction.copy()
    for j in range(-6,75):
        g=np.maximum(g,np.roll(db_reduction,j)*np.clip(1.02-(abs(j)-1)/(6 if j<0 else 74),0,1)**2)
    return db(boost-np.interp(np.arange(L),np.arange(len(g))*48+24,g,period=L)).astype('f4')[:,None]
def mix(build_buses=build,*,work=WORK,stems=STEMS,out=OUT,movie=MOVIE,master=MASTER,ceiling=-1.83):
    for folder in (work,stems,out):folder.mkdir(parents=True,exist_ok=True)
    buses=build_buses()
    dry=sum(buses[k] for k in NAMES)
    p=work/'pass.wav'
    save(p,dry*.43)
    boost=TARGET-measure(p)['i']+20*np.log10(.43)
    for i in range(5):
        gain=limit_envelope(dry,boost,ceiling)
        save(p,dry*gain)
        result=measure(p)
        print('Pass',i+1,result,'lift',round(boost,2),'dB',flush=True)
        if abs(TARGET-result['i'])<.06 and result['tp']< -1.39:break
        boost+=TARGET-result['i']
        ceiling-=max(0,result['tp']+1.48)
    # Render separate 24-bit post-fader files. The master is the unity sum of these stems.
    args=[]
    for name in NAMES:
        path=stems/(name+'.wav')
        y=buses[name]*gain
        assert abs(y).max()<1,(name,abs(y).max())
        save(path,y)
        args.extend(['-i',path])
    ff(*args,'-filter_complex','amix=inputs=5:normalize=0:duration=longest:dropout_transition=0','-ar',SR,'-c:a','pcm_s24le',master)
    ff('-i',SOURCE,'-i',master,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-ar',SR,
       '-movflags','+faststart','-metadata','title=01 和小精灵 · 第七阶段审片',movie)
    ff('-i',movie,'-an','-vf',r'select=not(mod(n\,15)),scale=288:162:flags=lanczos,tile=10x10:padding=2:color=0x101721','-frames:v',1,'-q:v',2,out/'contact.jpg')
    ff('-i',master,'-c:a','libmp3lame','-q:a',2,out/'01-mix.mp3')
    print('WAV',measure(master),'MP4',measure(movie),movie.stat().st_size,flush=True)
if __name__=='__main__':mix()
