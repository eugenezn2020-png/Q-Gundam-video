import * as T from 'three'
import {group,ball,disc,line,paint,block,c,sides} from './kit.js'

// Local ray hits keep trim and fasteners flush against the actual curved parts.
// Each relief is parented to the part it follows. The unmodified rig still owns
// the joint transforms, grip points, lens windows and contact patches.
const zAxis=new T.Vector3(0,0,1)
function surface(mesh,x,y,plane='z',side=1){
  const part=new T.Mesh(mesh.geometry,probe)
  const origin=plane==='x'?new T.Vector3(side*14,y,x):
    plane==='y'?new T.Vector3(x,14*side,y):new T.Vector3(x,y,14*side)
  const dir=new T.Vector3()
  dir[plane]=-side
  const hit=new T.Raycaster(origin,dir).intersectObject(part,false)[0]
  if(!hit)throw Error('No armour surface at '+[mesh.parent.name,x,y,plane,side])
  return {p:hit.point,n:(hit.normal||hit.face.normal).normalize()}
}
const probe=new T.MeshBasicMaterial({side:T.DoubleSide})
function pad(g,hit){
  const foot=group(g,'fitted relief')
  foot.position.copy(hit.p)
  foot.quaternion.setFromUnitVectors(zAxis,hit.n)
  return foot
}
function pin(g,x,y,z,r,m=c.rim){
  disc(g,c.coal,r*1.21,.07,x,y,z,'z',.018,16)
  ball(g,m,r,r,r*.63,x,y,z+.026)
}
function stud(g,x,y,z,r,m){
  disc(g,m,r,.64*r,x,y,z+.18*r,'z',r*.066,28)
}
function strip(g,mesh,m,points,r){
  const q=points.map(([x,y])=>surface(mesh,x,y).p.toArray())
  line(g,m,q,r)
  for(const v of [q[0],q[q.length-1]])ball(g,m,r,r,r,...v)
}
const select=(p,code)=>p.children.filter(o=>o.userData.finish?.mode===code)
const pearl=paint('#baffff',.18,.04,0,1.68)
const shellBlue=paint('#1abdf4',.16,.08,0,.87)
const brass=paint('#efab46',.27,.77,.32)
const strap=paint('#713a23',.68,.08,.57)
const cream=paint('#ffe3ad',.94,.01,.09)

// No shared mesh is moved or rescaled when the style is switched.
export function makeDetails(rig,spirit){
  const head=rig.face.head, roof=select(head,9)[0]
  const panels=[]
  const mount=(mesh,id)=>{
    const g=group(mesh,'finish '+id)
    g.visible=false
    panels.push({g,id})
    return g
  }
  const brows=head.children.filter(o=>o.userData.finish===c.white && o.geometry.type==='ExtrudeGeometry' &&
    o.geometry.parameters.shapes.getPoints().length>=8)
  for(const s of sides){
    const cheek=head.children.find(o=>o.name==='cheek' && o.position.x*s>0)
    const ear=head.children.find(o=>o.name==='ear hub' && o.position.x*s>0)
    const brow=brows.find(o=>o.geometry.parameters.shapes.getPoints()[1].x*s>0)
    const {cap,elbow}=rig.upper.find(o=>o.s===s)
    const shoulder=select(cap,s===1?6:8)[0]
    const foot=rig.lower.find(o=>o.s===s).foot
    const [toe,heel]=select(foot,10)
    const instep=foot.getObjectByName('instep')
    const browEdge=[[.36,1.48],[1.21,2.25],[2.22,2.49],[3.21,2.69],[3.95,2.91]].map(([x,y])=>[x*s,y])
    const jawEdge=[[.41,-1.61],[1.24,-1.29],[2.34,-.93],[3.32,-.57]].map(([x,y])=>[x*s,y])
    // Soft rolls, raised clay pellets and finger-pressed seams.
    {
      const g=mount(brow,3)
      strip(g,brow,c.white,browEdge,.306)
      const lip=mount(cheek.children[0],3)
      for(let i=0;i<3;i++){
        const x=(1.05+i*.81)*s, y=-.81+i*.347
        ball(lip,c.gap,.216,.515,.12,x,y,.103).rotation.z=s*.49
      }
      const jaw=mount(cheek.children[0],3)
      strip(jaw,cheek.children[0],cream,jawEdge,.177)
      const button=mount(ear,3)
      ball(button,c.white,.451,1.83,1.84,s*1.257,0,0)
      ball(button,c.blue,.432,1.16,1.15,s*1.471,0,0)
      ball(button,c.gold,.31,.591,.591,s*1.731,0,.027)
      const cuff=mount(elbow,3)
      ball(cuff,c.shade,1.825,.476,1.855,0,-2.82,0)
      const sole=mount(toe,3)
      ball(sole,c.red,3.36,1.541,3.61,0,3.061,1.687)
      const rib=mount(heel,3)
      ball(rib,c.red,3.305,2.018,2.676,0,3.76,-.994)
      const arch=mount(foot,3)
      ball(arch,c.tire,3.38,.493,4.32,0,1.895,.661)
      ball(cuff,c.white,1.909,1.86,1.89,0,-1.74,.038)
      for(const k of sides){
        const soleEdge=group(arch,'rolled clay edge')
        line(soleEdge,c.red,[[3.06*k,2.29,-2.47],[3.18*k,2.34,-.44],[3.36*k,2.359,1.75],
          [3.03*k,2.331,3.28],[2.476*k,2.33,4.057],[1.68*k,2.317,4.639],[0,2.278,4.912]],.181)
      }
      const shoe=mount(instep,3)
      ball(shoe,c.red,2.696,.71,1.19,0,.0,0)
      ball(shoe,c.gold,1.146,.578,.797,0,.57,0)
      const sleeve=mount(shoulder,3)
      ball(sleeve,c.white,2.201,2.123,2.061,0,-.11,-.085)
      ball(sleeve,c.shade,2.326,.367,2.235,0,-1.826,0)
      for(const x of [-1.3,-.72,.04,.62,1.3]){
        const q=pad(sleeve,surface(shoulder,x,-1.68))
        ball(q,cream,.199,.096,.103,0,-.052,.114)
      }
    }
    // Forged plate with a rolled brass edge and riveted leather binding.
    {
      const g=mount(brow,4)
      strip(g,brow,brass,browEdge,.148)
      // Raised cheek and brow trim share the same brass as the boot buckles.
      const boss=mount(ear,4)
      boss.rotation.y=s*Math.PI*.5
      disc(boss,c.iron,1.836,.363,0,0,1.412,'z',.14)
      disc(boss,brass,1.69,.132,0,0,1.589,'z',.049)
      disc(boss,c.navy,1.45,.182,0,0,1.703,'z',.061)
      for(let i=0;i<8;i++){
        const a=i*.785398
        pin(boss,1.258*Math.sin(a),1.258*Math.cos(a),1.804,.122)
      }
      ball(boss,brass,.791,.791,.393,0,0,1.766)
      for(const i of [1,3]){
        const [x,y]=browEdge[i]
        pin(pad(g,surface(brow,x,y+.334)),0,0,0,.115)
      }
      const jaw=mount(cheek.children[0],4)
      strip(jaw,cheek.children[0],brass,jawEdge,.157)
      for(const x of [.54,3.19])pin(pad(jaw,surface(cheek.children[0],x*s,-1.64+.339*x)),0,0,0,.13)
      const dome=mount(roof,4)
      const crownRim=[]
      for(let i=0;i<=14;i++){
        const hit=surface(roof,-3.97+i*.519,2.94,'x',s)
        crownRim.push(hit.p.toArray())
      }
      line(dome,brass,crownRim,.113)
      for(const x of [1.88,2.99,4.03,4.93,5.59]){
        pin(pad(dome,surface(roof,x*s,.684)),0,0,0,.144)
      }
      const band=mount(shoulder,4)
      const rimShape=group(band,'pauldron')
      // Swept flared lip under the identification mark.
      for(const [y,r,width,material] of [[-1.45,2.27,.27,brass],[-1.81,2.421,.48,c.iron],[-2.046,2.472,.164,brass]] as const){
        disc(rimShape,material,r,width,0,y,0,'y',.078)
      }
      for(let j=-3;j<=3;j++){
        const a=j*.447,u=group(rimShape,'stud',2.434*Math.sin(a),-1.81,2.434*Math.cos(a))
        u.rotation.y=a
        pin(u,0,0,0,.136)
      }
      const guard=mount(elbow,4)
      disc(guard,strap,1.975,1.04,0,-2.61,0,'y',.09)
      for(const j of [-1,1])disc(guard,brass,2.01,.172,0,-2.61+j*.474,0,'y',.038)
      for(let i=0;i<10;i++){
        const t=i*Math.PI/5,h=group(guard,'cuff rivet',1.977*Math.sin(t),-2.61,1.977*Math.cos(t))
        h.rotation.y=t;pin(h,0,0,0,.135)
      }
      const rim=mount(toe,4)
      const binding=mount(foot,4)
      for(const x of [-1,1]){
        const seam=[[-3.128,2.38,-.976],[-3.234,2.37,1.5],[-3.164,2.337,2.58],[-2.94,2.33,3.41],[-2.33,2.31,4.36],[-1.37,2.31,4.736],[0,2.31,4.83]]
        line(binding,brass,seam.map(([u,v,z])=>[u*x,v,z]),.126)
      }
      for(const i of [-2.68,-1.72,-.71,.71,1.72,2.68]){
        pin(pad(rim,surface(toe,i,2.688)),0,0,-.032,.137)
      }
      const buckle=mount(instep,4)
      block(buckle,strap,4.87,.43,1.886,0,.255,0,.119)
      for(const j of sides)pin(pad(buckle,{p:new T.Vector3(j*1.77,.466,0),n:new T.Vector3(0,1,0)}),0,0,0,.156)
    }
    // Moulded interlocking plates. Real bosses cast short contact shadows on
    // the sloped tiles, with enough negative space around the lenses and "01".
    {
      const g=mount(roof,5)
      const tiles=mount(brow,5)
      for(const [x,y] of [[1.434,2.58],[2.865,2.987]]){
        stud(pad(tiles,surface(brow,x*s,y)),0,0,0,.418,c.white)
      }
      const crest=mount(head,5)
      const barTop=group(crest,'top plate',s*2.29,4.155,.61)
      barTop.rotation.z=-s*.267
      block(barTop,c.white,2.41,.72,3.24,0,0,0,.068)
      for(const z of [-.804,.804]){
        disc(barTop,c.white,.517,.441,0,.511,z,'y',.04,26)
      }
      const gauntlet=mount(elbow,5)
      block(gauntlet,c.white,3.577,2.846,3.521,0,-1.722,0,.218)
      for(const j of [-.715,.715]){
        for(const k of sides)disc(gauntlet,c.white,.506,.421,1.871*k,-1.657+j,0,'x',.052,26)
        stud(gauntlet,j,-1.45,1.729,.501,c.white)
        if(s===-1)disc(gauntlet,c.white,.503,.44,j,-1.45,-1.872,'z',.05,26)
      }
      for(const x of [2.22,3.71,4.96]){
        stud(pad(g,surface(roof,x*s,2.54)),0,0,0,.481,c.white)
      }
      for(const z of [-2.61,-1.09,.49,2.11]){
        stud(pad(g,surface(roof,z,2.51,'x',s)),0,0,0,.466,c.white)
      }
      const j=mount(cheek.children[0],5)
      stud(j,3.31*s,.361,.09,.285,c.white)
      const side=mount(ear,5)
      const hub=group(side,'hub cap',1.37*s,0,0)
      hub.rotation.y=s*Math.PI*.5
      disc(hub,c.white,1.805,.493,0,0,0,'z',.056)
      for(const x of [-.679,.679])for(const y of [-.679,.679])stud(hub,x,y,.231,.434,c.white)
      const padTop=mount(shoulder,5)
      block(padTop,c.white,3.873,1.102,3.592,0,1.101,0,.112)
      block(padTop,c.white,4.143,1.618,3.449,0,-.225,0,.112)
      block(padTop,c.white,4.342,.71,3.854,0,-1.49,0,.094)
      for(const x of [-.872,.872])for(const z of [-.824,.824]){
        disc(padTop,c.white,.558,.437,x,1.812,z,'y',.042,26)
      }
      for(const y of [.546,-.925]){
        stud(pad(padTop,surface(shoulder,.48,y,'x',s)),0,0,0,.47,c.white)
      }
      const back=mount(heel,5)
      const tip=mount(foot,5)
      block(tip,c.red,5.743,1.303,2.003,0,2.757,3.894,.14)
      block(tip,c.red,4.824,.956,1.274,0,3.814,3.819,.14)
      for(const x of [-1.86,0,1.86])stud(tip,x,2.774,4.848,.526,c.red)
      block(tip,c.red,5.942,1.654,3.723,0,3.041,-1.471,.132)
      for(const z of [-1.92,-.61])for(const y of [2.69,4.058]){
        stud(pad(back,surface(heel,z,y,'x',s)),0,0,0,.49,c.red)
      }
      const panel=mount(instep,5)
      for(const x of [-1.756,1.756]){
        disc(panel,c.red,.488,.344,x,.479,0,'y',.044,26)
      }
      for(const k of sides){
        const sidePlate=foot.children.find(o=>o.name==='boot wing'&&o.position.x*k>0)
        const bar=mount(sidePlate,5)
        for(const z of [-.763,.763])disc(bar,c.red,.505,.538,k*.63,-.09,z,'x',.036)
      }
    }
    // A line of light organs follows the shell. Keep the dark pupil exposed.
    {
      const g=mount(brow,6)
      strip(g,brow,shellBlue,browEdge,.054)
      const jaw=mount(cheek.children[0],6)
      for(let j=0;j<5;j++){
        const x=.55+.628*j
        ball(pad(jaw,surface(cheek.children[0],x*s,-1.634+.346*x)),pearl,.085+.019*j,.09+.02*j,.071)
      }
      const side=mount(ear,6)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        ball(side,pearl,.15,.135,.135,1.325*s,1.607*Math.sin(a),1.607*Math.cos(a))
      }
      const leg=mount(toe,6)
      for(let j=-4;j<=4;j++){
        const x=.681*j
        ball(pad(leg,surface(toe,x,2.615+.044*x*x)),pearl,.108,.104,.06)
      }
    }
  }
  const door=rig.body.door
  ball(mount(door,3),c.red,1.13,1.266,.49,0,1.254,.361)
  const badge=mount(door,4)
  for(const s of sides){
    line(badge,brass,[[0,1.886,.49],[s*.46,1.397,.49],[s*.767,1.12,.49]],.124)
  }
  pin(badge,0,.858,.495,.133)
  stud(mount(door,5),0,1.27,.454,.62,c.red)
  const shell=mount(spirit.body,6)
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=(.78+.19*i)*s,y=-.158+.105*i
      ball(shell,pearl,.069,.069,.067,x,y,1.269*Math.sqrt(1.-(x/1.5)**2-(y/1.31)**2))
    }
  }
  const light=mount(door,6)
  ball(light,pearl,.213,.213,.116,0,1.31,.458)
  const tiny=mount(spirit.body,3)
  for(const s of sides)ball(tiny,c.red,.234,.139,.117,s*.944,-.127,.977)
  const top=mount(spirit.body,5)
  disc(top,c.blue,.53,.481,0,1.378,0,'y',.035,28)
  // Use a separate seed range so these meshes never change the set's texture seeds.
  let seed=60000
  for(const {g} of panels)g.traverse(o=>{if(o.isMesh)o.userData.detailSeed=seed++})
  return id=>{for(const p of panels)p.g.visible=p.id===id}
}
