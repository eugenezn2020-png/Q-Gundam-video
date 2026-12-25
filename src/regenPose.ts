import {V,rot,upPalm,arm,solve,world,ease,peak,key,clamp} from './drives.js'
import {animator} from './motion.js'
import {rad} from './kit.js'

// Addresses are absolute film frames. The compositor clock deliberately
// stays independent of the pose clock when the clay starts moving on twos.
export function acting(rig,spirit,setup=animator(rig,spirit)){
  const {root,face,pivot,waist,body,lower,upper:[swing,lift]}=rig
  return (f:number,offset=0,board=false)=>{
    const t=f>=128?Math.floor(f*.5)*2:f+offset
    const E=(a,b)=>ease(a,b,t),K=(...p)=>key(t,...p),P=(a,b,d)=>peak(a,b,d,t)
    const gait=(t-38)*Math.PI/15
    const jam=E(127,137),tug=P(134,148,155),pop=P(148,156,166)
    const spring=P(43,48,55),hit=P(73,78,85),jump=P(81,89,99)
    const cycle=Math.sin(gait)*(1-jam)
    const load=K(30,0,43,.8,48,-.16,52,.94,58,.05,71,.61,78,.12,82,.85,90,.23,99,1.24,110,.28,123,.82,134,1.36,146,.08,154,1.4,162,.27,174,.52,180,.35)
    const bank=K(30,0,47,-2,56,2,73,-3,83,5,94,0,111,8,124,2,132,-4,148,-6,159,2,173,0)
    const lean=K(30,24,43,29,51,22,64,25,76,14,85,23,99,28,111,24,124,20,134,31,146,22,154,11,164,17,179,23)
    setup(21)
    root.visible=spirit.root.visible=true
    const yaw=K(30,54,46,49,59,53,75,44,86,39,101,47,115,55,130,52,146,37,161,39,179,47)
    const x=K(30,-4.8,47,-1.27,66,-2.9,78,-3.68,93,-2.08,115,-.85,133,-3.59,143,-2.8,151,-2.1,161,-3.01,179,-1.44)
    root.rotation.y=yaw*rad;root.position.set(x,0,0)
    waist.p.position.set(cycle*.41+tug*.77,10.03-load-.144*Math.cos(gait*2)*(1-jam),0)
    waist.skirt.rotation.x=-.175-.153*load
    body.t.quaternion.copy(rot(lean,cycle*4.6-5*jump+5*jam,bank+cycle*4))
    const travel=road(t), rearLift=K(125,0,135,0,142,.77,148,1.,152,.43,156,.66,168,.24,179,.58)
    lower.forEach(({s,hip,knee,ankle,rollers,vents})=>{
      const lifted=Math.max(0,cycle*s)+ (s<0?rearLift*jam:0)
      const stride=-cycle*s*(cycle>0?1.25:2.6)+jam*(s<0?-1.99-1.24*tug:1.31)
      const foot=V(s*(3.917+.65*lifted),4.519+lifted*(.91+1.13*lifted),stride)
      solve(hip,knee,ankle,foot.sub(waist.p.position),V(.21*s,0,1),rot(19*lifted,12*s+bank*.42,0))
      rollers.forEach(w=>w.rotation.x=(travel+stride+x)/1.012)
      vents.forEach(v=>v.visible=false)
    })
    root.updateMatrixWorld(true)
    root.position.y=1.012-Math.min(...lower.flatMap(l=>l.rollers.map(o=>world(o).y)))
    // The empty arm trails the pelvis. The carrying wrist compensates the roll.
    swing.upper.quaternion.copy(rot(57+13*cycle-32*jam+19*hit+6*P(114,120,128),-6-11*tug,-44-2*cycle-11*jam-10*hit-5*P(113,120,129)))
    swing.elbow.quaternion.copy(rot(-28-16.5*Math.sin(gait-.68)*(1-jam)-11*hit-(board?20*P(9,23,40)+32*P(75,85,103)+39*tug:0),4,-8))
    swing.wrist.quaternion.copy(rot(6*Math.sin(gait-1.21),-13+32*jam,8*Math.cos(gait-.2)))
    swing.cap.rotation.z=-.86-.184*cycle
    swing.hand.set(t>135?'point':'open')
    lift.shoulder.position.set(6.53,2.75,1.25)
    const target=V(7.64+.14*cycle,4.16+K(30,0,46,.22,57,0,78,-.27,84,.64,92,1.02,99,-.61,107,.21,120,.03,138,-.21,150,.22,177,.05),6.69-.2*jump)
    const q=body.t.quaternion.clone().invert().multiply(rot(0,-23,0)).multiply(upPalm())
    arm(lift,target,q,V(1,-1,-.84),'hold')
    const nod=K(30,-9,42,-5,50,-12,60,-8,69,-15,78,-19,87,-11,96,-6,106,-13,121,-11,134,-1,144,-10,155,-29,162,-23,176,-19)
    const turn=K(30,-21,47,-17,57,-22,71,-10,79,-14,95,-16,107,-14,122,-20,141,-30,152,-24,162,-19,179,-12)
    pivot.quaternion.copy(rot(nod,turn,K(30,1,38,-11,47,-9,52,3,64,0,77,8,88,1,101,-6,118,-3,145,12,156,-4,178,2)-bank*.4))
    const wake=K(0,0,9,-1,18,-.76,28,0,30,0,37,1,44,1,49,0),react=P(60,68,75)+P(120,126,136)
    const wings=[0,1].map(i=>key(t-i,30,32,45,34,49,57,55,25,59,35,65,17,69,45,75,32,79,i?8:52,88,22,94,57,101,40,110,53,119,44,126,18,134,7,147,25,154,i?4:59,161,i?13:43,171,i?4:49,180,i?12:31)
      +(i?-26:15)*wake+2.7*Math.sin(t*.42-i))
    const faceKey=board&&f<18?'curious':board&&f>=34&&f<44?'excited':board&&f>=156&&f<162?'panic':f<49?'calm':f<59?'excited':f<65?'calm':f<72?'panic':f<76?'calm':f<88?'worried':f<94?'calm':f<122?'joy':f<128?'panic':f<150?'worried':'curious'
    const glitch=f===68||f===128?1:f===69||f===129?2:0
    face.pose({face:faceKey,lookX:K(30,.68,59,.7,64,.96,72,.81,84,.45,98,.76,119,.54,128,-.35,137,-.84,147,-.67,154,.08,169,.04,179,.58),
      lookY:K(30,-.35,57,-.23,73,.38,87,.08,116,.13,131,-.71,145,-.66,154,.8,168,.71,178,-.17),
      starSide:f>=88&&f<94?-1:0,blink:P(19,21,23)*.82+P(73,75,77)*.91+P(149,152,155)*.93,
      pupil:faceKey==='worried'?.625:undefined,corruption:glitch},wings,Infinity,t>=156)
    root.updateMatrixWorld(true)
    const head=face.head,hand=world(lift.hand.socket);hand.y-=.184
    const palm=hand.clone(),leftEye=head.localToWorld(V(2.16,0,4.87))
    const springUp=clamp(1-((t-49)/5)**2)
    const leap=clamp(1-((t-90)/9)**2)
    const reach=leftEye.clone().add(V(3.01,-.29,2.72))
    palm.lerp(reach,leap)
    palm.y+=springUp*1.71+leap*.71+pop*.92
    spirit.root.position.copy(palm)
    spirit.root.quaternion.copy(rot(0,-15-19*jump,-8*leap))
    spirit.pose({tilt:-9+(board?21*P(12,20,35):0)+12*jam+11*hit+13*tug+3.6*Math.sin(t*.28),
      left:42+(board?44:21)*P(9,16,28)-31*P(36,44,51)+18*react+7*Math.sin(t*.39),right:29-(board?41:24)*P(10,17,27)+37*P(36,44,50)+17*leap,
      wave:22*E(82,96)*(1-E(113,123)),squish:.29*P(42,45,48)+.26*P(51,54,57)+.31*P(96,99,103),
      blink:P(47,49,51)*.93+P(76,78,80)+P(154,156,158),kick:[.27*leap,.3*jump]})
    spirit.root.updateMatrixWorld(true)
    const pet=world(spirit.body),eyes=head.localToWorld(V(0,0,4.82))
    return {head,rig,pet,eyes,leftEye,hand,spirit,feet:lower.map(l=>l.rollers.map(world)),t,f,glitch,wings,travel}
  }
}
export function road(t){
  const braking=clamp((t-123)/12)
  return (Math.min(t,123)-30)*.81+9.72*(braking-braking**3+.5*braking**4)+Math.max(0,t-158)**2*.0075
}
export function camera(t){
  const K=(...k)=>key(t,...k)
  return {span:K(30,36.2,41,35.1,49,36.58,59,34.85,71,36.4,83,34,94,34.16,109,36.6,123,35.1,136,37.2,146,36.3,163,35.6,179,36.3),
    lens:K(30,72,79,69,94,76,127,71,155,73,179,69),cy:K(30,10,55,10.9,73,11.4,94,12.3,115,10.24,135,7.21,146,8.3,162,12,180,11.4),
    target:K(30,12.9,41,12.85,49,13.78,62,12.7,76,13.2,94,13.68,110,12.8,125,12.42,137,11.69,149,12.44,162,13.2,180,12.7),
    roll:K(30,-1,54,-2,72,-3,85,-1.4,105,-4.1,118,-2.7,139,3.8,151,2.5,157,-.4,172,2,180,1.7)*rad}
}
