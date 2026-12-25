import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,group,shape,rad,rng,c} from './kit.js'
import {V} from './drives.js'
export {T,paint,group,shape,rad,c,V}
const mats=new Map()
export function mat(hex,mode=0,rough=.61,metal=.04,glow=0){
  if(typeof hex!=='string')return hex
  const key=[hex,mode,rough,metal,glow].join()
  if(!mats.has(key))mats.set(key,{...paint(hex[0]==='#'?hex:'#'+hex,rough,metal,.0,glow),mode})
  return mats.get(key)
}
export const lit=(hex,glow=1.25)=>mat(hex,0,.3,.09,glow)
export function box(p,m,x,y,z,w,h,d,b=.0){
  return shape(p,b?new RoundedBoxGeometry(w,h,d,1,Math.min(w*.44,d*.44,h*.44,b)):new T.BoxGeometry(w,h,d),mat(m),x,y,z)
}
export function oval(p,m,x,y,z,w,h=w,d=w,n=12){
  return shape(p,new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.67))).scale(w,h,d),mat(m),x,y,z)
}
export function rod(p,m,a,b,r,r2=r,n=10){
  const end=V(...b),start=V(...a),v=end.sub(start)
  const o=shape(p,new T.CylinderGeometry(r2,r,v.length(),n),mat(m))
  o.position.copy(start).addScaledVector(v,.5)
  o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function cord(p,m,arr,r,n=6){
  const path=new T.CatmullRomCurve3(arr.map(a=>V(...a)))
  return shape(p,new T.TubeGeometry(path,Math.max(7,arr.length*2),r,n,false),mat(m))
}
export function ring(p,m,x,y,z,r,t,n=28){
  return shape(p,new T.TorusGeometry(r,t,7,n),mat(m),x,y,z)
}
export function sheet(p,m,pts,d=.2,z=0,b=.035){
  const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  return shape(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2}).translate(0,0,z-d/2),mat(m))
}
// A curved tapered leaf, bent along its long axis. Keep both faces in the shadow pass.
export function leaf(p,m,x,y,z,w,h,spin=0,nod=.4,yaw=0,curl=.26){
  const a=[],uv=[],idx=[]
  for(let j=0;j<=6;j++){
    let t=j/6,k=.015+Math.sin(Math.PI*t)**.68*(1.3-.57*t)
    for(let i=-1;i<=1;i++){a.push(i*k*w,h*t,h*t*t*curl+(1-Math.abs(i))*w*.31*k);uv.push((i+1)/2,t)}
    let v=j*3
    if(j)for(let i=0;i<2;i++,v++)idx.push(v-3,v-2,v,v-2,v+1,v,v,v-2,v-3,v,v+1,v-2)
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx.filter((_,i)=>i%12<6));g.computeVertexNormals()
  g.setIndex(idx)
  const o=shape(p,g,mat(m),x,y,z);o.rotation.set(nod,yaw,spin,'ZXY');return o
}
export class WorldLayer {
  root;near;action;middle;far;random;id;phase;actors
  constructor(stage,id,t,actors){
    this.id=id;this.phase=t;this.actors=actors;this.random=rng(2801+id*6101)
    this.root=group(stage,'world '+id)
    this.near=group(this.root,'foreground')
    this.action=group(this.root,'action')
    this.middle=group(this.root,'middle distance')
    this.far=group(this.root,'horizon')
  }
  range=(a,b)=>a+(b-a)*this.random()
  pick=(palette)=>palette[Math.floor(this.random()*palette.length)]
  // Merge only within one depth layer. World-space texture coordinates stay fixed when the camera moves.
  // The approved ruins and clay stills started their render batches after the
  // 21 hatch parts. Keep their texture offsets independent of scene load order.
  bake(seed=this.id===1||this.id===3?21:0){
    for(const layer of this.root.children){
      layer.updateWorldMatrix(true,true)
      const batches=new Map()
      layer.traverse(o=>{
        if(!o.isMesh)return
        const m=o.userData.finish,src=o.geometry
        const g=src.index?src.toNonIndexed():src
        g.applyMatrix4(o.matrixWorld)
        if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
        if(!batches.has(m))batches.set(m,[])
        batches.get(m).push(g)
      })
      layer.clear()
      batches.forEach((arr,m)=>{
        const o=shape(layer,mergeGeometries(arr),m)
        o.userData.terrain=true
        o.userData.detailSeed=seed++
        arr.forEach(g=>g.dispose())
      })
    }
  }
  remove(){
    this.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material?.dispose()}})
    this.root.removeFromParent()
  }
}
