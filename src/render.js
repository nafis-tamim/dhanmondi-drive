import {platforms} from './footing.js';
import {microtexture,brdf} from './materials.js';
import {gerstner,level,nearLake} from './water.js';
import {coverTexture} from './monsoon.js';
import {registerRoofs} from './cover.js';
import {setupFinish} from './finish.js';
import {cpu} from './soft.js';
import * as T from "three";
export {T};
export const pi=Math.PI, tau=2*pi, {sin,cos,abs,sqrt,hypot,max,min,floor,round}=Math;
export const V=(...p)=>new T.Vector3(...p), clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(x,y,t)=>x+(y-x)*t;
export const damp=(x,y,h,dt)=>mix(x,y,1-Math.exp(-h*dt)), angle=a=>Math.atan2(sin(a),cos(a));
let seed=49127;
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
export const range=(a,b)=>mix(a,b,rand()), pick=a=>a[floor(rand()*a.length)];
// The renderer normally walks every child of an invisible Object3D to
// update world transforms. Park inactive chunks and traffic hierarchies.
function updateVisible(force){
 if(this.visible)T.Object3D.prototype.updateMatrixWorld.call(this,force)
}
export function parkHidden(group){group.updateMatrixWorld=updateVisible;return group}
export const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.06,460);
// The city is in absolute coordinates. Only moving actors need world
// matrices evaluated again when several cameras render the same frame.
scene.matrixAutoUpdate=false;
export const canvas=document.querySelector('#game');
export const compactGraphics=!!(window.gameMenu&&window.gameMenu.tier!==3&&
  (window.gameMenu.tier===1||window.matchMedia?.('(pointer:coarse), (any-pointer:coarse)').matches));
const gl=canvas.getContext('webgl2',{antialias:!compactGraphics,alpha:false,powerPreference:'high-performance'});
export const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:!compactGraphics,alpha:false}):null;
const tex={}, mats={}, lightDir=V(.64,.71,-.44).normalize();
export function paint(w,h,draw){
 const factor=compactGraphics&&w>=2048?.5:1;
 let c=document.createElement("canvas");c.width=w*factor;c.height=h*factor;
 let cx=c.getContext('2d');if(factor<1)cx.scale(factor,factor);draw(cx,w,h);
 let t=new T.CanvasTexture(c);t.anisotropy=4;return t;
}
export const texLoad=new T.TextureLoader();
export const U={
 sky:{value:V(.21,.52,.73)}, mist:{value:V(1.,.886,.725)}, sun:{value:V(1,.82,.61)}, 
 light:{value:lightDir}, ambience:{value:V(.62,.72,.84)}, sunlight:{value:V(.58,.45,.25)},
 wet:{value:.6}, night:{value:0}, time:{value:0}, view:{value:new T.Vector2()}, 
 movingDepth:{value:null},movingMatrix:{value:new T.Matrix4()},nearActive:{value:0},shadowTex:{value:null},sm:{value:new T.Matrix4()},reflection:{value:null},grit:{value:null},
 rear:{value:null},roofMap:{value:coverTexture},roofOrigin:{value:new T.Vector2()},soak:{value:-1},fabric:{value:0},
 micro:{value:null},waterVP:{value:new T.Matrix4()},reflected:{value:0},wake:{value:new T.Vector4()},
 simple:{value:0}, winter:{value:0}, rain:{value:0}, head:{value:V(0,-100,0)}, hd:{value:V(0,0,-1)}
};
export const software=gl?null:cpu(canvas,scene,camera,U);
let mirror=new T.WebGLRenderTarget(512,320,{magFilter:T.LinearFilter,minFilter:T.LinearFilter});
let cubeRT=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
export const env=cubeRT.texture;
const mirrorCam=camera.clone(),cubeCam=new T.CubeCamera(.2,300,cubeRT);
const finish=renderer&&setupFinish(renderer);
const moving=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType)});
const nearCam=new T.OrthographicCamera(-18,18,18,-18,.2,86);
const size=compactGraphics?1024:2048, shadowBuf=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
const shadowCam=new T.OrthographicCamera(-91,91,91,-91,.5,320);
const lightGrid=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const shared=`
uniform vec3 sky, mist, sun, light, ambience, sunlight, head, hd;
uniform float night, time, wet, simple, rain, winter;
uniform sampler2D shadowTex, grit;
uniform mat4 sm,movingMatrix;
uniform sampler2D movingDepth;
uniform float nearActive;
float movingShade(vec3 p){
 if(nearActive<.5)return 1.;
 vec3 q=(movingMatrix*vec4(p,1.)).xyz;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>.499||q.z>1.||q.z<0.)return 1.;
 vec2 a=vec2(.00084,.00034),b=vec2(-a.y,a.x);
 float z=q.z-.00054;
 float v=step(z,texture2D(movingDepth,q.xy).r)*2.;
 v+=step(z,texture2D(movingDepth,q.xy+a).r)+step(z,texture2D(movingDepth,q.xy-a).r);
 v+=step(z,texture2D(movingDepth,q.xy+b).r)+step(z,texture2D(movingDepth,q.xy-b).r);
 return mix(v/6.,1.,smoothstep(.397,.496,edge));
}
float sat(float t){return clamp(t,0.,1.);}
float shade(vec3 p){
  vec3 q=(sm*vec4(p,1.)).xyz;
  vec2 b=abs(q.xy-.5);
  if(max(b.x,b.y)>.499)return 0.63;
  if(simple>.5)return step(q.z-.00054,texture2D(shadowTex,q.xy).x);
  float shadow=0.;
  vec2 delta=vec2(.00034,.00014);
  vec2 ortho=vec2(-delta.y,delta.x);
  float bias=q.z-.00044;
  shadow+=step(bias,texture2D(shadowTex,q.xy+delta).x);
  shadow+=step(bias,texture2D(shadowTex,q.xy-delta).x);
  shadow+=step(bias,texture2D(shadowTex,q.xy+ortho).x);
  shadow+=step(bias,texture2D(shadowTex,q.xy-ortho).x);
  return mix(shadow*.25,.63,smoothstep(.425,.49,max(b.x,b.y)));
}
float beam(vec3 p){
 vec3 d=p-head;
 float f=dot(d,hd);
 return night*smoothstep(.5,2.,f)*(1.-smoothstep(3.,24.,f))*(1.-smoothstep(1.,2.5+f*.42, length(d-f*hd)));
}
vec3 haze(vec3 color,vec3 pos){
 vec3 v=pos-cameraPosition;
 float dist=length(v);
 float k=1.-exp(-pow(dist*(.00705+rain*.0046),1.49));
 if(winter>.5){
   // Ground mist thins as the observer climbs above traffic. A shallow
   // clear zone keeps a windscreen, nearby people and stair treads sharp.
   float altitude=max(0.,(cameraPosition.y+pos.y)*.5-1.5);
   float density=.013+.019*exp(-.095*altitude);
   vec2 centre=(cameraPosition.xz+pos.xz)*.5;
   float drift=.92+.12*sin(dot(centre,vec2(.094,.046))+.21*time)+.08*cos(.145*centre.y-.11*time);
   float d=max(0.,dist-3.8)*density*drift;
   float fog=1.-exp(-d*(.63+.39*d));
   float halo=pow(sat(dot(v/max(.01,dist),light)),11.);
   return mix(color,mist+sun*(.11*halo),fog);
 }
 float shafts=pow(max(0.,dot(normalize(v),light)),7.);
 color+=sun*shafts*(.065+k*.22)*(1.-night)*(.98-rain*.72);
 return mix(color, mix(mist,sky,sat(normalize(v).y)*.77),k);
}
`;
const baseVert=`
 #ifdef LAKE
 uniform float time;
 ${gerstner}
 #endif
 attribute vec3 tint;
 varying vec3 vP,vN,vC;
 varying vec2 vUv; varying vec3 localPoint;
 void main(){
 vUv=uv;vC=tint;localPoint=position;
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 #ifdef LAKE
 displace(p.xyz,n);
 #endif
 #ifdef USE_INSTANCING
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
  #ifdef USE_INSTANCING_COLOR
  vC*=instanceColor;
  #endif
 #endif
 vN=normalize(mat3(modelMatrix)*n);
 vec4 pos=modelMatrix*p;vP=pos.xyz;
 gl_Position=projectionMatrix*viewMatrix*pos;
 }`;
export function surface(name='base'){
 if(mats[name])return mats[name];
 let defs={};
 if(tex[name])defs.TEX=1;
 if(name==='leaves')defs.FOLIAGE=1;
 if(name==='heritage'||name==='districtSigns'||name==='bazaar'||name==='emblem'||name==='store'||name==='sign'||name==='plate'||name.startsWith('bus'))defs.SIGN=1;
 if(name.startsWith('bus'))defs.COACH=1;
 if(name==='cockpit'||name==='dials'||name==='console'||name==='mirror')defs.COCKPIT=1;
 if(name==='mirror')defs.MIRROR=1;
 if(name==='handlebar')defs.OPEN=1;
 if(name==='glow'||name==='dials'||name==='console')defs.GLOW=1;
 if(name==='walls')defs.WINDOWS=1;
 if(name==='metal'||name==='glass'||name==='paint')defs.REFLECT=1;
 if(name==='glass')defs.GLASS=1;
 if(name==='metal')defs.CHROME=1;
 if(name==='weave')defs.CLOTH=1;
 if(name==='folk')defs.CROWD=1;
 if(name==='skin')defs.SKIN=1;
 if(name==='hair')defs.HAIR=1;
 if(name==='mark')defs.PAINTLINE=1;
 if(name==='pave')defs.TILE=1;
 if(name==='base'||name==='brick'||name==='pave')defs.STONE=1;
 if(name==='road'||name==='lake')defs.WATER=1;
 if(name==='lake')defs.LAKE=1;
 const mat=mats[name]=new T.ShaderMaterial({
  side:T.DoubleSide,defines:defs,
  uniforms:{...U, atlas:{value:tex[name]||null},localSky:{value:env}},
  vertexShader:baseVert,
  fragmentShader:shared+brdf+`
   uniform mat4 waterVP;
   uniform float reflected;
   uniform vec4 wake;
   varying vec3 vP,vN,vC;
   varying vec2 vUv; varying vec3 localPoint;
   uniform vec2 view;
   uniform sampler2D atlas, reflection;
   uniform samplerCube localSky;
   uniform sampler2D roofMap;
   #ifdef MIRROR
    uniform sampler2D rear;
   #endif
   uniform vec2 roofOrigin;
   uniform float soak,fabric;
   float exposedRain(){
    if(rain<.01)return 0.;
    vec2 uv=(vP.xz-roofOrigin)/64.;
    if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return rain;
    float roof=texture2D(roofMap,uv).r*63.75;
    return rain*step(roof,vP.y+.38);
   }
   // Beads use model space so they stay with the bodywork in motion.
   vec2 bead(vec2 p){
    vec2 id=floor(p);
    vec2 h=fract(vec2(dot(id,vec2(.1337,.7461)),dot(id,vec2(.3571,.2143))));
    h=fract((h+h.yx*.54)*vec2(15.21,25.81));
    vec2 f=fract(p)-.2-.6*h;
    float r=dot(f,f);
    float ring=1.-smoothstep(.008,.029,r);
    return vec2(ring,ring*(1.-smoothstep(.0007,.007,dot(f-vec2(.034,.052),f-vec2(.034,.052)))));
   }
   void main(){
    vec3 N=normalize(vN);vec3 base=vC;
    float shower=exposedRain();
    float waterFilm=soak<0.?shower:soak;
    #ifdef CROWD
     waterFilm=vUv.y;
    #endif
    #ifdef TEX
      vec4 pixel=texture2D(atlas,vUv);
      #ifdef FOLIAGE
        if(pixel.a<.43)discard;
      #endif
      base*=pixel.rgb;
    #endif
    #ifdef STONE
     vec2 st=vec2(vP.x+vP.z,vP.y);
     if(abs(N.y)>.7)st=vP.xz;
     float stain=texture2D(grit,st*vec2(.24,.068)).r;
     float grain=texture2D(grit,st*.68).g;
     base*=.67+.37*stain+.35*grain;
     base*=mix(.75+.4*(stain-.4),1.,smoothstep(.07,.57,vP.y));
     #ifdef TILE
      base*=1.19-shower*.23;
     #endif
    #endif
    #ifdef PAINTLINE
     float wear=texture2D(grit,vP.xz*.22).r;
     if(wear<.25)discard;
     base*=mix(.49,1.,smoothstep(.24,.49,wear))*(1.-wet*.225);
    #endif
    vec4 mineral=vec4(.5,.5,.68,1.);
    #if defined(STONE) || defined(REFLECT) || defined(COACH) || defined(WATER)
    #ifndef LAKE
     vec3 anchor=localPoint;
     #if defined(STONE) || defined(WATER)
       anchor=vP;
     #endif
     vec3 tangent=abs(N.y)>.87?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N));
     vec3 bitangent=normalize(cross(N,tangent));
     vec2 uvDetail=vec2(dot(anchor,tangent),dot(anchor,bitangent));
     mineral=texture2D(micro,uvDetail*.81);
     float strength=.038;
     #if defined(WATER) || defined(STONE)
      strength=.32-.19*waterFilm;
      base*=.53+.54*min(1.,mineral.a+.09);
     #endif
     N=normalize(N+strength*(tangent*(mineral.r-.5)+bitangent*(mineral.g-.5)));
    #endif
    #endif
    vec3 eye=normalize(cameraPosition-vP);
    float ndl=sat(dot(N,light));
    float sh=shade(vP+N*.049)*movingShade(vP+N*.023);
    float ao=.825+.175*smoothstep(.0,3.6,vP.y);
    vec3 fill=vec3(.103,.071,.047)*max(0.,.46-N.y)*(1.-night);
    vec3 lit=ambience*(.84+.16*N.y)*ao+fill+sunlight*sh*(.166+ndl*.97)+vec3(1.,.98,.83)*beam(vP)*.66;
    vec3 c=base*lit;
    float edge=1.-sat(abs(dot(N,eye)));
    vec3 halfWay=normalize(eye+light);
    float spec=sat(dot(N,halfWay));
    #ifdef CROWD
     c+=vec3(.046,.058,.079)*edge*edge;
     c=mix(c,c*vec3(.57,.625,.685)+vec3(.06)*pow(spec,19.),waterFilm);
    #endif
    #ifdef SKIN
     float warm=pow(sat((dot(light,N)+.41)/1.41),1.35);
     c=base*(ambience*.935+sunlight*sh*(.23+.91*warm)+fill);
     c+=vec3(.098,.047,.029)*edge*edge*(.41+.59*sh)+sun*pow(spec,34.)*.119*sh;
    #endif
    #ifdef CLOTH
     float fibre=sin(vUv.x*578.)*sin(vUv.y*699.);
     c*=1.+.033*fibre*(1.-smoothstep(.0002,.005,length(fwidth(vUv))));
     c+=vec3(.083,.095,.123)*edge*edge*(.49+sh*.51)+sun*pow(spec,13.)*.047*sh;
    #endif
    #ifdef HAIR
     c+=sun*(.074*pow(spec,8.)+.076*pow(spec,38.))*sh;
     c+=vec3(.059,.057,.067)*pow(edge,2.);
    #endif
    #ifdef TILE
     c+=sun*sh*pow(spec,26.)*(.025+.25*shower);
    #endif
    #ifdef WINDOWS
     float win=step(.065,base.b-base.r)*step(.24,base.b);
     float on=step(.68,fract(sin(dot(floor(vP.xy/3.+vec2(vP.z/3.,0.)),vec2(13.54,59.2)))*870.2));
     vec3 reflected=reflect(-eye,N);
     vec3 skyline=mix(mist,sky,sat(reflected.y*1.62));
     c=mix(c,skyline*(.52+.2*edge),win*(.13+.33*edge));
     c+=win*(vec3(.031,.06,.079)+vec3(.83,.52,.19)*night*on*.8);
    #endif
    #ifdef FOLIAGE
      c=base*(ambience*.95+sunlight*(sh*.5+.37))*(.81+.18*vUv.y);
    #endif
    #ifdef SIGN
     c=mix(c,base*(1.+night*.05),.32+night*.58);
    #endif
    #ifdef COACH
     float panel=step(.50,vUv.y)*step(.545,vUv.y)*step(vUv.y,.964);
     float face=step(vUv.x,.536)*step(vUv.y,.433)*step(.236,vUv.y);
     float glassMask=max(panel,face)*smoothstep(.002,.038,base.b-base.r)*step(base.r,.36);
     vec3 rBus=reflect(-eye,normalize(N+vec3(0.,.12+vUv.y*.13,0.)));
     vec3 street=simple>.5?mix(mist,sky,sat(rBus.y))*.54:textureCube(localSky,rBus).rgb;
     float fresnel=pow(1.-min(1.,abs(dot(eye,N))),3.);
     c=mix(c,c*.48+street*.76,(.49+fresnel*.36)*glassMask+.058);
     float dirt=(1.-smoothstep(.38,1.09,vP.y))*(.23+.27*texture2D(grit,vUv*vec2(8.,3.)).r);
     c=mix(c,vec3(.249,.205,.161)*lit,dirt*(1.-rain*.58));
     c+=sun*(pow(spec,121.)*.21+pow(max(0.,dot(rBus,light)),108.)*.57)*sh;
    #endif
    #ifdef COCKPIT
     float grain=texture2D(grit,localPoint.xy*vec2(7.,14.)+localPoint.z*8.).r;
     c=base*(.56+ambience*.43+vec3(.12)*N.y+vec3(.065)*ndl)*(.925+grain*.15);
     c+=vec3(.17,.215,.248)*(.49*edge*edge+.64*pow(spec,40.));
    #endif
    #ifdef OPEN
     c=base*(.81+ambience*.14+vec3(.16)*N.y+vec3(.08)*ndl);
     c+=vec3(.19,.22,.24)*(.45*edge*edge+.52*pow(spec,36.));
    #endif
    #ifdef MIRROR
     c=texture2D(rear,vec2(1.-vUv.x,vUv.y)).rgb*vec3(.82,.91,.94)+vec3(.019,.032,.051);
    #endif
    #ifdef GLOW
     c=base;
    #endif
    #ifdef REFLECT
     vec3 r=reflect(-eye,N);
     vec3 env=simple>.5?mix(mist,sky,sat(r.y))*.52:textureCube(localSky,r).rgb;
     float f=edge*edge*edge;
     #ifdef GLASS
       c=base*.53+env*(.415+f*.44)+vec3(.012,.036,.043);
       c+=sun*pow(spec,256.)*.76*sh;
     #elif defined(CHROME)
       c=mix(c,env*(.71+f*.25),.47)+sun*pow(spec,117.)*.93*sh;
     #else
       c=mix(c,c*.62+env*.5,.28+.7*f);
       c+=sun*pow(spec,46.)*.16*sh;
       c+=env*(.085+f*.33)+sun*pow(max(0.,dot(r,light)),84.)*sh*1.4;
     #endif
    #endif
    #if !defined(WATER) && !defined(GLOW) && !defined(COCKPIT) && !defined(CROWD)
    if(waterFilm>.001){
      vec3 P=localPoint;
      float distWater=length(vP-cameraPosition);
      vec2 panelUV=vec2(P.x+P.z,P.y);
      vec2 coords=abs(N.y)>.69?P.xz:panelUV;
      float glint=pow(sat(abs(dot(N,halfWay))),32.)*(.3+.7*sh);
      float facing=pow(edge,2.);
      if(fabric>.5){
        float moisture=texture2D(grit,coords*vec2(3.1,1.9)).r;
        float dampness=waterFilm*(.61+.27*smoothstep(.27,.57,moisture)+.12*abs(N.y));
        #if defined(SKIN) || defined(HAIR)
          c*=1.-.22*dampness;
          c+=dampness*vec3(.77,.89,1.)*(glint*.46+.084*facing);
        #else
          c*=mix(vec3(1.),vec3(.53,.605,.68),dampness);
          c+=dampness*vec3(.7,.84,1.)*(glint*.21+.08*facing);
        #endif
        if(distWater<6.){
          vec2 b=bead(coords*vec2(39.,32.));
          c+=waterFilm*(b.y*.43-b.x*.076)*(1.-smoothstep(2.,6.,distWater));
        }
      }else{
        #if defined(REFLECT) || defined(COACH) || defined(OPEN)
         vec3 refl=reflect(-eye,N);
         float wash=0.;
         vec2 b=vec2(0.);
         if(distWater<26.){
          float a=panelUV.x*24.;
          float rate=fract(floor(a)*.754877);
          float stream=fract(panelUV.y*.81+rate*20.+time*(.13+.34*rate));
          wash=(1.-smoothstep(.011,.065,abs(fract(a)-.46)))*smoothstep(.47,.54,stream)*(1.-smoothstep(.54,.89,stream));
          wash*=1.-abs(N.y);
          b=bead(coords*vec2(19.,14.))*(1.-smoothstep(5.,18.,distWater));
          refl.y+=.036*wash+b.x*.045;
         }
         vec3 rainSky=simple>.5?mix(mist,sky,sat(refl.y))*vec3(.42,.54,.59):textureCube(localSky,refl).rgb;
         float coat=.125+facing*.215+.125*abs(N.y);
         c=mix(c*.78,rainSky*.85+mist*.18,coat*waterFilm)+c*(.22*(1.-waterFilm));
         c+=waterFilm*vec3(.79,.91,1.)*(.41*glint+wash*.255+b.y*.65-b.x*.054+.048*abs(N.y));
        #else
         c*=1.-waterFilm*(soak<0.?.117:.255);
         c+=waterFilm*vec3(.73,.86,1.)*(.19*glint+.067*facing);
        #endif
      }
    }
    #endif
    #ifdef WATER
      vec2 uv=gl_FragCoord.xy/view;
      uv.y=1.-uv.y;
      vec2 p=vP.xz;
      vec3 grain=texture2D(grit,p*.14).rgb;
      float patchiness=texture2D(grit,p*.041).r*.63+texture2D(grit,p.yx*vec2(.012,.17)).g*.37;
      float fres=pow(1.-abs(eye.y),2.);
      vec2 offset=vec2(grain.b-.43,grain.r-.45);
      #ifdef LAKE
       vec2 side=vec2(cos(wake.z),-sin(wake.z)),stern=vec2(-side.y,side.x);
       vec2 d=p-wake.xy;
       vec2 local=vec2(abs(dot(d,side)),dot(d,stern));
       float hull=abs(length(local*vec2(1.08,.475))-1.);
       float distWake=abs(local.x-.74-.256*local.y);
       float wakeMask=wake.w*smoothstep(-.35,1.4,local.y)*(1.-smoothstep(1.6,12.,local.y));
       float foam=wakeMask*(1.-smoothstep(.01,.59,distWake))+.46*(1.-smoothstep(.01,.14,hull));
       vec2 ripple=texture2D(micro,p*.39+time*vec2(.037,-.024)).rg-.5;
       vec2 ripple2=texture2D(micro,p.yx*.74-time*vec2(.031,.043)).rg-.5;
       vec2 slope=N.xz+(.19+.43*foam+.18*rain)*ripple+.12*ripple2;
       vec3 wNormal=normalize(vec3(slope.x,1.,slope.y));
       vec4 projected=waterVP*vec4(vP.x,.094,vP.z,1.);
       uv=projected.xy/max(.0001,projected.w)*.5+.5;
       uv+=slope*vec2(.079,.205)*clamp(14./max(1.,length(vP-cameraPosition)),.36,1.);
       float cosine=clamp(dot(eye,wNormal),.001,1.);
       fres=.021+.979*pow(1.-cosine,4.);
       float glint=pow(sat(dot(reflect(-eye,wNormal),light)),146.);
       vec3 depthTint=mix(vec3(.031,.164,.184),vec3(.09,.396,.38),smoothstep(.24,.73,patchiness));
       c=depthTint*(ambience+sunlight*(.21+sh*.37));
       c+=sun*glint*sh*.93;
       c+=foam*vec3(.64,.79,.79)*smoothstep(.13,.65,grain.g);
       float gloss=mix(.29,.91,fres)*(1.-foam*.55);
      #else
       uv+=offset*vec2(.029,.12);
       float gloss=(.08+.53*wet*(1.-.82*(rain-shower)))*(.17+.83*fres)*(.56+.57*smoothstep(.395,.56,patchiness));
       c=vec3(.87,.92,.97)*grain*lit*(.8-wet*.21);
       c*=.72+.57*patchiness;
       c*=.83+.365*texture2D(grit,p*vec2(.32,.019)).g;
       if(shower>.01){
        float depth=smoothstep(.55,.92,.34*sin(p.x*.85)+.41*sin(p.y*.18)+patchiness*.89)*shower;
        vec2 ripple=p*2.12;
        float wave=fract(time*1.52+fract(dot(floor(ripple),vec2(.137,.516))));
        vec2 local=fract(ripple)-.5;
        float ring=1.-smoothstep(.0,.054,abs(length(local)-wave*.45));
        uv+=depth*(.006*sin(p*.98+time*5.)+.037*local*ring*(1.-wave));
        c=mix(c,vec3(.145,.22,.26),depth*.5);
        gloss=mix(gloss,.69,depth);c+=vec3(.19)*ring*depth*(1.-wave);
       }
       c+=vec3(1.,.94,.8)*beam(vP)*(.28+.34*grain.r);
      #endif
      vec3 refl;
      if(reflected<.5){
        refl=mix(mist,sky,sat(abs(eye.y)*1.3))*.7;
        gloss*=.6;
      }else{
        refl=texture2D(reflection,clamp(uv,.001,.999)).rgb;
      }
      c=mix(c,refl,gloss);
      c+=sun*pow(max(0.,dot(reflect(-eye,N),light)),60.)*.45*sh;
    #endif
    #if defined(REFLECT) || defined(COACH) || defined(STONE) || defined(WATER)
    #ifndef LAKE
     float metalness=0.;
     float roughness=.18+.68*mineral.b;
     #if defined(REFLECT) || defined(COACH)
       roughness=.12+.29*mineral.b;
     #endif
     #ifdef CHROME
       metalness=.83;
     #endif
     roughness=max(.15,roughness*(1.-.51*waterFilm));
     c+=sunlight*sh*ggx(base,N,eye,roughness,metalness)*(.49+.38*metalness);
    #endif
    #endif
    vec3 finalColor=haze(c,vP);
    // The single-pass path keeps a mild contrast curve and warmth even
    // without the High preset's separate depth and colour pass.
    if(simple>.5){
      float luminance=dot(finalColor,vec3(.213,.715,.072));
      vec3 graded=clamp(mix(vec3(luminance),finalColor,1.048),0.,1.);
      finalColor=mix(graded,graded*graded*(3.-2.*graded),.135);
      finalColor+=vec3(.014,.006,-.004)*smoothstep(.57,1.,luminance);
    }
    float emissive=0.;
    #ifdef GLOW
      emissive=.55+.41*night;
    #elif defined(SIGN)
      emissive=.35*night;
    #endif
    gl_FragColor=vec4(finalColor,1.-emissive);
   }`
 });
 mat.name=name;return mat;
}
export function texture(name,t,repeat=false){
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=4; tex[name]=t;return t;
}
export async function loadArt(lite=false){
 await Promise.all(['walls','store','leaves','asphalt'].map(async n=>{texture(n,await texLoad.loadAsync(window.ART?.['a/'+n+'.webp']||'a/'+n+(lite?'Lite':'')+'.webp'),n==='asphalt')}));
 U.grit.value=tex.asphalt;U.micro.value=microtexture();
 U.shadowTex.value=shadowBuf.depthTexture;U.movingDepth.value=moving.depthTexture;
 U.reflection.value=mirror.texture;
 const noise=paint(512,512,(g,w,h)=>{
  let dat=g.createImageData(w,h);for(let i=0;i<dat.data.length;i+=4){
   dat.data[i]=dat.data[i+1]=dat.data[i+2]=rand()*255;dat.data[i+3]=255
  }g.putImageData(dat,0,0);
 });noise.wrapS=noise.wrapT=T.RepeatWrapping;
 const dome=new T.Mesh(new T.SphereGeometry(390,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{...U,noise:{value:noise}},
  vertexShader:`varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
  fragmentShader:shared+`
   uniform sampler2D noise; varying vec3 v;
   float n(vec2 p){vec2 f=fract(p);return texture2D(noise,(floor(p)+f*f*(3.-2.*f)+.5)/512.).r;}
   void main(){
    vec3 d=normalize(v);
    float a=sat(d.y);
    float s=sat(dot(d,light));
    vec3 color=mix(mist,sky,pow(a,.56));
    vec2 p=d.xz/(a+.062)*2.5+vec2(time*.011,3.);
    float cloud=n(p)*.50+n(p*2.31)*.27+n(p*5.1)*.14+n(p*10.)*.065+n(p*22.)*.025;
    color=mix(color,mix(sky*.69+mist*.31,mist*1.16,smoothstep(.39,.81,cloud)),smoothstep(.38,.63,cloud)*smoothstep(.02,.22,a)*.94);
    color+=sun*(pow(s,12.)*.17+pow(s,115.)*.38+pow(s,900.)*.41+smoothstep(.9994,.99965,s));
    if(winter>.5){
      color=mix(mist,sky,smoothstep(.025,.92,a));
      color+=sun*(pow(s,9.)*.10+pow(s,172.)*.17+smoothstep(.9983,.9997,s)*.41);
    }
    gl_FragColor=vec4(color,1.);
   }`
 }));dome.frustumCulled=false;dome.renderOrder=6;scene.add(dome);dome.layers.enable(2);
}
export const modes=[
 ['Golden hour',[.16,.49,.75],[.97,.858,.731],[1,.78,.55],[.685,.761,.869],[.685,.526,.344],.29,0],
 ['Daylight',[.09,.425,.75],[.827,.922,.969],[1,.97,.89],[.786,.84,.89],[.53,.48,.393],.13,0],
 ['Monsoon',[.164,.22,.31],[.52,.627,.68],[.23,.265,.31],[.59,.682,.766],[.16,.149,.14],1,.33],
 ['Blue hour',[.019,.055,.156],[.36,.324,.397],[.65,.323,.16],[.322,.372,.56],[.195,.123,.096],.87,1],
 ['Winter fog',[.61,.7,.79],[.795,.84,.869],[1.,.878,.721],[.748,.795,.867],[.296,.26,.203],.095,.17]
];
export function lighting(i){
 let [,s,m,t,a,l,w,n]=modes[i];
 for(let [k,v] of Object.entries({sky:s,mist:m,sun:t,ambience:a,sunlight:l}))U[k].value.set(...v);
 U.wet.value=w;U.night.value=n;U.winter.value=+(i===4);
}
export function resize(scale=1){
 let w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();
 if(software)return software.resize(scale,compactGraphics&&scale<1);
 let px=min(devicePixelRatio,1.6,Math.sqrt(2400000/(w*h)))*scale;
 if(compactGraphics&&scale<1)px=min(devicePixelRatio,max(.87,min(px,Math.sqrt(670000/(w*h)))));
 renderer.setDrawingBufferSize(w,h,px);
 renderer.getDrawingBufferSize(U.view.value);
 mirror.setSize(round(w*px*.48),round(h*px*.48));
}
const depths=new T.MeshBasicMaterial({side:T.DoubleSide});
const depthLeaf=new T.MeshBasicMaterial({alphaTest:.46,side:T.DoubleSide});
const last=V(1000,0,1000);
export function setShadows(point){
 if(software)return software.bake(point);
 if(point.distanceTo(last)<41)return;
 last.copy(point);
 shadowCam.position.copy(point).addScaledVector(lightDir,163);shadowCam.lookAt(point);
 shadowCam.updateMatrixWorld();U.sm.value.copy(lightGrid).multiply(shadowCam.projectionMatrix).multiply(shadowCam.matrixWorldInverse);
 shadowCam.layers.set(1);depthLeaf.map=tex.leaves;
 let saved=[];
 scene.traverseVisible(o=>{if(o.isMesh&&o.layers.test(shadowCam.layers)){
  saved.push([o,o.material]);o.material=o.material===mats.leaves?depthLeaf:depths;
 }});
 renderer.setRenderTarget(shadowBuf);renderer.render(scene,shadowCam);renderer.setRenderTarget(null);
 saved.forEach(([o,m])=>o.material=m);
}
const lastProbe=V(1000,0,1000);
let reflectionTime=-10,wasShore=false;
const reflectedView=new T.Matrix4();
export function captureEnv(pos){
 if(software)return;
 lastProbe.copy(pos);cubeCam.position.copy(pos);cubeCam.position.y=2.05;
 cubeCam.layers.set(2);cubeCam.update(renderer,scene);
}
export function render(reflect=true,focus=camera.position){
 if(software)return software.render();
 // Share poses between the shadow, reflection and final scene passes.
 scene.updateMatrixWorld();
 scene.matrixWorldAutoUpdate=false;
 try{renderViews(reflect,focus)}finally{scene.matrixWorldAutoUpdate=true}
}
function renderViews(reflect,focus){
 U.simple.value=reflect?0:1;U.nearActive.value=0;
 if(reflect){
   if(lastProbe.distanceTo(focus)>74)captureEnv(focus);
   nearCam.position.copy(focus).addScaledVector(lightDir,44);
   nearCam.lookAt(focus);nearCam.layers.set(4);nearCam.updateMatrixWorld();
   U.movingMatrix.value.copy(lightGrid).multiply(nearCam.projectionMatrix).multiply(nearCam.matrixWorldInverse);
   scene.overrideMaterial=depths;renderer.setRenderTarget(moving);
   renderer.render(scene,nearCam);scene.overrideMaterial=null;renderer.setRenderTarget(null);
   U.nearActive.value=1
 }
 const shore=nearLake(focus);
 U.reflected.value=+(reflect||shore);
 if(reflect||shore&&(!wasShore||U.time.value-reflectionTime>=.08)){
   reflectionTime=U.time.value;
   mirrorCam.copy(camera);
   mirrorCam.position.y=(shore?2*level:0)-camera.position.y;
   const p=camera.getWorldDirection(V());p.y*=-1;
   mirrorCam.up.set(0,1,0);mirrorCam.lookAt(p.add(mirrorCam.position));
   mirrorCam.layers.set(0);mirrorCam.updateMatrixWorld();
   reflectedView.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
   U.waterVP.value.copy(reflectedView);
   renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null)
 }
 wasShore=shore;
 camera.layers.enable(3);
 if(reflect)finish(scene,camera,U.view.value,U);else renderer.render(scene,camera);
}
const cache={};
function rgb(c){
 if(Array.isArray(c))return c;
 if(!cache[c]){
 if(typeof c==='string')c=parseInt(c.replace('#',''),16);
 return cache[c]=[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
 }return cache[c];
}
export function dark(c,f){return rgb(c).map(v=>v*f)}
export const white=0xffffff;
export class Batch {
 constructor(){this.m={};this.frame()}
 frame(x=0,z=0,yaw=0){this.x=x;this.z=z;this.c=cos(yaw);this.s=sin(yaw);return this}
 pos(x,y,z){return [this.x+this.c*x+this.s*z,y,this.z+this.c*z-this.s*x]}
 quad(p,q,r,s,c,m='base',uv=[0,0,1,1],cc){
  let a=this.m[m]??={p:[],n:[],t:[],uv:[],i:[]};
  let i=a.p.length/3;
  let x1=q[0]-p[0],y1=q[1]-p[1],z1=q[2]-p[2],x2=r[0]-p[0],y2=r[1]-p[1],z2=r[2]-p[2];
  let x=y1*z2-y2*z1,y=z1*x2-z2*x1,z=x1*y2-x2*y1;
  let k=1/(hypot(x,y,z)||1);let nx=(x*this.c+z*this.s)*k,ny=y*k,nz=(z*this.c-x*this.s)*k;
  for(let v of [p,q,r,s]){
   a.p.push(this.x+this.c*v[0]+this.s*v[2],v[1],this.z+this.c*v[2]-this.s*v[0]);a.n.push(nx,ny,nz);
   a.t.push(...rgb((v===p||v===q)&&cc!=null?cc:c))
  }
  const [u,v,uu,vv]=uv;a.uv.push(u,v,uu,v,uu,vv,u,vv);a.i.push(i,i+1,i+2,i,i+2,i+3);
 }
 wall(x,y,z,w,h,c,m,uv){
 let l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
 this.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],c,m,uv);
 }
 flat(x,y,z,w,d,c,m,uv){
 let l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
 this.quad([l,y,t],[r,y,t],[r,y,b],[l,y,b],c,m,uv);
 }
 box(x,y,z,w,h,d,c,m='base',bottom=true){
 let a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,f=z-d/2,k=z+d/2;
 const A=[a,l,k],B=[b,l,k],C=[b,u,k],D=[a,u,k],E=[a,l,f],F=[b,l,f],G=[b,u,f],H=[a,u,f];
 this.quad(A,B,C,D,c,m);this.quad(F,E,H,G,c,m);
 this.quad(E,A,D,H,c,m);this.quad(B,F,G,C,c,m);this.quad(D,C,G,H,c,m);
 if(bottom)this.quad(E,F,B,A,c,m);
 }
 rod(a,b,r,c,m='base',n=6,end=r,cap=true){
 let dir=V(...b).sub(V(...a)).normalize(),e1=V().crossVectors(dir,abs(dir.y)>.95?V(1,0,0):V(0,1,0)).normalize(),e2=V().crossVectors(dir,e1);
 let l,h,idx=0;
 for(let j=0;j<=n;j++){
 let t=tau*j/n,x=e1.x*cos(t)+e2.x*sin(t),y=e1.y*cos(t)+e2.y*sin(t),z=e1.z*cos(t)+e2.z*sin(t);
 let p=[a[0]+x*r,a[1]+y*r,a[2]+z*r],q=[b[0]+x*end,b[1]+y*end,b[2]+z*end];
 if(j){this.quad(l,p,q,h,c,m);if(cap){this.quad(a,p,l,l,c,m);this.quad(b,h,q,q,c,m)}}
 l=p;h=q;
 }
 }
 build(parent=scene,stat=false,cast=true){
 let group=new T.Group();
 for(let [name,a]of Object.entries(this.m)){
  if(stat&&name!=='leaves'){registerRoofs(a);platforms(a)}
  const g=new T.BufferGeometry();
  for(let [k,n,w]of [['position','p',3],['normal','n',3],['uv','uv',2],['tint','t',3]])g.setAttribute(k,new T.Float32BufferAttribute(a[n],w));
  g.setIndex(a.i);g.computeBoundingSphere();
  let mesh=new T.Mesh(g,surface(name));group.add(mesh);
  if(name==='road'||name==='lake'||name==='pave'||name==='mark')mesh.layers.set(3);
  else if(stat){
    if(cast&&name!=='glow')mesh.layers.enable(1);
    if(!['metal','paint','glass'].includes(name))mesh.layers.enable(2);
  }else if(cast&&name!=='glow')mesh.layers.enable(4);
 }
 if(parent)parent.add(group);
 if(stat&&parent===scene){
   group.updateMatrixWorld(true);
   group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})
 }
 return group;
 }
}
export function shadow(x,z,w,d,alpha=.58){
 if(!tex.shadow)texture('shadow',paint(96,96,(g,w,h)=>{let grd=g.createRadialGradient(48,48,10,48,48,48);grd.addColorStop(0,'#000');grd.addColorStop(.49,'#000d');grd.addColorStop(.8,'#0004');grd.addColorStop(1,'#0000');g.fillStyle=grd;g.fillRect(0,0,w,h)}))
 let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex.shadow,transparent:true,opacity:alpha,depthWrite:false,color:0x0c1016}));
 o.rotation.x=-pi/2;o.position.set(x,.038,z);o.layers.set(3);return o;
}
