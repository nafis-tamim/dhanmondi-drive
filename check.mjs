import fs from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={ART:{}};
globalThis.document={querySelector:()=>({getContext:()=>null}),getElementById:()=>({getContext:()=>null}),createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>k==='createImageData'?()=>({data:new Uint8Array(8)}):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>null})})};
const {scene,T,V,texLoad,loadArt}=await import('./src/render.js');
texLoad.loadAsync=async()=>new T.Texture();
await loadArt();
const {mapBuildings,initWorld,seeBlocks,bounds,chunks,places,X,Z}=await import('./src/world.js');
const {fleet,coach}=await import('./src/buses.js');
const {stand,addTraffic,animateTraffic,traffic}=await import('./src/vehicles.js');
const {route}=await import('./src/nav.js');
const {initPeople}=await import('./src/people.js');
initWorld();stand();initPeople();
for(let i=0;i<3;i++){
 const v=coach(i);assert(v.tires.length===4&&v.doors.length===2);
 assert(fleet[i].stops.every(k=>places[k]));scene.add(v.group)
}
addTraffic();scene.updateMatrixWorld();
let programs={},draws=0,triangles=0;
scene.traverse(o=>{
 if(!o.isMesh)return;
 assert(o.geometry.attributes.position.array.every(Number.isFinite));
 const m=o.material;
 if(m.fragmentShader)programs[m.name||'sky']=[m.fragmentShader,m.vertexShader,m.defines];
 triangles+=o.geometry.index.count/3;draws++;
});
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(programs));
for(const a of places)for(const b of places){
 const {path,length}=route(a,b);
 assert(length<1400);assert(path.length>0);
 for(const p of path)assert(X.includes(p.x)||Z.includes(p.z));
 for(let j=1;j<path.length;j++)assert(path[j].x===path[j-1].x||path[j].z===path[j-1].z);
}
for(let f of bounds){
 if(f.prop)continue;
 for(let x of X)assert(Math.abs(f.x-x)>f.w+5.9);
 for(let z of Z)assert(Math.abs(f.z-z)>f.d+5.9);
}
for(let frame=0;frame<1200;frame++)animateTraffic(.05,frame*.05,{x:0,z:0},{x:-5.75,z:37},null);
for(let v of traffic)assert(Number.isFinite(v.x+v.z)&&Math.abs(v.x)<331&&Math.abs(v.z)<331);
console.log({vehicles:traffic.length,draws,triangles,buildings:mapBuildings.length,routeChecks:places.length**2})
