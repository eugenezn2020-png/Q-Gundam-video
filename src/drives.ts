// Kinematic controls shared by the test clips. Units: cm, degrees, frames at 30 Hz.
import * as T from 'three'
import {rad,group,block,c,paint,disc} from './kit.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(rad*x,rad*y,rad*z,'YXZ'))
export const world=o=>o.getWorldPosition(V())
export const inFrame=(node,point)=>node.worldToLocal(point.clone())
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b))
export const mix=(a,b,q)=>a+(b-a)*q
export function ease(a,b,t) {const q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
export const peak=(a,b,d,t)=>ease(a,b,t)*(1-ease(b,d,t))
export function key(t,...ps:number[]) {
  for(let i=2;i<ps.length;i+=2)if(t<=ps[i])return mix(ps[i-1],ps[i+1],ease(ps[i-2],ps[i],t))
  return ps.at(-1)
}
// Shape-preserving cubic tracks. Carry velocity through an intermediate key
// when slopes agree, brake at reversals and hold the endpoints exactly.
export function glide(t,...p:number[]){
  const d=i=>(p[i+3]-p[i+1])/(p[i+2]-p[i])
  const tangent=i=>{
    if(i<=0||i+2>=p.length)return 0
    const u=d(i-2),v=d(i)
    return u*v>0?2*u*v/(u+v):0
  }
  for(let i=0;i+2<p.length;i+=2)if(t<=p[i+2]){
    const h=p[i+2]-p[i],x=clamp((t-p[i])/h),y=1-x
    return mix(p[i+1],p[i+3],x*x*(3-2*x))+h*x*y*(tangent(i)*y-tangent(i+2)*x)
  }
  return p.at(-1)
}
export function path(t,...ps:number[][]) {
  const xyz=ps.map(([_,x,y,z])=>V(x,y,z))
  for(let i=1;i<ps.length;i++)if(t<=ps[i][0]) {
    const h=ps[i][0]-ps[i-1][0],u=clamp((t-ps[i-1][0])/h)
    const tangent=(j)=>{
      if(j<=0||j>=ps.length-1)return V()
      return xyz[j+1].clone().sub(xyz[j-1]).multiplyScalar(h*1.18/(ps[j+1][0]-ps[j-1][0]))
    }
    return xyz[i-1].clone().lerp(xyz[i],u*u*(3-2*u)).addScaledVector(tangent(i-1),u*(1-u)*(1-u)).addScaledVector(tangent(i),-u*u*(1-u))
  }
  return xyz.at(-1)
}
export const upPalm=(s=1)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  V(0,-s,0),V(0,0,-1),V(s,0,0)))
// Solve two fixed links from the shoulder or pelvis in its parent's space.
// Pole chooses the elbow/knee side of the circle. The last joint cancels both rotations.
export function solve(a,b,end,target,pole,orientation,outer=false) {
  const l1=b.position.length(), l2=end.position.length(), dir=target.clone().sub(a.position)
  const length=clamp(dir.length(),Math.abs(l1-l2)+.001,l1+l2-.005)
  dir.normalize()
  const u=(length*length+l1*l1-l2*l2)/(2*length)
  const perp=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize()
  const mid=dir.clone().multiplyScalar(u).addScaledVector(perp,Math.sqrt(Math.max(0,l1*l1-u*u)))
  const down=V(0,-1,0)
  const fromDown=(v)=>new T.Quaternion().setFromUnitVectors(down,v.clone().normalize())
  const fore=fromDown(dir.multiplyScalar(length).sub(mid))
  // On the rearward reach the humerus passes above the shoulder. Keep its
  // reference vector outside the sweep to avoid a 180-degree shortest-arc flip.
  if(outer){
    const axis=V(-1,-.45,0).normalize()
    a.quaternion.setFromUnitVectors(axis,mid.clone().normalize()).multiply(fromDown(axis))
  }else a.quaternion.copy(fromDown(mid))
  b.quaternion.copy(a.quaternion).invert().multiply(fore)
  end.quaternion.copy(fore).invert().multiply(orientation)
  return Math.max(0,a.position.distanceTo(target)-length)
}
export function arm(a,pos,rotation,pole,shape='relax',curl=1){
  const miss=solve(a.upper,a.elbow,a.wrist,pos.clone().sub(a.shoulder.position),pole,rotation,a.s<0)
  a.cap.rotation.z=a.s*clamp(.43+(.16*(pos.y+2))+.052*(a.s*pos.x-7),.34,1.29)
  a.hand.set(shape,curl)
  return miss
}
// The extending collar opens a real recess in the front shells. The seated sprite remains in the rig.
export function hatch(rig){
  const {t,door,shutters}=rig.body
  const old=t.children.filter(o=>o.isMesh && o.position.x===0 && o.position.z>2.6)
  const blockers=t.children.filter(o=>o.isMesh&&o.position.length()===0)
  const vents=t.children.filter(o=>o.name==='radiator')
  const slider=t.children.filter(o=>Math.abs(o.position.x)===2.74)
  const well=group(t,'berth')
  const glow=paint('#76fcff',.38,.26,0,1.24)
  block(well,c.coal,3.56,3.09,.14,0,1.58,-.584,.06)
  block(well,c.navy,3.1,2.68,.25,0,1.58,-.438,.1)
  for(const s of [-1,1]){
    block(well,c.iron,.19,3.06,3.21,s*1.763,1.62,1.1,.07)
    block(well,glow,.085,2.66,.127,s*1.636,1.596,2.714,.038)
    for(let j=0;j<3;j++)block(well,c.rim,.35,.26,.49,s*1.73,.69+j*.87,2.87,.076)
  }
  for(const h of [.124,3.1])block(well,c.coal,3.74,.193,3.22,0,h,1.082,.08)
  block(well,glow,2.93,.095,.137,0,3.01,2.708,.029)
  const inner=group(door,'ramp')
  block(inner,c.iron,2.08,2.464,.123,0,1.255,-.283,.055)
  for(let j=0;j<5;j++)block(inner,c.steel,1.636,.107,.073,0,.46+j*.393,-.354,.028)
  return (q,open)=>{
    well.visible=inner.visible=q>.001
    old.forEach(o=>o.visible=q<=.001)
    blockers.forEach(o=>o.userData.hatch=q>.001)
    door.scale.set(1+.704*q,1+.27*q,1)
    door.position.z=2.87+.19*q
    door.rotation.x=1.57*open
    shutters.forEach((o,i)=>o.position.x=(i*2-1)*(1.29+.69*q))
    vents.forEach((o,i)=>o.position.x=(i*2-1)*(2.34+.77*q))
    slider.forEach(o=>o.position.x=Math.sign(o.position.x)*(2.74+.42*q))
  }
}
