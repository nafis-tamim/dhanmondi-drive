import {Batch,scene,hypot,cos,sin,abs,min} from './render.js';

// Short tyre strips use one preallocated mesh. Each strip connects consecutive
// rear axle positions, so a spinning vehicle draws curved, separate tracks.
const count=112;
let strip,slot=0,prev=null,skids=[],spray=[];
function create(){
 const b=new Batch();
 for(let i=0;i<count;i++)b.flat(0,-2,0,.1,.1,0x262624,'mark');
 strip=b.build(scene,false,false).children[0];
 strip.frustumCulled=false;strip.geometry.boundingSphere.radius=2500;
 const drops=new Batch();
 for(let i=0;i<14;i++){
   let u=sin(i*5.2)*.09,y=abs(cos(i*2.4))*.15,z=i*.062;
   drops.rod([u,y,z],[u*1.71,y*1.89+.01,z+.116],.014,0xb7c6c9,'trim',3,.002,false)
 }
 const p=drops.build(null,false,false);
 for(let i=0;i<6;i++){
   const o=p.clone();scene.add(o);o.visible=false;spray.push(o)
 }
}
function mark(a,b,y,r,t){
 const pos=strip.geometry.attributes.position;
 const i=slot*4,dist=hypot(b[0]-a[0],b[1]-a[1]);
 const dx=r*(b[1]-a[1])/dist,dz=r*(a[0]-b[0])/dist;
 pos.setXYZ(i,a[0]-dx,y,a[1]-dz);pos.setXYZ(i+1,a[0]+dx,y,a[1]+dz);
 pos.setXYZ(i+2,b[0]+dx,y,b[1]+dz);pos.setXYZ(i+3,b[0]-dx,y,b[1]-dz);
 pos.needsUpdate=true;skids[slot]=t+10;slot=(slot+1)%count
}
export function tracks(v,d,p,a,t,rain,fast){
 if(!strip){if(!v)return;create()}
 const pos=strip.geometry.attributes.position;
 let visible=false;
 for(let i=0;i<skids.length;i++){
   if(!skids[i])continue;
   if(t<skids[i]){visible=true;continue}
   skids[i]=0;
   for(let j=0;j<4;j++)pos.setY(i*4+j,-2);
   pos.needsUpdate=true
 }
 strip.visible=visible;
 for(let o of spray)o.visible=false;
 if(!v||abs(d.speed)<3||p.y>.02){prev=null;return}
 const x=p.x,z=p.z,c=cos(a),s=sin(a),wheel=v.width*.415,rear=v.len*(v.type===4?.393:.296);
 const ends=v.type===4?[0]:[-wheel,wheel];
 const points=ends.map(side=>[x+s*rear+c*side,z+c*rear-s*side]);
 if(rain&&!fast&&d.speed>3){
   for(let i=0;i<spray.length;i++){
     const o=spray[i],pt=points[i%points.length];
     const k=(t*6.1+i*.415)%1,sz=(.41+.65*k)*min(1.4,d.speed*.103);
     o.position.set(pt[0]+s*k,.028,pt[1]+c*k);o.scale.set(sz*1.71,sz*.88,sz);
     o.rotation.y=a+.22*sin(t*22+i);o.visible=true
   }
 }
 if(rain||v.type===3||d.slip<.17&&!(d.braking&&d.accel< -6.1)){prev=null;return}
 if(prev&&prev.v===v){
   const span=hypot(x-prev.x,z-prev.z);
   if(span<.135)return;
   if(span<4)for(let j=0;j<points.length;j++){
     const last=prev.points[j],to=points[j];
     if(hypot(last[0]-to[0],last[1]-to[1])>.02)mark(last,to,.029,min(.125,v.width*.054),t)
   }
 }
 prev={x,z,points,v}
}
