import * as T from 'three'
import {c,group,block,plate,disc,ring,ball,shell,line,rivet,sides,rad,canvas,sticker,paint,shape} from './kit.js'

export const faces={
  calm:[33,33], curious:[48,5], shy:[2,4], excited:[56,58], worried:[-28,-30],
  steady:[17,18], joy:[61,58], flat:[-18,-22], panic:[68,64], mad:[12,9]
}
export type Expression=keyof typeof faces
export type Eyes={
  face?:Expression, lookX?:number,lookY?:number,blink?:number, pupil?:number, iris?:number,
  glare?:number,stretch?:number, width?:number, roundness?:number, tilt?:number, top?:number,bottom?:number, glintX?:number,
  glintY?:number, light?:number, icon?:'star'|'heart'|'spiral'|'dash', corruption?:number, starSide?:number, sweet?:number,clock?:number
}
function heart(g,x,y,r) {
  g.beginPath();g.moveTo(x,y+r)
  g.bezierCurveTo(x-2.3*r,y-.45*r,x-.83*r,y-1.53*r,x,y-.56*r)
  g.bezierCurveTo(x+.83*r,y-1.53*r,x+2.3*r,y-.45*r,x,y+r);g.closePath()
}
function oval(g,x,y,a,b,color) {
  g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill()
}
// The OLED artwork runs on a curved three-dimensional lens per socket.
// Pixel coordinates below use a 512x512 working space. Both eyes share an aim, not a mirrored UV.
function display(parent,s) {
  const {ctx:g,map}=canvas(768)
  const f={...paint('#ffffff',.27,.2,0),map,mode:2}
  const geom=new T.PlaneGeometry(5.18,4.17,48,32)
  const a=geom.attributes.position
  for(let i=0;i<a.count;i++){
    const x=a.getX(i), y=a.getY(i)
    a.setZ(i,a.getZ(i)-x*x*.071-y*y*.028)
  }
  geom.computeVertexNormals()
  const screen=shape(parent,geom,f,s*2.17,0,4.54)
  screen.rotation.y=s*.539
  const screenTrim=block(parent,paint("#151219",.94,0,0,.27),5.26,4.08,.83,2.23*s,.03,3.73,.38)
  screenTrim.rotation.y=s*.49
  return (a:Eyes)=>{
    const face=a.face||'calm',is=(k:string)=>face===k
    const focused=is('steady')||is('mad'), shy=is('shy')
    g.setTransform(1.5,0,0,1.5,0,0)
    const base=g.createLinearGradient(0,20,0,500)
    base.addColorStop(0,'#100f17');base.addColorStop(.55,is('mad')?'#761f12':'#211a1b');base.addColorStop(1,'#130f14')
    g.fillStyle=base;g.fillRect(0,0,512,512)
    g.save()
    g.translate(256-s*18,261)
    g.scale(a.width??1,(a.stretch??1)*Math.max(.035,1-(a.blink||0)))
    const light=g.createRadialGradient(-32,45,25,0,0,222)
    light.addColorStop(0,is('mad')?'#ffbc4b':'#fff37c')
    light.addColorStop(.8,is('mad')?'#ff7227':'#ffd037')
    light.addColorStop(1,'#ff890e')
    g.shadowColor=is('mad')?'#fd4915':'rgba(255,160,26,.7)';g.shadowBlur=23
    g.fillStyle=light;g.strokeStyle=light;g.lineCap='round'
    if(a.sweet){
      const t=a.clock||0,d=a.sweet
      g.scale(d===1?.77:d===2?.94:1.09,d===1?.82:d===2?.99:1.06)
      const u=d===3?0:(a.lookX||0)*51,v=d===3?0:-(a.lookY||0)*45
      oval(g,0,0,217,211,'#fff7d3')
      oval(g,u,v,173,192,'#471c49')
      const ice=g.createLinearGradient(0,-170,0,178)
      ice.addColorStop(0,'#2e1743');ice.addColorStop(.49,'#722c77');ice.addColorStop(.81,'#ff6c99');ice.addColorStop(1,'#ffe146')
      oval(g,u,v,155,177,ice)
      oval(g,u,v-9,93,131,'#1e112c')
      for(let i=0;i<16;i++){
        const q=i*.3927
        oval(g,u+127*Math.sin(q),v+148*Math.cos(q),3,6,i%2?'#ff89e6':'#ffdb84')
      }
      oval(g,u-77,v-91,48,52,'white');oval(g,u+91,v-65,23,22,'white');oval(g,u+57,v+101,15,13,'white')
      if(d===3){
        const love=1-T.MathUtils.smoothstep(t,890,898)
        if(love>.01){
          heart(g,0,13,62*love);g.fillStyle='#ff7daa';g.fill()
          heart(g,-12,2,31*love);g.fillStyle='#fffedd';g.fill()
        }
        g.save();g.scale(1.001-love,1.001-love)
        for(const k of [-1,1]){
          oval(g,k*37,7,34,51,'#ffdb33')
          oval(g,k*37+19*Math.cos(t*.65),8+11*Math.sin(t*.85),6,14,'#210e15')
        }
        g.restore()
      }
    }else if(a.glare){
      // A hard inward pinch with compressed lids and a broken glint, not a smile arc.
      const strain=a.glare
      const gap=(1-strain)*(s<0?92:58)
      g.save();g.scale(s,1);g.translate(0,8)
      g.lineJoin='round';g.lineWidth=32
      g.beginPath();g.moveTo(126,-88);g.quadraticCurveTo(15,-31,-134,5)
      g.quadraticCurveTo(8,8,115,66);g.stroke()
      if(gap>9){
        g.beginPath();g.moveTo(-121,4)
        g.quadraticCurveTo(-40,-12-gap*.57,108,-20-gap*.65)
        g.quadraticCurveTo(126,0,102,11+gap*.48)
        g.quadraticCurveTo(-22,1+gap*.32,-121,4);g.fill()
        g.clip();g.shadowBlur=0
        oval(g,28*s,-8,36,90,'#28171b')
        oval(g,28*s+13,-19,7,11,'#fffceb')
      }
      g.restore()
    }else if(is('excited')) {
      g.beginPath();g.moveTo(-133,55);g.bezierCurveTo(-56,-127,55,-127,133,55);g.lineWidth=49;g.stroke()
    } else if(is('joy')||a.icon==='star'||a.starSide===s) {
      g.beginPath();g.moveTo(0,-174)
      for(let i=0;i<4;i++) {
        g.bezierCurveTo(44,-49,45,-42,164,0);g.rotate(Math.PI/2)
      }
      g.closePath();g.fill()
    } else if(a.icon==='heart') {heart(g,0,0,133);g.fill()}
    else if(a.icon==='spiral') {
      g.beginPath();for(let i=0;i<260;i++){const t=i*.06;g.lineTo(t*10*Math.cos(t),t*10*Math.sin(t))}g.lineWidth=21;g.stroke()
    } else if(a.icon==='dash'){g.fillRect(-148,-15,296,30)}
    else{
      let tilt=(a.tilt??(shy?-.56:focused?.74:is('worried')?-.24:.27))*s
      let cut=a.top??(is('flat')?8:shy?-112:focused?-56:is('curious')?-190:-160)
      let bot=a.bottom??(is('flat')?61:shy?125:183)
      if(is('flat'))tilt=0
      g.beginPath();g.moveTo(-258,cut+258*tilt);g.lineTo(258,cut-258*tilt)
      g.lineTo(258,bot);g.lineTo(-258,bot);g.closePath();g.clip()
      const q=a.iris??(is('worried')?.9:is('panic')?1.12:focused?1:1.04)
      g.beginPath()
      if (a.roundness===undefined)g.ellipse(0,4,154*q,165*q,0,0,2*Math.PI)
      else {
        const power=T.MathUtils.clamp(a.roundness,.15,1.8)
        const edge=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),power)
        for(let j=0;j<=120;j++)g.lineTo(154*q*edge(Math.cos(j*Math.PI/60)),4+165*q*edge(Math.sin(j*Math.PI/60)))
        g.closePath()
      }
      g.fill();g.clip()
      g.shadowBlur=0
      const pr=a.pupil??(is('panic')?.19:is('worried')?.42:focused?.68:shy?.56:is('curious')?1.17:1.063)
      const sideAim=a.lookX??(shy?.5:is('curious')?-.45:0)
      const u=sideAim*110-s*(is('curious')?22:focused?54:53*(1-Math.min(1,Math.abs(sideAim)*1.47)))
      const v= (a.lookY??(shy?-.57:is('curious')?.53:focused?-.17:0))*(-115)
      const ink=g.createLinearGradient(0,-85,0,105)
      ink.addColorStop(0,'#0f0b11');ink.addColorStop(1,'#442816')
      oval(g,u,v,53*pr,114*pr,ink)
      if(pr>.45&&!is('flat'))oval(g,u+(a.glintX??16)*pr,v+(a.glintY??-60)*pr,14*pr,21*pr,'#fffffa')
    }
    g.restore()
    g.fillStyle='rgba(11,5,16,.064)'
    for(let i=0;i<512;i+=5)g.fillRect(0,i,512,.86)
    g.fillStyle='rgba(255,255,255,.046)'
    g.beginPath();g.moveTo(0,102);g.quadraticCurveTo(260,170,512,66);g.lineTo(512,6);g.lineTo(0,12);g.fill()
    if(a.corruption){
      // Local OLED coordinates keep both tear bands within the lens recess.
      const sign=a.corruption===1?1:-1
      for(let i=0;i<6;i++){
        let y=[94,151,184,261,303,385][i]+(sign<0?13:-9)
        let h=[9,31,5,19,34,8][i]
        let d=sign*[37,-62,46,86,-49,26][i]
        g.drawImage(g.canvas,0,y*1.5,768,h*1.5,d,y,512,h)
        g.fillStyle=i%2?'#9effffb7':'#fff8c9bb'
        g.fillRect(0,y,512,i===3?5:2)
        for(let j=0;j<h;j+=4){g.fillStyle='#05133899';g.fillRect(0,y+j,512,1.5)}
      }
    }
    map.needsUpdate=true;f.glow=a.light??.79
  }
}
function makeWing(p,s) {
  const pivot=group(p,'V-wing',.36*s,.02,-.02)
  const carrier=group(pivot,'rake');carrier.rotation.y=.52*s
  const o=group(carrier,'gold blade');o.scale.x=1.097
  if(s<0)o.rotation.x=Math.PI
  // Diamond section and a pronounced polished ridge, tapering to a rounded tip.
  const a=[[0,.22,.145],[.62,.38,.23],[2.45,.59,.32],[3.9,.61,.33],[5.1,.48,.28],[6.3,.18,.13],[6.6,.035,.04]]
  const blade=shell(o,c.gold,a.map(([x,w,d])=>[x,w,d,0,1.54]),10)
  blade.rotation.z=-Math.PI/2*s
  const ridge=line(o,c.rim,a.slice(1).map(([x,w,d])=>[s*x,0,d*s]),.025)
  block(o,c.bronze,.43,.51,.38,.27*s,0,0,.08)
  return pivot
}
function emblem(p,face) {
  const {ctx:g,map}=canvas(320)
  g.lineWidth=13;g.lineJoin='round';g.lineCap='round'
  g.strokeStyle='#fff8e8'
  if(face==='curious') {
    g.font='900 260px Inter';g.textAlign='center';g.fillStyle='#984f14'
    g.strokeText('?',160,250);g.fillText('?',160,250)
  }else if(face==='joy'){
    heart(g,156,162,112);g.stroke();g.fillStyle='#f04630';g.fill()
    g.lineWidth=14;g.strokeStyle='#ff5f37';g.beginPath();g.moveTo(289,62);g.lineTo(307,47);g.stroke()
  }else if(face==='worried'){
    g.beginPath();g.moveTo(160,36);g.bezierCurveTo(147,100,4,272,160,278);g.bezierCurveTo(316,272,173,100,160,36)
    g.strokeStyle='#2184ad';g.fillStyle='#68cef5';g.fill();g.stroke();oval(g,131,221,10,20,'white')
  }else{
    for(let s of sides) {
      g.strokeStyle='#fffdfa';g.lineWidth=40
      for(let i=0;i<2;i++){
        g.beginPath();g.moveTo(160+s*27,210);g.lineTo(160+s*95,104);g.stroke()
        g.strokeStyle='#ffb61d';g.lineWidth=28
      }
    }
  }
  const by=group(p,face)
  if(face==='excited'){
    for(let s of sides)sticker(by,map,2.7,2.7,4.8*s,5.45,5.8).rotation.z=-s*.85
  }else sticker(by,map,face==='worried'?2.4:3.03,3.1,face==='curious'?3.8:6.15,face==='worried'?4.45:5.8,5.8).rotation.z=face==='joy'?-.16:0
  return by
}

export function makeHead(root) {
  const head=group(root,'head')
  head.scale.y=1.038
  // Separated ceramic crown, back shell and side ribs around the glass.
  shell(head,c.shade,[[-3.64,2.4,2.65,-.48],[-3.35,4.37,3.83,-.42],[-2.65,5.32,4.3,-.49],[-1.26,5.93,4.48,-.65],[.7,5.99,4.48,-.7],[2.2,5.53,4.42,-.54],[3.65,4.28,3.5,-.4],[4.25,2.21,2.4,-.5]])
  shell(head,{...c.white,mode:9},[[.15,5.91,4.71,-.53],[.31,6.045,4.89,-.54],[1.68,5.98,5.02,-.4],[2.7,5.47,4.85,-.39],[3.64,4.41,4.1,-.45],[4.21,3.03,3.25,-.44],[4.58,1.1,1.52,-.41]])
  shell(head,{...c.white,mode:9},[[-3.76,2.59,2.9,-.47],[-3.5,4.53,3.86,-.57],[-2.76,5.48,4.49,-.6],[-1.28,6.01,4.84,-.58],[.03,6.05,4.88,-.54],[.1,5.93,4.74,-.5]])
  for (const part of head.children) {
    // Recess the front shell behind the separate lenses, keeping the rear crown intact.
    const g=part.geometry, a=g.attributes.position
    for(let i=0;i<a.count;i++){
      const y=a.getY(i),z=a.getZ(i)
      if(z>1.12 && y<2.4 && y> -2.61)a.setZ(i,1.12+(z-1.12)*.39)
    }
    g.computeVertexNormals()
  }
  const eyes=[], blush=[]
  for (const s of sides) {
    const ear=group(head,'ear hub',s*5.66,.04,-.64)
    for (const [r,x,d,m] of [[2.37,0,.39,c.seal],[2.28,.2,.73,c.iron],[2.14,.53,.72,c.white],[1.88,.91,.23,c.shade],[1.7,1.02,.35,c.rim],[1.47,1.21,.23,c.coal],[1.28,1.32,.17,c.iron],[.94,1.414,.09,c.steel]] as any[]) disc(ear,m,r,d,x*s,0,0,'x',.085)
    disc(ear,c.iron,.778,.079,s*1.465,0,0,'x',.028)
    disc(ear,c.steel,.623,.065,s*1.481,0,0,'x',.018,10)
    for(let i=0;i<6;i++) {
      const t=i*Math.PI/3
      rivet(ear,1.257*s,1.579*Math.cos(t),1.579*Math.sin(t),.058,'x',s,c.bronze)
    }
    for(const u of sides){
      block(ear,c.iron,.63,1.52,1.26,.21*s,0,2.25*u,.16)
      block(ear,c.bronze,.28,.52,.45,.53*s,0,1.99*u,.06)
      rivet(ear,.7*s,0,2.01*u,.12,'x',s,c.gold)
    }
    const temple=plate(head,c.white,[[s*4.47,-.58],[s*4.83,-1],[s*5.4,.14],[s*5.15,1.38],[s*4.58,2.21],[s*4.28,1.7]],1.12,5.62,.1,-.71*s)
    eyes.push(display(head,s))
    // Front jaw wraps onto the side, with three individually recessed vent inserts.
    const cheek=group(head,'cheek',2.17*s,-1.54,5.13)
    cheek.rotation.y=s*.69
    plate(cheek,c.white,[[0,-1.64],[.18*s,-.06],[3.03*s,1.24],[3.96*s,.66],[3.47*s,-.76],[.32*s,-1.94]],.88,-.41,.09)
    for (let i=0;i<3;i++){
      const x=(1.05+i*.81)*s, y=-.81+i*.347
      const vent=group(cheek,'vent',x,y,.085)
      vent.rotation.z=s*.49
      block(vent,c.shade,.48,1.065,.085,0,0,-.01,.035)
      block(vent,c.gap,.36,.955,.078,0,0,.044,.03)
      block(vent,c.iron,.28,.06,.034,0,-.39,.087,.01)
    }
    rivet(cheek,.39*s,-1.31,.093,.076)
    const b=group(head,'blush',1.58*s,-1.422,5.55)
    for(let i=-1;i<=1;i++)ball(b,paint('#ff8786',.6,0,0,.61),.097,.276,.041,i*.326,-.33,0).rotation.z=-.53
    blush.push(b)
    rivet(cheek,3.24*s,.41,.095,.077)
    const brow=[[.02,1.71],[1.06,2.93],[3.93,3.68],[4.42,3.31],[4.05,2.48],[1.24,1.83],[.25,.82],[.02,.82]].map(([x,y])=>[x*s,y])
    plate(head,c.shade,brow,.98,5.12,.145,-s*.46)
    plate(head,c.white,brow,.49,5.56,.101,-s*.46)
    plate(head,c.white,[[s*4.15,2.32],[s*4.59,3.02],[s*5.18,1.93],[s*4.57,1.41]],.92,6.26,.08,-s*.72)
  }
  plate(head,c.white,[[-2.1,-1.68],[0,-1.49],[2.1,-1.68],[2,-3.05],[1.33,-3.43],[-1.33,-3.43],[-2,-3.05]],1.23,4.66,.125)
  block(head,c.shade,.56,3.2,1.11,0,-.13,4.91,.16)
  block(head,c.light,.38,2.67,.36,0,-.13,5.34,.08)
  plate(head,c.crimson,[[-.7,-3.67],[-.8,-2.83],[-.52,-2.43],[.52,-2.43],[.8,-2.83],[.7,-3.67]],.71,5.3,.09)
  block(head,c.red,1.215,1.19,.56,0,-3.22,5.596,.15).rotation.x=.21
  // Rear service panel and helmet camera.
  const rear=group(head,'rear hatch',0,.12,-5.23);rear.rotation.y=Math.PI
  block(rear,c.white,3.08,3.37,.45,0,.16,0,.2)
  for(let i=-1;i<=1;i++)block(rear,c.gap,1.91,.299,.13,0,.16+i*.5,.234,.064)
  for(const s of sides){
    rivet(rear,s*1.21,1.49,.234,.086)
    rivet(rear,s*1.22,-1.13,.227,.086)
    block(head,c.iron,.41,2.23,1.88,s*5.56,.05,-2.95,.13)
  }
  block(head,c.crimson,2.33,1.14,7.46,0,4.08,-.48,.38)
  block(head,c.red,2.33,1.14,3.52,0,3.94,-2.8,.33)
  block(head,c.coal,1.62,.29,.11,0,3.94,-4.65,.05)
  for(const s of sides){
    const a=group(head,'crown service',s*2.26,.92,-5.18)
    a.rotation.y=Math.PI-s*.177
    rivet(a,0,.77,.035,.102)
    rivet(a,0,-.47,.039,.083)
    block(a,c.shade,.436,.165,.138,0,1.166,.012,.056)
    rivet(head,s*4.88,.32,2.688,.086)
  }
  const camera=group(head,'camera',0,4.85,1.66)
  block(camera,c.red,2.68,2.52,3.46,0,0,0,.84)
  const lens=group(camera,"oculus",0,0,.53)
  disc(lens,c.iron,1.015,.19,0,.08,1.173)
  disc(lens,c.gap,.846,.11,0,.08,1.26)
  ring(lens,c.steel,.768,.043,0,.08,1.34)
  disc(lens,c.glass,.745,.24,0,.08,1.349)
  ball(lens,c.mint,.494,.494,.12,0,.08,1.45)
  ball(lens,c.spark,.142,.137,.045,-.196,.27,1.573)
  const V=group(head,'V pivot',0,2.94,5.55)
  plate(V,c.crimson,[[-1.08,.61],[0,.98],[1.08,.61],[.68,-.17],[0,-.83],[-.68,-.17]],.98,-1.26,.11)
  const wings=sides.map(s=>makeWing(V,s))
  block(V,c.crimson,1.29,1.29,.69,0,0,.29,.2).rotation.z=.785
  block(V,c.red,1.055,1.055,.66,0,0,.57,.17).rotation.z=.785
  const accents=['curious','excited','joy','worried'].map(k=>emblem(head,k))
  let state
  function pose(a:Eyes={},angles?:number[],elapsed=Infinity,show=true) {
    state={eyes:a,angles:angles||faces[a.face||'calm'],elapsed,show}
    const face=a.face||'calm'
    eyes.forEach(draw=>draw(a))
    accents.forEach(o=>{
      const sweat=o.name==='worried'
      o.visible=show&&o.name===face && (!sweat || elapsed>=4)
      o.position.y=sweat?.64*(1-T.MathUtils.smoothstep(elapsed,4,8)):0
    })
    blush.forEach(o=>o.visible=face==='shy'||!!a.sweet)
    wings.forEach((o,i)=>{
      const deg=(angles||faces[face])[i]
      // Drooping blades swing forward first so that they can clear the brow.
      const lift=T.MathUtils.smoothstep(deg,-8,32)
      o.position.z=.59-.61*lift
      o.children[0].rotation.y=sides[i]*(.319+.123*lift)
      o.rotation.z=sides[i]*deg*rad
    })
  }
  pose()
  return {head,wings,pose,last:()=>state}
}
