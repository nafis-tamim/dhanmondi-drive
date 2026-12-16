import {T,scene,camera,canvas,software,renderer,loadArt,resize,render,U,lighting,modes,captureEnv,setShadows,V,min,max,pi,tau,round,cos,sin,floor,clamp,mix,damp,angle,abs,hypot} from './render.js';
import {initWorld,places,X,Z,near,roadW,seeBlocks,bounds} from './world.js';
import {coach,fleet} from './buses.js';
import {stand,addTraffic,animateTraffic,traffic} from './vehicles.js';
import {initPeople,crowd,platform} from './people.js';
import {fmt,dist,route,snap,mapUI,miniUI,buildMap,hint,getMark,gauge} from './nav.js';
import * as audio from './audio.js';
const $=id=>document.getElementById(id),all=s=>document.querySelectorAll(s),key={},pressed={};
const touch=matchMedia('(pointer:coarse)').matches;
let vehicle=0,car,hero,marker,clock=0,dt=0,walkTime=0,speed=0,steer=0,vz=0,jump=0,drive=true,brake=false,gas=false;
let yaw=0,camYaw=.458,camTilt=.178,camMode=0,mouse=false,dragUntil=0,stationary=true,walk=0,run=false;
let menu='',last=0,weather=0,color=0,quality=0,scale=1,frame=0,toastID,lookBack=false,tipsAt=0,damageAt=-10,prevPace=0;
let waypoint=places[1],stage=0,timer=0,started=false,record=0,lastNavigation=-1;
let sequence=fleet[0].stops,door=0,doorTarget=0,boarding=0,passengers=0;
const recordKey=()=>'busBest'+vehicle;
const introYaw=.458;
const busModels=[];
function doors(openDoor){
 if(doorTarget!==+openDoor)audio.air();
 doorTarget=+openDoor;
 $('doorBtn').classList.toggle('on',openDoor);
 $('doorBtn').setAttribute('aria-pressed',String(openDoor))
}

const playerPos=V(-6.1,0,38.7),walker=V(),point=()=>drive?playerPos:walker;
const get=(k)=>{try{return localStorage.getItem('dd1'+k)}catch{}},save=(k,v)=>{try{localStorage.setItem('dd1'+k,v)}catch{}};
const act=k=>key[k]||pressed[k]||false;
const aliases={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',KeyE:'KeyF'};
function text(id,v){const el=$(id);if(el.textContent!==String(v))el.textContent=v}
function icon(el,id){el.querySelector('use').setAttribute('href','#i-'+id)}
function toast(v,time=2350){
 let el=$('toast');el.textContent=v;el.classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>el.classList.remove('show'),time)
}
function selectBus(i,first=false){
 if(!first&&i===vehicle)return;
 if(car)car.group.visible=false;
 vehicle=i;sequence=fleet[i].stops;
 if(!busModels[i]){busModels[i]=coach(i);scene.add(busModels[i].group)}
 car=busModels[i];car.group.visible=true;car.group.position.copy(playerPos);car.group.rotation.y=yaw;
 record=Number(get(recordKey()))||0;
 door=0;doors(false);boarding=0;passengers=0;
 if(stage>=0){stage=0;waypoint=places[sequence[0]];timer=0;started=false}
 for(let k of ['garage','busBar'])[...$(k).children].forEach((el,j)=>{
   el.classList.toggle('selected',j===i);el.setAttribute('aria-pressed',String(j===i));
 });
 if(!first){
   if(drive)started=stage>=0&&abs(speed)>.1;
   if(drive){camMode=0;camTilt=.178;camYaw=stationary?introYaw:yaw;}
   if(!menu)toast(fleet[i].long+'  ·  '+fleet[i].bn,1750)
 }
 updateControls()
}
function startDrive(home=true){
 if(home)playerPos.set(-6.1,0,38.7);
 else{
  let a=snap(point());
  if(a.v){let dir=cos(yaw)>0?1:-1;yaw=dir>0?0:pi;playerPos.set(a.x-dir*3.4,0,clamp(a.z,-307,314))}
  else {let dir=sin(yaw)>0?1:-1;yaw=dir*pi/2;playerPos.set(clamp(a.x,-317,311),0,a.z+dir*3.4)}
 }
 if(home){yaw=0;camYaw=introYaw}else {
  camYaw=yaw;
  const prev=playerPos.clone();
  for(let i=0;i<=18;i++){
    let shift=(i%2===0?1:-1)*Math.ceil(i/2)*4;
    playerPos.x=prev.x+sin(yaw)*shift;playerPos.z=prev.z+cos(yaw)*shift;
    if(!collision(playerPos.x,playerPos.z,yaw,1.18))break
  }
 }
 doors(false);door=0;boarding=0;
 drive=true;stationary=home;speed=steer=0;camMode=0;camTilt=.178;dragUntil=0;hero.group.visible=false;
 tipsAt=clock;walk=0;updateControls();clearKeys();
}
function beginTour(){
 stage=0;started=false;timer=0;passengers=0;waypoint=places[sequence[0]];
 startDrive();open('');toast('Stop at each yellow marker')
}
function setPin(pin){
 stage=-1;waypoint=pin;timer=0;started=false;boarding=0;doors(!drive);open('');
 toast(pin?'Route set  ·  '+pin.name:'Free roam')
}
function mission(){
 const p=point();
 if(stage>=0&&started)timer+=dt;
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
   let close=dist(walker,playerPos)<5.75;
   $('context').hidden=false;
   text('context',close?(touch?'Tap the bus icon':'F   ·   Enter bus'):'Bus   ·   '+round(dist(walker,playerPos))+' m');
 }
}
function updateControls(){
 $('dash').hidden=!drive;$('context').hidden=drive;
 text('movement',drive?'Drive':'Walk');text('action',drive?'Exit bus':'Enter bus');$('doorBtn').hidden=!drive;
 icon(document.querySelector('[data-act="KeyF"]'),drive?'step':'bus');
 document.querySelector('[data-key="Space"]').textContent=drive?'P':'Jump';
 lastNavigation=-1;
}
function swap(){
 if(boarding>0)return;
 if(drive){
   if(abs(speed)>1.5){toast('Stop the bus to get out');return}
   let found=false;
   for(let sx of [-2.08,2.09]){
    for(let sz of [-3.62,-2.6,-1.39,0,2.61,3.77]){
      let x=playerPos.x+sx*cos(yaw)+sz*sin(yaw),z=playerPos.z-sx*sin(yaw)+sz*cos(yaw);
      if(!blocked(x,z,.32)){walker.set(x,0,z);found=true;break}
    }
    if(found)break;
   }
   if(!found){toast('Move the bus away from the wall');return}
   speed=0;drive=false;stationary=false;doors(true);
   jump=vz=0;hero.group.visible=true;hero.group.rotation.y=yaw;hero.group.position.copy(walker);hero.step(0,0);
   camYaw=yaw;camTilt=.144;
 }else{
   if(dist(playerPos,walker)>5.75){toast('Move closer to the bus');return}
   hero.group.visible=false;drive=true;steer=0;camYaw=yaw;camTilt=.178;doors(false)
 }
 camMode=0;updateControls();tipsAt=clock
}
function blocked(x,z,r,moving=true){
 if(x< -332+r||x>326-r||z< -322+r||z>330-r)return true;
 for(let o of bounds){
  if(o.prop&&!moving)continue;
  if(abs(x-o.x)<o.w+r&&abs(z-o.z)<o.d+r)return true;
 }
 if(moving){
   for(let a of traffic){
     if(abs(a.x-x)<r+(a.axis?a.len:a.width)*.5&&abs(a.z-z)<r+(a.axis?a.width:a.len)*.5)return true;
   }
 }
 return false;
}
function clearKeys(){for(let k in key)key[k]=false;for(let k in pressed)pressed[k]=false;mouse=false;lookBack=false;all('#pads button').forEach(b=>b.classList.remove('active'))}
function open(panel){
 menu=panel;clearKeys();audio.quiet(!!menu);
 $('overlay').hidden=!menu;$('hud').hidden=!!menu;
 $('menu').hidden=menu!=='pause';$('mapView').hidden=menu!=='map';
 if(menu==='map'){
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
let qualityDirty=false;
function setQuality(v){
 quality=v;qualityDirty=true;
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
 if(k==='KeyO'&&drive&&!boarding){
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
   startDrive(false);toast('Back on the road');
   if(stage>=0&&started){timer+=5;toast("Recovered  ·  +5 seconds")}
 }
 if(k==='Space'&&!drive&&jump===0)vz=5.18;
}
function setup(){
 $('map').onclick=e=>{
   const r=$('map').getBoundingClientRect(),p=snap({x:((e.clientX-r.left)/r.width-.5)*720,z:((e.clientY-r.top)/r.height-.5)*720});
   let picked=places.find(a=>dist(p,a)<16);
   setPin(picked||{...p,name:"Custom waypoint"})
 };
 $('engine').textContent=software?'Compatibility graphics':'WebGL 2 graphics';
 if(location.protocol==='file:')$('download').hidden=true;
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen unavailable')}};
 $('audio').onclick=()=>pulse('KeyB');$('pause').onclick=()=>open('pause');
 $('menuMap').onclick=$('radar').onclick=$('objective').onclick=()=>open('map');
 $('start').onclick=beginTour;$('free').onclick=()=>setPin(null);
 $('recover').onclick=()=>{open('');pulse('KeyR')};
 $('home').onclick=()=>{startDrive();stage=-1;waypoint=null;open('');toast('Dhaka City College')};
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
  b.onclick=()=>setPin(l);$('places').appendChild(b)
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
  if(!menu)stationary=false;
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
 const i=near(X,p.x),j=near(Z,p.z);
 return abs(X[i]-p.x)>roadW(i)&&abs(Z[j]-p.z)>roadW(j)
}
function collision(x,z,a,r){
 const fx=sin(a),fz=cos(a);
 for(let t of [-3.36,-1.66,0,1.66,3.36]){
   if(blocked(x+fx*t,z+fz*t,r))return true
 }
 return false
}
function physics(step){
 const A=+act('KeyA')-act('KeyD'),W=+act('KeyW')-act('KeyS'),hand=act('Space');
 let p=point();
 if(A||W){if(stationary){stationary=false;dragUntil=0}if(stage>=0)started=true}
 if(drive){
   let s=abs(speed);
   if((W||hand)&&!boarding&&doorTarget)doors(false);
   steer=damp(steer,A,7.35,step);
   brake=speed>.43&&W<0||speed<-.43&&W>0||hand;
   gas=W===1;
   if(boarding>0||door>.08){speed=0;gas=false;brake=true}
   else if(hand)speed=Math.sign(speed)*max(0,s-step*10.9);
   else if(W) {
    let rev=W*speed<0;speed+=step*W*(rev?11.3:W>0?fleet[vehicle].acc-s*.099:3.48);
   }else speed=Math.sign(speed)*max(0,s-step*(1.16+s*.069));
   speed=clamp(speed,-5.2,fleet[vehicle].speed);
   if(onSidewalk(p)&&abs(speed)>10)speed*=Math.exp(-1.45*step);
   let yawRate=steer*clamp(speed*.137,-1.17,1.17)*clamp(1.21-s*.023,.68,1);
   let next=yaw+yawRate*step;
   let dx=-sin(next)*speed*step,dz=-cos(next)*speed*step;
   if(!collision(p.x+dx,p.z+dz,next,1.207)){
    p.x+=dx;p.z+=dz;yaw=next;
   }else{
    let slide=false;
    if(!collision(p.x+dx,p.z,next,1.195)){p.x+=dx;yaw=next;slide=abs(dx)>abs(dz)*2}
    else if(!collision(p.x,p.z+dz,next,1.195)){p.z+=dz;yaw=next;slide=abs(dz)>abs(dx)*2}
    if(s>5&&clock-damageAt>1.18){audio.bump();damageAt=clock}
    speed*=slide?.92:-.096;
   }
   playerPos.y=damp(playerPos.y,onSidewalk(p)?.114:0,19,step);
 }else{
   camYaw+=A*step*2.42;
   run=!!(act('ShiftLeft')||act('ShiftRight')||touch&&W>0);
   walk=damp(walk,W,15,step);
   let pace=walk*(run?5.79:2.86);
   let dx=-sin(camYaw)*step*pace,dz=-cos(camYaw)*step*pace;
   const good=(x,z)=>!blocked(x,z,.294)&&(abs(cos(yaw)*(x-playerPos.x)-sin(yaw)*(z-playerPos.z))>1.548||abs(sin(yaw)*(x-playerPos.x)+cos(yaw)*(z-playerPos.z))>4.794);
   if(good(p.x+dx,p.z))p.x+=dx;
   if(good(p.x,p.z+dz))p.z+=dz;
   walkTime+=abs(pace)*step*(run?2.32:3.67);
   if(floor(walkTime/pi)>prevPace){prevPace=floor(walkTime/pi);if(jump<.01)audio.step(run)}
   vz-=step*13.2;jump=max(0,jump+step*vz);if(jump===0)vz=0;
   walker.y=onSidewalk(walker)?.112:0;
 }
 animateTraffic(step,clock,p,playerPos,drive?null:walker,yaw);
}
function cameraUpdate(){
 let p=point();
 const fov=max(drive&&camMode===2?66:54,camera.aspect<.9?min(85,57+(.96-camera.aspect)*61):54)+abs(speed)*.194;
 if(abs(fov-camera.fov)>.016){camera.fov=fov;camera.updateProjectionMatrix()}
 if(!drive){
  hero.group.visible=camMode===0;hero.group.position.copy(walker);hero.group.rotation.y=camYaw;
  hero.step(walkTime,abs(walk),run&&abs(walk)>.15?1:0,jump)
 }
 if(drive&&!mouse&&clock>dragUntil&&!stationary&&abs(speed)>.13){
  camYaw+=angle(yaw-camYaw)*(1-Math.exp(-(camMode===2?22:6.4)*dt));
  camTilt=damp(camTilt,camMode===1?.332:camMode===2?.111:.199,4,dt)
 }
 let back=act('KeyV')?pi:0;
 let az=camYaw+back,tilt=camTilt;
 if(stationary&&camera.aspect<1.22){az=introYaw+.091*(1.22-camera.aspect);tilt=.115;}
 let dx=sin(az),dz=cos(az);
 const first=drive?camMode===2:camMode===1;
 if(first){
  camera.position.copy(p);
  if(drive){
    let pivot=back?4.74:-3.044;
    camera.position.x+=sin(yaw)*pivot+cos(yaw)*.61;camera.position.z+=cos(yaw)*pivot-sin(yaw)*.61;
    az=yaw+back+clamp(angle(camYaw-yaw),-1.24,1.24);
    tilt=clamp(tilt,-.38,.38)
  }
  camera.position.y+=drive?2.068:1.611+jump+.026*abs(walk)*sin(walkTime*2)
 }else{
  let distance=drive?(camMode===1?14.71:stationary?12.71:11.65):3.96;
  if(camera.aspect<.8&&drive)distance*=1.15;
  let h=drive?(camMode===1?2.15:stationary?2.61:2.79):1.38+jump*.65;
  let ex=distance*cos(tilt),ey=distance*sin(tilt);
  for(let i=.5;i<ex;i+=.27){
    if(blocked(p.x+i*dx,p.z+i*dz,.185,false)){
      ex=max(.22,i-.36);ey=ex*Math.tan(tilt);break;
    }
  }
  if(drive&&ex<6.4){ey=4.3;tilt=Math.atan2(ey+h-1.48,ex)}
  if(drive&&ey+h<2.1)ey=2.1-h
  camera.position.set(p.x+dx*ex,max(.42,p.y+h+ey),p.z+dz*ex);
 }
 if(damageAt+ .23>clock)camera.position.y+=sin(clock*69)*.048;
 camera.rotation.order='YXZ';camera.rotation.set(-tilt,az,0,'YXZ');
 if(stationary&&camera.aspect>=1.22)camera.rotation.y=az+.074;
 camera.updateMatrixWorld()
}
function visuals(){
 let p=point();
 car.group.position.copy(playerPos);car.group.rotation.y=yaw;
 car.bodyModel.visible=!(drive&&camMode===2);car.cab.visible=drive&&camMode===2&&!act('KeyV');
 car.steering.rotation.z=steer*2.2;
 car.hands[0].rotation.z=.66-4.47*abs(speed)/24;
 car.hands[1].rotation.z=.45-3.88*((abs(speed)%5.2)/7+(gas?.11:0));
 platform(boarding,playerPos,yaw,stage===2);
 door=damp(door,doorTarget,7.4,dt);
 for(let {o,s} of car.doors)o.position.z=-3.66+s*(.259+.455*door);
 car.brakes.visible=brake&&drive;car.group.rotation.z=damp(car.group.rotation.z,steer*speed*.00125,7,dt);
 for(let t of car.tires){
  t.o.rotation.x-=speed*dt/.482*t.i;
  if(t.z<0)t.hub.rotation.y=(t.i<0?pi:0)+steer*.37
 }
 U.hd.value.set(-sin(yaw),0,-cos(yaw));U.head.value.copy(playerPos).addScaledVector(U.hd.value,3.53);U.time.value=clock;
 crowd(dt,p,drive,clock);cameraUpdate();
 marker(waypoint,p,clock);
 seeBlocks(p);setShadows(p);
 render(quality!==1||frame%2===0||qualityDirty);qualityDirty=false;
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
let avg=.028,wasMoving=false;
function loop(t){
 requestAnimationFrame(loop);
 if(menu||document.hidden){last=t;return}
 let raw=(t-last)/1000;if(raw<.0021)return;
 last=t;dt=clamp(raw,.001,.178);clock+=dt;frame++;
 const moving=!stationary;
 if(quality===0){
   avg=.935*avg+.065*min(.11,raw);
   if(!moving&&scale!==1)setScale(1);
   if(moving&&software&&!wasMoving)setScale(.77);
   else if(moving&&frame%55===0){
    let v=avg>.046?max(software?.55:.62,scale-.105):avg<.022?min(1,scale+.09):scale;
    if(v!==scale)setScale(v)
   }
 }
 wasMoving=moving;
 let steps=max(1,Math.ceil(dt*55));
 for(let i=0;i<steps;i++)physics(dt/steps);
 mission();visuals();
 for(let k in pressed)pressed[k]=false;
 audio.updateAudio(speed,gas,drive&&act('Space')&&abs(speed)>4,drive,weather)
}
async function init(){
 await Promise.all([loadArt(),document.fonts.load('bold 24px BN','ঢাকা'),document.fonts.load('800 20px Barlow'),document.fonts.load('italic 700 18px Sport'),document.fonts.load('600 18px Barlow')]);
 text('status','Opening Dhaka City College…');
 initWorld();stand();buildMap();addTraffic();
 hero=initPeople();marker=getMark();hero.group.visible=false;
 setQuality(clamp(Number(get('quality'))||0,0,2));setup();selectBus(0,true);
 seeBlocks(playerPos);setShadows(playerPos);sky(0);
 animateTraffic(0,0,playerPos,playerPos);visuals();
 $('loading').style.opacity=0;$('loading').style.pointerEvents='none';
 setTimeout(()=>$('loading').hidden=true,390);
 last=performance.now();canvas.focus();requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);text('status','Could not start. Reload this page or reopen the game.')})
