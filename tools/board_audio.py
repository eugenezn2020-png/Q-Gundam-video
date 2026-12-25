"""Non-musical editorial sound cues. 1600 samples per film frame at 48 kHz."""
from pathlib import Path
import wave
import numpy as np
from regen_sound import sound
from foley import write_sound

RATE=48000
N=1600
def samples(path):
    with wave.open(str(path)) as s:
        assert s.getframerate()==RATE and s.getnchannels()==2
        return np.frombuffer(s.readframes(s.getnframes()),dtype='<i2').reshape(-1,2)/32768.
def save(path,x):
    with wave.open(str(path),'wb') as o:
        o.setparams((2,2,RATE,0,'NONE','none'))
        o.writeframes(np.rint(32767*x).astype('<i2').tobytes())
def mix(path):
    rng=np.random.default_rng(120073)
    x=np.zeros((1500*N,2))
    def add(f,a,v=1,pan=0):
        at=round(N*f)%len(x)
        if a.ndim==1:a=a[:,None]*np.sqrt([.5-.48*pan,.5+.48*pan])
        count=min(len(a),len(x)-at)
        x[at:at+count]+=a[:count]*v
        if count<len(a):x[:len(a)-count]+=a[count:]*v
    def seconds(duration):return np.arange(round(duration*RATE))/RATE
    def window(t,attack=.004,release=.022):
        return np.minimum(t/attack,1)*np.minimum((t[-1]-t)/release,1)
    def sweep(hz):return np.sin(np.cumsum(hz)*np.pi*2/RATE)
    def noise(t,l,h):
        freq=np.fft.rfftfreq(len(t),1/RATE)
        n=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*np.minimum(freq/l,1)**2*np.exp(-(freq/h)**2),n=len(t))
        return n/np.std(n)
    def bed(f,d,v,l,h,pan=0,att=.02,rel=.1):
        t=seconds(d)
        add(f,noise(t,l,h)*window(t,att,rel),v,pan)
    def thump(f,v=.31,hz=137,pan=0,d=.19):
        t=seconds(d)
        sig=sweep(hz*(.66+1.93*np.exp(-81*t)))*np.exp(-3*t/d)
        add(f,(sig+.64*noise(t,200,2103)*np.exp(-13*t/d))*window(t,.001,.021),v,pan)
    def snap(f,v=.13,pan=0):
        t=seconds(.074)
        add(f,(noise(t,3260,7102)*np.exp(-193*t)+.71*noise(t,733,2301)*np.exp(-67*t))*window(t,.00048,.004),v,pan)
    def squeak(f,h1,h2,d=.168,v=.102,pan=0):
        t=seconds(d);q=t/d
        hz=(h1+(h2-h1)*np.sin(np.pi*.621*q)**2)*(1+.035*np.sin(84*t)+.06*np.exp(-q*30))
        z=sweep(hz)+.143*sweep(2.134*hz)+.042*noise(t,711,4103)
        add(f,z*window(t,.012,.043)*(1-.51*q),v,pan)
    def scrunch(f,d,pan=.2):
        t=seconds(d)
        add(f,noise(t,540,6200)*window(t,.044,.09)*(.49+.27*np.sin(76*t)+.23*np.sin(165*t)),.069,pan)
    def explosion(f,d,pan):
        t=seconds(d)
        for j in [-1,1]:
            rumble=noise(t,58,124)*np.exp(-t*3.14)
            tail=noise(t,111,442)*np.exp(-t*4.32)
            attack=noise(t,523,6634)*np.exp(-t*15)
            add(f,(.79*rumble+.56*tail+.42*attack)*window(t,.007,.1),.25,.5*j+.41*pan)
        thump(f,.41,71,pan,.485)
        for j in range(18):snap(f+1+rng.random()*14,.078*rng.random(),rng.uniform(-.87,.87))
    def tick(f,g=1):
        pan=rng.uniform(-.35,.35)
        thump(f,.213*g,rng.uniform(214,279),pan,.116);snap(f,.19*g,pan);snap(f+1.38,.091*g,-pan)
    def enter(f):
        thump(f,.432,102,.11,.26);snap(f,.34);snap(f+1.9,.17)
        bed(f,.162,.067,180,1191,.05,.002,.061)
    # Reuse the approved two short versions of the mechanical effects.
    sound(path/'passage.wav')
    passage=samples(path/'passage.wav')
    add(30,passage,.45)
    write_sound(path/'rig-fx.wav')
    rig=samples(path/'rig-fx.wav')
    def insert(f,first,last,v=1):
        clip=rig[first*N:last*N].copy()
        clip*=window(np.arange(len(clip))/RATE,.005,.023)[:,None]
        add(f,clip,v)
    insert(0,0,31,.5)
    for pan in [-.69,.69]:
        for f,d,v,lo,hi in [(0,6,.009,160,880),(180,4.2,.024,102,1211),(300,2,.032,63,268),(360,2.8,.017,494,3114),(420,18.9,.009,192,732),(990,7,.012,241,1107),(1231,9,.006,126,471)]:
            bed(f,d,v,lo,hi,pan,.05,.1)
    for start,side in [(180,-1),(240,1),(300,-1),(360,1),(420,-1)]:
        for j in [-1,1]:
            t=seconds(.58);q=t/.58
            z=.079*noise(t,61,671)+.043*noise(t,681,3604)+.009*noise(t,4512,11429)
            add(start-2,z*window(t,.06,.114)*np.exp(-((q-.379+side*j*.09)/.236)**2),1,j*.84)
        for i in range(33):
            h=rng.uniform(1.4,9)
            snap(start+h,rng.uniform(.014,.074),side*(.94-h*.206))
        thump(start+4,.269,62);snap(start+8,.275);snap(start+8.91,.147)
        squeak(start+6,274,817,.084,.051)
    for f,p in [(196,-.78),(216,.78)]:
        bed(f,.39,.146,71,286,p,.007,.24);thump(f,.35,81,p,.43)
        for j in range(7):snap(f+1+rng.random()*4,.091,p)
    squeak(209,1278,715,.106,.082,.32);snap(207,.31,.21)
    squeak(225,709,1159,.167,.064,.08)
    for i,f in enumerate([249,253,258,262,265,268,271,273,275,277,280,291]):
        tick(f,.88+.067*(i%3))
    squeak(279,618,1770,.185,.094,.39)
    squeak(294,1546,811,.148,.087,.28)
    for i in range(23):
        first=rng.uniform(218,854)
        squeak(305+49*rng.random(),first,first*rng.uniform(1.31,1.82),rng.uniform(.044,.135),rng.uniform(.019,.061),rng.uniform(-.79,.79))
    thump(321,.23,297,.13);squeak(345,386,904,.148,.11,.48)
    scrunch(369,1.07);squeak(377,1416,421,.238,.089,.51)
    for f in [383,388]:thump(f,.22,134);scrunch(f,.31)
    thump(397,.21,234);thump(415,.21,223)
    squeak(400,1333,838);squeak(432,504,1257,.206)
    for row in [[438,442,446,454,458,464,469,476],[561,566,577,583],[678,685,690,701,712,719],[795,797,799,802,804],[845,846,849,850,852,853],[1446,1451,1456,1460,1464,1468,1471,1474,1477]]:
        for f in row:tick(f,.84 if f<1400 else .18)
    for f in [504,606,750,820,869,1139,1435]:enter(f)
    squeak(485,804,507,.19,.108,.26)
    bed(503,1.96,.046,184,1213,-.36,.21,.43);snap(533,.27,.26);thump(534,.16,253,.4)
    scrunch(545,.244);squeak(549,1034,715,.179)
    explosion(606,.92,.74);explosion(617,.49,-.62)
    scrunch(612,.13);bed(631,1.03,.013,74,211)
    explosion(662,1.41,-.04);squeak(663,516,1893,.277,.156)
    thump(678,.4,97);snap(680,.12)
    squeak(723,623,963,.135,.091,-.23);squeak(733,1443,1156,.178,.074,.36)
    squeak(752,264,1447,.14,.082,.08);squeak(764,492,938,.082,.08)
    squeak(777,619,1927,.223,.09)
    scrunch(820,.76);scrunch(835,.21)
    for f in (825,829,834,843):thump(f,.206,229);snap(f,.096)
    bed(869,1.21,.049,260,2832,.05,.076,.24)
    for j in range(42):snap(869+rng.random()*31,.072,rng.uniform(-.88,.88))
    squeak(887,1241,744,.23,.053,.15)
    thump(907,.3,113);scrunch(903,.51)
    squeak(918,378,1560,.155,.088,-.16)
    insert(930,247,260,.58);insert(942,269,291,.62)
    insert(963,312,339,.67)
    snap(988,.273);thump(989,.215,141)
    insert(990,6,42,.54);bed(1013,.5,.074,325,3022,-.31,.11,.25)
    for f in (1026,1029,1059):thump(f,.243);snap(f,.24)
    squeak(1034,352,947,.39,.049,-.19)
    for f in [1064,1070,1075,1079,1083,1087]:tick(f,.89)
    for i,f in enumerate([1091,1100,1109,1118]):
        tick(f,1.28);thump(f,.181+i*.057,163-i*9)
    bed(1133,.2,.062,113,1840,.16,.08,.08)
    snap(1144,.071);insert(1146,367,383,.62);insert(1158,389,401,.64)
    insert(1170,449,461,.54);insert(1183,463,480,.85)
    for f in [1237,1267,1297,1327,1357,1387,1417]:
        snap(f,.057,-.57);thump(f,.037,360,-.57,.061)
    thump(1305,.07,211,-.45);scrunch(1324,.126,.45)
    squeak(1360,652,1345,.29,.064,.26)
    bed(1484,.55,.013,109,831,.02,.26,.1)
    # The two black rails stop together, then rattle back against the stops.
    thump(507,.42,77,0,.41);snap(507,.18);thump(510,.16,149,0,.18)
    bed(505,.15,.095,122,2109,0,.079,.02)
    bed(508,1.63,.051,68,474,-.12,.22,.45)
    bed(516,1.17,.026,1311,4248,.13,.37,.31)
    # The rewind is cut from mechanical material and accelerates into the opening.
    insert(1392,6,33,.29);insert(1445,6,27,.22)
    add(1444,passage[30*N:69*N][::-1]*window(seconds(1.3),.075,.15)[:,None],.25)
    insert(1483,0,17,.34)
    # The last impact wraps. Leave guard time for AAC's analysis windows.
    x[1197*N:1200*N]*=np.linspace(1,0,3*N)[:,None]
    x[1200*N:1231*N]=0
    x[1231*N:1233*N]*=np.linspace(0,1,2*N)[:,None]
    dry=x.copy()
    for k,v in [(1047,.097),(1912,.052)]:
        x+=v*np.roll(dry[:,::-1],k,axis=0)
    x=np.tanh(x*2.79)*.813
    x[1198*N:1199*N]*=np.linspace(1,0,N)[:,None]
    x[1199*N:1231*N]=0
    save(path/'track.wav',x)
    assert not np.count_nonzero(samples(path/'track.wav')[1200*N:1230*N])
if __name__=='__main__':
    mix(Path(__file__).resolve().parents[1]/'.work/boards/hd')
