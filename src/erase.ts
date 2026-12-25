import {T,box,group,rod,ring,oval,cord,mat,sheet} from './layer.js'
import {ease,glide,peak,clamp,V,rot} from './drives.js'
import {rng} from './kit.js'

// S07 is drawn on a sheet. The real eraser moves on its front surface.
// Positions in the exposure sheet are in 960x540 design pixels, top left origin.
// Only the part of each stroke already traversed may lose graphite.
const path=[[369,1093,28],[376,611,91],[381,906,192],[386,613,294],[389,893,376],[394,599,458]]
const end=[402,1180,452]
const stroke=(f,a,b)=>{
  const t=ease(a[0],b[0],f)
  return new T.Vector2(a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)
}
function tip(f){
  const i=path.findIndex(k=>k[0]>=f)
  if(i===0)return new T.Vector2(path[0][1],path[0][2])
  if(i<0)return stroke(f,path.at(-1),end)
  return stroke(f,path[i-1],path[i])
}
export function sweep(f){
  const pts=[tip(path[0][0])]
  for(let i=1;i<path.length;i++){
    const next=stroke(f,path[i-1],path[i])
    pts.push(f>=path[i-1][0]?next:pts[i-1].clone())
  }
  // The last pass takes the chalk stripes below the contact patch. The
  // sheet moves back with the camera as the next world starts regenerating.
  pts.push(f>=394?tip(f):pts.at(-1).clone())
  const pan=128*ease(412,422,f)
  for(const pt of pts)pt.x+=pan
  return pts
}

// A strong contour, a clock dial, stripes and a picket rail give recognisable
// objects to remove in order, top to bottom.
export function station(w){
  const A=w.middle,M=w.action
  const ink='2b2830',lead='514d55',light='f3e9d9',mid='938979'
  const tower=group(A,'clock kiosk',25,0,-16)
  tower.rotation.y=-.18
  box(tower,'d8cfc1',0,12.3,0,11.4,24.6,7.4)
  for(let x of [-5.5,5.5]){
    box(tower,ink,x,12,3.78,.28,24.4,.25)
    box(tower,light,x*.91,11,3.82,.53,21.5,.34)
  }
  sheet(tower,lead,[[-6.41,24],[0,31.42],[6.41,24]],8.21,0,.12)
  for(let i=0;i<7;i++){
    const y=24.51+i*.93
    box(tower,ink,0,y,4.21,11.75-i*1.54,.14,.06)
  }
  rod(tower,ink,[0,30,0],[0,33.32,0],.147,.091)
  oval(tower,ink,0,32.4,0,.34)
  for(let y of [10,11,14.36,23.9,24.66])box(tower,ink,0,y,0,12.53,.39,8.45)
  rod(tower,light,[0,19.2,3.8],[0,19.2,4.28],4.01,4.01,52)
  for(let d of [3.77,4.14])ring(tower,ink,0,19.2,4.29,d,d>4?.26:.074,52)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(tower,ink,3.15*Math.sin(a),19.2+3.15*Math.cos(a),4.34,.18,.76,.12).rotation.z=-a
  }
  for(const [x,y] of [[-1.91,1.11],[1.93,2.07]])rod(tower,ink,[0,19.2,4.4],[x,19.2+y,4.4],.24,.15)
  oval(tower,ink,0,19.2,4.44,.42,.42,.134)
  for(let j=-2;j<=2;j++)box(tower,lead,j*2,12.72,3.81,1.21,2.4,.3)
  for(let j=-1;j<=1;j++){
    box(tower,lead,j*3.5,4,3.8,2.83,8,.26)
    box(tower,light,j*3.5,4,4,.19,8,.15)
  }
  for(let j=-5;j<=5;j++){
    const c=j%2?ink:light
    box(tower,c,j*1.16,8.95,5.66,1.16,.38,4.34).rotation.x=.46
    oval(tower,c,j*1.16,7.99,7.57,.578,.66,.19)
  }
  for(let j=0;j<11;j++){
    const x=10+j*3.31
    rod(A,lead,[x,0,-9],[x,5.48,-9],.14,.16)
    oval(A,ink,x,5.22,-9,.287)
    box(A,mid,x,.41,-9,3.29,.85,2)
  }
  for(let y of [1.58,4.88])box(A,ink,26,y,-9,35,.17,.26)
  for(const x of [14.42,35.16]){
    rod(A,ink,[x,0,-8],[x,14.06,-8],.31,.12)
    rod(A,ink,[x,0,-8],[x,2.11,-8],.65,.52)
    box(A,light,x,15.39,-8,2.61,3.26,2.6,.22)
    for(let k of [-1,0,1])box(A,lead,x+1.19*k,15.39,-6.65,.13,3.55,.14)
    box(A,ink,x,13.68,-8,3.07,.39,3.16)
    rod(A,ink,[x,17,-8],[x,18.72,-8],2.41,.16,4).rotation.y=Math.PI/4
    oval(A,ink,x,18.76,-8,.31)
  }
  for(let i=0;i<3;i++)cord(A,ink,[[6,33+i,-13],[15,27+i,-12],[25,29+i,-10],[35,23+i,-11],[51,30+i,-12]],.063)
  for(let j=0;j<17;j++){
    const x=6+j*2.26
    box(M,lead,x,.036,6,.075,.05,26).rotation.y=.21
    box(M,lead,x,.061,6.21,1.34,.063,7.87).rotation.y=.21
  }
  for(let z of [-7,-1,11,12,17])box(M,ink,23,.054,z,44,.053,.145)
}

// A single model in front of the page, with a white sleeve that catches
// the key light and a scuffed, graphite-darkened lower edge.
export function rubber(w,f,cam){
  if(f<369||f>414)return
  const r=rng(17341)
  const axis=new T.PerspectiveCamera()
  axis.position.set(...cam.cam);axis.lookAt(V(...cam.at));axis.rotateZ(cam.roll)
  const plane=group(w.near,'on the sheet')
  plane.quaternion.copy(axis.quaternion)
  const dist=cam.lens-17
  plane.position.copy(axis.position).add(V(0,0,-dist).applyQuaternion(axis.quaternion))
  plane.scale.setScalar(cam.span/540*dist/cam.lens)
  const {x,y}=tip(f),K=(...p)=>glide(f,...p)
  const swing=K(369,-.32,375,-.57,379,-.19,385,-.49,389,-.23,393,-.48,400,-.75)
  if(f<402){
    const g=group(plane,'eraser',x-480,270-y-49+22*ease(388,394,f),0)
    g.rotation.set(.18,-.35,swing,'ZXY')
    const red='fb6658',sleeve='fff8e6',band='992933',lead='423439'
    box(g,red,0,149,0,178,298,89,16)
    box(g,sleeve,0,202,0,184,135,97,7)
    for(const k of [-1,1]){
      box(g,band,0,202+k*47,0,186,6,99,2)
      box(g,band,0,202+k*54,0,186,2,99,.4)
    }
    // Graphic of a pencil and the disappearing line, without lettering.
    box(g,lead,0,206,49,52,14,2,1).rotation.z=.42
    sheet(g,lead,[[-24,204],[-36,191],[-18,192]],2,49,.5)
    for(let i=0;i<3;i++)box(g,lead,-35+i*16,185,49.36,12,2.5,2)
    for(let j=0;j<17;j++)
      box(g,j%4?'734343':'f9b896',r()*144-72,10+r()**2*44,44.45,r()*21+1.6,1+r()*3,.97,.38).rotation.z=.13+r()*.28
  }
  for(let i=0;i<260;i++){
    const born=370+r()*30,life=6+r()*12,t=(f-born)/life,s=tip(born)
    const side=tip(born-.13).x<s.x?1:-1,angle=r()*6.28
    const dx=side*(r()*146-75),dy=144*r()+26,d=1.45+r()*4.25
    if(t<0||t>=1)continue
    const x=s.x-480+dx*(.56+1.25*t)+26*Math.sin(angle)
    const y=270-s.y-31+dy*t-291*t*t+36*Math.cos(angle)
    const o=box(plane,i%5===0?'f48575':i%3?'52494a':'a69382',x,y,81,d*2.33,d,d*.78,d*.28)
    o.rotation.set(t*7,angle+5*t,t*13+angle);o.scale.setScalar(1-t*t)
  }
}
