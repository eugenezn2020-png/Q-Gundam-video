import * as T from 'three'
import {group,rad} from './kit.js'
import {makeHead,faces,type Eyes} from './face.js'
import {makeWaist, makeTorso,legs,arms,pack} from './body.js'

// Joints are rigid mechanical hinges. Reset each sample before applying a pose so a
// non-sequential scrub cannot inherit rotations or hand shapes from the last frame.
// Damped response to one step, in seconds. Evaluating at a frame is independent of call order.
export function settle(t:number,omega=29,damping=18) {
  if(t<=0)return 0
  return 1-Math.exp(-damping*t)*(Math.cos(omega*t)+damping/omega*Math.sin(omega*t))
}

export function createRig(scene:T.Scene){
  const root=group(scene,'01')
  const waist=makeWaist(root)
  const body=makeTorso(waist.p)
  const backpack=pack(body.t)
  const lower=legs(waist.p)
  const upper=arms(body.t)
  const pivot=group(body.neck,'neck ball',0,1.099,0)
  const face=makeHead(pivot)
  face.head.position.y=4.031
  function reset() {
    root.position.set(0,0,0);root.rotation.set(0,0,0)
    waist.p.rotation.set(0,0,0);waist.p.position.y=10.95
    body.t.rotation.set(0,0,0);waist.skirt.rotation.x=0
    pivot.rotation.set(0,0,0)
    body.door.rotation.x=0
    for(const {hip,knee,ankle,rollers,vents,s} of lower){
      hip.rotation.set(0,0,s*.173);knee.rotation.set(0,0,s*.046)
      ankle.rotation.set(0,0,-s*.219);ankle.rotateY(s*.188)
      for(const w of rollers)w.rotation.x=0
      for(const v of vents)v.visible=false
    }
    for(const {upper:u,elbow,wrist,hand,s,cap} of upper){
      cap.position.z=0
      cap.rotation.z=s*.461
      u.rotation.set(.15,0,s*.541)
      elbow.rotation.set(-.195,0,-s*.189)
      wrist.rotation.set(0,-s*.5,-s*.32)
      hand.set()
    }
    // Ground contact uses wheel centres and tyre radius in centimetres.
    root.updateMatrixWorld(true)
    const center=new T.Vector3()
    let minY=Infinity
    for(const l of lower)for(const w of l.rollers)minY=Math.min(minY,w.getWorldPosition(center).y-1.012)
    root.position.y=-minY
  }
  const down=new T.Vector3(0,-1,0)
  const palmUp=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
    new T.Vector3(0,-1,0),new T.Vector3(0,0,-1),new T.Vector3(1,0,0)))
  function cradle(){
    const {upper:u,elbow,wrist,hand,cap}=upper[1]
    u.quaternion.setFromUnitVectors(down,new T.Vector3(.36,-.28,.894).normalize())
    const fore=new T.Quaternion().setFromUnitVectors(down,new T.Vector3(.196,.468,.86).normalize())
    elbow.quaternion.copy(u.quaternion).invert().multiply(fore)
    wrist.quaternion.copy(fore).invert().multiply(palmUp)
    hand.set('hold')
    cap.rotation.z=.841
    pivot.rotation.set(.063,.014,-.054)
    upper[0].upper.rotation.set(.51,0,-.888)
    upper[0].wrist.rotation.y=.75
    upper[0].hand.set('open')
  }
  function apply(params:any={}) {
    const {yaw=0,pose='neutral',face:look='calm',eyes={},frame=0,angle,from,step=0,
      distance=0,boost=0,door=0,tilt=0,nod=0,turn=0,hands=[],jets=[0,0],blink=0}=params
    reset()
    if (pose==='hold')cradle()
    const base=angle||faces[look]
    const rot=base.map((end,i)=>{
      const initial=from?faces[from][i]:end
      return initial+(end-initial)*settle((frame-step-i)/30)
    })
    face.pose({face:look,blink,...(pose==='hold'?{lookX:.62,lookY:-.24}:{}),...eyes},rot,from ? frame-step : Infinity)
    root.rotation.y=rad*yaw
    pivot.rotation.z+=rad*tilt
    pivot.rotation.x+=rad*nod
    pivot.rotation.y+=rad*turn
    body.door.rotation.x=1.565*door
    body.shutters.forEach((o,i)=>o.position.x=(2*i-1)*(1.29+.39*door))
    upper.forEach((a,i)=>{if(hands[i])a.hand.set(hands[i])})
    lower.forEach((l,i)=>{
      for(const axle of l.rollers)axle.rotation.x=distance/1.012
      l.vents.forEach(v=>{v.visible=boost>0;v.scale.z=boost})
      backpack.jets[i].rotation.x=-.545+jets[i]*rad
    })
    root.updateMatrixWorld(true)
  }
  reset()
  return {root,waist,body,backpack,lower,upper,pivot,face,reset,apply}
}
