import * as T from 'three';

// One full-resolution finish pass for Auto/High. Estimate contact occlusion
// from pairs of nearby linear depths. Opposite slopes cancel on flat roads.
export const finishMaterial=new T.ShaderMaterial({
 depthWrite:false,depthTest:false,
 uniforms:{image:{value:null},zMap:{value:null},clip:{value:new T.Vector2()},pixel:{value:new T.Vector2()},focal:{value:1}},
 vertexShader:`varying vec2 coords;
 void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coords;
 uniform sampler2D image,zMap;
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
   rgb+=max(blur-.795,vec3(0.))*.09;
   rgb=mix(rgb,rgb*rgb*(3.-2.*rgb),.17);
   vec2 v=coords-.5;
   rgb*=1.-.20*dot(v,v);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   gl_FragColor=vec4(rgb+(grain-.5)*.0058,1.);
 }`
});
export function setupFinish(renderer){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:Math.min(2,renderer.capabilities.maxSamples)});
 const screen=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),finishMaterial);
 plane.frustumCulled=false;screen.add(plane);
 const u=finishMaterial.uniforms;
 u.image.value=target.texture;u.zMap.value=target.depthTexture;
 return function finish(scene,camera,view){
   target.setSize(view.x,view.y);
   u.pixel.value.set(1/view.x,1/view.y);
   u.clip.value.set(camera.near,camera.far);
   u.focal.value=.5*view.y*camera.projectionMatrix.elements[5];
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(screen,cam)
 }
}
