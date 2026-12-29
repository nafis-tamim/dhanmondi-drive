import fs from 'node:fs';
import assert from 'node:assert/strict';
globalThis.window={ART:{}};
Object.assign(globalThis,{innerWidth:844,innerHeight:390,devicePixelRatio:1});
globalThis.document={querySelector:()=>({getContext:()=>null}),getElementById:()=>({getContext:()=>null}),createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>k==='createImageData'||k==='getImageData'?()=>({data:new Uint8Array(210*100*4)}):(k==='createRadialGradient'||k==='createLinearGradient')?()=>({addColorStop(){}}):()=>null})})};
const {scene,T,V,texLoad,loadArt}=await import('./src/render.js');
texLoad.loadAsync=async()=>new T.Texture({width:128,height:128});
await loadArt();
const {mapBuildings,initWorld,solid}=await import('./src/world.js');
const {fleet}=await import('./src/buses.js');
const {depots,addTraffic,animateTraffic,traffic,closest,take,gap}=await import('./src/vehicles.js');
const {route,dist}=await import('./src/gps.js');
const {cityX,ttcZ,dcZ,marketZ,places,edges,snap,geo,latlon,streets,gates,roadAt,inCampus,mapOrder}=await import('./src/streets.js');
const {initPeople,crowd,drawCrowd,startPunch,startKick,cancelPunch}=await import('./src/people.js');
initWorld();addTraffic();const student=initPeople();scene.updateMatrixWorld();
assert.equal(depots.length,7);
assert.equal(new Set(traffic.map(v=>v.model.group)).size,traffic.length);
assert.equal(closest({x:cityX-.36,z:-11.42}),depots[0]);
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
for(let z=-11.42;z> -69;z-=.25)assert(!solid(cityX-.36-(z+11.42)*.009,z,.31));
assert(inCampus(cityX,-35)&&roadAt(cityX,-58)==='Classroom 101');
assert(gates.city[1]<0&&gates.popular[1]>0);
assert.equal(snap(places[0]).e.way.name,'Road No. 2');
assert.equal(snap(places[6]).e.way.name,'Road No. 2');
assert.deepEqual([...mapOrder].sort((a,b)=>a-b),places.map((_,i)=>i));
const south=mapOrder.slice(0,9).map(i=>places[i]);
for(let i=1;i<south.length;i++)assert(south[i-1].z<south[i].z);
for(const z of [ttcZ,dcZ,marketZ])for(let x=-12;x> -41;x-=.25)assert(!solid(x,z,.32));
assert.equal(snap(places[14]).e.way.name,'Nilkhet Road');
assert.equal(snap(places[5]).e.way.name,'New Elephant Road');
assert(dist(geo(23.7383406,90.376367),places[15])<1);
assert.equal(snap(places[16]).e.way.name,'Shimanto Shambhar Access');
assert.equal(snap(places[17]).e.way.name,'Road No. 2');
assert(places[15].dx<places[17].dx&&places[16].dz>places[17].dz);
const campusRoute=route(places[0],places[2]).path;
assert(campusRoute.some(p=>dist(p,{x:0,z:0})<.1));
// The street-level reference is on Road No. 2 in front of Popular Medical.
const panorama=geo(23.739372,90.3823403);
assert.equal(snap(panorama).e.way.name,'Road No. 2');
assert(snap(panorama).d<4&&Math.abs(panorama.x-gates.popular[0])<7);
assert(dist(geo(23.73261952,90.3873802),{x:gates.du[0],z:gates.du[1]})<7);
for(const e of edges)for(let t=12;t<e.length-12;t++)for(const s of [-1,1]){
 const p=e.at(t,s*e.width*.42);
 assert(!solid(p.x,p.z,1.27),e.way.name+' lane blocked '+JSON.stringify(p));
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
const {cockpitOf,updateCab}=await import('./src/cockpits.js');
const {refreshCover,coverHeight,sheltered}=await import('./src/cover.js');
const {U,camera,modes,lighting}=await import('./src/render.js');
assert.equal(modes[4][0],'Winter fog');
lighting(4);assert.equal(U.winter.value,1);
lighting(0);assert.equal(U.winter.value,0);
const {bridges,bridgeStep,entrance,entry,stairX,deckHeight}=await import('./src/footbridge.js');
assert.equal(bridges.length,3);
for(const centre of bridges)for(const side of [-1,1]){
 const x=side*stairX,below=centre+side*(entry+1);
 assert.deepEqual(entrance({x,z:below,y:.121}),{side,z:centre});
 assert.equal(bridgeStep(null,0,centre),null);
 assert.equal(bridgeStep(null,x,centre+side*8),false);
 let support=null,level=.121;
 for(let i=0;i<=92;i++){
   support=bridgeStep(support,x,centre+side*(entry-.03-i*.1));
   assert(support&&support.h>=level&&support.h-level<.1);
   level=support.h
 }
 assert.equal(support.h,deckHeight);
 for(let i=0;i<=116;i++){
   support=bridgeStep(support,x-side*i*.2,centre);
   assert.equal(support.h,deckHeight)
 }
 assert.equal(bridgeStep(support,0,centre+1.5),false);
 assert.equal(bridgeStep(support,-side*12.7,centre),false);
 let edge=support;
 for(let i=1;i<=80;i++){
   const hit=bridgeStep(edge,-side*(stairX+i*.01),centre);
   if(!hit)break;
   edge=hit;
   assert(bridgeStep(edge,-side*(stairX+i*.01),centre-side*1.8).stairs);
 }
 for(let i=0;i<=92;i++){
   support=bridgeStep(support,-x,centre-side*i*.1);
   assert(support&&support.h<=level&&level-support.h<.1);
   level=support.h
 }
 assert.equal(bridgeStep(support,-x,centre-side*(entry+.1)),null);
}
const {monsoon}=await import('./src/monsoon.js');
for(const z of [-24,-44,-63,-10]){
 refreshCover(cityX,z);
 assert.equal(sheltered({x:cityX,z}),z===-24||z===-63);
}
refreshCover(0,115);assert(coverHeight(0,115)>4);
for(const v of [...depots,...[0,1,3,4].map(k=>traffic.find(a=>a.type===k))]){
 assert.equal(v.model.cab,undefined);
 const {cab,needles,steer,screen,plates}=cockpitOf(v);
 assert.equal(cab.parent,v.model.group);
 assert.equal(needles.length,[2,1,2,0,1][v.type]);
 assert.equal(screen?.arms.length||0,[2,1,2,0,0][v.type]);
 if(v.type===2)assert(plates[v.idx].visible&&plates.filter(o=>o.visible).length===1);
 const frame=(active,t,rain)=>updateCab(v,active,.5,12,{heave:.01,pitch:.01,roll:.03,rpm:2300,gear:2},t,.25,rain,true);
 frame(true,.5,true);
 assert(cab.visible&&Math.abs(steer.rotation.z+steer.rotation.y)>.05);
 if(screen){
  assert(screen.panel.visible);
  const z=screen.arms[0].rotation.z;
  frame(true,.75,true);
  assert.notEqual(screen.arms[0].rotation.z,z);
  for(let j=0;j<12;j++)frame(true,1+j*.25,false);
  assert(!screen.panel.visible);
  assert(screen.arms.every(o=>o.rotation.z===1.502))
 }
 frame(false,5,false);assert(!cab.visible)
}
// Dry start, continuous soaking, shelter, re-exposure and drying. The same
// student walks between a roof and open sky without changing material IDs.
const coach=depots[0],pose=student.group.position.clone(),eye=camera.position.clone();
camera.position.set(cityX,1.62,-10);camera.updateMatrixWorld();
student.group.position.set(cityX,0,-10);student.group.visible=true;
coach.model.group.visible=true;
U.rain.value=1;
const weatherStep=(t,step=.25)=>monsoon(scene,camera,U,t,step,false,student.group,false);
let shirt;
student.group.traverse(o=>{if(o.material?.name==='weave')shirt=o});
assert(shirt);
for(let i=1;i<=10;i++)weatherStep(i*.25);
assert.equal(shirt.material.uniforms.soak.value,1);
assert.equal(coach.finish.level,12);
const rainLines=scene.children.find(o=>o.isLineSegments&&o.geometry.attributes.color);
assert(rainLines.visible&&rainLines.geometry.drawRange.count>200);
student.group.position.z=-24;camera.position.z=-24;
for(let i=1;i<=13;i++)weatherStep(2.5+i*.25);
assert(shirt.material.uniforms.soak.value<1&&shirt.material.uniforms.soak.value>.5);
const linePoints=rainLines.geometry.attributes.position;
for(let i=0;i<rainLines.geometry.drawRange.count;i+=2){
 const x=linePoints.getX(i),z=linePoints.getZ(i);
 // Neither the falling rain nor ground spray can originate under this roof.
 if(Math.abs(x-cityX)<2&&Math.abs(z+24)<2)assert(linePoints.getY(i)>3)
}
student.group.position.z=-10;weatherStep(6,.8);
assert.equal(shirt.material.uniforms.soak.value,1);
U.rain.value=0;
for(let i=1;i<=72;i++)weatherStep(6+i*.25);
assert(!rainLines.visible);
assert.equal(shirt.material.uniforms.soak.value,0);
assert.equal(coach.finish.level,0);
student.group.position.copy(pose);camera.position.copy(eye);coach.model.group.visible=false;
console.log('Monsoon, roof cover, wet surfaces, wipers and five driver views passed');
{
 // Activity rules, draw batching and interactions at the three starting points.
 const {roundFor,tickRound,swing,stops,lanes,finish}=await import('./src/challenges.js');
 const {offer,residents,sportPose}=await import('./src/activities.js');
 const gateView={x:cityX-.36,z:-11.42};
 assert.equal(offer(gateView,0).id,'sprint');
 assert.equal(offer({x:cityX,z:-19},0).id,'courier');
 assert.equal(offer({x:cityX,z:-34},0).id,'cricket');
 assert(!offer({x:cityX,z:-52},0));
 const locals=[],chats=[];
 residents(locals,chats,.1,gateView,null,false);
 assert(locals.length>=14&&chats.length===1);
 for(const v of locals.filter(v=>v.game))assert(!solid(v.x,v.z,.24),v.game);
 camera.position.set(cityX,1.8,-9);camera.lookAt(cityX,1,-25);camera.updateMatrixWorld();
 for(const fast of [true,false]){
  crowd(.016,gateView,false,.1,fast,locals);
  drawCrowd(camera,.1,.016,fast,false,false);
  const mesh=scene.getObjectByName('Street crowd');
  assert(mesh.visible&&mesh.material.defines.CROWD);
  assert(mesh.geometry.drawRange.count>2000&&mesh.geometry.drawRange.count<=mesh.geometry.index.count);
  assert.equal(mesh.geometry.drawRange.count%6,0);
  assert.equal(scene.getObjectsByProperty('name','Street crowd').length,1)
 }
 for(const jumped of [true,false]){
  const a=roundFor('sprint',0),p={x:cityX-.81,z:-13};
  sportPose(a,0,student);
  for(let i=0;i<=550&&!a.complete;i++){
    const t=i/40;
    p.z=Math.max(finish,-13-Math.max(t-3,0)*5.79);
    const high=jumped&&lanes.some(z=>Math.abs(p.z-z)<.25);
    tickRound(a,t,.025,p,0,high?.8:0,false)
  }
  assert.equal(a.won,jumped);assert.equal(a.points,jumped?3:0)
 }
 for(const correct of [false,true]){
  const a=roundFor('cricket',0);
  assert.equal(swing(a,0),null);
  for(let i=0;i<6;i++){
    const t=a.target;
    sportPose(a,t,student);
    tickRound(a,t-.15,.02);
    if(correct){
      assert.equal(swing(a,t),6);assert.equal(swing(a,t+.01),null);
      sportPose(a,t+.1,student)
    }
    tickRound(a,t+.48,.05);tickRound(a,t+1.07,.02)
  }
  assert(a.complete&&a.won===correct);
  assert.deepEqual(a.history,Array(6).fill(correct?6:0));
  assert.equal(a.points,correct?36:0)
 }
 sportPose(null,0,student);
 const run=roundFor('courier',0,75);
 tickRound(run,3,.05,stops[2],0);
 assert.equal(run.stage,0);
 for(const [i,target] of stops.entries()){
  tickRound(run,i*20+5,.05,target,5);
  assert.equal(run.stage,i);
  tickRound(run,i*20+8,.05,target,0);
  assert.equal(run.stage,i+1)
 }
 assert(run.won&&run.record&&run.best===48);
 const late=roundFor('courier',0);
 tickRound(late,85,.05,stops[0],0);assert(late.complete&&!late.won);
 console.log('Street crowd, race, batting timing, deliveries and rewards passed');
}
{
 const {residents}=await import('./src/activities.js');
 const {lookCount}=await import('./src/citizens.js');
 const {optionsFor}=await import('./src/choice.js');
 const {berth,level,isPier,afloat,wakeState,paddle,banks,benches,sampleWater}=await import('./src/water.js');
 const {roofOf,topAt,carry}=await import('./src/footing.js');
 const {terrain,motion}=await import('./src/dynamics.js');
 const {microtexture}=await import('./src/materials.js');
 const {motionReading,leanDegrees,center,controls,steerAxis}=await import('./src/steering.js');
 const images=microtexture();
 assert(images.generateMipmaps&&images.minFilter===T.LinearMipmapLinearFilter);
 assert.equal(images.image.data.length,128*128*4);
 assert(lookCount>=24);
 const couples=[],messages=[];
 residents(couples,messages,.45,{x:benches[0][0],z:benches[0][1]+1.2},null,false);
 assert.equal(couples.filter(n=>n.bench).length,6);
 assert.equal(messages.length,1);assert(couples.some(n=>n.pair&&!n.bench));
 assert(topAt(-615.4,-22.24,1.2)>.94);
 assert(topAt(-615.4,-22.24,.5)===0);
 assert(roofOf(depots[0],depots[0].x,depots[0].z)>3.1);
 let person={x:2,z:0};carry(person,{x:9,z:2,yaw:Math.PI/2},{x:0,z:0,yaw:0});
 assert(Math.abs(person.x-9)<.001&&Math.abs(person.z)<.001);
 const wheels=depots[0].model.tires,d=motion();
 terrain(d,wheels,x=>x<0?.113:0);
 assert(d.bank<0&&d.ground>.056&&d.ground<.057&&d.grade===0);
 terrain(d,wheels,(x,z)=>z<0?.113:0);
 assert(d.grade>0&&Math.abs(d.bank)<1e-6);
 terrain(d,wheels,()=>0);
 const start={x:-607.78,z:-30.84};
 assert(isPier(start.x,start.z));assert(!afloat(start.x,start.z,0));
 assert(afloat(berth.x,berth.z,0));
 const offers=optionsFor(start);assert.equal(offers.choices[0].v.type,5);
 const rides=optionsFor({x:cityX-.36,z:-11.42});
 assert.equal(rides.choices[0].v,depots[0]);
 assert.equal(new Set([...rides.choices,...rides.more].map(n=>n.v.type)).size,6);
 assert(optionsFor(traffic.find(v=>v.type===3)).choices.some(n=>n.mode==='Passenger'));
 const water=wakeState(),p={...berth,y:level};
 let yaw=0;
 for(let n=0;n<6800;n++){
  const t=n*.01;
  yaw=paddle(water,p,yaw,t,.01,n<510||n>830?0:.69,n<6600?1:0,n>=6600);
  assert(afloat(p.x,p.z,yaw));
  assert(Math.abs(p.y-level)<.079&&Math.abs(water.roll)<.15&&Number.isFinite(water.pitch));
  if(n===501)assert(p.z<berth.z-6&&water.phase>12);
  if(n===800)assert(yaw>.5)
 }
 assert(Math.abs(water.surge)<.06);
 assert(Math.abs(sampleWater(berth.x,berth.z,1)-sampleWater(berth.x,berth.z,2))>.001);
 assert(banks(-40)[0]<berth.x);
 assert(Math.abs(leanDegrees(20,0,270)+20)<.001);
 window.screen={orientation:{angle:90}};
 controls.mode='tilt';motionReading({beta:5,gamma:-60});assert.equal(controls.target,0);
 motionReading({beta:6,gamma:-60});assert.equal(controls.target,0);
 motionReading({beta:29,gamma:-60});assert(steerAxis(.2,0,false,false)<-.72);
 assert(steerAxis(.32,0,true,false)>.83);center();assert.equal(controls.roll,0);
 window.screen.orientation.angle=270;motionReading({beta:31,gamma:30});assert.equal(controls.target,0);
 controls.mode='wheel';delete window.screen;
 console.log('Swan boat, lake boundaries, couples, ride choices, platforms, suspension and tilt passed');
}
const programs={},checked=new Set();
let triangles=0;
scene.traverse(o=>{
 if(!o.isMesh||checked.has(o.geometry))return;
 checked.add(o.geometry);
 assert(o.geometry.attributes.position.array.every(Number.isFinite));
 const m=o.material;
 if(m.fragmentShader)programs[m.name||'sky']=[m.fragmentShader,m.vertexShader,m.defines];
 triangles+=Math.min(o.geometry.drawRange.count,o.geometry.index.count)/3;
});
const {finishMaterial,airMaterial}=await import('./src/finish.js');
programs.air=[airMaterial.fragmentShader,airMaterial.vertexShader,{}];
programs.finish=[finishMaterial.fragmentShader,finishMaterial.vertexShader,{}];
programs.instanced=[programs.base[0],'attribute mat4 instanceMatrix;\n'+programs.base[1],{...programs.base[2],USE_INSTANCING:1}];
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(programs));
const focus={x:cityX-.36,z:-11.42};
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
for(const s of stalls)assert.equal(shopNear({x:s.x+1.56*Math.sin(s.a),z:s.z+1.56*Math.cos(s.a)}).id,s.id);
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
   const rows=extras(t,.5,{x:dc?-10:cityX,z:dc?dcZ:-10},null,callbacks);
   for(const e of rows)if(e.uniform)seen.add(e.w)
 }
 assert.equal(seen.size,224)
}
const science={x:0,z:100};
clash(50);
assert(!calm(54,{x:0,z:0}));
for(let t=50;t<67;t+=.1)extras(t,.1,science,null,callbacks);
assert(!life.smoke);
const fight=extras(66.98,.08,science,null,callbacks);
assert.equal(fight.filter(e=>e.police).length,2);
assert.equal(fight.filter(e=>e.fighter&&e.uniform).length,18);
assert(life.bubbles.some(b=>b.police&&b.team==='বাংলাদেশ পুলিশ'&&b.line==='এদের মারামারি যে কেন লাগে, তা কেউ জানে না।'));
assert(life.bubbles.some(b=>b.team==='City College'&&b.line.includes('টাকলা')));
assert(life.bubbles.some(b=>b.team==='Dhaka College'&&b.line.includes('মুরগি')));
assert(calm(67,science));assert(!calm(67.1,science));
extras(69,.1,science,null,callbacks);extras(70,.1,science,null,callbacks);
assert.equal(awards,1);assert(!life.rally&&!life.smoke);
console.log('Street Life checks passed');

// Vehicle tests run independently of rendering speed and the traffic clock.
const {motion,integrate,contact,impulse,massOf}=await import('./src/dynamics.js');
const bus=depots[0],sedan=traffic.find(v=>v.type===0);
function stop(v,wet=false,flood=false,load=0,dt=.01){
 const state=motion();
 state.speed=10;
 for(let j=0;j<650&&state.speed>0;j++)integrate(state,v,dt,0,-1,false,wet,flood,load);
 assert.equal(state.speed,0);
 return state.travel
}
const dry=stop(bus),rain=stop(bus,true),car=stop(sedan);
assert(car<dry&&dry<rain&&rain<stop(bus,true,true));
assert(stop(bus,false,false,32)>dry);
assert(Math.abs(stop(bus,false,false,0,1/120)-dry)<.04);
for(let i=0;i<5;i++){
 const v=traffic.find(v=>v.type===i);
 const d=motion();
 for(let j=0;j<440;j++)integrate(d,v,.01,j<335?0:.4,1,false,false,false);
 assert(d.rate>0&&d.speed>0&&d.speed<=v.speed);
 assert(i===4?d.roll>0:d.roll<0);
 for(let j=0;j<630;j++)integrate(d,v,.01,0,0,true,true,false);
 assert.equal(d.speed,0);
 for(let j=0;j<100;j++)integrate(d,v,.01,0,-1,false,false,false);
 assert(d.speed<0&&d.speed>=-5.2);
 assert(Object.values(d).every(x=>typeof x==='boolean'||Number.isFinite(x)));
}
assert(massOf(bus)>massOf(sedan));
const barrier={x:0,z:-4.7,w:2,d:.5,c:1,s:0};
assert(!contact(bus,0,0,Math.PI/2,barrier));
const wall=contact(bus,0,0,0,barrier);
assert(wall&&wall.nz>.999);
const state=motion();state.speed=10;
assert(impulse(state,bus,0,wall)>=10&&state.speed<0);
assert.equal(impulse(state,bus,0,wall),0);
function rearEnd(v,other){
 const d=motion();d.speed=10;
 const hit=contact(v,0,0,0,{...other,x:.34,z:-(v.len+other.len)*.47,yaw:0,vel:0});
 assert(hit&&hit.depth>0);
 let change=impulse(d,v,0,hit);
 assert(Math.abs(change*massOf(v)-hit.push*massOf(other))<.0001);
 assert(Math.abs(d.rate)>0);
 return change
}
assert(rearEnd(bus,sedan)<rearEnd(sedan,bus));
console.log('36 km/h stopping distance in metres',{bus:dry,busWet:rain,sedan:car,sedanWet:stop(sedan,true)});
console.log('Vehicle handling, braking and impact checks passed');

// Check range, cooldown, direction and the separate pool for seated police.
const walker={x:0,z:100},victim={},behind={},far={},cop={};
const sample=[{w:victim,x:.18,z:98.75,yaw:0},{w:behind,x:0,z:100.8,yaw:0},
 {w:far,x:0,z:96,yaw:0},{w:cop,x:0,z:99.21,yaw:0,police:true,seat:0}];
assert(startPunch(80));assert(!startPunch(80.07));
crowd(.01,walker,false,80.04,true,sample);
assert(!victim.hit);
crowd(.01,walker,false,80.13,true,sample);
assert(victim.hit===80.13&&victim.dz<0);
assert(!cop.hit&&!behind.hit&&!far.hit);
assert(startPunch(80.5));cancelPunch();
const kickTest={},kickSample=[...sample.slice(1),{w:kickTest,x:.17,z:97.96,yaw:0}];
assert(startKick(82));assert(!startPunch(82.51));
crowd(.01,walker,false,82.19,true,kickSample);assert(!kickTest.hit);
crowd(.01,walker,false,82.26,true,kickSample);assert(kickTest.hit&&kickTest.dz<victim.dz);
assert(!cop.hit&&!behind.hit&&!far.hit);cancelPunch();
console.log('Kick timing, range and impact passed');

const {pad,drivingInput}=await import('./src/controls.js');
pad.wheel=-.4;pad.gear='R';
assert.deepEqual(drivingInput(0,0,false,false,true),[-.4,-1,false]);
assert.deepEqual(drivingInput(0,0,false,true,true),[-.4,0,true]);
pad.gear='N';assert.deepEqual(drivingInput(0,0,false,false,true),[-.4,0,false]);
pad.gear='P';assert.deepEqual(drivingInput(0,0,false,false,true),[-.4,0,true]);
pad.gear='D';assert.deepEqual(drivingInput(0,0,false,false,true),[-.4,1,false]);
pad.wheel=0;assert.deepEqual(drivingInput(1,-1,false,false,false),[1,-1,false]);
console.log('Punch, officer and touch transmission checks passed');
