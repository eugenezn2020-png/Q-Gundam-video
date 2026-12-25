import {T,shape,box,mat,rod,ring,oval,cord,lit,group,leaf} from './layer.js'
import {sticker,canvas} from './kit.js'
import {ease} from './drives.js'
export function workshop(w){
  const {action:A,middle:M,far:F,range:R,pick:C}=w
  const steel=mat('766264',0,.36,.6),tin=mat('9b9488',0,.29,.7)
  const brass=mat('cd803f',0,.29,.63),copper=mat('bc5422',0,.37,.65)
  const ivory='ffdeb4',enamel='458687',glass='112331'
  for(let i=-7;i<=8;i++){
    const z=i*6.28
    box(A,mat(C(['995432','a75a34','874125','915137']),13),0,-1.21,z,176,2.42,6.27,.083)
    for(let j=0;j<28;j++){
      const x=R(-59,58)
      box(A,C(['d5925c','613224','6f3323']),x,.012,z+R(-3,3),R(.57,12),.012,.031).rotation.y=R(-.033,.033)
    }
  }
  const cup=group(M,'chipped enamel',10,0,-16)
  rod(cup,enamel,[0,.81,0],[0,33,0],13.8,15.6,48)
  rod(cup,'175367',[0,.03,0],[0,1.7,0],13.79,13.92,48)
  rod(cup,'412335',[0,33,0],[0,33.25,0],14.8,14.8,48)
  for(const y of [4.2,29.47,30.3,33.36])ring(cup,ivory,0,y,0,13.7+y*.06,y>32?.65:.27,56).rotation.x=Math.PI/2
  for(let j=0;j<8;j++)oval(cup,'392734',7+j*.36,33.4-R(0,.82),13.52-j*.27,.56,.9,.92)
  ring(cup,enamel,15.3,17,0,9.72,2.5,41);ring(cup,ivory,15.3,17,.5,9.72,2.05,41)
  for(let j=0;j<27;j++)oval(cup,'d3b880',R(-9,8),R(2,29),14.57,.61,.36,.23)
  const phone=group(A,'pocket screen',-17,16.5,0)
  // An extruded round rectangle keeps the large corner radius independent of rail thickness.
  const shell=(material,W,H,R,z,d,b)=>{
    const r=new T.Shape(),x=W/2,y=H/2
    r.moveTo(-x+R,-y);r.lineTo(x-R,-y)
    r.absarc(x-R,-y+R,R,-Math.PI/2,0,false)
    r.lineTo(x,y-R);r.absarc(x-R,y-R,R,0,Math.PI/2,false)
    r.lineTo(-x+R,y);r.absarc(-x+R,y-R,R,Math.PI/2,Math.PI,false)
    r.lineTo(-x,-y+R);r.absarc(-x+R,-y+R,R,Math.PI,1.5*Math.PI,false)
    const geo=new T.ExtrudeGeometry(r,{depth:d,curveSegments:12,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4})
    shape(phone,geo,mat(material),0,0,z)
  }
  const titanium=mat('cab4a4',0,.26,.79),champagne=mat('f9d498',0,.19,.64),jet=mat('060811',0,.18,.21)
  shell(titanium,70.1,31.96,5.42,-3.22,2.03,.49)
  shell(champagne,70.66,32.44,5.71,-1.09,.24,.19)
  shell(jet,70.45,32.32,5.71,-.68,.29,.29)
  shell('111423',69.09,31.35,5.18,-.245,.09,.09)
  for(const s of [-1,1]){
    box(phone,'403742',s*24.37,16.405,-2.16,.34,.094,2.41,.04)
    box(phone,'1d1722',35.53,s*8.25,-2.12,.058,.36,2.41)
    for(let j=0;j<6;j++)oval(phone,'11131f',35.61,s*(2.98+j*.78),-2.15,.053,.238,.24)
  }
  box(phone,jet,35.57,0,-2.06,.17,4.21,1.21,.39)
  box(phone,steel,35.66,0,-2.06,.087,3.4,.32,.07)
  for(const [x,l] of [[-20,2.85],[-13.2,5],[-6.95,5],[17,7.04]]){
    box(phone,'453943',x,16.52,-2.06,l+.31,.45,1.45,.211)
    box(phone,champagne,x,16.72,-2.06,l,.43,1.21,.204)
  }
  for(let i=0;i<3;i++){
    const x=-71+4.6*i,z=11-1.28*i
    rod(A,'7b3420',[x,1,z],[x+4.52,1,z],3.96,3.97,32)
    for(let j=0;j<11;j++)ring(A,copper,x+j*.45,4.3,z,4.03,.25,32).rotation.y=1.57
    for(let j of [0,5])rod(A,'543127',[x+j-.2,4.3,z],[x+j+.15,4.3,z],4.77,4.77,24)
  }
  cord(A,copper,[[-57,6,10],[-49,1,16],[-30,.4,22],[-27,.39,24],[-22,.38,29],[-26,.4,39]],.183)
  for(let j=0;j<20;j++){
    const g=group(A,'threaded fastener',j<9?R(-43,-21):R(24,48),.77,R(7,32))
    g.rotation.y=R(-2,2)
    rod(g,tin,[-1.2,0,0],[1.6,0,0],.39,.35,10)
    rod(g,steel,[-1.36,0,0],[-.85,0,0],.93,.94,6)
    box(g,'291a18',-1.38,0,0,.06,.15,1.19)
    for(let i=0;i<7;i++)ring(g,brass,-.62+i*.31,0,0,.41,.07,10).rotation.y=1.57
  }
  for(let j=0;j<5;j++){
    const g=group(M,'parts bins',44,6+j*12,-17)
    box(g,'764130',0,0,0,28,11.93,18,.72)
    box(g,'482c27',0,0,9,23.1,9.8,.84,.51)
    box(g,'a56034',0,0,9.9,22,8.82,1,.35)
    box(g,brass,0,0,10.6,8.21,3.8,1,.44)
    box(g,ivory,0,0,11.04,7.3,2,1,.15)
  }
  for(let j=0;j<9;j++)for(let i=0;i<17;i++)box(F,C(['8e4229','974a2f','89432d']),i*15-125+j%2*7,j*7,-61,14.75,6.83,1.3,.31)
  box(F,lit('ffcc79',2.91),8,40,-55,51,62,3)
  for(let k=-1;k<2;k++){
    box(F,'663125',8+k*25,40,-52,2.38,63,2)
    box(F,'663125',8,40+k*28,-52,54,2.18,2)
  }
  for(let j=0;j<13;j++){
    const x=R(-48,28)
    for(let i=0;i<12;i++)leaf(F,C(['698031','afb342','637122']),x+R(-2,2),67-i*R(1.4,3.4),-45,R(1.14,2),R(2,5),R(-2,2),.36,.45,.14)
  }
  for(let i=0;i<130;i++)oval(M,lit('ffdb83',1.3),R(-66,47),R(1,37),R(-35,-6),R(.023,.12))
}
export function display(stage){
  const panel=canvas(1600,716),g=panel.ctx
  const o=sticker(stage,panel.map,68.4,30.6,-17,16.5,0,3)
  o.userData.finish.glow=-6;o.userData.finish.patina=0;o.userData.detailSeed=80401;o.visible=false
  const cache=new Map()
  return async(f:number,path:string,position=1)=>{
    o.visible=f>=1230
    if(!o.visible)return
    if(!cache.has(path)){
      const img=new Image();img.src=path
      await img.decode();cache.set(path,img)
    }
    g.clearRect(0,0,1600,716);g.save()
    g.beginPath();g.roundRect(0,0,1600,716,115);g.clip()
    const backdrop=g.createLinearGradient(0,0,1600,716)
    backdrop.addColorStop(0,'#252638');backdrop.addColorStop(.37,'#0b0e1b');backdrop.addColorStop(1,'#282e40')
    g.fillStyle=backdrop;g.fillRect(0,0,1600,716)
    g.drawImage(cache.get(path),163.56,0,1272.88,716)
    const reveal=ease(1241,1268,f)*(1-ease(1466,1483,f))
    const pill=(x,y,w,h,r,c)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
    pill(32,240,68,236,34,'#03050c')
    pill(10,284,6,148,3,'#060613')
    for(const [d,c] of [[22,'#313445'],[19,'#0b101f'],[12,'#222844'],[9,'#11131c']])pill(66-d,283-d,d*2,d*2,d,c)
    pill(59,273,7,7,3.5,'#768eb2')
    pill(52,418,27,27,13.5,'#10131b')
    g.globalAlpha=reveal
    const shade=g.createLinearGradient(0,543,0,716)
    shade.addColorStop(0,'#10122000');shade.addColorStop(1,'#06091897')
    g.fillStyle=shade;g.fillRect(0,543,1600,173)
    if(f<1386)pill(618,680,364,12,6,'#fffef4')
    const ui=ease(1386,1397,f)*(1-ease(1473,1483,f))
    if(ui){
      g.save()
      const down=ease(1431,1435,f)*(1-ease(1439,1444,f)),button=ui*(1-ease(1440,1446,f))
      g.globalAlpha=ui
      const shade=g.createLinearGradient(0,280,0,716)
      shade.addColorStop(0,'#07152100');shade.addColorStop(1,'#03101ef2')
      g.fillStyle=shade;g.fillRect(0,280,1600,436)
      const w=1172*position
      pill(214,622,1172,10,5,'#cee2ec85');pill(214,622,w,10,5,'#73ffe2')
      pill(202+w,615,24,24,12,'#fffce9')
      g.textAlign='left';g.textBaseline='middle';g.font='bold 34px Consolas'
      g.fillStyle='#fff9e5';g.fillText('00:'+String(Math.floor(position*50)).padStart(2,'0')+' / 00:50',213,575)
      if(f>=1444&&f<1483){
        g.fillStyle='#adffea'
        for(let k=0;k<2;k++){
          const x=548+k*36;g.beginPath();g.moveTo(x-33,575);g.lineTo(x,553);g.lineTo(x,597);g.fill()
        }
      }
      g.globalAlpha=button
      g.translate(1037,458+36*(1-ui)+down*7);g.scale(1-.085*down,1-.085*down)
      g.shadowBlur=25;g.shadowColor='#001d38bd';g.shadowOffsetY=11
      pill(-288,-82,576,172,86,'#072834')
      g.shadowBlur=g.shadowOffsetY=0
      pill(-286,-81,572,162,81,'#efffe8')
      pill(-282,-77,564,155,78,'#157568')
      const l=g.createLinearGradient(0,-76,0,74)
      l.addColorStop(0,'#efffdb');l.addColorStop(.25,'#abffe3');l.addColorStop(1,'#43deca')
      pill(-282,-77,564,144,72,down>.8?'#ffdc69':l)
      g.fillStyle=g.strokeStyle='#093043'
      g.font='900 76px Noto';g.textAlign='center';g.fillText('再看一遍',20,-8)
      g.save();g.translate(-196,-5);g.rotate(-ease(1392,1413,f)*6.283)
      g.lineCap='round';g.lineWidth=12;g.beginPath();g.arc(0,0,38,-2.24,2.52);g.stroke()
      g.beginPath();g.moveTo(-42,-12);g.lineTo(-38,-55);g.lineTo(-3,-26);g.fill();g.restore()
      g.restore()
      if(f>=1435&&f<1451){
        const q=(f-1435)/16
        g.globalAlpha=1-q;g.strokeStyle='#fffbc8';g.lineWidth=12-7*q
        g.beginPath();g.arc(1221,462,17+187*Math.sqrt(q),0,Math.PI*2);g.stroke()
      }
    }
    g.globalAlpha=1
    const x=2550*ease(1230,1291,f)-445
    const a=g.createLinearGradient(x-144,0,x+258,151)
    a.addColorStop(0,'#fff9d200');a.addColorStop(.51,'#fff9ec54');a.addColorStop(.59,'#fffadb19');a.addColorStop(.79,'#ffefd632');a.addColorStop(1,'#ffeba700')
    g.fillStyle=a;g.fillRect(0,0,1600,716)
    g.restore()
    panel.map.needsUpdate=true
    return cache.get(path)
  }
}
