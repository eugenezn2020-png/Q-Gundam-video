import {WorldLayer,T,mat,lit,oval,group,sheet,rod,ring,cord} from './layer.js'
import {ease,peak,V} from './drives.js'
import {rng} from './kit.js'
// All trims are local to their own joint, including both halves of the bow.
export function costume(rig){
  const layers=[],r=rng(7624)
  function mount(parent,frame,build){
    const w=new WorldLayer(new T.Group(),1,0,{})
    build(w.action)
    w.bake(8300+layers.length*100)
    parent.add(w.root)
    w.root.traverse(o=>{if(o.isMesh)o.userData.terrain=false})
    layers.push([w.root,frame])
    return w.root
  }
  const head=rig.face.head
  const bow=mount(head,750,g=>{
    for(const s of [-1,1]){
      const knot=group(g,'satin')
      knot.scale.x=s
      sheet(knot,'ee3564',[[0,.24],[1.97,1.57],[2.5,1.33],[2.43,-1.18],[1.75,-1.44],[0,-.4]],.53,.05,.17)
      oval(knot,'ff6a8f',1.66,.17,.55,.84,1.01,.38)
      cord(knot,'ffb7ba',[[.23,0,.69],[1.18,.59,.92],[1.95,.81,.87]],.09)
      sheet(knot,'be1942',[[.04,.14],[.83,-.3],[1.52,-2.65],[.83,-2.28],[.52,-2.81]],.25,-.36,.06)
    }
    oval(g,'ff3968',0,0,.57,.82,.9,.72)
    oval(g,'fff2ce',-.22,.31,1.12,.18,.2,.16)
  })
  const soft=c=>mat(c,16,.93,.0,.14)
  const rose=soft('ff9fb9'),cream=soft('fff1d8'),ruby=soft('f94877'),sugar=soft('fff9f0'),aqua=soft('80e1da')
  function love(g,x,y,z,size,c=ruby){
    const h=group(g,'heart',x,y,z);h.scale.setScalar(size)
    const points=[]
    for(let j=0;j<40;j++){
      const t=j*Math.PI/20
      points.push([Math.sin(t)**3,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17])
    }
    sheet(h,c,points,.2,0,.067)
    oval(h,'fff5e2',-.52,.43,.18,.15,.09,.055).rotation.z=.6
  }
  rig.upper.forEach(({cap,elbow,wrist,s})=>{
    mount(cap,820,g=>{
      oval(g,rose,0,-.32,0,2.63,2.49,2.7,28)
      love(g,0,.13,2.68,.87,cream)
      for(let i=0;i<14;i++)oval(g,cream,2.11*Math.cos(i*.449),-1.71,2.16*Math.sin(i*.449),.63,.57,.62)
    })
    mount(wrist,869,g=>{
      oval(g,cream,0,-1.12,0,1.75,1.98,1.67,22)
      for(let j=-1;j<=1;j++)oval(g,sugar,j*.91,-2.3+.24*j*j,0,.69,.76,.95,17)
      oval(g,rose,0,-1.17,1.5,.98,.73,.24,22)
      for(let j=-1;j<=1;j++)oval(g,ruby,j*.68,-2.08+.13*j*j,1.23,.31,.34,.21,17)
    })
    mount(elbow,869,g=>oval(g,rose,0,-1.6,0,1.85,2.07,1.88,20))
  })
  rig.lower.forEach(({foot})=>mount(foot,820,g=>{
    oval(g,ruby,0,3.05,.9,3.71,2.59,5.06,29)
    oval(g,rose,0,3.21,1.51,3.58,2.24,4.59,29)
    oval(g,cream,0,4.98,-.16,3.31,1.23,3.64,22)
    love(g,0,3.24,6.12,1.08,sugar)
  }))
  const ears=[]
  const hood=mount(head,869,g=>{
    oval(g,rose,0,.07,-1.91,7.7,5.53,5.43,39)
    for(const s of [-1,1]){
      oval(g,rose,6.47*s,.09,1.81,1.69,4.46,3.42,32).rotation.z=s*.1
      oval(g,cream,5.23*s,.04,4.17,.74,2.76,1.41,25)
      oval(g,cream,3.31*s,-2.47,4.19,2.46,1.39,1.9,30)
      oval(g,rose,3.26*s,-2.24,6.01,1.05,.54,.19,24)
      for(let j=-1;j<2;j++)oval(g,ruby,s*3.24+j*.39,-2.21,6.22,.072,.253,.077).rotation.z=-.41
      oval(g,rose,s*3.27,3.86,2.54,3.84,1.75,2.57,32).rotation.z=-.31*s
    }
    // Rounded felt muzzle and tiny strawberry nose sit just clear of the faceplate.
    oval(g,cream,0,-2.57,5.18,2.65,1.57,1.02,32)
    for(const s of [-1,1]){
      oval(g,sugar,s*.73,-2.38,5.97,1.06,.82,.56,28)
      cord(g,'582232',[[0,-2.33,6.57],[s*.22,-2.63,6.54],[s*.66,-2.75,6.52],[s*1.02,-2.51,6.53]],.078)
    }
    oval(g,'902241',0,-2.13,6.61,.354,.213,.18,24)
    oval(g,'fff4db',-.096,-2.06,6.78,.089,.045,.021)
    oval(g,'712444',0,-2.79,6.36,.45,.446,.15,22)
    oval(g,'ff7892',0,-2.97,6.481,.31,.19,.087,18)
    oval(g,rose,0,4.38,1.51,4.01,1.68,2.93,32)
  })
  for(const s of [-1,1]){
    const ear=mount(head,869,g=>{
      oval(g,rose,0,2.85,0,1.98,4.58,1.58,32)
      oval(g,cream,0,3.18,1.02,1.65,3.95,.93,30)
      oval(g,soft('ff8199'),0,3.35,1.78,.95,2.94,.36,28)
      oval(g,lit('ffd9cb'),-.43,4.45,2.06,.17,.86,.08)
    })
    ear.position.set(s*4.17,3.21,.53)
    ears.push([s,ear])
  }
  mount(rig.body.t,869,g=>{
    oval(g,aqua,0,1.5,0,5.43,4.14,3.97,34)
    oval(g,cream,0,.76,2.76,3.67,3.36,1.66,30)
    for(const s of [-1,1])oval(g,ruby,s*1.31,2.52,4.43,1.63,.96,.56,25).rotation.z=s*.22
    oval(g,'ffbf43',0,2.27,5.24,.89,.89,.79,28)
    oval(g,'87332b',0,2.06,6.01,.141,.141,.054)
  })
  const halo=mount(head,869,g=>{
    for(const [j,color] of ['ff5879','ff9948','ffe651','88ef98','2bc6ff','9778ff'].entries()){
      const o=ring(g,lit(color,1.27),0,0,0,6.29+.347*j,.194,56);o.rotation.x=1.57
    }
  })
  return a=>{
    const f=a.f
    for(const {hand} of rig.upper)hand.palm.visible=f<871||f>=907
    for(const [o,frame] of layers){
      const end=o===bow?923:910
      o.visible=f>=frame&&f<end
      o.scale.setScalar(.02+.98*ease(frame-1,frame+3,f)+(o===hood?.02:.09)*peak(frame+1,frame+4,frame+8,f))
      if(o!==bow)o.scale.multiplyScalar(1-ease(905,910,f))
    }
    const p=ease(914,924,f)
    for(const [s,o] of ears)o.rotation.z=-s*(.48+.17*Math.sin((f-871)*.29+s*.9)+.96*peak(871,875,884,f)*(s>0?1:.28))
    bow.position.set(-5.18-p*22,3.34+Math.sin(f*.41)*.22+p*16,5.76)
    bow.rotation.z=.45+.21*Math.cos(f*.42)+p*7
    halo.position.set(0,6.59,-1.71)
    halo.rotation.set(.23,0,.23*Math.sin(f*.29))
  }
}
