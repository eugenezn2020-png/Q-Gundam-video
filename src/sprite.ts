import * as T from 'three'
import {group,block,ball,line,plate,shell,c,paint,sides,rad,sticker,canvas} from './kit.js'

// Also built in cm. The origin is at the contact patch below the two feet.
export function makeSprite(parent) {
  const root=group(parent,'little light')
  const cheeks={...paint('#fff6ed',.6,.01,0,.22),mode:7}
  const pearl=paint('#ebfaff',.48,.02,0,.27)
  const ice={...paint('#81defa',.15,.1,0,.91),mode:5}
  const pupil=paint('#24141b',.22,.06,0,.018)
  const body=group(root,'breath',0,1.355,0)
  ball(body,cheeks,1.5,1.31,1.264)
  const ears=[], eyes=[],paws=[],feet=[]
  for(const s of sides){
    // Translucent appearance from a luminous core, blue falloff and white Fresnel edge.
    const ear=group(body,'ear',s*.52,1.03,-.039)
    ear.scale.set(1.16,.892,1.21)
    shell(ear,ice,[[0,.121,.103,0,.94],[.394,.216,.16,0,.98],[.793,.316,.177,0,.98],
      [1.263,.386,.237,0,.99],[1.571,.339,.21,0,1],[1.753,.239,.146,0,.99],[1.846,.103,.087,0,1],[1.874,.008,.007,0,1]])
    line(ear,c.spark,[[s*.194,1.563,.183],[s*.245,1.44,.19],[s*.259,1.282,.19]],.032)
    const eye=group(body,'eye',s*.552,.196,1.151)
    eye.rotation.set(-.145,s*.326,0)
    ball(eye,pupil,.204,.231,.062)
    ball(eye,c.spark,.057,.056,.027,-.048,.084,.056)
    ball(eye,c.mint,.024,.021,.017,.065,-.092,.052)
    const paw=group(body,'arm',s*1.302,-.223,.151)
    ball(paw,ice,.157,.346,.161,0,-.212,0)
    ball(paw,pearl,.202,.212,.199,0,-.499,.08)
    feet.push(ball(root,ice,.254,.225,.326,s*.602,.224,.521))
    ears.push(ear);eyes.push(eye);paws.push(paw)
  }
  const smile=group(body,'smile',0,-.04,1.255)
  const mouth=paint('#612631',.66,0,0,.17)
  plate(smile,mouth,[[-.222,.074],[-.132,.064],[0,.094],[.142,.065],[.222,.086],[.18,-.093],[.099,-.167],[0,-.201],[-.109,-.167],[-.184,-.079]],.036,.001,.013)
  ball(smile,paint('#ff8896',.58,0,0,.3),.145,.071,.017,0,-.111,.022)
  function pose({tilt=0,left=36,right=42,blink=0,wave=0,squish=0,kick=[0,0]}={}){
    body.rotation.z=tilt*rad;body.scale.set(1+.36*squish,1-squish,1+.36*squish)
    body.position.y=1.355-squish
    ears[0].rotation.z=left*rad;ears[1].rotation.z=-right*rad
    paws[0].rotation.z=-(119+wave)*rad;paws[1].rotation.z=57*rad
    eyes.forEach(eye=>eye.scale.y=1-.94*blink)
    feet.forEach((foot,i)=>{foot.position.y=.224+.17*kick[i];foot.position.z=.521+.28*kick[i]})
    smile.scale.y=1-blink*.66
  }
  pose()
  return {root,body,pose,ears,paws,feet,eyes}
}
