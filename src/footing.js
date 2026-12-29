// Build an index of broad upward faces at model construction time.
// Tilted vehicle roofs are approximated by the occupied sections of each hull.
const {floor,abs,min,max,cos,sin,hypot}=Math;
const faces=new Map(),bucket=(x,z)=>x+z*4096;
export function platforms(a){
 const {p,n}=a;
 for(let i=0;i<p.length;i+=12){
  const y=p[i+1];
  if(y<.242||y>12||n[i+1]<.98)continue;
  const x=p[i],z=p[i+2],u=p[i+3]-x,v=p[i+5]-z,w=p[i+9]-x,t=p[i+11]-z;
  const det=u*t-w*v;
  if(abs(det)<.042||abs(p[i+7]-y)>.056||abs(p[i+6]-x-u-w)>.035||abs(p[i+8]-z-v-t)>.035)continue;
  const l=hypot(u,v),r=hypot(w,t);
  if(l<.112||r<.112)continue;
  const f={x,z,y,a:t/det,b:-w/det,c:-v/det,d:u/det,l:1/l,r:1/r};
  const x0=floor((x+min(0,u)+min(0,w)-.4)/6),x1=floor((x+max(0,u)+max(0,w)+.4)/6);
  const z0=floor((z+min(0,v)+min(0,t)-.4)/6),z1=floor((z+max(0,v)+max(0,t)+.4)/6);
  for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){
   const id=bucket(j,k);
   if(!faces.has(id))faces.set(id,[]);
   faces.get(id).push(f)
  }
 }
}
export function topAt(x,z,limit,margin=.12){
 const list=faces.get(bucket(floor(x/6),floor(z/6)));
 let y=0;
 if(list)for(const f of list){
  if(f.y>limit||f.y<=y)continue;
  const dx=x-f.x,dz=z-f.z;
  if(abs(dx*f.a+dz*f.b-.5)<=.5+margin*f.l&&abs(dx*f.c+dz*f.d-.5)<=.5+margin*f.r)y=f.y
 }
 return y
}
export function roofOf(v,x,z){
 const longitudinal=((x-v.x)*sin(v.yaw)+(z-v.z)*cos(v.yaw))/v.len;
 switch(v.type){
  case 0:return longitudinal<-.26?.854:longitudinal>.32?.975:1.498;
  case 1:return 1.856;
  case 2:return 3.329;
  case 3:return longitudinal<-.09?.91:1.87;
  default:return longitudinal<-.24?1.089:.899
 }
}
export function carry(p,v,old){
 const dx=p.x-old.x,dz=p.z-old.z,a=v.yaw-old.yaw;
 p.x=v.x+dx*cos(a)+dz*sin(a);p.z=v.z+dz*cos(a)-dx*sin(a)
}
