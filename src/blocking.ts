import {viewer} from './return.js'
import {animator} from './motion.js'
import {V,rot,world,arm,solve,upPalm,key,glide,mix,clamp,ease,peak} from './drives.js'
import {rad} from './kit.js'

import {strike,tapHand} from './keybed.js'
export {deletes,keys} from './keybed.js'
export const shots=[0,60,120,180,240,300,360,420,504,561,615,675,750,795,845,900,930,990,1026,1062,1089,1140,1170,1200,1230,1290,1350,1410]
export const shot=f=>shots.filter(x=>x<=f).length
const hop=(f,a,b)=>clamp(1-((f-(a+b)/2)/((b-a)/2))**2)
export function blocking(rig,spirit){
  const pose=animator(rig,spirit)
  const {root,body,lower,waist,face,pivot,upper:[R,L]}=rig
  return f=>{
    const S=shot(f),K=(...v)=>glide(f,...v),E=(a,b)=>ease(a,b,f),P=(a,b,c)=>peak(a,b,c,f)
    const stamp=P(193,197,206),duck=P(205,218,232),whip=P(273,284,299)
    const brake=P(374,390,414),water=E(305,320)*(1-E(354,367))
    const running=E(180,194)*(1-E(370,388))+P(988,1005,1025)
    const gait=(f-184)*Math.PI/15-.61*P(190,210,234)
    const step=running*Math.sin(gait)*(1-.86*water)
    const coast=running*Math.sin(gait-.66)*(1-.78*water)
    const shock=P(312,318,328),snub=P(398,407,425)
    const dismay=P(568,590,618),inspect=P(450,472,505),tired=P(686,704,721)
    const cringe=P(738,762,790)+P(793,809,825)+P(839,855,869)
    const tense=P(903,915,932),hero=E(506,513)*(1-E(540,556)),flinch=E(509,519)*(1-E(544,558))
    const curl=P(195,203,213)+P(248,261,279)+P(321,333,355)
    const spring=(b,rate=.53)=>{const u=Math.max(0,f-b);return Math.sin(u*rate)*Math.exp(-u*.21)}
    const follow=f>=632&&f<662?0:spring(196)+spring(216)+spring(280)+spring(316)+spring(388)+spring(504)+spring(617)+spring(676)+spring(750)+spring(820)+spring(869)+spring(906)+spring(1139)
    const hold=f>=632&&f<662
    const n=hold?632:f
    const breeze=P(503,519,567),bang=hop(f,662,677),panic=P(661,665,682)
    const rocking=Math.sin(f*.64)*P(814,836,855)
    const shrug=P(898,908,923),shiver=Math.sin(.72*f)*P(892,900,905)
    const keyboard=strike(f),press=keyboard.pressure
    let contact=null
    const hit=P(1134,1139,1144),climb=E(1020,1029)*(1-E(1048,1061))
    const stand=E(1045,1062),atKeys=E(1052,1063)*(1-E(1140,1152))
    const overhead=E(1120,1132)*(1-E(1133,1139))
    const fall=E(1185,1199),outer=S>=25
    const reuse=S===17||S===22&&f>=1147||S===23
    const source=S===17?K(930,246,942,269,950,282,962,302,968,318,974,324,978,328,989,345):
      S===22?K(1147,354,1157,386,1163,407,1169,427):
      S===23?K(1170,428,1175,453,1180,460,1184,464,1185,465,1193,470,1199,474):outer?345:21
    const base=pose(source)
    if(outer)return viewer(f,S,rig,spirit,base)
    let cx=0,alt=0,depth=0
    const wings=[0,1].map(i=>glide(n-i*1.5,178,i?12:31,189,49,197,8,203,32,216,-18,224,i?-16:26,230,i?39:-18,237,14,247,54,261,i?59:18,278,i?9:52,285,63,297,24,310,49,317,62,332,13,351,-6,369,14,379,61,391,-20,403,17,410,-21,416,-14,429,56,445,19,474,48,503,34,508,2,518,21,539,9,554,39,570,13,598,-7,608,12,619,-8,631,-16,661,-16,664,72,676,59,682,1,692,18,713,38,726,i?46:4,746,31,755,61,775,8,785,53,813,25,824,60,834,6,858,48,875,61,903,44,908,2,914,52,922,i?63:19,929,22,989,38,1004,3,1019,61,1034,5,1052,54,1064,16,1086,45,1108,25,1127,56,1139,3,1145,27,1352,22,1364,6,1376,38,1383,16,1392,54,1402,11,1412,38,1424,22,1444,4,1456,2,1461,65,1473,54,1499,32)
        +(hold?0:Math.sin(f*.33-i*1.5)*3+press*13+follow*(i?16:24)+water*Math.sin(.16*f+i)*11+rocking*19))
    const blast=E(508,516)*(1-E(547,560))
    const strain=K(510,0,512,1,523,.99,528,.48,533,.43,536,1,545,.96,552,.54,556,.22,558,0)
    if(f>=504&&f<561)for(let i=0;i<2;i++){
      const t=f-508-i*1.42
      const flutter=13*Math.sin(t*1.19)+7*Math.sin(.78*t)+3.3*Math.sin(t*1.88)
      wings[i]=K(504,33,508,13,511,31,516,i?18:42,540,i?26:40,552,21,560,38)+blast*flutter
    }
    const glitch=f<=429&&f%60>=8&&f%60<=9?f%60-7:0
    const sketch=f>=360&&f<428
    const tx=sketch?K(338,-.93,354,.9,370,.88,378,.84,389,.98,397,-.46,403,-.86,410,.91,418,.78,427,.74,448,-.26):K(180,.53,193,-.81,210,.86,224,.61,242,.19,260,-.92,282,.87,296,.37,312,.8,327,-.17,338,-.93,354,.9,371,.34,389,.98,400,-.71,414,.63,427,.74,448,-.26,478,.53,503,-.1,
      521,.33,541,.94,553,-.1,574,.51,601,.69,625,0,661,0,673,.71,706,-.18,719,.38,733,.87,744,.12,763,.12,780,-.41,811,.46,824,.89,859,.68,880,-.7,893,.76,901,-.4,926,.63,989,.4,1007,-.13,1029,-.45,1055,-.18,1062,-.77,1078,-.86,1087,-.95,1091,-.52,1100,.23,1109,-.25,1118,.55,1131,.67,1147,.06,1352,-.72,1368,0,1381,.05,1396,.89,1416,.82,1425,-.65,1458,.42,1475,.42,1499,.68)
    const ty=sketch?K(337,.14,350,.51,368,.12,374,.76,381,-.08,390,-.91,396,-.6,403,-.68,410,-.91,417,-.58,445,.93,495,.64):K(180,-.17,197,.55,211,.93,224,-.37,235,.16,254,-.75,285,-.31,318,.1,337,.14,350,.51,381,-.62,397,.19,414,-.31,445,.93,495,.64,510,-.11,536,.36,555,-.32,582,.71,608,-.39,631,0,662,0,697,.91,723,-.37,738,-.79,753,.04,767,-.82,785,-.44,807,.85,831,-.71,852,.78,873,.21,914,-.28,928,-.62,990,-.34,1006,.86,1034,.73,1055,-.76,1147,-.71,1321,.06,1351,-.1,1371,-.96,1384,-.89,1391,-.24,1402,-.72,1416,-.45,1427,.91,1477,.88,1499,-.35)
    const mood=f<193?'curious':f<203?'panic':f<212?'worried':f<224?'steady':f<239?'curious':f<255?'flat':f<275?'worried':f<291?'panic':f<302?'flat':f<315?'worried':f<325?'panic':f<337?'curious':f<351?'worried':f<371?'flat':f<377?'curious':f<395?'panic':f<403?'worried':f<413?'panic':f<428?'flat':f<507?'curious':f<511?'panic':f<561?'worried':f<586?'curious':f<608?'worried':f<624?'steady':f<662?'flat':f<690?'panic':f<711?'flat':f<729?'curious':f<750?'worried':f<775?'shy':f<903?'panic':f<929?'mad':f<990?'calm':f<1029?'steady':f<1049?'panic':f<1127?'mad':f<1140?'steady':'calm'
    const yaw=K(180,47,195,62,210,23,224,57,240,49,251,60,263,63,272,37,282,8,298,21,309,29,320,1,332,-12,346,13,363,50,384,57,401,26,419,32,436,15,460,-8,501,9,508,41,531,23,561,-18,578,27,606,21,629,0,661,0,674,-21,683,22,714,10,733,-11,748,5,762,26,783,-14,810,14,840,-17,859,8,871,-8,883,3,898,0,908,37,917,-14,930,-12,990,26,1008,57,1024,6,1040,-9,1058,-9,1076,-14,1087,-7,1092,6,1099,14,1108,6,1118,17,1133,-16,1139,1,1147,27)
    if(reuse){
      const d=root.position.clone()
      cx=S===23?-2.7*fall:0
      alt=S===23?K(1170,0,1175,-.45,1182,4.9,1199,7.8):0
      root.position.set(cx,alt,0)
      spirit.root.position.add(root.position.clone().sub(d))
      if(S===22){
        root.rotation.y+=K(1147,0,1152,54,1158,77,1165,25,1169,0)*rad
        
      }
      if(S===23){
        root.rotation.z+=.18*fall
        lower.forEach((l,i)=>{l.hip.rotation.x-=fall*(i?.79:.48);l.ankle.rotation.x-=fall*.34})
      }
    }else{
      cx=K(180,-1.44,193,-3.8,206,3.2,222,-4,241,-1,265,5.5,283,1.1,311,-2,360,-3.8,384,-1,393,1,409,-3.1,431,-1,463,-2.2,503,-.65,553,-1,600,-1,630,-1,661,-1,671,-3.31,685,-1.56,724,-1.38,753,-1.42,786,-3,809,0,848,-.44,867,-.35,880,0,900,0,927,-2,990,-6,1003,-5,1021,2,1034,-1,1063,0,1140,0)
      alt=bang*7.4+P(1010,1028,1043)*7.1+stand*21+P(1046,1058,1064)*3
      const pitch=K(180,23,197,14,217,41,229,17,255,24,278,15,289,26,310,16,353,23,372,18,389,-19,402,19,421,6,437,3,463,-9,503,-4,514,14,541,6,562,2,612,-6,631,1,661,1,671,-21,678,19,689,0,713,-7,731,8,747,2,766,23,781,-13,816,3,850,-6,900,1,909,24,919,2,930,4,991,3,1005,32,1020,5,1047,-8,1054,18,1071,7,1117,4,1130,-8,1139,19,1146,2)
      const bank=K(180,0,197,-13,209,11,219,-17,231,3,251,12,272,-4,285,-13,298,1,330,6,355,-6,387,9,405,-7,420,2,450,-7,486,4,522,-6,557,1,590,-5,630,0,661,0,672,14,680,-11,697,1,729,-5,748,7,783,-12,797,3,860,2,874,-6,884,6,900,0,908,-16,920,6,930,1,990,0,1007,10,1026,0,1040,-8,1061,0,1120,0,1133,10,1139,-9,1147,0)+rocking*11
      const cadence=f>=1057&&f<=1146?1:0
      const weight=keyboard.weight
      const lean=pitch+cadence*(3.6*weight-.9*keyboard.lift)
      const bodyYaw=yaw
      root.position.set(cx,alt,depth)
      root.quaternion.copy(rot(0,bodyYaw,0))
      const dip=.47+.125*Math.cos(n*.223)+.29*step*step+.4*P(505,507,512)+.33*follow+.66*shock+.68*snub+.41*dismay+.69*tired+.4*cringe-.38*hero+.49*tense+.92*stamp+.49*P(1399,1403,1409)+1.05*P(1463,1475,1489)+1.55*duck+.81*brake+1.13*P(674,678,684)+.38*weight-.092*keyboard.lift+1.31*hit+.93*P(997,1006,1013)+.85*shrug
      waist.p.position.set(.66*step+.49*coast-.78*inspect+.57*dismay-.67*cringe+.77*hero+.62*tense+.22*follow,10.29-dip,0)
      waist.skirt.rotation.x=-dip*.27
      body.t.quaternion.copy(rot(lean+4.7*follow-12*shock+11*snub-6*inspect+9*tired-8*cringe+6*tense,
        7*step+4*coast+shiver*3-11*hero+6*inspect+11*dismay+6*flinch-11*cringe+8*tense,
        bank+step*5.7+cadence*(3.4*weight-.75*keyboard.lift)+2.2*follow-6*flinch+6*cringe+6*shock))
      lower.forEach(({s,hip,knee,ankle,rollers,vents})=>{
        const kick=climb*Math.sin(f*.74)*s
        const lift=Math.max(0,step*s)+whip*(s<0?2.37:0)+water*(.65+s*.49*Math.sin(f*.26))+.6*P(454,466,484)*(s<0?1:0)+.5*cringe*(s>0?1:0)+.86*Math.max(0,s*rocking)+Math.max(0,kick)
        const stride=-step*s*3.21+water*s*1.9*Math.sin(f*.26)+s*(1.12*hero-1.65*dismay+1.22*tense+.72*inspect)+whip*(s<0?-3.57:0)+brake*(2.81+s*.85)+bang*2.7+kick*2.8
        solve(hip,knee,ankle,V(3.92*s+.52*s*lift+.53*hero*s,4.519+1.48*lift,stride).sub(waist.p.position),V(s*.22,0,1),rot(18*lift-32*bang-11*brake,s*7+kick*15,0))
        rollers.forEach(w=>w.rotation.x=(Math.min(n,392)*.58+stride+climb*(n-1020)*1.42+E(1282,1382)*24+E(1382,1498)*9)*.989)
        vents.forEach(v=>{v.visible=f>999&&f<1026;v.scale.z=.61+1.8*P(1000,1014,1026)})
      })
      const neck=sketch?K(344,10,357,-3,376,-9,387,-19,399,-12,410,6,420,-8,430,-18,455,1):K(180,-12,199,-23,217,-5,228,-18,245,-22,263,-77,278,-46,293,-8,308,-23,320,-3,331,5,344,10,357,-3,376,-17,402,0,430,-18,455,1,501,-7,526,-21,555,4,577,-16,601,9,631,0,662,0,679,-11,699,4,727,15,760,-13,789,5,818,-9,854,-2,882,0,900,0,925,14,990,0,1007,-26,1026,0,1058,-6,1075,4,1087,-4,1102,-9,1115,-6,1131,21,1139,14)
      const tip=-.59*lean-ty*12+1.14*weight+cadence*3.7-6*bang
      pivot.quaternion.copy(rot(tip+4*follow+8*snub+6*shock+5*cringe+4*tense+6*duck-6*inspect+9*P(402,409,417),
        neck+8*curl-7*flinch-4*hero+5*cringe,-.52*bank+3.3*Math.sin(n*.145)+shiver*4+5*follow-11*inspect+7*snub-10*tired+9*dismay-8*shock+7*tense))
      if(blast){
        pivot.rotation.x+=rad*blast*(9+2.36*Math.sin(f*1.09))
        pivot.rotation.y-=rad*blast*18
        pivot.rotation.z+=rad*blast*(7+1.6*Math.sin(f*.92))
        body.t.rotation.z+=rad*blast*(5.3+1.8*Math.sin(f*.71))
      }
      root.updateMatrixWorld(true)
      root.position.y+=alt+water*(3.12+Math.sin(.143*f)*1.71)+1.012-Math.min(...lower.flatMap(l=>l.rollers.map(o=>world(o).y)))
      const guard=P(660,666,687),point=P(710,724,741),catcher=P(379,395,414)
      const carry=V(7.4+.48*coast+.49*hero-.85*tired,
        3.88+.27*Math.sin(n*.208)-1.23*stamp+1.26*brake+1.64*guard-.85*press-.48*coast-.7*follow
        +1.65*P(212,229,240)-1.92*P(253,270,293)+1.23*P(280,288,300)
        -1.99*P(322,332,346)+1.49*P(335,347,360)-1.8*snub
        +1.05*inspect+1.17*flinch-2.42*dismay-1.8*tired+1.37*point+.86*tense,6.28+.34*step+.39*flinch)
      carry.lerp(V(4.31,3.36,6.26),guard+shrug*.73)
      const right=V(-8.16-.82*breeze-.54*step-.76*water-.68*snub,-2.92+.32*Math.sin(n*.152)+.9*coast*coast+.46*follow+2*water,2.18-coast*3.8-1.47*hero)
      right.lerp(V(-8.5,-1,-4),1-E(180,192))
      right.lerp(V(-7.68,5.12,3.92),P(189,197,211))
      right.lerp(V(-6.24,7.46,5.46),P(202,217,231))
      right.lerp(V(-7.89,3.15,4.8),P(249,261,274))
      right.lerp(V(-6.63,5.41,5.72),P(269,282,299))
      right.lerp(V(-6.73,5.91,5.52),P(311,320,339))
      right.lerp(V(-9.6,3.07,2.32),P(366,381,395))
      right.lerp(V(-5.44,3.1,5.13),inspect)
      right.lerp(V(-5.26,1.93,5.34),hero)
      right.lerp(V(-9.77,9.94+blast*.24*Math.sin(f*.64),5.1),flinch)
      right.lerp(V(-7.86,4.47,5.34),dismay)
      right.lerp(V(-6.92,4.43,6.36),P(731,744,764))
      right.lerp(V(-5.64,6.4,5.98),cringe)
      right.lerp(V(-6.12,1.21,5.39),tense)
      right.lerp(V(-3.88,3.92,6.23),guard+point+shrug*.81)
      right.lerp(V(-2.36,2.38,6.51),catcher)
      let rq=rot(-16+12*coast-4*follow,8+12*curl,-11-6*coast).slerp(rot(23,7,-114),duck).slerp(upPalm(-1),dismay).slerp(rot(-11,13,115),flinch).slerp(rot(-35,9,72),cringe).slerp(upPalm(-1),catcher).slerp(rot(0,-31,90),point+guard)
      const cuddling=E(861,875)*(1-E(897,911))
      const pawUp=P(827,838,854)
      right.lerp(V(-7.6,3.39,5.62),pawUp)
      right.lerp(V(-5.83,5.92+Math.sin(f*.42)*.47,6.82),cuddling)
      carry.lerp(V(5.63,5.89+Math.sin(f*.42+.9)*.47,6.85),cuddling)
      rq.slerp(rot(-11,5,18),cuddling)
      let lq=body.t.quaternion.clone().invert().multiply(rot(0,-23,0)).multiply(upPalm())
      lq.slerp(rot(-11,-5,-18),cuddling)
      if(f>=990){
        carry.lerp(V(7.3,-2.38,2.8),1-climb-atKeys)
        right.lerp(V(-6.3,6.6,5.94),E(1016,1026)*(1-E(1046,1057)))
        carry.lerp(V(6.3,6.59,5.99),climb)
        right.lerp(V(-6.35,1.8-2.28*press,5.12),atKeys)
        carry.lerp(V(7.17,1.21-1.69*hit+7.02*overhead,5.23),atKeys)
        rq.slerp(rot(-54,16,31),climb).slerp(rot(-4,1,2),atKeys)
        lq.slerp(rot(8,-13,7),1-climb).slerp(rot(-54,-16,-31),climb).slerp(rot(3,-8,-4),atKeys)
      }
      const stretch=(a,target,q,s,shape)=>{
        const v=target.clone().sub(a.shoulder.position)
        a.shoulder.position.addScaledVector(v.clone().normalize(),Math.max(0,v.length()-6.45))
        arm(a,target,q,V(s,-1,-.7),shape)
      }
      if(f>=1054&&f<1059){
        right.lerp(V(-6.48,5.32,5.2),E(1054,1059))
        carry.lerp(V(6.91,3.63,6.16),E(1054,1059))
      }
      if(f>=1059&&f<=1146){
        contact=tapHand(R,body.t,keyboard.right,true)
        tapHand(L,body.t,keyboard.left,false)
      }else{
        stretch(R,right,rq,-1,point>.51||atKeys>.4?'point':catcher>.4?'hold':'open')
        stretch(L,carry,lq,1,atKeys>.3?'fist':'hold')
      }
      if(f<990){
        // The supporting arm follows the object. The free hand closes a beat after the elbow.
        const grip=clamp(tense+P(583,609,625)+P(481,494,503))
        const pointAt=clamp(point+inspect)
        const fold=clamp(.19+.17*Math.sin(n*.172)+.26*curl+.38*shock-.19*flinch-.24*duck)
        R.hand.pose([fold*(1-pointAt)+.86*grip,.16+.48*fold+.77*(grip+pointAt),.21+.48*fold+.68*(grip+pointAt),.31+.24*fold+.48*grip].map(x=>clamp(x)))
      }
      const blink=[200,245,294,335,402,454,480,572,679,737,772,813,915,1007,1085].reduce((q,b)=>q+P(b-2,b,b+3),0)
      face.pose({face:f>=1141&&f<1147?'flat':mood,lookX:tx,lookY:ty,corruption:glitch,blink,glare:strain,
        top:f>=1057&&f<1127?-49-30*press:undefined,
        icon:f>=317&&f<325?'spiral':f>=210&&f<214?'dash':undefined,
        tilt:f>=404&&f<426?0:undefined,
        sweet:f>=750&&f<907?1+Number(f>=820)+Number(f>=869):0,clock:f,
        pupil:f>=632&&f<662?.63:undefined},wings,Infinity,f>=222&&f<237||f>=256&&f<273||f>=338&&f<350||f>=398&&f<405||f>=444&&f<462||f>=590&&f<604||f>=732&&f<748)
      root.updateMatrixWorld(true)
      spirit.root.visible=f<930
      const petPos=world(L.hand.socket).add(V(0,-.19,0))
      const h=face.head
      const thrown=E(377,396),back=E(400,415),bounce=hop(f,378,396)+hop(f,400,415)
      petPos.lerp(world(R.hand.socket),thrown-back)
      petPos.z+=P(246,269,291)*5.46+bounce*3.48
      petPos.y+=bounce*5.03+hop(f,272,291)*4.32+hop(f,193,207)*2.75+.52*hop(f,208,215)
      petPos.x+=-hop(f,272,291)*11.65+bounce*4.94
      const perch=E(830,843)*(1-E(901,910))
      const shoulder=h.localToWorld(V(8.55,1.36,3.57)).lerp(h.localToWorld(V(6.4,-.32,6.8)),P(882,897,908))
      petPos.lerp(shoulder,perch)
      petPos.lerp(h.localToWorld(V(4.82,-2.53,6.1)),P(604,613,624))
      spirit.root.position.copy(petPos)
      spirit.root.quaternion.copy(rot(0,-18+9*Math.cos(n*.27)+P(721,734,743)*Math.sin(f*.9)*28,0))
      const flatten=P(203,216,224)
      spirit.ears.forEach(o=>o.position.y=1.03+.78*E(211,216)*(1-E(239,247)))
      spirit.pose({tilt:8*Math.sin(n*.24)+blast*19-14*water+20*bang+12*back,left:29+16*Math.sin(n*.27)+blast*(39+10*Math.sin(f*.9))+flatten*39-53*P(758,771,790),
        right:33-18*Math.sin(n*.27)-blast*(60+12*Math.sin(f*.86))+flatten*39-58*P(758,771,790),wave:61*whip+87*P(539,548,557)+52*P(425,445,468)+39*P(600,615,625),
        squish:.4*P(205,208,215)+.19*P(337,340,345)+.22*stamp+.19*P(394,397,401)+.22*P(412,415,419)+.22*P(283,292,298),
        blink:hold?.82:blink*.92+.93*blast,kick:[bounce,whip]})
      if(f>=730&&f<748)spirit.paws[1].rotation.z=2.08
    }
    root.updateMatrixWorld(true);spirit.root.updateMatrixWorld(true)
    const head=face.head,eyes=head.localToWorld(V(0,0,4.82))
    const pet=world(spirit.body),feet=lower.map(l=>l.rollers.map(world))
    return {rig,spirit,head,eyes,pet,feet,f,t:f,S,source,glitch,alt,cx,depth,base,keyboard,contact,mood,press,hit,hold,fall,outer,wings,
      left:world(L.hand.socket),right:world(R.hand.socket),muzzle:world(rig.backpack.muzzle)}
  }
}
