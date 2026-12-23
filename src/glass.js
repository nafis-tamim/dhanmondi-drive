import {T,paint,Batch,cos,sin,pi,clamp,compactGraphics} from './render.js';

// The wet surface and blade arms share a coordinate system in metres. Each
// bead remembers the last blade pass, including frames skipped on slow phones.
let bead;
function makeBead(){
 return paint(28,38,g=>{
   const grad=g.createLinearGradient(0,3,0,34);
   grad.addColorStop(0,'rgba(16,35,53,.7)');
   grad.addColorStop(.5,'rgba(131,174,188,.12)');
   grad.addColorStop(.92,'rgba(247,254,255,.84)');
   g.fillStyle=grad;
   g.beginPath();g.moveTo(14,2);
   g.bezierCurveTo(22,3,30,30,16,33);g.bezierCurveTo(-4,35,6,4,14,2);
   g.fill();g.fillStyle='#f4fdff';g.beginPath();g.arc(10,12,2.65,0,2*pi);g.fill()
 }).image
}
export function windshield(cab,type,left,right,base,top,z,lean){
 const w=right-left,h=(top-base)/cos(lean),bus=type===2,auto=type===1;
 const frame=new T.Group();cab.add(frame);
 frame.position.set(0,base,z);frame.rotation.x=lean;
 const W=compactGraphics?512:896,H=Math.round(W*h/w),map=paint(W,H,()=>{});
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.anisotropy=1;
 bead??=makeBead();
 const g=map.image.getContext('2d');
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
  name:'windshield',map,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
 }));
 panel.position.set((left+right)*.5,h*.5,0);panel.visible=false;
 panel.renderOrder=10;frame.add(panel);
 const arms=[],r=Math.min(h*.954,w*(auto?.55:.434));
 for(const pivot of auto?[.5]:[.374,.805]){
   const b=new Batch(),x=left+w*pivot;
   b.rod([0,-.055,0],[0,.106,0],.018,0x181c21,'cockpit',12,.008);
   b.rod([0,.06,0],[.01,r*.57,0],.007,0x20252a,'cockpit',6,.005);
   b.rod([.01,r*.57,0],[0,r*.62,0],.009,0x20252a,'cockpit');
   b.rod([0,r*.205,.009],[0,r,.009],.009,0x12161b,'cockpit',6,.007);
   b.rod([0,r*.24,.013],[0,r*.96,.013],.0025,0x67717a,'cockpit');
   b.box(0,r*.61,.012,.023,.055,.019,0x202327,'cockpit');
   const arm=b.build(frame,false,false);
   arm.position.set(x,.008,-.019);arm.rotation.z=1.502;arms.push(arm)
 }
 let seed=387,previous=1.502,last=-100,film=0;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const points=Array.from({length:compactGraphics?570:1220},()=>{
  const x=rand()*w,y=rand()*h;
  const arcs=[];
  for(let arm of arms){
   const u=arm.position.x-x-left,v=y-arm.position.y,d=Math.hypot(u,v);
   if(d<=r&&d>r*.205)arcs.push(Math.atan2(u,v))
  }
  return {x:x*W/w,y:H-y*H/h,arcs,size:1+rand()**3*6,lag:.34+rand()*2.1,pass:-100,phase:rand()*6.28}
 });
 function update(t,dt,raining){
   const a=raining?1.502-(auto?1.35:.946)*(1-cos(t*(bus?4.75:5.8))):1.502;
   for(const o of arms)o.rotation.z=a;
   film=clamp(film+dt*(raining?2:-.48));panel.visible=film>0;
   if(!film){previous=a;return}
   const crossed=Math.min(previous,a),end=Math.max(previous,a);
   for(const d of points)for(const angle of d.arcs)if(angle>=crossed&&angle<=end)d.pass=t;
   previous=a;
   if(t-last<(compactGraphics?.085:.051)&&t>=last)return;
   last=t;g.clearRect(0,0,W,H);
   g.fillStyle='rgba(135,170,197,.055)';g.globalAlpha=film;g.fillRect(0,0,W,H);
   for(const d of points){
     const s=d.size*W/760,f=clamp((t-d.pass-.13)/d.lag);
     if(f<.05)continue;
     const phase=t*1.9+d.phase;
     const y=d.y+(s>4?6*sin(phase):0);
     g.globalAlpha=film*f*(.63+.22*sin(phase*2));
     if(s>4)g.fillRect(d.x,y-s*4,1,s*4);
     g.drawImage(bead,d.x-s*.5,y-s*.68,s,s*1.36)
   }
   map.needsUpdate=true
 }
 return {arms,panel,update}
}
