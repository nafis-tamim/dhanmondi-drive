import {T,scene,camera,canvas,software,renderer,loadArt,resize,render,U,lighting,modes,captureEnv,setShadows,V,min,max,pi,tau,round,cos,sin,floor,clamp,mix,damp,angle,abs,hypot} from './render.js';
import {initWorld,places,solid,seeBlocks} from './world.js';
import {inCampus,inLake,districtName,roadAt} from './streets.js';
import {fleet} from './buses.js';
import {addTraffic,animateTraffic,traffic,depots,closest,gap,take} from './vehicles.js';
import {initPeople,crowd,platform} from './people.js';
import {fmt,dist,route,snap,mapTap,toggleZoom,zoomed,mapUI,miniUI,buildMap,hint,getMark,gauge} from './nav.js';
import * as audio from './audio.js';
const $=id=>document.getElementById(id),all=s=>document.querySelectorAll(s),key={},pressed={};
const touch=matchMedia('(pointer:coarse)').matches;
let vehicle=0,car,hero,marker,clock=0,dt=0,walkTime=0,speed=0,steer=0,vz=0,jump=0,drive=false,brake=false,gas=false;
let yaw=0,camYaw=.458,camTilt=.178,camMode=0,mouse=false,dragUntil=0,stationary=true,walk=0,run=false;
let mapVisit=false,menu='',last=0,weather=0,color=0,quality=0,scale=1,frame=0,toastID,lookBack=false,tipsAt=0,damageAt=-10,prevPace=0;
let waypoint=null,stage=-1,timer=0,started=false,record=0,lastNavigation=-1;
let sequence=fleet[0].stops,door=0,doorTarget=0,boarding=0,passengers=0;
const recordKey=()=>'cityTrip2'+vehicle;
const introYaw=.458;
let ride,heroYaw=pi/2,autoRoute=true;
const bus=()=>ride?.type===2;
function doors(openDoor){
 openDoor=!!openDoor&&bus();
 if(doorTarget!==+openDoor)audio.air();
 doorTarget=+openDoor;
 $('doorBtn').classList.toggle('on',openDoor);
 $('doorBtn').setAttribute('aria-pressed',String(openDoor))
}
const playerPos=V(),walker=V(),point=()=>drive?playerPos:walker;
const get=(k)=>{try{return localStorage.getItem('dd1'+k)}catch{}},save=(k,v)=>{try{localStorage.setItem('dd1'+k,v)}catch{}};
const act=k=>key[k]||pressed[k]||false;
const aliases={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',KeyE:'KeyF'};
function text(id,v){const el=$(id);if(el.textContent!==String(v))el.textContent=v}
function icon(el,id){el.querySelector('use').setAttribute('href','#i-'+id)}
function toast(v,time=2350){
 let el=$('toast');el.textContent=v;el.classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>el.classList.remove('show'),time)
}
function updateTabs(){
 for(let k of ['garage','busBar'])[...$(k).children].forEach((el,j)=>{
   const yes=drive&&bus()&&vehicle===j;
   el.classList.toggle('selected',yes);el.setAttribute('aria-pressed',String(yes));
 })
}
function clearRoute(){
 stage=-1;waypoint=null;timer=0;started=false;boarding=0;passengers=0;lastNavigation=-1
}
function resetTrip(){
 stage=0;timer=0;started=false;boarding=0;passengers=0;waypoint=places[sequence[0]];lastNavigation=-1
}
function syncRide(){
 if(!ride)return;
 ride.x=playerPos.x;ride.z=playerPos.z;ride.yaw=yaw;
 ride.model.group.position.copy(playerPos);ride.model.group.rotation.y=yaw
}
function leave(){
 if(!drive)return;
 syncRide();take(ride,false);drive=false;
 speed=steer=walk=jump=vz=0;gas=brake=false;
 doors(false);door=0;
 for(let d of car.doors)d.o.position.z=car.doorZ+d.s*.259;
 camMode=0;dragUntil=0;boarding=0
}
function board(v,quick=false){
 if(!v)return;
 const resume=v===ride&&stage>=0;
 const savedPin=stage===-1?waypoint:null;
 if(drive&&ride!==v)leave();
 ride=v;take(v);drive=true;
 yaw=v.yaw;playerPos.set(v.x,v.model.group.position.y,v.z);
 car=v.model;car.group.visible=true;syncRide();
 if(bus()){
  vehicle=v.idx;sequence=fleet[vehicle].stops;record=Number(get(recordKey()))||0;
  if(quick||(!resume&&autoRoute))resetTrip();
 }else {clearRoute();waypoint=savedPin}
 speed=steer=walk=jump=vz=0;camMode=0;gas=brake=false;
 doors(false);door=0;stationary=true;
 hero.group.visible=false;camYaw=yaw;camTilt=.18;dragUntil=0;
 updateControls();tipsAt=clock;updateTabs();clearKeys();
 toast(bus()?fleet[vehicle].bn+'   ·   '+fleet[vehicle].long:v.name+'   ·   Free roam',1600)
}
function selectBus(i){
 if(drive&&bus()&&vehicle===i)return;
 autoRoute=true;board(depots[i],true)
}
function safeFoot(x,z){
 if(!blocked(x,z,.307))return {x,z};
 for(let k=1;k<42;k++)for(let a=0;a<12;a++){
  let px=x+cos(a*tau/12)*k*.52,pz=z+sin(a*tau/12)*k*.52;
  if(!blocked(px,pz,.307))return {x:px,z:pz}
 }
 return {x:-12.21,z:0}
}
function walkTo(x,z,a,quiet=false){
 leave();clearRoute();autoRoute=true;
 const q=safeFoot(x,z);
 walker.set(q.x,0,q.z);walker.y=onSidewalk(walker)?.12:0;
 walk=jump=vz=speed=steer=0;camYaw=heroYaw=a;camTilt=quiet?-.137:.066;camMode=0;
 stationary=quiet;dragUntil=0;hero.group.visible=true;hero.group.position.copy(walker);
 hero.group.rotation.y=heroYaw;hero.step(0,0);updateControls();updateTabs();clearKeys();tipsAt=clock
}
function home(){
 if(!ride){
  ride=depots[0];car=ride.model;playerPos.set(ride.x,0,ride.z);yaw=ride.yaw
 }
 walkTo(-11.42,.36,pi/2-.009,true);
}
function visit(pin){
 const a=snap(pin),e=a.e,side=a.lane>0?1:-1;
 const q=e.at(a.t,side*(e.width+1.16));
 if(pin===places[0])home();
 else if(pin===places[4]){walkTo(-11.52,-55.6,.536);camTilt=-.342}
 else if(pin===places[6]){walkTo(-11.57,.42,-pi/2+.17);camTilt=-.125}
 else if(pin===places[3]||pin===places[2]){walkTo(-11.48,pin.z,pi/2);camTilt=-.257}
 else walkTo(q.x,q.z,e.angle+side*pi/2);
 open('');toast(pin.name);
}
function recover(){
 if(!drive){home();return}
 const q=snap(playerPos),e=q.e;
 const dir=cos(yaw-e.angle)>0?1:-1;
 const desired=e.angle+(dir===1?0:pi);
 for(let i=0;i<70;i++){
  const offset=Math.ceil(i/2)*3*(i%2===0?1:-1);
  let p=e.at(clamp(q.t+offset,8,e.length-8),-dir*e.width*.407);
  if(!collision(p.x,p.z,desired)){
    playerPos.set(p.x,0,p.z);camYaw=yaw=desired;camMode=0;camTilt=.178;
    speed=steer=0;doors(false);door=boarding=0;dragUntil=0;stationary=false;
    syncRide();clearKeys();return
  }
 }
 toast('Choose a street on the map')
}
function beginTour(){
 autoRoute=true;
 if(!drive||!bus())board(depots[vehicle],true);
 resetTrip();open('');toast('Stop at each yellow marker')
}
function setPin(pin){
 autoRoute=false;clearRoute();waypoint=pin;doors(false);open('');
 toast(pin?'Route set  ·  '+pin.name:'Free roam')
}
function mission(){
 const p=point();
 if(stage>=0&&started&&drive)timer+=dt;
 if(stage<0){
   if(waypoint&&dist(p,waypoint)<8.95){audio.bell();toast('Arrived at '+waypoint.name);waypoint=null;lastNavigation=-1}
   if(drive){$('context').hidden=!doorTarget;if(doorTarget)text('context','Passenger door open')}
   return
 }
 if(!drive||!waypoint)return;
 const d=dist(p,waypoint),here=d<11.8;
 $('context').hidden=d>37&&!doorTarget;
 if(doorTarget&&d>37){text('context','Passenger door open');return}
 if(!here)text('context','Next stop  ·  '+waypoint.name+'  ·  '+round(d)+' m');
 else if(abs(speed)>.67)text('context',touch?'Hold P to stop':'Hold Space to stop for passengers');
 else if(!boarding&&started){
    speed=0;doors(true);boarding=1.95;audio.bell()
 }
 if(boarding>0){
   boarding=max(0,boarding-dt);
   text('context',stage===2?'Passengers getting off…':'Boarding at '+waypoint.name+'…');
   if(boarding===0){
    doors(false);audio.bell();$('context').hidden=true;
    if(stage===2){
     let best=record===0||timer<record;
     if(best){record=timer;save(recordKey(),timer)}
     toast('Route complete  ·  '+fmt(timer)+(best?'  ·  New best!':''),4700);
     stage=-1;waypoint=null;started=false;passengers=0
    }else{
     let n=3;passengers+=n;
     toast('+'+n+' passengers  ·  '+passengers+' on board');
     waypoint=places[sequence[++stage]]
    }
    lastNavigation=-1
   }
 }
}
function navView(){
 let p=point(),a=route(p,waypoint),heading=drive?yaw:camYaw;
 miniUI(p,heading,a,waypoint,drive?null:playerPos);
 hint(a,heading);
 $('turn').hidden=$('turn').hidden||stationary;
 text('taskName',stage<0?(waypoint?'GPS route':'Free roam'):'Bus route');
 text('stage',stage<0?'':(stage+1)+' / 3');
 text('place',waypoint?.name||'Explore Dhaka');
 let d=waypoint?max(a.length,dist(p,waypoint)):0;
 text('distance',waypoint?round(d)+' m'+(stage>=0&&started?'   ·   '+fmt(timer):''):'Open city map');
 icon($('objective'),stage<0?(waypoint?'pin':'map'):'flag');
 if(!drive){
   let nearby=closest(walker),inside=inCampus(walker.x,walker.z),msg='';
   let label=nearby?.name;
   if(nearby?.type===2)label=nearby.name+' bus';
   if(nearby)msg=touch?'Tap to ride  ·  '+label:'F   ·   Enter '+label;
   else if(inside)msg=walker.x< -56?'Room 101   ·   Physics':walker.x< -31?'DCC   ·   Courtyard':'Dhaka City College   ·   Main hall';
   else if(walker.x< -9&&walker.x> -18&&abs(walker.z)<5)msg='Walk through the college gate';
   $('context').hidden=!msg;
   text('context',msg);
   if(!waypoint){
    text('taskName',inside?'On campus':'On foot');text('stage','');
    text('place',inside?roadAt(walker.x,walker.z):nearby?nearby.name:districtName(walker.x,walker.z));
    text('distance',inside?'Open city map':nearby?'Enter vehicle  ·  '+(touch?'Tap':'F'):'Explore the city');
   }
   if(!waypoint&&walker.x< -9&&walker.x>= -16&&abs(walker.z)<5&&sin(camYaw)>.35){
     text('place','Dhaka City College');
     text('distance',touch?'Walk through the gate':'W  ·  Walk into campus')
   }
   if(!waypoint&&abs(walker.z)<5&&walker.x< -9&&sin(camYaw)<-.63)text('place','Popular Medical');
   if(!waypoint&&roadAt(walker.x,walker.z)==='Happy Arcade')text('place','Happy Arcade • Udvash');
   text('action',nearby?'Enter':'Find vehicle')
 }else if(!bus()){
   $('context').hidden=true;if(!waypoint){text('place',ride.name);text('taskName','Free roam')}
 }
}
function updateControls(){
 $('dash').hidden=!drive;$('context').hidden=true;
 text('movement',drive?'Drive':'Walk');text('action',drive?'Get out':'Enter');$('doorBtn').hidden=!(drive&&bus());
 icon(document.querySelector('[data-act="KeyF"]'),drive?'step':'bus');
 document.querySelector('[data-key="Space"]').textContent=drive?'P':'Jump';
 text('recover',drive?'Recover vehicle':'Return to gate');lastNavigation=-1;
}
function swap(){
 if(boarding>0)return;
 if(drive){
   if(abs(speed)>1.52){toast('Stop before getting out');return}
   let found=null,w=ride.width/2+.793;
   for(let sx of [-w,w])for(let sz of [car.doorZ??0,0,ride.len*.36,-ride.len*.37]){
    let x=playerPos.x+sx*cos(yaw)+sz*sin(yaw),z=playerPos.z-sx*sin(yaw)+sz*cos(yaw);
    if(!blocked(x,z,.32)&&!found)found={x,z};
   }
   if(!found){toast('Move away from the wall to get out');return}
   leave();stationary=false;
   walker.set(found.x,0,found.z);walker.y=onSidewalk(walker)?.114:0;
   hero.group.visible=true;hero.group.rotation.y=yaw;hero.group.position.copy(walker);hero.step(0,0);
   camYaw=heroYaw=yaw;camTilt=.144;updateTabs();updateControls();tipsAt=clock
 }else{
   let target=closest(walker);
   if(!target){toast('Stand beside a vehicle and try again');return}
   board(target)
 }
}
function blocked(x,z,r,moving=true){
 if(solid(x,z,r,moving))return true;
 if(!moving)return false;
 const courtyard=inCampus(x,z)||x<0&&x> -182&&abs(z-421)<84||x<0&&x> -105&&abs(z-730)<88;
 const q=snap({x,z});
 if(inLake(x,z)||!courtyard&&q.d>q.e.width+19)return true;
 for(let a of traffic){
   if(a.controlled||abs(a.x-x)>8||abs(a.z-z)>8)continue;
   if(gap(a,{x,z})<r)return true
 }
 return false;
}
function clearKeys(){for(let k in key)key[k]=false;for(let k in pressed)pressed[k]=false;mouse=false;lookBack=false;all('#pads button').forEach(b=>b.classList.remove('active'))}
function open(panel){
 menu=panel;clearKeys();audio.quiet(!!menu);
 $('overlay').hidden=!menu;$('hud').hidden=!!menu;
 $('menu').hidden=menu!=='pause';$('mapView').hidden=menu!=='map';
 if(menu==='map'){
  text('zoom',zoomed?'Full map':'Zoom in');
  text('visit',mapVisit?'✓ Visit now':'Visit now');
  $('visit').classList.toggle('selected',mapVisit);
  $('gps').classList.toggle('selected',!mapVisit);
  text('prompt',mapVisit?'Pick a location to arrive on foot.':'Choose a place or tap a street to set GPS.');
  mapUI(point(),drive?yaw:camYaw,route(point(),waypoint),waypoint,drive?null:playerPos);
  text('best',record?'Best '+fmt(record):'');
  text('start',stage>=0?'Restart route':'Start route');
  text('routeInfo',fleet[vehicle].name+'  ·  '+sequence.map(n=>places[n].name).join(' / ')+'. Stop inside each marker to board passengers.');
  all('#places button').forEach((b,i)=>b.classList.toggle('active',waypoint===places[i]));
 }
 if(menu){$(menu==='pause'?'menu':'mapView').scrollTop=0}
 else{canvas.focus({preventScroll:true});last=performance.now();lastNavigation=-1}
}
function setScale(v){
 scale=v;resize(v);
 $('rain').width=innerWidth;$('rain').height=innerHeight;
}
const fastMode=()=>quality===1||scale<.76;
function setQuality(v){
 quality=v;
 setScale([1,software?.57:.68,1][v]);save('quality',v);
}
function sky(i){
 weather=i;lighting(weather);captureEnv(point());
 $('rain').hidden=weather!==2;
 icon($('clock'),['sun','sun','fog','moon'][i]);
 text('time',['17:24','12:16','15:42','18:34'][i]);
}
function options(id,labels,cb,idx,swatch=false){
 const wrap=$(id);
 labels.forEach((label,i)=>{
   let b=document.createElement('button');if(swatch)b.style.backgroundColor='#'+label.toString(16).padStart(6,'0');
   else b.textContent=label;
   b.setAttribute('aria-label',swatch?['Saffron','Crimson','Blue','Pearl','Racing green','Graphite'][i]:label);
   b.className=i===idx?'selected':'';
   b.onclick=()=>{cb(i);for(let el of wrap.children)el.classList.toggle('selected',el===b)};
   wrap.appendChild(b)
 })
}
function pulse(k){
 if(k==='Escape'||k==='KeyP'){open(menu?'':'pause');return}
 if(k==='KeyM'){open(menu==='map'?'':'map');return}
 if(menu)return;
 if(k==='KeyB'){audio.toggle();icon($('audio'),audio.sound?'audio':'muted');return}
 if(k==='KeyF'){swap();return}
 if(/^(Digit|Numpad)[123]$/.test(k)){selectBus(Number(k.at(-1))-1);return}
 if(k==='KeyO'&&drive&&bus()&&!boarding){
  if(abs(speed)>.67){toast('Stop the bus to use the door');return}
  speed=0;doors(!doorTarget);return
 }
 if(k==='KeyH'){if(!audio.sound){audio.toggle();icon($('audio'),'audio')}audio.horn()}
 if(k==='KeyC'){
   camMode=(camMode+1)%(drive?3:2);stationary=false;
   camTilt=camMode===1&&drive?.332:camMode===0?(drive?.178:.138):drive?.111:.03;
   if(drive)camYaw=yaw;
   toast((drive?['Chase camera','High camera','Driver view']:['Third person','First person'])[camMode],1100)
 }
 if(k==='KeyR'){
   recover();toast(drive?'Back on the road':'Dhaka City College');
   if(stage>=0&&started){timer+=5;toast("Recovered  ·  +5 seconds")}
 }
 if(k==='Space'&&!drive&&jump===0)vz=5.18;
}
function setup(){
 $('map').onclick=e=>{
   const r=$('map').getBoundingClientRect(),p=mapTap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
   if(mapVisit)visit(p);else setPin(p)
 };
 $('visit').onclick=()=>{mapVisit=true;open('map')};
 $('gps').onclick=()=>{mapVisit=false;open('map')};
 $('zoom').onclick=()=>{toggleZoom();open('map')};
 $('context').onclick=()=>{if(!drive&&closest(walker))swap()};
 $('engine').textContent=software?'Compatibility graphics':'WebGL 2 graphics';
 if(location.protocol==='file:')$('download').hidden=true;
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen unavailable')}};
 $('audio').onclick=()=>pulse('KeyB');$('pause').onclick=()=>open('pause');
 $('menuMap').onclick=$('radar').onclick=$('objective').onclick=()=>open('map');
 $('start').onclick=beginTour;$('free').onclick=()=>setPin(null);
 $('recover').onclick=()=>{open('');pulse('KeyR')};
 $('home').onclick=()=>{home();open('');toast('Dhaka City College')};
 all('.close').forEach(b=>b.onclick=()=>open(''));
 $('overlay').onclick=e=>{if(e.target===$('overlay'))open('')};
 options('garage',fleet.map(l=>l.name),selectBus,vehicle);
 $('doorBtn').onclick=()=>pulse('KeyO');
 fleet.forEach((l,i)=>{
  const b=document.createElement('button');b.innerHTML='<span>'+(i+1)+'</span>'+l.name;
  b.setAttribute('aria-label','Drive '+l.long+' bus');b.title=l.long+' ('+(i+1)+')';
  b.onclick=()=>{selectBus(i);canvas.focus({preventScroll:true})};$('busBar').appendChild(b)
 });
 options('lights',modes.map(a=>a[0]),sky,0);

 options('quality',['Auto','Performance','High'],setQuality,quality);
 for(let [i,l]of places.entries()){
  let b=document.createElement('button');b.innerHTML='<b style="background:'+l.color+'">'+(i+1)+'</b>'+l.name;
  b.onclick=()=>mapVisit?visit(l):setPin(l);$('places').appendChild(b)
 }
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   let k=aliases[e.code]||e.code;
   if(menu&&!['Escape','KeyP','KeyM'].includes(k))return;
   if(k==='Space'&&e.target.tagName==='BUTTON'&&menu)return;
   if(['KeyW','KeyS','KeyA','KeyD','Space','KeyF','KeyR','KeyC','KeyM'].includes(k))e.preventDefault();
   if(e.repeat)return;
   key[k]=true;pressed[k]=true;pulse(k)
 });
 addEventListener('keyup',e=>{key[aliases[e.code]||e.code]=false});
 addEventListener('blur',()=>{clearKeys();if(started&&!menu&&speed>1)open('pause')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menu&&!stationary)open('pause')});
 addEventListener('resize',()=>{setScale(scale);if(menu==='map')open('map')});
 let mx=0,my=0;
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);mouse=e.pointerId;mx=e.clientX;my=e.clientY;
  if(!menu&&stationary){if(drive)camYaw=yaw+introYaw;stationary=false;}
 };
 canvas.onpointermove=e=>{
  if(mouse!==e.pointerId)return;
  camYaw-=(e.clientX-mx)*.0054;camTilt=clamp(camTilt+(e.clientY-my)*.0035,drive&&camMode<2?-.074:-.95,1.18);
  mx=e.clientX;my=e.clientY;dragUntil=clock+1.6;
 };
 canvas.onlostpointercapture=()=>{mouse=false};
 canvas.oncontextmenu=e=>e.preventDefault();
 all('[data-key],[data-act]').forEach(b=>{
  let k=b.dataset.key||b.dataset.act;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key[k]=true;pressed[k]=true;b.classList.add('active');pulse(k)};
  b.onlostpointercapture=()=>{key[k]=false;b.classList.remove('active')}
 })
}
function onSidewalk(p){
 const nearest=snap(p);return nearest.d>nearest.e.width;
}
function collision(x,z,a,r=ride.width*.464){
 const fx=sin(a),fz=cos(a),span=ride.len*.5-r;
 if(x< -14&&x> -36&&abs(z)<4.2)return true;
 for(let t of [-span,-span*.5,0,span*.5,span]){
   if(blocked(x+fx*t,z+fz*t,r))return true
 }
 return false
}
function physics(step){
 const A=+act('KeyA')-act('KeyD'),W=+act('KeyW')-act('KeyS'),hand=act('Space');
 let p=point();
 if(A||W){if(stationary){stationary=false;dragUntil=0;if(drive)camYaw=yaw+introYaw}if(drive&&stage>=0)started=true}
 if(drive){
   let s=abs(speed);
   if((W||hand)&&!boarding&&doorTarget)doors(false);
   steer=damp(steer,A,7.35,step);
   brake=speed>.43&&W<0||speed<-.43&&W>0||hand;
   gas=W===1;
   if(boarding>0||door>.08){speed=0;gas=false;brake=true}
   else if(hand)speed=Math.sign(speed)*max(0,s-step*10.9);
   else if(W) {
    let rev=W*speed<0;speed+=step*W*(rev?11.3:W>0?ride.acc-s*.099:3.48);
   }else speed=Math.sign(speed)*max(0,s-step*(1.16+s*.069));
   speed=clamp(speed,ride.type===3?-2.42:-5.2,ride.speed);
   if(onSidewalk(p)&&abs(speed)>10)speed*=Math.exp(-1.45*step);
   let yawRate=steer*clamp(speed*ride.steer,-1.17,1.17)*clamp(1.21-s*.023,.68,1);
   let next=yaw+yawRate*step;
   let dx=-sin(next)*speed*step,dz=-cos(next)*speed*step;
   if(!collision(p.x+dx,p.z+dz,next)){
    p.x+=dx;p.z+=dz;yaw=next;
   }else{
    let slide=false;
    if(!collision(p.x+dx,p.z,next,ride.width*.456)){p.x+=dx;yaw=next;slide=abs(dx)>abs(dz)*2}
    else if(!collision(p.x,p.z+dz,next,ride.width*.456)){p.z+=dz;yaw=next;slide=abs(dz)>abs(dx)*2}
    if(s>5&&clock-damageAt>1.18){audio.bump();damageAt=clock}
    speed*=slide?.92:-.096;
   }
   playerPos.y=damp(playerPos.y,onSidewalk(p)?.114:0,19,step);
 }else{
   camYaw+=A*step*2.42;
   if(A||W)heroYaw=camYaw;
   if(W&&!mouse&&clock>dragUntil)camTilt=damp(camTilt,.108,3,step);
   run=!!(act('ShiftLeft')||act('ShiftRight')||touch&&W>0);
   walk=damp(walk,W,15,step);
   let pace=walk*(run?5.79:2.86);
   let dx=-sin(camYaw)*step*pace,dz=-cos(camYaw)*step*pace;
   const good=(x,z)=>!blocked(x,z,.29);
   if(good(p.x+dx,p.z))p.x+=dx;
   if(good(p.x,p.z+dz))p.z+=dz;
   walkTime+=abs(pace)*step*(run?2.32:3.67);
   if(floor(walkTime/pi)>prevPace){prevPace=floor(walkTime/pi);if(jump<.01)audio.step(run)}
   vz-=step*13.2;jump=max(0,jump+step*vz);if(jump===0)vz=0;
   walker.y=onSidewalk(walker)?.121:0;
 }
 if(drive)syncRide();
 animateTraffic(step,clock,p,ride,drive?null:walker,fastMode());
}
function cameraUpdate(){
 let p=point();
 const fov=max(!drive?stationary?68:63:camMode===2?68:54,camera.aspect<.9?min(85,57+(.96-camera.aspect)*61):54)+abs(speed)*.194;
 if(abs(fov-camera.fov)>.016){camera.fov=fov;camera.updateProjectionMatrix()}
 if(!drive){
  hero.group.visible=camMode===0;hero.group.position.copy(walker);hero.group.rotation.y=heroYaw;
  hero.step(walkTime,abs(walk),run&&abs(walk)>.15?1:0,jump)
 }else if(ride.type===3){
  hero.group.visible=camMode!==2;
  hero.group.position.set(p.x-.117*sin(yaw),p.y,p.z-.117*cos(yaw));
  hero.group.rotation.y=yaw;
  walkTime+=speed*dt*2.83;hero.pedal(walkTime);prevPace=floor(walkTime/pi)
 }
 if(drive&&!mouse&&clock>dragUntil&&!stationary&&abs(speed)>.13){
  camYaw+=angle(yaw-camYaw)*(1-Math.exp(-(camMode===2?22:6.4)*dt));
  camTilt=damp(camTilt,camMode===1?.332:camMode===2?.111:.199,4,dt)
 }
 let back=act('KeyV')?pi:0;
 let az=camYaw+back,tilt=camTilt;
 if(drive&&stationary){
   az=yaw+introYaw+back+.091*max(0,1.22-camera.aspect);tilt=.149;
 }
 if(!drive&&stationary&&camera.aspect<.91)tilt=-.155;
 let dx=sin(az),dz=cos(az);
 const first=drive?camMode===2:camMode===1;
 if(first){
  camera.position.copy(p);
  if(drive){
    let pivot=back?ride.len/2+.22:ride.offset;
    camera.position.x+=sin(yaw)*pivot+cos(yaw)*ride.seat;camera.position.z+=cos(yaw)*pivot-sin(yaw)*ride.seat;
    az=yaw+back+clamp(angle(camYaw-yaw),-1.24,1.24);
    tilt=clamp(tilt,-.38,.38)
  }
  camera.position.y+=drive?ride.eye:1.611+jump+.026*abs(walk)*sin(walkTime*2)
 }else{
  let distance=drive?(camMode===1?14.71:stationary?12.71:11.65)*(bus()?1:ride.type===0?.674:.525):stationary?3.85:3.27;
  if(camera.aspect<.8&&drive)distance*=1.15;
  if(!drive&&tilt<-.19&&abs(walk)<.01)distance+=clamp((-tilt-.19)*13.8,0,2.7);
  let h=drive?(bus()?camMode===1?2.15:stationary?2.61:2.79:1.55):stationary?1.707:1.312+jump*.65;
  let ex=distance*cos(tilt),ey=distance*sin(tilt);
  for(let i=.5;i<ex;i+=.27){
    if(blocked(p.x+i*dx,p.z+i*dz,.185,false)){
      ex=max(.22,i-.36);ey=ex*Math.tan(tilt);break;
    }
  }
  if(drive&&ex<(bus()?6.4:ride.len*.6)){ey=4.3;tilt=Math.atan2(ey+h-1.48,ex)}
  if(drive&&ey+h<2.1)ey=2.1-h;
  // A bus passing behind a student should not occlude the entire camera.
  if(!drive){
    let limit=ex;
    for(const v of traffic){
      if(abs(v.x-p.x)>10||abs(v.z-p.z)>10)continue;
      const height=[1.54,1.94,3.34,1.85][v.type];
      for(let i=.25;i<=limit+.1;i+=.17){
        if(p.y+h+i*Math.tan(tilt)<height+.18&&gap(v,{x:p.x+dx*i,z:p.z+dz*i})<.17){
           limit=max(.04,i-.31);break
        }
      }
    }
    if(limit<ex){
      ex=limit;ey=ex*Math.tan(tilt);
      if(ex<1.22){ex=0;h=1.611+jump;ey=0;hero.group.visible=false}
    }
  }
  camera.position.set(p.x+dx*ex,max(.42,p.y+h+ey),p.z+dz*ex);
 }
 if(damageAt+ .23>clock)camera.position.y+=sin(clock*69)*.048;
 camera.rotation.order='YXZ';camera.rotation.set(-tilt,az,0,'YXZ');
 if(drive&&stationary&&camera.aspect>=1.22)camera.rotation.y=az+.074;
 if(!drive&&stationary&&camera.aspect>1.2)camera.rotation.y=az-.032;
 camera.updateMatrixWorld()
}
function visuals(){
 let p=point();
 if(drive){
 syncRide();
 car.bodyModel.visible=!(drive&&camMode===2);if(car.cab)car.cab.visible=drive&&camMode===2&&!act('KeyV');
 if(car.steering)car.steering.rotation.z=steer*(ride.type===1?.24:2.2);
 if(car.hands.length){
 car.hands[0].rotation.z=.66-4.47*abs(speed)/24;
 car.hands[1].rotation.z=.45-3.88*((abs(speed)%5.2)/7+(gas?.11:0));
 }
 door=damp(door,doorTarget,7.4,dt);
 for(let {o,s} of car.doors)o.position.z=car.doorZ+s*(.259+.455*door);
 if(car.brakes)car.brakes.visible=brake&&drive;car.group.rotation.z=damp(car.group.rotation.z,steer*speed*.00125,7,dt);
 for(let t of car.tires){
  t.o.rotation.x-=speed*dt/(car.radius||.482)*t.i;
  if(t.z<0)t.hub.rotation.y=(t.i<0?pi:0)+steer*.37
 }
 U.hd.value.set(-sin(yaw),0,-cos(yaw));U.head.value.copy(playerPos).addScaledVector(U.hd.value,ride.len*.39);
 }else U.head.value.set(0,-100,0);
 U.time.value=clock;platform(boarding,playerPos,yaw,stage===2,car.doorZ);
 crowd(dt,p,drive,clock,fastMode());cameraUpdate();
 marker(waypoint,p,clock);
 seeBlocks(p,fastMode());setShadows(p);
 render(!fastMode());
 if(weather===2)rainfall();
 if(drive)gauge(speed*3.6,brake);
 if(clock-lastNavigation>.071||lastNavigation<0){navView();lastNavigation=clock}
 $('tips').style.opacity=(stationary||clock-tipsAt<4.7&&abs(speed)<7)?1:0
}
const drops=Array.from({length:590},()=>[Math.random(),Math.random(),.4+.75*Math.random()]);
function rainfall(){
 let g=$('rain').getContext('2d'),w=innerWidth,h=innerHeight;
 g.clearRect(0,0,w,h);g.strokeStyle='#d9eef73b';g.lineWidth=1.18;g.beginPath();
 for(let [a,b,c] of drops){
  let x=(a+clock*c*.092)%1*w,y=(b+clock*1.78*c)%1*h;
  g.moveTo(x,y);g.lineTo(x+1.32*c,y+15.83*c)
 }
 g.stroke()
}
let avg=.028,wasMoving=false,lastTune=-100;
function loop(t){
 requestAnimationFrame(loop);
 if(menu||document.hidden){last=t;return}
 let raw=(t-last)/1000;if(raw<.0021)return;
 last=t;dt=clamp(raw,.001,.31);clock+=dt;frame++;
 const moving=!stationary;
 if(quality===0){
   // Adapt within the first few movement frames on a slow device.
   // Keep still shots sharp and give the new scale time to settle.
   avg=.86*avg+.14*min(.22,raw);
   if(!moving&&scale!==1)setScale(1);
   if(moving&&!wasMoving)lastTune=frame-32;
   if(moving&&frame-lastTune>=6){
    let v=scale;
    if(avg>.122&&frame>=4)v=.54;
    else if(avg>.075&&frame>=4)v=Math.min(v,.675);
    else if(avg>.045&&frame>=9)v=max(.56,scale-.12);
    else if(avg<.025&&frame-lastTune>=38)v=min(1,scale+.105);
    if(software&&!wasMoving)v=min(v,.74);
    if(abs(v-scale)>.034){lastTune=frame;setScale(v)}
   }
 }
 wasMoving=moving;
 let steps=max(1,Math.ceil(dt*55));
 for(let i=0;i<steps;i++)physics(dt/steps);
 mission();visuals();
 for(let k in pressed)pressed[k]=false;
 audio.updateAudio(speed,gas,drive&&act('Space')&&abs(speed)>4,drive&&ride.type!==3,weather)
}
async function init(){
 await Promise.all([loadArt(),document.fonts.load('bold 24px BN','ঢাকা'),document.fonts.load('800 20px Barlow'),document.fonts.load('italic 700 18px Sport'),document.fonts.load('600 18px Barlow')]);
 text('status','Opening Dhaka City College…');
 initWorld();buildMap();addTraffic();
 hero=initPeople();marker=getMark();hero.group.visible=false;
 setQuality(clamp(Number(get('quality'))||0,0,2));setup();home();
 seeBlocks(playerPos);setShadows(playerPos);sky(0);
 animateTraffic(0,0,walker,ride,walker);visuals();
 $('loading').style.opacity=0;$('loading').style.pointerEvents='none';
 setTimeout(()=>$('loading').hidden=true,390);
 last=performance.now();canvas.focus();requestAnimationFrame(loop)
}
// An older cached HTML shell can briefly outlive a GitHub Pages release.
// Request the matching campus shell once if it lacks the new travel controls.
if(!$('visit')&&location.protocol!=='file:'&&!location.search.includes('campus=1')){
 const fresh=new URL(location.href);fresh.searchParams.set('campus','1');location.replace(fresh.href)
}else init().catch(e=>{console.error(e);text('status','Could not start. Reload this page or reopen the game.')})
