"""Extend the approved second score using a reprise from the same recording."""
import numpy as np
from soundtrack import AUDIO,ROOT,SR,F,NAMES,read,save,measure,ff,db
from forest_score import TAKE,STEMS as APPROVED

WORK=ROOT/'.work'/'finish8'
STEMS=AUDIO/'stems'/'continuous'
OUT=ROOT/'out'/'sound-v3'
MASTER=OUT/'01-mix.wav'

def reprise():
    # The uncut bell and woodwind phrase resolves into a string tail.
    # Keep its pitch. Time the natural release to overlap the rewind pickup.
    take=read(TAKE)
    piece=take[round(23.99*SR):round(32.46*SR)]
    y=ff('-f','f32le','-ar',SR,'-ac',2,'-i','-','-af',
         'atempo=0.885,highshelf=f=4750:g=-1.7','-f','f32le','-',data=piece.tobytes())
    y=np.frombuffer(y,dtype='<f4').reshape(-1,2).copy()
    anchor=round(39.836*SR)
    t=(anchor+np.arange(len(y)))/SR
    # Acoustic perspective pulls back with the camera. Preserve the fingertip click.
    vol=np.interp(t,[39.83,40,40.85,41.9,43,44.65,45.34,46.16,47.1,47.8,48.55,49.38],
                    [-4,-3.5,-4.2,-5.1,-4.2,-3.4,-4.2,-2.9,-1.1,-1.6,-.3,-.8])
    y*=(db(vol)*np.minimum(np.arange(len(y))/(.023*SR),1)*np.clip((t[-1]-t)/.19,0,1))[:,None]
    return anchor,y

def build():
    for d in (WORK,STEMS,OUT):d.mkdir(parents=True,exist_ok=True)
    trim=db(.46)
    for name in NAMES[1:]:
        save(STEMS/(name+'.wav'),trim*read(APPROVED/(name+'.wav')))
    old=read(APPROVED/'music.wav')
    music=old.copy()
    start,y=reprise()
    music[start:start+len(y)]+=y
    assert np.max(abs(music))<1
    save(STEMS/'music.wav',music*trim)
    # One common gain trim for the new integrated loudness, without changing the FX balance.
    ff(*(z for name in NAMES for z in ('-i',STEMS/(name+'.wav'))),
        '-filter_complex','amix=inputs=5:normalize=0:duration=longest:dropout_transition=0',
        '-ar',SR,'-c:a','pcm_s24le',MASTER)
    x=read(MASTER)
    ref=read(ROOT/'out'/'sound-v2'/'01-mix.wav')
    assert np.max(np.abs(x[:start]-trim*ref[:start]))<1e-6 and np.max(np.abs(x[1490*F:]-trim*ref[1490*F:]))<1e-6
    print('Master',measure(MASTER),'reprise seconds',start/SR,(start+len(y))/SR)
    levels=20*np.log10(np.std(music[39*SR:].reshape(44,-1),axis=1)+1e-9)
    print('Music 39–50 s, 250 ms RMS',np.round(levels).astype(int))
    assert np.min(levels[4:])>-45
    ff('-i',MASTER,'-c:a','libmp3lame','-q:a',1,OUT/'01-mix.mp3')
    ff('-i',STEMS/'music.wav','-c:a','libmp3lame','-q:a',1,OUT/'01-music.mp3')
    ff('-i',MASTER,'-af','aloop=loop=1:size=2400000,atrim=start=37:end=54,asetpts=PTS-STARTPTS','-c:a','pcm_s16le',WORK/'listen.wav')
if __name__=='__main__':build()
