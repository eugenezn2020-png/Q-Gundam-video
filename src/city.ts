import {T,group,shape,mat,V,lit,rod,box,oval,cord,ring,sheet,leaf} from './layer.js'
export function petal(p,m,x,y,z,size,t,tilt=0,sy=1){
  const g=group(p,'petal',x,y,z)
  g.scale.set(size,size*sy,size)
  sheet(g,m,[[0,-1],[-.48,-.34],[-.68,.32],[-.52,.82],[-.22,.96],[.033,.65],[.3,.97],[.61,.74],[.67,.19],[.34,-.6]],.039,0,.022)
  g.rotation.set(tilt,.11,t)
  return g
}
export function star(p,x,y,z,s){
  const a=group(p,'glint',x,y,z);a.scale.setScalar(s)
  sheet(a,lit('fff8bb',2.83),[[0,1],[.14,.17],[.73,0],[.15,-.14],[0,-1],[-.14,-.17],[-.71,0],[-.14,.17]],.03,0,0)
}
export function tokyo(w){
  const {near:N,action:A,middle:M,far:F,range:R,pick:C,actors:{pet},phase:t}=w
  const neon=['ff4179','73fff8','ffd998','c691ff','ff8277','8effef']
  const dark=['25223e','1e1943','332453','422462','13213b']
  box(A,'212142',0,-1,0,105,1.83,56)
  for(let i=-6;i<=6;i++)for(let j=-4;j<5;j++){
    box(A,mat(C(['4d4267','554e71','38557d']),0,.14,.2),7*i+3.5*(j%2),-.186,j*3.87,6.968,.362,3.83,.034)
  }
  for(let i=0;i<104;i++){
    const x=R(-38,35),z=R(-10,21)
    box(A,lit(C(neon),R(.48,1.11)),x,.017,z,R(.14,3.42),.014,R(.013,.091))
  }
  for(let j=0;j<6;j++)box(M,C(dark),0,j*.61,-14-j*1.56,100,1,1.72,.113)
  for(let j=0;j<4;j++)box(M,lit(j%2?'2fb0e9':'ff419c',.72),0,j*.61+.38,-13.13-j*1.56,100,.062,.083)
  // Skyline, rail bridge and a tapered lattice mast framed by overhead wires.
  for(let i=0;i<35;i++){
    const h=R(15,51),x=R(-98,98),z=R(-136,-80)
    box(F,C(dark),x,h/2,z,9,h,12)
    for(let a=0;a<3;a++)for(let j=0;j<10;j++)if(w.random()<.6)
      box(F,lit(C(neon),.84),x+a*2.81-2.84,h-3.25*j-2,z+6,.89,1.35,.22)
    rod(F,'19244a',[x,h,z],[x,h+R(3,12),z],.27)
  }
  const mast=group(F,'tower',29.3,0,-61)
  for(let k of [-1,1]){
    rod(mast,'db3459',[k*6,0,0],[k*.42,48,0],.71,.25)
    for(let j=0;j<10;j++){
      const x=6-.565*j
      rod(mast,lit(j%2?'ff7a68':'ffc2b9'),[x*k,4.81*j,0],[-k*(x-.56),4.81*(j+1),0],.18)
    }
  }
  for(const y of [29,40]){
    box(mast,'2b275b',0,y,0,7,2.42,5)
    box(mast,lit('ffeead'),0,y,.1,7.2,.61,5.2)
  }
  rod(mast,lit('ff5481'),[0,48,0],[0,56,0],.25,.1)
  box(M,'27234e',0,6,-33,116,2,4)
  box(M,lit('89f4ff'),0,6.58,-30.97,116,.173,.175)
  for(let i=-9;i<10;i++){
    const x=i*6.83
    rod(M,'1f2141',[x,6,-31],[x,10,-31],.17)
    box(M,C(dark),x,4,-32,1,10,2.55)
    box(M,'a63c6a',x,8.84,-31,6.85,.36,.31)
  }
  for(let s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=s*((s>0?32.4:28)+i*4.72),z=-12-i*9,h=R(27,60)
      box(M,C(dark),x,h/2,z,13,h,9)
      for(let j=0;j<10;j++){
        box(M,'172039',x,4.4*j,z+4.66,13.68,.52,1.38)
        for(let k=0;k<4;k++)box(M,lit(C(neon),w.random()<.74?.071:.71),x+3.12*k-4.71,4.4*j+2.13,z+4.57,2.36,2.73,.25)
      }
      const sign=group(M,'lightbox',x-s*5.7-(w.track&&s<0&&i===0?6.72:0),i%2===0?(s>0?19.8:15.1):23.4,z+6.17)
      sign.rotation.y=-.26*s
      const hue=lit(i===0&&s>0?'ffe38e':C(neon),1.76)
      box(sign,'211737',0,0,0,5.12,17.2,1.72,.19)
      box(sign,hue,0,0,.91,4.79,16.71,.16,.075)
      box(sign,C(['a41959','252151','10506b']),0,0,1.04,4.29,16.1,.179,.08)
      for(let j=-1;j<=1;j++){
        const y=j*4.68
        if((j+1+i)%3===0){
          ring(sign,hue,0,y,1.17,1.411,.21)
          oval(sign,hue,0,y,1.19,.43,.43,.13)
        }else if((j+1+i)%3===1){
          for(let q=0;q<5;q++){
            let b=q*Math.PI*.4
            oval(sign,hue,Math.sin(b)*.883,y+.883*Math.cos(b),1.19,.456,.732,.132).rotation.z=-b
          }
        }else for(let k=0;k<2;k++)cord(sign,hue,[[-1.31,y+.37-k*1.32,1.25],[0,y+1.44-k*1.32,1.25],[1.31,y+.37-k*1.32,1.25]],.19)
      }
    }
    const pole=group(M,'pole',s*27.74,0,-17)
    rod(pole,'14132e',[0,0,0],[0,41,0],.536,.33)
    for(let h of [25,29,32,37]){
      box(pole,'251c46',0,h,0,8.39,.38,.53)
      for(let k=-2;k<=2;k++)box(pole,'471b55',k*1.73,h+.44,0,.47,.88,.58,.115)
    }
    for(let j=0;j<5;j++){
      const z=-7-j*5,y=7+j*1.5,x=s*(18.73+j*2.84)
      rod(M,'14122a',[x,0,z],[x,y,z],.118)
      oval(M,lit('ff5166',1.6),x,y,z,.943,1.44,.943)
      for(let k of [-1,1])box(M,'1f133a',x,y+1.284*k,z,.99,.27,1.12)
    }
  }
  for(let i=0;i<8;i++){
    const y=R(39.6,44.1)
    cord(M,'18112b',[[-51,y-4,-15],[-28,y,-17],[1.4,y-R(3.4,7.5),-16],[29,y+R(-2,5),-15],[52,y+5,-13]],i===0?.139:.062)
  }
  for(let j=0;j<10;j++){
    const a=R(-13,4),b=R(2,30)
    rod(M,lit(C(neon)),[-33,b,-5],[a-8,b-.54,-5],R(.015,.08),.005,6)
  }
  if(w.track)return
  // A single enormous notched blossom becomes a parasol in the sprite's paw.
  const b=group(A,'flower parasol',pet.x+1.73,pet.y-.36,pet.z+.62)
  b.rotation.z=.057
  rod(b,'7c2450',[0,0,0],[0,4.48,0],.112,.071)
  const pg=petal(b,lit('ff3f8b',1.22),-.58,4.64,0,3.33,-1.64,.14,1)
  pg.scale.x=2.14
  cord(pg,'fff1ce',[[-.06,-.88,.054],[-.49,-.25,.054],[-.59,.36,.054],[-.43,.74,.054],[-.28,.9,.054]],.039)
  for(let k=-1;k<=1;k++)cord(pg,'ffe7cc',[[0,-.92,.06],[k*.18,-.01,.06],[k*.37,.56,.06]],.024)
  for(let i=0;i<6;i++)star(A,pet.x+R(2.8,5.74)*(i%3===1?-1:1),pet.y+R(.98,4.45),pet.z+.21,R(.2,.6))
  const petals=['ff81a4','ffb6d0','ffe3da','ff6599']
  for(let j=0;j<115;j++){
    const x=R(-38,39)+t*.29,y=R(.25,36),z=R(-16,14)
    if(z>1&&x>-11&&x<11&&y>6)continue
    petal(A,lit(C(petals),1.09),x,y,z,R(.16,.74),R(-3,3)+t*.11,R(-1.53,1.51))
  }
  for(let i=0;i<14;i++)petal(N,lit(C(petals),1.12),C([-1,1])*R(13.4,24),R(1,26),R(20,32),R(.39,1.56),R(-3,3),R(-1.3,1.3))
}
const plastic=hex=>mat(hex,0,.291,.06)
const toy=['f54529','ffb20e','12b092','1979de','fff2ce']
export function brick(p,color,x,y,z,n,d,h=1,s=1.7,studs=true){
  const g=group(p,'block',x,y,z)
  const m=plastic(color)
  box(g,m,0,h*s*.5,0,n*s-.035,h*s-.031,d*s-.035,s*.063)
  if(studs)for(let a=0;a<n;a++)for(let i=0;i<d;i++){
    const xx=(a-(n-1)*.5)*s,zz=(i-(d-1)*.5)*s
    rod(g,m,[xx,h*s-.03,zz],[xx,h*s+.21*s,zz],.313*s,.312*s,16)
  }
  return g
}
export function car(w,x,z,angle,color,load){
  const g=group(w.action,'trailer',x,0,z);g.rotation.y=angle
  box(g,'1e2535',0,.84,0,4.87,.71,2.82,.147)
  brick(g,color,0,1.12,0,4,2,.715,1.42)
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=k*1.76
    rod(g,'1e1a24',[x,.924,s*.81],[x,.924,s*1.81],.92,.92,22)
    rod(g,'e5d4ad',[x,.924,s*1.798],[x,.924,s*1.856],.527,.527,20)
    rod(g,color,[x,.924,s*1.821],[x,.924,s*1.963],.248,.248,12)
  }
  brick(g,load,-.715,2.131,0,2,2,1.,1.43)
  if(load==='1979de')brick(g,toy[4],-.71,3.555,0,2,2,.444,1.43)
  return g
}
export function brickCity(w){
  const {near:N,action:A,middle:M,far:F,actors:{pet,feet,spirit},range:R,pick:C}=w
  box(A,'199991',0,-.93,0,104,1.64,61)
  for(let j=-7;j<=7;j++){
    for(let k=-4;k<=3;k++){
      const z=k*6.4+2.42
      const road=z>-6&&z<8
      brick(A,road?((k+j)%2?'3797ae':'3589a3'):C(['29af99','40b9a2','26afa4']),j*6.4,-.64,z,4,4,.4,1.6,!road)
      if(k===0||k===-1)for(let u of [-1,1])box(A,'fff1ae',j*6.4,.009,k===0?5.39:-6.88,3.51,.044,.43)
    }
  }
  for(let i=0;i<41;i++){
    let x=R(-113,113),z=R(-121,-74),h=R(5,23)
    brick(F,C(['76cee3','f9c59a','acc8de','8884c6']),x,0,z,4,4,h,2.21)
    brick(F,'eaddb7',x,h*2.21,z,2,2,.83,2.3)
  }
  for(let j=-4;j<=4;j++){
    const z=-34-Math.abs(j)*1.61,x=j*12.22+1,h=j===0?5:j===1?6:R(8,15)|0
    const g=group(M,'snap tower',x,0,z)
    g.rotation.y=j*.121
    const color=C(toy)
    for(let i=0;i<h;i++){
      const trim=i%3===0
      brick(g,trim?'fff1c9':color,0,i*2.32,0,5,4,1,2.32,i===h-1)
      if(!trim)for(let k=-1;k<=1;k++)box(g,plastic('184574'),k*3.33,i*2.32+1.13,4.68,2.035,1.811,.23,.071)
    }
    brick(g,C(toy),0,h*2.32,0,3,3,1.4,2.32)
    if(j%2)rod(g,'fa5134',[0,h*2.32+3,0],[0,h*2.32+9,0],.29)
  }
  // Raised red span on stepped piers, block commuter train overhead.
  const viaduct=group(M,'stacked viaduct',-22,0,-16);viaduct.rotation.y=.17
  for(let i=-2;i<4;i++){
    const x=i*13
    for(let j=0;j<4;j++)brick(viaduct,j%2?'f24427':'d83523',x,j*2.55,0,2,2,1,2.55,false)
    brick(viaduct,'ef442f',x,10.2,0,4,2,.87,2.55,false)
    brick(viaduct,'ffae19',x,12.42,0,6,3,.52,2.167,false)
    brick(viaduct,'faf2df',x,13.55,0,6,3,.5,2.167)
  }
  for(let i=-1;i<3;i++){
    const g=group(viaduct,'express',i*9.61-6+w.phase*.18,15,0)
    brick(g,'194ea7',0,0,0,6,3,.652,1.5,false)
    brick(g,'fff0d1',0,1,0,6,3,1.49,1.5,false)
    for(let k=-1;k<=1;k++)box(g,'133560',k*2.74,2.21,2.24,2.31,1.66,.135,.056)
    brick(g,'15c8d3',0,3.21,0,6,3,.51,1.5)
  }
  for(let s of [-1,1]){
    const x=s*29
    if(s===-1){
    for(let j=0;j<6;j++){
      const l=brick(M,j%3===0?'ffa221':j%3===1?'ffcc27':'ffd332',x,3.7*j,-8,3,3,1,3.7,false)
      for(let k=-1;k<=1;k++)rod(l,j%3===0?'f5a312':'ffcb21',[k*3.7,1.82,5.51],[k*3.7,1.82,6.23],1.15,1.15,18)
    }
    brick(M,'0866c3',x,22.2,-8,4,4,.71,3.7)
    for(let k=0;k<5;k++)brick(M,'e83a28',x,24.87+k*2.3,-8,5-k,5-k,1,2.32)
    rod(M,'29335c',[x,35,-8],[x,42,-8],.227)
    sheet(M,'ff7642',[[x,42],[x+6,40.55],[x,38.62]],.25,-8)
    }else{
      for(let j=0;j<4;j++){
        const a=group(M,'brick topiary',27.9+5*j,0,-8.5-j*4.6)
        a.rotation.y=-.4
        brick(a,'9d4a34',0,0,0,2,2,5.2,1.47,false)
        for(let k=0;k<4;k++)brick(a,['0b8261','1ba953','83c52d','afdf36'][k],0,7.64+2.12*k,0,5-k,5-k,1,2.12)
      }
    }
    for(let i=0;i<8;i++){
      const xx=R(22.4,33)*s
      brick(N,C(toy),xx,.24,R(11,18),2,2,.77,R(1.45,2.6)).rotation.y=R(-.49,.49)
    }
  }
  if(w.track)return
  const path=[[-20.14,5.97,-.057],[-13.79,4.79,.36],[-7.91,1.97,.42]]
  const link=feet[0][0].clone().add(V(-.94,.04,-.24))
  for(let j=0;j<3;j++){
    const [x,z,theta]=path[j],b=path[j+1]
    rod(A,'ffb52b',[x,1.32,z],b?[b[0],1.32,b[1]]:link.toArray(),.261)
    car(w,x,z,theta,toy[[3,0,1][j]],toy[[1,4,3][j]])
  }
  for(let j=0;j<15;j++){
    let a=R(-14.06,-7.14),y=R(4.66,10.4)
    const b=brick(A,C(toy),a,y,R(.85,3.77),1,1,.71,R(.54,1.072))
    b.rotation.set(R(-1,1),R(0,1),R(-.85,.8))
  }
  for(let e of spirit.ears){
    const v=e.localToWorld(V(0,1.82,0))
    rod(A,'5be5fa',v.toArray(),v.clone().add(V(0,.19,.52)).toArray(),.31,.31,18)
  }
}
const charcoal='28232c',pencil='585258',chalk='efe6d7'
function pencilBlock(w,p,x,y,z,n,h,d){
  const mat=w.pick(['dbd2c6','ddd5cb','cfc1ab','efe6d4'])
  const g=group(p,'draft',x,y,z)
  box(g,mat,0,h*.5,0,n,h,d,.07)
  for(let k of [-1,1]){
    const a=k*n/2
    rod(g,pencil,[a,0,d*.5],[a,h+1.47,d*.5],.052,.033)
    rod(g,pencil,[a,h,d*.5+1.42],[a,h,-d*.5-.53],.062,.025)
  }
  for(let i=0;i<h/5-1;i++){
    const v=i*5+3.6
    box(g,mat,0,v-1.94,0,n+.47,.29,d+.47)
    for(let j=0;j<3;j++){
      const a=(j-1)*n*.31
      box(g,pencil,a,v,d/2,n*.192,2.77,.13)
      box(g,mat,a,v,d/2+.081,.12,2.64,.08)
      box(g,mat,a,v+.3,d/2+.082,n*.208,.14,.092)
    }
    box(g,pencil,0,v,n*.0+d*.5+.18,n+2.1,.065,.081)
    for(let j=0;j<9;j++){
      const x=-n*.48+j*.26
      rod(g,pencil,[x,v-1.62,d*.5+.069],[x+1.38,v+.981,d*.5+.252],.038,.011,4)
    }
  }
  box(g,mat,0,h,0,n+.63,.63,d+.63)
  box(g,mat,0,h+1.47,0,n*.658,2.54,d*.78)
  return g
}
export function paper(w){
  const {action:A,near:N,middle:M,far:F,range:R,pick:C,phase:t,actors:{feet,pet}}=w
  box(A,'fff8e9',0,-.554,0,120,1.079,80)
  for(let k=-4;k<=4;k++){
    const z=k*5.27
    const x=12-z*.18
    rod(A,'d6c8bb',[-54,.003,z],[x,.008,z],.015,.017,5)
    for(let j=0;j<5;j++)box(A,'9b8d7d',x-R(-.5,3),.007,z+R(-.4,.4),R(.056,2.48),.01,.04)
  }
  for(let i=-6;i<=2;i++)rod(A,'a9a296',[i*8,.007,23],[i*5,.007,-22],.022,.023,5)
  for(let i=-4;i<=1;i++){
    const x=i*11.14
    const h=i===1?14:i===0?17:R(16,25)
    const b=pencilBlock(w,M,x,-.4,-24,10.9,h,8)
    b.rotation.y=-.153
    if(i%2===0){
      rod(b,charcoal,[0,h+2,0],[0,h+10,0],.098)
      for(let j=0;j<3;j++)box(b,charcoal,0,h+8+j,0,3.65,.083,.166)
    }
  }
  for(let i=-8;i<9;i++){
    const x=i*11.42,z=R(-112,-63),h=R(21,49)
    pencilBlock(w,F,x,0,z,11.36,h,13).rotation.y=.24
  }
  for(let j=0;j<4;j++)cord(M,pencil,[[-52,32+j,-11],[-31,29.1+j*.71,-14],[-19,30.61+j*.713,-12],[23,54+j,-37]],.074)
  for(let i=0;i<12;i++){
    const x=i*4.9-38.7
    box(M,'c2bdaa',x,.488,-12,4.84,1.09,2.64,.053)
    rod(M,pencil,[x,0,-12],[x,4.86,-12],.112,.124)
  }
  for(let i=0;i<2;i++)box(M,pencil,-13,4.68-1.72*i,-12,53,.156,.223)
  if(w.track)return
  // Two wheel tracks converge on the two independent rear rollers.
  for(let [i,path] of feet.entries()){
    const v=path[0],z=v.z
    for(let j=0;j<15;j++){
      const m=j<12?'090811':'383237',b=z+j*.115-.65
      cord(A,m,[[-40,.074,b+R(-.45,.44)+(i?-1.12:8.4)],[-22,.074,b+(i?-1.04:6.62)+R(-.11,.115)],
        [-13,.024,b+(i?-.22:2.3)], [v.x,.033,b+R(-.07,.077)]],R(.059,.108),5)
    }
    for(let j=0;j<32;j++){
      const x=v.x-R(1.1,11),y=R(.031,.34)*(v.x-x)
      rod(A,pencil,[x,y,bias(z)],[x+R(.06,1.44),y*.751,z],R(.025,.094),.006,4)
    }
  }
  function bias(x){return x+R(-1.2,1.2)}
  const g=group(A,'eraser',16.55+.36*t,0,-1.3)
  g.rotation.y=-.436
  const e=group(g,'rubber',0,1.41,0)
  e.rotation.z=-.33
  box(e,'ee8171',0,8.1,0,9.94,16.22,7.48,.92)
  box(e,'f6edd8',0,11.34,0,10.24,7.7,7.7,.379)
  for(let k of [-1,1])box(e,'963439',0,11.37+k*2.98,0,10.33,.33,7.86,.136)
  for(let i=0;i<8;i++){
    const y=R(.61,1.64)
    box(e,'6c5350',R(-1.5,4.7),y,3.777,R(.22,1.91),.096,.065).rotation.z=.23
  }
  for(let j=0;j<54;j++){
    let x=R(6,28),z=R(-4,16),y=j<14?R(.41,7.6):R(.123,.27)
    const g=group(j<36?A:N,'eraser crumb',x,y,z)
    g.rotation.set(0,R(-2,2),y>1?R(-2,2):0)
    cord(g,C(['d98e7b','bfb0a1','bba995']),[[0,0,0],[.34,.184,.087],[.66,0,.263],[.868,.126,.452]],R(.074,.236),7)
  }
  for(let k=0;k<4;k++){
    cord(A,pencil,[[pet.x-3.84,pet.y-k*.257-.84,pet.z],[pet.x-2.37,pet.y-k*.234+.12,pet.z],[pet.x-1.86,pet.y-k*.133+.23,pet.z]],.036,4)
    const x=pet.x+1.77+k*.32
    rod(A,charcoal,[x,pet.y+1.46,pet.z],[x+.5*k,pet.y+2.26+k*.34,pet.z],.072,.021)
  }
  for(let j=0;j<14;j++){
    const x=R(-27,-14),z=R(12,20)
    oval(N,'968981',x,.213,z,.412,.34,.26,7)
  }
  // Graphite smudges on the used edge and short strokes around the contact patch.
  for(let j=0;j<29;j++){
    const x=R(1.56,4.48), y=R(.38,1.35)
    rod(e,'705858',[x,y,3.75],[x-R(.21,.88),y-.13,3.75],R(.022,.075),.017,5)
  }
  for(let j=0;j<26;j++){
    const x=R(10.8,20), z=R(-2,4)
    rod(A,'877978',[x,.03,z],[x+R(1.,4.),.02,z+.19],R(.024,.058),.012,5)
  }
  // Incomplete linework and wiped paper extend across the right side of the sheet.
  w.after=(ctx)=>{
    const {width,height}=ctx.canvas
    ctx.save();ctx.scale(width/1920,height/1080)
    ctx.globalCompositeOperation='multiply'
    for(let j=0;j<42;j++){
      const x=R(10,873),y=R(2,1078),length=R(10,377)
      if(x>374&&y>114&&y<810)continue
      ctx.strokeStyle='rgba(86,73,69,.25)';ctx.lineWidth=R(.46,1.74)
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+length,y-.052*length);ctx.stroke()
    }
    ctx.restore()
  }
}
