import {finishing} from './effects.js'
import {animator} from './motion.js'
import {V,key,peak} from './drives.js'
import {rad} from './kit.js'
export function film(studio,rig,spirit) {
  const pose=animator(rig,spirit)
  let canvas,g
  const stats={}
  const project=(p)=>{const v=p.clone().project(studio.cam);return [(v.x+1)*canvas.width*.5,(1-v.y)*canvas.height*.5]}
  const fx=finishing(project,rig,pose)
  const sample=(f,opts)=>{
    const info=pose(f)
    const K=(...a)=>key(f,...a)
    const origin=rig.root.position.clone();origin.y=0
    let span,h,x,yaw=0,rise=.154
    if(f<155.5){
      span=K(0,33,37,35,75,40,107,34,131,38,156,33);h=13.8
      x=K(0,11,43,7,72,0,87,-3,111,7,126,3,140,-4,156,1)
      rise=K(0,.16,40,.19,75,.29,113,.16,145,.18)
    }else if(f<243.5){
      span=K(156,21,202,19.35,235,20.62);h=20.6;x=4.41;rise=.038
    }else if(f<344.5){
      span=K(244,22,272,16,305,13.5,321,13.5,344,18);h=K(244,19,274,15.7,297,15.8,326,15.8,344,17.3)
      x=K(244,4.7,273,3.21,297,.2,339,.4)
      yaw=K(244,-4,275,-15,306,-20,343,-14);rise=K(244,.06,276,.15,306,.04,343,.084)
    }else if(f<428.5){
      span=K(345,27,364,23,389,22,407,34,427,33)
      h=K(345,17.71,381,16.65,407,13.6,428,14.3)
      x=K(345,.84,376,1.51,396,1.28,413,.4,428,4)
      yaw=K(345,-3,376,111,395,121,408,75,428,6)
      rise=K(345,.13,376,.32,394,.23,421,.14)
    }else{
      span=K(429,38,451,37,463,39,472,42,502,38)
      h=K(429,15,450,14,464,17.3,482,15,501,14.6)
      x=K(429,15,458,16,474,16,491,11,509,4);yaw=8;rise=.076
    }
    if(opts.fixed){yaw=opts.yaw||0;span=opts.span||35;h=opts.center||14;x=opts.offset||0;rise=opts.rise??.12}
    const side=V(Math.cos(rad*yaw),0,Math.sin(rad*yaw))
    const eye=V(-Math.sin(rad*yaw),rise,Math.cos(rad*yaw))
    const at=origin.clone().addScaledVector(side,x);at.y=h
    const focus=rig.face.head.localToWorld(V(0,0,4.5))
    const flash=.285*peak(464,465,471,f)
    const {w,h:height,ss=1,res=1024,samples=18}=opts
    studio.render({w:Math.round(w*ss),h:Math.round(height*ss),at:at.toArray(),eye:eye.toArray(),radius:Math.max(18,span*.84),span,
       focus:focus.toArray(),bounce:spirit.root.visible?info.focus.toArray():[0,90,0],stage:!opts.study,anchor:[origin.x,origin.z],
       flash,muzzle:info.muzzle.toArray(),raw:true,res,samples})
    g.drawImage(studio.gl.domElement,0,0,w,height)
    if(!opts.fixed){g.imageSmoothingQuality='low';fx(f,info,height/span,g);g.imageSmoothingQuality='high'}
    Object.assign(stats,{f,miss:[info.reachR,info.reachL],tip:project(info.muzzle),base:project(info.gunPos),claw:project(info.knuckle),
      paw:project(info.contact),sprite:project(info.focus),wheels:info.wheels.map(r=>r.map(v=>v.y-1.012)),depth:info.palm.distanceTo(info.focus)})
    return info
  }
  window.armSamples=()=>Array.from({length:510},(_,f)=>{
    pose(f)
    return rig.upper.map(({shoulder,upper,elbow,wrist,hand})=>{
      const local=(p)=>rig.body.t.worldToLocal(p.clone()).toArray()
      const pivot=(node)=>local(node.getWorldPosition(V()))
      const unit=(o)=>o.quaternion.toArray()
      const point=(name,v)=>local(hand.palm.getObjectByName(name).localToWorld(v))
      return {s:pivot(shoulder),e:pivot(elbow),w:pivot(wrist),
        uq:unit(upper),eq:unit(elbow),wq:unit(wrist),
        finger:[0,1,2].map(i=>hand.palm.getObjectByName('finger '+i).rotation.z/rad),
        bend:V(0,-1,0).applyQuaternion(wrist.quaternion).angleTo(V(0,-1,0))/rad,
        flex:V(0,-1,0).applyQuaternion(elbow.quaternion).angleTo(V(0,-1,0))/rad,
        tips:[0,1,2].map(i=>local(hand.palm.getObjectByName('finger '+i).getObjectByName('tip').localToWorld(V(0,-.38,0)))),
        thumb:point('thumb pad',V(0,-.25,0))}
    })
  })
  // Surface probes in the shoulder shell's own frame. A negative margin means
  // the sampled stock surface entered the shoulder's fitted envelope.
  const stockSamples=[]
  rig.backpack.stock.traverse(o=>{
    if(!o.isMesh)return
    o.updateMatrix()
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i+=3)stockSamples.push(V().fromBufferAttribute(p,i).applyMatrix4(o.matrix))
  })
  const stockMargin=()=>{
    const cap=rig.upper[0].cap
    const m=cap.matrixWorld.clone().invert().multiply(rig.backpack.stock.matrixWorld)
    let margin=100
    const p=V()
    for(const v of stockSamples){
      p.copy(v).applyMatrix4(m)
      const r=Math.min(1,Math.max(0,(p.y+1.13)/2.82))
      const wx=2.21-.35*r-.58*r**6, wz=2.31-.76*r**4
      const xy=((Math.abs(p.x)/wx)**2.56+(Math.abs(p.z)/wz)**2.56)**(1/2.56)
      margin=Math.min(margin,Math.max((xy-1)*wx,p.y-1.79,-2.12-p.y))
    }
    return margin
  }
  window.sweep=()=>Array.from({length:510},(_,f)=>{
    const i=pose(f)
    const center=rig.upper[0].hand.palm.localToWorld(V(1.27/1.077,-1.08/1.196,.27/1.261))
    const finger=rig.upper[0].hand.palm.getObjectByName('finger 1').localToWorld(V(.12,-.62,0))
    const dock=rig.body.t.worldToLocal(i.focus.clone())
    return [f,i.reachR,i.reachL,i.gunPos.distanceTo(center),i.contact.distanceTo(finger),...dock.toArray(),...i.wheels.map(a=>Math.min(...a.map(v=>v.y-1.012))),i.muzzle.y,stockMargin(),
      rig.backpack.shoe.localToWorld(V(-.68,-.31,0)).distanceTo(rig.upper[1].wrist.localToWorld(V(-1.02,-1.47,0)))]
      .map(k=>Math.round(k*1000)/1000)
  })
  const final=document.createElement('canvas'),sum=final.getContext('2d',{willReadFrequently:true})
  return function test(opts) {
    canvas=document.createElement('canvas')
    g=canvas.getContext('2d',{willReadFrequently:true})
    canvas.width=opts.w;canvas.height=opts.h
    g.imageSmoothingQuality='high'
    const n=opts.shutter||1
    final.width=opts.w;final.height=opts.h
    for(let i=0;i<n;i++){
      sample(opts.frame+((i+.5)/n-.5)*(opts.frame>=463&&opts.frame<=470?.215:.39),opts)
      sum.globalAlpha=1/(i+1)
      sum.drawImage(canvas,0,0)
    }
    window.metrics=stats
    return final.toDataURL('image/png')
  }
}
