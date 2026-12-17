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
assert.equal(depots.length,7);
assert.equal(new Set(traffic.map(v=>v.model.group)).size,traffic.length);
assert.equal(closest({x:-11.42,z:.36}),depots[0]);
for(const v of depots){
 assert.equal(v.model.tires.length,4);
 assert.equal(v.model.doors.length,2);
 assert(fleet[v.idx].stops.every(k=>places[k]));
 for(let step=0;step<(v.idx>=4?6:28);step+=.5){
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

// Exercise the same event scheduler and per-vehicle damage used in the game.
const {products,stalls,shopNear}=await import('./src/bazaar.js');
const {damage,repair}=await import('./src/impact.js');
const {dismissal,clash,calm,life,extras,stepClock}=await import('./src/streetlife.js');
const {motorbike,standRick}=await import('./src/vehicles.js');
assert.equal(standRick.model.tires.length,3);
assert.equal(motorbike.model.tires.length,2);
assert.equal(new Set(stalls.map(s=>s.id)).size,products.length);
for(const s of stalls)assert.equal(shopNear({x:s.x+1.56,z:s.z}).id,s.id);
const {caption}=await import('./src/audio.js');
for(let i=0;i<6;i++)assert(caption(i).length>0);
for(const path of ['src/audio.js','src/main.js','src/streetlife.js','build.mjs']){
 assert.doesNotMatch(fs.readFileSync(path,'utf8'),/new Audio\(|speechSynthesis|data:audio\/mpeg|a\/voice/);
}
const mesh=depots[0].model.bodyModel.children.find(o=>o.isMesh),original=mesh.geometry;
const vertices=original.attributes.position.array.slice();
damage(depots[0],38);
assert.equal(depots[0].hp,62);
assert.notEqual(mesh.geometry,original);
assert.notDeepEqual(mesh.geometry.attributes.position.array,vertices);
assert.deepEqual(original.attributes.position.array,vertices);
repair(depots[0]);assert.equal(depots[0].hp,100);assert.equal(mesh.geometry,original);
let awards=0;
const callbacks={bonus(){awards++},slow(){},toast(){}};
life.time=779.95;
stepClock(1,.4,{x:0,z:0},()=>{},()=>{});
assert.equal(life.rush.z,0);
for(let dc of [true,false]){
 dismissal(1,dc);
 const seen=new Set();
 for(let t=1;t<=48;t+=.5){
   const rows=extras(t,.5,{x:-10,z:dc?421:0},null,callbacks);
   for(const e of rows)if(e.uniform)seen.add(e.w)
 }
 assert.equal(seen.size,224)
}
const science={x:0,z:100};
clash(50);
assert(!calm(54,{x:0,z:0}));
for(let t=50;t<67;t+=.1)extras(t,.1,science,null,callbacks);
assert(life.smoke);assert(calm(67,science));assert(!calm(67.1,science));
extras(69,.1,science,null,callbacks);extras(70,.1,science,null,callbacks);
assert.equal(awards,1);assert(!life.rally&&!life.smoke);
console.log('Street Life checks passed');
