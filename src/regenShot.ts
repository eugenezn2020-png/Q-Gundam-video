import {play,frame,finish,debris} from './polish.js'
import * as T from 'three'
import {createRig} from './rig.js'
import {makeSprite} from './sprite.js'
import {makeDetails} from './finishDetails.js'
import {WorldLayer,group,lit,oval,cord,rod,ring,box} from './layer.js'
import {V,clamp,peak,ease,mix,world,key} from './drives.js'
import {lighting} from './worlds.js'
import {garden} from './garden.js'
import {tokyo,petal,star} from './city.js'
import {village} from './fables.js'
import {acting,road,camera} from './regenPose.js'
import {RegenTransition} from './regen.js'

function set(stage,id){
  const w=new WorldLayer(stage,id,0,{})
  w.track=true
  ;[garden,tokyo,village][id-1](w)
  w.bake()
  if(id===2){
    const pavement=w.action.clone()
    pavement.position.x=91
    const previous=w.action.clone();previous.position.x=-91
    w.action.add(pavement,previous)
  }
  w.root.visible=false
  return w
}
function move(w,t,travel,q=null){
  const d=travel+(q?.road||0)-road([42,93,137][w.id-1])+.013*Math.max(0,30-t)**2
  w.action.position.x=-d
  w.middle.position.x=-d*[.62,.39,.61][w.id-1]
  w.far.position.x=-d*.231
  w.near.position.x=-d*(w.id===1?.46:1.03)
  if(w.id===1)w.near.position.y=-.816-1.98*ease(51,59,t)
  if(w.id===2)w.middle.position.x=-d*.218
}
function embers(w,a){
  const {action:A,range:R,pick:C}=w,{t,feet,pet}=a
  const shine=peak(48,51,58,t)
  for(let k=-1;k<=1;k++){
    const x=pet.x+.14+k*.55
    if(shine>.08)rod(A,lit('ffd44b',2.6),[x,pet.y+2.57,pet.z],[x+.41*k*shine,pet.y+2.57+shine*(k?.97:1.48),pet.z],.102,.044,7)
  }
  const heel=feet[0][1]
  for(let j=0;j<63;j++){
    const q=(R(0,1)+t*.157)%1
    const x=heel.x+.2-q*6,h=R(.22,1.47)*q*(1-q)*6,z=heel.z+R(-.53,.37)
    const m=lit(C(['ff9c44','ffdd72','fff385']),2.8)
    if(heel.y<2.4||j<22)rod(A,m,[x,.09+h,z],[x+.76,.1+h*.78,z],(.052-.031*q),.009,5)
  }
}
function petalCatch(w,a){
  const {action:A,near:N,range:R,pick:C}=w,{t,leftEye,pet,spirit}=a
  const tones=['ff81a4','ffb6d0','ffe3da','ff6599']
  for(let i=0;i<118;i++){
    const x=((R(0,83)-t*.38+83)%83)-41,y=(R(0,38)-t*.159+38)%38,z=R(-16,14)
    const g=petal(A,lit(C(tones),1.19),x,y,z>2&&y>6?-8:z,R(.158,.73),R(-3,3)+t*.112,R(-1.41,1.37)+t*.032)
    if(z>2)g.position.z=-8
  }
  for(let i=0;i<16;i++){
    const x=(R(0,69)-t*.803+138)%69-34
    const g=petal(N,lit(C(tones),1.1),x,R(.3,33)-.083*(t-85),R(18,28),R(.3,1.06),R(-3,3)-t*.14,R(-1.26,1.26)+t*.064)
    if(i%2===0)g.position.y=R(-2,5)
  }
  const lift=ease(88,97,t),land=ease(68,76,t),off=ease(114,127,t)
  const anchor=leftEye.clone().add(V(.18,.11,1.86))
  const hand=world(spirit.paws[1].children[1])
  const aim=hand.clone().add(V(-.66,4.94,.21))
  anchor.lerp(aim,lift)
  anchor.x+=30*(1-land)+off*17
  anchor.y+=11*(1-land)+off*17+.24*Math.sin(.45*t)
  anchor.z+=3.18*(1-land)
  const b=petal(A,lit('ff4290',1.24),anchor.x,anchor.y,anchor.z,3.22,
    mix(-.69,-1.57,lift)-3.5*(1-land)+.081*Math.cos(.38*t)+off*1.63,.23-.18*lift)
  b.scale.x=mix(3.22,2.14,lift)
  if(a.board)b.scale.multiplyScalar(1+.23*ease(68,77,t)*(1-ease(103,117,t)))
  cord(b,'fff1ce',[[-.06,-.88,.061],[-.49,-.25,.061],[-.59,.36,.061],[-.43,.74,.061],[-.28,.9,.061]],.037)
  for(let k=-1;k<=1;k++)cord(b,'ffe7cc',[[0,-.92,.065],[k*.18,-.01,.065],[k*.37,.56,.065]],.026)
  if(t>=88&&t<118){
    const start=anchor.clone().lerp(hand,clamp(ease(87,92,t)-off*3.61))
    rod(A,'842452',start.toArray(),anchor.toArray(),.113,.074)
  }
  for(let i=0;i<10;i++){
    const d=(R(0,1)+t*.046)%1,x=pet.x+(2.27+d*3.83)*(i%3===1?-1:1),y=pet.y+R(.47,4.48)
    if(t>=90)star(A,x,y,pet.z+.25,.58*Math.sin(d*Math.PI)*ease(90,95,t))
  }
}
export function dough(w,a){
  const {action:A,range:R}=w,{feet,head,t,pet}=a
  const heel=feet[0][0]
  if(t<152)for(const end of feet[0].filter((_,i)=>i!==1)){
    const {x,y,z}=end,base=x-1.91
    oval(A,'ba6543',base,0,z,2.54,.46,1.61,18)
    for(let j=-1;j<3;j++){
      const d=j*.39
      cord(A,'bf7044',[[base-.4,.06,z+d],[base+.41,y*.26,z+d],[x-.48,y*.62,z+.8*d],[x,y-.58,z+d]],.46-.16*ease(137,151,t),9)
    }
  }
  for(const end of [heel,feet[1][0]]){
    cord(A,'874529',[[-45,0,end.z+3],[-20,0,end.z+.66],[end.x-.39,0,end.z]],.146)
    for(let j=0;j<16;j++)oval(A,'c27a47',end.x-j*1.4,.041,end.z+j*.06,.29,.15,.59)
  }
  function mark(pt,s,spin){
    const g=group(A,'print',...pt.toArray());g.scale.setScalar(s);g.rotation.z=spin
    oval(g,'bc6435',0,0,0,1.08,.926,.31,24)
    ring(g,'804031',0,0,.226,.594,.117)
    oval(g,'d78b4c',0,0,.335,.25,.25,.09)
    for(let j=-1;j<=1;j++)box(g,'904023',j*.31,-.756,.227,.119,.39,.12,.051)
  }
  const end=head.localToWorld(V(-2.21,3.144,5.36))
  const rise=ease(146,156,t),arc=Math.sin(rise*Math.PI)
  const p=heel.clone().lerp(end,rise).add(V(-6*arc,8*arc,7*arc))
  if(t>=148)mark(p,a.board?1.46+.53*peak(152,156,162,t):.894,.35+(rise-1)*5)
  if(t>=162)mark(pet.clone().add(V(-.26,.963,1.1)),(a.board?.76:.501)*ease(160,166,t),.35)
  for(let i=0;i<32;i++){
    const u=R(0,1),k=clamp((t-146-u*6)/17)
    if(k>0&&k<1)oval(A,'c47544',heel.x+R(-5,4)*k,.1+Math.sin(k*Math.PI)*R(1,9),heel.z+R(-1,3),R(.061,.283))
  }
}

export function createReel(studio){
  const stage=studio.world,rig=createRig(stage),spirit=makeSprite(stage)
  studio.prepare()
  const details=makeDetails(rig,spirit),pose=acting(rig,spirit)
  const sets=[],regen=new RegenTransition()
  function render(opts){
    const {regen:f,w=960,h=540,ss=1,res=1280,samples=24}=opts
    const a=pose(f,opts.offset||0,opts.board!==undefined)
    const Q=play(a,opts)
    const {eyes,pet,t,travel,feet}=a
    let {span,lens,cy,target,roll}=camera(t)
    let cx=0
    if(opts.board!==undefined){
      a.board=true
      const E=(l,b)=>ease(l,b,t),K=(...p)=>key(t,...p)
      const mime=E(5,22)*(1-E(45,60)),slap=E(67,77)*(1-E(106,121))
      const sticky=E(127,134)*(1-E(143,153)),stamp=E(147,156)*(1-E(170,180))
      const close=mime+slap+stamp
      cx=2.38*mime+3.48*slap-3.14*sticky+2.21*stamp
      span-=13.9*mime+15.48*slap+13.7*sticky+18.04*stamp
      target=mix(target,K(0,17.2,42,16.7,79,18.6,103,18.8,142,15,156,19.07,178,18.7),close)
      target=mix(target,8.57,sticky)
      cy=mix(cy,target+1.4,close*.82+sticky*.87)
      if(t>=130&&t<154){
        const stuck=peak(130,144,154,t)
        rig.lower[0].hip.rotation.x+=stuck*.43
        rig.lower[0].knee.rotation.x+=stuck*.4
        rig.root.updateMatrixWorld(true)
        a.feet[0]=rig.lower[0].rollers.map(world)
      }
    }
    if(Q){
      const c={at:[cx,target,0],cam:[cx,cy,lens],roll,span}
      frame(c,Q);cx=c.at[0];target=c.at[1];cy=c.cam[1];roll=c.roll;span=c.span
    }
    const id=f<60?1:f<120?2:3,step=f-(id-1)*60
    const width=Math.round(w*ss),height=Math.round(h*ss)
    const draw=(i,pass=null)=>{
      const w=sets[i]??(sets[i]=set(stage,i))
      w.root.visible=true
      move(w,t,travel,Q)
      details(i)
      const props=new WorldLayer(stage,i,t,a)
      ;[embers,petalCatch,dough][i-1](props,a)
      debris(props,a,Q)
      props.bake(0)
      const [key,rim,keyTint,skyFill,edgeTint,soft,blur]=lighting[i-1]
      const worldShot={id:i,tyres:feet.flat(),key,rim,keyTint,skyFill,edgeTint,soft,lens,cam:[cx,cy,lens],blur,phase:t-(i-1)*60,roll,pass}
      finish(worldShot,Q)
      studio.render({w:width,h:height,span,at:[cx,target,0],worldShot,radius:36,
        floor:false,res,samples,focus:eyes.toArray(),bounce:pet.toArray(),raw:true})
      w.root.visible=false
      props.remove()
    }
    if(step<8&&id>1){
      const [old,next]=regen.prepare(width,height)
      draw(id-1,old);draw(id,next)
      const p=world(rig.body.t).project(studio.lens)
      regen.resolve(studio,step,new T.Vector2(.5+.5*p.x,.51+.5*p.y),id===2?new T.Vector2(1,0):new T.Vector2(0,-1),2801+id*377,opts.mask)
    }else draw(id)
    const xy=q=>q.clone().project(studio.lens).toArray().slice(0,2)
    const tips=rig.face.wings.map((wing,i)=>xy(wing.getObjectByName('gold blade').localToWorld(V((i?1:-1)*6.6,0,0))))
    window.frameData={tips,f,t,step,id,screen:xy(eyes),pet:xy(pet),feet:feet.flat().map(p=>[p.y-1.012,...xy(p)]),
      wings:a.wings,glitch:a.glitch,hand:xy(a.hand)}
    const src=studio.gl.domElement
    if(opts.composite){
      const g=opts.composite;g.globalAlpha=opts.weight;g.drawImage(src,0,0,w,h);return
    }
    if(ss===1)return src.toDataURL()
    const dst=document.createElement('canvas');dst.width=w;dst.height=h
    const ctx=dst.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,w,h)
    return opts.canvas ? dst : dst.toDataURL()
  }
  function expose(opts){
    const f=opts.regen
    if(!opts.shutter||!((f>=44&&f<=54)||(f>=70&&f<=77)||(f>=83&&f<=99)||(f>=115&&f<=119)))return render(opts)
    // Short exposure on the fast reaches. The transition and stop-motion clocks
    // stay discrete; at no point is a frame blended across a world boundary.
    const sheet=document.createElement('canvas')
    sheet.width=opts.w;sheet.height=opts.h
    const composite=sheet.getContext('2d');composite.imageSmoothingQuality='high'
    let count=0
    for(const offset of [-.16,-.08,.16,.08,0])render({...opts,offset,composite,weight:1/++count,samples:Math.max(12,Math.ceil(opts.samples*.55))})
    return opts.canvas ? sheet : sheet.toDataURL()
  }
  expose.hide=()=>{rig.root.visible=spirit.root.visible=false}
  return expose
}
