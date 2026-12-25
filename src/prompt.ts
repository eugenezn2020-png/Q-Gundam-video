import {keys,deletes} from './blocking.js'
import {peak,key,ease,clamp,mix} from './drives.js'
import {fracture} from './effects.js'

const lines=[
  ['让画面更有电影感',[438,442,446,454,458,464,469,476]],
  ['加点爆炸',[561,566,577,583]],
  ['让主角更可爱',[678,685,690,701,712,719]],
  ['再可爱点。',[795,797,799,802,804]],
  ['还要更可爱！',[845,846,849,850,852,853]],
  ['搞毛啊！',keys]
]
export function input(f){
  let id=f<557?0:f<675?1:f<792?2:f<843?3:f<1089?4:5
  const [text,beats]=lines[id]
  const count=beats.filter(k=>k<=f).length-(id===4?deletes.filter(k=>k<=f).length:0)
  const value=text.slice(0,count)
  const cursor=f>=1139&&f<=1146?f>=1141&&f<=1145:f>=1170||f%23<14||beats.some(k=>f-k>=0&&f-k<=3)
  return {id,text,value,cursor}
}
const plaque=document.createElement('canvas')
plaque.width=1840;plaque.height=284
const p=plaque.getContext('2d')
function paint(f,txt,cursor,w,h,size,typing){
  p.setTransform(1840/w,0,0,284/h,0,0)
  p.clearRect(0,0,w,h)
  function tile(x,y,b,d,r,c,line='',stroke=2){
    p.beginPath();p.roundRect(x,y,b,d,r);p.fillStyle=c;p.fill()
    if(line){p.lineWidth=stroke;p.strokeStyle=line;p.stroke()}
  }
  function grad(...cs){
    const g=p.createLinearGradient(0,1,0,h-5)
    cs.forEach((s,i)=>g.addColorStop(i/(cs.length-1),s))
    return g
  }
  function dot(x,y,r,c){
    p.beginPath();p.arc(x,y,r,0,6.29);p.fillStyle=c;p.fill()
  }
  const rim=grad('#ffffd5','#f8d79a','#ac6028','#8d451c','#ffd77b','#874422')
  const navy=grad('#7da4a2','#305765','#183e4c','#152f40','#263b40','#0e1621')
  const glass=grad('#73918c','#a5d5c2','#e4fae6','#fffce5','#fff7dd','#b2e4c7','#658e89')
  const edge='#111727',cy=h*.465
  tile(2,9,w-4,h-11,28,'#11212f',edge,3)
  tile(3,6,w-6,h-8,27,navy,'#373339')
  tile(2,2,w-4,h-10,26,navy,edge,3)
  tile(5,4,w-10,h-15,23,navy,rim,3.8)
  tile(9,8,w-18,h-24,20,'#123443','#0b2535',1.6)
  // End cheeks with inset brass screws and a blue-green pilot lamp.
  for(const x of [18,w-18]){
    for(let y of [21,h-29]){
      dot(x,y+1,5.5,'#091723');dot(x,y,4.4,rim)
      p.save();p.translate(x,y);p.rotate(-.62)
      tile(-3,-.76,6,1.5,.6,'#583115');p.restore()
    }
    for(let i=-1;i<2;i++)tile(x-4.6,cy+6*i-1.48,9.2,3,1.4,i?'#537380':'#86ffe1')
  }
  const end=typing?29:112,glassW=w-29-end
  tile(27,9,glassW+4,h-25,16,'#061724','#648287',1.1)
  tile(30,12,glassW-2,h-32,13,glass,rim,1.9)
  p.save()
  p.beginPath();p.roundRect(32,14,glassW-6,h-36,11);p.clip()
  for(let y=14;y<h-18;y+=3)tile(29,y,glassW,.8,0,'#0067470e')
  const sweep=60+((f*3.3+234)%870)
  p.transform(1,0,-.49,1,0,0)
  tile(sweep,8,44,h,0,'#ffffff3c');tile(sweep+52,8,12,h,0,'#ffffff57')
  p.restore()
  const del=deletes.includes(f)
  p.save();p.translate(63,cy)
  dot(0,2,21,'#e8ffe8');dot(0,0,21,'#172638');dot(0,0,19,rim);dot(0,0,16.2,'#194858')
  p.fillStyle=del?'#ff7c52':'#9bffdf';p.beginPath()
  p.moveTo(0,-14)
  for(let k=0;k<4;k++){p.quadraticCurveTo(2,-2,13.7,0);p.rotate(Math.PI/2)}
  p.fill();dot(-7,-8,2.3,'#fffbd1');p.restore()
  tile(92,cy-h*.214,1.5,h*.428,1,'#5b8d867e')
  const actual=Math.min(size, (w-119-end)/Math.max(1,input(f).text.length))
  p.textAlign='left';p.textBaseline='middle';p.font='700 '+actual+'px Noto'
  p.fillStyle='#ffffff';p.fillText(txt,106,cy+3)
  p.fillStyle='#112d38';p.fillText(txt,106,cy+1)
  const pen=106+p.measureText(txt).width+3-(/[！。]$/.test(txt)?actual*.37:0)
  if(cursor||del){
    p.save();p.shadowColor=del?'#ff8542':'#27edb8';p.shadowBlur=13
    tile(pen,cy-actual*.53,4.5,actual*.99,1.4,del?'#c63511':'#007763')
    for(let s of [-1,1])tile(pen-2.8,cy-actual*.04+s*actual*.48,10,2,1,'#164b44')
    p.restore()
  }
  if(!typing){
    const clicked=[504,606,750,820,869,1139,1140].includes(f)
    p.save();p.translate(w-69,cy)
    tile(-36,-36,74,75,16,'#0a1524','#486471',2)
    tile(-33,-32,68,68,14,'#156762','#091928',2)
    p.translate(0,clicked?6:0)
    const cap=p.createLinearGradient(0,-34,0,28)
    cap.addColorStop(0,'#ecfff0');cap.addColorStop(.18,'#95f6d3');cap.addColorStop(.9,'#44caad');cap.addColorStop(1,'#188078')
    tile(-33,-34,68,62,13,clicked?'#fff694':cap,'#a7f7d8',1.6)
    tile(-28,-29,58,52,10,'#42ac9a25','#248675',1.35)
    p.beginPath();p.lineWidth=5.6;p.lineCap='round';p.lineJoin='round';p.strokeStyle='#113946'
    p.moveTo(17,-18);p.lineTo(17,1);p.lineTo(-16,1);p.moveTo(-5,-10);p.lineTo(-17,1);p.lineTo(-5,12)
    p.stroke();p.restore()
  }
}
const frags=fracture()
function burst(g,f,x,y,w,h,m){
  const t=f-1185,u=clamp((t-1)/13)
  g.save();g.translate(x,y);g.scale(w/920,h/284)
  for(const {x,y,poly,dx,dy,spin,phase} of frags){
    const r=Math.hypot(x/460,y/142)
    const v=Math.max(0,t-1-r*3-phase)
    const m=v*(.63+phase*.6)
    g.save()
    g.translate(x+dx*m*.79,y+dy*m+v*v*.96)
    g.rotate(spin*v*.64)
    g.scale(1-.29*u,.99-.29*Math.sin(spin*v)**2)
    g.translate(-x,-y)
    g.beginPath()
    for(const [a,b] of poly)g.lineTo(a,b)
    g.closePath()
    if(v>0){g.strokeStyle='#efffff';g.lineWidth=3;g.stroke()}
    g.clip()
    g.drawImage(plaque,-460,-142,920,284)
    g.restore()
  }
  g.restore()
  const [a,b]=m.muzzle
  if(t<=5){
    g.save();g.globalCompositeOperation='lighter'
    const v= [1,.91,.56,.39,.18,.08][t]
    g.globalAlpha=v
    for(const [color,d] of [['#009fff65',51],['#00edffaa',26],['#deffff',10]]){
      g.lineWidth=d;g.strokeStyle=color
      g.beginPath();g.moveTo(a,b);g.lineTo(x+(t?280:-50),y+(t?-7:0));g.stroke()
    }
    for(const [xx,yy,r] of [[a,b,67],[x,y,118]]){
      const flash=g.createRadialGradient(xx,yy,0,xx,yy,r)
      flash.addColorStop(0,'#ffffff');flash.addColorStop(.27,'#81ffffe8');flash.addColorStop(1,'#00acff00')
      g.fillStyle=flash;g.fillRect(xx-r,yy-r,2*r,2*r)
    }
    g.restore()
  }
  g.save()
  for(let i=0;i<96;i++){
    const theta=i*2.4,d=(i*7.279%1)*212+62
    const xx=x+Math.cos(theta)*d*u,yy=y+Math.sin(theta)*d*u*.76+55*u*u
    g.save();g.translate(xx,yy);g.rotate(theta*3+t*.24)
    g.fillStyle=i%3?'#dcffff':'#73dad6';g.strokeStyle='#2a657597'
    g.beginPath();g.moveTo(0,-6);g.lineTo(i%7,3);g.lineTo(-2,5);g.closePath();g.fill();g.stroke();g.restore()
  }
  g.restore()
}
export function prompt(g,a,m){
  const f=a.f,E=(l,r)=>ease(l,r,f),K=(...v)=>key(f,...v)
  if(f<430||f>512&&f<557||f>616&&f<675||f>756&&f<792||f>825&&f<843||f>871&&f<1008||f>1199)return ''
  const {id,text,value,cursor}=input(f)
  const back=f>=1053&&f<=1146
  const size=[56,60,58,60,69,68,56][id]
  let w=[682,488,580,536,624,646,734][id],h=id===4||id===5?119:104
  let x=480,y=62
  if(f<1008){
    y+=K(430,-142,438,5,445,0,504,0,512,-148,557,-142,562,2,566,0,606,0,616,-152,675,-135,678,0,750,0,756,-157,792,-125,795,0,820,0,825,-139,843,-139,845,0,869,0,872,-154)
    if(id===4){y+=4+1.74*Math.cos(f*1.41);x+=2.4*Math.sin(f*2.17)}
  }else{
    if(f<1062){
      const t=E(1013,1027),k=E(1047,1062)
      const touch=(m.hands[0][1]+m.hands[1][1])*.5
      y=mix(-112,Math.min(461,touch+72),t)
      y=mix(y,467,k)
      w=557+64*k
      y+=12*E(1021,1029)*(1-E(1048,1058))
    }else{
      const retract=E(1146,1167),throwOff=E(1169,1180)
      w=621-100*retract-89*throwOff
      y=476+a.hit*4+3*retract-234*throwOff
      x=480+26*retract+199*throwOff
      if(f>=1170)h-=18*throwOff
    }
  }
  paint(f,value,cursor,w,h,size,back)
  if(f>=1185&&f<=1199){burst(g,f,x,y,w,h,m);return value}
  if(f>=1062&&f<1146){
    for(const k of [...deletes,...keys,1139]){
      const time=f-k
      if(time<0||time>4||!m.contact)continue
      const [u,v]=k===1139?m.enter:m.contact
      g.save()
      g.translate(u,v)
      g.globalAlpha=1-time*.25
      for(let i=0;i<6;i++){
        const t=3.43+i*.5
        const offset=29+time*6
        g.lineCap='round'
        for(const [c,l] of [['#c14616',5],['#fff6a5',2.6]]){
          g.beginPath();g.moveTo(offset*Math.cos(t),offset*Math.sin(t))
          g.lineTo((offset+12)*Math.cos(t),(offset+12)*Math.sin(t))
          g.strokeStyle=c;g.lineWidth=l;g.stroke()
        }
      }
      g.restore()
    }
  }
  g.save()
  g.shadowColor='#0a383c62';g.shadowBlur=13;g.shadowOffsetY=5
  g.drawImage(plaque,x-w/2,y-h/2,w,h);g.restore()
  return value
}
