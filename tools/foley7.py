"""Stage 7. Non-musical effects designed against the 30 fps picture, in cm-independent stereo."""
import numpy as np
from math import pi

SR=48000
F=1600
L=1500*F
rng=np.random.default_rng(717104)
TAU=pi*2
def clock(d):return np.arange(round(d*SR))/SR
def env(t,a=.004,r=.014):
    return np.minimum(t/a,1)*np.minimum((t[-1]-t)/r,1)
def osc(hz):return np.sin(TAU*np.cumsum(hz)/SR)
def noise(t,lo,hi):
    n=len(t)
    k=np.fft.rfftfreq(n,1/SR)
    spec=np.fft.rfft(rng.standard_normal(n))*np.minimum(1,k/lo)**2*np.exp(-(k/hi)**2)
    y=np.fft.irfft(spec,n)
    return y/y.std()

class Stem:
    def __init__(self):
        self.x=np.zeros((L,2),np.float32)
    def put(self,f,w,v=1,p=0):
        # Frame zero is in the middle of a continuous glide.
        i=round(f*F)%L
        if np.ndim(p)==0:
            w=w[:,None]*np.sqrt([.5-.48*p,.5+.48*p])
        else:w=w[:,None]*np.sqrt(np.stack((.5-.48*p,.5+.48*p),axis=1))
        k=min(len(w),L-i)
        self.x[i:i+k]+=v*w[:k]
        if k<len(w):self.x[:len(w)-k]+=v*w[k:]
    def gas(self,f,d,lo,hi,v,p=0,a=.01,r=.06):
        t=clock(d)
        self.put(f,noise(t,lo,hi)*env(t,a,r),v,p)
    def wind(self,f,d,lo,hi,v,p=0):
        t=clock(d)
        self.put(f,noise(t,lo,hi)*np.sin(pi*t/d)**1.8,v,p)
    def body(self,f,vol,hz=135,d=.23,p=0):
        t=clock(d)
        h=hz*(.74+1.9*np.exp(-84*t))
        w=osc(h)*np.exp(-5.4*t/d)+.42*noise(t,1.4*hz,5*hz)*np.exp(-13*t/d)
        self.put(f,w*env(t,.001,.008),vol,p)
    def tick(self,f,v,p=0,c=1):
        t=clock(.071)
        y=.89*noise(t,3000*c,8700*c)*np.exp(-214*t)+.62*noise(t,800*c,3421*c)*np.exp(-101*t)
        self.put(f,y*env(t,.00041,.006),v,p)
    def reson(self,f,hz,v,d,p=0,glass=False):
        # Damped inharmonic modes of the struck object.
        t=clock(d)
        modes=[(1,1),(1.524,.35),(2.663,.24),(3.061,.17)] if glass else [(1,1),(2.17,.39),(3.31,.18),(4.89,.085)]
        w=sum(a*np.sin(t*TAU*hz*k)*np.exp(-(4.8+2.3*j)*t/d) for j,(k,a) in enumerate(modes) if hz*k<18500)
        self.put(f,w*env(t,.0008,.012),v,p)
    def sweep(self,f,d,lo,hi,v,p=0,wobble=0):
        t=clock(d)
        h=lo*(hi/lo)**(t/d)*(1+wobble*np.sin(97*t))
        y=osc(h)+.16*osc(h*2.71)+.092*noise(t,900,3230)
        self.put(f,y*env(t,min(d*.17,.021),d*.29),v,p)
    def lock(self,f,v,p=0):
        self.tick(f,.19*v,p,.85)
        self.body(f,.22*v,202,.125,p)
        self.reson(f+.18,1220,.066*v,.116,p)
        self.tick(f+1,.093*v,p)
        self.reson(f+1,726,.047*v,.156,p)
    def servo(self,f,d,a,b,v=.041,p=0):
        t=clock(d)
        h=a*(b/a)**(.5-.5*np.cos(pi*t/d))
        y=(osc(h)+.37*osc(h*3.14)+.24*noise(t,563,2740))*(.76+.24*osc(h*.051))
        self.put(f,y*env(t,.024,.044),v,p)
        self.tick(f+30*d-.55,.38*v,p,.61)
    def roll(self,f,d,v,accel=0,p=0,stone=1):
        t=clock(d)
        u=t/d
        speed=1+accel*(u-.5)+.075*np.cos(7*t)
        axis=osc(speed*13.42)
        for side in [-1,1]:
            rumble=noise(t,94,489)+stone*.33*noise(t,636,3821)
            motor=osc(197*speed+4*side)
            y=(rumble+.4*motor)*(.8+.14*axis+.14*osc(speed*28.7))
            self.put(f,y*env(t,.05,.087),v,p+side*.26)
    def space(self,taps):
        dry=self.x.copy()
        for delay,gain in taps:
            self.x+=gain*np.roll(dry[:,::-1],round(delay*SR),axis=0)

def voices():
    s=Stem()
    def robot(f,kind,v=.15,p=-.09,rate=1):
        # The visor is an FM transducer. Use glides and breath gates, no tune or speech.
        length,shape,shiver,rateHz={
            'ask':(.28,[464,513,455,790,1155,1080],.016,29),
            'joy':(.33,[680,1040,965,1390,1050],.08,21),
            'worry':(.38,[947,1152,796,740,485],.089,14),
            'shock':(.215,[386,684,1732,2030,1685],.026,25),
            'annoyed':(.44,[259,192,150,166,132],.064,21),
            'sigh':(.36,[642,507,358,272,178],.025,9),
            'laugh':(.31,[589,1165,1054,771,505],.075,12)
        }[kind]
        d=length/rate
        t=clock(d)
        u=t/d
        h=np.interp(u,np.linspace(0,1,len(shape)),shape)*rate*(1+shiver*np.sin(t*TAU*rateHz))
        phi=TAU*np.cumsum(h)/SR
        modulation=.92 if kind=='annoyed' else .24
        y=np.sin(phi+modulation*np.sin(2.057*phi))+.18*np.sin(2*phi)+.09*np.sin(3.01*phi)
        y+=noise(t,725,3234)*(.15 if kind=='sigh' else .031)
        if kind in ('laugh','joy'):y*=.68+.32*np.sin(t*TAU*(10 if kind=='laugh' else 17))
        if kind=='ask':y*=1-.94*np.exp(-((u-.36)/.054)**2)
        if kind=='shock':y*=1-.3*u
        if kind=='sigh':y*=1-u
        s.put(f,y*env(t,.012,.031 if kind=='shock' else .065),v,p)
    def sprite(f,v=.088,p=.34,bend=1):
        for t,h in [(0,1297),(3.1,1670)]:
            hz=h*rng.uniform(.968,1.045)
            s.reson(f+t,hz,.88*v,.21,p,True)
            s.sweep(f+t,.098,.81*hz,hz*bend,.63*v,p,.023)
    robot(11,'ask',.155)
    sprite(28,.115)
    robot(47,'joy',.132,rate=1.12)
    robot(77,'shock',.14,rate=1.16)
    sprite(92,.104,.34,1.24)
    robot(104,'joy',.13)
    robot(134,'worry',.145)
    robot(156,'sigh',.14,rate=1.34)
    sprite(165,.102,.31,.73)
    s.sweep(203,.13,1255,632,.094,.23,.088)
    sprite(224,.09,.27,.87)
    robot(259,'worry',.137)
    s.sweep(277,.21,1040,2062,.096,-.28,.057)
    sprite(292,.088,.22)
    robot(324,'ask',.11,rate=.73)
    s.sweep(346,.16,605,1427,.076,.28)
    robot(376,'worry',.15)
    robot(395,'shock',.135,rate=.94)
    s.sweep(407,.246,1103,594,.094,.28,.043)
    robot(431,'ask',.132,p=.03)
    sprite(479,.088)
    robot(488,'worry',.109)
    robot(513,'sigh',.17,rate=1.4)
    s.sweep(539,.27,1461,555,.096,.32,.051)
    robot(584,'annoyed',.131)
    s.sweep(612,.125,1209,1586,.075,.32,.026)
    robot(662.8,'shock',.216,rate=.84)
    robot(683,'sigh',.13)
    robot(721,'ask',.137)
    sprite(732,.121,.37,.69)
    robot(773,'shock',.147)
    robot(812,'worry',.129)
    sprite(834,.09,.36)
    robot(882,'worry',.124,rate=1.51)
    robot(892,'shock',.104,rate=1.48)
    robot(915,'annoyed',.18)
    sprite(944,.083,.16,.96)
    robot(969,'joy',.096,rate=.8)
    s.sweep(976,.147,1292,910,.059,.08,.024)
    robot(1034,'worry',.118)
    robot(1121,'annoyed',.151,rate=1.05)
    robot(1190,'shock',.119,-.46,.92)
    robot(1359,'laugh',.098,.29,1.18)
    robot(1368,'laugh',.107,.29,1.34)
    robot(1377,'joy',.08,.29,1.08)
    s.space([(.025,.09),(.057,.056),(.093,.034)])
    return s.x

def mechanics():
    s=Stem()
    for f,d,v,a,p,g in [(-17,2.68,.023,.63,-.06,1.1),(68,1.67,.018,.13,-.04,1.2),(129,.4,.015,-.8,0,.4),(155,.69,.018,1,0,.34),(185,1.75,.017,.22,-.12,1.3),(248,1.27,.021,.6,0,.5),(368,.69,.021,-1.2,-.13,2),(426,1.4,.02,-1.35,0,1.2),(590,2.4,.011,-.55,0,.68),(675,1.55,.024,-1.3,0,.89),(773,.61,.023,.34,.17,1.06),(990,.9,.037,1.27,-.18,1),(1288,1.62,.011,-.44,.52,.45),(1388,.95,.015,.37,.33,.33)]:
        s.roll(f,d,v,a,p,g)
    for f in [3,17,32,48,73,103,115,179,209,234,251,426,440,597,689,711,795,830,924,993,1003,1299,1323,1393,1406]:
        v=.073 if f>1200 else .146
        s.body(f,v,118,.147,-.16)
        s.tick(f+.42,.36*v,-.2,.58)
        s.reson(f+.93,533,.147*v,.096,.14)
    # Gear chatter, quick turns, shoulder lift and arm follow-through.
    for f,d,h1,h2 in [(13,.19,215,419),(40,.2,366,174),(99,.24,412,191),(141,.26,163,482),(194,.17,236,133),(211,.24,481,152),(272,.23,213,536),(335,.24,141,342),(394,.18,452,207),(409,.22,182,459),(432,.19,198,414),(488,.15,261,133),(511,.26,180,569),(552,.21,345,157),(620,.34,165,269),(664,.137,175,645),(680,.15,419,241),(705,.17,180,421),(718,.19,195,381),(736,.23,281,138),(754,.22,140,325),(777,.16,256,482),(822,.26,195,471),(855,.23,201,419),(908,.13,513,177),(923,.15,364,177),(935,.23,186,362),(959,.17,206,424),(991,.21,231,122),(1011,.16,137,543),(1051,.18,229,461),(1125,.31,133,495),(1147,.23,165,418),(1161,.18,403,118),(1174,.27,156,459),(1324,.3,163,303),(1351,.14,345,225),(1392,.17,151,356),(1414,.32,177,339),(1430,.154,308,164),(1442,.23,289,141)]:
        s.servo(f,d,h1,h2,.024 if f>1200 else .046,.31 if f>1200 else -.09)
    for f,v,p in [(47,.6,-.28),(99,.53,.38),(149,.55,-.25),(208,.65,.28),(291,.63,.19),(396,.74,-.19),(415,.61,.33),(508,.52,-.16),(552,.42,-.14),(681,.62,.23),(777,.51,-.14),(821,.41,-.16),(907,.85,.19),(935,.52,.12),(944,.35,.13),(986,.56,.01),(989,1.21,0),(1005,.52,-.18),(1026,.78,-.34),(1029,.77,.29),(1059,.84,-.24),(1147,.53,-.12),(1155,.64,-.11),(1158,1.21,-.12),(1166,1.1,.15),(1173,.5,-.15),(1317,.19,.42),(1342,.23,.34),(1398,.22,.35)]:
        s.lock(f,v,p)
    for f,p in [(380,-.19),(386,.15)]:
        s.body(f,.22,109,.24,p)
        s.sweep(f,.346,942,237,.061,p,.063)
        s.gas(f,.34,573,3501,.045,p,.015,.17)
    for f in (677,680):
        s.body(f,.337 if f==677 else .22,83,.286,.14)
        s.gas(f,.146,170,1569,.074,.15,.002,.081)
    # Motorized chest door, tiny footsteps and one knuckle bump.
    s.servo(936,.39,186,573,.067,.06)
    s.wind(934,.47,881,5724,.021,.08)
    for f,p in [(950,.21),(954,.11),(957,.04),(961,-.01)]:
        s.body(f,.104,328,.098,p)
        s.tick(f,.071,p,.92)
    s.body(967,.11,288,.17,.02)
    s.reson(967.5,1373,.132,.45,.02,True)
    s.servo(978,.32,512,147,.068)
    s.wind(976,.39,199,2388,.031)
    s.body(989,.28,92,.24)
    for f,p,d,v in [(1001,-.26,.55,.043),(1011,.18,.5,.069),(1170,-.31,.28,.061)]:
        s.gas(f,d,130,1295,v,p,.047,.15)
        s.gas(f,d,1119,8351,v*.57,p,.011,.12)
        s.sweep(f,d,135,588,v,p)
    s.sweep(1030,.6,242,1358,.056,-.28,.032)
    s.sweep(1036,.48,276,1166,.043,.15,.033)
    s.body(1058,.227,131)
    s.wind(1050,.31,251,1711,.05)
    s.body(1139,.28,89,.211,.3)
    s.gas(1155,.36,755,3172,.039,.06,.08,.17)
    s.wind(1158,.32,90,1173,.062,-.05)
    s.sweep(1178,.233,205,1782,.071,-.34,.011)
    s.space([(.018,.127),(.041,.071),(.087,.04)])
    return s.x

def ambience():
    s=Stem()
    for f,d,v,lo,hi in [(-17,2.76,.009,105,812),(60,2.01,.012,202,1790),(120,2.01,.006,281,788),(180,2.03,.021,89,546),(240,2.04,.006,257,2307),(300,2.07,.029,51,263),(361,1.94,.008,280,3172),(420,18.99,.008,106,980),(990,6.88,.012,139,910),(1230,8.69,.0045,124,733)]:
        for p in [-.83,.83]:s.gas(f,d,lo,hi,v,p,.13,.19)
    for f in [-16,421,679,1231]:
        d={-16:2.59,421:6.76,679:10.43,1231:8.09}[f]
        t=clock(d)
        hum=osc(96.7+1.45*np.sin(9*t))+.37*osc(192.5+np.sin(11*t))+.15*osc(369+t*.13)
        s.put(f,hum*env(t,.155,.112),.008,.21 if f>1200 else 0)
    for i in range(7):
        f=1237+30*i
        s.tick(f,.083,-.51,.68 if i%2 else .95)
        s.reson(f,1328 if i%2 else 1771,.021,.071,-.51)
        s.body(f+.16,.039,374 if i%2 else 329,.079,-.54)
        s.tick(f+.63,.034,-.5,.58)
    s.body(1305,.063,206,.19,-.51)
    s.reson(1305,703,.022,.19,-.44)
    s.sweep(1329,.212,291,168,.016,.48,.071)
    s.gas(1328,.231,399,1291,.012,.47,.061,.14)
    s.space([(.031,.21),(.066,.136),(.094,.059)])
    return s.x

DELETES=[1064,1070,1075,1079,1083,1087]
WORDS=[1091,1100,1109,1118]
TYPING=[[438,442,446,454,458,464,469,476],[561,566,577,583],[678,685,690,701,712,719],[795,797,799,802,804],[845,846,849,850,852,853]]
def effects():
    s=Stem()
    def typing(f,g,p,c=1):
        # Bottoming out, case resonance and the delayed spring on release.
        h=rng.uniform(214,265)*c
        s.tick(f,.184*g,p,c)
        s.body(f,.172*g,h,.094,p)
        s.reson(f+.079,h*4.01,.065*g,.075,p)
        s.tick(f+1.14,.089*g,p,.66*c)
        s.body(f+1.19,.055*g,1.61*h,.053,p)
    def enter(f,g,p):
        s.tick(f,.27*g,p,.66)
        s.body(f,.381*g,96,.312,p)
        s.gas(f,.119,217,1700,.085*g,p,.003,.101)
        s.reson(f+.35,473,.064*g,.167,p)
        s.tick(f+1.54,.11*g,p)
    def boom(f,v,p):
        for side in [-1,1]:
            t=clock(1.27)
            y=noise(t,59,148)*np.exp(-3.64*t)+.83*noise(t,147,649)*np.exp(-6.2*t)
            y+=noise(t,773,5801)*np.exp(-28*t)*.78
            y+=.17*noise(t,84,343)*np.cos(t*19)*np.exp(-1.47*t)
            s.put(f,y*env(t,.004,.16),v*.196,p*.45+side*.52)
        s.body(f,v*.47,67,.71,p*.46)
        s.tick(f,.234*v,p,.68)
        for _ in range(21):
            k=rng.uniform(1.5,17)
            s.tick(f+k,v*rng.uniform(.028,.109),rng.uniform(-.8,.8),rng.uniform(.47,1.73))
    def bubble(f,p,scale=1):
        d=rng.uniform(.045,.128)*scale
        t=clock(d)
        y=osc((294+1434*t/d)*(.32+rng.random()*.59))*np.exp(-3*t/d)
        s.put(f,y*env(t,.004,.019),.15*scale,p)
    def brush(f,d,p,v=.056,hard=False):
        t=clock(d)
        w=noise(t,584,5300 if hard else 3640)*(.65+.24*osc(83+25*np.sin(37*t))+.14*np.sin(134*t))
        s.put(f,w*env(t,.018,d*.4),v,p)
    for j,f in enumerate(range(60,421,60)):
        # Pan and granular texture follow each new material. Two tiny tears on the visor.
        sign=(1,-1,1,-1,-1,1,-1)[j]
        d=[.465,.45,.559,.438,.648,.405,.576][j]
        t=clock(d)
        u=t/d
        pos=sign*(.82-1.65*u)
        y=noise(t,104,731)*.069+noise(t,587,[5351,1740,3422,4270,1035,7500,3414][j])*.058
        s.put(f-2,y*np.exp(-((u-.414)/.252)**2)*env(t,.044,.11),1,pos)
        for i in range([24,14,23,38,12,34,29][j]):
            k=rng.uniform(.1,8.42)
            s.tick(f+k,.021+rng.random()*.06,sign*(.88-.21*k),rng.uniform(.45,1.28))
        s.body(f+4,.273,[92,75,59,133,71,114,69][j],.286)
        s.sweep(f+4.6,.102,211,[1525,712,477,1800,331,895,1258][j],.053,0,.067)
        for k in (8,9):
            t=clock(.027)
            stutter=np.sign(np.sin(TAU*t*(k*53+218*np.sin(t*487))))
            s.put(f+k,noise(t,1430,6161)*stutter*env(t,.001,.007),.046,sign*(k-8.5))
            s.tick(f+k,.139 if k==8 else .087,sign*.12)
    # Petal on glass, peel, and clay suction.
    s.wind(69,.26,817,5955,.036,.4)
    s.body(76,.287,296,.153,.24)
    s.tick(76,.29,.24,.83)
    brush(76,.103,.27,.061,True)
    for j in range(9):s.tick(86+j*.42,.048,.2,.62)
    s.sweep(86,.175,301,919,.074,.14,.071)
    s.body(92,.19,308,.1,.25)
    brush(99,.17,.31)
    s.body(131,.191,84,.296,-.2)
    s.sweep(133,.51,115,523,.097,-.26,.129)
    for j in range(11):s.body(135+1.07*j,.073,rng.uniform(157,433),.104,-.26)
    s.body(148,.271,238,.147,-.2)
    s.tick(148.16,.196,-.2)
    s.body(156,.299,139,.225)
    s.gas(156,.098,221,2546,.083,0,.002,.072)
    s.body(164,.167,361,.136,.32)
    # Boots, helmet, interlocking cart train.
    for f,p in [(196,-.67),(216,.63)]:
        s.body(f,.491,68,.51,p*.48)
        s.gas(f,.438,61,239,.135,p,.008,.33)
        s.reson(f,326,.092,.269,p)
        for j in range(12):s.tick(f+rng.random()*6,.091,p,.8)
    s.reson(206,1245,.126,.23,.24,True)
    s.body(206,.216,277,.188,.24)
    s.wind(208,.31,138,1287,.068,.31)
    for j,f in enumerate([249,253,258,262,265,268,271,273,275,277,280]):
        typing(f,.82+rng.random()*.24,-.67+j*.04,1.38)
    s.sweep(278,.27,228,1239,.069,-.38,.036)
    s.body(287,.198,221,.113,-.39)
    s.tick(288,.179,-.65)
    for i in range(27):bubble(rng.uniform(305,354),rng.uniform(-.86,.76),rng.uniform(.36,.89))
    s.body(321,.252,251,.157,.15)
    s.reson(321,1116,.064,.201,.15,True)
    bubble(344,.38,1.58)
    # Reverse the abrasive stroke at the actual path extrema.
    for j,(a,b) in enumerate(zip([369,376,381,386,389,394],[376,381,386,389,394,402])):
        brush(a,(b-a+.4)/30,.29 if j%2 else .49,.134 if j<5 else .079,True)
        s.tick(a,.119,.29,.51)
    s.sweep(390,.215,1715,544,.061,.27,.093)
    s.body(397,.16,214,.136,.09)
    for i,row in enumerate(TYPING):
        for j,f in enumerate(row):
            typing(f,.75+.2*j/len(row)+.079*i,-.25+.43*j/len(row),1.14)
    for f,v in [(504,.84),(606,.72),(750,.89),(820,.92),(869,1.26)]:enter(f,v,.18)
    # Widescreen bars, lens flare, sustained gale, and one close leaf pass.
    s.wind(503,.145,88,2271,.131)
    s.body(507,.491,73,.465)
    s.gas(507,.162,133,1753,.106,0,.002,.15)
    s.tick(507,.246,.01,.73)
    s.body(510,.211,152,.131)
    s.sweep(509,.43,473,2304,.042,.44)
    for p in (-.73,.73):
        s.wind(504,1.86,83,504,.051,p)
        s.wind(511,1.47,449,2303,.029,p)
    t=clock(.62)
    s.put(526,noise(t,1780,7021)*np.sin(pi*t/.62)**3*(.6+.4*np.sin(93*t)),.068,.79-1.67*t/.62)
    brush(533,.116,.11,.09,True)
    s.wind(551,.26,141,1845,.079,-.3)
    boom(606,.79,.69)
    boom(617,.86,-.59)
    brush(613,.116,.28,.064)
    # Duck the smoke tail during the stare without silencing the wheels.
    s.x[630*F:662*F]*=np.interp(np.arange(32*F)/F,[0,3,28,32],[1,.115,.115,.03])[:,None]
    boom(662,1.2,.07)
    s.wind(663,.44,71,1241,.137,-.3)
    s.body(676,.206,111,.239)
    # Sticker bow, droplets, fluff, heart pops, confetti, shell coming apart.
    s.sweep(751,.157,249,1577,.113,.12,.063)
    bubble(762,-.14,1.23)
    bubble(767,.08,.88)
    s.wind(775,.238,339,1831,.053,.1)
    brush(820,.62,-.12,.084)
    for i,f in enumerate([825,829,834]):
        s.body(f,.194,219+29*i,.106,.32-i*.36)
        s.tick(f,.118,.24-i*.16)
        bubble(f,.17-i*.15,.96)
    s.sweep(839,.112,1611,486,.054,.36,.135)
    s.wind(864,.32,409,4106,.068,.14)
    for _ in range(55):s.tick(rng.uniform(869,898),rng.uniform(.018,.068),rng.uniform(-.87,.87))
    s.gas(869,1.02,1367,5313,.019,.11,.03,.41)
    s.sweep(900,.194,1453,138,.12,0,.05)
    s.body(906,.452,96,.38)
    brush(903,.42,.02,.133,True)
    for _ in range(27):s.tick(906+rng.random()*13,.071,rng.uniform(-.63,.63),.65)
    s.sweep(919,.126,272,1342,.119,-.14)
    s.tick(920,.148,-.26)
    for f in [1026,1029,1058]:s.body(f,.231,163,.161)
    for i,f in enumerate(DELETES):
        typing(f,1.08+.042*i,-.235,1.06)
        s.tick(f+1.41,.123,-.23,1.17)
        s.reson(f+1.35,1865,.05,.085,-.22,True)
        s.sweep(f+.52,.057,1560,810,.048,-.16)
    for i,f in enumerate(WORDS):
        typing(f,1.12+i*.193,-.16+i*.084,1.02)
        s.body(f,.155+.07*i,166-i*9,.147)
    s.wind(1130,.313,134,2403,.084,.18)
    enter(1139,1.43,.33)
    s.tick(1145,.058,-.15)
    # Blast is in the left third. The transients sweep rapidly into the right.
    s.body(1185,.5,69,.398,-.29)
    s.tick(1185,.293,-.26)
    t=clock(.246)
    h=163+3009*np.exp(-22*t)
    w=np.sin(np.cumsum(h)*TAU/SR+1.27*osc(1.704*h))
    s.put(1185,w*env(t,.001,.083)*np.exp(-5*t),.25,np.interp(t,[0,.046,.2],[-.41,.52,.64]))
    s.gas(1186,.31,2210,12240,.139,.43,.001,.285)
    s.gas(1185,.142,269,1320,.156,-.46,.001,.124)
    # A few bigger shards hang in the air after the bright initial spray.
    for k,h in [(1.4,2340),(1.9,3147),(2.3,4201),(3.5,2758),(4.6,4990),(8,3251),(9.23,2578),(10.7,3586)]:
        s.reson(1185+k,h,.116,.218,.59,True)
        s.tick(1185+k,.105,.39,1.14)
    s.body(1186,.391,132,.242,.32)
    for _ in range(69):
        f=1186+rng.random()**1.74*11
        p=rng.uniform(-.05,.92)
        s.reson(f,rng.uniform(1440,6944),rng.uniform(.014,.077),rng.uniform(.053,.262),p,True)
        s.tick(f,.046,p)
    # Finger makes contact. Rewind uses short reversed pieces of the actual effects.
    s.reson(1395,1464,.041,.19,.32,True)
    s.tick(1435,.136,.12)
    s.body(1435,.157,261,.142,.12)
    s.sweep(1435.3,.147,585,1349,.084,.1,.016)
    s.wind(1441,1.494,374,2511,.036)
    s.sweep(1444,1.195,199,1429,.036,.01,.069)
    for a,b,f in [(1185,1193,1444),(871,878,1452),(662,668,1459),(530,536,1465),(341,347,1471),(86,92,1477)]:
        x=s.x[a*F:b*F][::-1].copy()
        s.x[f*F:f*F+len(x)]+=x*.28*env(clock((b-a)/30),.016,.024)[:,None]
        s.tick(f,.047,-.1)
    s.space([(.022,.098),(.046,.063),(.097,.052),(.157,.032)])
    return s.x
