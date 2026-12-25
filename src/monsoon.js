import * as T from 'three';
import {coverHeight,refreshCover,coverOrigin,sheltered,heights} from './cover.js';

const {sin,cos,max,min,abs,floor}=Math;
export const coverTexture=new T.DataTexture(heights,256,256,T.RedFormat);
coverTexture.needsUpdate=true;
const exposed=[],finishes=new WeakMap();
const roofHeight=[1.49,1.79,3.31,1.83,1.18];

export function watchRain(root,vehicle=null){
 const entry={root,vehicle,water:0,level:-1};
 exposed.push(entry);return entry
}
// Keep a shared set of surface finishes. Cloned vehicles must be able to dry
// separately without duplicating geometry or textures for every rain state.
function finishFor(material,level,human){
 let choices=finishes.get(material);
 if(!choices){choices=[];finishes.set(material,choices)}
 const id=level+(human?16:0);
 if(!choices[id]){
   const m=new T.ShaderMaterial({
    name:material.name,side:material.side,defines:material.defines,
    vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,
    uniforms:{...material.uniforms,soak:{value:level/12},fabric:{value:+human}}
   });
   choices[id]=m
 }
 return choices[id]
}
function coat(subject,wet,dt){
 const {root,vehicle:v}=subject;
 const p=root.position;
 const h=v?roofHeight[v.type]:1.65;
 const soaking=wet&&!sheltered(p,h);
 // Fabric absorbs the rain more slowly than paint and keeps colour under cover.
 subject.water=soaking?min(1,subject.water+dt*(v?.95:.46)):max(0,subject.water-dt*(v?.105:.061));
 const level=Math.round(subject.water*12);
 if(level===subject.level)return;
 subject.level=level;
 if(!subject.meshes){
  subject.meshes=[];
  const add=o=>{if(o.material?.uniforms?.soak&&!o.material.defines.GLOW)subject.meshes.push([o,o.material])};
  if(v){v.model.bodyModel.traverse(add);v.model.far?.traverse(add)}
  else root.traverse(add)
 }
 for(const [mesh,m] of subject.meshes)mesh.material=finishFor(m,level,!v)
}

// One depth-tested draw for the whole storm. The field wraps in world space,
// so turning the camera, looking out a doorway and driving have real parallax.
const count=4800,capacity=count+2200;
let shower,positions,colors,seed=317,randoms,used=0;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
export function makeShower(scene){
 const g=new T.BufferGeometry();
 positions=new T.BufferAttribute(new Float32Array(capacity*6),3).setUsage(T.DynamicDrawUsage);
 colors=new T.BufferAttribute(new Float32Array(capacity*8),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',positions);g.setAttribute('color',colors);g.setDrawRange(0,0);
 shower=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,toneMapped:false}));
 shower.frustumCulled=false;shower.renderOrder=9;shower.layers.set(3);shower.visible=false;
 randoms=Float32Array.from({length:count*5},random);
 scene.add(shower);return shower
}
const wrap=(d,w)=>d-Math.floor(d/w+.5)*w;
function streak(x,y,z,dx,dy,dz,a){
 if(used>=capacity*2)return;
 positions.setXYZ(used,x,y,z);positions.setXYZ(used+1,x+dx,y+dy,z+dz);
 colors.setXYZW(used,.69,.81,.91,a*.25);colors.setXYZW(used+1,.88,.95,1,a);
 used+=2
}
const nearby=[];
function surfaceAt(x,z){
 let h=coverHeight(x,z);
 if(h>3.5)return h;
 for(let i=0;i<nearby.length;i++){
  const {x:cx,z:cz,c,s,l,w,type,driving}=nearby[i];
  const dx=x-cx,dz=z-cz;
  if(abs(dx)>l+.6||abs(dz)>l+.6)continue;
  const nx=abs(c*dx-s*dz),nz=c*dz+s*dx;
  if(nx>w||abs(nz)>l)continue;
  let y=roofHeight[type];
  if(type===0)y=driving&&nz> -1.14&&nz<1.23?1.53:nz< -1.01?.84:nz>1.53?.93:min(1.49,1.49+nz+.33,2.2-nz*.84);
  if(type===3)y=nz>.28?1.24+.58*Math.sqrt(max(0,1-(nx/w)**2)):.92;
  if(type===4)y=.92;
  h=max(h,y)
 }
 return h
}
function splashes(entry,t){
 const v=entry.vehicle,p=entry.root.position;
 if(sheltered(p,v?roofHeight[v.type]:1.65))return;
 const a=entry.root.rotation.y,c=cos(a),s=sin(a);
 const n=v?[22,17,60,10,6][v.type]:5;
 for(let i=0;i<n;i++){
  const u=t*5.3+i*.618,phase=u-floor(u);
  if(phase>.75)continue;
  const j=(i+floor(u)*23)%count*5;
  let x=(randoms[j]-.5),z=(randoms[j+1]-.5),h;
  if(v){
   const k=v.type;
   x*=[1.18,1.27,2.25,.48,.19][k];
   z=z*[.91,1.98,8.2,.66,.45][k]+[.24,.06,0,.69,-.07][k];
   h=[1.49,1.799,3.34,1.838-x*x,.94][k];
   if(k===0&&i%3===0){z=-1.46+z;h=.867+(z+1.46)*.13}
  }else{
   x*=.34;z*=.125;
   h=(abs(x)<.08?1.75:1.43)*entry.root.scale.y;
  }
  const size=(v?.053:.027)*(.65+randoms[j+2]);
  const y=h+size*phase*(.75-phase)*6;
  streak(p.x+c*x+s*z+phase*size,p.y+y,p.z+c*z-s*x,size*.17,size*.42*(1-phase*2),0,.58*(1-phase))
 }
}
let lastWet=-Infinity;
export function monsoon(scene,camera,U,t,dt,fast,hero,inside,crowd=[]){
 const wet=U.rain.value>0,p=camera.position;
 if(wet)lastWet=t;
 if(!wet&&(lastWet===-Infinity||t-lastWet>18)){
  if(shower)shower.visible=false;
  return
 }
 if(wet&&refreshCover(p.x,p.z)){
  U.roofOrigin.value.set(...coverOrigin());coverTexture.needsUpdate=true
 }
 if(!shower)makeShower(scene);
 used=0;nearby.length=0;
 for(const e of exposed){
  const {root,vehicle:v}=e,here=root.position;
  if(!root.visible&&root!==hero&&(wet||!e.water))continue;
  const d=(here.x-p.x)**2+(here.z-p.z)**2;
  const protectedSeat=root===hero&&inside;
  if(d<65*65||protectedSeat||!wet&&e.water>0)coat(e,wet&&!protectedSeat,dt);
  if(!wet||!root.visible)continue;
  if(v&&d<32*32)nearby.push({x:v.x,z:v.z,c:cos(v.yaw),s:sin(v.yaw),w:v.width*.49,l:v.len*.49,type:v.type,driving:v.controlled});
  if(d<(fast?60:225)&&(!v||v.model.bodyModel.visible))splashes(e,t)
 }
 shower.visible=wet;
 if(!wet)return;
 // Walkers share a draw buffer, so sample a few nearby shoulders directly
 // instead of registering a separate scene object and rain material per NPC.
 for(let i=0;i<min(crowd.length,fast?9:20);i++){
   const e=crowd[i];
   if(e.d>11)break;
   if(t-e.w.hit<2.4)continue;
   splashes({root:e.rig.group},t+e.w.code*.318)
 }
 const limit=fast?1950:count;
 const rot=camera.matrixWorld.elements;
 for(let i=0;i<limit;i++){
  const j=i*5,r=randoms[j+3],w=i%4===0?17:43,speed=8+7*r;
  const dx=wrap(randoms[j]*w+t*1.08-p.x,w),dz=wrap(randoms[j+1]*w+t*.22-p.z,w);
  if(dx*rot[8]+dz*rot[10]>4)continue;
  const d=dx*dx+dz*dz;
  if(d<.55)continue;
  const x=p.x+dx,z=p.z+dz;
  const height=14+max(0,p.y-2);
  const y=wrap((randoms[j+2]-.5)*height-t*speed,height)+height*.5;
  const h=surfaceAt(x,z);
  if(y<=h+.024)continue;
  const length=min(.079+.181*r,y-h-.01);
  const alpha=(.275+randoms[j+4]*.415)/(1+d*.0036);
  streak(x,y,z,length*1.08/speed,-length,length*.22/speed,alpha);
  if(!h&&y<.24&&d<128){
   let a=.24-y;
   streak(x-a*.12,.032,z,a*.24,.031*sin(a*13),0,.39);
   streak(x,.036,z,-a*.18,.023,0,.32)
  }
 }
 for(const attr of [positions,colors]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,used*attr.itemSize);attr.needsUpdate=true
 }
 shower.geometry.setDrawRange(0,used);
}
