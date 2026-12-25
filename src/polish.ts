// Stage 6 additive performance tracks. Every evaluation starts on the underlying rig.
// A pulse is [channel, amplitude, anticipation, apex, settle]. Frames are absolute.
import {V,world,rot,peak,clamp,ease} from './drives.js'
import {rad,rng} from './kit.js'
import {rod,lit,oval,cord} from './layer.js'

export function play(a,opts){
  if(!opts.take)return null
  const {rig:r,spirit:s}=a,{face,pivot,upper:[R,L]}=r
  const {tracks,start,end,pass}=opts.take
  const f=a.hold?632:a.t
  const q:any={f,pass}
  for(const [name,value,b,t,d] of tracks){
    const w=b===undefined?ease(start-1,start+5,f)*(1-ease(end-6,end,f)):peak(b,t,d,f)
    q[name]=(q[name]||0)+value*w
  }
  const v=k=>q[k]||0
  // Decoupled gaze, neck, wing hinges, and fingertip follow-through.
  const home=world(L.hand.socket)
  pivot.quaternion.multiply(rot(v('nod'),v('turn'),v('tilt')))
  for(const [arm,side] of [[R,'r'],[L,'l']]){
    arm.upper.quaternion.multiply(rot(v(side+'arm'),0,v(side+'swing')))
    arm.elbow.quaternion.multiply(rot(v(side+'elbow'),0,0))
    arm.wrist.quaternion.multiply(rot(v(side+'wrist'),0,v(side+'roll')))
    arm.cap.rotation.z+=rad*v(side+'cap')
  }
  const expression=face.last()
  const eyes={...expression.eyes}
  if(q.gx)eyes.lookX=clamp((eyes.lookX||0)+q.gx,-1,1)
  if(q.gy)eyes.lookY=clamp((eyes.lookY||0)+q.gy,-1,1)
  if(q.pupil)eyes.pupil=clamp((eyes.pupil??1)+q.pupil,.18,1.38)
  if(q.blink)eyes.blink=clamp((eyes.blink||0)+q.blink,0,.97)
  const angles=expression.angles.map((x,i)=>x+v(i?'B':'A')+v('w')+v('flutter')*Math.sin(f*.94-1.55*i))
  face.pose(eyes,angles,expression.elapsed,expression.show)
  r.root.updateMatrixWorld(true)
  if(s.root.visible){
    if(f<360||f<930&&f>420&&f<820)s.root.position.add(world(L.hand.socket).sub(home))
    s.body.rotation.z+=v('earTilt')*rad
    s.ears[0].rotation.z+=v('earA')*rad
    s.ears[1].rotation.z-=v('earB')*rad
    s.root.position.y+=v('hop')
    s.root.position.x+=v('petX')
    s.body.scale.y*=1-v('squash')
    s.body.position.y-=v('squash')
    s.body.scale.x*=1+.4*v('squash')
    s.paws[0].rotation.z-=v('wave')*rad
    s.root.updateMatrixWorld(true)
    a.pet.copy(world(s.body))
  }
  a.eyes.copy(face.head.localToWorld(V(0,0,4.82)))
  if(a.leftEye)a.leftEye.copy(face.head.localToWorld(V(2.16,0,4.87)))
  if(a.left){a.left.copy(world(L.hand.socket));a.right.copy(world(R.hand.socket))}
  if(a.hand)a.hand.copy(world(L.hand.socket)).add(V(0,-.184,0))
  q.eyes=a.eyes.toArray()
  return q
}
export function frame(c,q){
  if(!q)return
  const dx=q.x||0,dy=q.y||0
  c.at[0]+=dx;c.cam[0]+=dx+(q.orbit||0)
  c.at[1]+=dy;c.cam[1]+=dy+(q.high||0)
  c.span+=q.span||0;c.roll+=(q.roll||0)*rad
}
export function finish(w,q){
  if(!q)return
  const k=q.pass>=2?1:.35
  const rim=1+k*.15+(q.rim||0),fill=1+(q.fill||0),sun=1+(q.key||0)
  w.keyTint=w.keyTint.map(x=>x*sun)
  w.edgeTint=w.edgeTint.map(x=>x*rim)
  w.skyFill=w.skyFill.map(x=>x*fill)
  w.blur*=1+(q.dof||0)
  w.finish=[k,q.grain||0,q.bloom||0,q.warm||0]
  w.visor=q.eyes
}
export function debris(w,a,q){
  if(!q)return
  const f=q.f,r=rng(4183)
  if(q.kick>0){
    // Ballistic grains peel off the loaded roller. The path length falls off with heat.
    const wheel=a.feet.flat().reduce((u,v)=>u.y<v.y?u:v)
    for(let j=0;j<36;j++){
      const t=(r()+f/10+10)%1,x=wheel.x-(1+t*(3+8*r()))*q.kick,y=.08+t*(1-t)*4*r()*1.68*q.kick,z=wheel.z+.55+r()*1.42
      const b=.042*(1-t)*q.kick
      rod(w.action,lit(j%3?'ff982c':'ffe9a3',2.4),[x,y,z],[x-(.12+.61*r())*q.kick,y+.19*(1-2*t)*q.kick,z],b,.002,5)
    }
  }
  if(q.mote>0){
    for(let i=0;i<64;i++){
      const p=a.eyes,x=p.x+(r()-.5)*52-f%60*.032,y=p.y+(r()-.56)*32+Math.sin(f*.07+i),z=p.z+r()*20-12
      if(Math.hypot(x-p.x,y-p.y)>7)oval(w.action,lit(i%3?'ffde9d':'ffefdc',1.4),x,y,z,q.mote*(.015+.049*r()))
    }
  }
  if(q.steam>0){
    a.feet.forEach((feet,i)=>{
      for(let j=0;j<18;j++){
        const t=(r()+f*.063)%1,p=feet[1]
        const x=p.x+(i?1:-1)*t*(4+r()*4),y=p.y-.33+t*t*3,z=p.z+1.6+r()
        const b=.16*(1-t)*q.steam
        oval(w.action,lit(j%3?'ffce53':'fff3d2',1.9),x,y,z,b*1.72,b,b)
      }
    })
  }
}