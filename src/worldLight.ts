// Shared G-buffer, set lighting and lens for the seven dioramas. G-buffer tags
// distinguish scenery from enamel; character colour is still from palette.json.
export const materialSkin=`
  if(skin!=0) {
    vec3 p=obj+salt*4.1;
    if(mode==15){
      vec3 q=obj*.32;
      float v=noise(q)*.46+noise(q*2.47)*.31+noise(q*5.11)*.16+noise(q*12.3)*.07;
      vec3 dir=normalize(cameraPosition-P);
      float burn=v+.17*max(dot(dir,nn),0.)+.14*albedo.g;
      vec3 ember=mix(vec3(.098,.014,.009),vec3(.86,.076,.003),smoothstep(.25,.625,burn));
      ember=mix(ember,vec3(1.1,.49,.007),smoothstep(.58,.79,burn));
      color=mix(ember,vec3(1.19,1.04,.29),smoothstep(.73,.91,burn));
      e=.12+1.18*smoothstep(.43,.84,burn);
      nn=normalize(nn+vec3(v-.5,noise(q*2.1)-.5,noise(q*3.3)-.5));
    }
    if(skin==3 && terrain){
      float v=sin((length(p.xy*.92+vec2(sin(p.z),cos(p.x))*.7)+noise(.55*p)*.32+p.z*.24)*21.);
      if(!terrain&&age>0.&&(mode==0||mode==9||mode==10))color=mix(color,albedo,.39);
      color*=.966+v*.091+(noise(4.*p)-.5)*.113;
      nn=normalize(nn+vec3(v*.075,.021*sin(12.*p.y),.013*cos(16.*p.z)));
      r=.69;
    }
    if(mode==11||mode==12||mode==13||mode==14){
      float veins=noise(p*1.36)*.52+noise(p*.42)*.26+noise(p*4.61)*.22;
      float pits=noise(p*9.6);
      float roughness=mode==12?.07:mode==13?.044:.145;
      color*=.76+veins*.44-roughness*(smoothstep(.67,.82,pits)+smoothstep(.63,.79,veins)*1.74);
      if(mode==11)color*=mix(vec3(.37,.56,.24),vec3(1.),smoothstep(.25,.39,veins));
      nn=normalize(nn+roughness*(vec3(veins,noise(p*3.1),pits)-.5));
    }
    if(!terrain && skin==3){
      // The clay holds shallow thumbprints and a few broader dents. Texture space
      // belongs to the individual moving parts, including the two blue ears.
      float fold=noise(.8*p)*.72+noise(p*2.1)*.28;
      vec3 q=obj+vec3(cos(salt),sin(salt),0.)*1.2;
      float rho=length(q*vec3(.88,1.22,.79)+vec3(fold,.5*fold,-.3*fold));
      float trace=sin(17.*rho+1.8*noise(p*1.8));
      float ridge=pow(.5+.5*trace,3.)*smoothstep(.28,.6,noise(p*.59));
      vec3 knead=vec3(noise(p*1.3),noise(p*1.33+6.),noise(p*1.54+2.))-.5;
      if(mode==2){
        color=mix(vec3(.046,.015,.015),color*vec3(1.,.845,.663),smoothstep(.07,.52,color.r));
        e=.54+.54*smoothstep(.08,.76,color.r);
      }else{
        nn=normalize(nn+knead*.43+vec3(.047,-.052,.079)*ridge);
        color*=(.893+.219*fold-.214*ridge+.128*(noise(p*6.4)-.5));
        if(mode==5){color=vec3(.15,.57,.78)*(1.-ridge*.23);e=.07;}
        if(mode==7){e=.19;color*=vec3(1.,.91,.77);}
      }
      alloy=.0;r=.96;
    }
    if(!terrain && skin==4 && age>0.){
      // Hammer marks, cold steel and a narrow polished lip on the armour.
      vec3 q=p*3.14;
      float grain=noise(q)*.42+noise(.39*q)*.33+noise(2.9*q)*.25;
      nn=normalize(nn+.052*(vec3(noise(q+7.),noise(q+11.),noise(q+17.))-.5));
      color*=.66+.59*grain+.079*(noise(p*vec3(1.,67.,2.))-.5);
      if(metal>.081||albedo.b>albedo.r||mode>=6){
        alloy=.79;r=.375+.19*(grain-.5);
      }
      if(mode==6||mode==8||mode==9||mode==10){
        float y=obj.y;
        float d=mode==10?abs(y-2.37):mode==9?abs(y-.44):abs(y+1.505);
        if(d<.21){color=vec3(.79,.376,.092)*(.71+.56*grain);alloy=.8;r=.31;}
        if(d>.218 && d<.267)color*=.3;
      }
    }
    if(skin==4 && !terrain && P.y<8.4){
      float mud=noise(p*2.3)*.51+noise(p*.93)*.31+noise(p*9.2)*.18;
      color=mix(color,vec3(.173,.075,.029),smoothstep(.62,.715,mud+.251-P.y*.034)*.91);
    }
    if(skin==5){
      r=max(.145,r*.53);
      if(!terrain){
        alloy=.012;r=.235;
        if(e==0.)nn=normalize(mix(nn,floor(nn*3.+.5)/3.,.7));
        if(mode==9||mode==10){
          // Staggered interlocking plates. The top surfaces stay unlined.
          float height=mode==9?1.68:1.29;
          float y=(obj.y-(mode==9?.11:.76))/height;
          vec2 q=obj.xz/(height*2.)+.5*mod(floor(y),2.);
          vec2 d=abs(fract(q+.5)-.5)*2.;
          float join=min(abs(fract(y+.5)-.5),mix(d.x,d.y,smoothstep(.55,.72,abs(localN.x))));
          float band=1.-smoothstep(.015,.041,join);
          color*=1.-band*.71*(1.-smoothstep(.56,.87,abs(localN.y)));
          color+=.095*(1.-smoothstep(.012,.043,abs(join-.047)))*(1.-smoothstep(.48,.85,abs(localN.y)));
        }
      }
    }
    if(skin==6 && !terrain){
      r=.255;alloy=.17;
      if(mode==5||mode==7){e=mode==5?1.19:.39;}
      if(mode==2)color+=vec3(.006,.036,.068);
    }
    if(skin==2 && age>0. && mode==0)color=mix(color,albedo,.76);
  }
`
const utilities=`
float random2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float field(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),mix(random2(i+vec2(0,1)),random2(i+1.),f.x),f.y);
}
float cloud(vec2 p){return .53*field(p)+.27*field(p*2.15)+.13*field(p*4.6)+.07*field(p*9.5);}
float lum(vec3 a){return dot(a,vec3(.24,.67,.09));}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
`
export const landscape=`
varying vec2 tc;
uniform sampler2D posMap,nMap,baseMap,lighting;
uniform int skin;
uniform vec3 tyres[6],visor;
uniform vec4 finish6;
uniform vec3 dir,edge,keyTint,skyFill,edgeTint,focus,bounce,cam;
uniform vec2 pixel;
uniform float phase;
uniform vec2 strokes[7];
${utilities}
float gloss(vec3 v,vec3 n,vec3 l,float r){
  return pow(max(dot(normalize(l+v),n),0.),min(349.,3.1/(r*r*r+.003)));
}
vec3 skies(vec2 q){
  float y=ss(.44,1.14,q.y);
  vec2 sky=vec2(q.x*1.77,q.y);
  float d=length(sky-vec2(1.49,.711));
  float mist=cloud(sky*vec2(4.,17.)+vec2(phase*.003,0.));
  vec3 c=mix(vec3(1.25,.719,.314),vec3(.296,.313,.598),y);
  c=mix(c,vec3(1.22,.545,.281),ss(.47,.755,mist)*.78);
  c+=vec3(1.,.46,.106)*exp(-d*6.)*2.2;
  c+=vec3(4.,3.7,1.9)*(1.-ss(.052,.054,d));
  if(skin==2)c=mix(vec3(.952,.364,.581),vec3(.048,.041,.323),y)+vec3(.31,.09,.21)*ss(.53,.55,mist);
  if(skin==3)c=mix(vec3(1.02,.774,.401),vec3(.199,.61,.783),y);
  if(skin==4){
    c=mix(vec3(1.14,.545,.19),vec3(.189,.202,.249),ss(.34,1.1,q.y));
    c=mix(c,vec3(.166,.159,.179),ss(.35,.75,cloud(sky*4.5))*.89);
    c+=vec3(1.,.58,.24)*exp(-d*5.)*(.42+mist);
  }
  if(skin==5)c=mix(vec3(.661,.92,1.),vec3(.041,.399,.991),y);
  if(skin==6)c=mix(vec3(.012,.113,.256),vec3(.084,.961,.98),ss(.16,1.22,q.y));
  if(skin==7)c=vec3(.93,.862,.74)*(.96+.06*mist);
  return c;
}
// Distorted cellular boundaries of the sunlit water surface. Projected in
// world space across neighbouring parts, independent of their local axes.
float pool(vec2 u){
  u+=.124*sin(3.3*u.yx+vec2(.11,.85)*phase*.071)+.065*cos(5.45*u+u.yx);
  vec2 cell=floor(u),q=fract(u);
  float a=4.,b=4.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 k=vec2(float(i),float(j));
    vec2 seed=vec2(random2(cell+k),random2(cell+k+12.91));
    vec2 z=k+.5+.35*sin(seed*6.283+phase*.048)-q;
    float m=dot(z,z);
    b=min(b,max(m,a));a=min(a,m);
  }
  float d=sqrt(b)-sqrt(a);
  return .79*exp(-d*30.)+.29*exp(-d*9.);
}
float caustics(vec2 q){
  q=q*.8+vec2(.014,-.019)*phase;
  for(int i=0;i<3;i++)q+=.54*vec2(cos(q.y*1.46+float(i)),sin(q.x*1.71+.3*float(i)));
  return pow(max(0.,1.-.65*abs(sin(q.x)+cos(q.y*.81))),9.);
}
void main(){
  vec4 p=texture2D(posMap,tc),nr=texture2D(nMap,tc),al=texture2D(baseMap,tc);
  bool sky=dot(nr.xyz,nr.xyz)<.1,env=al.a>1.5;
  vec3 n=sky?vec3(0.,1.,0.):normalize(nr.xyz),v=normalize(cam-p.xyz);
  vec4 sh=texture2D(lighting,tc);
  float ink=0.,edgeInk=0.,mass=1.6;
  sh*=mass;
  float u=clamp(.0017/pixel.y,1.25,5.5);
  for(int j=0;j<12;j++){
    float a=float(j)*2.39996;
    vec2 uv=tc+pixel*vec2(cos(a),sin(a))*(1.+float(j)*.28)*u*.63;
    vec3 sn=textureLod(nMap,uv,0.).xyz;
    vec3 delta=textureLod(posMap,uv,0.).xyz-p.xyz;
    float gap=length(delta);
    float t=ss(.63,1.,dot(n,sn))*(1.-ss(.03,.4,gap));
    sh+=textureLod(lighting,uv,0.)*t;mass+=t;
    ink+=ss(.05,.39,dot(delta,v))*(1.-ss(.88,.99,dot(n,sn)));
    if(j<8)edgeInk=max(edgeInk,max(ss(.29,1.,abs(dot(delta,v))),1.-ss(.16,.61,dot(n,sn))));
  }
  sh/=mass;
  float k=clamp(sh.r,.0,1.),ao=clamp(sh.g/max(.0001,sh.a),.0,1.),rim=sh.b;
  float nv=max(0.,dot(n,v)),fr=pow(1.-nv,3.);
  float r=nr.w,m=env?al.a-2.:al.a;
  vec3 base=al.rgb;
  if(skin==5)base=mix(vec3(lum(base)),base,1.14);
  vec3 occ=mix(vec3(.143,.091,.079),vec3(1.),pow(ao,1.69));
  vec3 hemi=mix(skyFill*.49*vec3(1.14,.85,.74),skyFill,.5+.5*n.y);
  vec3 lit=hemi*occ+keyTint*k+edgeTint*rim;
  vec3 shade=base*lit*(1.-m*.21);
  vec3 spec=mix(vec3(.064),.61*base+.087,m);
  vec3 shine=spec*(gloss(v,n,dir,r)*2.1*keyTint*ss(.0,.47,k)+gloss(v,n,edge,r)*2.65*edgeTint*ss(.0,.3,rim));
  shine+=spec*gloss(v,n,normalize(vec3(-.69,.33,.47)),r)*ao*.89;
  shine+=fr*spec*occ*(.29+rim);
  shine+=edgeTint*pow(1.-nv,1.62)*rim*.59;
  if(skin==5){
    vec3 rr=reflect(-v,n);
    float strip=ss(.86,.91,dot(rr,normalize(vec3(-.36,.55,.5))))*(1.-ss(.21,.32,abs(rr.y-.64)));
    shine+=vec3(.57,.69,1.)*(strip*.425+fr*.25)*ao;
  }
  vec3 c=shade+shine;
  if(!env && skin==3){
    // Warm diffuse bounce through soft, matte clay. Keep the deep eye recesses.
    vec3 softSky=vec3(.84,.723,.647)*(.57+.37*n.y);
    vec3 dough=base*(mix(softSky,hemi,.39)*(.46+.54*occ)+vec3(1.06,.917,.796)*k*.78+.51*edgeTint*rim);
    c=dough+.092*shine+vec3(.127,.047,.026)*pow(1.-nv,2.)*ao;
  }
  if(!env && skin==4){
    vec3 rr=reflect(-v,n);
    float h=rr.y+.051*field(p.xy*4.);
    vec3 skyBand=mix(vec3(.24,.109,.064),vec3(.343,.47,.73),ss(-.2,.12,h));
    skyBand+=vec3(1.18,.675,.245)*exp(-abs(h+.075)*8.);
    skyBand+=vec3(.52,.634,.803)*ss(.4,.83,h);
    float facet=ss(.81,.98,dot(rr,normalize(vec3(-.65,.68,-.25))));
    c=shade*.6+shine*.43+m*(skyBand*base*(.93+fr)+facet*.216)*(.18+.82*ao);
    c+=m*pow(1.-nv,2.)*mix(vec3(.18,.2,.26),vec3(.68,.354,.09),ss(.5,.7,h))*ao;
    c+=vec3(1.,.52,.147)*(.096+1.47*rim)*fr;
    c+=vec3(.19,.12,.07)*base*ss(.18,.61,ao);
  }
  if(!env && skin==5){
    // White and blue reflections of the long rectangular light cards.
    vec3 rr=reflect(-v,n);
    float strip=(1.-ss(.099,.15,abs(rr.y-.41)))*ss(-.28,.14,-rr.x);
    float card=ss(.93,.985,dot(rr,normalize(vec3(.69,.76,.49))));
    vec3 plastic=max(vec3(0.),shade);
    float glare=1.-.49*ss(.18,.67,base.r-base.b);
    c=plastic/(1.+plastic*.37)+glare*(shine*.408+ao*(vec3(.35,.41,.51)*strip+vec3(.67,.72,.77)*card+.075*fr));
  }
  if(skin==2){
    float t=k*.8+ao*.19+.21*rim;
    c=base*mix(vec3(.27,.148,.339),vec3(.94,.69,1.),ss(.189,.21,t));
    c*=mix(vec3(1.),vec3(1.86,1.26,1.14),ss(.632,.65,t));
    c+=vec3(.02,.026,.11)*ao+vec3(.41,.91,1.)*ss(.31,.41,rim)*(.28+.94*ss(.46,.72,1.-nv));
    c+=vec3(1.,.19,.46)*ss(.48,.68,k)*fr+.61*ss(.33,.46,lum(shine));
    if(!env)c+=base*vec3(.238,.169,.136)+vec3(.023,.002,.003);
    if(env && p.y<.18 && nr.y>.87){
      float w=field(p.xz*vec2(.41,3.65));
      float f=field(vec2(p.x*.42+w*.24,phase*.002));
      c+=mix(vec3(.01,.38,.72),vec3(.97,.098,.363),ss(.4,.61,f))*(.13+w)*ss(.28,.41,w)*(.4+.6*ao);
    }
  }
  if(p.w>0.)c=mix(c*.65,base*.065,ss(.33,.76,p.w))+base*p.w+shine*.04;
  if(skin==6){
    float wave=caustics(p.xz*.624+p.xy*.321);
    c+=base*vec3(.53,1.38,1.53)*wave*(.192+k*1.83)*ao;
    c+=vec3(.0,.021,.065)*(.45+ao);
    if(!env){
      // Filtered daylight, cyan reflected water and intersecting caustic bands.
      vec3 rr=reflect(-v,n);
      float pearl=pow(1.-clamp(nv,0.,1.),1.67);
      float flow=caustics(vec2(.34*p.x+.23*p.z,.244*p.y+.12*p.z)+vec2(1.3,-2.6));
      float net=pool(vec2(p.x+.17*p.y,p.z*.77-.63*p.y)*.204+vec2(.022,-.013)*phase);
      float beams=max(net,pow(max(0.,flow),.59)*.56);
      vec3 sea=mix(vec3(.008,.051,.154),vec3(.036,.43,.73),ss(-.17,.9,rr.y));
      float glitter=ss(.41,.82,rr.y+.44*cloud(p.xy*.46));
      if(p.w<.42){
        c=shade*vec3(.68,.54,.57)+shine*.356+sea*(.047+pearl*.33)*(.2+.8*ao);
        c+=vec3(.004,.013,.028)+vec3(.32,.02,.009)*base*ss(.2,.7,base.r-base.b);
        c+=vec3(.017,.64,.91)*pearl*(.25+.94*ao)+vec3(.033,.113,.167)*glitter*ao;
        c+=vec3(.56,1.42,1.75)*beams*(.14+base*1.19)*(.27+k*1.39+ao*.28);
        c+=vec3(.125,.03,.18)*ss(-.28,.88,-n.y)*pearl;
      }else{
        c+=vec3(.045,.29,.37)*(beams*.48+pearl*.56);
      }
    }
  }
  c+=vec3(.088,.046,.003)*base*exp(-length(p.xyz-focus)*.51);
  c+=vec3(.075,.32,.41)*(base+.16)*exp(-length(p.xyz-bounce)*1.04);
  c*=exp(-ink*(skin==3&&!env?.039:.075));
  // Small contact shadow below each wheel, fading as the boot lifts.
  if(env && p.y<.39 && abs(p.z)<13.){
    float shade=0.;
    for(int i=0;i<6;i++){
      vec2 dx=p.xz-tyres[i].xz;
      shade=max(shade,exp(-dot(dx,dx)*.46-max(tyres[i].y-1.012,0.)*.88));
    }
    c*=1.-shade*.76;
  }
  if(env&&abs(p.y)<.5&&abs(p.z)<10.&&skin!=7)c*=.75+.29*ao;
  if(skin==1 && env)c*=.87+.16*k;
  if(skin==2 && p.w<.5)c=mix(c,vec3(.012,.005,.052),edgeInk*.81*(env&&p.y<.18?.16:1.));
  if(skin==7){
    vec2 xy=tc*vec2(1.77778,1.)*1080.;
    float grain=field(xy*.14),paper=field(xy*.44);
    float l=clamp(pow(max(.001,lum(c)),.51),.0,1.);
    float h=xy.y+xy.x*.59+grain*3.6+paper*1.1;
    float pen=ss(.52,.99,sin(h*1.34))*(1.-ss(.42,.96,l))+.67*ss(.48,1.,sin((h-1.4*xy.x)*1.18))*(1.-ss(.1,.52,l));
    vec3 page=vec3(.978,.924,.842);
    c=page*clamp(.15+.998*l-pen*.29-(1.-l)*.147+.068*(grain-.5),.045,1.);
    if((base.r>base.g*1.83||p.w>.69))c=mix(c,base*max(.39,l),.58);
    if(env&&base.r>.71&&base.g<.33)c=mix(c,base,.53);
    c=mix(c,vec3(.045,.038,.047),edgeInk*(.54+.42*paper));
  }
  vec3 back=skies(tc);
  float z=max(0.,-p.z-7.);
  float fog=1.-exp(-z*(skin==6?.029:skin==4?.014:skin==2?.006:skin==7?.009:skin==1?.0077:.0108));
  vec3 atm=mix(skies(vec2(tc.x,.59)),back,.53);
  if(skin==1)atm=mix(vec3(.39,.332,.43),min(atm,vec3(1.23)),.29);
  if(skin==4)atm=vec3(.746,.515,.341);
  if(skin==2)atm=mix(vec3(.298,.096,.361),back,.31);
  if(skin==6)atm=mix(vec3(.008,.157,.334),back,.74);
  if(skin==7){
    atm=vec3(.975,.909,.788);
    if(strokes[0].x>0.){
      if(env)fog*=.61;
      if(env&&p.z< -7.)c=pow(max(c,.001),vec3(1.39));
    }
    else if(env&&p.z< -10.)fog=mix(fog,1.,.2+.54*ss(.42,.85,tc.x));
    if(strokes[0].x<0.&&env&&p.y<.012&&abs(p.z)<22.&&p.x>9.)c=mix(c,atm,ss(10.,22.,p.x+2.*field(p.xz*vec2(.6,1.8)))*.87);
  }
  if(!sky)c=mix(c,atm,fog);
  else c=back;
  vec2 screen=vec2(tc.x*1.778,tc.y);
  float d=length(screen-vec2(1.49,.711));
  if(skin==1){
    float smoke=cloud(vec2(tc.x*10.+phase*.004,tc.y*17.));
    c+=vec3(.62,.392,.169)*ss(.33,.69,smoke)*exp(-abs(.34-tc.y)*8.)*(sky?1.:fog);
    c*=vec3(1.074,.965,.881);c+=vec3(1.8,1.53,.82)*(1.-ss(.048,.05,d))*ss(.22,.36,sky?1.:fog);c*=.87+.16*ss(.04,.47,lum(c));}
  if(skin==1||skin==4)c+=vec3(1.,.46,.158)*exp(-d*5.45)*(skin==4?.51:1.12)*(sky?1.:.12+fog);
  if(skin==2){
    c+=vec3(.36,.042,.15)*exp(-abs(tc.x-.15)*18.)*(.1+fog);
    c+=vec3(.067,.157,.38)*exp(-abs(tc.x-.87)*18.)*(.1+fog);
  }
  if(skin==6){
    float t=(screen.x-1.09)/(1.74-screen.y);
    float ray=cloud(vec2(t*10.,.01*phase))+.29*field(vec2(t*83.,phase*.02));
    c+=vec3(.17,.67,.75)*pow(ray,3.)*ss(.02,1.,tc.y)*(.103+(sky?1.:fog));
  }
  // Sweep all drawn distances, including the far skyline. Leave the
  // eraser, crumbs and rig intact. Keep a softly scuffed graphite rim.
  if(skin==7&&strokes[0].x>0.&&(env||sky)){
    vec2 px=vec2(tc.x,1.-tc.y)*vec2(960.,540.);
    float d=1000.;
    for(int i=0;i<6;i++){
      vec2 axis=strokes[i+1]-strokes[i],v=px-strokes[i];
      float s=clamp(dot(v,axis)/max(.001,dot(axis,axis)),0.,1.);
      vec2 offset=v-s*axis;
      d=min(d,length(offset*vec2(1.,.945)));
    }
    float grit=field(px*.52),tooth=field(px*vec2(.061,.29));
    float fibre=field(px*vec2(.013,.87));
    float cut=d-109.+9.*(tooth-.5)+31.*(fibre-.5)+7.*(grit-.5);
    float contact=1.-ss(-3.,7.,cut);
    float haze=1.-ss(0.,20.,abs(cut+4.));
    vec3 raw=vec3(1.13,1.065,.957)*(.987+.045*grit+.021*fibre);
    c=mix(c,raw,contact*(.996-.009*fibre));
    c*=1.-haze*(.04+.17*tooth+.11*grit)*ss(.0,.52,fibre);
  }
  if(finish6.x>0. && skin!=7 && !sky){
    float k=finish6.x;
    if(!env){
      vec3 vEye=visor-p.xyz;
      float fall=exp(-length(vEye*vec3(.74,1.,1.1))*.42);
      c+=vec3(.45,.204,.026)*k*fall*(.19+max(0.,dot(n,normalize(vEye))))*(.18+ao);
      float edgeLight=pow(1.-clamp(nv,.0,1.),3.);
      c+=k*vec3(.26,.158,.082)*edgeLight*ss(.15,.72,rim);
      if(p.w<.1 && skin==1){
        float oxide=field(p.xy*8.3+p.zy*2.4);
        c*=1.-k*.105*ss(.64,.86,oxide)*(1.-ao*.51);
        c*=1.-.094*k*(1.-ao);
      }
    }
    c*=1.+k*vec3(.04,.004,-.023)*finish6.w;
  }
  if(p.w< -5.){gl_FragColor=vec4(base,1.);return;}
  c=max(c,vec3(.0)); c/=1.+max(c-.74,vec3(0.))*.70;
  gl_FragColor=vec4(c,1.);
}`
export const develop=`
varying vec2 tc;
uniform sampler2D posMap,nMap,colorMap,baseMap;
uniform bool matte;
uniform int skin;
uniform float phase,blur,focusZ,cinema;
uniform vec4 finish6;
uniform vec2 pixel;
${utilities}
float coc(vec2 uv){
  float z=texture2D(posMap,uv).z-focusZ;
  if(texture2D(nMap,uv).w==0.)return 2.;
  return min(17.,.163*max(0.,abs(z)-6.)*(z>0.?3.2:1.))*blur;
}
void main(){
  vec2 uv=tc;
  if(skin==7)uv+=(vec2(field(tc*150.+phase),field(tc*172.+phase))-.5)*.0016;
  float radius=coc(uv);
  vec3 a=texture2D(colorMap,uv).rgb,light=vec3(0.);
  float mass=1.;
  for(int j=0;j<32;j++){
    float d=(float(j)+.5)/32.,t=float(j)*2.39996;
    vec2 disk=vec2(cos(t)*1.02,sin(t))*vec2(.5625,1.)/1080.;
    vec2 p=uv+disk*sqrt(d)*radius;
    vec3 col=textureLod(colorMap,p,0.).rgb;
    float w=mix(1.,ss(radius*.12,radius*.63+.01,coc(p)),ss(1.,3.,radius));
    a+=col*w;mass+=w;
    vec2 q=uv+disk*d*d*26.;
    light+=textureLod(colorMap,q,0.).rgb*clamp(textureLod(posMap,q,0.).a,0.,1.)*(1.-d);
  }
  a=a/mass+light*(skin==2?.019:skin==7?.001:.012);
  a*=1.048-(skin==7?.16:.46)*dot(tc-.5,tc-.5);
  if(cinema>0.){
    float t=cinema;
    float f=ss(1.,8.,t)*(1.-ss(48.,57.,t));
    float punch=exp(-.089*(t-7.)*(t-7.));
    vec2 anam=vec2(1.77778,1.),o=(uv-.5)*anam;
    vec2 axis=(vec2(.838,.711)-.5)*anam,q=o-axis;
    float d=length(q),ang=atan(q.y,q.x);
    float z=texture2D(posMap,uv).z;
    bool sky=dot(texture2D(nMap,uv).xyz,texture2D(nMap,uv).xyz)<.1;
    bool actor=!sky && texture2D(baseMap,uv).a<1.5;
    float depth=sky?1.:(actor?0.:.14+.86*ss(0.,59.,-z));
    // Split-tone the film stock before adding the atmospheric scattering.
    float Y=dot(a,vec3(.23,.69,.08));
    vec3 grade=max(vec3(0.),a-vec3(.055,.033,.026));
    grade=mix(grade,vec3(Y*.034,Y*.84,Y*1.05),.72*(1.-ss(.025,.34,Y)));
    grade*=mix(vec3(.52,1.04,1.16),vec3(1.37,.94,.57),ss(.11,.76,Y));
    grade+=vec3(.0,.020,.031);
    grade*=actor?1.:.54+.31*ss(.34,.9,Y);
    grade*=1.02-.59*dot(o,o);
    // Break the light into shafts behind the actor. The angular widths grow
    // with distance from the source while the aperture streak stays level.
    float theta=ang+.009*sin(.13*t);
    float broad=pow(.5+.5*sin(24.*theta+2.2*sin(7.*theta+.22)),5.);
    float narrow=pow(.5+.5*sin(71.*theta+sin(12.*theta)),9.);
    float fine=pow(.5+.5*cos(127.*theta+.22*sin(t*.071)),7.);
    float beam=(.055+.71*broad+.22*narrow+.068*fine)*exp(-d*1.65);
    grade+=depth*vec3(1.33,.81,.255)*beam*(1.26+punch)*ss(-.26,.23,-q.x);
    grade+=vec3(1.53,.83,.18)*(depth+.08)*exp(-d*4.36);
    grade+=vec3(1.5,1.12,.79)*(1.-ss(.064,.072,d))*(1.+punch)*(actor||(!sky&&z>1.)?0.:1.);
    // Internal reflections march down the optical axis with the aperture.
    for(int i=0;i<7;i++){
      float j=float(i),k=-1.26+.255*j+.08*sin(3.1*j)+.033*sin(.127*t+j);
      vec2 c=(o-axis*k)*vec2(1.,.82);
      float radius=.021+.078*pow(.5+.5*sin(2.46*j),2.);
      float r=length(c)/radius;
      float edge=(1.-ss(.85,1.04,r))*ss(.7,.96,r);
      vec3 tint=mod(j,2.)<.5?vec3(.13,.59,.68):vec3(1.,.38,.082);
      grade+=tint*(edge*.145+.12*(1.-ss(.3,1.,r)))*(actor?.28:1.);
    }
    float width=.73+.42*punch+.05*sin(t*.38);
    vec3 flare=vec3(.034,.42,1.13)*(.72*exp(-abs(q.y)*48.)+1.08*exp(-abs(q.y)*311.));
    flare+=vec3(.12,.54,.94)*.29*exp(-abs(q.y+.026)*497.);
    flare+=vec3(1.,.78,.46)*exp(-abs(q.y)*413.)*1.57;
    grade+=width*flare*exp(-abs(q.x)*.94)*(actor?.64:1.);
    grade+=vec3(1.,.62,.23)*(.11+punch*.64)*exp(-d*2.4);
    a=mix(a,grade,f);
  }
  if(finish6.x>0.){
    vec2 center=uv-.5;
    if(cinema>0.){
      vec2 delta=dot(center,center)*center*.0045;
      a.r+=.23*(texture2D(colorMap,uv+delta).r-texture2D(colorMap,uv).r);
      a.b+=.23*(texture2D(colorMap,uv-delta).b-texture2D(colorMap,uv).b);
    }
    if(skin!=7){
      a+=light*(.004+finish6.z*.009)*finish6.x;
      a*=1.+finish6.x*(.025-.22*dot(center,center));
    }
  }
  gl_FragColor=vec4(max(vec3(0.),a),1.);
  // Dual world passes keep linear RGB; alpha carries the actor mask and depth.
  if(matte){
    float z=texture2D(posMap,uv).z;
    bool sky=dot(texture2D(nMap,uv).xyz,texture2D(nMap,uv).xyz)<.1;
    gl_FragColor.a=sky?.47:(texture2D(baseMap,uv).a<1.5?1.:.45*(1.-ss(-105.,12.,z)));
    return;
  }
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(random2(gl_FragCoord.xy)-.5)*(skin==7?.096:.023)*(1.-.27*finish6.x+finish6.y);
}`
