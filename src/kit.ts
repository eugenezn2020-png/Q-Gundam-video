// Centimetres, Y up. At rest the face points to +Z. A negative X is 01's right.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const rad = Math.PI/180, sides = [-1,1]
export type Finish = {hex:string, rough:number, metal:number, patina:number, glow:number, map?:T.Texture, mode?:number}
export function paint(hex:string, rough=.44, metal=.15, patina=1, glow=0):Finish {
  return {hex,rough,metal,patina,glow}
}
export const c = {
  white:paint(''),blue:paint(''),red:paint(''),gold:paint('',.32,.38,.65),iron:paint('',.37,.59,.65),
  brown:paint(''),mint:paint('',.26,.1,0,.6),light:paint('#fff0d9',.43,.15,.85),
  rubber:paint('#242026',.78,.02,.4),tire:paint('#43363a',.65,.08,.65),
  coal:paint('#201d24',.42,.33,.32),gap:paint('#15131a',.68,.04,.12),
  bronze:paint('#b86c24',.34,.66,.85),rim:paint('#e8ac4f',.28,.73,.75),
  steel:paint('#97887d',.36,.72,.8),seal:paint('#6a4a39',.52,.22,.85),
  navy:paint('#182840',.47,.34,.85),crimson:paint('#95231c',.48,.24,.93),
  shade:paint('#c5aa90',.48,.25,.95),glass:paint('#0a413e',.16,.56,.04,.15),
  lit:paint('#4eeefc',.26,.04,0,1.25),spark:paint('#fffdf4',.24,.04,0,1.2),
}
export function palette(data:any) {
  const keys=['Armor White','Cobalt Blue','Signal Red','Soft Yellow','Graphite','Dusty Brown','Mint Blue']
  ;[c.white,c.blue,c.red,c.gold,c.iron,c.brown,c.mint].forEach((v,i)=>v.hex=data.colors[keys[i]].hex)
}
export function rng(seed:number) {
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export function canvas(w=512,h=w) {
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return {ctx:el.getContext('2d')!, map}
}
export function group(parent:any,name:string,x=0,y=0,z=0) {
  const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
}
export function shape(parent:any,geo:any,m:Finish,x=0,y=0,z=0) {
  const o=new T.Mesh(geo, null)
  o.userData.finish=m
  o.position.set(x,y,z);parent.add(o);return o
}
export function block(p,m,w,h,d,x=0,y=0,z=0,r=.09) {
  return shape(p,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.48,h*.48,d*.48)),m,x,y,z)
}
export function ball(p,m,rx,ry,rz,x=0,y=0,z=0) {
  return shape(p,new T.SphereGeometry(1,40,28).scale(rx,ry,rz),m,x,y,z)
}
// Lathed parts point along the named axis. The caps bevel down to a slightly smaller lip.
export function disc(p,m,r,d,x,y,z,axis='z',bevel=.04,n=48) {
  let b=Math.min(bevel,d*.46,r*.45)
  const pts=[[0,-d/2],[r-b,-d/2],[r-b*.26,-d/2+b*.26],[r,-d/2+b],[r,d/2-b],
    [r-b*.26,d/2-b*.26],[r-b,d/2],[0,d/2]].map(([a,b])=>new T.Vector2(a,b))
  const geo=new T.LatheGeometry(pts,n)
  if(axis==='x') geo.rotateZ(-Math.PI/2)
  if(axis==='z') geo.rotateX(Math.PI/2)
  return shape(p,geo,m,x,y,z)
}
export function ring(p,m,r,t,x,y,z,axis='z') {
  const g=new T.TorusGeometry(r,t,10,60)
  if(axis==='x')g.rotateY(Math.PI/2)
  if(axis==='y')g.rotateX(Math.PI/2)
  return shape(p,g,m,x,y,z)
}
export function rivet(p,x,y,z,r=.08,axis='z',sg=1,metal=c.steel) {
  const a=group(p,'fastener',x,y,z)
  if(axis==='x')a.rotation.y=sg*Math.PI/2
  if(axis==='y')a.rotation.x=-sg*Math.PI/2
  disc(a,c.seal,r*1.14,.035,0,0,0,'z',.009,12)
  disc(a,metal,r*.81,.044,0,0,.013,'z',.01,8)
  block(a,c.coal,r*1.12,.018,.012,0,0,.037,.004).rotation.z=(x*35+y*9)%3
  return a
}
export function line(p,m,ps,r=.024) {
  const curve=new T.CatmullRomCurve3(ps.map(v=>new T.Vector3(...v)))
  return shape(p,new T.TubeGeometry(curve,Math.max(10,ps.length*3),r,7,false),m)
}
// Extruded hand-cut plates, in the XY plane. Slope bends them around the helmet.
export function plate(p,m,pts,d,z=0,b=.06,slope=0) {
  const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,steps:1})
  geo.translate(0,0,z-d/2)
  if(slope) {
    const pos=geo.attributes.position
    for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+slope*pos.getX(i))
    geo.computeVertexNormals()
  }
  return shape(p,geo,m)
}
// A loft through horizontal superellipses: [height, half-width, half-depth, centre Z, exponent, centre X].
export function shell(p,m,rows,n=56) {
  const xyz=[], idx=[]
  const pow=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k)
  rows.forEach(([y,w,d,z=0,k=.7,x=0],j)=>{
    for(let i=0;i<n;i++){
      let t=i/n*2*Math.PI
      xyz.push(x+w*pow(Math.sin(t),k),y,z+d*pow(Math.cos(t),k))
      if(j>0) {
        const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
        idx.push(a,b,a+n,b,b+n,a+n)
      }
    }
  })
  const last=(rows.length-1)*n
  for(let i=1;i<n-1;i++)idx.push(0,i+1,i,last,last+i,last+i+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);geo.computeVertexNormals()
  return shape(p,geo,m)
}
export function sticker(p,map,w,h,x,y,z,mode=1) {
  const f={...paint('#ffffff',.5,.05,.25),map,mode}
  return shape(p,new T.PlaneGeometry(w,h),f,x,y,z)
}
export function namedPair(parent,label,x,y,z,make) {
  return sides.map((s,i)=>make(group(parent,label+(s<0?'.R':'.L'),s*x,y,z),s,i))
}
