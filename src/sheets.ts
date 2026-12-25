// This file is the only place that reads the model sheet. Render inputs never include these pixels.
const art = new Map<string, HTMLImageElement>()
async function read(name:string) {
  const im=new Image()
  im.src=name==='ref'?'/reference/gmini_sheet.png':'/out/rig/stills/'+name+'.png'
  await im.decode()
  art.set(name,im)
}
const names=['front','three-quarter','profile','back','curious','shy','excited','worried','steady','joy','sprite','palm']
const navy='#182c40', red='#bd3b23',blue='#244e94',ivory='#fffbf2', taupe='#e2d5c0'
const W=2520
function sheet(height:number) {
  const el=document.createElement('canvas')
  el.width=W;el.height=height
  const g=el.getContext('2d')!
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function label(t,x,y,size,col=navy,align='left',weight=700){
    g.fillStyle=col; g.font=weight+' '+size+'px Inter, Noto';g.textAlign=align
    g.fillText(t,x,y)
  }
  function bar(title,sub,section){
    for(const d of [0,33]){
      g.save();g.transform(1,0,-.4,1,0,0)
      box(124+d,58,23,46,red)
      g.restore()
    }
    label('01',190,104,65,navy,'left',900)
    label(title,316,100,52)
    label(sub,2218,96,31,blue,'right')
    label(section+'   /   03',2430,96,31,red,'right',850)
    box(88,140,W-176,3,navy)
  }
  function ref(x,y,w,h,src:number[]){
    g.drawImage(art.get('ref')!,...src,x,y,w,h)
  }
  function still(name,x,y,w,h){
    g.drawImage(art.get(name)!,x,y,w,h)
  }
  function cap(x,y,w,tag,id=''){
    label(tag,x,y,31,navy)
    if(id)label(id,x+w-9,y,26,blue,'right',750)
    box(x,y+21,w,2,taupe)
  }
  function paired(x,y,w,h){
    label('设定',x+w*.25,y+h+41,26,'#80644c','center')
    label('渲染',x+w*.75,y+h+41,26,blue,'center')
  }
  box(0,0,W,height,ivory)
  return {el,g,box,label,bar,ref,still,cap,paired}
}
function turn(){
  const t=sheet(2010)
  t.bar('四视图对照','同一套绑定  /  正交摄影  /  28 cm','01')
  ;['正面','前侧','左向侧面','背面'].forEach((name,i)=>{
    let x=88+1190*(i%2),y=214+912*Math.floor(i/2)
    t.cap(x,y,1154,name,['0°','35°','−90°','180°'][i])
    t.ref(x,y+43,573,780,[[20,449,276,376],[298,449,276,376],[555,449,276,376],[822,449,276,376]][i])
    t.still(names[i],x+581,y+43,573,780)
    t.paired(x,y+43,1154,780)
  })
  return t.el
}
function expressions(){
  const t=sheet(1276)
  t.bar('六种表情对照','双眼、瞳孔与独立金翼','02')
  ;['好奇','害羞','兴奋','担心','坚定','欣喜'].forEach((name,i)=>{
    const x=88+789*(i%3),y=211+534*Math.floor(i/3)
    t.cap(x,y,766,name,['一高一低','低头侧望','双弧笑眼','垂翼缩瞳','斜切眼睑','星芒亮眼'][i])
    const srcX=[9,194,372,556,740,927][i]
    t.ref(x,y+41,380,367,[srcX,834,179,173])
    t.g.drawImage(art.get(names[4+i])!,54,14,672,649,x+386,y+41,380,367)
    t.paired(x,y+41,766,367)
  })
  return t.el
}
function sprite(){
  const t=sheet(1636)
  t.bar('小精灵与掌心尺度','独立耳部控制  /  约 3 cm','03')
  t.cap(88,216,1156,'设定图局部','01  +  小精灵')
  t.cap(1276,216,1156,'绑定渲染','托举姿态')
  t.ref(88,260,1156,706,[231,0,729,446])
  t.still('palm',1276,260,1156,706)
  t.cap(88,1040,562,'设定图局部','放大')
  t.ref(88,1083,562,486,[759,115,113,98])
  ;['sprite','sprite-wave','sprite-side'].forEach((name,i)=>{
    const x=682+594*i
    t.cap(x,1040,562,['正面','招手','侧面'][i],'渲染')
    t.still(name,x,1083,562,486)
  })
  return t.el
}
function clean(cl:string[]){
  const t=sheet(2200)
  t.bar('角色绑定样张','四视图  /  六种表情  /  掌心精灵','01')
  t.box(2222,55,220,57,ivory);t.label('第 2 阶段',2432,97,31,red,'right')
  for(let i=0;i<4;i++)t.still(names[i],88+i*588,181,580,791)
  for(let i=0;i<6;i++){
    t.still(names[4+i],88+392*i,1010,384,339)
    t.label(['好奇','害羞','兴奋','担心','坚定','欣喜'][i],280+392*i,1392,29,navy,'center')
  }
  t.still('palm',88,1447,1131,692)
  t.still('sprite',1230,1447,799,692)
  cl.forEach((c,i)=>{
    t.box(2098,1454+i*101,93,64,c)
    t.label(c,2226,1499+i*101,32,navy)
  })
  return t.el
}
function stack(pages){
  const t=sheet(pages.reduce((h,v)=>h+v.height,0))
  let y=0
  pages.forEach(p=>{t.g.drawImage(p,0,y);y+=p.height})
  return t.el
}
export async function comparisons() {
  await Promise.all([...names,'ref','sprite-wave','sprite-side'].map(read))
  const palette=await (await fetch('/palette.json')).json()
  const colors=Object.values(palette.colors).map(x=>x.hex)
  const a=turn(), b=expressions(), d=sprite(), all=stack([a,b,d])
  const small=document.createElement('canvas')
  small.width=W/2;small.height=Math.floor(all.height/2)
  const m=small.getContext('2d')!
  m.imageSmoothingQuality='high';m.drawImage(all,0,0,small.width,small.height)
  return Object.fromEntries(Object.entries({turnaround:a,expressions:b,partners:d,comparison:all,preview:small,lineup:clean(colors)})
     .map(([name,el])=>[name,el.toDataURL()]))
}
