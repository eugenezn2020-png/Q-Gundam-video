import * as T from 'three'
import {rifle} from './rifle.js'
import {c,group,block,plate,disc,ring,ball,shell,line,rivet,sides,rad,canvas,sticker,paint,namedPair,shape} from './kit.js'

function badge() {
  const {ctx:g,map}=canvas()
  g.textAlign='center';g.font='900 226px Inter';g.fillStyle='#372a27'
  g.fillText('01',256,239)
  g.fillStyle='#de461b'
  for(let i=0;i<2;i++){
    g.beginPath();let x=60+i*161
    g.moveTo(x+94,288);g.lineTo(x+201,288);g.lineTo(x+118,431);g.lineTo(x+11,431);g.fill()
  }
  return map
}
function backBadge(){
  const {ctx:g,map}=canvas()
  function blob(x,y,w,h,color,theta=0){
    g.beginPath();g.ellipse(x,y,w,h,theta,0,2*Math.PI);g.fillStyle=color;g.fill()
  }
  for(const s of sides){
    blob(256+s*111,141,69,139,'#f9fff4',s*.48)
    blob(256+s*111,141,49,119,'#57c8ea',s*.48)
  }
  blob(256,331,211,169,'#fcfaf2');blob(256,331,190,150,'#90d5ea')
  blob(256,330,156,116,'#fff4e1')
  for(const s of sides){
    blob(256+s*79,316,21,26,'#232126');blob(256+s*106,365,23,11,'#ea967f')
  }
  blob(256,357,21,14,'#693d30')
  return map
}
export function makeTorso(waist){
  const t=group(waist,'torso',0,1.5,0)
  shell(t,c.navy,[[0,3.52,2.01],[.22,4.02,2.06],[3.25,3.88,2.12],[3.84,3.48,1.91]])
  shell(t,c.blue,[[.04,3.77,2.08,0,.45],[.22,4.11,2.29,0,.43],[1,4.19,2.55,.08,.47],[1.26,4.18,2.52,.08,.46],
    [1.32,4.11,2.49,.08,.45],[1.4,4.18,2.54,.08,.45],[2.96,3.8,2.39,.03,.52],[3.53,3.42,2.06,0,.58],[3.68,3.32,1.96,0,.59]])
  const neck=group(t,'neck',0,3.22,0)
  for(const [h,w,m] of [[.27,2.71,c.navy],[.49,2.21,c.steel],[.72,1.96,c.coal],[1.1,1.85,c.iron],[1.37,1.7,c.rubber]] as any[])
    disc(neck,m,w,.48,0,h,0,'y',.086)
  // The narrow side covers retract from the central service hatch.
  const shutters=[]
  for(const s of sides) {
    const vent=group(t,'radiator',s*2.34,2.28,2.21)
    vent.rotation.y=s*.235;vent.rotation.x=-.117;vent.rotation.z=s*.075
    block(vent,c.navy,2.28,1.95,.46,0,0,0,.17)
    block(vent,c.gold,1.94,1.55,.4,0,0,.22,.133)
    block(vent,c.bronze,1.6,1.187,.22,0,0,.379,.067)
    for(let j=-1;j<2;j++){
      block(vent,c.seal,1.57,.224,.089,0,j*.366,.482,.042)
      block(vent,c.gold,1.516,.193,.207,0,j*.369-.105,.569,.052).rotation.x=.20
    }
    rivet(t,s*1.58,.655,2.693,.133,'z',1,c.rim)
    block(t,c.iron,1.52,.47,.42,s*2.74,.57,2.22,.13).rotation.y=s*.26
    shutters.push(block(t,c.navy,.42,2.35,.42,1.29*s,1.22,2.52,.11))
    block(t,c.rim,.24,.46,.34,s*1.52,3.14,2.101,.074).rotation.x=-.33
  }
  block(t,c.coal,2.42,2.51,.34,0,1.21,2.64,.245)
  block(t,c.glass,2.01,2.02,.25,0,1.2,2.76,.33)
  const door=group(t,'chest hinge',0,-.04,2.87)
  block(door,c.crimson,2.05,2.52,.58,0,1.24,0,.21)
  block(door,c.red,1.91,2.27,.46,0,1.28,.239,.154)
  block(door,c.crimson,1.32,.156,.056,0,2.242,.451,.024)
  for (const s of sides){
    disc(door,c.steel,.185,.35,s*.804,.252,.352,'x')
    rivet(door,s*.713,1.91,.467,.078,'z',1,c.crimson)
  }
  block(door,c.crimson,1.024,.13,.093,0,.552,.44,.042)
  const port=group(door,'sprite berth',0,1.06,-.16)
  return {t,door,port,shutters,neck}
}
export function makeWaist(root) {
  const p=group(root,'pelvis',0,10.95,0)
  block(p,c.iron,7.18,2.63,3.68,0,-.24,0,.67)
  block(p,c.coal,6.72,1.9,3.92,0,1.15,0,.46)
  block(p,c.crimson,3.61,1.11,3.99,0,.67,0,.36)
  block(p,c.shade,3.25,1.06,4.58,0,.02,0,.18)
  block(p,c.white,3.07,.61,.55,0,.04,2.299,.125)
  block(p,c.red,2.917,1.09,.41,0,.63,2.09,.094)
  const skirt=group(p,'skirt')
  plate(skirt,c.white,[[-1.41,.05],[1.41,.05],[1.07,-1.93],[.83,-2.17],[-.83,-2.17],[-1.07,-1.93]],.55,2.61,.12).rotation.x=-.15
  for(const s of sides){
    rivet(skirt,s*.958,-.329,3.093,.086)
    block(skirt,c.shade,.93,.16,.17,s*.72,-.518,3.072,.059)
    const a=group(skirt,'front flap',s*2.526,.56,2.23)
    a.rotation.y=s*.14;a.rotation.x=-.25;a.rotation.z=s*.115
    plate(a,c.shade,[[-1.12,0],[1.1,0],[1.23,-2.473],[-1.12,-2.473]],.42,-.04,.071)
    plate(a,c.white,[[-1.005,0],[1.04,0],[1.16,-2.31],[-1.12,-2.31]],.347,.123,.077)
    block(a,c.gold,.928,.72,.282,.04*s,-1.942,.336,.117)
    block(a,c.bronze,.487,.132,.095,.04*s,-2.118,.46,.038)
    rivet(a,.805*s,-.275,.378,.076)
    const f=group(skirt,'hip shield',s*4,.229,0)
    f.rotation.z=s*.19
    block(f,c.white,1.236,2.13,3.47,0,-.704,0,.195)
    block(f,c.shade,.8,.18,3.48,0,-1.713,0,.075)
    block(f,c.gold,.25,.571,.753,s*.59,-1.219,.32,.073)
    rivet(f,s*.628,-.167,-1.137,.1,'x',s)
    const b=block(skirt,c.white,2.91,2.39,.66,s*1.669,-.41,-2.123,.163)
    b.rotation.x=.201;b.rotation.z=s*.109
    block(skirt,c.seal,.91,.21,.19,s*1.798,.272,-2.345,.07)
  }
  return {p,skirt}
}
function makeBoot(ankle,s){
  const foot=group(ankle,'roller boot',0,-4.52,.242)
  foot.scale.z=1.106
  const rollers=[], vents=[]
  // Wheels rotate around their own axles. The double tyres contact y=0.
  block(foot,c.coal,5.876,.68,7.888,0,1.784,.631,.296)
  shell(foot,c.tire,[[1.55,2.958,4.052,.664,.51],[1.65,3.187,4.175,.632,.51],[1.914,3.226,4.202,.631,.52],[1.99,3.122,4.141,.635,.53]])
  const frame=group(foot,'wheel frame')
  frame.scale.z=1/foot.scale.z
  for(let j=-1;j<=1;j++){
    const axle=group(frame,'axle '+j,0,1.013,(j*2.23+.624)*foot.scale.z)
    rollers.push(axle)
    disc(axle,c.iron,.395,3.262,0,0,0,'x')
    for(const k of sides){
      disc(axle,c.tire,1.012,1.17,k*.887,0,0,'x',.152)
      ring(axle,c.rubber,.989,.038,k*.577,0,0,'x')
      ring(axle,c.rubber,.989,.038,k*1.09,0,0,'x')
      disc(axle,c.rubber,.763,.243,k*1.442,0,0,'x')
      disc(axle,c.iron,.541,.216,k*1.484,0,0,'x')
      disc(axle,c.bronze,.285,.224,k*1.519,0,0,'x')
      disc(axle,c.rim,.157,.233,k*1.543,0,0,'x',.01,8)
    }
  }
  shell(foot,c.crimson,[[1.86,2.98,3.99,.56,.54],[2.05,3.01,3.77,.49,.54],[3.45,2.751,3.261,.12,.54],[5.31,2.313,2.226,-.32,.65],[5.49,2.27,2.25,-.19,.65]])
  shell(foot,{...c.red,mode:10},[[1.96,2.9,3.36,1.244,.55],[2.096,3.247,3.551,1.31,.59],[2.39,3.267,3.523,1.31,.61],[3.38,3.02,3.165,1.399,.6],[4.15,2.51,2.55,1.438,.63],[4.38,2.144,2.2,1.511,.63],[4.44,1.98,2.1,1.53,.63]])
  shell(foot,{...c.red,mode:10},[[2,2.748,2.305,-1.23,.62],[2.26,3.177,2.409,-1.255,.51],[3.994,2.99,2.376,-1.158,.5],[5.399,2.6,2.276,-.624,.47],[5.661,2.45,2.222,-.6,.57]])
  // Overlapping toe bridge, inset hinge and protective toe edge.
  block(foot,c.coal,4.386,1.052,2.059,0,4.661,2.509,.235).rotation.x=.71
  const strap=group(foot,'instep',0,5.364,2.722)
  strap.rotation.x=.764
  block(strap,c.red,4.967,.733,1.928,0,0,0,.245)
  block(strap,c.crimson,2.492,.52,1.387,0,.182,0,.131)
  block(strap,c.gold,1.862,.418,1.086,0,.54,.055,.131)
  block(strap,c.rim,1.25,.164,.23,0,.749,.26,.051)
  block(foot,c.steel,3.12,.324,.275,0,2.187,4.779,.093)
  for(const k of sides){
    const panel=group(foot,'boot wing',k*2.52,3.899,1.411)
    panel.rotation.z=k*.127
    const plateSide=group(panel,'instep guard')
    plateSide.rotation.y=Math.PI/2
    plate(plateSide,c.red,[[-1.89,-1.75],[-1.64,.13],[.08,1.732],[1.538,1.079],[1.759,-1.128],[1.395,-1.634]],.98,0,.105)
    plate(plateSide,c.crimson,[[-1.315,-1.45],[-.966,-.69],[.795,-.69],[.928,-1.45]],.117,.509*k,.047)
    block(plateSide,c.steel,1.04,.35,.13,-.249,-1.126,.615*k,.042)
    for(const h of [-1,1])rivet(plateSide,-.247+h*.344,-1.128,.678*k,.063,'z',k)
    rivet(panel,k*.624,.215,.444,.112,'x',k)
    block(foot,c.crimson,.44,.889,1.918,k*3.026,2.97,-.65,.122)
    block(foot,c.steel,.557,.31,1.738,k*3.02,2.15,-.87,.096)
    line(foot,c.crimson,[[k*2.61,2.27,4.1],[k*2.47,2.75,4.135],[k*2.11,3.72,3.996],[k*1.44,4.34,3.365]],.042)
    rivet(foot,k*1.02,2.17,4.926,.067)
  }
  block(foot,c.crimson,3.998,1.84,.513,0,3.119,-3.428,.147)
  block(foot,c.red,3.65,1.5,.49,0,3.23,-3.576,.163)
  for(let i=-1;i<2;i++)block(foot,c.coal,1.874,.17,.136,0,3.204+i*.368,-3.808,.051)
  for(const k of sides)block(foot,c.steel,.78,.32,.316,k*2.137,2.19,-3.419,.103)
  const jet=group(foot,'heel jet',s*2.904,3.53,-2.153)
  for(const [x,r,m] of [[0,1.129,c.crimson],[.219,1.051,c.iron],[.508,.956,c.steel],[.651,.784,c.rim],[.74,.683,c.coal],[.78,.386,c.bronze]] as any[])
    disc(jet,m,r,.287,x*s,0,0,'x',.078)
  disc(jet,c.iron,.526,.62,s*.1,0,-.981)
  disc(jet,c.bronze,.42,.126,s*.1,0,-1.29)
  disc(jet,c.gap,.335,.126,s*.1,0,-1.33)
  const flame=ball(jet,c.lit,.278,.278,.76,s*.1,0,-1.419)
  flame.visible=false;vents.push(flame)
  return {foot,rollers,vents}
}
export function legs(p) {
  return namedPair(p,'hip',2.53,-.976,0,(hip,s)=>{
    ball(hip,c.coal,1.691,1.483,1.524)
    disc(hip,c.seal,1.573,1.542,0,-.715,0,'y',.116)
    block(hip,c.iron,3.053,1.693,3.127,0,-1.304,0,.595)
    const knee=group(hip,'knee',0,-2.496,0)
    disc(knee,c.rubber,1.612,3.306,0,0,0,'x',.191)
    disc(knee,c.steel,1.119,.597,s*1.583,0,0,'x',.102)
    disc(knee,c.coal,.749,.403,s*1.77,0,0,'x',.09)
    shell(knee,c.white,[[-2.2,1.747,1.79,0,.65],[-1.94,2.097,2.123,.09,.58],[-1.25,2.026,2.11,.157,.62],[.052,1.767,1.917,.163,.612],[.234,1.551,1.658,.149,.653]])
    block(knee,c.white,2.52,1.606,.52,0,-.606,2.014,.163).rotation.x=-.181
    for(const k of sides)rivet(knee,1.03*k,-.29,2.214,.08)
    const ankle=group(knee,'ankle',0,-2.958,0)
    const boot=makeBoot(ankle,s)
    return {hip,knee,ankle,...boot,s}
  })
}
const handShapes={
  relax:[.37,.51,.59,.43],open:[.02,.09,.11,.11],fist:[1,1,1,.94],hold:[.22,.27,.24,.41],
  pinch:[.57,.9,.87,.92],point:[0,1,1,.7],poke:[.06,.95,.98,.76],edge:[.65,.8,.86,.63],support:[.33,.27,.42,.29],grip:[.77,.79,.8,.9],wave:[0,.06,.11,.24]
}
function claws(wrist,s){
  const palm=group(wrist,'palm')
  const graphite=paint('#55535a',.43,.41,.38), pad=paint('#69656a',.39,.45,.35)
  // Keep the back plate outside the flexor plane. Dark hinges separate the lighter phalanges.
  block(palm,c.iron,1.32,1.39,1.956,s*.12,-.523,0,.35)
  block(palm,c.shade,.481,1.483,1.85,s*.784,-.517,0,.207)
  block(palm,c.white,.45,1.354,1.736,s*.881,-.503,0,.204)
  rivet(palm,s*1.11,-.61,.408,.087,'x',s,c.bronze)
  const fingers=[]
  for(let i=0;i<3;i++){
    const length=[.735,.795,.675][i]
    const joint=group(palm,'finger '+i,-s*.012,-1.252+.058*Math.abs(i-1),.716*(1-i))
    disc(joint,c.coal,.29,.505,0,0,0,'z',.055)
    block(joint,graphite,.598,length-.024,.533,0,-length*.48,0,.135)
    const tip=group(joint,'tip',0,-length,0)
    disc(tip,c.coal,.221,.46,0,0,0,'z',.035)
    block(tip,pad,.548,.685,.507,0,-.357,0,.168)
    block(tip,c.rubber,.13,.37,.375,-s*.226,-.389,0,.057)
    if(i!==1)disc(tip,c.steel,.103,.055,0,0,(1-i)*.231,'z',.017,10)
    fingers.push({joint,tip})
  }
  // Thumb has a separate saddle and bends back towards the other digits.
  const thumb=group(palm,'thumb',-s*.446,-.342,.832)
  ball(thumb,c.coal,.349,.34,.354)
  block(thumb,graphite,.59,.817,.59,0,-.35,.031,.198)
  const end=group(thumb,'thumb pad',0,-.779,.05)
  disc(end,c.coal,.236,.493,0,0,0,'z',.034)
  block(end,pad,.577,.736,.558,0,-.332,0,.186)
  disc(end,c.rim,.106,.063,0,0,.247,'z',.019,10)
  const socket=group(palm,'contact',-s*.942,-1.14,0)
  // Reserve the 18 original material slots so the worn paint on other parts stays put.
  let n=0
  palm.traverse(o=>{if(o.isMesh && ++n>18)o.userData.detailSeed=n+100+(s+1)*20})
  const pose=(vals:number[],spread=1,distal=vals)=>{
    fingers.forEach(({joint,tip},i)=>{
      joint.rotation.z=-s*vals[i]*1.184
      tip.rotation.z=-s*distal[i]*1.425
      joint.rotation.x=(i-1)*(1-vals[i])*.199*spread
    })
    const t=vals[3]
    thumb.rotation.order='XZY'
    thumb.rotation.z=-s*(.68+.835*t)
    thumb.rotation.x=-.66+t*.57
    end.rotation.z=s*(.25+1.185*t)
    end.rotation.x=.14+.066*t
  }
  return {palm,socket,pose,set(shape='relax',weight=1){
    pose(handShapes[shape].map((n,i)=>handShapes.open[i]+weight*(n-handShapes.open[i])))
  }}
}
export function arms(t){
  const map=badge()
  return namedPair(t,'shoulder',5.162,2.673,0,(shoulder,s)=>{
    disc(shoulder,c.iron,1.424,2.54,-.744*s,0,0,'x',.19)
    ball(shoulder,c.rubber,1.537,1.58,1.58)
    const cap=group(shoulder,'shoulder shell',s*.657,.147,0)
    cap.rotation.z=s*.513
    shell(cap,c.shade,[[-2.124,2.057,2.026,0,.47],[-1.977,2.213,2.209,0,.73],[-.168,1.913,2.08,0,.67],[1.49,1.441,1.471,0,.76]])
    shell(cap,{...c.white,mode:s===1?6:8,map},[[-1.95,2.051,2.1,0,.42],[-1.775,2.252,2.268,0,.75],[-.983,2.183,2.312,0,.815],[.69,1.994,2.243,0,.863],[1.344,1.731,1.964,0,.65],[1.698,1.258,1.444,0,.71],[1.79,.835,.89,0,.75]])
    for(const k of sides)rivet(cap,k*1.39,-1.562,1.914,.087)
    block(cap,c.shade,.266,1.524,1.373,s*1.96,-.58,-.659,.083)
    block(cap,c.white,.32,1.28,1.22,s*2.013,-.517,-.664,.09)
    block(cap,c.crimson,.135,.77,.523,s*2.166,-.502,-.63,.059).rotation.x=s*.33
    const upper=group(shoulder,'upper arm')
    disc(upper,c.steel,1.211,2.41,0,-1.478,0,'y',.201)
    disc(upper,c.white,1.382,1.436,0,-1.781,0,'y',.174)
    disc(upper,c.bronze,1.276,.323,0,-2.446,0,'y',.073)
    const elbow=group(upper,'elbow',0,-3.457,0)
    ball(elbow,c.coal,1.28,1.327,1.26)
    disc(elbow,c.iron,1.029,2.597,0,0,0,'x',.116)
    disc(elbow,c.rim,.73,.124,s*1.289,0,0,'x')
    disc(elbow,c.iron,.558,.201,s*1.323,0,0,'x')
    shell(elbow,c.white,[[-3.211,1.671,1.649,0,.71],[-3.083,1.82,1.804,0,.71],[-1.94,1.75,1.745,0,.75],[-.375,1.39,1.536,0,.79],[-.212,1.207,1.259,0,.84]])
    disc(elbow,c.shade,1.697,.222,0,-3.146,0,'y',.069)
    disc(elbow,c.rubber,1.354,.421,0,-3.313,0,'y',.094)
    block(elbow,c.white,1.164,1.042,.407,0,-2.614,1.584,.129)
    for(const k of sides)rivet(elbow,k*.423,-2.917,1.797,.074)
    for(const k of sides) {
      const rib=group(elbow,'forearm rim')
      rib.rotation.y=k*.822
      block(rib,c.shade,.042,1.701,.052,0,-1.719,1.755,.024).rotation.x=-.133
      rivet(rib,0,-2.683,1.918,.068)
    }
    disc(elbow,c.steel,1.152,.234,0,-3.565,0,'y',.044)
    const wrist=group(elbow,'wrist',0,-3.787,0)
    const hand=claws(wrist,s); hand.palm.scale.set(1.077,1.196,1.261)
    hand.set()
    return {shoulder,cap,upper,elbow,wrist,hand,s}
  })
}
export function pack(t){
  const back=group(t,'pack',0,1.145,-2.79)
  block(back,c.coal,7.4,5.985,2.667,0,-.484,0,.4)
  block(back,c.iron,7.172,5.84,2.49,0,-.533,-.456,.354)
  block(back,c.navy,6.15,.389,1.7,0,2.463,-.45,.127)
  block(back,c.crimson,2.972,3.089,.71,0,.265,-1.702,.179)
  block(back,c.red,2.615,2.75,.498,0,.346,-1.925,.17)
  for (const s of sides) {
    block(back,c.iron,.34,4.17,2.301,3.69*s,.39,-.093,.149)
    for(let i=0;i<4;i++)block(back,c.coal,.213,.277,1.782,3.837*s,1.12-i*.466,-.195,.066)
    block(back,c.red,.22,.665,1.505,s*3.867,-.999,-.159,.1)
  }
  const jets=[]
  for(const s of sides){
    block(back,c.iron,1.8,3.11,1.421,s*2.59,.481,-1.188,.161)
    for(let i=-1;i<2;i++)block(back,c.coal,1.403,.193,.114,s*2.54,1.302+i*.37,-1.902,.049)
    for(const k of sides)disc(back,c.steel,.122,.099,s*1.032,k*1.069+.325,-2.184)
    const j=group(back,'vernier',s*2.52,-1.693,-1.268)
    j.rotation.x=-.545;jets.push(j)
    for (const [z,r,m,d] of [[-.259,1.29,c.coal,1.539],[-1.19,1.173,c.steel,.574],[-1.593,1.231,c.iron,.447],[-1.855,1.099,c.rim,.264],[-1.96,.918,c.gap,.166],[-2.015,.65,c.seal,.118],[-2.066,.522,c.coal,.07]] as any[])
      disc(j,m,r,d,0,0,z,'z',.084)
  }
  for(let i=0;i<3;i++)block(back,c.gap,1.91,.208,.174,0,-2.222-i*.407,-1.712,.067)
  const tag=sticker(back,backBadge(),1.681,1.715,-2.56,.231,-1.958)
  tag.rotation.y=Math.PI
  const dock=group(back,'magnetic latch',0,1.231,-2.756)
  block(dock,c.rubber,2.615,2.431,1.58,0,0,.373,.291)
  return {back,dock,jets,...rifle(dock)}
}
