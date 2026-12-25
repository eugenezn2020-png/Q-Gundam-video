import {play,frame,finish,debris} from './polish.js'
import {T,WorldLayer} from './layer.js'
import {V,world,peak,ease} from './drives.js'
import {createRig} from './rig.js'
import {makeSprite} from './sprite.js'
import {makeDetails} from './finishDetails.js'
import {RegenTransition} from './regen.js'
import {lighting} from './worlds.js'
import {blocking} from './blocking.js'
import {frameShot} from './boardCamera.js'
import {scenery,slide,business} from './business.js'
import {display} from './workshop.js'
import {composite} from './boardFX.js'
import {rubber,sweep} from './erase.js'
import {keyboard} from './keybed.js'
import {costume} from './costume.js'

export function direct(studio){
  const stage=studio.world,rig=createRig(stage),spirit=makeSprite(stage)
  studio.prepare()
  const outfit=makeDetails(rig,spirit),act=blocking(rig,spirit),sweets=costume(rig)
  const sets=[],phone=display(stage),regen=new RegenTransition()
  const sheet=document.createElement('canvas'),g=sheet.getContext('2d',{willReadFrequently:true})
  const screen=p=>{const v=p.clone().project(studio.lens);return [(1+v.x)*480,(1-v.y)*270]}
  const exposure=document.createElement('canvas'),mix=exposure.getContext('2d')
  // Short exposure on the quicker reaches, with a single legible overlay
  // at the central sample. Never average a cut, a held pose or a new world.
  const intervals=[[196,202],[208,223],[273,292],[371,399],[401,414],[606,613],[616,625],
    [663,678],[845,851],[870,874],[903,912],[1059,1061],[1063,1088],[1090,1119],[1135,1138],[1148,1168]]
  async function shoot(opts){
    // Returning from a frame in the opening reel must undo hide(), including on seeks.
    rig.root.visible=true
    if(intervals.some(([l,r])=>opts.board>=l&&opts.board<=r)){
      exposure.width=opts.w;exposure.height=opts.h
      if(opts.take && opts.w>=960){
        const fast=opts.board<415?.105:.158
        for(const [dt,alpha] of [[-fast,1],[fast,.5],[-fast*.5,.5],[fast*.5,1/3]]){
          await sample({...opts,samples:14},dt,alpha)
        }
        return sample(opts,0,.42)
      }
      await sample(opts,opts.take?-.185:-.104,1)
      await sample(opts,opts.take?.185:.104,.5)
      return sample(opts,0,.46)
    }
    return sample(opts,0,0)
  }
  async function sample(opts,offset,alpha){
    const {board:f,w=960,h=540,res=1024,samples=16,ss=1}=opts
    const a=act(f+offset),Q=play(a,opts),camera=frameShot(a)
    frame(camera,Q)
    a.f=f
    const {eyes,head,pet,feet,S,outer}=a
    sweets(a)
    const film=await phone(f,opts.replay||opts.freeze,opts.position)
    const width=Math.round(w*ss),height=Math.round(h*ss)
    const draw=(id,pass=null)=>{
      const layer=sets[id]??(sets[id]=scenery(stage,id))
      const skin=id===8?1:id
      layer.root.visible=true
      slide(layer,f)
      outfit(skin)
      const fx=new WorldLayer(stage,id,f,a)
      business(fx,a,id)
      keyboard(fx,a)
      if(id===7)rubber(fx,f+offset,camera)
      debris(fx,a,Q)
      fx.bake(0)
      if(id===7)fx.near.traverse(o=>{if(o.isMesh)o.userData.terrain=false})
      let [key,rim,keyTint,skyFill,edgeTint,soft,blur]=lighting[skin-1]
      if(f>=504&&f<561){
        const flash=ease(505,511,f)*(1-ease(551,561,f))
        keyTint=[.74+.23*flash,.53-.07*flash,.44-.24*flash];skyFill=[.46-.37*flash,.54+.09*flash,.67+.12*flash]
        edgeTint=[3.55+7.9*flash,1.69+3.6*flash,.62+.51*flash];blur=.86+.46*flash
      }
      if(f>=606&&f<696){
        const b=peak(606,611,631,f)+peak(617,623,659,f)+peak(662,665,696,f)*1.4
        edgeTint=[4.1+b*3.7,1.57+b*.83,.35];keyTint=[.83+b*.3,.47,.39]
      }
      if(f>=1185&&f<1192){key=[1,.2,.52];keyTint=[.61,2.23,3.12]}
      if(outer){
        const sun=ease(1475,1499,f)
        blur=.49+.73*ease(1320,1390,f)-.36*sun
        keyTint=[.8-.07*sun,.53,.41+.03*sun]
        skyFill=[.46+.02*sun,.45+.09*sun,.69-.02*sun]
      }
      if(f>=1053&&f<=1157)blur=.28
      const worldShot={...camera,id:skin,tyres:feet.flat(),key,rim,keyTint,skyFill,edgeTint,soft,blur,phase:f%60,pass}
      if(f>=504&&f<561)worldShot.cinema=f-503
      if(id===7){worldShot.strokes=sweep(f+offset);worldShot.blur=.19}
      if(outer)worldShot.focusZ=a.depth*ease(1282,1321,f)*(1-ease(1389,1416,f))
      if(id===1)worldShot.phase=(a.hold?632:f)-420
      if(outer)worldShot.phase=f-1230
      finish(worldShot,Q)
      studio.render({w:width,h:height,span:camera.span,at:camera.at,worldShot,radius:outer?55:41,floor:false,res,samples,
        focus:(S===17&&f>=943?pet:eyes).toArray(),bounce:spirit.root.visible?pet.toArray():[0,90,0],raw:true})
      layer.root.visible=false
      fx.remove()
    }
    const id=outer?8:f>=420?1:S,step=f%60
    if(f<=427&&step<8){
      const [old,next]=regen.prepare(width,height)
      draw(S-1,old);draw(id,next)
      const p=world(rig.body.t).project(studio.lens)
      const axis=[[.28,1],[-.88,.36],[-.68,-.83],[.88,.67],[-.16,-1]][S-4]
      regen.resolve(studio,step,new T.Vector2(.5+p.x*.5,.51+p.y*.5),new T.Vector2(...axis).normalize(),2801+S*377)
    }else draw(id)
    sheet.width=w;sheet.height=h
    if(alpha){
      mix.globalAlpha=alpha;mix.imageSmoothingQuality='high'
      mix.drawImage(studio.gl.domElement,0,0,w,h)
      if(offset)return
    }
    g.imageSmoothingQuality='high';g.drawImage(alpha?exposure:studio.gl.domElement,0,0,w,h)
    if(f>=1483){
      // Once square to the display, sample the film directly at the projected
      // glass coordinates. Avoid a second resampling pass at the loop seam.
      const [x,y]=screen(V(-44.2,31.8,0)),[r,b]=screen(V(10.2,1.2,0))
      g.save();g.globalAlpha=ease(1483,1496,f)
      g.drawImage(film,x*w/960,y*h/540,(r-x)*w/960,(b-y)*h/540)
      g.restore()
    }
    g.scale(w/960,h/540)
    const met={f,S,glitch:a.glitch,eyes:screen(eyes),pet:spirit.root.visible?screen(pet):null,
      hands:[screen(a.right),screen(a.left)],muzzle:screen(a.muzzle),feet:feet.flat().map(screen),
      tips:rig.face.wings.map((wing,i)=>screen(wing.getObjectByName('gold blade').localToWorld(V((i?1:-1)*6.6,0,0))))}
    if(outer)Object.assign(met,{touch:screen(a.touch),goal:screen(a.goal),miss:a.touch.distanceTo(a.goal),extension:a.slide,position:opts.position})
    if(a.contact)Object.assign(met,{contact:screen(a.contact),goal:screen(a.keyboard.right),miss:a.contact.distanceTo(a.keyboard.right),enter:screen(a.keyboard.caps[6].center),del:screen(a.keyboard.caps[0].center),travel:a.keyboard.caps[0].depth})
    const text=composite(g,a,met,screen)
    window.frameData={...met,text}
    return opts.canvas ? sheet : sheet.toDataURL()
  }
  shoot.hide=()=>{rig.root.visible=spirit.root.visible=false;phone(0,'')}
  return shoot
}
