import {Studio} from './studio.js'
import {rad,palette} from './kit.js'
import {createRig} from './rig.js'
import {makeSprite} from './sprite.js'
import * as T from 'three'
await Promise.all([document.fonts.load('900 28px Inter'),document.fonts.load('700 28px Noto')])
palette(await (await fetch('/palette.json')).json())
const studio=new Studio()
const rig=createRig(studio.world)
const spirit=makeSprite(studio.world)
const center=(node)=>node.getWorldPosition(new T.Vector3())
// Material variations are allocated once in build order, before isolating any head.
studio.prepare()
function render(args:any={}) {
  const {yaw=0,head=false,pose='neutral',sprite={},...params}=args
  const held=pose==='hold',solo=pose==='sprite'
  const skull=rig.face.head
  rig.pivot.add(skull);skull.position.set(0,4.031,0);skull.rotation.y=0
  rig.root.visible=!solo
  rig.apply(args)
  let setup={}
  if(head){
    rig.root.visible=false
    studio.world.add(skull);skull.position.set(0,20.8,0);skull.rotation.y=rad*yaw
    setup={span:16.8,at:[0,22,0],radius:12,floor:false}
  }
  spirit.root.visible=solo||held
  if(solo||held) {
    spirit.root.position.set(0,0,0)
    if(held){
      const origin=center(rig.upper[1].hand.socket)
      spirit.root.position.copy(origin);spirit.root.position.y-=.198
    }
    spirit.root.rotation.y=rad*(solo?yaw:yaw-56)
    spirit.pose(sprite)
    setup=solo?{span:6.01,at:[0,2.319,0],radius:4.75}:{span:23.2,at:[2,16.78,0],radius:22,floor:false}
  }
  const focus=skull.localToWorld(new T.Vector3(0,0,4.66)).toArray()
  if(args.prop==='rifle'){
    const {gun}=rig.backpack
    const home={parent:gun.parent,position:gun.position.clone(),rotation:gun.rotation.clone()}
    rig.root.visible=false
    studio.world.add(gun)
    gun.position.set(0,4.525,0)
    gun.rotation.set(0,yaw*rad,(args.bank||0)*rad)
    setup={span:9,at:[0,3.65,0],radius:12,focus:[0,4.5,0]}
    try{return studio.render({...setup,...params})}
    finally{
      home.parent.add(gun)
      gun.position.copy(home.position)
      gun.rotation.copy(home.rotation)
      rig.root.visible=true
    }
  }
  const data=studio.render({...setup,focus,bounce:spirit.root.visible?center(spirit.body).toArray():undefined,...params})
  if(!args.ss)return data
  const dst=document.createElement('canvas'),src=studio.gl.domElement
  dst.width=src.width/args.ss;dst.height=src.height/args.ss
  const g=dst.getContext('2d')!
  g.imageSmoothingQuality='high'
  g.drawImage(src,0,0,dst.width,dst.height)
  return dst.toDataURL()
}
let test,scene,reel,board
window.render=async opts=>{
  if(opts.board!==undefined){
    rig.root.visible=spirit.root.visible=false
    if(opts.board<180){
      board?.hide()
      if(!reel)reel=(await import('./regenShot.js')).createReel(studio)
      return reel({...opts,regen:opts.board,shutter:true})
    }
    reel?.hide()
    if(!board)board=(await import('./animatic.js')).direct(studio)
    return board(opts)
  }
  board?.hide()
  if(opts.regen!==undefined){
    scene?.hide()
    rig.root.visible=spirit.root.visible=false
    if(rig.face.head.parent===studio.world)rig.pivot.add(rig.face.head)
    if(!reel)reel=(await import('./regenShot.js')).createReel(studio)
    return reel(opts)
  }
  if(reel){reel.hide();rig.root.visible=true}
  if(opts.world){
    rig.root.visible=spirit.root.visible=false
    if(rig.face.head.parent===studio.world)rig.pivot.add(rig.face.head)
    if(!scene)scene=(await import('./worlds.js')).createWorlds(studio)
    return scene(opts)
  }
  if(scene){scene.hide();rig.root.visible=true}
  if(!opts.motion)return render(opts)
  if(!test)test=(await import('./testFilm.js')).film(studio,rig,spirit)
  return test(opts)
}
// Small measurements for the contact and continuity checks, in world centimetres.
export function inspectPose(){
  const wheels=rig.lower.flatMap(l=>l.rollers.map(w=>center(w).y-1.012))
  const origin=center(rig.upper[1].hand.socket)
  return {
    contact:wheels,
    blade:rig.face.wings.map(w=>w.rotation.z/rad),
    dock:spirit.root.position.clone().sub(origin).toArray(),
    guns:rig.root.getObjectsByProperty('name','beam rifle').length,
    scale:rig.root.getObjectsByProperty('name','ear hub').map(o=>center(o).y),
  }
}
if(location.hostname!=='rig.local' && !location.search.includes('offline-render'))render({yaw:35,span:30,w:880,h:1200,samples:72,res:1536})
window.boot=true
