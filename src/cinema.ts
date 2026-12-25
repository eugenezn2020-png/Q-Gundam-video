import {T,group,shape,cord,lit} from './layer.js'
import {glide,ease,V} from './drives.js'
import {rng} from './kit.js'

// One leaf, with curled edges, a central fold, alternating lobes and a real stalk.
export function autumn(A,head,f){
  const K=(...v)=>glide(f,...v),t=(f-513)
  const center=head.localToWorld(V(0,0,4.82))
  const p=group(A,'sycamore',center.x+K(513,38,522,16,530,6,536,0,542,-7,548,-13,555,-39),
    center.y+K(513,1.7,522,.06,528,-.48,534,.85,538,.33,545,-4.75,552,-3),center.z+K(513,5,529,3.8,540,4.4,553,11))
  p.rotation.set(.32*Math.sin(.32*t),.8*Math.sin(.297*t+.48),K(513,-2.8,521,.42,529,-.85,536,-1.12,545,-3.21,555,-6.91),'ZXY')
  p.scale.setScalar(1.19)
  const ribs=lit('ffb337',.77),vein=lit('ffc656',.9)
  const edge=[[0,-1.5],[.4,-1.62],[1.14,-1.29],[1.55,-1.45],[1.38,-.94],[1.78,-.72],[1.46,-.51],[1.74,-.21],[1.32,-.22],[1.76,.62],[1.38,.56],[1.29,.94],[.92,.61],[.63,.44],[.81,1.49],[.46,1.31],[0,2.46]]
  for(const side of [-1,1]){
    const point=([x,y])=>[x*side,y,.3-.34*x+y*y*.088+.085*Math.sin(t*.3+side*2+y*2)*x]
    const hub=[0,-1.3,.47]
    for(let k=1;k<edge.length;k++){
      const positions=[...hub,...point(edge[k-1]),...point(edge[k])]
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geom.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1],2))
      geom.computeVertexNormals();geom.setIndex([0,1,2,0,2,1])
      shape(p,geom,lit((side<0?['c71609','e12106','cb1707']:['fc5306','ff6506','fe4304'])[k%3],1.07))
    }
    for(const k of [3,7,9,14]){
      const end=point(edge[k])
      cord(p,ribs,[hub,[end[0]*.52,(end[1]-1.3)*.5,.35-.17*Math.abs(end[0])],end],.029)
    }
  }
  cord(p,vein,[[.41,-2.8,.87],[.11,-2,.62],[0,-1.3,.47],[0,.12,.45],[0,2.42,.84]],.059)
}

export function letterbox(g,f,m){
  const t=f-504, wind=ease(509,517,f)*(1-ease(550,560,f))
  const h=glide(f,504,0,505,13,507,90,510,63,513,72,515,70,552,70,555,74,560,0)
  const r=rng(81239)
  g.save()
  g.globalCompositeOperation='screen'
  const [u,v]=m.eyes
  for(let i=0;i<187;i++){
    const d=r()**2.5,s=.54+d*5.5
    const x=(r()*1400+1450-t*(.54+d*2.15)+Math.sin(i+t*.093)*10)%1400-206
    const y=r()*540+Math.cos(t*.085+i*8.1)*9+t*(r()-.46)*.41
    const avoid=Math.hypot((x-u)*.54,y-v)<61
    g.globalAlpha=wind*(avoid?.06:1)*(.27+.71*r())*(.68+.32*Math.cos(t*.15+i))
    if(d>.39){
      const a=g.createRadialGradient(x,y,0,x,y,3.6*s)
      a.addColorStop(0,'#ffdd81b3');a.addColorStop(.34,'#ffb64858');a.addColorStop(1,'#ff922400')
      g.fillStyle=a;g.fillRect(x-4*s,y-4*s,8*s,8*s)
    }
    g.fillStyle=i%4?'#ffe3a1':'#9de4ed'
    g.beginPath();g.ellipse(x,y,s*.84,s*.62,t*.036+i,0,6.29);g.fill()
  }
  for(let i=0;i<15;i++){
    const x=(r()*1230+4000-t*(26+23*r()))%1230-125
    const y=80+r()*380
    if(Math.abs(y-v)<93)continue
    g.globalAlpha=wind*.24;g.lineWidth=.5+r()*.84
    g.strokeStyle='#fffac2';g.beginPath();g.moveTo(x,y)
    g.quadraticCurveTo(x+48,y-3,x+76+52*r(),y-8);g.stroke()
  }
  g.restore()
  g.fillStyle='#010205'
  g.fillRect(0,0,960,Math.round(h));g.fillRect(0,540-Math.round(h),960,Math.round(h))
}
