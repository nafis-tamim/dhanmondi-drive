// Overhead cover comes from horizontal static geometry, including awnings,
// roofs and bridge decks. All coordinates are in metres in the street frame.
const {floor,min,max,ceil,abs}=Math;
const side=256,scale=4,span=side/scale;
const cells=new Map(),key=(x,z)=>x+4096*z;
export const heights=new Uint8Array(side*side);
let left=Infinity,top=Infinity;
export function registerRoofs(a){
 const p=a.p;
 for(let j=0;j<p.length;j+=12){
  if(p[j+1]<2||abs(a.n[j+1])<.82)continue;
  const x=p[j],z=p[j+2],u=p[j+3]-x,v=p[j+5]-z,s=p[j+9]-x,t=p[j+11]-z;
  const det=u*t-s*v;
  if(abs(det)<.12)continue;
  const x0=min(x,x+u,x+s,p[j+6]),x1=max(x,x+u,x+s,p[j+6]);
  const z0=min(z,z+v,z+t,p[j+8]),z1=max(z,z+v,z+t,p[j+8]);
  const tile={x,z,x0,x1,z0,z1,h:min(255,ceil(p[j+1]*4)),a:t/det,b:-s/det,c:-v/det,d:u/det};
  for(let i=floor(x0/16);i<=floor(x1/16);i++)for(let k=floor(z0/16);k<=floor(z1/16);k++){
   const id=key(i,k);
   if(!cells.has(id))cells.set(id,[]);
   cells.get(id).push(tile)
  }
 }
}
// Rasterize one local 64 m patch on entry, then only after travelling 12 m.
export function refreshCover(x,z){
 if(abs(left+span/2-x)<12&&abs(top+span/2-z)<12)return false;
 left=floor(x)-span/2;top=floor(z)-span/2;
 heights.fill(0);
 const visited=new Set();
 for(let i=floor(left/16);i<=floor((left+span)/16);i++)for(let k=floor(top/16);k<=floor((top+span)/16);k++){
  const list=cells.get(key(i,k));if(!list)continue;
  for(const r of list){
   if(visited.has(r))continue;
   visited.add(r);
   const x0=max(0,floor((r.x0-left)*scale)),x1=min(side,ceil((r.x1-left)*scale)),
         z0=max(0,floor((r.z0-top)*scale)),z1=min(side,ceil((r.z1-top)*scale));
   for(let j=z0;j<z1;j++)for(let l=x0;l<x1;l++){
    let n=j*side+l;if(heights[n]>=r.h)continue;
    const dx=left+(l+.5)/scale-r.x,dz=top+(j+.5)/scale-r.z;
    if(abs(r.a*dx+r.b*dz-.5)<=.5001&&abs(r.c*dx+r.d*dz-.5)<=.5001)heights[n]=r.h
   }
  }
 }
 return true
}
export function coverOrigin(){return [left,top]}
export function coverHeight(x,z){
 const i=floor((x-left)*scale),j=floor((z-top)*scale);
 return i>=0&&i<side&&j>=0&&j<side?heights[j*side+i]*.25:0
}
export const sheltered=(p,y=1.58)=>coverHeight(p.x,p.z)>(p.y||0)+y;
