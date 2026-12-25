import {V,world,rot,ease,peak,glide,clamp,arm,solve} from './drives.js'

export const tap=1435
const button=V(.98,12.04,.05)

// The outer viewer watches the phone, delights in the wreck and wants an encore.
// Only the inner performance winds backwards. The workshop has its own clock.
export function viewer(f,S,rig,spirit,base){
  const {root,body,pivot,lower,upper:[R,L],face,waist}=rig
  const K=(...v)=>glide(f,...v),E=(a,b)=>ease(a,b,f),P=(a,b,c)=>peak(a,b,c,f)
  const cx=K(1230,34,1284,29,1320,20,1354,16,1384,15,1410,12.7,1434,11.96,1443,12.05,1470,18,1499,38)
  const depth=K(1230,30,1310,27,1357,22,1384,21,1410,12,1435,8.27,1444,8.71,1469,21,1499,30)
  const yaw=K(1230,-147,1300,-149,1330,-128,1354,-78,1376,-69,1390,-88,1411,-146,1433,-168,1445,-162,1475,-132)
  const pulse=P(1357,1364,1370)+.63*P(1367,1373,1381),push=P(1388,1396,1403),hit=P(1423,1435,1449)
  const heart=P(1374,1381,1393)
  const glideLeg=E(1285,1304)*(1-E(1344,1359))+E(1385,1399)*(1-E(1414,1430))+E(1444,1457)
  const step=glideLeg*Math.sin((f-1288)*.16)
  root.position.set(cx,0,depth);root.quaternion.copy(rot(0,yaw,0))
  spirit.root.visible=false
  waist.p.position.set(.6*step,9.97-.49*step**2-.35*hit-.94*push+.56*pulse,0)
  waist.skirt.rotation.x=-.14-.1*push
  body.t.quaternion.copy(rot(K(1230,8,1331,12,1357,3,1374,-6,1393,11,1410,6,1421,1,1435,5,1445,-4,1461,-10)+4*pulse,5*step,4*step+4*heart))
  lower.forEach(({s,hip,knee,ankle,rollers,vents})=>{
    const lift=Math.max(0,s*step),stride=.32-3.6*step*s-1.76*s*hit
    solve(hip,knee,ankle,V(3.92*s+.48*s*lift,4.519+1.57*lift,stride).sub(waist.p.position),V(s*.22,0,1),rot(16*lift,7*s,0))
    rollers.forEach(w=>w.rotation.x=(34-cx+30-depth+stride)*.989)
    vents.forEach(v=>v.visible=false)
  })
  pivot.quaternion.copy(rot(K(1230,4,1326,8,1344,1,1354,11,1375,-8,1392,6,1416,14,1445,11,1469,-2)-8*pulse,
    K(1230,6,1331,5,1355,34,1372,38,1386,27,1407,4,1426,5,1466,8),4*Math.sin(f*.08)-9*heart))
  root.updateMatrixWorld(true)
  root.position.y+=1.012-Math.min(...lower.flatMap(l=>l.rollers.map(o=>world(o).y)))
  root.updateMatrixWorld(true)
  const gaze=P(1293,1321,1350)
  const swing=V(-7.45,-2.13+.46*step,1.88-3.5*step).lerp(V(-5.7,3.36,6.76),gaze)
  arm(R,swing,rot(-9-18*gaze,7,-13),V(-1,-1,-.7),'relax')
  const desire=P(1353,1365,1392)
  const rest=V(7.47,-2.22+.55*step,2.45+2*step).lerp(V(6.07,5.1,6.97),gaze)
    .lerp(V(6.93,5.68+1.07*pulse,5.27),desire)
  const reaching=E(1393,1425)*(1-E(1442,1460))
  const q=rot(-11-32*desire-48*gaze,-10,14-37*desire)
  const orient=rot(83,46,2).multiply(rot(0,171,0)),toBody=body.t.getWorldQuaternion(rot()).invert()
  const point=L.hand.palm.getObjectByName('finger 0').getObjectByName('tip')
  const offset=V(0,-.694,0)
  L.hand.set('point')
  const loc=L.wrist.worldToLocal(point.localToWorld(offset.clone())).applyQuaternion(orient)
  const aim=button.clone().add(V(K(1393,9,1416,.68,1425,-.86,1435,0,1439,0,1449,1.2,1460,7),
    K(1393,0,1418,3.21,1424,2.9,1435,0,1439,0,1449,1.7),
    K(1393,16,1417,5.4,1424,5.9,1435,0,1439,0,1447,6,1460,10)))
  const goal=rest.lerp(body.t.worldToLocal(aim.sub(loc)),reaching)
  const delta=goal.clone().sub(L.shoulder.position)
  const slide=Math.max(0,delta.length()-6.4)
  L.shoulder.position.addScaledVector(delta.normalize(),slide)
  arm(L,goal,q.slerp(toBody.multiply(orient),reaching),V(1,-1,-.51),reaching>.5?'point':'relax')
  const curl=E(1393,1412)*(1-E(1449,1462))
  L.hand.pose([.35*(1-curl)+.47*desire,.47+.53*curl+.37*desire,.52+.48*curl+.38*desire,.31+.39*curl+.25*desire])
  const wings=[0,1].map(i=>glide(f-i*1.6,1280,31,1324,38,1347,-12,1355,-15,1363,64,1371,34,1380,56,1397,19,1417,45,1436,7,1444,58,1469,21)+Math.sin(f*.34-i)*3)
  const mood=f<1346?'curious':f<1359?'flat':f<1374?'joy':f<1389?'excited':'curious'
  face.pose({face:mood,lookX:-.93,lookY:-.18,blink:P(1351,1354,1357)+P(1390,1392,1394)},wings,Infinity,false)
  root.updateMatrixWorld(true)
  const head=face.head
  return {f,t:f,S,rig,spirit,base,cx,depth,head,eyes:head.localToWorld(V(0,0,4.82)),feet:lower.map(l=>l.rollers.map(world)),pet:world(spirit.body),glitch:0,
    outer:true,left:world(L.hand.socket),right:world(R.hand.socket),muzzle:world(rig.backpack.muzzle),
    hit:0,hold:false,wings,mood,touch:point.localToWorld(offset),goal:button,slide}
}

