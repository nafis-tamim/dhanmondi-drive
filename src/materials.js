import * as T from 'three';

// A seamless packed detail map built once. XY contains tangent-space
// normals, B microfacet roughness and A cavity occlusion.
export function microtexture(){
 const n=128,field=new Float32Array(n*n),pixels=new Uint8Array(n*n*4);
 let seed=125;
 const next=()=>((seed=seed*16807%2147483647)/2147483647);
 const at=(i,j)=>field[(j&127)*n+(i&127)];
 for(let i=0;i<n*n;i++){
   const x=i%n,y=i>>7;
   field[i]=.37*next()+.24*next()+.18*Math.sin(.147262*x+.098175*y)+.13*Math.cos(.34361*y-.098175*x)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let k=(j*n+i)*4,v=at(i,j);
   pixels[k]=128+(at(i-1,j)-at(i+1,j))*101;
   pixels[k+1]=128+(at(i,j-1)-at(i,j+1))*101;
   pixels[k+2]=Math.min(255,103+134*v);
   pixels[k+3]=Math.min(255,186+84*v)
 }
 const t=new T.DataTexture(pixels,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t
}
export const brdf=`
uniform sampler2D micro;
vec3 ggx(vec3 color,vec3 n,vec3 eyeDir,float rough,float metal){
 vec3 h=normalize(light+eyeDir);
 float nv=max(.045,dot(n,eyeDir)),nl=max(.0,dot(n,light));
 float nh=clamp(dot(n,h),0.,1.);
 float alpha=rough*rough,a2=alpha*alpha;
 float t=nh*nh*(a2-1.)+1.;
 float d=a2/(3.14159*t*t+.00002);
 float k=(rough+1.)*(rough+1.)*.125;
 float g=nv*nl/((nv*(1.-k)+k)*(nl*(1.-k)+k));
 vec3 f0=mix(vec3(.04),color,metal);
 vec3 f=f0+(1.-f0)*pow(clamp(1.-dot(eyeDir,h),.0,1.),5.);
 return min(vec3(1.65),f*d*g/(4.*nv*max(.001,nl)))*nl;
}`;
