import * as T from 'three'
import {createRig} from './rig.js'
import {makeSprite} from './sprite.js'
import {animator} from './motion.js'
import {V,world,rot} from './drives.js'
import {WorldLayer,rad} from './layer.js'
import {makeDetails} from './finishDetails.js'
import {garden} from './garden.js'
import {tokyo,brickCity,paper} from './city.js'
import {village,fort} from './fables.js'
import {lagoon} from './ocean.js'
// Lens distances and set coordinates use the same centimetres as the rig.
const sets=[
 // build, pose frame, yaw, x, face, wing pair, span, lens, camera height, target, roll
 [garden,21,50,-1.21,'calm',[34,32],33.1,73,10.1,12.87,-1.7],
 [tokyo,57,48,-2.6,'joy',[52,44],36,72,10.8,12,-4],
 [village,23,42,-3,'curious',[46,5],37,71,12,12.5,2],
 [fort,19,54,-3,'steady',[5,11],39,70,8.5,12,-3],
 [brickCity,51,61,4.8,'worried',[51,5],39,69,16,12.4,2],
 [lagoon,20,35,-3,'worried',[22,6],37,72,14,13,1.6],
 [paper,130,57,-3.5,'panic',[6,3],39,74,12.6,13.1,0]
]
export const lighting=[
 // key direction, rim direction, direct, ambient and rim colours, penumbra, lens softness
 [[-.57,.68,.68],[1,.43,-.68],[.73,.53,.44],[.48,.54,.67],[3.55,1.69,.62],.28,.86],
 [[-.9,.71,.52],[.6,.54,-.7],[1,.45,.64],[.31,.38,.73],[.53,1.24,1.65],.09,.43],
 [[-.63,.96,.62],[.61,.71,-.52],[1.18,.866,.58],[.59,.625,.77],[1.15,.77,.45],.49,1.21],
 [[.94,.52,-.21],[-.55,.41,.35],[1.62,.91,.41],[.53,.615,.74],[.65,.7,.86],.23,.93],
 [[-.55,.96,.51],[.78,.47,-.53],[1.43,1.27,1.11],[.55,.679,.86],[.65,.91,1.45],.155,.97],
 [[.43,.98,.28],[-.5,.63,-.76],[.81,1.35,1.57],[.32,.61,.88],[.25,1.39,1.76],.21,.81],
 [[-.61,.8,.32],[.52,.57,-.43],[.88,.81,.69],[.49,.5,.55],[1.,1.,1.],.21,.22]
]
export function createWorlds(studio){
  const rig=createRig(studio.world),spirit=makeSprite(studio.world)
  studio.prepare()
  const animate=animator(rig,spirit),{root,face,pivot,body}=rig
  const details=makeDetails(rig,spirit)
  let layer
  function take(opts){
    root.visible=true
    const {world:id,w=960,h=540,ss=1,samples=36,res=1536}=opts
    const [build,sample,yaw,x,expression,wings,span,lens,cy,target,roll]=sets[id-1]
    const [key,rim,keyTint,skyFill,edgeTint,soft,blur]=lighting[id-1]
    const phase=id===3?2*Math.floor((opts.phase||0)/2):(opts.phase||0)
    details(id)
    const f=sample+phase
    layer?.remove()
    const state=animate(f)
    root.rotation.y=(yaw+phase*.45)*rad
    root.position.set(x+phase*.14,0,0)
    if(id!==7){
      // Free the silhouette of the hand from the cheek. The shoulder follows the reach.
      const extend=[1.28,1.47,1.04,1.48,1.62,1.4,0][id-1]
      rig.upper[1].shoulder.position.add(V(extend,.14,1.22))
      if(id!==2){
        const trail=rig.lower[0]
        trail.hip.quaternion.premultiply(rot([24,0,19,37,32,21][id-1],0,-8))
        trail.ankle.quaternion.multiply(rot(id===1?-21:-9))
      }
      const swing=rig.upper[0]
      const [pitch,turn,splay,flex,twist,style]=[
        [58,-8,-36,-15,-9,'open'],[58,3,-42,-41,-8,'open'],[20,-17,-60,-22,22,'point'],
        [8,10,-36,-81,-24,'fist'],[22,-26,-55,-13,8,'point'],[69,-12,-47,-47,43,'open']
      ][id-1]
      swing.upper.quaternion.copy(rot(pitch,turn,splay-4*Math.sin(phase*.28)))
      swing.elbow.quaternion.copy(rot(flex,7,-7))
      swing.wrist.quaternion.copy(rot(-3,twist,-2))
      swing.hand.set(style)
      if(id===4){
        body.t.rotation.x+=.081
        rig.upper[1].shoulder.position.y-=.49
      }
      if(id===5)rig.upper[1].shoulder.position.y+=.51
      if(id===6)rig.upper[1].shoulder.position.y+=.48
    }
    const headTurn=[-21,-6,-22,-25,-54,-13,-17][id-1]
    pivot.rotation.y=headTurn*rad
    pivot.rotation.x=([ -7,-13,-24,0,-10,-16,10 ][id-1])*rad
    if(id===1||id===4)pivot.rotation.z=-.092
    if(id===5)pivot.rotation.z=.074
    face.pose({face:expression,lookX:[.62,.44,.1,.39,-.69,.54,.69][id-1],
      lookY:id===3?.715:id===6?.04:-.13,pupil:id===6?.72:id===7?.27:undefined},
      wings.map((a,j)=>a+Math.sin(.33*phase+j)*2.4),Infinity,id===3)
    root.updateMatrixWorld(true)
    root.position.y=1.012-Math.min(...rig.lower.flatMap(l=>l.rollers.map(o=>world(o).y)))
    root.updateMatrixWorld(true)
    const hand=world(rig.upper[1].hand.socket)
    spirit.root.position.copy(hand);spirit.root.position.y-=.18
    if(id===7)spirit.root.position.add(V(3.86+phase*.26,1.58,1.59))
    if(id===5)spirit.root.position.add(V(-.49,.41,.04))
    spirit.root.quaternion.copy(rot(0,id===5?-32:-13,0))
    spirit.pose({tilt:id===3?12:id===5?22:id===1?-9:-9,left:id===4?54:id===1?38:53,right:id===4?62:id===1?46:21,wave:id===2?28:0,kick:[0,.14]})
    spirit.ears.forEach(ear=>ear.position.y=id===4?1.31:1.03)
    spirit.root.updateMatrixWorld(true)
    const feet=rig.lower.map(l=>l.rollers.map(o=>world(o)))
    const eyes=face.head.localToWorld(V(0,0,4.82))
    const pet=world(spirit.body)
    const a={rig,spirit,feet,eyes,pet,hand,head:face.head,state}
    layer=new WorldLayer(studio.world,id,phase,a)
    build(layer)
    layer.bake()
    const shift=opts.shift||0
    const frame=opts.span||span
    const cam=[shift,cy,lens]
    const worldShot={tyres:feet.flat(),id,key,rim,keyTint,skyFill,edgeTint,soft,lens,cam,blur:opts.blur??blur,phase,roll:roll*rad}
    const data=studio.render({w:Math.round(w*ss),h:Math.round(h*ss),span:frame,at:[shift,target,0],worldShot,
      radius:36,floor:false,res,samples,focus:eyes.toArray(),bounce:pet.toArray(),raw:ss!==1||!!layer.after})
    const screen=p=>p.clone().project(studio.lens).toArray().map(q=>Number(q.toFixed(3)))
    window.frameData={feet:feet.map(row=>row.map(p=>[...p.toArray().map(k=>Number(k.toFixed(2))),...screen(p).slice(0,2)])),
      sprite:[...pet.toArray(),...screen(pet).slice(0,2)],eyes:eyes.toArray(),layers:layer.root.children.map(g=>g.children.length)}
    if(ss===1&&!layer.after)return data
    const dst=document.createElement('canvas');dst.width=w;dst.height=h
    const ctx=dst.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(studio.gl.domElement,0,0,w,h)
    layer.after?.(ctx,p=>{const q=p.project(studio.lens);return [(1+q.x)*w*.5,(1-q.y)*h*.5]})
    return dst.toDataURL()
  }
  take.hide=()=>{
    root.visible=spirit.root.visible=false
    if(layer)layer.root.visible=false
  }
  return take
}
