import {Batch,sin,cos,abs,min,max,clamp} from './render.js';
import {traffic,gap} from './vehicles.js';
import {solid} from './world.js';
import * as audio from './audio.js';

const debris=[],shoved=new Set();
// The fleet shares geometry until an individual vehicle is damaged.
export function damage(v,power,front=true){
 if(!v||v.hp<=0)return;
 const strength=min(1,power/55);
 v.hp=max(0,v.hp-power);
 const end=front?-1:1;
 if(!v.panels){
   v.panels=[];
   for(let mesh of v.model.bodyModel.children)if(mesh.isMesh){
     v.panels.push([mesh,mesh.geometry]);
     mesh.geometry=mesh.geometry.clone()
   }
 }
 for(let [panel,orig] of v.panels){
   let geom=panel.geometry,attr=geom.attributes.position;
   for(let i=0;i<attr.count;i++){
     const {position:base}=orig.attributes;
     const x=base.getX(i),z=base.getZ(i),y=base.getY(i);
     const weight=clamp((end*z/v.len-.265)*4.35,0,1)**2*strength;
     if(!weight)continue;
     let fold=(.5+.5*cos(x*9+y*7+z*3));
     attr.setXYZ(i,attr.getX(i)*(1-.101*weight),max(.141,attr.getY(i)+(.27*fold-.113*y)*weight),
      attr.getZ(i)-end*weight*min(.88,v.len*.112)*(.41+fold*.56))
   }
   attr.needsUpdate=true;geom.computeBoundingSphere()
 }
}
export function repair(v){
 if(!v)return;
 v.hp=100;
 for(let [mesh,base] of v.panels||[]){mesh.geometry.dispose();mesh.geometry=base}
 v.panels=null;shoved.delete(v)
}
export function crash(v,speed,t){
 const s=abs(speed),d=Math.sign(speed),x=-sin(v.yaw)*d,z=-cos(v.yaw)*d;
 const nose={x:v.x+x*v.len*.48,z:v.z+z*v.len*.48};
 let other=null,nearest=v.width*.61;
 for(let a of traffic)if(a!==v&&abs(a.z-v.z)<13&&abs(a.x-v.x)<13){
   let g=gap(a,nose);
   if(g<nearest){nearest=g;other=a}
 }
 const delta=s-(other?cos(other.yaw-v.yaw)*other.vel*d:0);
 const power=clamp((delta-2)*(other?2.31:2.7),6,77);
 damage(v,power,speed>0);
 if(other){
   damage(other,power*.76,(nose.x-other.x)*sin(other.yaw)+(nose.z-other.z)*cos(other.yaw)<0);
   other.vel=0;other.hitAt=t;
   if(other.parked){
     const impulse=min(7,(v.type===2?1.05:.53)*s)*(other.type===2?.35:1);
     other.sx=x*impulse;other.sz=z*impulse;shoved.add(other)
   }
 }
 audio.crash();
 if(!debris.length)for(let i=0;i<24;i++){
   let b=new Batch();
   b.box(0,0,0,i%4?.11:.23,.041,i%2?.095:.23,[0x373e46,0x99cfdf,0xdadadb,0xd55325][i%4],'metal');
   debris.push({o:b.build()})
 }
 for(let [i,r] of debris.entries()){
   let u=Math.random()*6.2832;
   r.x=nose.x+cos(u)*.43;r.z=nose.z+sin(u)*.43;r.birth=t;
   r.dx=cos(u)*(i%6+.7)+x*.75;r.dz=sin(u)*(i%6+.7)+z*.75;r.vy=.67+Math.random()*4.18;
   r.o.visible=true
 }
}
export function fragments(dt,t){
 for(let a of shoved){
   let x=a.x+dt*a.sx,z=a.z+dt*a.sz;
   if(a.controlled||solid(x,z,a.width*.47)||abs(a.sx)+abs(a.sz)<.22){shoved.delete(a);continue}
   a.x=x;a.z=z;a.sx*=Math.exp(-3*dt);a.sz*=Math.exp(-3*dt);
   a.model.group.position.set(x,0,z)
 }
 for(let r of debris){
   let u=t-r.birth;
   r.o.visible=u<2.55;
   if(!r.o.visible)continue;
   let q=min(u,1.18),h=.76+r.vy*q-5.6*q*q;
   r.o.position.set(r.x+r.dx*q,.064+(h>0?h:max(0,.19-abs(h+.56)*.22)),r.z+r.dz*q);
   r.o.rotation.set(q*11,q*4,q*6)
 }
}
