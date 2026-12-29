import {coast,inLake} from './streets.js';

const {abs,cos,sin,sqrt,sign,exp,min,max,PI}=Math;
export const level=.094,dock={x:-607,z:-33},berth={x:-604.08,z:-33};
// The same travelling waves drive the surface normals and the four hull probes.
// Each tuple gives heading, wavelength, amplitude and phase in SI units.
const waves=[[.48,5.55,.030,1.2],[1.27,3.34,.018,.5],[-.63,2.28,.012,2.5],[2.68,1.45,.008,1.08]]
 .map(([a,len,h,phase])=>{const k=2*PI/len;return [cos(a),sin(a),k,h,phase,sqrt(9.81*k)]});
export function sampleWater(x,z,t){
 let y=level;
 for(const [u,v,k,h,p,w] of waves)y+=h*sin((x*u+z*v)*k-w*t+p);
 return y
}
export const gerstner=`
void swell(inout vec3 v, inout vec2 slope,vec2 p, vec2 dir,float k,float h,float phase,float w){
 float a=k*dot(dir,p)+phase-time*w;
 float rise=h*sin(a);
 v.y+=rise;v.xz+=h*.64*dir*cos(a);
 slope+=h*k*dir*cos(a)/(1.-.64*k*rise);
}
void displace(inout vec3 v,inout vec3 n){
 vec2 p=v.xz;vec2 slope=vec2(0.);
 ${waves.map(([u,v,...r])=>'swell(v,slope,p,vec2('+u.toFixed(8)+','+v.toFixed(8)+'),'+r.map(n=>n.toFixed(8)).join(',')+');').join('\n ')}
 n=normalize(vec3(-slope.x,1.,-slope.y));
}`;
export const isPier=(x,z,r=0)=>abs(x-dock.x)<1.69+r&&z>=-38-r&&z<=-20+r;
export const nearLake=p=>p.x< -402&&p.x> -753&&p.z> -527&&p.z<285;
export function banks(z){
 for(let i=1;i<coast.length;i++){
  const [a,l,r]=coast[i-1],[b,x,y]=coast[i];
  if(z>=a&&z<=b){let f=(z-a)/(b-a);return [l+(x-l)*f,r+(y-r)*f]}
 }
 return null
}
// Seats face the water. Their centres also anchor the social poses.
export const benches=[[-612.3,-22.44,0],[-599.65,-20.62,0],[-591.2,-20.4,0]];
export function onBank(x,z){
 if(!nearLake({x,z}))return false;
 const b=banks(z);
 return b&&(Math.abs(x-b[0])<6||Math.abs(x-b[1])<6)
}
export const wakeState=()=>({surge:0,rate:0,slide:0,phase:0,pitch:0,roll:0,bob:0,energy:0});
export function afloat(x,z,yaw){
 const c=cos(yaw),s=sin(yaw);
 for(const l of [-2.12,0,1.99])for(const b of [-.91,.91]){
   const px=x+l*s+b*c,pz=z+l*c-b*s;
   if(!inLake(px,pz)||pz> -25.1||isPier(px,pz,.09))return false
 }
 return true
}
function support(d,p,yaw,t,dt){
 const c=cos(yaw),s=sin(yaw);
 const fore=sampleWater(p.x-s*1.55,p.z-c*1.55,t),aft=sampleWater(p.x+s*1.55,p.z+c*1.55,t);
 const port=sampleWater(p.x-c*.72,p.z+s*.72,t),star=sampleWater(p.x+c*.72,p.z-s*.72,t);
 const f=1-exp(-dt*8);
 p.y+=((fore+aft+port+star)*.25-p.y)*f;
 d.pitch+=((fore-aft)/3.1+d.surge*.004-d.pitch)*f;
 d.roll+=((star-port)/1.44+d.rate*d.surge*.036-d.roll)*f
}
export function paddle(d,p,yaw,t,dt,steer,input,brake){
 // Pedalling creates thrust with a short spool-up. Drag is quadratic, with
 // a much larger lateral coefficient. A little rudder authority remains at rest.
 d.energy+=(input-d.energy)*(1-exp(-dt*4.9));
 d.surge+=dt*(d.energy*1.84-d.surge*(.24+.129*abs(d.surge)+(brake?3.42:0)));
 const rudder=steer*(.35+min(1,abs(d.surge)*.42)*.56)*(d.surge<-.2?-1:1);
 d.rate+=(rudder-d.rate)*(1-exp(-dt*3.4));
 d.slide+=(d.surge*d.rate*.22-d.slide)*(1-exp(-dt*3.7));
 let a=yaw+d.rate*dt;
 if(!afloat(p.x,p.z,a)){d.rate*=-.38;a=yaw}
 const c=cos(a),s=sin(a);
 const x=p.x+dt*(d.slide*c-s*d.surge),z=p.z+dt*(-d.slide*s-c*d.surge);
 if(afloat(x,z,a)){p.x=x;p.z=z}
 else{
   if(afloat(x,p.z,a))p.x=x;
   else if(afloat(p.x,z,a))p.z=z;
   d.surge*=-.19;d.slide=0
 }
 d.phase+=dt*(d.energy*5.6+d.surge*.51);
 support(d,p,a,t,dt);return a
}
