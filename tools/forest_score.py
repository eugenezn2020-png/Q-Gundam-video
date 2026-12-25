"""Alternate stage 7 music edit. Only the stereo score changes before master gain."""
import numpy as np
from soundtrack import ROOT,AUDIO,STEMS as OLD_STEMS,NAMES,F,L,SR,read,ff,ride,cut,mix,db
from foley7 import DELETES,WORDS

OUT=ROOT/'out'/'sound-v2'
MASTER=OUT/'01-mix.wav'
MOVIE=OUT/'01-stage7-forest.mp4'
STEMS=OLD_STEMS/'forest'
WORK=ROOT/'.work'/'mix7b'
TAKE=AUDIO/'source'/'forest'/'score.wav'

def score():
    source=read(TAKE)
    assert source.shape==(42*SR,2)
    x=np.zeros((L,2),np.float32)
    # Preserve adjacent source samples where playback crosses the movie boundary.
    x[1440*F:]=source[:2*SR]
    # The recorded score has a natural rest after the magical swell. Slow its
    # entire reprise slightly there, so the orchestral hit coincides with F1185.
    pause=913*F
    x[:pause]=source[2*SR:2*SR+pause]
    ratio=(39*SR-pause)/(1185*F-pause)
    y=ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-af',f'atempo={ratio:.8f}',
         '-f','f32le','-',data=source[2*SR+pause:].tobytes())
    y=np.frombuffer(y,'<f4').reshape(-1,2)
    x[pause:1200*F]=y[:1200*F-pause]
    x[pause:pause+600]*=np.linspace(0,1,600)[:,None]
    x[pause-600:pause]*=np.linspace(1,0,600)[:,None]
    # Keep the lyrical line audible as the scene goes under water.
    water=x[300*F:361*F]
    low=ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-af','lowpass=f=1480:p=2','-f','f32le','-',data=water.tobytes())
    amount=np.interp(np.arange(len(water))/F,[0,6,55,61],[0,.88,.88,0])[:,None]
    water+=(np.frombuffer(low,'<f4').reshape(-1,2)-water)*amount
    # Follow whole phrases. Leave the short silence and the solitary pluck at the stare.
    ride(x,[(0,2.0),(52,2),(90,2.8),(139,2.6),(202,2.3),(227,4.3),
            (253,3.8),(275,2.3),(300,2.3),(333,4.1),(356,3.3),(372,1.8),
            (406,1.7),(444,.4),(470,.3),(495,1.2),(520,.8),(548,1.7),
            (566,.6),(602,.6),(620,2.1),(631,4.8),(650,4.8),(660,-.7),
            (665,-.7),(685,1),(742,.6),(771,1.8),(816,1.2),(848,1.1),
            (871,3.8),(900,4.1),(917,4.6),(940,3.8),(966,2.6),(987,2.9),
            (998,-.9),(1017,-.7),(1055,-1),(1063,-1.5),(1114,-1.3),
            (1130,-.4),(1140,-1.2),(1161,-2.7),(1172,-1.7),(1185,-3.5),
            (1199,-4.8),(1440,1.7),(1475,2.8),(1497,2),(1499,2)])
    for frames,dip in [(DELETES+WORDS,1.6),([76,156,196,216,507,606,662,869,906,967,989,1139,1158,1185],2.6)]:
        for at in frames:
            section=x[(at-1)*F:(at+4)*F]
            section*=db(np.interp(np.arange(len(section))/F,[0,.95,1.63,5],[0,-dip,-dip,0]))[:,None]
    # Push the acoustic lead past the visor chirps while retaining the original FX timings.
    ride(x,[(0,3.1),(58,3.1),(127,3.35),(206,3.3),(237,3.7),(282,3.35),
            (315,2.65),(359,3.35),(402,3.1),(445,2),(497,1.55),(550,1.86),
            (594,1.5),(630,3.3),(659,2.4),(702,2.7),(816,2.65),(866,2.6),
            (911,2.8),(968,3.6),(992,2.15),(1028,1.87),(1063,1.35),(1119,1.45),
            (1166,1.15),(1184,1.1),(1189,.5),(1440,2.2),(1485,3.1),(1499,3.1)])
    cut(x)
    return x

def buses():
    tracks={name:read(OLD_STEMS/(name+'.wav')) for name in NAMES if name!='music'}
    tracks['music']=score()
    return tracks

def listening_copy():
    # Audition the same Sound performance uninterrupted, with the pickup first.
    # Match the end timing of the picture edit and keep the complete recorded decay.
    source=read(TAKE)
    start=(913+60)*F
    ratio=(39*SR-913*F)/(1185*F-913*F)
    tail=ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-af',f'atempo={ratio:.8f}',
            '-f','f32le','-',data=source[start:].tobytes())
    cue=np.concatenate([source[:start],np.frombuffer(tail,'<f4').reshape(-1,2)])
    cue[start-600:start]*=np.linspace(1,0,600)[:,None]
    cue[start:start+600]*=np.linspace(0,1,600)[:,None]
    cue=cue[SR:]
    cue[:640]*=np.linspace(0,1,640)[:,None]
    cue[-3000:]*=np.linspace(1,0,3000)[:,None]
    from soundtrack import save,measure
    wav=OUT/'01-forest-theme.wav'
    mp3=OUT/'01-forest-theme.mp3'
    save(wav,cue)
    levels=measure(wav)
    save(wav,cue*db(min(-14.8-levels['i'],-1.65-levels['tp'])))
    ff('-i',wav,'-c:a','libmp3lame','-q:a',1,mp3)
    assert abs(len(read(mp3))-len(cue))<1152
    print('Music only',len(cue)/SR,measure(wav))

if __name__=='__main__':
    mix(buses,work=WORK,stems=STEMS,out=OUT,movie=MOVIE,master=MASTER,ceiling=-2.03)
    listening_copy()
