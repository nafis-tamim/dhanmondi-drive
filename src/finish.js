import * as T from 'three';

// One full-resolution finish pass for Auto/High. Estimate contact occlusion
// from pairs of nearby linear depths. Opposite slopes cancel on flat roads.
export const finishMaterial=new T.ShaderMaterial({
 depthWrite:false,depthTest:false,
 uniforms:{air:{value:null},sunColor:{value:new T.Vector3()},night:{value:0},image:{value:null},zMap:{value:null},clip:{value:new T.Vector2()},pixel:{value:new T.Vector2()},focal:{value:1}},
 vertexShader:`varying vec2 coords;
 void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coords;
 uniform sampler2D image,zMap,air;
 uniform vec3 sunColor;uniform float night;
 uniform vec2 clip,pixel;
 uniform float focal;
 float distAt(vec2 at){
   return clip.x*clip.y/(clip.y-texture2D(zMap,at).r*(clip.y-clip.x));
 }
 float horizon(float dz,float radius){
   float h=dz/radius;
   return h*inversesqrt(.9+h*h)*(1.-smoothstep(1.15,3.9,abs(h)));
 }
 float pairAO(vec2 offset,float r,float z){
   float a=z-distAt(coords+offset),b=z-distAt(coords-offset);
   return max(0.,horizon(a,r)+horizon(b,r)-.082);
 }
 vec3 readColor(vec2 p){return texture2D(image,coords+p*pixel).rgb;}
 void main(){
   vec3 src=readColor(vec2(0.));
   float z=distAt(coords);
   float ao=0.;
   if(z<58.){
     float px=clamp(.22*focal/z,1.8,18.);
     vec2 o=pixel*px;
     float radius=z*px/focal;
     ao=pairAO(vec2(o.x,0.),radius,z)+pairAO(vec2(0.,o.y),radius,z);
     ao+=pairAO(o*.32,radius*.45,z)+pairAO(o*vec2(-.32,.32),radius*.45,z);
     ao=min(.32,ao*.089)*(1.-smoothstep(31.,58.,z));
   }
   vec3 blur=(readColor(vec2(.9,.0))+readColor(vec2(-.9,.0))+
              readColor(vec2(.0,.9))+readColor(vec2(.0,-.9)))*.25;
   vec3 delta=src-blur;
   vec3 rgb=src+delta*(.17-.54*smoothstep(.07,.29,length(delta)));
   rgb*=1.-ao*vec3(1.,.98,.93);
   float l=dot(rgb,vec3(.213,.715,.072));
   rgb=mix(vec3(l),rgb,1.055);
   rgb+=vec3(-.008,.005,.015)*(1.-smoothstep(.05,.45,l));
   rgb+=vec3(.019,.009,-.006)*smoothstep(.6,.91,l);
   vec4 scatter=texture2D(air,coords)*.24;
   for(int i=0;i<12;i++){
     float a=float(i)*2.39996;
     vec2 at=coords+vec2(cos(a),sin(a))*pixel*(3.+float(i)*1.37);
     scatter+=texture2D(air,at)*(.06333);
   }
   rgb+=scatter.rgb*(.34+.46*night)+sunColor*scatter.a*.3333;
   // Split-tone the shadows and highlights with the current environment.
   rgb+=vec3(-.009,.003,.019)*(.45+night)*(1.-smoothstep(.08,.49,l));
   rgb+=.037*(sunColor-.57)*smoothstep(.23,.98,l);
   rgb=rgb/(1.+.19*max(rgb-.82,vec3(0.)));
   rgb=mix(rgb,rgb*rgb*(3.-2.*rgb),.17);
   vec2 v=coords-.5;
   rgb*=1.-.20*dot(v,v);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   gl_FragColor=vec4(rgb+(grain-.5)*.0058,1.);
 }`
});
// Downsample emissive radiance and integrate sunlight through the city's
// shadow volume. Depth limits shafts to the visible segment of each ray.
export const airMaterial=new T.ShaderMaterial({
 depthWrite:false,depthTest:false,
 uniforms:{image:{value:null},depth:{value:null},shadowMapCity:{value:null},inverseVP:{value:new T.Matrix4()},sm:{value:new T.Matrix4()},
  observer:{value:new T.Vector3()},source:{value:new T.Vector3()},tint:{value:new T.Vector3()},haze:{value:0},pixel:{value:new T.Vector2()}},
 vertexShader:finishMaterial.vertexShader,
 fragmentShader:`varying vec2 coords;
 uniform sampler2D image,depth,shadowMapCity;
 uniform mat4 inverseVP,sm;
 uniform vec3 observer,source,tint;
 uniform float haze;
 uniform vec2 pixel;
 vec3 bright(vec2 uv){
   vec4 p=texture2D(image,uv);
   return p.rgb*((1.-p.a)*.92+smoothstep(.84,.99,max(p.r,max(p.g,p.b)))*.145);
 }
 void main(){
   vec2 s=pixel*1.04;
   vec3 emission=(bright(coords+s)+bright(coords-s)+bright(coords+vec2(s.x,-s.y))+bright(coords+vec2(-s.x,s.y)))*.25;
   float raw=texture2D(depth,coords).x;
   vec4 h=inverseVP*vec4(coords*2.-1.,raw*2.-1.,1.);
   vec3 ray=h.xyz/h.w-observer;
   float len=min(79.,length(ray));vec3 dir=normalize(ray);
   float viewSun=pow(max(dot(dir,source),0.),5.);
   vec3 start=(sm*vec4(observer,1.)).xyz;
   vec3 delta=(sm*vec4(dir*len/10.,0.)).xyz;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   float shaft=0.;
   for(int i=0;i<10;i++){
     float t=float(i)+jitter;
     vec3 p=start+delta*t;
     float vis=step(p.z-.0006,texture2D(shadowMapCity,p.xy).x);
     shaft+=vis*exp(-.039*max(0.,observer.y+dir.y*len*.1*t))*(1.-t*.042);
   }
   shaft*=.1*(1.-exp(-len*.028))*(.028+.23*viewSun)*(1.+haze*.24);
   gl_FragColor=vec4(emission,shaft*3.);
 }`
});

export function setupFinish(renderer){
 const air=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:Math.min(2,renderer.capabilities.maxSamples)});
 const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),finishMaterial);
 plane.frustumCulled=false;screen.add(plane);
 const u=finishMaterial.uniforms;
 u.image.value=target.texture;u.zMap.value=target.depthTexture;
 const v=airMaterial.uniforms;
 v.image.value=target.texture;v.depth.value=target.depthTexture;
 u.air.value=air.texture;
 return function finish(scene,camera,view,lighting){
   target.setSize(view.x,view.y);
   u.pixel.value.set(1/view.x,1/view.y);
   u.clip.value.set(camera.near,camera.far);
   u.focal.value=.5*view.y*camera.projectionMatrix.elements[5];
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   air.setSize(Math.ceil(view.x/4),Math.ceil(view.y/4));
   v.inverseVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
   v.sm.value.copy(lighting.sm.value);v.shadowMapCity.value=lighting.shadowTex.value;
   v.source.value.copy(lighting.light.value);v.observer.value.copy(camera.position);
   v.pixel.value.copy(u.pixel.value);v.haze.value=lighting.rain.value;
   u.sunColor.value.copy(lighting.sun.value);u.night.value=lighting.night.value;
   plane.material=airMaterial;
   renderer.setRenderTarget(air);renderer.render(screen,cam);
   plane.material=finishMaterial;renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
}
