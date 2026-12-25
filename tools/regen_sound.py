"""Deterministic, nonmusical mechanical effects. Cues use absolute film frames."""
import wave
import numpy as np

RATE=48000
def sound(path):
    mix=np.zeros((5*RATE,2))
    rng=np.random.default_rng(2801)
    def sec(d):return np.arange(round(RATE*d))/RATE
    def put(frame,y,pan=0):
        start=round((frame-30)*1600)
        n=min(len(y),len(mix)-start)
        pan=np.clip(pan,-.98,.98)
        mix[start:start+n]+=y[:n,None]*np.sqrt([.5-.5*pan,.5+.5*pan])
    def noise(t,lo,hi):
        f=np.fft.rfftfreq(len(t),1/RATE)
        a=np.fft.rfft(rng.normal(size=len(t)))
        x=np.fft.irfft(a*np.minimum(f/lo,1)**2*np.exp(-(f/hi)**2),len(t))
        return x/np.std(x)
    def fade(t,a=.005,r=.017):
        return np.clip(t/a,0,1)*np.clip((t[-1]-t)/r,0,1)
    def bent(hz):return np.sin(2*np.pi*np.cumsum(hz)/RATE)
    def thud(frame,v,pan=0,hz=104):
        t=sec(.186)
        low=bent(hz*(.68+1.82*np.exp(-t*48)))
        hit=noise(t,222,1860)
        put(frame,v*fade(t,.0015,.01)*(.78*low*np.exp(-t*23)+.39*hit*np.exp(-t*70)),pan)
    def snap(frame,v,pan):
        t=sec(.055)
        x=noise(t,2200,9450)*np.exp(-t*132)+noise(t,670,2100)*np.exp(-t*57)*.39
        put(frame,v*x*fade(t,.00034,.003),pan)
    def chirr(frame,d,lo,hi,v,pan):
        t=sec(d);q=t/d
        hz=(lo+(hi-lo)*np.sin(q*np.pi*.71)**2)*(1+.019*np.sin(139*t)+.09*np.exp(-q*20))
        x=bent(hz)+.147*bent(2.014*hz)+.044*noise(t,lo,hi*2)
        put(frame,x*v*fade(t,.014,.046)*(1-.39*q),pan)
    # Rolling bearings give way to a muffled, tacky stop on clay.
    for pan in [-.64,.64]:
        t=sec(5.)
        v=np.interp(t,[0,.73,1.32,2.36,3.05,3.52,4.34,5],[.84,.98,.83,.73,1,.01,.01,.305])
        motor=.016*bent((81+128*v)*(1+.022*np.sin(t*27)))
        roll= .029*noise(t,95,880)+.009*noise(t,835,3510)
        env=.82+.13*np.sin(87*t+pan)+.048*np.sin(201*t)
        put(30,((roll*env+motor)*v+.003*noise(t,90,860))*fade(t,.033,.14),pan)
    for f in (34,41,46,48,53,82,99,108,117):
        thud(f,.103 if f!=48 else .17,-.17)
        snap(f+.3,.052,.08)
    # Servo chatter, the rider, the petal sticking, peeling and the catch.
    chirr(37,.212,597,1115,.079,-.19)
    chirr(48,.158,1340,1800,.057,.38)
    chirr(53,.11,1784,1295,.049,.4)
    t=sec(.233)
    put(70,.04*noise(t,1410,5380)*np.sin(np.pi*t/.233)**2,.57)
    thud(76,.22,.19,227);snap(76.22,.17,.24)
    chirr(77,.133,914,1698,.083,.08)
    chirr(84,.21,785,1433,.063,.37)
    for i in range(9):snap(87.8+i*.41,.038+.024*rng.random(),.24)
    thud(92,.127,.22,320)
    thud(99,.124,.37,147)
    chirr(102,.26,1057,1490,.059,.28)
    # Separate noise seeds and stereo envelopes for each disintegration.
    for start,side in [(60,1),(120,-1)]:
        for pan in [-.83,.83]:
            t=sec(.57);q=t/.57
            x=noise(t,85,603);wind=noise(t,640,3060);sand=noise(t,3840,12300)
            rush=.078*x+.047*wind+.014*sand*(.45+.55*q)
            pos=.38-pan*side*.105
            env=np.exp(-((q-pos)/.238)**2)*fade(t,.09,.16)
            put(start-2,rush*env,pan)
        for i in range(36):
            d=rng.uniform(1.7,8.65)
            snap(start+d,rng.uniform(.014,.069),side*(.92-.223*d))
        thud(start+4.06,.244,0,64)
        chirr(start+5.71,.092,277,786,.045,.12)
        snap(start+7.96,.206,.07);snap(start+8.86,.109,-.14)
        thud(start+8.04,.205,.025,211)
        t=sec(.069)
        put(start+8,.048*np.sign(bent(514+170*np.sin(433*t)))*noise(t,1060,5430)*fade(t,.002,.009),-.04)
    chirr(69.3,.142,669,1512,.083,.06)
    # The sole pulls a rubbery thread; it breaks and the print lands twice.
    thud(132,.182,-.23,87)
    t=sec(.58)
    pull=bent(138+570*t*t+26*np.sin(t*62))
    put(133,(.057*pull+.027*noise(t,150,1280))*fade(t,.154,.073),-.3)
    for i in range(9):thud(136+.96*i,.045,-.31,178+rng.random()*146)
    snap(148,.137,-.31)
    chirr(149,.142,452,1220,.072,-.22)
    thud(155.8,.244,.06,169);snap(156,.122,0)
    thud(164,.126,.41,381)
    chirr(167,.248,957,583,.069,.31)
    mix=np.tanh(mix*3.66)
    mix*=.811/max(np.max(abs(mix)),.001)
    with wave.open(str(path),'wb') as f:
        f.setparams((2,2,RATE,0,'NONE','not compressed'))
        f.writeframes(np.round(mix*32767).astype('<i2').tobytes())
