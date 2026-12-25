import {V,key,ease,peak,rot,world,arm,clamp} from './drives.js'
import {box,mat,group,rod,oval,ring,cord,lit} from './layer.js'

// One world-space switch per cap. The same plunger moves the cap, the fingertip
// constraint and the legend. n is the normal to the tilted switch plate.
export const deletes=[1064,1070,1075,1079,1083,1087],keys=[1091,1100,1109,1118]
const xs=[-7.34,-3.94,-2.0,-.06,1.88,3.82,7.22]
const hits=[...deletes,...keys,1139],columns=[0,0,0,0,0,0,1,3,2,4,6]
const angle=.505, q=rot(angle*180/Math.PI),n=V(0,1,0).applyQuaternion(q)
const at=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(V(0,31.58,6.64))
export function strike(f){
  const K=(...p)=>key(f,...p),E=(a,b)=>ease(a,b,f)
  const strokes=hits.map((v,j)=>peak(v-(j<6?1.32:2),v,v+(j<6?1.77:3.1),f))
  const release=E(1141,1147)
  const caps=xs.map((x,i)=>{
    const pressure=Math.max(...strokes.map((s,j)=>columns[j]===i?s:0))
    return {x,pressure,depth:-.61*pressure,center:at(x,-.61*pressure,0)}
  })
  let lift=0
  for(let j=0;j<10;j++){
    const v=hits[j],prev=hits[j-1]||1057
    if(f>prev&&f<=v)lift=Math.sin(Math.PI*(f-prev)/(v-prev))**1.28*(j<6?2.85-(j*.16):2.83)
  }
  const xx=K(1087,xs[0],1091,xs[1],1100,xs[3],1109,xs[2],1118,xs[4],1126,-3.7,1138,-4.9)
  const pressure=Math.max(...strokes.slice(0,10))
  // The key bottoms out before the torso finishes following the fingertip.
  const weight=Math.max(...hits.slice(0,10).map(t=>peak(t-2.3,t+.58,t+3.06,f)))
  const left=caps[6].center.clone().addScaledVector(n,K(1060,.98,1090,.43,1119,.52,1130,6.55,1134,5.96,1139,0,1145,1.25))
  left.x+=K(1119,0,1131,1.47,1139,0)
  const right=at(xx,-.61*pressure,-.23)
  right.y+=lift+K(1052,1,1061,0,1118,0,1125,2.43,1139,.43)
  right.x-=.21*lift
  right.z-=.12*lift
  right.lerp(V(-6.32,28.15,4.35),release);left.lerp(V(7.39,29.5,3.33),release)
  return {caps,right,left,lift,pressure,weight}
}
// Use the last segment of the index as the effector, not the palm socket.
export function tapHand(a,t,dest,isRight){
  const s=a.s, inv=t.getWorldQuaternion(rot()).invert()
  a.hand.set(isRight?'point':'fist')
  const pad=isRight?a.hand.palm.getObjectByName('finger 0').getObjectByName('tip'):a.hand.palm.getObjectByName('finger 1')
  const offset=isRight?V(0,-.694,0):V(0,-.46,0)
  const orient=isRight?rot(8,17,-12):rot(-9,-16,-7)
  const local=a.wrist.worldToLocal(pad.localToWorld(offset.clone())).applyQuaternion(orient)
  const goal=t.worldToLocal(dest.clone().sub(local))
  const axis=goal.clone().sub(a.shoulder.position)
  const slide=Math.max(0,axis.length()-6.41)
  a.shoulder.position.addScaledVector(axis.normalize(),slide)
  arm(a,goal,inv.multiply(orient),V(s,-.82,-.7),isRight?'point':'fist')
  return pad.localToWorld(offset)
}
export function keyboard(w,a){
  const {f,keyboard:k}=a
  if(f<1052||f>1146)return
  const board=group(w.action,'ceramic keybed',0,31.58-8*(1-ease(1052,1060,f)+ease(1140,1147,f)),6.64)
  board.quaternion.copy(q)
  const enamel=mat('1d4754',0,.23,.31),gilt=mat('efa956',0,.29,.62),rim=mat('ffda86',0,.21,.44)
  const dark='122335',cream='fff4d4'
  box(board,dark,0,-2,.93,23.8,1.98,6.19,.53)
  box(board,gilt,0,-1.71,.93,23.84,.22,6.24,.1)
  box(board,enamel,0,-1.41,.93,23.7,.72,6.1,.27)
  box(board,dark,0,-1.07,.97,20.4,.27,5.16,.126)
  for(let s of [-1,1]){
    box(board,rim,s*11.55,-1.14,1,.21,.19,4.66,.09)
    for(let z of [-1.22,3.21]){
      rod(board,gilt,[10.88*s,-1.09,z],[10.88*s,-.94,z],.31,.26,20)
      box(board,dark,10.88*s,-.931,z,.37,.02,.066).rotation.y=.72
    }
    for(let j=0;j<3;j++)box(board,lit('78fff3',1.6),10.85*s,-1.01,.43+j*.49,.43,.12,.19,.051)
  }
  function cap(x,z,y,b,h,c,d,pressed){
    const g=group(board,'keycap',x,y,z)
    box(g,pressed?lit('ffbe3b',1.7):dark,0,-.91,0,b+.16,.29,h+.07,.13)
    box(g,d,0,-.57,0,b,.94,h,.22)
    box(g,c,0,-.25,0,b-.13,.49,h-.14,.205)
    box(g,pressed?'ff7434':c,0,-.062,0,b-.39,.116,h-.37,.052)
    return g
  }
  k.caps.forEach(({x,pressure:p,depth:y},i)=>{
    const hot=p>.51,mod=i===0||i===6
    const g=cap(x,0,y,mod?4.41:1.78,2.73,hot?'ff9a29':!i?'fc5942':i===6?'34d4bc':cream,!i?'a42322':i===6?'12756e':'b8875f',hot)
    const stroke=(pts,size=.084,c=dark)=>{
      for(let j=1;j<pts.length;j++)rod(g,c,[pts[j-1][0],.026,pts[j-1][1]],[pts[j][0],.026,pts[j][1]],size,size,9)
    }
    if(!i){
      stroke([[-1.41,0],[-.69,-.77],[1.24,-.77],[1.24,.77],[-.69,.77],[-1.41,0]],.107,cream)
      for(let s of [-1,1])stroke([[-.22,s*.425],[.69,-s*.425]],.116,cream)
    }else if(i===6){
      stroke([[1.19,-.83],[1.19,.19],[-1.22,.19]],.147)
      stroke([[-.49,-.53],[-1.27,.19],[-.49,.87]],.145)
    }else{
      stroke([[-.39,.56],[.39,.56]],.055,'906447')
      if(i===4){stroke([[0,-.74],[0,.04]],.101);oval(g,dark,0,.04,.31,.104)}
      else for(let j=0;j<i;j++)box(g,enamel,(j-(i-1)*.5)*.27,.023,-.24,.142,.063,.54,.03)
    }
  })
  for(const [x,b] of [[-8.87,1.57],[-7.09,1.57],[-5.29,1.57],[0,8.64],[5.29,1.57],[7.09,1.57],[8.87,1.57]]){
    const g=cap(x,2.55,-.32,b,1.56,x?'91c6bf':cream,'346573',false)
    box(g,enamel,0,0,0,x?.41:4.63,.089,.132,.04)
  }
}
