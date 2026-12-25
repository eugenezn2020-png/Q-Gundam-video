import {T,group,shape,V,mat,lit,box,oval,rod,cord,leaf,sheet} from './layer.js'
const stone=['876349','936e53','a97d56','9a7357','896450','a4846c','b79773']
const ivy=['686c23','809027','395823','82832a','a0aa29','627925','94aa3a','5b772b']
const light='ffe984'
function strand(w,p,x,y,z,n,s){
  const {range:R,pick:C}=w
  let a=[]
  for(let j=0;j<n;j++){
    const b=x+s*Math.sin(j*.59)*.48
    a.push([b,y-j*s*.55,z+.2*Math.cos(j*.83)])
    const r=s*R(.71,1.42)*(1-.45*j/n)
    leaf(p,mat(C(ivy),12),b,y-j*s*.55,z+.22,.53*r,r,(j%2?1:-1)*R(1.89,2.81),R(-.38,.83),R(-.37,.37))
  }
  cord(p,'4a5022',a,s*.053)
}
function patch(w,p,x,y,z,s,flower=false){
  const {range:R,pick:C}=w
  for(let j=0;j<8;j++)leaf(p,mat(C(ivy),12),x,y,z,R(.065,.19)*s,R(.56,1.87)*s,R(-1.4,1.4),R(-.71,.86),R(-.7,.7))
  if(flower){
    const h=R(1.1,2.2)*s
    rod(p,'527031',[x,y,z],[x+.19*s,y+h,z],.036*s)
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3
      oval(p,'fff2c2',x+.19*s+Math.sin(t)*s*.192,y+h+Math.cos(t)*s*.192,z,.095*s,.178*s,.061*s,7).rotation.z=-t
    }
    oval(p,'ffc129',x+.19*s,y+h,z+.063*s,s*.134,s*.133,.097*s,8)
  }
}
function arch(w,p,x,y,z,s){
  const g=group(p,'arch',x,y,z)
  g.scale.setScalar(s)
  for(let i=0;i<11;i++){
    let t=(i+.5)*Math.PI/11
    box(g,mat(w.pick(stone),11),Math.cos(t)*5,Math.sin(t)*5,0,1.62,1.58,2.4,.079).rotation.z=t
  }
  box(g,'836557',0,6,0,11.66,1.36,2.87,.122)
  for(let k=-1;k<=1;k+=2){
    box(g,'785850',k*5,-6.5,0,1.59,13,2.38)
    box(g,'735c52',k*5,.24,0,2.12,.71,2.95)
    box(g,'766350',k*4.34,4.38,0,2.87,2.77,2.21)
  }
  for(let j=0;j<12;j++)oval(g,w.pick(ivy),w.range(-5.6,5.6),w.range(6.49,7.15),.32,w.range(.51,1.61),.71,.97,7)
}
function tower(w,x,y,z,s){
  const g=group(w.far,'fallen belfry',x,y,z);g.scale.setScalar(s)
  for(const side of [-1,1]){
    box(g,'74665e',side*4,-18.3,0,2.26,39,7.11)
    box(g,'968779',side*4.55,-11.4,3.67,1.3,25,1.67)
    box(g,'97785c',side*4.55,1.23,3.67,1.98,1.58,2.2)
    box(g,'92816f',side*4,-4.42,0,2.94,1.29,8.77)
  }
  arch(w,g,0,0,2.16,.84);arch(w,g,0,0,-2.16,.84)
  for(let j=0;j<11;j++)box(g,'8e735b',w.range(-4.2,4.2),6.13,w.range(-2.7,2.7),1.37,w.range(.61,4.75),1.)
  for(let j=0;j<4;j++)strand(w,g,w.range(-5,5),5.96,3.8,w.range(5,14),1.1)
}
export function garden(w){
  const {near:N,middle:M,action:A,far:F,range:R,pick:C}=w
  // Paving courses and a low, broken coping on the edge of the viaduct.
  box(A,'3d3028',0,-1.5,0,96,2.5,47)
  for(let i=-3;i<5;i++)for(let j=-6;j<=6;j++){
    const x=j*7.45+(i%2)*3.7,z=i*4.8
    const b=box(A,mat(C(stone),11,.59),x,-.834+R(-.047,.005),z,7.39,1.65,4.739,R(.12,.27))
    b.rotation.y=R(-.012,.012)
    if(w.random()<.34)cord(A,'56422c',[[x-2.62,.003,z-2.39],[x-1.48,.003,z-.61],[x-1.62,.003,z-.05],[x-.27,.003,z+.39]],.035)
  }
  for(let i=-7;i<=7;i++){
    const h=R(1.1,2.74)
    box(M,mat(C(stone),11),i*5.83,h*.5,-10,5.76,h,2.63,.15).rotation.z=R(-.08,.08)
    for(let j=0;j<4;j++)patch(w,M,i*5.83+R(-2.9,2.9),h-.26,-10,R(.35,1.25),w.random()<.29)
  }
  for(let i=0;i<205;i++){
    let x=R(-35,34),z=R(-8,16),s=R(.024,.285)
    oval(A,mat(C(stone),11),x,.021,z,s*1.29,s*.55,s,6)
    if(i%6===0)leaf(A,C(ivy),x,.051,z,s*1.33,s*3,R(-2,2),1.58,0,.02)
  }
  // Near masonry, illuminated ivy and small pale flowers.
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const x=-24.36-j*6.61-i%2*2.5
    box(M,mat(C(stone),11),x,i*3.22+1.55,-5,6.54,3.16,5.64,.268).rotation.y=R(-.047,.063)
  }
  for(let j=0;j<32;j++)strand(w,M,R(-35,-20.4),R(18,40),R(-2,1),R(5,21),R(.78,2.29))
  for(let j=0;j<20;j++)strand(w,M,R(-31,-6),R(33,40),R(0,4),R(3,11),R(.58,1.52))
  for(let j=0;j<122;j++){
    const x=R(-33,33),z=R(7.2,17.25)
    if(Math.abs(x)<14&&z<14)continue
    oval(N,mat(C(ivy),12),x,.01,z,R(.57,1.78),R(.03,.58),R(.5,1.36),8)
    patch(w,N,x,.03,z,R(.45,1.9)*(Math.abs(x)<11?.51:1.23),w.random()<.28)
  }
  for(const s of [-1,1])for(let i=0;i<23;i++)patch(w,N,s*R(18,26),0,R(16,25),R(1.6,4.2),i%6===0)
  for(let j=0;j<56;j++){
    const x=R(-62,62),z=R(-54,-28),h=R(-6,2.2)+Math.cos(x*.19)*2
    for(let k=0;k<9;k++){
      const d=R(1.1,4.1)
      oval(M,mat(C(['35412c','495431','495824','665d26','404b23']),12),x+R(-4,4),h+R(-2,1.4),z+R(-2,2),d*1.21,d*.67,d,8)
    }
  }
  for(let j=0;j<20;j++){
    const x=R(-39,31)
    if(x< -5||x>13)strand(w,M,x,R(30.7,37.6),R(-6,1),R(6,14),R(.63,1.32))
  }
  for(let j=-4;j<=4;j++)arch(w,F,j*15.6,5.3,-54,1.55)
  for(let j=0;j<8;j++)strand(w,F,R(24,62),13.2,-51,R(5,15),1.95)
  tower(w,22.2,28.5,-57,1.28);tower(w,-26,30,-64,1.41)
  tower(w,57,25,-65,1.26);tower(w,10.4,24,-115,1.13)
  for(const [x,y,z] of [[23,22,-54],[-25,23,-60],[54,19,-61]]){
    for(let j=0;j<12;j++) {
      const cx=x+R(-6.8,6.8)
      oval(F,C(['495227','60682f','414929']),cx,y+R(-.88,.86),z+R(1,3),R(.55,2.36),R(.34,1.45),2,8)
      if(j%3===0)strand(w,F,cx,y,z+4,R(5,12),1.29)
    }
  }
  for(let i=-6;i<=6;i++){
    let x=i*9.82,z=R(-94,-71),h=R(15,42)
    if(x>38&&x<56)h*=.48
    box(F,'554f59',x,h/2,z,7.67,h,8.82)
    for(let j=0;j<5;j++){
      box(F,'7c6452',x-3.58+j*1.8,h/2,z+4.41,.71,h+R(.49,3),.95)
      box(F,'664b3b',x-3.58+j*1.8,h,z,.29,R(2,10),.34)
    }
    for(let j=0;j<h;j+=3.89)box(F,'866554',x,j,z+3.33,8.56,1.31,3.35)
    for(let j=0;j<8;j++)oval(F,'3f552d',x+R(-3.75,3.74),h,z+R(-3,4),1.56,1.38,1.18,7)
  }
  for(let i=0;i<38;i++){
    const x=R(-135,135),h=R(21,55),z=R(-203,-132)
    box(F,'706579',x,h/2-14,z,R(8,21),h,11)
    box(F,'867877',x,h-11,z,6,R(3,11),6)
  }
  for(let j=0;j<168;j++){
    const a=R(-30,32),b=R(.55,28),z=R(-13,11)
    if(Math.abs(a)<11&&b>6)continue
    oval(A,lit(j%4?'ffd888':'fff4a8',R(.75,2.86)),a,b,z,R(.022,.083),R(.018,.071),.033,6)
  }
  if(w.track)return
  const {feet,pet}=w.actors
  for(let i=-1;i<2;i++){
    const x=pet.x+.27+i*.56
    rod(A,lit('ffca54',2.3),[x,pet.y+2.39,pet.z],[x+.39*i,pet.y+(i===0?3.64:3.14),pet.z],.106,.078,9)
  }
  const heel=feet[0][1]
  for(let j=0;j<74;j++){
    const d=R(.05,5.19),x=heel.x+.54-d,h=R(.03,.69)*d,z=heel.z+R(-.48,.91)
    rod(A,lit(C(['ffc263','fff397','ff8b38']),2.6),[x,.08+h,z],[x+R(.09,1.27),h*.67,z],R(.014,.065),.004,5)
  }
}
