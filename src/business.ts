import {WorldLayer,T,mat,group,box,oval,rod,ring,cord,lit,leaf} from './layer.js'
import {village,fort,giant,helmet} from './fables.js'
import {brickCity,brick,car,paper} from './city.js'
import {lagoon,fish} from './ocean.js'
import {garden} from './garden.js'
import {dough} from './regenShot.js'
import {V,world,peak,clamp,ease,key} from './drives.js'
import {rng} from './kit.js'
import {autumn} from './cinema.js'
import {station} from './erase.js'
import {workshop} from './workshop.js'

export function scenery(stage,id){
  const w=new WorldLayer(stage,id,0,{})
  w.track=true
  if(id===8)workshop(w)
  else [null,garden,null,village,fort,brickCity,lagoon,paper][id](w)
  if(id===7)station(w)
  w.bake()
  w.root.visible=false
  return w
}
export function slide(w,f){
  let d=0
  switch(w.id){
    case 1:d=key(f,420,-5,445,-3,493,-7,530,2,561,-3,628,0,661,0,685,-6,734,-5,819,-4,910,-6,990,-7,1027,9,1060,11);break
    case 3:d=3.45+.33*(f-180);break
    case 4:d=.49*(f-209);break
    case 5:d=.48*(f-273);break
    case 6:d=.29*(f-335);break
    case 7:d=-5*(1-ease(359,391,f));break
  }
  w.near.position.set(-d*.78,w.id===1?-4.74:w.id===6?-1:-.8,0)
  w.action.position.x=-d;w.middle.position.x=-d*.48;w.far.position.x=-d*.27
  if(w.id===1&&f>=990&&f<1230){
    const lift=key(f,990,0,1025,3,1061,8,1146,8,1147,-10,1199,-9)
    w.far.position.y=lift
    w.middle.position.y=lift
    // Cut above the low viaduct at S19. No orphaned strands against the sky.
    if(f>=1026){
      w.middle.position.y=-98
      w.near.position.y=-54
    }
    w.action.position.y=key(f,990,0,1020,0,1030,-8,1146,-8,1147,-21,1199,-21)
  }else w.middle.position.y=w.far.position.y=w.action.position.y=0
}

function blasts(A,f){
  for(const [start,cx,top,z,size] of [[606,20,16,-7,11],[617,-20,14,-5,14],[662,-6,8,-19,23]]){
    const age=f-start
    if(age<0||age>68)continue
    const q=age/68,grow=clamp(age/11)**.47
    const r=rng(7031+start),base=size*(.21+.79*grow)*(1-(start===662?.986:.89)*ease(start===662?.37:.69,1,q))
    const g=group(A,'heated plume',cx,top*(.34+.89*grow)+q*8,z)
    for(let j=0;j<68;j++){
      const theta=r()*6.283+q*.74
      const dist=r()**.42
      let h=(r()-.42)*1.24
      const x=Math.cos(theta)*dist,y=Math.sin(theta)*dist*.93+h
      const tz=.54*r()-.54*dist
      const smoke=(j%5===0||y>1.1||q>.6+r()*.3)
      const color=smoke?mat(j%2?'451f26':'823522',0,.85,0,.09):mat(j%4===0?'ffce52':j%3===0?'ff5009':'ff7c0c',15,.94,.01,.41)
      const R=base*(.18+r()*.32)
      oval(g,color,base*x,base*y,Math.min(base*tz,-9-z-R*.74),R,R*(.89+.29*r()),R*.74,15)
    }
    for(let j=0;j<42;j++){
      const a=r()*6.28,rr=base*(1.23+r()*1.45),x=rr*Math.cos(a),y=rr*Math.sin(a)-q*q*8
      rod(g,lit(j%2?'ffe24b':'ff6923',2.51),[x,y,2],[x*1.18,y*1.18,2],r()*.153+.045,.008,5)
    }
  }
}

export function business(w,a,id){
  const {action:A,range:R}=w,{f,pet,eyes,rig,feet,head,spirit}=a
  const K=(...k)=>key(f,...k),P=(a,b,c)=>peak(a,b,c,f),E=(a,b)=>ease(a,b,f)
  if(id===3)dough(w,a)
  if(id===4){
    const one=K(180,21,191,6,196,0,209,0,230,28)
    const two=K(180,29,199,22,207,15,216,0,232,0,251,15)
    giant(A,-28-(f-196)*.37,one,-7.3,1.19,.018*one,.14)
    giant(A,27-(f-216)*.37,two,-10.3,1.23,-.013*two,2.84)
    const rise=E(196,207),spin=P(196,201,207)
    const cap=helmet(A,V(-16,1.4,4.5).lerp(pet,rise))
    cap.scale.setScalar(1.57-.28*E(205,211))
    cap.position.y+=spin*14.3-.85*P(205,208,216)+.73*P(211,217,223)
    cap.position.z+=.48
    cap.rotation.x=-.23*P(202,210,218)
    cap.rotation.z+=6.28*rise+.12*Math.cos(f*.57)+.48*P(223,228,236)
    for(const [x,u] of [[-14,196],[16,216]]){
      for(let j=0;j<35;j++){
        const phase=clamp((f-u)/(11+R(0,13)))
        const d=phase*R(-9,9)
        oval(A,'724032',x+d,.12+phase*(1-phase)*R(6,37),R(-2,6),R(.08,.39),R(.08,.34),.21,6)
      }
    }
  }
  if(id===5){
    const colors=['f04d30','ffaf21','1979de','14c29c']
    let prev=feet[0][0].clone().setY(1.35)
    const detach=E(275,295)
    for(let j=0;j<3;j++){
      const k=E(248+6*j,253+6*j)
      const angle=.16+.4*Math.sin(f*.18-j*.81)+detach*.74
      const x=prev.x-(j?8.53:6.7)*Math.cos(angle)-(j?0:18*detach)
      const z=prev.z+(j?8.53:6.7)*Math.sin(angle)
      if(k>0){
        if(j||f<280)rod(A,'ffb52b',[x,1.37,z],prev.toArray(),.221)
        const wagon=car(w,x,z,angle,colors[j],colors[j+1])
        wagon.scale.setScalar(k*1.39);wagon.position.y=5.28*Math.sin(k*Math.PI)+P(273+j,280+j,289+j)*(3+j*1.23)
        wagon.rotation.z=.38*(1-k)+1.08*P(274+j,281+j,292+j)
      }
      prev.set(x,1.32,z)
    }
    for(let j=0;j<17;j++){
      const u=clamp((f-278-j*.24)/16)
      if(u<=0||u>=1)continue
      const b=brick(A,colors[j%4],-u*R(4,18),.5+u*(1-u)*R(15,53),R(1,7),1,1,.79,R(.47,1.21))
      b.rotation.set(j+u*4,u*9,j-u*6)
    }
  }
  if(id===6){
    const p=eyes.clone().add(V(K(300,32,310,12.8,316,4.4,321,6.41,326,4.31,336,-7.54,342,-5,350,4.8,363,17),K(300,2,316,.28,323,-.25,336,-.3,343,2,353,2.5,366,10),4.5))
    const bubble=pet.clone().add(V(-.38+E(337,366)*6.29,.07+E(337,365)*9.49,3.8))
    p.lerp(bubble.clone().add(V(-4.52,-1.1,1)),E(341,354))
    a.fish=p
    fish(w,A,p.x,p.y,p.z,1.38-.51*P(335,338,342),f<338?-1:1,.22*Math.sin(f*.28)+E(345,360)*.48)
    a.bubble=bubble
    fish(w,A,-41+E(305,325)*85,6+3*Math.cos(f*.28),22,1.61,1,.24,false)
  }
  if(f>=374&&f<=475)for(const [j,row] of feet.entries()){
    const b=row[0],v=E(374,392)
    for(let k=0;k<7;k++){
      const z=b.z+k*.143-.4
      const x=b.x-32*v
      cord(A,id===7?'24212a':'734838',[[x,.08,z+4.18],[x*.47,.07,z+1.38],[b.x,.08,z]],.08*v+.012,4)
    }
  }
  if(id!==1)return
  if(f>=606&&f<=730)blasts(A,f)
  if(f>=990&&f<=1026){
    for(let j=0;j<4;j++)box(A,'bc9065',4+j*3,.28*j,0,2.96,.8+j*.41,13,.15)
  }
  if(f>=513&&f<556){
    autumn(A,head,f)
  }
}
