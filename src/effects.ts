import {rng} from './kit.js'
import {V,peak,clamp,ease} from './drives.js'

// Break up the original lettering and its glass carrier along the same Voronoi edges.
export function fracture(){
  const rand=rng(280103)
  const spots=Array.from({length:58},(_,i)=>{
    const q=(i<18?.26:1)
    return [(rand()-.5)*920*q,(rand()-.5)*284*q]
  })
  return spots.map(([x,y],i)=>{
    let poly=[[-460,-142],[460,-142],[460,142],[-460,142]]
    spots.forEach(([u,v],j)=>{
      if(i===j)return
      const side=([a,b])=>(u-x)*(a-(u+x)*.5)+(v-y)*(b-(v+y)*.5)
      const piece=[]
      poly.forEach((a,k)=>{
        const b=poly[(k+1)%poly.length],p=side(a),q=side(b)
        if(p<=0)piece.push(a)
        if((p<=0)!==(q<=0))piece.push([a[0]+(b[0]-a[0])*p/(p-q),a[1]+(b[1]-a[1])*p/(p-q)])
      })
      poly=piece
    })
    const angle=Math.atan2(y*1.8,x)+.52*(rand()-.5),r=23+rand()*40
    return {poly,x,y,dx:Math.cos(angle)*r+14,dy:Math.sin(angle)*r-10,spin:(rand()-.5)*.43,phase:rand()*.48}
  })
}
const shard=fracture()
function panel(cursor){
  const plate=document.createElement('canvas')
  plate.width=920;plate.height=284
  const p=plate.getContext('2d')!
  function card(x,y,w,h,r,fill,stroke,line){
    p.beginPath();p.roundRect(x,y,w,h,r)
    p.fillStyle=fill;p.fill();p.lineWidth=line;p.strokeStyle=stroke;p.stroke()
  }
  card(9,24,902,251,62,'#407f78','#213f48',13)
  const glass=p.createLinearGradient(16,0,90,256)
  glass.addColorStop(0,'#fffced');glass.addColorStop(.5,'#e5f9e9');glass.addColorStop(1,'#b7e2d8')
  card(9,8,902,247,62,glass,'#213f48',12)
  card(21,19,878,224,49,'#ffffff0a','#f7fff6',7)
  card(35,32,850,200,39,'#ffffff13','#7eb9aa',5)
  card(685,61,167,150,31,'#5b9283','#3d6b62',6)
  card(685,50,167,142,28,'#9dddc9','#36665e',6)
  p.lineJoin='round';p.lineCap='round';p.beginPath()
  p.moveTo(804,90);p.lineTo(804,134);p.lineTo(738,134);p.moveTo(761,109);p.lineTo(736,134);p.lineTo(761,157)
  p.strokeStyle='#183b41';p.lineWidth=17;p.stroke()
  p.font='700 134px Noto';p.textAlign='left';p.fillStyle='#1a3236';p.fillText('搞毛啊！',92,178)
  if(cursor)p.fillRect(612,66,9,126)
  return plate
}
export function finishing(project,rig,pose) {
  let g
  const plates=[panel(false),panel(true)]
  const cache=new Map()
  for(let i=0;i<156;i++){
    const a=pose(i)
    cache.set(i,a.wheels.map(ws=>ws[0].clone().setY(0)))
  }
  const strike=pose(465)
  const target=strike.muzzle.clone().addScaledVector(strike.muzzle.clone().sub(strike.bore).normalize(),17)
  // Stable drawing space in centimetres; all contact origins are projected from the rig.
  const dot=(x,y,r,color)=>{
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  // Accumulate glows after vector coverage. Use explicit pixel maths instead of the
  // browser's gradient dither, which changes with draw order across captures.
  const glows=[],tracks=[]
  let trackPass=false
  // Capsule coverage removes platform rounding at the endpoints of these tiny hot streaks.
  function tyreMarks(buf,w,h,scale){
    const px=x=>Math.round(x*scale*64)/64
    for(const [sx,sy,ex,ey,width,color,alpha] of tracks){
      const x=px(sx),y=px(sy),u=px(ex),v=px(ey),r=px(width)*.5
      const dx=u-x,dy=v-y,inv=1/Math.max(.00001,dx*dx+dy*dy)
      const rgb=color.slice(1).match(/../g).map(k=>parseInt(k,16))
      const mx=Math.min(w,Math.ceil(Math.max(x,u)+r+1)),my=Math.min(h,Math.ceil(Math.max(y,v)+r+1))
      for(let j=Math.max(0,Math.floor(Math.min(y,v)-r-1));j<my;j++){
        for(let i=Math.max(0,Math.floor(Math.min(x,u)-r-1));i<mx;i++){
          const a=i+.5-x,b=j+.5-y,t=clamp((a*dx+b*dy)*inv)
          const coverage=clamp(r+.5-Math.sqrt((a-t*dx)**2+(b-t*dy)**2))
          const k=4*(j*w+i),m=Math.round(coverage*alpha*256)
          for(let c=0;c<3;c++)buf[k+c]=(buf[k+c]*(256-m)+rgb[c]*m+128)>>8
        }
      }
    }
    tracks.length=0
  }
  const haze=(x,y,r,color)=>glows.push([x,y,r,color,g.globalAlpha])
  function light(size){
    if(!glows.length&&!tracks.length)return
    const w=g.canvas.width,h=g.canvas.height
    const img=g.getImageData(0,0,w,h),buf=img.data
    if(tracks.length)tyreMarks(buf,w,h,size)
    for(const [xx,yy,rr,c,opacity] of glows){
      const x=Math.round(xx*size*64)/64,y=Math.round(yy*size*64)/64,r=Math.round(rr*size*64)/64
      if(r<.4)continue
      const [red,green,blue,a]=c.slice(1).match(/../g).map(k=>parseInt(k,16))
      const strength=a/255*(Math.round(opacity*1024)/1024)
      const endX=Math.min(w,Math.ceil(x+r)),endY=Math.min(h,Math.ceil(y+r))
      for(let j=Math.max(0,Math.floor(y-r));j<endY;j++) {
        for(let i=Math.max(0,Math.floor(x-r));i<endX;i++) {
          const q=((i+.5-x)**2+(j+.5-y)**2)/(r*r)
          if(q>=1)continue
          const k=(j*w+i)*4,v=strength*Math.floor((1-Math.sqrt(q))**1.5*2048)/2048
          buf[k]+=Math.round(red*v);buf[k+1]+=Math.round(green*v);buf[k+2]+=Math.round(blue*v)
        }
      }
    }
    g.putImageData(img,0,0)
    glows.length=0
  }
  const stroke=(x,y,u,v,w,color)=>{
    if(trackPass){tracks.push([x,y,u,v,w,color,g.globalAlpha]);return}
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=Math.round(w*256)/256;g.lineCap='round';g.stroke()
  }
  const twinkle=(x,y,r,t,color)=>{
    g.save();g.translate(x,y);g.rotate(t);g.beginPath()
    for(let i=0;i<8;i++){
      const length=i%2?r*.22:r
      g.lineTo(Math.cos(i*.785398)*length,Math.sin(i*.785398)*length)
    }
    g.closePath();g.fillStyle=color;g.fill();g.restore()
  }
  return (f,info,size,context)=>{
    g=context
    g.save();g.scale(size,size)
    const pos=v=>project(v).map(k=>Math.round(k/size*256)/256)
    const rand=rng(280190)
    trackPass=f<155.5
    if(trackPass){
      // Skids stay on the test floor after the wheels leave the contact point.
      for(const index of [0,1]){
        for(let i=118;i<Math.min(Math.floor(f)-1,137);i++){
          const a=pos(cache.get(i)[index]),b=pos(cache.get(i+1)[index])
          if(a[0]>pos(info.wheels[index][0])[0]-1.2)continue
          g.globalAlpha=.45*ease(118,122,i)*(1-ease(131,137,i))
          stroke(...a,...b,.54,'#221b22');stroke(a[0],a[1]+.28,b[0],b[1]+.28,.17,'#483128')
        }
      }
      g.globalAlpha=1
      // Rear sparks inherit wheel speed, fly ballistically, and leave a short hot trail.
      for(let i=2;i<=140;i++){
        const burst=i>=118&&i<=137
        for(let j=0;j<(burst?9:3);j++){
          const k=rand()>.59?1:0
          const p=cache.get(i)[k],t=f-i
          const speed=(.36+rand()*1.27)*(burst?1:.48)
          const up=(.15+rand()*.84)*(burst?1:.55)
          const energy=rand()
          if(t<0||t>14||(!burst&&(i>47&&i<96||energy<.42)))continue
          const at=t=>pos(p.clone().add(V(-speed*t,Math.max(.03,up*t-.063*t*t),t*(.26-energy*.4))))
          let [x,y]=at(t),[a,b]=at(Math.max(0,t-.67))
          if(x>pos(info.wheels[k][0])[0]-.4)continue
          g.globalAlpha=(1-ease(3,13,t))*(burst?1:.79)

          haze(x,y,.64,'#ff630066')
          stroke(x,y,a,b,.06+energy*.078,'#ffb229')
          if(t<6)stroke(x,y,x,y,.154,'#ffffbf')

        }
      }
      for(let j=0;j<38;j++){
        const alpha=peak(118,131,154,f)
        const age=clamp((f-(118+rand()*14))/21)
        const [x,y]=pos(cache.get(121+Math.floor(rand()*13))[0])
        g.globalAlpha=alpha*(1-age)*.7
        haze(x-age*rand()*10,y-age*rand()*6,.51+age*3.7,'#ffdab455')
      }
      g.globalAlpha=1
    }

    if(f<120||f>=450&&f<469){
      rig.lower.forEach(({vents},i)=>{
        if(i===1||!vents[0].visible||Math.sin(rig.root.rotation.y)<.71&&f<150)return
        const v=vents[0],p=v.localToWorld(V(0,0,-.18))
        const [x,y]=pos(p),len=v.scale.z
        const next=pos(v.localToWorld(V(0,0,-2.44)))
        haze(x,y,2.46,'#30ceff9e')
        stroke(x,y,...next,.48,'#3e96ff98');stroke(x,y,...next,.159,'#b5fff6')
        stroke(x+.12,y-.18,next[0]-1.07*len,next[1]-.24,.087,'#69ddff99')
      })
    }
    if(f>177&&f<244||f>=277&&f<295){
      const [x,y]=pos(info.focus)
      const q=peak(181,188,194,f)+peak(202,209,216,f)+peak(220,225,237,f)+peak(278,284,291,f)
      for(let j=0;j<3;j++){
        twinkle(x+2.6+.6*j,y-(j%2)*1.11-.35,.5*q*(1-j*.21),f*.095+.46*j,'#ffe07d')
      }
    }
    if(f>=313&&f<330){
      const [x,y]=pos(info.contact),q=peak(316,319,327,f)
      haze(x,y,1.1*q+.01,'#92fffb77')
      twinkle(x-.21,y-.21,.49*q,q*.36,'#fff4b8')
      for(let j=0;j<4;j++){
        const angle=3.3+j*.69,r=ease(318,326,f)*1.29
        twinkle(x+Math.cos(angle)*r,y+Math.sin(angle)*r,.21*q,r,'#ffd966')
      }
    }
    if(f>=385&&f<404){
      const [x,y]=pos(info.gunPos)
      const q=peak(387,390,396,f)
      haze(x,y,3.29*q+.009,'#67fbff66')
      twinkle(x-1.31,y-.46,q*1.58,q*.22,'#a8fdfb')
    }

    if(f>=428.5){
      const [x,y]=pos(target)
      const tick=f-465.74,tex=plates[f<456&&f>=443?0:1]
      const scale=.0262
      g.save();g.translate(x,y);g.transform(1,.021,-.058,1,0,0);g.scale(scale,scale)
      if(tick<0){
        g.shadowColor='#6dfff68a';g.shadowBlur=size*1.43
        g.drawImage(tex,-460,-142)
      }else{
        for(const {x,y,dx,dy,spin,poly,phase} of shard){
          const t=Math.max(0,tick-phase*2)
          g.save()
          g.globalAlpha=(1-ease(9+phase*28,22+phase*32,t))*(1-ease(390,555,-x-dx*t))
          g.translate(x+dx*t,y+dy*t+1.72*t*t)
          g.rotate(spin*t);g.scale(Math.cos(phase*t),1)
          g.translate(-x,-y)
          g.beginPath();poly.forEach(([u,v])=>g.lineTo(u,v));g.closePath()
          g.strokeStyle='#dcfff8';g.lineWidth=5;g.stroke()
          g.clip();g.drawImage(tex,-460,-142)
          g.fillStyle=t%6<1?'#d2fffca9':'#34e4c835'
          g.fillRect(-460,-142,920,284)
          g.restore()
        }
      }
      g.restore()

      const [a,b]=pos(info.muzzle),charge=peak(440,464,465,f)
      if(charge>0) {
        haze(a,b,charge*3.7,'#2fedff8a')
        twinkle(a,b,charge*1.59,f*.21,'#c6feff')
        for(let j=0;j<12;j++){
          const q=(f*.088+rand())%1,angle=rand()*6.28
          dot(a+Math.cos(angle)*q*3.3,b+Math.sin(angle)*q*3.3,charge*.085*(1-q),'#aaffff')
        }
      }
      if(f>=464.7&&f<469){
        const q=1-ease(465,469,f)
        const u=ease(466,470,f),v=f<466?.84:1
        const begin=pos(strike.muzzle),sx=begin[0]+u*(x-begin[0]),sy=begin[1]+u*(y-begin[1])
        if(u<1){
          for(const [r,color] of [[3,'#00cfee42'],[1.36,'#13feffd8'],[.65,'#ffffff']]){
            stroke(sx,sy,begin[0]+v*(x-begin[0]),begin[1]+v*(y-begin[1]),r*q,color)
          }
        }
        twinkle(begin[0],begin[1],3.73*q,f*.14,'#e5ffff')
        twinkle(begin[0],begin[1],3.71*q,f*.14+.7,'#87fdea')
        haze(begin[0],begin[1],q*5.4,'#49e4fff9')
      }
      if(tick>=0&&tick<22){
        const q=1-ease(0,11,tick)
        haze(x,y,q*14+.02,'#36efdbee')
        twinkle(x,y,q*7.6,.69,'#f5fffb')
        g.globalAlpha=q
        g.lineWidth=.11+q*.3;g.strokeStyle='#cffff7';g.beginPath();g.arc(x,y,2.6+1.28*tick,0,Math.PI*2);g.stroke()
        for(let j=0;j<68;j++){
          const angle=rand()*6.283,r=rand()*1.61+.48
          const cx=x+Math.cos(angle)*r*tick,cy=y+Math.sin(angle)*r*tick+.027*tick*tick
          g.globalAlpha=1-ease(5,22,tick)
          twinkle(cx,cy,rand()*.42,tick*.3+angle,'#75f4fa')
        }
      }
    }
    g.restore()
    light(size)
  }
}
