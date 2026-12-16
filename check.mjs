import fs from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={ART:{}};
globalThis.document={querySelector:()=>({getContext:()=>null}),getElementById:()=>({getContext:()=>null}),createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>k==='createImageData'?()=>({data:new Uint8Array(8)}):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>null})})};
const {scene,T,V,texLoad,loadArt}=await import('./src/render.js');
texLoad.loadAsync=async()=>new T.Texture();
await loadArt();
const {mapBuildings,initWorld,solid}=await import('./src/world.js');
const {fleet}=await import('./src/buses.js');
const {depots,addTraffic,animateTraffic,traffic,closest,take,gap}=await import('./src/vehicles.js');
const {route,dist}=await import('./src/gps.js');
const {places,edges,snap,geo,latlon,streets}=await import('./src/streets.js');
const {initPeople}=await import('./src/people.js');
initWorld();addTraffic();initPeople();scene.updateMatrixWorld();
assert.equal(depots.length,3);
assert.equal(new Set(traffic.map(v=>v.model.group)).size,traffic.length);
assert.equal(closest({x:-11.42,z:.36}),depots[0]);
for(const v of depots){
 assert.equal(v.model.tires.length,4);
 assert.equal(v.model.doors.length,2);
 assert(fleet[v.idx].stops.every(k=>places[k]));
 for(let step=0;step<28;step+=.5){
  const p={x:v.x-Math.sin(v.yaw)*step,z:v.z-Math.cos(v.yaw)*step};
  assert(!solid(p.x,p.z,1.28));
  assert(traffic.every(o=>v===o||gap(o,p)>v.width/2),v.name+' departure blocked');
 }
}
// The starting walk leads continuously through the hall to Room 101.
for(let x=-11.42;x> -69;x-=.25)assert(!solid(x,.36+(x+11.42)*.009,.31));
for(const e of edges)for(let t=12;t<e.length-12;t++)for(const s of [-1,1]){
 const p=e.at(t,s*e.width*.42);
 assert(!solid(p.x,p.z,1.27),e.way.name+' lane blocked');
}
for(const a of places){
 const {lat,lon}=latlon(a);
 assert(dist(a,geo(lat,lon))<1e-6);
 assert(!solid(a.x,a.z,1.28));
 for(const b of places){
  const {path,length}=route(a,b);
  assert(Number.isFinite(length)&&path.length>0);
  assert(dist(snap(a),path[0])<.01&&dist(snap(b),path.at(-1))<.01);
  assert(Math.abs(length-route(b,a).length)<1e-5);
  for(let i=1;i<path.length;i++){
   const p=path[i-1],q=path[i];
   for(let j=0;j<5;j++)assert(snap({x:p.x+(q.x-p.x)*j/5,z:p.z+(q.z-p.z)*j/5}).d<1.45);
  }
 }
}
const programs={},checked=new Set();
let triangles=0;
scene.traverse(o=>{
 if(!o.isMesh||checked.has(o.geometry))return;
 checked.add(o.geometry);
 assert(o.geometry.attributes.position.array.every(Number.isFinite));
 const m=o.material;
 if(m.fragmentShader)programs[m.name||'sky']=[m.fragmentShader,m.vertexShader,m.defines];
 triangles+=o.geometry.index.count/3;
});
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(programs));
const focus={x:-11.42,z:.36};
for(let frame=0;frame<800;frame++)animateTraffic(.05,frame*.05,focus,null,focus);
for(const v of traffic){
 assert(Number.isFinite(v.x+v.z+v.yaw));
 if(!v.parked)assert(snap(v).d<=v.track.way.width+1);
 const pos=[v.x,v.z,v.yaw];take(v);assert(v.controlled);
 animateTraffic(.016,40,focus,v,null);
 assert.deepEqual([v.x,v.z,v.yaw],pos);
 take(v,false);assert(v.parked&&!v.controlled&&v.model.bodyModel.visible)
}
console.log({vehicles:traffic.length,triangles,buildings:mapBuildings.length,roadMetres:Math.round(streets.reduce((n,w)=>n+w.length,0)),routeChecks:places.length**2});
