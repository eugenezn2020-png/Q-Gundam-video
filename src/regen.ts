import * as T from 'three'

// Both inputs are rendered for the current pose. They never contain an earlier,
// already exposed frame. A=1 is rig/sprite, the rest encodes background depth.
const fs=`
varying vec2 uv;
uniform sampler2D before,after;
uniform float seed,frame;
uniform vec2 axis,origin;
uniform bool inspectMask;
float h(vec2 p){
  vec3 a=fract(vec3(p.x,p.y,p.x)*vec3(.1031,.103,.0973)+seed*.00037);
  a+=dot(a,a.yzx+31.32);
  return fract((a.x+a.y)*a.z);
}
float fb(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);
}
float contour(vec2 p){
  return .6*fb(p*5.)+.26*fb(p*13.)+.14*fb(p*34.)-.5;
}
float sat(float v){return clamp(v,0.,1.);}
// A cell advects in the exterior's direction. The origin moves continuously
// across pixel boundaries. The two depth bands have different velocities.
vec3 dust(vec2 pos,float spacing,float time,float speed,vec3 light,vec3 local){
  vec2 grid=pos/spacing;
  grid+=vec2(time*speed,.23*sin(time*.71+grid.x*.29));
  grid.x+=.31*sin(1.83*grid.y+time*.67);
  vec2 k=floor(grid);
  float id=h(k+spacing),i=h(k-2.2);
  vec2 off=fract(grid)-.5+.46*vec2(i-.5,h(k+41.)-.5);
  off.y+=off.x*(h(k+12.)-.5)*.74;
  float size=mix(.038,.17,id*id);
  float d=length(off*vec2(.59,1.26))/size;
  float fall=1.-smoothstep(.35,1.,d);
  float halo=exp(-d*1.39);
  vec3 tint=mix(local*1.39,light,.29+.65*h(k+66.));
  return (fall*.76+.87*halo)*tint*smoothstep(.49,.9,i);
}
vec3 safeTap(sampler2D map,vec2 q,vec3 fallback){
  vec4 t=texture2D(map,q);
  return t.a>.75?fallback:t.rgb;
}
void main(){
  vec2 res=vec2(1920.,1080.);
  vec2 p=uv*res;
  vec4 a=texture2D(before,uv),b=texture2D(after,uv);
  float t=frame;
  float mot=dot(uv-.5,axis);
  float depth=max(a.a,b.a);
  float nx=contour(p/1080.+axis*t*.015);
  float grain=h(floor(p*.53)+floor(t)*37.);
  float seam=dot((uv-origin)*vec2(1.7778,1.),normalize(axis+vec2(-axis.y,axis.x)*.51))
            +.067*nx+.018*(h(floor(p/9.))-.5);
  float border=t<5.?2.:t<6.?.293:t<7.?.048:t<8.?-.049:-2.;
  bool choose=seam>border;
  bool actor=choose?b.a>.75:a.a>.75;
  bool oldRig=a.a>.75,newRig=b.a>.75;
  vec3 c=vec3(0.);
  if(actor){
    c=choose?b.rgb:a.rgb;
    float split=abs(seam-border);
    vec3 spark=mix(vec3(.25,1.,1.5),vec3(1.,.87,.37),sat(.45-axis.y));
    if(t>=5.&&t<8.) c+=spark*(1.08*exp(-split*222.)+.26*exp(-split*47.))*(.7+.55*grain);
  }else{
    // A fragment which only exists on the unselected skin has to expose
    // the clean plate of the selected world, never a double silhouette.
    if(oldRig||newRig)c=choose?b.rgb:a.rgb;
    else {
      float ed=1.-2.*min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
      float arrive=.75*mot+.27*(ed-.5)+nx*.62+.25*depth;
      if(seed==4686.)arrive=abs(uv.x-.5)+abs(uv.y-.5)-.55+nx*.52+.18*depth;
      if(seed==5063.)arrive+=.135*sin(uv.x*5.7-uv.y*3.5);
      if(seed==5440.)arrive+=.24*(ed-.5);
      float collapse=smoothstep(-.34,.114,arrive+t*.426-.438);
      float refine=sat((t-3.42)*.242+arrive*.51);
      float drift=t*.031;
      float field=contour(p/910.-axis*drift);
      vec2 flow=axis*.85+vec2(-axis.y,axis.x)*(field*1.7+.49*sin(p.y*.014+p.x*.005));
      float chaos=collapse*(1.-refine);
      vec2 q=uv+flow*vec2(.032,.056)*chaos*(.68+field);
      vec2 cell=floor((p+flow*t*11.)/vec2(16.,13.));
      float chips=h(cell);
      float detail=h(floor(p/4.)+floor(t)*4.);
      vec2 jitter=vec2(chips,h(cell-19.))-.5;
      vec3 torn=safeTap(before,q+jitter*vec2(.057,.096)*collapse,a.rgb);
      vec2 size=vec2(78.,55.)/res;
      vec2 stepA=(floor((q+.006*jitter+.007*field)/size)+.5)*size;
      vec3 old=safeTap(before,stepA,a.rgb);
      vec3 fresh=safeTap(after,stepA,b.rgb);
      vec3 blocks=mix(old,fresh,smoothstep(1.77,4.37,t+arrive*.62+chips*.32));
      vec3 dye=mix(vec3(.021,.024,.12),vec3(.054,.058,.089),-axis.y+.35);
      vec3 paper=mix(vec3(.63,.95,1.22),vec3(1.03,.76,.36),sat(-axis.y));
      float flakes=chips*.19+grain*.19+detail*.18+fb(p*.018+flow*t*.42)*.24+field*.46+.087;
      vec3 cloud=mix(dye,blocks*.91+.012,smoothstep(.25,.76,flakes));
      cloud+=paper*pow(sat(flakes),6.1)*1.2+vec3(.031,.013,.04)*detail;
      // Shards travel with the wave. Their directions differ for the second burst.
      vec2 along=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
      vec3 tint=mix(vec3(1.64,.27,.78),vec3(.34,1.22,1.35),fb(p*.004+drift));
      if(axis.y<0.)tint=mix(vec3(.16,.97,.88),vec3(1.36,.71,.18),fb(p*.006+drift));
      vec3 spray=dust(along,24.,t,.59,tint,blocks)+dust(along,53.,t,.77,paper,tint)*1.12;
      vec3 scatter=cloud+spray*.35;
      c=mix(a.rgb,torn,.74*collapse);
      c=mix(c,scatter,smoothstep(.18,.93,collapse));
      c+=paper*pow(sat(1.-abs(collapse-.47)*2.),4.)*(.104+.65*detail)+spray*1.34*pow(sat(1.-abs(collapse-.48)*1.54),2.);
      // Resolve the incoming world as successively smaller areas, then contact
      // shadows, bevels, and finally the fine, high-frequency material strokes.
      vec2 small=vec2(19.,15.)/res;
      vec3 middle=safeTap(after,(floor(uv/small)+.5)*small,b.rgb);
      vec3 clear=mix(fresh,middle,smoothstep(.06,.64,refine));
      clear=mix(clear,b.rgb,smoothstep(.38,.83,refine));
      c=mix(c,clear,smoothstep(.02,.69,refine));
      c=mix(c,b.rgb,smoothstep(6.44,7.68,t));
      c+=spray*.76*chaos*(1.-smoothstep(5.,7.,t));
    }
  }
  gl_FragColor=vec4(max(vec3(0.),c),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(grain-.5)*.018;
  if(inspectMask)gl_FragColor=vec4(actor?(choose?vec3(0,1,0):vec3(1,0,0)):vec3(0),1.);
}`
export class RegenTransition{
  passes=[]
  material
  scene=new T.Scene()
  constructor(){
    const uniforms={before:null,after:null,frame:0,origin:null,axis:null,seed:0,inspectMask:false}
    this.material=new T.ShaderMaterial({
      uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}])),
      vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:fs.replace(/\buv\b/g,'uv0'),depthTest:false,depthWrite:false
    })
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),this.material)
    quad.frustumCulled=false
    this.scene.add(quad)
  }
  prepare(w,h){
    if(this.passes[0]?.width!==w||this.passes[0]?.height!==h){
      for(const p of this.passes)p.dispose()
      this.passes=[0,1].map(()=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,
        minFilter:T.NearestFilter,magFilter:T.NearestFilter}))
    }
    return this.passes
  }
  resolve(studio,frame,origin,axis,seed,inspectMask=false){
    const u=this.material.uniforms
    u.before.value=this.passes[0].texture;u.after.value=this.passes[1].texture
    u.frame.value=frame;u.origin.value=origin;u.axis.value=axis;u.seed.value=seed
    u.inspectMask.value=inspectMask
    studio.gl.setRenderTarget(null)
    studio.gl.render(this.scene,studio.lens)
  }
}
