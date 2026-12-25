import * as T from 'three'
import {rad} from './kit.js'
import {faces} from './face.js'
import {V,world,rot,upPalm,solve,arm,hatch,inFrame,clamp,mix,ease,peak,key,path} from './drives.js'
const TAU=Math.PI*2
function heading(f) {
  return key(f,-4,52,37,64,50,60,83,-21,93,-17,122,66,140,32,157,26)
}
function speed(f) {
  return (1.47+1.43*ease(2,35,f)+.43*peak(42,70,103,f))*(1-ease(116,140,f))
}
// Integrate the two wheel paths in centimetres. Arbitrary frames can be visited in any order.
const track=[{x:0,z:0,d:0}]
for(let i=1;i<=145;i++){
  const last=track.at(-1), a=heading(i-.5)*rad, v=speed(i-.5)
  track.push({x:last.x+Math.sin(a)*v,z:last.z+Math.cos(a)*v,d:last.d+v})
}
export function travel(f) {
  const u=clamp(f,0,145),i=Math.floor(u),a=track[i],b=track[Math.min(i+1,145)]
  return V(mix(a.x,b.x,u-i),mix(a.d,b.d,u-i),mix(a.z,b.z,u-i))
}
function blink(f,...at:number[]){
  return Math.max(...at.map(k=>key(f,k,0,k+1,.72,k+2,.95,k+3.6,0)))
}
function envelope(f,start,amount,rate=.56,decay=.145){
  const t=Math.max(0,f-start)
  return amount*Math.sin(t*rate)*Math.exp(-t*decay)
}
export function animator(rig,spirit){
  const {root,waist,body,lower,upper,pivot,face,backpack:pack}=rig
  const [right,left]=upper
  const {gun,dock,grip,muzzle}=pack
  const cabin=hatch(rig)
  // Store the one physical prop relative to the trunk, including its latch transform.
  dock.updateWorldMatrix(true,true)
  const rest=dock.localToWorld(gun.position.clone())
  body.t.worldToLocal(rest)
  const homeQ=gun.quaternion.clone(), handle=grip.position.clone().multiply(gun.scale)
  const restHandle=handle.clone().applyQuaternion(homeQ).add(rest)
  body.t.add(gun)
  const wing=(f,i)=>{
    const t=f-i
    const a=key(t,0,37,14,18,26,35,50,14,68,34,85,24,103,39,117,8,126,63,138,18,151,34,
      170,33,178,i?2:55,192,i?5:49,200,i?55:3,215,i?47:6,224,58,239,31,
      258,22,276,33,288,45,298,24,310,i?34:47,323,16,332,40,346,25,359,13,
      373,i?41:4,400,i?34:8,415,21,430,12,452,4,457,27,463,12,468,68,478,55,487,9,500,21,510,16)
    return clamp(a+envelope(t,123,17)+envelope(t,139,-17)+envelope(t,178,i?-9:12)+envelope(t,222,11)
      +envelope(t,323,-8)+envelope(t,413,12)+envelope(t,466,14)+envelope(t,486,-18)+
      (t<117?Math.sin(t*.49)*4:Math.sin(t*.28)*1.6),-16,74)
  }
  return function pose(f){
    rig.reset()
    // Shoulder sockets translate with the clavicles before the short upper arms reach.
    right.shoulder.position.set(-5.162,2.673,0)
    left.shoulder.position.set(5.162,2.673,0)
    const K=(...args)=>key(f,...args), E=(a,b)=>ease(a,b,f), P=(a,b,c)=>peak(a,b,c,f)
    const slide=1-E(111,127),lean=P(41,65,86)-P(83,105,120)
    const push=1-E(42,65)+P(87,101,118)*.75
    const cycle=(f-2)*TAU/30, step=Math.sin(cycle), beat=Math.cos(2*cycle)
    const brake=P(112,128,151)
    const prop=travel(f), walk=heading(f)
    const aim=E(401,431), turnBack=P(354,382,426)
    const shock=P(465,474,484)
    const flight=clamp(1-((f-470)/14)**2)*4.82
    const land=P(482,487,499)
    const yaw=walk+K(0,0,346,0,367,9,388,2,423,41,450,39,461,43,472,42,499,36)
    const side=step*.57*push-1.04*lean
    const chestTurn=-lean*14+step*6*push+K(114,0,129,-17,145,5,160,0,224,5,248,0,282,-8,302,-3,329,0,348,0,378,24,393,11,417,-32,438,-36,459,-35,470,-38,481,-31,509,-29)
    const leanForward=K(-1,17,16,32,38,23,51,28,83,18,102,30,114,26,126,-21,133,-16,140,14,149,-4,158,1,
      179,5,192,2,207,5,224,-3,241,4,257,-2,277,-5,311,-6,331,-4,345,1,358,12,377,21,391,19,407,7,427,5,450,14,461,3,464,5,469,-22,477,-15,489,15,499,-5,509,2)
    const roll=key(f,0,0,151,0,174,-2,182,-8,201,7,219,1,239,-3,262,0,354,0,375,-10,392,-6,408,9,424,-3,461,-6,470,9,490,-4,509,0)
      +lean*24+step*6*push+brake*12
    const crouch=K(0,.36,20,1,39,.54,53,1.24,78,.7,103,1.12,116,1.01,125,.5,138,1.53,145,.18,151,.46,165,.21,
      182,.42,199,.16,214,.5,219,.76,224,.1,231,.55,242,.22,251,.34,275,.22,290,.49,311,.23,322,.46,328,.17,347,.27,
      356,.65,378,1,399,.86,414,1.14,426,.49,437,.63,452,1.56,459,.05,467,.53,475,.24,484,.15,487,1.71,497,.19,506,.46)
      +push*(.241*beat)+.074*Math.sin(f*.31)
    root.rotation.y=yaw*rad
    root.position.set(prop.x-3.4*E(464,484),flight,prop.z-1.42*E(465,484))
    // Solve each leg separately. An airborne or recovering skate can roll and pitch independently.
    const feet=lower.map(({s})=>{
      const lifted=Math.max(0,step*s)*push
      const toeOut=s*(1.35+.42*push+.68*lifted+.53*brake+.5*aim)-side*.24
      const stride=-step*s*2.62*push + s*lean*.89
      const z=stride+(2.46+s*.96)*brake+s*1.06*aim+shock*2.18
      return {s,z,x:2.53*s+toeOut,y:4.519+lifted*.998+lifted**2*1.18+flight*.117*(1.18+s)+.67*shock,
        toe:rot(lifted*18-26*shock+s*flight*2, s*(5+push*7)+lean*13-brake*19,0)}
    })
    const limit=Math.min(...feet.map(k=>k.y+.976+Math.sqrt(Math.max(.1,5.438**2-(k.x-side-2.53*k.s)**2-k.z*k.z))))
    waist.p.position.set(side,Math.min(limit,10.59-crouch),0)
    waist.skirt.rotation.x=rad*(-crouch*15-brake*13-10*shock)
    body.t.quaternion.copy(rot(leanForward+beat*2.1*push,chestTurn,roll))
    lower.forEach(({s,hip,knee,ankle,rollers,vents},i)=>{
      const k=feet[i]
      solve(hip,knee,ankle,V(k.x,k.y,k.z).sub(waist.p.position),V(s*.19,0,1),k.toe)
      const distance=travel(Math.min(121,f)).y-s*4*rad*(heading(Math.min(121,f))-52)+k.z*slide
      rollers.forEach(w=>w.rotation.x=(distance+flight*.7)/1.012)
      const boost=peak(6,18,34,f-s*3)+P(89,102,113)+P(451,458,467)
      vents.forEach(v=>{v.visible=boost>.01;v.scale.z=boost*(1.63+Math.cos(f*2.5)*.32)})
      pack.jets[i].rotation.x=-.545-.38*slide+.49*brake
    })
    const emotion=Math.round(f)
    const look=emotion<15?'calm':emotion<121?'steady':emotion<145?'panic':emotion<157?'worried':emotion<173?'calm':emotion<214?'curious':emotion<222?'calm':
      emotion<238?'excited':emotion<317?'calm':emotion<329?'excited':emotion<352?'calm':emotion<465?'steady':emotion<492?'panic':'flat'
    const gazex=K(0,.13,41,.27,53,-.7,73,-.26,86,.68,110,.39,121,0,134,.52,159,.53,238,.58,267,.65,290,.13,303,-.23,323,-.21,346,0,355,-.69,384,-.39,409,.69,433,.28,468,.33,489,.56,496,0)
    const gazey=K(0,.07,118,.04,125,.38,137,-.32,166,-.22,217,-.21,247,-.48,287,-.69,343,-.53,354,.16,388,.42,404,-.32,424,.03,471,.07,488,.52,496,0)
    const clearance=E(261,281)*(1-E(325,344))
    pivot.position.y=1.099+.72*clearance+.36*turnBack
    const nod=-.61*leanForward-14*clearance+K(0,4,109,3,127,-5,136,13,145,3,163,5,178,9,203,6,220,11,224,-1,242,10,263,14,290,17,315,12,323,19,331,8,341,13,353,0,380,9,408,6,435,5,453,6,465,2,472,-6,485,-4,492,8,503,0)
    const neckTurn=K(0,-7,40,-9,55,-24,75,-9,90,21,109,-6,127,4,142,23,167,11,181,22,211,15,230,12,259,23,293,-2,313,-8,340,1,359,-18,380,-21,391,-12,406,16,422,33,462,32,471,26,488,24,501,-11)
    const tilt=-roll*.4+K(0,0,126,-7,154,0,172,0,179,-9,191,-7,201,10,213,7,225,0,271,-5,300,4,333,-3,349,0,377,-12,399,1,422,-4,468,8,499,0)
    pivot.quaternion.copy(rot(nod,neckTurn,tilt))
    const jitter=look==='panic'?.061*Math.sin(f*3):0
    face.pose({face:look,lookX:gazex+jitter,lookY:gazey,blink:blink(f,10,38,81,116,147,167,194,217,241,267,314,332,347,396,435,453,483),
      pupil:look==='curious'?.98:look==='steady'?.9:look==='panic'?.32:undefined},[wing(f,0),wing(f,1)],Infinity,f>=178&&f<240)
    const collar=E(247,254)*(1-E(338,345))
    cabin(collar,E(253,269)*(1-E(328,338)))
    root.updateMatrixWorld(true)
    // Transport in trunk space. The left wrist cancels bank and acceleration to keep the palm level.
    const L=path(f,[0,6.4,4.1,5.65],[54,6.4,4.2,5.74],[73,6,4.6,5.53],[102,6.4,3.7,5.89],
      [116,6.7,3.86,5.92],[127,7.54,5.85,5.45],[139,6.98,2.4,6.35],[147,7.08,3.8,5.96],
      [157,7.65,4.41,5.69],[179,7.41,4.34,5.99],[203,7.1,4.78,6.21],[217,7.47,3.96,5.94],
      [224,7.75,5.1,5.91],[232,7.35,4.3,6.03],[245,7.47,3.79,5.95],[262,6.27,.42,5.76],
      [275,4.47,-.77,5.48],[292,4.22,-1.07,5.24],[305,6.95,-1.51,4.52],[332,7.19,-3.39,2.55],
      [357,7.53,-3.24,1.36],[383,7.11,-1.68,4.99],[403,6.88,-.3,5.85],[423,4.24,1.4,6.41])
    L.y+=.114*Math.sin(.22*f)+slide*(.136*Math.cos(.34*f)-lean*.79-step*push*.35)
    L.x+=.39*slide*Math.sin(cycle-.65)*push
    const lq=body.t.quaternion.clone().invert().multiply(rot(0,-23,0)).multiply(upPalm())
      .slerp(rot(-18,-8,6),E(290,331)).slerp(upPalm(),E(362,404))
    // Move the grip around the shoulder using one continuous path. No switching between geometry copies.
    const home=restHandle.toArray()
    const gT=path(f,[0,...home],[389,...home],[395,-6.68,3.53,-8.55],[401,-10.33,4.21,-6.07],[407,-12.2,3.84,-.89],
      [413,-9.31,2.88,3.69],[420,-5.86,2.3,5.08],[429,-3.62,2.41,4.7],[442,-3.51,2.65,4.77],
      [451,-3.73,1.79,4.33],[460,-3.48,2.96,4.81],[464,-3.55,2.91,4.81],[468,-4.38,2.51,4.02],[475,-3.98,2.19,4.68],[488,-3.46,1.34,4.51],[500,-3.47,2.23,4.96],[510,-3.51,2.06,4.91])
    gT.z+=.83*E(412,427)+.39*shock+1.02*E(409,420)+.32*P(412,424,433)+.08*P(461,467,471)
    gT.x-=.38*E(417,430)+.35*E(410,420)+.45*P(414,424,432)
    gT.y-=2.21*E(413,428)
    const gunY=K(389,-8.88,400,48,406,79,414,101,422,121,431,133,450,132,462,133,477,133,501,131)
    const gunZ=K(389,-43.26,400,-73,406,-106,414,-143,422,-195,433,-181,450,-173,463,-181,468,-193,477,-188,488,-169,501,-174)
    const turn=path(f,[389,0,59,-10],[400,-11,75,1],[407,-59,51,-35],[414,-129,10,-41],[421,-174,-23,-16],[430,-180,-29,-9])
    const rollGun=turn.x
    const gunRot=homeQ.clone().slerp(rot(0,gunY,gunZ),E(389,399)).multiply(rot(rollGun))
    gun.position.copy(gT).sub(handle.clone().applyQuaternion(gunRot));gun.quaternion.copy(gunRot)
    const gather=E(400,421)
    left.shoulder.position.set(5.162-1.12*gather,2.673,1.96*gather)
    right.shoulder.position.z=-1.53*E(362,379)*(1-E(397,407))-.49*E(409,421)
    lq.premultiply(rot(0,-38*E(398,426),0))
    const support=V(-.68,-.31,0).add(pack.shoe.position).multiply(gun.scale).applyQuaternion(gunRot).add(gun.position)
    support.sub(V(-1.02,-1.47,0).applyQuaternion(lq))
    L.lerp(support,E(412,429))
    // Allow the clavicle to follow a reach before the elbow hits its straight-arm limit.
    const extend=(a,wrist)=>{
      const v=wrist.clone().sub(a.shoulder.position)
      const d=v.length()-6.39
      const shift=d<=0?0:d>.96?d-.48:d*d/1.92
      a.shoulder.position.addScaledVector(v.normalize(),shift)
    }
    extend(left,L)
    const reachL=arm(left,L,lq,V(1,-1,-.84))
    const R=path(f,[0,-8.2,-3,2.65],[151,-8.31,-3.04,2.42],[179,-7.9,-3.42,1.97],[205,-8.45,-3.23,2.72],
      [218,-8.48,-3.41,2.07],[226,-9.31,-.84,4.09],[240,-7.54,-2.76,3.64],[267,-7.14,-3.38,3.31],[291,-7.28,-2.56,3.84],
      [302,-6.47,.22,5.63],[312,-5.18,.46,4.4],[319,-3.66,.14,3.55],[323,-3.82,.03,3.62],[334,-7.53,-.98,4.63],[348,-7.94,-3.22,2.45],
      [357,-8.41,-2.93,.31],[366,-10.88,.93,-1.51],[374,-8.55,2.37,-5.24],[384,-4.6,2.83,-7.22])
    const grabQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0)))
    const twist=turn.y
    const gp=gunRot.clone().multiply(grip.quaternion).multiply(rot(0,twist,0)).multiply(grabQ)
      .multiply(rot(turn.z))
    const handOffset=V(1.27,-1.08,.27).applyQuaternion(gp)
    const wristAt=gT.clone().sub(handOffset)
    R.lerp(wristAt,E(374,384))
    const bump=E(292,313)*(1-E(323,344))
    const rq=rot(-18,12,-5).slerp(rot(0,-31,90).multiply(rot(0,65,0)),bump).slerp(gp,E(359,382))
    const rp=V(-1,-.51,-1.41).lerp(V(-1,-.25,.77),E(348,362)).lerp(V(-1,.48,.55),E(368,379))
      .lerp(V(.16,1,.15),E(386,400)).lerp(V(.21,.04,-1),E(393,412)).lerp(V(-.52,-1,-.61),E(404,421))
    extend(right,R)
    const reachR=arm(right,R,rq,rp)
    // Retract the pauldron on its slide as the butt settles against the shoulder.
    right.cap.position.z=-.27*P(412,424,435)-.14*P(464,468,475)
    // Bound only swing, keeping the twist needed to oppose the thumb.
    const soften=(a,weight)=>{
      const forward=V(0,-1,0), q=a.wrist.quaternion
      const dir=forward.clone().applyQuaternion(q)
      const unbend=new T.Quaternion().setFromUnitVectors(dir,forward)
      q.premultiply(new T.Quaternion().slerp(unbend,weight))
    }
    soften(right,.78*(1-bump)*(1-E(363,383)))
    soften(left,.71*E(288,323)*(1-E(363,406)))
    // The unloaded arm swings opposite the leading skate. Elbow and wrist trail the shoulder.
    const free=1-E(138,157)
    if(free>0){
      const wave=(lag)=>push*Math.sin(cycle-lag*TAU/30)
      const bank=P(39,66,85)+P(81,104,118)
      const sweep=K(0,45,43,52,66,37,83,34,105,48,115,55,121,39,129,3,138,-19,146,8,156,4)
      const abduction=K(0,-23,47,-22,68,-28,81,-16,109,-28,120,-37,129,-76,138,-42,147,-19,157,-23)
      const elbow=K(0,-33,46,-31,66,-18,90,-35,113,-25,126,-12,135,-31,142,-44,154,-23)
      const recover=push*(.5-.5*Math.sin(cycle+.16))**2
      const sweepOut=(push+.38*P(40,53,65))*(.39+.61*Math.cos(cycle-.34)**2)
      const q=rot(sweep+30*wave(.5)-21*recover,-3+6*wave(0)+21*recover-34*P(116,130,148),
        abduction-20*bank+4*wave(1.4)-15*recover-30*sweepOut)
      right.upper.quaternion.slerp(q,free)
      right.elbow.quaternion.slerp(rot(elbow+19*wave(2.1)-42*recover,5*wave(2.1),-6+7*wave(3)-7*recover-11*sweepOut),free)
      right.wrist.quaternion.slerp(rot(9*wave(4)+envelope(f,125,13,.37),-10+17*bank+8*wave(2)-76*P(115,130,153),-6+6*wave(4)),free)
      right.cap.rotation.z=mix(right.cap.rotation.z,-.48-.68*bank-.72*brake-.08*wave(.4),free)
      right.shoulder.position.z+=free*(-.43*wave(0)+.45*brake)
    }
    // Continuous joint drives: little finger initiates a close, fingertips follow the base.
    const digits=(a,curve,spread)=>{
      const read=(delay)=>[0,1,2,3].map(i=>curve(f-delay-[1.4,.7,0,2][i],i))
      a.hand.pose(read(0),spread,read(1.3))
    }
    digits(left,(t,i)=>key(t,0,[.14,.21,.24,.32][i],117,[.14,.21,.24,.32][i],
      126,.04,138,.08,144,.31,155,.19,217,.21,224,.045,230,.075,235,.29,244,.19,
      272,.19,282,.04,296,.075,321,[.31,.4,.49,.48][i],354,[.31,.4,.49,.48][i],
      383,.065,414,.055,430,[.26,.38,.49,.45][i],463,.44,469,.65,488,.44),.92)
    const rightDigits=()=>digits(right,(t,i)=>{
      const rest=[.28,.39,.52,.44][i]
      const close=[.12,.18,.25,.16][i]*Math.max(0,-Math.sin((t-4)*TAU/30))**2*(1-ease(38,60,t))
      return close+key(t,0,.17,43,.19,65,.06,80,.2,105,.08,114,.18,126,.01,137,.085,148,rest,217,rest,227,.05,244,rest,
        291,rest,297,.14,310,i===3?.88:.97,326,i===3?.88:.97,342,rest,
        352,rest,368,.045,378,.035,387,[.62,.76,.78,.71][i])
    },1.05)
    rightDigits()
    root.updateMatrixWorld(true)
    // At the chest, hop from the palm to the lowered ramp, present one paw and fold both ears.
    const perch=world(left.hand.socket);perch.y-=.198
    const inSeat=inFrame(body.t,perch)
    const aboard=E(276,291),fold=E(274,290), inside=E(321,328)
    const p=path(f,[270,5.24,.18,7.64],[291,.14,.37,4.83],[300,.06,.38,3.67],[311,0,.33,3.14],[320,0,.33,3.08],[328,0,.31,1.17])
    inSeat.lerp(p,aboard)
    const hop=4*clamp((f-276)/15)*(1-clamp((f-276)/15))
    const landing=P(135,139,145)+P(229,232,238)+P(289,292,297)
    const boing=(a,b,h)=>{const q=clamp((f-a)/(b-a));return 4*h*q*(1-q)}
    inSeat.y+=1.48*hop+boing(125,139,2.97)+boing(220,232,1.93)
    spirit.root.visible=f<339
    spirit.root.position.copy(body.t.localToWorld(inSeat))
    spirit.root.quaternion.copy(root.quaternion).multiply(rot(0,-47+lean*26,0)).slerp(
      body.t.getWorldQuaternion(new T.Quaternion()).multiply(rot(0,-17*P(297,314,326),0)),E(269,296))
    const scale=1-.145*fold-.075*inside
    spirit.root.scale.setScalar(scale)
    const ear=(s)=>key(f-s,0,34,64,55,102,25,127,72,138,23,147,52,159,34,181,32,187,s<0?11:73,
      197,s<0?14:67,205,s<0?71:8,217,s<0?65:12,224,14,237,43,260,38,276,64,282,16,291,51,301,12)+4*Math.cos(f*.48+s)
    const b=blink(f,23,52,94,135,165,183,204,229,261,289,319)
    spirit.pose({tilt:K(0,5,123,0,133,-14,143,10,167,4,181,1,187,-18,198,-16,206,19,218,17,226,-6,249,8,287,0,309,8,328,0)+lean*15,
      left:ear(-1),right:ear(1),blink:b,wave:15+21*Math.sin(.33*f)+P(222,227,236)*23,
      kick:[P(202,207,212)+P(295,298,301),P(186,190,194)+P(300,303,306)],squish:.138*landing-.041*hop+.033*Math.cos(f*.49)+.068*fold})
    spirit.ears.forEach((o,i)=>{o.rotation.x=-fold*1.61;o.rotation.y=(i?1:-1)*fold*.27})
    spirit.paws[0].rotation.z=mix(spirit.paws[0].rotation.z,-1.56,E(304,310)*(1-E(321,326)))
    spirit.paws.forEach((o,i)=>o.rotation.z=mix(o.rotation.z,0,(i?fold:inside)))
    spirit.root.updateMatrixWorld(true)
    const paw=world(spirit.paws[0].children[1])
    const knuckle=right.hand.palm.getObjectByName('finger 1').localToWorld(V(.12,-.62,0))
    const meet=E(311,319)*(1-E(320,328))
    if(meet>0){
      const touch=inFrame(body.t,paw).sub(inFrame(body.t,knuckle))
      touch.x-=.73
      R.addScaledVector(touch,meet)
      arm(right,R,rq,rp)
      rightDigits()
      root.updateMatrixWorld(true)
    }
    return {cabin,prop,reachR,reachL,gunPos:world(grip),bore:world(gun),muzzle:world(muzzle),palm:perch,focus:world(spirit.body),
      contact:world(spirit.paws[0].children[1]),knuckle:world(right.hand.socket),wheels:lower.map(l=>l.rollers.map(a=>world(a))),look}
  }
}
