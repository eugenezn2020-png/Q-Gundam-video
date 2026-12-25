"""Synthetic stereo sound for the rig reel. No recorded samples or music."""
import wave
import numpy as np
from pathlib import Path
RATE=48000
FRAME=1600
TAU=np.pi*2

def write_sound(file):
    seed=np.random.default_rng(2801)
    mix=np.zeros((510*FRAME,2))

    def put(f,y,pan=0):
        a=max(0,int(f*FRAME))
        n=min(len(y),len(mix)-a)
        if n<=0:return
        p=np.clip(pan,-1,1)
        gain=np.sqrt([.5-.5*p,.5+.5*p])
        mix[a:a+n]+=y[:n,None]*gain
    def tvec(d):return np.arange(round(RATE*d))/RATE
    def env(t,a=.006,release=.02):
        return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/release)
    def tone(hz):return np.sin(TAU*np.cumsum(hz)/RATE)
    def noise(t,low,high):
        x=seed.normal(size=len(t))
        hz=np.fft.rfftfreq(len(t),1/RATE)
        w=np.minimum(hz/low,1)**2*np.exp(-(hz/high)**2)
        w[0]=0
        y=np.fft.irfft(np.fft.rfft(x)*w,len(t))
        return y/np.std(y)
    def air(f,d,lo,hi,vol,pan=0):
        t=tvec(d)
        put(f,vol*noise(t,lo,hi)*np.sin(np.pi*t/d)**1.7,pan)
    def ring(f,hz,vol,d=.4,pan=.0):
        t=tvec(d)
        y=0
        for a,v,b in [(1,.87,5),(2.008,.36,9),(3.07,.146,14),(4.73,.091,14)]:
            y+=np.sin(t*hz*TAU*a)*v*np.exp(-b*t/d)
        put(f,vol*y*env(t,.002,.016),pan)
    def thunk(f,hz,vol,d=.22,pan=.0):
        t=tvec(d)
        y=tone(hz*(1+.95*np.exp(-32*t)))*np.exp(-6*t/d)
        y+=noise(t,80,540)*np.exp(-13*t/d)*.5
        put(f,y*vol*env(t,.002,.008),pan)
    def latch(f,v,pan=.0):
        thunk(f,206,.52*v,.117,pan)
        for a in [0,.49]:
            t=tvec(.051)
            put(f+a,noise(t,1200,7600)*env(t,.0004,.004)*np.exp(-122*t)*.38*v,pan)
        ring(f+.23,1720,.127*v,.135,pan)
        ring(f+.88,956,.12*v,.108,pan)
    def whir(f,d,h1,h2,vol,pan=0,sharp=.15):
        t=tvec(d)
        h=h1*(h2/h1)**(t/d)
        y=tone(h)+.2*tone(2.03*h)+sharp*noise(t,h1,h2*4)
        put(f,vol*env(t,min(.06,d*.26),min(.04,d*.28))*y,pan)
    def call(f,hz,d,vol,pan,up=1.4):
        t=tvec(d)
        h=hz*(1+(up-1)*np.sin(t/d*np.pi*.72)**2)*(1+.021*np.sin(TAU*t*26))
        y=tone(h)+.24*tone(h*2)+.055*tone(h*4)
        put(f,vol*y*env(t,.022,.042)*(1-.34*t/d),pan)

    # Soft room and a pair of roller beds. The bearing pulses speed up with acceleration.
    for pan in [-.76,.76]:
        t=tvec(17)
        put(0,.0022*noise(t,62,490)*env(t,.1,.45),pan)
        t=tvec(4.62);k=t*30
        speed=np.interp(k,[0,30,59,106,123,139],[.61,.89,1,.95,.79,.01])
        phase=np.cumsum(12.9*speed)/RATE
        motor=78+188*speed
        y=.021*noise(t,80,570)+.008*noise(t,680,3130)
        y+=.015*tone(motor)+.007*tone(motor*1.53)
        y*=.79+.15*np.sin(TAU*phase)+.09*np.cos(TAU*3*phase+.45*pan)
        put(0,y*env(t,.026,.433),pan)
    for f in [3,17,32,47,93,109]:
        thunk(f,114,.125,.149,.15)
        air(f-1,.24,340,1390,.031,-.25)
        latch(f+1,.104)
    for f in (5,89,450):
        air(f,.69 if f<200 else .41,120,1070,.054,-.3)
        whir(f,.49 if f<200 else .26,272,554,.029,-.4,.32)
    for f,pan in [(44,.59),(83,-.67)]:
        air(f,.84,136,920,.064,pan)
        whir(f+.2,.606,335,129,.031,pan)
        air(f+11,.61,611,5200,.025,-pan)
    # Tyres lock first. Then the little passenger goes up and lands.
    thunk(117,102,.215)
    for j in [0,1]:
        t=tvec(.66)
        base=(960-j*90)*(1-.38*t/.66)*(1+.045*np.sin(55*t))
        y=.047*tone(base)+.042*noise(t,435,4650)+.065*noise(t,80,840)
        put(117+j*1.7,y*env(t,.048,.26),.35-j*.83)
    for _ in range(36):
        ring(seed.uniform(118,139),seed.uniform(1640,4600),seed.uniform(.008,.03),.073,-.46)
    call(126,559,.32,.107,.12,2.08)
    thunk(138,107,.202)
    latch(138.5,.36)
    ring(139,932,.143,.43,.24)
    whir(143,.27,311,138,.032,0)

    # Two questions, two answers, a catch. Silence between calls is part of the timing.
    for f in (153,167,196,210,234):latch(f,.085,-.13)
    call(173,474,.218,.124,-.16,1.45)
    ring(184,987,.134,.44,.32);ring(188,1318,.128,.48,.32)
    call(195,671,.22,.117,-.2,.73)
    ring(204,1318,.139,.44,.29);ring(208,987,.116,.47,.29)
    thunk(218,186,.106)
    call(220,621,.205,.087,-.18,1.16)
    for k,h in enumerate([988,1318,1480,1975]):ring(221+2.2*k,h,.102,.53,.31)
    thunk(231,201,.105,.134);latch(232,.156)
    # Sliding hatch, footsteps, fist bump, lock.
    latch(248,.36)
    whir(250,.554,171,519,.052,.01,.46)
    air(250,.45,550,3500,.022)
    latch(267,.269);thunk(268,101,.133)
    whir(271,.18,271,192,.034,.26)
    call(276,1130,.246,.085,.26,.72)
    ring(281,1760,.083,.335,.2)
    thunk(291,293,.109,.099)
    ring(292,1174,.097,.235,.09)
    thunk(298,349,.081,.107)
    call(303,870,.142,.071,.08,1.33)
    whir(305,.257,219,352,.027,-.3)
    latch(316,.122,-.21)
    thunk(319,207,.147,.126,-.08)
    ring(319,1318,.22,.76);ring(319.5,1975,.061,.69)
    call(323,592,.182,.083,.04,.67)
    whir(328,.315,465,138,.047,0,.39)
    latch(338,.481);thunk(338.2,93,.26)
    ring(342,988,.066,.222)

    # Shoulder servo, magnetic catch and mechanical seating of the other hand.
    whir(348,.24,292,183,.043,-.2)
    air(353,.613,109,1534,.046,.27)
    whir(359,.573,148,319,.032,.29)
    latch(378,.161,.22);thunk(383,158,.157,.134,.23)
    latch(386,.49,.12);latch(389.7,.417,.15)
    thunk(390,76,.234,.32,.23)
    for j in range(4):ring(391+j*1.8,647*1.19**j,.056,.19,.28)
    air(393,.837,96,650,.084,.28)
    air(401,.56,440,3200,.031,-.1)
    whir(402,.481,350,139,.052,.17)
    latch(419,.29);latch(426,.48,-.09);thunk(426,88,.151)
    # Wind-up, single beam, glass, recoil, two wheel contacts and deadpan.
    ring(433,746,.070,.26,.5)
    whir(439,.837,154,1022,.046,-.22)
    air(442,.8,300,5600,.034,-.2)
    thunk(452,102,.23,.14,-.4)
    latch(457,.28,-.28)
    whir(462,.195,850,3092,.058,.04)
    thunk(465,62,.623,.52)
    air(464.7,.204,148,5202,.157,-.12)
    whir(465,.246,1746,91,.176,.07,.23)
    thunk(466,89,.35,.29,.36)
    air(465.6,.22,2130,11390,.091,.45)
    for i in range(55):
        delay=seed.exponential(.14)
        ring(466+delay*30,seed.uniform(987,4998),.05*np.exp(-delay*2),seed.uniform(.119,.451),seed.uniform(-.3,.75))
    call(471,795,.16,.114,-.35,1.6)
    thunk(484,81,.424,.314,-.28);latch(485,.36,-.14)
    thunk(488,119,.167,.159,-.13);latch(490,.227)
    whir(493,.215,267,97,.051,-.22)
    call(501,319,.189,.061,-.08,.77)
    # Mild early room reflections and a soft output ceiling.
    dry=mix.copy()
    for t,g in [(.019,.116),(.034,.084),(.061,.048),(.117,.028)]:
        k=int(t*RATE)
        mix[k:]+=dry[:-k,::-1]*g
    # A quiet bed under the gesture exchange keeps the pauses; trim fast transients.
    f=np.arange(len(mix))/FRAME
    dynamics=np.interp(f,[0,115,137,150,335,355,433,452,467,483,495,509],
        [1.02,1.02,1.05,1.37,1.37,1.32,1.32,1.14,1.,1.08,1.28,1.28])
    mix=np.tanh(mix*dynamics[:,None]*2.88)*.87
    mix[-4800:]*=np.linspace(1,0,4800)[:,None]
    with wave.open(str(file),'wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE)
        w.writeframes(np.rint(mix*32767).astype('<i2').tobytes())

if __name__=='__main__':
    write_sound(Path(__file__).resolve().parents[1]/'.work/motion/rig.wav')
