import {livery} from './livery.js'
import {materialSkin,landscape,develop} from './worldLight.js'
import * as T from 'three'
import {paint, shape, canvas, rng, c} from './kit.js'

// Repeatable small paint chips and oxide freckles. Each part receives its own local-space offset.
function damageMap(){
  const {ctx:g,map}=canvas(1024), rand=rng(2801)
  g.fillStyle='#000';g.fillRect(0,0,1024,1024)
  for(let i=0;i<950;i++){
    let x=rand()*1024,y=rand()*1024
    const s=i<125?rand()*11+1:rand()*3
    g.fillStyle=i%4===0?'#fff':'#fc7777'
    g.globalAlpha=rand()*.85+.15
    for(let j=0;j<6;j++){
      g.beginPath();g.ellipse(x,y,rand()*s,.14*s+rand()*.64*s,rand()*2.2,0,Math.PI*2);g.fill()
      x+=s*(rand()-.5);y+=s*(rand()-.5)
    }
    if(i<100){
      g.strokeStyle='#aaf';g.lineWidth=.47+rand()*1.24;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*50-25,y+rand()*38-19);g.stroke()
    }
  }
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.NoColorSpace
  return map
}
const vs=`
out vec3 obj,localN,N,P;
out vec2 coords;
void main(){
  obj=position;localN=normal;
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(transpose(inverse(mat3(modelMatrix)))*normal);
  coords=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fs=`
precision highp float;
in vec3 obj,localN,N,P;
in vec2 coords;
uniform sampler2D chips,art;
uniform vec3 albedo;
uniform float salt,age,rough,metal,glow;
uniform int mode,skin;
uniform bool terrain;
uniform bool aperture;
layout(location=0) out vec4 base;
layout(location=1) out vec4 normalR;
layout(location=2) out vec4 posG;
float hash(vec3 v) {
  v=fract(v*vec3(.119,.113,.107));v+=dot(v,v.yzx+13.19);return fract((v.x+v.y)*v.z);
}
float noise(vec3 p){
  vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(mix(hash(a),hash(a+vec3(1,0,0)),b.x),mix(hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)),b.x),b.y),
     mix(mix(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),b.x),mix(hash(a+vec3(0,1,1)),hash(a+1.),b.x),b.y),b.z);
}
void main(){
  if(aperture && abs(obj.x)<1.76 && obj.y>.06 && obj.y<3.12 && obj.z>-.64)discard;
  vec3 nn=normalize(N), color=albedo;
  float e=glow, r=rough, alloy=metal;
  if(mode>=1 && mode<=3){
    vec4 tex=texture(art,coords);
    if(tex.a<.46)discard;
    color=tex.rgb;
    if(mode==2){e=glow*(0.28+1.02*smoothstep(.022,.59,tex.r));r=.49;}
    if(mode==3)e=glow< -5.?-6.:1.;
  }
  if(mode==6||mode==8){
    float angle=atan(obj.x,obj.z);
    vec2 xy=vec2((angle-(mode==6?.306:-.306))*.626,(obj.y+.32)/3.27)+.5;
    xy.y-=(xy.x-.5)*(mode==6?.08:-.08);
    if(obj.z< -1.69)xy=vec2(-obj.x/4.29,(obj.y+.25)/3.93)+.5;
    bool stripeOnly=obj.z< -1.69;
    vec4 mark=textureLod(art,xy,1.);
    if(stripeOnly&&xy.y>.496)mark.a=0.;
    if(all(greaterThan(xy,vec2(.0)))&&all(lessThan(xy,vec2(1.)))) color=mix(color,mark.rgb,mark.a);
  }
  if(mode==16){
    float edge=1.-abs(dot(nn,normalize(cameraPosition-P)));
    float pile=.65*noise(obj*19.)+.35*noise(obj*41.);
    color*=.855+pile*.27;
    color+=vec3(1.,.77,.75)*(.07+pile*.47)*pow(edge,2.);
    e+=.18*edge;
  }
  if(mode==7){
    vec3 u=vec3(abs(obj.x)-.915,obj.y+.101,obj.z);
    float f=(1.-smoothstep(.048,.299,length(u.xy*vec2(.84,1.07))))*step(.0,u.z);
    color=mix(color,vec3(1.,.245,.245),f*.93);
  }
  if(mode==9&&obj.z>0.){
    float seam=abs(obj.x)+.61*max(.0,obj.y)+.03*obj.y*obj.y;
    color*=.26+.74*smoothstep(.013,.047,abs(seam-5.94));
  }
  if(mode==9&&obj.z<0.){
    float u=abs(obj.x), y=obj.y;
    float seam=min(abs(u-1.62-.086*max(y,.0)),abs(max(max(u-4.,1.74-u),abs(y+.44)-2.33)));
    float line=smoothstep(.012,.039,seam);
    color=mix(color*vec3(.21,.165,.15),color,line);
    if(abs(y-1.87)<.075 && u>1.8)color*=.75;
  }
  if(mode==4)e=-2.;
  if(mode==5){
    float edge=1.-abs(dot(nn,normalize(cameraPosition-P)));
    color=mix(vec3(.06,.55,.84),vec3(.74,1.,1.),smoothstep(.12,.71,edge));
    color+=vec3(.34,.21,.17)*(1.-smoothstep(.0,.34,edge));
    e=.91+pow(edge,2.)*1.18;
  }
  if(age>.0) {
    vec3 p=obj+salt;
    vec3 weights=pow(abs(normalize(localN)),vec3(8.));weights/=dot(weights,vec3(1.));
    vec3 chip=texture(chips,p.yz*.069).rgb*weights.x+texture(chips,p.xz*.069).rgb*weights.y+texture(chips,p.xy*.069).rgb*weights.z;
    float stain=noise(p*1.5)*.42+noise(p*4.7)*.29+noise(p*16.)*.29;
    float patina=terrain?1.:(skin==3?.055:skin==5?.015:skin==6?.12:1.);
    float wear=age*patina;
    float dirt=wear*clamp(.12*(stain-.36)+smoothstep(.58,.93,stain)*.48,0.,1.);
    float fleck=smoothstep(.29,.875,chip.r+stain*.32)*wear;
    if(mode==10 && (skin<3||skin==4||skin==7)) {
      // Blunted, bare metal lip on the most frequently scuffed face of each skate.
      float rim=(1.-smoothstep(2.025,2.53,obj.y));
      float scars=noise(p*9.4)*.36+noise(p*4.)*.5+noise(p*16.)*.14;
      float exposed=smoothstep(.78,.848,scars+rim*.28);
      color=mix(color,vec3(.33,.264,.24),exposed);
      if(abs(obj.y-2.384)<.021)color*=.59;
    }
    if(mode==6||mode==8){
      float edge=1.-smoothstep(-1.86,-1.46,obj.y);
      color=mix(color,vec3(.41,.21,.087),edge*smoothstep(.53,.72,stain)*patina);
    }
    color=mix(color,vec3(.19,.067,.022),dirt);
    color=mix(color,mix(vec3(.165,.066,.018),vec3(.405,.323,.239),chip.g),fleck);
    color+=color*patina*((noise(p*29.)-.5)*.09+smoothstep(.17,.5,chip.b-chip.r)*.36);
    r+=dirt*.33+fleck*.15;
  }
  ${materialSkin}
  base=vec4(color,alloy+(terrain?2.:0.));normalR=vec4(nn,r);posG=vec4(P,e);
}`
const planeVS=`varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`
const sampleFS=`
varying vec2 tc;
uniform sampler2D posMap,nMap,depthMap;
uniform mat4 shadow;
uniform vec3 sun;
uniform vec3 gain;
uniform float reach,delta;
void main(){
  vec4 p=texture2D(posMap,tc);
  vec3 n=texture2D(nMap,tc).xyz;
  if(dot(n,n)<.3){gl_FragColor=vec4(0.);return;}
  float nl=dot(n,sun);
  vec3 tex=(shadow*vec4(p.xyz+n*delta,1.)).xyz*.5+.5;
  float d=(tex.z-texture2D(depthMap,tex.xy).r)*100.;
  float vis=1.-smoothstep(.003,.039,d);
  vis=mix(vis,1.,smoothstep(.423,.495,max(abs(tex.x-.5),abs(tex.y-.5))));
  float occ=1.-(1.-vis)*(1.-smoothstep(1.,reach,d));
  float horizon=max(nl,0.);
  gl_FragColor=vec4(gain.x*(max(.0,nl)*vis),gain.y*horizon*occ,gain.z*horizon*vis,gain.y*horizon);
}`
const lightFS=`
varying vec2 tc;
uniform sampler2D posMap,nMap,baseMap,lighting;
uniform vec3 dir,eye,focus,bounce;
uniform float bgGray,isolated,stage,flash;
uniform vec3 muzzle;
uniform vec2 anchor;
uniform vec2 pixel;
float spec(vec3 v,vec3 n,vec3 l,float r) {
  return pow(max(dot(normalize(l+v),n),.0),min(350.,2.9/(r*r*r+.003)));
}
float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec4 p=texture2D(posMap,tc);
  vec4 nr=texture2D(nMap,tc), al=texture2D(baseMap,tc);
  vec4 sh=texture2D(lighting,tc);
  bool backdrop=dot(nr.xyz,nr.xyz)<.1;
  vec3 n=backdrop?vec3(0,1,0):normalize(nr.xyz);
  float ao=sh.a<.001?1.:clamp(sh.y/sh.a,0.,1.);
  float key=clamp(sh.x,0.,1.);
  vec3 card=mix(vec3(1.,.795,.585),vec3(1.,.879,.735),.38+.57*tc.y);
  if(bgGray>0.)card=vec3(.63,.65,.68);
  if(backdrop||p.w< -1.){
    float total=1.;
    float ksum=key,asum=ao;
    for(int j=0;j<40;j++){
      float angle=2.399963*float(j);
      vec2 uv=tc+vec2(cos(angle),sin(angle))*(.07+float(j)*.008)*vec2(1.,.29)*.066;
      vec4 aa=textureLod(lighting,uv,0.);
      float ground=step(textureLod(posMap,uv,0.).w,-1.);
      asum+=aa.y/max(.00001,aa.w)*ground;ksum+=aa.x*ground;total+=ground;
    }
    ao=asum/total;key=ksum/total;
    float intensity=backdrop?1.:min(1.,.644+.541*key);
    vec3 bg=card*intensity*pow(mix(vec3(.092,.042,.023),vec3(1.),ao),vec3(.88,1.17,1.29));
    if(stage>0.){
      vec2 xz=p.xz;
      float falloff=backdrop?0.:exp(-length(xz-anchor)*.023);
      vec2 stripes=abs(fract((xz+1.5)/12.)-.5)*12.;
      vec2 px=clamp(fwidth(xz),vec2(.045),vec2(1.));
      vec2 seam=1.-smoothstep(.014+px*.05,.038+px,stripes);
      float grid=max(seam.x,seam.y);
      vec2 pin=1.-smoothstep(vec2(.41),vec2(.68),stripes);
      vec2 lane=abs(fract(xz/48.)-.5)*48.;
      float goal=1.-smoothstep(.12,.24+px.x,lane.x);
      float stripe=goal*(1.-smoothstep(2.8,3.2,lane.y));
      vec3 mat=mix(vec3(.095,.184,.228),vec3(.338,.488,.534),.24+.76*falloff);
      mat*=1.-.29*grid;
      mat+=vec3(.58,.72,.74)*max(seam.x*pin.y,seam.y*pin.x)*.27+stripe*vec3(.98,.53,.119);
      vec3 base=mix(vec3(.225,.402,.47),vec3(.02,.055,.103),smoothstep(.16,1.11,tc.y));
      vec2 hot=(tc-vec2(.77,.54))*vec2(1.19,1.41);
      base+=vec3(.225,.183,.104)*exp(-dot(hot,hot)*7.2);
      base+=vec3(.018,.044,.038)*exp(-pow(abs(tc.y-.36)*21.,2.));
      bg=mix(base,mat,smoothstep(.36,.84,falloff));
      bg*=mix(1.,min(1.,.523+.76*key),smoothstep(.50,.82,falloff))*mix(vec3(.057,.069,.088),vec3(1.),mix(1.,pow(ao,1.84),smoothstep(.53,.88,falloff)));
      bg+=vec3(.05,.31,.38)*flash;
      bg*=1.04-.41*dot(tc-.5,tc-.5);
    }
    gl_FragColor=vec4(bg,1.);return;
  }
  // Average shadow statistics within a depth/normal-aware window at penumbra edges.
  vec4 extra=vec4(0.);
  float mass=.0, ink=0.;
  for(int k=0;k<12;k++){
    float a=float(k)*2.399963;
    vec2 at=tc+pixel*vec2(cos(a),sin(a))*(1.2+float(k)*.33);
    vec3 np=textureLod(nMap,at,0.).xyz;
    vec3 stepP=textureLod(posMap,at,0.).xyz-p.xyz;
    ink+=smoothstep(.03,.26,dot(stepP,normalize(eye)))*(1.-smoothstep(.94,1.,dot(n,np)));
    float wt=smoothstep(.62,1.,dot(np,n))*(1.-smoothstep(.01,.2,length(textureLod(posMap,at,0.).xyz-p.xyz)));
    extra+=textureLod(lighting,at,0.)*wt;mass+=wt;
  }
  sh=(sh*1.7+extra)/(mass+1.7);
  key=clamp(sh.x,.0,1.);
  ao=clamp(sh.y/max(.0001,sh.a),0.,1.);
  float r=nr.w, metal=al.w;
  vec3 v=normalize(eye),rim=normalize(vec3(.74,.64,-.6));
  vec3 amb=mix(vec3(.56,.32,.19),vec3(.65,.732,.86),n.y*.5+.5);
  vec3 open=mix(vec3(.195,.138,.105),vec3(1.),pow(ao,1.5));
  vec3 irradiance=.53*amb*open+vec3(1.32,1.10,.93)*key+vec3(1.6,.88,.37)*sh.z;
  float nv=max(0.,dot(v,n)),fr=pow(1.-nv,3.);
  vec3 a=mix(al.rgb,vec3(.54),bgGray);
  if(a.r>.3 && a.g<.07 && a.b<.07 && p.w==0.)a=a*vec3(.725,.985,1.14)+vec3(.0,.006,.009);
  vec3 fill=vec3(1.,.63,.28)*pow(max(dot(n,normalize(vec3(-.24,-.57,.71))),0.),2.)*.176;
  vec3 base=a*(irradiance+fill*open)*(1.-.23*metal);
  vec3 reflectivity=mix(vec3(.068),.61*a+.095,metal);
  float glint=spec(v,n,dir,r)*smoothstep(.0,.5,key);
  float highlight=spec(v,n,normalize(vec3(-.78,.21,.41)),r*.82);
  float line=spec(v,n,rim,r*.98);
  vec3 refl=reflectivity*(glint*1.87+highlight*1.56*ao+vec3(2.9,1.83,.81)*line*smoothstep(.01,.37,sh.z));
  refl+=reflectivity*fr*(.32+1.45*sh.z)*open;
  refl+=vec3(1.,.6,.185)*sh.z*pow(1.-nv,1.38)*.76;
  vec3 surface=base+refl;
  if(p.w>0.){
    surface=mix(base*.61+refl*.058,vec3(.0),smoothstep(.34,.73,p.w))+a*p.w+refl*.038;
  }
  float dist=length((p.xyz-focus)*vec3(.63,1.,1.));
  surface+=vec3(.058,.028,.003)*a*exp(-dist*.61);
  surface+=vec3(.068,.31,.43)*(a+.18)*exp(-length(p.xyz-bounce)*1.07);
  surface+=flash*vec3(.29,2.5,3.55)*(a+.21)*max(0.,dot(n,normalize(muzzle-p.xyz))+.15)*exp(-length(muzzle-p.xyz)*.05);
  // Gentle shoulder on the brightest paint and amber reflected light in recesses.
  surface=max(surface,vec3(0.))*exp(-ink*.075);
  surface=surface/(1.+max(surface-.77,vec3(0.))*.74);
  gl_FragColor=vec4(surface,1.);
}`
const finalFS=`
varying vec2 tc;
uniform sampler2D colorMap,positionMap;
uniform vec2 pixel;
uniform float glowRadius;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec3 a=texture2D(colorMap,tc).rgb, glow=vec3(0.);
  for(int j=0;j<26;j++){
    float d=(float(j)+.5)/26.;
    float theta=float(j)*2.39996;
    vec2 q=tc+vec2(cos(theta),sin(theta))*glowRadius*pixel*d*d;
    float mask=max(0.,texture2D(positionMap,q).a);
    glow+=min(mask,1.)*texture2D(colorMap,q).rgb*(1.-d);
  }
  a+=glow*.0136;
  a=pow(max(a,vec3(0.)),vec3(.99,1.012,1.03));
  gl_FragColor=vec4(a,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.012;
}`
const dir=new T.Vector3(-.56,.88,.73).normalize()
const sunRim=new T.Vector3(.74,.64,-.6).normalize()
function cone(axis,i,n,spread) {
  let x=new T.Vector3().crossVectors(axis,new T.Vector3(0,1,0)).normalize()
  let y=new T.Vector3().crossVectors(x,axis)
  const t=i*2.399963,r=Math.sqrt((i+.5)/n)*spread
  return axis.clone().addScaledVector(x,r*Math.cos(t)).addScaledVector(y,r*Math.sin(t)).normalize()
}
function target(w,h,count=1,type=T.HalfFloatType) {
  return new T.WebGLRenderTarget(w,h,{type,count,minFilter:T.NearestFilter,magFilter:T.NearestFilter,
    depthBuffer:true,generateMipmaps:false})
}
function uni(values){return Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))}
export class Studio {
  gl=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false,powerPreference:'high-performance'})
  world=new T.Scene()
  cam=new T.OrthographicCamera()
  lens=new T.PerspectiveCamera()
  worldResolve;worldPost
  shadow=new T.OrthographicCamera(-22,22,22,-22,.1,100.1)
  flat=new T.Scene()
  quad=new T.Mesh(new T.PlaneGeometry(2,2))
  dirt=damageMap()
  zmat=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(gl_FragCoord.z);}',side:T.DoubleSide})
  floor=shape(this.world,new T.PlaneGeometry(2000,2000).rotateX(-Math.PI/2),{...paint('#ffffff',1,0,0),mode:4})
  g; sm; acc; color; resolve; integrate; post
  constructor() {
    this.quad.frustumCulled=false;this.flat.add(this.quad)
    this.gl.autoClear=false
    this.gl.setClearColor(0,0)
    document.body.appendChild(this.gl.domElement)
  }
  resize(w,h,res){
    if(this.g?.width===w&&this.g.height===h&&res===this.sm.width)return
    for(const obj of [this.g,this.sm,this.color,this.acc,this.resolve,this.integrate,this.post,this.worldResolve,this.worldPost])obj?.dispose()
    this.gl.setSize(w,h)
    this.g=target(w,h,3,T.FloatType);this.sm=target(res,res,1,T.FloatType)
    this.color=target(w,h);this.acc=target(w,h)
    const pixel=new T.Vector2(1/w,1/h)
    this.noStrokes=Array.from({length:7},()=>new T.Vector2(-1000,-1000))
    const sources={posMap:this.g.textures[2],nMap:this.g.textures[1]}
    const shader=(fs,data,options={})=>new T.ShaderMaterial({vertexShader:planeVS,fragmentShader:fs,uniforms:uni(data),depthTest:false,depthWrite:false,...options})
    this.integrate=shader(sampleFS,{...sources,shadow:new T.Matrix4(),depthMap:this.sm.texture,
      sun:null,gain:new T.Vector3(),delta:0,reach:7},{transparent:true,blending:T.CustomBlending,
      blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation})
    this.resolve=shader(lightFS,{...sources,pixel,lighting:this.acc.texture,baseMap:this.g.textures[0],eye:null,dir,focus:null,bounce:null,bgGray:0,stage:0,anchor:new T.Vector2(),flash:0,muzzle:new T.Vector3()})
    this.worldResolve=shader(landscape,{...sources,pixel,strokes:this.noStrokes,lighting:this.acc.texture,baseMap:this.g.textures[0],
      dir,edge:sunRim,tyres:null,finish6:new T.Vector4(),visor:null,keyTint:null,skyFill:null,edgeTint:null,focus:null,bounce:null,skin:0,cam:null,phase:0})
    this.worldPost=shader(develop,{...sources,pixel,colorMap:this.color.texture,baseMap:this.g.textures[0],matte:false,skin:0,phase:0,blur:1,focusZ:0,cinema:0,finish6:new T.Vector4()})
    this.post=shader(finalFS,{pixel,colorMap:this.color.texture,positionMap:this.g.textures[2],glowRadius:1})
  }
  prepare(skin=0){
    let i=0
    this.world.traverse(o=>{
      if(!o.isMesh)return
      const f=o.userData.finish
      if(!f)return
      if(!o.material){
        o.material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,glslVersion:T.GLSL3,
          uniforms:uni({skin,terrain:!!o.userData.terrain,albedo:new T.Color(f.hex),salt:((o.userData.detailSeed??i++)*.618034%1)*17,age:f.patina,metal:f.metal,rough:f.rough,
            aperture:false,mode:f.mode||0,glow:f.glow,art:f.map||null,chips:this.dirt})})
      }
      const base=o.material.uniforms.albedo.value
      const tint=!o.userData.terrain&&skin>=3&&skin<=6?livery(f,skin):null
      if(tint)base.copy(tint)
      else base.set(f.hex)
      o.material.uniforms.skin.value=skin
      o.material.uniforms.glow.value=f.glow
      o.material.uniforms.aperture.value=!!o.userData.hatch
    })
  }
  render({w=840,h=960,span=32,at=[0,14,0],eye=[0,.062,1],samples=16,res=1024,floor=true,gray=false,
    focus=[0,20.8,5],bounce=[0,90,0],radius=21,stage=false,anchor=[0,0],flash=0,muzzle=[0,0,0],raw=false,worldShot=null}={}) {
    this.resize(w,h,res);this.prepare(worldShot?.id||0)
    const gl=this.gl, cam=worldShot?this.lens:this.cam
    const center=new T.Vector3(...at),view=new T.Vector3(...eye).normalize()
    cam.position.copy(center).addScaledVector(view,75);cam.lookAt(center)
    cam.left=-span*w/h/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-span/2
    if(worldShot){
      cam.aspect=w/h;cam.fov=Math.atan(span/(2*worldShot.lens))*360/Math.PI
      cam.position.set(...worldShot.cam);cam.lookAt(center)
      cam.rotateZ(worldShot.roll||0)
    }
    cam.near=worldShot?1:.01;cam.far=worldShot?440:175;cam.updateProjectionMatrix()
    const draw=(mat,to)=>{this.quad.material=mat;gl.setRenderTarget(to);gl.render(this.flat,cam)}
    this.floor.visible=floor
    this.world.overrideMaterial=null
    gl.setRenderTarget(this.g);gl.clear();gl.render(this.world,cam)
    gl.setRenderTarget(this.acc);gl.clear()
    this.floor.visible=false
    const stickers=[]
    this.world.traverseVisible(o=>{if(o.userData.finish?.mode===1)stickers.push(o)})
    stickers.forEach(o=>o.visible=false)
    this.world.overrideMaterial=this.zmat
    const cast=(v,x,y,z)=>{
      const s=this.shadow
      s.left=s.bottom=-radius;s.top=s.right=radius;s.updateProjectionMatrix()
      s.position.copy(center).addScaledVector(v,45);s.lookAt(center)
      gl.setRenderTarget(this.sm);gl.setClearColor(0xffffff,1);gl.clear();gl.render(this.world,s)
      const u=this.integrate.uniforms
      u.shadow.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse)
      u.sun.value=v;u.gain.value.set(x,y,z);u.delta.value=radius*1.56/res
      draw(this.integrate,this.acc)
    }
    for(let j=0;j<samples;j++) {
      const h=1-2*(j+.5)/samples,l=Math.sqrt(1-h*h),t=j*2.399963
      cast(new T.Vector3(l*Math.cos(t),h,l*Math.sin(t)),0,1/samples,0)
    }
    const k=Math.max(3,Math.ceil(samples*.44)), r=Math.max(2,Math.ceil(samples*.17))
    const keyDir=worldShot?new T.Vector3(...worldShot.key).normalize():dir
    const rimDir=worldShot?new T.Vector3(...worldShot.rim).normalize():sunRim
    for(let j=0;j<k;j++)cast(cone(keyDir,j,k,worldShot?.soft??.37),1/k,0,0)
    for(let j=0;j<r;j++)cast(cone(rimDir,j,r,worldShot?.rimSoft??.225),0,0,1/r)
    stickers.forEach(o=>o.visible=true);gl.setClearColor(0,0);this.world.overrideMaterial=null
    if(worldShot){
      const a=this.worldResolve.uniforms,b=this.worldPost.uniforms
      for(const name of ['keyTint','skyFill','edgeTint','cam'])a[name].value=new T.Vector3(...worldShot[name])
      a.dir.value=keyDir;a.edge.value=rimDir
      a.focus.value=new T.Vector3(...focus);a.bounce.value=new T.Vector3(...bounce)
      a.skin.value=b.skin.value=worldShot.id;a.phase.value=b.phase.value=worldShot.phase
      a.tyres.value=worldShot.tyres
      a.strokes.value=worldShot.strokes||this.noStrokes
      b.finish6.value=a.finish6.value=new T.Vector4(...(worldShot.finish||[0,0,0,0]))
      a.visor.value=new T.Vector3(...(worldShot.visor||[0,30,0]))
      b.cinema.value=worldShot.cinema||0
      b.blur.value=worldShot.blur
      b.focusZ.value=worldShot.focusZ||0
      b.matte.value=!!worldShot.pass
      draw(this.worldResolve,this.color);draw(this.worldPost,worldShot.pass||null)
      return raw?undefined:gl.domElement.toDataURL()
    }
    const u=this.resolve.uniforms
    u.eye.value=view;u.focus.value=new T.Vector3(...focus);u.bounce.value=new T.Vector3(...bounce)
    u.bgGray.value=gray?1:0
    u.stage.value=stage?1:0;u.anchor.value.set(...anchor)
    u.flash.value=flash;u.muzzle.value.set(...muzzle)
    draw(this.resolve,this.color)
    this.post.uniforms.glowRadius.value=h/span*.81
    draw(this.post,null)
    if(!raw)return gl.domElement.toDataURL()
  }
}
