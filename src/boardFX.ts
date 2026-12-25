import {rng} from './kit.js'
import {ease,peak,key,V,clamp} from './drives.js'
import {letterbox} from './cinema.js'
import {prompt} from './prompt.js'
function heart(g,x,y,r,t,c){
  g.save();g.translate(x,y);g.scale(r,r);g.rotate(t);g.fillStyle=c
  g.beginPath();g.moveTo(0,1)
  g.bezierCurveTo(-2,-.34,-.83,-1.53,0,-.63)
  g.bezierCurveTo(.83,-1.53,2,-.34,0,1);g.fill()
  g.fillStyle='#fff9ed';g.beginPath();g.ellipse(-.58,-.49,.18,.09,-.56,0,6.29);g.fill()
  g.restore()
}
function reflection(g,m,f){
  const image=g.canvas,s=image.width/960
  const [x,y]=m.eyes
  const q=peak(757,765,787,f)
  g.save()
  const cx=529,cy=Math.max(460,Math.max(...m.feet.map(p=>p[1]))+86),rx=243*q,ry=58*q
  g.beginPath();g.ellipse(cx,cy,rx,ry,-.036,0,6.29);g.lineWidth=3.5;g.strokeStyle="#ffefa3";g.stroke();g.clip()
  g.fillStyle='#506378';g.fillRect(0,300,960,240)
  g.globalAlpha=.86
  for(let i=0;i<148;i+=2){
    const shift=Math.sin(i*.42+f*.42)*1.1+Math.cos(i*.31-f*.23)*.63
    const src=clamp(y+99-i*1.36,0,532)
    g.drawImage(image,0,src*s,image.width,3.5*s,shift,cy-70+i,960,2.27)
  }
  g.fillStyle='#6eaad639';g.fillRect(0,300,960,240);g.restore()
  for(let i=0;i<3;i++){
    const w=(i/3+f*.023)%1
    g.lineWidth=1.72;g.strokeStyle='rgba(255,251,202,'+(1-w)*q+')'
    g.beginPath();g.ellipse(cx-54,cy-10,242*w,52*w,0,.38,4.51);g.stroke()
  }
}
export function composite(g,a,m,project){
  const {f,pet,S}=a,r=rng(9122),P=(a,b,c)=>peak(a,b,c,f),E=(a,b)=>ease(a,b,f)
  const [x,y]=m.eyes
  // Short, world-specific accents stay attached to the contact point.
  if(f<420){
    const pop=(start,point,count,dist,angle,tint,life=7)=>{
      const d=f-start
      if(d<0||d>=life||!point)return
      const [u,v]=point,q=d/life
      g.save();g.translate(u,v);g.rotate(angle)
      for(let i=0;i<count;i++){
        g.save();g.rotate((i-(count-1)/2)*.51)
        const rr=dist*(1+.68*q),width=(i%2?5:8)*(1-q)
        g.beginPath();g.moveTo(-width*.14,-rr);g.lineTo(-width,-rr-25+14*q)
        g.lineTo(width,-rr-25+14*q);g.closePath()
        g.fillStyle=tint;g.strokeStyle='#3b252ecb';g.lineWidth=2.36*(1-q);g.stroke();g.fill();g.restore()
      }
      g.restore()
    }
    pop(207,m.pet,4,39,.34,'#ffe388')
    pop(224,m.pet,3,44,.71,'#8fffff')
    pop(274,m.feet[0],3,74,-1.4,'#fff169')
    pop(289,m.pet,3,41,.92,'#fff16f')
    if(a.fish)pop(316,project(a.fish.clone().add(V(-2.64,0,0))),3,22,0,'#ffdf49')
    pop(396,m.pet,3,45,-1.28,'#fffdf0')
  }
  if(f>=308&&f<360){
    function bubble(x,y,d){
      const b=g.createRadialGradient(x,y,0,x,y,d)
      b.addColorStop(0,'#309afa04');b.addColorStop(.67,'#24a7de0c');b.addColorStop(.91,'#b0fdfd68');b.addColorStop(1,'#edffffeb')
      g.fillStyle=b;g.beginPath();g.arc(x,y,d,0,6.29);g.fill()
      g.fillStyle='#e4ffff';g.beginPath();g.ellipse(x-d*.38,y-d*.51,d*.32,d*.14,-.64,0,6.29);g.fill()
    }
    for(let i=0;i<58;i++){
      const q=(r()+f*(.005+r()*.008))%1
      bubble(r()*960+Math.sin(q*10)*11,540-540*q,1+r()**3*7)
    }
    const [u,v]=project(a.bubble)
    if(f>337)bubble(u,v,43*E(337,344))
  }
  if(f>601&&f<686){
    g.save();g.globalCompositeOperation='screen'
    for(const [t,u,v] of [[606,726,274],[617,128,249],[662,391,363]]){
      const d=f-t
      if(d<0||d>51)continue
      const bright=clamp(1-d/31),a=1-E(t+32,t+51)
      const L=g.createRadialGradient(u,v,5,u,v,393)
      L.addColorStop(0,'#ffab61');L.addColorStop(.43,'#fe651486');L.addColorStop(1,'#fa874400')
      g.globalAlpha=.79*bright;g.fillStyle=L;g.fillRect(0,0,960,540)
      for(let j=0;j<66;j++){
        g.globalAlpha=a*(.42+r()*.57)
        const vx=(r()-.5)*26,vy=-r()*18-1,xx=u+vx*d,yy=v+vy*d+.226*d*d
        g.lineWidth=.65+r()*2.2;g.strokeStyle=j%3?'#ff9922':'#fff0a1'
        g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+vx*.78,yy+(vy+.45*d)*.78);g.stroke()
      }
    }
    g.restore()
    if(f>=662&&f<675){
      g.save();g.translate(x+137,y-71);g.rotate(.28);g.scale(E(662,665),E(662,665))
      g.font='900 71px Inter';g.strokeStyle='#3d2131';g.lineWidth=8;g.strokeText('!!',0,0)
      g.fillStyle='#fff143';g.fillText('!!',0,0);g.restore()
    }
  }
  if(f>752&&f<794)reflection(g,m,f)
  if(f>821&&f<928){
    for(let i=0;i<93;i++){
      const t=i<3?822+i*4:869+Math.floor(r()*15)
      const v=clamp((f-t)/(i<3?32:48))
      if(v===0||v===1)continue
      const u=2.39*i-.16+r()*.42,d=142+377*r()
      const px=480+Math.cos(u)*(201+d*v),py=253+Math.sin(u)*d*v-337*v+419*v*v
      if(f>=877&&f<=905&&((Math.abs(py-y)<81&&Math.abs(px-x)<246)||Math.hypot(px-m.pet[0],py-m.pet[1])<87))continue
      if(i<3||i%4===0)heart(g,px,py,(i<3?31:18)*Math.sin(Math.PI*v)**.5,u*.18+v*1.33,'#ff4786')
      else{
        g.save();g.translate(px,py);g.rotate(u+v*12)
        g.fillStyle=['#ffa1e5','#fff354','#71fff0','#ff6d89','#f3fa89'][i%5]
        if(i%3===1){g.fillRect(-2,-11,4,22);g.fillRect(-10,-2,20,4)}
        else g.fillRect(-4,-9,8,17)
        g.restore()
      }
    }
    if(f>=906)for(let i=0;i<110;i++){
      const q=clamp((f-906)/(13+r()*14))
      if(q>=1)continue
      const xx=480+Math.cos(i*2.4)*(71+q*(280+390*r())),yy=262+Math.sin(i*2.4)*382*q+225*q*q
      g.fillStyle=['#ffb3ca','#fff0d2','#fcd050'][i%3]
      g.beginPath();g.arc(xx,yy,(5+14*r())*(1-q),0,6.29);g.fill()
    }
  }
  if(f>=998&&f<1058){
    const amp=P(998,1016,1028)+.41*P(1028,1045,1058)
    for(let i=0;i<32;i++){
      const theta=i*2.4
      g.strokeStyle='#fff4d975';g.lineWidth=1+r()*2
      g.beginPath();g.moveTo(480+Math.cos(theta)*628,270+Math.sin(theta)*446)
      g.lineTo(480+Math.cos(theta)*(628-amp*(160+201*r())),270+Math.sin(theta)*(446-amp*(104+114*r())));g.stroke()
    }
    for(let k of [0,3]){
      const [x,y]=m.feet[k]
      const t=P(1004,1019,1029)
      if(t>0){
        const G=g.createLinearGradient(x,y,x-57,y+98)
        G.addColorStop(0,'#e6ffff');G.addColorStop(.3,'#47e8ff');G.addColorStop(1,'#55adff00')
        g.fillStyle=G;g.beginPath();g.moveTo(x-9,y);g.lineTo(x-73*t,y+133*t);g.lineTo(x+14,y);g.fill()
      }
    }
  }
  const value=prompt(g,a,m)
  if(f>=504&&f<561)letterbox(g,f,m)
  return value
}
