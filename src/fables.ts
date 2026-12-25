import {T,group,mat,lit,V,box,oval,rod,ring,cord,sheet,leaf,shape} from './layer.js'
const butter='ffdf99'
const cream='ffedc7'
const cocoa='703f35'
const clay=(m)=>mat(m,12,.76)
function bun(g,m,x,y,z,w,h,d){
  const geo=new T.SphereGeometry(1,30,21),a=geo.attributes.position
  for(let i=0;i<a.count;i++){
    const v=V().fromBufferAttribute(a,i)
    v.multiplyScalar(1+.029*Math.sin(v.y*6+x)*Math.cos(v.x*6)*Math.sin(v.z*5)+.019*Math.sin(9*v.x+v.y*5+z))
    a.setXYZ(i,w*v.x,h*v.y,d*v.z)
  }
  geo.computeVertexNormals();return shape(g,geo,clay(m),x,y,z)
}
function cottage(w,p,x,z,yaw,s,color){
  const g=group(p,'hand pinched cottage',x,0,z)
  g.scale.setScalar(s);g.rotation.y=yaw
  bun(g,'efd392',0,5.3,0,7.8,7.5,6)
  box(g,'e2aa62',0,2.14,0,14.78,5.7,10.18,2.42)
  const roof=group(g,'sugar roof')
  roof.rotation.z=.067*Math.sin(x)
  bun(roof,color,0,10.68,0,9.36,3.39,7.84)
  bun(roof,color,.17,12,0,6.59,4.73,5.21)
  for(let i=0;i<16;i++){
    const a=2*Math.PI*i/16
    oval(roof,color,8.33*Math.cos(a),9.98+.39*Math.sin(3*a),6.54*Math.sin(a),1.85,w.range(1.25,1.95),1.4)
  }
  for(let i=0;i<13;i++)oval(roof,butter,w.range(-6,6),w.range(11.3,14.7),w.range(2,5.82),.49,.348,.415)
  box(g,cocoa,4.74,14,-1,2.47,6,2.8,.557).rotation.z=-.085
  box(g,'c97a52',5.08,16.98,-1,3.68,1.34,3.4,.478)
  for(let i=0;i<5;i++)bun(g,'ffefd8',5+i*.92,18.77+i*2.54,-1,1.03+i*.256,1.11+i*.288,1.26)
  box(g,cocoa,-1,2.64,5.55,4.32,6.24,1.51,.74)
  oval(g,cocoa,-1,5.53,5.49,2.15,2.26,.81)
  box(g,'32a699',-1,2.69,6.02,3.5,5.66,1.16,.53)
  oval(g,'32a699',-1,5.21,6.04,1.71,1.93,.56)
  oval(g,butter,.12,3.21,6.68,.34)
  for(let k of [-1,1]){
    const p=group(g,'window',4.55*k,5.25,4.62);p.rotation.y=.463*k
    ring(p,cocoa,0,0,.27,1.37,.251)
    oval(p,lit('ffce5c',1.37),0,0,.11,1.37,1.37,.23)
    for(let j=0;j<2;j++)box(p,'aa5332',0,0,.45,.196,2.72,.235,.083).rotation.z=j*1.57
  }
}
function flower(w,p,x,z,s){
  const m=w.pick(['ff725b','e04e61','ffb621','fff7d1','fb95a3'])
  const a=group(p,'button bloom',x,0,z)
  a.scale.setScalar(s);a.rotation.z=w.range(-.44,.44)
  rod(a,'559445',[0,0,0],[0,3.4,0],.128)
  for(let k of [-1,1])oval(a,'82b940',k*.48,1.06,0,.363,.85,.378).rotation.z=-k*.96
  for(let i=0;i<6;i++){
    const t=i*1.047
    oval(a,m,Math.sin(t)*.576,3.27+Math.cos(t)*.576,0,.42,.526,.341).rotation.z=-t
  }
  oval(a,clay('ffbb21'),0,3.27,.28,.483,.486,.31)
}
export function village(w){
  const {range:R,pick:C,near:N,action:A,middle:M,far:F,actors:{feet,head,pet}}=w
  const dough='bf734a'
  box(A,clay('d2925a'),0,-2,0,90,3.93,65,.88)
  for(let i=0;i<64;i++){
    const x=R(-34,34),z=R(-13,16)
    if(z<-5||Math.abs(x)>16||z>9)bun(A,C(['bd754e','e9af6b','eca863','c77953']),x,-.134,z,R(.48,2.24),R(.15,.33),R(.49,1.39))
  }
  for(let i=-10;i<=11;i++)bun(M,C(['99bb47','79ad4b','a6b741']),i*4.3,.14,-10,4.6,R(1.1,2.75),5)
  for(let j=0;j<32;j++)bun(F,C(['80b451','a5c86f','859d56','729d66']),R(-84,84),-2,R(-101,-58),R(7,16),R(8,36),R(8,15))
  for(let j=0;j<14;j++)bun(F,'fff6d9',R(-76,76),R(36,52),-69,R(4,13),R(1,4),4)
  cottage(w,M,-27,-18,.36,1.49,'c94c38')
  cottage(w,M,26,-15,-.29,1.46,'329e9a')
  cottage(w,M,13.7,-42,.31,1.036,'eb7144')
  for(let x of [-36,-15,15,38]){
    let z=R(-17,-11)
    rod(M,cocoa,[x,0,z],[x,14,z],.84,.61)
    bun(M,'78a735',x,14,z,3.77,8.42,4.29)
    for(let j=0;j<6;j++)oval(M,'e96631',x+R(-2,2),R(11,17),z+3.61,.64)
  }
  for(let i=0;i<19;i++){
    const x=3.7*i-33
    box(M,'fae8b6',x,3.56,-12,.9,6.85,1.29,.44).rotation.z=R(-.092,.092)
  }
  box(M,'f4d493',0,4.12,-12.4,78,.95,1.1,.437)
  for(let i=0;i<52;i++)flower(w,M,R(-36,36),R(-10,-6),R(.52,1.46))
  for(let s of [-1,1]){
    for(let j=0;j<10;j++){
      const x=s*R(16,27),z=R(6,17)
      bun(N,C(['8eb13a','619d40','9bb342']),x,.18,z,R(1.67,3.1),R(.7,2.3),1.89)
      flower(w,N,x,z,R(.55,1.83))
    }
  }
  if(w.track)return
  // Pull taffy up to the trailing rollers. Two grooves finish underneath the skates.
  const a=feet[0][0],b=feet[0][2]
  for(const end of [a,b]){
    const {x,y,z}=end
    bun(A,dough,x-1.5,.01,z,2.6,.648,1.46)
    rod(A,clay('bc653d'),[x-1.92,0,z],[x-1.29,y*.34,z],1.28,.48,15)
    rod(A,clay('be6840'),[x-1.29,y*.34,z],[x,y-.46,z],.47,1.25,15)
    bun(A,dough,x-.13,y-.72,z,1.27,.54,.94)
    for(let j=0;j<4;j++){
      const d=R(-.93,.93)
      cord(A,clay('ba6942'),[[x-2.74,.02,z+d],[x-1.58,y*.33,z+d],[x-.53,y*.68,z+d],[x,y-.72,z+d]],R(.22,.42))
    }
  }
  for(const pos of [a,feet[1][0]]){
    cord(A,'804534',[[-34,0,pos.z+2],[-20,0,pos.z+.63],[pos.x-1,0,pos.z]],.163)
    for(let j=0;j<14;j++)oval(A,dough,pos.x-j*1.4,.032,pos.z+.06*j,.26,.153,.61)
  }
  const stamp=(pt,s)=>{
    const g=group(A,'wheel print',...pt.toArray());g.scale.setScalar(s);g.rotation.z=.35
    oval(g,'bc6435',0,0,0,1.08,.926,.31)
    ring(g,'804031',0,0,.226,.594,.117)
    oval(g,'d78b4c',0,0,.335,.25,.25,.09)
    for(let j=-1;j<=1;j++)box(g,'904023',j*.31,-.756,.227,.119,.39,.12,.051)
  }
  stamp(head.localToWorld(V(-2.21,3.144,5.36)),.894)
  stamp(pet.clone().add(V(-.26,.963,1.1)),.501)
  for(let j=0;j<26;j++)oval(A,dough,R(-15,-7),R(.4,6.1),R(1.4,4.1),R(.074,.31))
}
const steel=mat('637182',13,.33,.65),brass=mat('c9924f',13,.38,.56),iron=mat('393940',13,.4,.46)
const leather=mat('5a3229',14,.74),mud=mat('5c3929',11,.56)
export function giant(p,x,y,z,s,tilt,yaw){
  const g=group(p,'passing sabaton',x,y,z)
  g.scale.set(s,s,s);g.rotation.set(0,yaw,tilt,'YXZ')
  const rim='251d24'
  box(g,rim,4.6,1.096,0,26.8,1.77,14.6,.73)
  box(g,leather,4.32,2.43,0,26.4,2.61,14.34,1.09)
  for(let j=0;j<10;j++)box(g,'35252a',-7.38+j*2.61,.412,0,1.76,.823,14.08,.198)
  box(g,leather,-1.47,6.13,0,14.38,9.84,13.96,2.31)
  for(let j=0;j<6;j++){
    const a=group(g,'articulated toe',3.2+j*2.17,3.42,0)
    a.rotation.z=-.52+.071*j
    const h=7.22-j*.69
    box(a,steel,0,h*.37,0,4.7,h,14.36+.51*Math.cos(j),1.31)
    box(a,iron,-1.35,h*.38,0,.489,h+.19,14.777,.235)
    for(let k of [-1,1])oval(a,brass,.51,2.52-j*.264,7.252*k,.414,.414,.232)
  }
  rod(g,leather,[-1.58,5,0],[-4.59,66,0],6.92,8.4,24)
  for(let i=0;i<4;i++){
    const h=8.42+3.21*i
    rod(g,i%2?iron:steel,[-1.63,h,0],[-1.92,h+3.16,0],7.51,7.97,16)
    rod(g,brass,[-1.93,h+2.55,0],[-1.93,h+2.96,0],8.05,8.22,16)
  }
  for(let i=0;i<2;i++){
    const h=21.2+13*i
    rod(g,steel,[-2.6,h,0],[-3.33,h+11.68,0],8,9,14)
    rod(g,iron,[-2.66,h+9.64,0],[-2.93,h+12.74,0],9.24,9.61,16)
    rod(g,brass,[-2.66,h+11.97,0],[-2.93,h+12.78,0],9.61,9.61,16)
    box(g,leather,-3,h+6,8.69,15.74,2.12,.93,.32).rotation.z=-.18
    box(g,brass,-.16,h+5.62,9.23,4.37,3.86,.61,.33).rotation.z=-.18
    box(g,leather,-.09,h+5.62,9.56,3.31,2.62,.5,.19).rotation.z=-.18
  }
  rod(g,iron,[-2.69,8,6.84],[-2.69,8,8.81],3.88,3.66,20)
  ring(g,brass,-2.69,8,8.83,3.43,.28)
  oval(g,steel,-2.69,8,8.92,2.84,2.84,1.33)
  for(let j=0;j<43;j++)oval(g,mud,-7.4+24.4*Math.abs(Math.sin(j*314.891)),1.38+1.57*Math.cos(j),7.22,.33+.38*Math.abs(Math.cos(j*99)),.186+.46*Math.cos(j)**2,.121,6)
}
function banner(w,x,z,h,color){
  const g=group(w.middle,'wind torn standard',x,0,z)
  rod(g,'573d30',[0,0,0],[0,h,0],.31,.22)
  rod(g,brass,[0,h,0],[0,h+2.3,0],.677,.01)
  const pos=[],idx=[],uv=[]
  for(let j=0;j<15;j++){
    const u=j/14,flap=1.32*Math.sin(j*.584+w.phase*.147),fall=.68*Math.sin(j*.422)
    for(let i=0;i<7;i++){
      pos.push(-u*10,h-1.44-i*1.468+fall+u*.84+((j===14)?(i%3)*.724:0),flap+.45*Math.sin(i*.53+j))
      uv.push(u,i/6)
      if(i&&j){const k=j*7+i;idx.push(k-8,k-1,k,k,k-7,k-8,k,k-1,k-8,k-8,k-7,k)}
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx.filter((_,i)=>i%12<6));geo.computeVertexNormals();geo.setIndex(idx)
  shape(g,geo,mat(color,14))
  for(let k of [-1,1])box(g,'edb749',-4.4+k*.99,h-5.4,.9,.723,4.88,.2).rotation.z=k*.46
}
function engine(w,x,z){
  const g=group(w.far,'distant engine',x,0,z);g.rotation.y=-.55
  const m='493539'
  for(let s of [-1,1]){
    for(let k of [-1,1]){
      rod(g,m,[k*8.4,2,s*4],[0,16,s*3],.73)
      ring(g,m,k*6,3,s*4.53,2.97,.55)
      for(let d=0;d<4;d++)box(g,m,k*6,3,s*4.53,.41,6,.56).rotation.z=d*.785
    }
    box(g,m,0,3,s*4,21,1.92,1)
    box(g,m,0,12.4,s*3,8,.76,1.14)
  }
  rod(g,m,[0,16,-5],[0,16,5],1.35)
  rod(g,m,[-7,11,0],[17,28,0],1.22,.65)
  box(g,m,-7,8.97,0,6.7,6.74,6.33,.22)
  cord(g,m,[[16.54,28,0],[18,24,0],[17,15,0]],.24)
  oval(g,m,17,14,0,1.415)
}
export function fort(w){
  const {near:N,action:A,middle:M,far:F,pick:C,range:R,actors:{pet},phase:t}=w
  box(A,mud,0,-1.03,0,123,2,112)
  for(let j=0;j<350;j++){
    const x=R(-42,42),z=R(-27,23)
    oval(A,mat(C(['72442f','53382c','9a6846','513732','593e38']),11),x,-.018,z,R(.35,2.67),R(.084,.34),R(.27,.86),7)
    if(j%6===0)oval(A,mat('9c7056',0,.18,.45),x,.046,z,R(1.2,5.65),.071,R(.32,1.22))
  }
  if(!w.track){
    giant(M,-33.3+.16*t,0,-5.28,1.1,0,.13)
    giant(M,36.4+.22*t,12.46-t*.37,-9.19,1.21,.175,2.84)
  }
  for(let k=0;k<30;k++){
    const x=R(-88,88),z=R(-103,-49)
    box(F,'493638',x,2,z,R(5,12),R(5,18),R(2,9))
    rod(F,'433037',[x,0,z],[x+R(-8,8),R(18,28),z],.23)
  }
  engine(w,18,-45);engine(w,-41,-60)
  banner(w,-17,-29,31,'a52323');banner(w,20,-32,37,'992124');banner(w,-7,-55,43,'243447')
  for(let i=0;i<74;i++){
    const q=R(.044,.46),x=-13-R(.31,8.93),y=R(.12,9.84),z=R(-6.1,9)
    const g=group(A,'clod',x+.09*y*t,y,z);g.rotation.z=R(-1.41,.48)
    for(let n=0;n<3;n++)oval(g,mud,R(-.6,.6)*q,R(-1.26,1.26)*q,0,q*.65,q*R(.62,1.63),q*.69,5)
  }
  for(let j=0;j<116;j++){
    const x=R(-35,35),y=R(0,33)
    if(Math.abs(x)<10)continue
    rod(A,lit(C(['ff6e20','ffaf34','ffe593']),2.32),[x,y,1],[x-.27,y+.42,1],R(.012,.101),0,5)
  }
  for(let s of [-1,1]){
    const g=group(N,'lost shield',s*21,.8,17);g.rotation.set(-.51,-.26,s*.81)
    oval(g,s<0?'733525':'342735',0,0,0,5,5,.79)
    ring(g,brass,0,0,.21,4.91,.384)
    oval(g,iron,0,0,.65,1.813,1.831,1.193)
    for(let j=0;j<24;j++)oval(N,mud,s*R(7,26),R(.04,2.3),R(12,19),R(.035,.35),R(.05,.32),R(.06,.18),5)
  }
  if(w.track)return
  helmet(A,pet)
}
export function helmet(A,pet){
  const helm=group(A,'tin hat',pet.x,pet.y+.73,pet.z-.05)
  helm.rotation.z=-.119
  oval(helm,steel,0,.094,0,1.61,.764,1.418,24)
  oval(helm,iron,0,-.132,0,1.86,.211,1.613,24)
  oval(helm,brass,0,.816,0,.225)
  for(let j=-2;j<=2;j++)oval(helm,brass,j*.552,.034,1.41-.11*j*j,.111)
  return helm
}
