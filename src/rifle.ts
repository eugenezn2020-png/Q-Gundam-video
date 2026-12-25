import {c,paint,group,block,disc,ring,plate,rivet,sides,rad} from './kit.js'

// A single, solid-colour toy prop. Local +X follows the beam and +Y is the sight line.
export function rifle(dock){
  const gun=group(dock,'beam rifle',-.06,.38,-1.64)
  gun.scale.setScalar(.936)
  gun.rotation.order='YXZ'
  gun.rotation.set(0,-.155,-.755)
  const blued=paint('#374452',.4,.5,.72)
  const edge=paint('#59616a',.36,.51,.66)
  const boot=paint('#302a30',.71,.08,.38)
  const enamel=paint('#e2cda9',.46,.19,.83)
  const oxide=paint('#a33d27',.47,.31,.62)
  const frame=group(gun,'receiver')
  plate(frame,c.coal,[[-3.68,.78],[-3.27,1.18],[2.85,1.18],[3.44,.67],[3.44,-.82],[2.91,-1.24],[-2.69,-1.24],[-3.68,-.47]],1.95,0,.113)
  block(frame,c.iron,6.84,.38,1.94,-.07,.99,0,.1)
  block(frame,edge,5.44,.24,1.46,-.01,1.26,0,.063)
  plate(frame,blued,[[-3.46,.67],[-3.2,.94],[.59,.94],[-.16,-.14],[-.16,-.94],[-2.75,-.94],[-3.46,-.51]],2.15,0,.086)
  // One swept ceramic nose with a diagonal paint stripe. No side or dorsal display.
  const hood=[[.84,1.09],[2.86,1.09],[3.64,.39],[3.64,-.69],[3.2,-1.07],[.15,-1.07],[.15,-.03]]
  plate(frame,c.shade,hood,2.23,0,.125)
  plate(frame,enamel,hood,2.42,0,.078)
  for(const s of sides){
    plate(frame,c.red,[[1.15,1.03],[1.66,1.03],[.4,-.94],[.21,-.94],[.21,-.45]],.037,s*1.299,.015)
    plate(frame,c.navy,[[1.94,.11],[3.48,.11],[3.48,-.37],[1.61,-.37]],.042,s*1.305,.033)
    plate(frame,edge,[[2.06,.026],[3.4,.026],[3.4,-.105],[1.98,-.105]],.046,s*1.337,.008)
    rivet(frame,2.58,.68,s*1.307,.126,'z',s,c.bronze)
    rivet(frame,2.99,-.763,s*1.307,.104,'z',s,c.steel)
    // Radiused side hub echoes the round ear pivots of 01.
    disc(frame,c.coal,.674,.173,-2.46,.04,s*1.158,'z',.045)
    disc(frame,edge,.552,.182,-2.46,.04,s*1.218,'z',.054,12)
    disc(frame,c.gap,.394,.1,-2.46,.04,s*1.306,'z',.025)
    disc(frame,c.rim,.282,.141,-2.46,.04,s*1.337,'z',.041,12)
    block(frame,c.seal,.284,.074,.032,-2.46,.04,s*1.41,.014).rotation.z=-.66
    plate(frame,c.coal,[[-1.6,.6],[.04,.6],[-.23,.24],[-1.56,.24]],.054,s*1.169,.026)
    block(frame,edge,1.068,.081,.081,-.946,.323,s*1.193,.029)
    rivet(frame,-.521,-.474,s*1.167,.106,'z',s)
  }
  // Recessed lower saddle for the supporting palm.
  const shoe=group(gun,'fore-end',2.04,-1.34,0)
  block(shoe,c.iron,2.83,.404,1.964,0,0,0,.126)
  block(shoe,boot,2.57,.244,1.71,0,-.189,0,.106)
  // Sight hood, sapphire inset and brass lip.
  block(frame,c.coal,2.32,.253,1.20,-1.32,1.436,0,.074)
  plate(frame,blued,[[-2.38,1.59],[-1.98,2.015],[-.79,2.015],[-.34,1.59]],.969,0,.075)
  disc(frame,c.iron,.438,1.923,-1.35,2.026,0,'x',.077)
  disc(frame,boot,.477,.404,-2.271,2.026,0,'x',.081)
  disc(frame,edge,.485,.461,-.44,2.026,0,'x',.066)
  disc(frame,c.rim,.414,.098,-.196,2.026,0,'x',.028)
  disc(frame,c.glass,.327,.111,-.171,2.026,0,'x',.036)
  // Open stock. The triangular window is real negative space between the rails.
  const stock=group(gun,'shoulder stock',-.304,0,0)
  stock.scale.x=.924
  block(stock,c.coal,1.18,1.58,1.52,-3.733,.182,0,.17)
  block(stock,edge,.466,1.737,1.638,-3.971,.182,0,.106)
  plate(stock,blued,[[-7.59,.97],[-4.06,.97],[-4.06,.24],[-6.89,.14],[-7.21,-.2],[-7.69,-.22]],1.272,0,.092)
  plate(stock,edge,[[-7.61,-1.728],[-4.11,-.402],[-4.11,-.04],[-4.465,-.04],[-7.63,-1.173]],.917,0,.076)
  plate(stock,c.iron,[[-7.847,.973],[-7.18,.973],[-7.043,-.72],[-7.161,-2.138],[-7.915,-2.138]],1.442,0,.118)
  plate(stock,boot,[[-8.208,1.087],[-7.83,1.087],[-7.827,-2.206],[-8.286,-2.206],[-8.159,-.62]],1.622,0,.114)
  plate(stock,enamel,[[-7.609,1.043],[-7.259,1.365],[-5.018,1.365],[-4.599,.777],[-7.609,.777]],1.478,0,.072)
  for(const s of sides){
    plate(stock,oxide,[[-7.851,.556],[-7.337,.556],[-7.244,-1.449],[-7.85,-1.688]],.074,s*.85,.039)
    rivet(stock,-7.572,-1.257,s*.927,.142,'z',s,c.rim)
    rivet(stock,-5.062,.435,s*.735,.103,'z',s)
  }
  // A tilted grip with a short heel. The named pivot is at the centre of the fingers.
  const grip=group(gun,'grip',-2.464,-2.684,0)
  grip.rotation.z=-13*rad
  block(grip,c.iron,1.287,3.388,1.087,0,.033,0,.231)
  block(grip,boot,1.173,2.687,1.202,-.043,-.158,0,.178)
  for(const s of sides){
    plate(grip,blued,[[-.458,1.045],[.374,1.045],[.397,-1.179],[-.472,-1.179]],.081,s*.611,.059)
    rivet(grip,-.057,.748,s*.711,.123,'z',s,c.rim)
    rivet(grip,-.057,-.969,s*.711,.113,'z',s)
    for(const y of [-.48,-.14,.2])block(grip,boot,.657,.091,.074,-.044,y,s*.706,.039).rotation.z=.24
  }
  block(grip,c.coal,1.623,.409,1.421,-.022,-1.634,0,.131)
  block(grip,c.red,1.498,.156,1.306,-.022,-1.84,0,.06)
  // Curved guard with an open centre and a recessed trigger.
  const guard=group(gun,'guard')
  plate(guard,edge,[[-1.937,-2.633],[-.335,-2.633],[.296,-1.812],[.296,-1.19],[-.001,-1.19],[-.001,-1.727],[-.485,-2.366],[-1.937,-2.366]],.512,0,.056)
  plate(guard,c.rim,[[-1.503,-1.166],[-1.105,-1.166],[-1.231,-1.705],[-1.104,-2.063],[-1.347,-1.984],[-1.544,-1.717]],.375,0,.046)
  const tube=group(gun,'emitter')
  disc(tube,c.iron,.927,3.038,4.664,0,0,'x',.072)
  disc(tube,edge,1.097,.577,3.764,0,0,'x',.071,12)
  disc(tube,c.coal,.984,.354,4.142,0,0,'x',.068)
  disc(tube,blued,.803,2.98,5.668,0,0,'x',.067)
  for(const x of [4.787,5.62])ring(tube,c.coal,.91,.057,x,0,0,'x')
  disc(tube,c.coal,1.019,1.557,6.898,0,0,'x',.112,12)
  disc(tube,edge,1.091,.322,6.267,0,0,'x',.062,12)
  disc(tube,blued,1.054,.713,6.894,0,0,'x',.078,12)
  disc(tube,c.rim,1.108,.637,7.676,0,0,'x',.089)
  disc(tube,c.seal,.922,.178,7.983,0,0,'x',.048)
  disc(tube,c.coal,.811,.218,8.066,0,0,'x',.048)
  disc(tube,c.gap,.673,.088,8.154,0,0,'x',.023)
  disc(tube,c.glass,.462,.066,8.197,0,0,'x',.021)
  ring(tube,c.mint,.422,.026,8.232,0,0,'x')
  const muzzle=group(gun,'muzzle',8.246,0,0)
  // Keep material variation on the character and sprite unchanged.
  let n=0
  gun.traverse(o=>{if(o.isMesh && ++n>37)o.userData.detailSeed=600+n})
  return {gun,grip,stock,muzzle,shoe}
}
