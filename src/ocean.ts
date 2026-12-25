import {V,group,mat,lit,box,rod,oval,cord,ring,leaf} from './layer.js'
const reefs=['f05556','fc7b69','c74977','e99543','fc9a8a','b93872','f67551']
function coral(w,p,x,y,z,s,m){
  const g=group(p,'staghorn',x,y,z)
  g.scale.setScalar(s)
  const {range:R}=w
  function twig(x,y,z,a,d,r,n){
    const stop=[x+Math.sin(a)*d,y+Math.cos(a)*d,z+R(-.8,.8)]
    rod(g,m,[x,y,z],stop,r,r*.79,8)
    oval(g,m,...stop,r*.86,r*.9,r*.86,8)
    if(n>0){
      twig(...stop,a*.58+R(-.3,.34),d*.79,r*.78,n-1)
      twig(...stop,a+R(.37,1.028)*(w.random()<.5?1:-1),d*.8,r*.7,n-1)
    }
  }
  for(let k of [-1,0,1])twig(0,0,0,k*.83,1.51,.39,3)
}
export function fish(w,p,x,y,z,s,dir,a,orange=true){
  const g=group(p,'little butterflyfish',x,y,z)
  g.scale.setScalar(s);g.rotation.z=a
  const m=orange?'ff8b16':'0f78b8',light=orange?'ffe16a':'2dd5cf'
  const tail=group(g,'tail',-dir*1.46,0,0);tail.rotation.y=.26*Math.sin(w.phase*.56+x)
  for(let j of [-1,1])oval(tail,m,-dir*.78,j*.386,0,1.14,.471,.226,16).rotation.z=-dir*j*.488
  oval(g,light,-.46,.82,0,.891,.657,.22).rotation.z=-dir*.46
  oval(g,m,0,0,0,2.11,1.31,.957,26)
  for(const k of [-1,1]){
    const band=group(g,'stripe',-dir*.952+k*.491,0,0)
    band.rotation.z=-dir*.14
    oval(band,'fff6cc',0,0,0,.254,k===1?1.347:1.018,k===1?.976:.767,17)
  }
  oval(g,light,-dir*.53,-.45,.89,.784,.34,.207,16).rotation.z=dir*.31
  oval(g,'fff4d7',dir*1.04,.236,.833,.479,.479,.199,20)
  oval(g,'141937',dir*1.146,.23,1.011,.282,.317,.131,18)
  oval(g,lit('ffffff'),dir*1.18,.34,1.119,.098)
  oval(g,m,dir*1.96,-.12,.143,.284,.159,.23)
}
function lamp(w,x,z,h,s){
  const g=group(w.middle,'reef lamp',x,0,z)
  const m='134863'
  rod(g,'33767a',[0,0,0],[0,3.7,0],1.32,.875)
  cord(g,m,[[0,0,0],[0,h-3,0],[s*.675,h-1,0],[s*3,h],[s*4.88,h-.78,0],[s*5,h-2,0]].map(a=>a.length===2?[...a,0]:a),.41)
  for(let y of [3.11,h*.46,h-3.17])rod(g,'c4904a',[0,y,0],[0,y+.38,0],.67)
  const hook=group(g,'lantern',s*5,h-2.25,0)
  rod(hook,'386272',[0,-.1,0],[0,.93,0],2,.59,12)
  oval(hook,lit('ffdc75',2.3),0,-1.33,0,1.507,1.672,1.507,18)
  for(let j=0;j<5;j++){
    let a=j*1.256
    rod(hook,m,[Math.cos(a)*1.52,0,Math.sin(a)*1.52],[Math.cos(a)*.804,-2.84,Math.sin(a)*.804],.073)
  }
  rod(hook,'bb7145',[0,-3.17,0],[0,-2.73,0],.783,1.167)
  coral(w,g,0,2,0,1.47,'f36362')
  coral(w,g,0,h-4.6,0,1.69,'dc5f64')
}
export function lagoon(w){
  const {near:N,action:A,middle:M,far:F,range:R,pick:C,actors:{eyes,pet,rig},phase:t}=w
  box(A,'829f8e',0,-1.3,0,120,2.36,98)
  for(let i=-6;i<7;i++)for(let j=-4;j<=4;j++){
    const m=mat(C(['7c9c84','81a48c','75a8a0','4b9994']),12)
    box(A,m,i*7+(j%2)*3.5,-.718,j*4.47,6.958,1.409,4.43,.314).rotation.y=R(-.027,.027)
  }
  for(let k of [-1,1]){
    for(let i=0;i<8;i++){
      const x=k*R(18,37),z=R(-18,10)
      oval(M,mat('286e75',11),x,0,z,R(2,5),R(2,6),R(1,4))
      coral(w,M,x,1,z,R(1.19,2.51),C(reefs))
    }
    lamp(w,k*26.11,-6,k===1?25.4:22.3,-k)
    lamp(w,k*(k<0?23.6:25.87),-36,k===1?24.34:22.51,-k)
    for(let i=0;i<39;i++){
      const x=R(16.3,27.1)*k,z=R(9.8,23),s=R(1,4)
      oval(N,C(['304c66','13526a','164d72']),x,-.21,z,s,s*.83,s,8)
      for(let j=-1;j<3;j++)leaf(N,C(['16828b','00677b','309d84','33836f','30a97b']),x,0,z,R(.59,1.41),R(3,10.5),R(-.75,.77)+.08*Math.sin(t*.2),R(-.26,.23),R(-.48,.45),.037)
      if(i%4===0)coral(w,N,x,0,z,R(.64,1.96),C(reefs))
    }
    fish(w,N,k*21,8.4+k*2,22,1.46,-k,k*.21,false)
    for(let i=0;i<10;i++){
      const x=R(15,66)*k,z=R(-86,-42),h=R(11,39)
      rod(F,C(['226881','29466a','14596a']),[x,0,z],[x,h,z],5.2,4.8)
      oval(F,'31757a',x,h,z,5.84,3.49,5.64)
      for(let y=4;y<h-1;y+=5.7){
        ring(F,'428492',x,y,z+4.93,1.66,.39)
        oval(F,lit('79f8df',.92),x,y,z+4.99,1.26,1.26,.47)
      }
    }
  }
  for(let i=0;i<117;i++){
    const x=R(-31,31),z=R(-21,21)
    oval(A,C(['c8b797','55857c','356877']),x,.019,z,R(.11,.48),R(.044,.21),R(.095,.35),6)
  }
  for(let j=0;j<14;j++)fish(w,F,R(-36,35),R(12,34),R(-42,-21),R(.29,.86),-1,R(-.45,.45),j%3===1)
  if(w.track)return
  fish(w,A,eyes.x+4.39+t*.17,eyes.y-.23,eyes.z+3.04,.96,1,-.39)
  const vents=rig.backpack.jets.map(o=>o.localToWorld(V(0,0,-2)))
  const bubbles=[]
  for(const [j,q] of [...vents,rig.body.t.localToWorld(V(-2.45,1.77,3.66)),pet].entries()){
    const n=j===3?4:j===2?8:14
    for(let i=0;i<n;i++){
      const d=(i+t*.086+n)%n
      bubbles.push([q.x+(j===3?1.19-d*.54:j<2?-d*.56:-d*.82)+.45*Math.cos(d),q.y+d*(j===3?1.45:1.44),q.z+3.6,R(.151,.537)])
    }
  }
  bubbles.push([pet.x+2.14,pet.y+2.45,pet.z+1.61,1.16])
  for(let i=0;i<114;i++)bubbles.push([R(-36,36),R(.1,32),R(-6,6),R(.025,.102)])
  // Water film highlights are composited after the opaque pass so the scene remains visible inside.
  w.after=(ctx,screen)=>{
    ctx.save()
    for(const [x,y,z,d] of bubbles){
      const [a,b]=screen(V(x,y,z)),r=Math.abs(screen(V(x+d,y,z))[0]-a)
      const grad=ctx.createRadialGradient(a,b,0,a,b,r)
      grad.addColorStop(0,'#0daffc03');grad.addColorStop(.66,'#16c6ef0e');grad.addColorStop(.94,'#75eaff93');grad.addColorStop(1,'#dcffffd9')
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(a,b,r,0,6.284);ctx.fill()
      ctx.fillStyle='#ecffffed';ctx.beginPath();ctx.ellipse(a-r*.34,b-r*.59,r*.303,r*.154,-.54,0,6.29);ctx.fill()
      ctx.strokeStyle='#a6faff';ctx.lineWidth=r*.126;ctx.beginPath();ctx.arc(a,b,r*.77,.52,1.445);ctx.stroke()
    }
    ctx.restore()
  }
}
