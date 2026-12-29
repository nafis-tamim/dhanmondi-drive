import {bridges,entrance,bridgeStep,stairX,entry,heightAt,rise,deckHeight} from './footbridge.js';
import {topAt,roofOf,carry} from './footing.js';
import {controls,steerAxis,steeringUI} from './steering.js';
import {picker,nearPier} from './choice.js';
import {boat,dockside} from './lake.js';
import {paddle,wakeState,dock,berth,level,isPier,onBank} from './water.js';
import {roundFor,tickRound,swing,stops,sports,timeScore} from './challenges.js';
import {offer,residents,sportPose} from './activities.js';
import {driverTilt,updateCab} from './cockpits.js';
import {monsoon} from './monsoon.js';
import {sheltered} from './cover.js';
import {pad,releasePad,setGear,bindPads,drivingInput} from './controls.js';
const lobby=window.gameMenu;
import {tracks} from './traces.js';
import {motion,terrain,contact,integrate,impulse} from './dynamics.js';
import {T,scene,camera,canvas,compactGraphics,software,renderer,loadArt,resize,render,U,lighting,modes,captureEnv,setShadows,V,min,max,pi,tau,round,cos,sin,floor,clamp,mix,damp,angle,abs,hypot} from './render.js';
import {initWorld,places,solid,nearby,seeBlocks} from './world.js';
import {animateGates} from './gates.js';
import {cityX,ttcZ,dcZ,marketZ,arcadeZ,duGate,mapOrder,inCampus,inLake,districtName,roadAt} from './streets.js';
import {fleet} from './buses.js';
import {addTraffic,animateTraffic,traffic,depots,closest,gap,take,standRick,motorbike} from './vehicles.js';
import {initPeople,crowd,drawCrowd,peopleInView,heroStrike,startPunch,startKick,cancelPunch,platform,driver,placeDriver} from './people.js';
import {fmt,dist,route,snap,mapTap,toggleZoom,zoomed,mapUI,miniUI,buildMap,hint,getMark,gauge} from './nav.js';
import {life,dismissal,dismount,clash,stopClash,inClash,calm,trafficStop,stepClock,extras} from './streetlife.js';
import {products,shopNear} from './bazaar.js';
import {repair,crash,fragments} from './impact.js';
import * as audio from './audio.js';
const $=id=>document.getElementById(id),all=s=>document.querySelectorAll(s),key={},pressed={};
const rotateScreen=matchMedia('(orientation:portrait) and (pointer:coarse),(orientation:portrait) and (max-width:600px)');
const touch=matchMedia('(pointer:coarse), (any-pointer:coarse) and (max-width:1100px)').matches;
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
const aliases={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
function text(id,v){const el=$(id);if(el.textContent!==String(v))el.textContent=v}
function icon(el,id){el.querySelector('use').setAttribute('href','#i-'+id)}
function toast(v,time=2350){
 $('streetTip').hidden=true;
 let el=$('toast');el.textContent=v;el.classList.add('show');clearTimeout(toastID);
 toastID=setTimeout(()=>el.classList.remove('show'),time)
}
let passenger=null,boostUntil=0,stagger=0,sprintMult=1,aura=0,cash=900;
const worn={},owned={},fare=()=>weather===2?60:30;
const outside=p=>weather===2&&!sheltered(p);
const water=p=>outside(p)&&!onSidewalk(p)&&.34*sin(p.x*.85)+.41*sin(p.z*.18)>.35;
function streetRide(v){
 if(!v||v.type!==3||passenger)return;
 if(v.hp===0)repair(v);
 if(cash<fare()){toast('ভাড়া নেই  ·  Complete a bus stop to earn ৳100');return}
 const cost=fare();
 if(drive)leave();
 board(v);
 cash-=cost;life.steppedOut=null;waypoint=places[5];stationary=false;
 const road=route(playerPos,waypoint).path;
 let path=[];
 // Run beside the central divider, then swing left into New Elephant Road.
 for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],l=dist(a,b);
   const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
   const lane=(p,q)=>({x:p.x+1.38*dz+dx*q,z:p.z-1.38*dx+dz*q});
   if(l>8)path.push(lane(a,min(5,l*.3)));
   path.push(lane(b,i===road.length-1?0:-min(2.3,l*.2)))
 }
 if(!path.length)path.push(road[0]);
 passenger={path,cost};v.unmanned=false;
 camYaw=yaw=Math.atan2(playerPos.x-path[0].x,playerPos.z-path[0].z);camTilt=.205;
 audio.ring();toast(audio.caption(1)+'   ·   ৳'+cost,3300)
}
function chauffeur(step){
 const goal=passenger.path[0],d=dist(playerPos,goal);
 if(d<.55){
  passenger.path.shift();
  if(!passenger.path.length){
   speed=0;leave();walkTo(31,100,.09);audio.ring();toast('সায়েন্সল্যাব  ·  Ride complete!');
  }
  return
 }
 const target=Math.atan2(playerPos.x-goal.x,playerPos.z-goal.z);
 yaw+=angle(target-yaw)*(1-Math.exp(-9.2*step));
 speed=damp(speed,min(weather===2?5.7:8.5,passenger.path.length===1?d*1.48:9),2,step);
 const n=min(d,speed*step);
 playerPos.x-=sin(target)*n;playerPos.z-=cos(target)*n;playerPos.y=0;
 gas=false;brake=false;syncRide()
}
// E offers a guided crossing. Approaching the bottom step on foot
// instead keeps full control of movement, turning, stopping and descent.
let bridgeTour=null,footSpan=null;
const onBridge=()=>!!(bridgeTour||footSpan);
function crossBridge(side,z){
 footRide=gripEdge=footSpan=null;vz=jump=0;
 bridgeTour={side,z,progress:0};
 heroYaw=camYaw=side<0?pi:0;stationary=false;camTilt=.118;camMode=0;
 walker.set(side*stairX,.121,z+side*entry);clearRoute()
}
function walkBridge(step){
 const a=bridgeTour,{side,z}=a,k=weather===2?2.1:2.9;
 const t=a.progress+=step*k,length=2*(entry+stairX);
 walk=1;run=false;
 walkTime+=step*k*3.67;
 if(t>=length){
   bridgeTour=null;walkTo(-side*stairX,z-side*(entry+.89),side<0?pi:0);return
 }
 const f=clamp((t-entry)/(stairX*2)),offset=side*(max(0,entry-t)-max(0,t-length+entry));
 walker.set(side*stairX*(1-2*f),heightAt(abs(offset)),z+offset);
 const goal=t<entry||t>=length-entry?(side<0?pi:0):side*pi/2;
 heroYaw+=angle(goal-heroYaw)*(1-Math.exp(-7*step));
 if(!mouse&&clock>dragUntil)camYaw+=angle(goal-camYaw)*(1-Math.exp(-4*step));
 camTilt=damp(camTilt,t<entry?-.12:t<length-entry?.09:.48,5,step)
}
let match=null,result=null;
function closeGame(){
 if(!match&&!result)return;
 if(match?.kind==='courier')clearRoute();
 match=result=null;
 $('scoreCard').hidden=true;
 $('hud').dataset.sport='';
 $('talk').hidden=true;
 sportPose(null,clock,hero);
 lastNavigation=-1
}
function playGame(kind){
 closeGame();
 if(kind==='courier'){
   board(motorbike);
   let spawn=null;
   for(let z=27;z<54&&!spawn;z+=3)for(const x of [5.68,7.9,2.54]){
     if(!collision(x,z,pi)){spawn={x,z};break}
   }
   if(!spawn){toast('Lane blocked  ·  Try again shortly');return}
   repair(ride);playerPos.set(spawn.x,0,spawn.z);camYaw=yaw=pi;camTilt=.184;
   stationary=false;syncRide();clearRoute();waypoint=stops[0];
   if(life.rally)stopClash(clock);
   life.nextClash=max(life.nextClash,clock+87)
 }else if(kind==='sprint'){
   walkTo(cityX-.81,-13,0);camTilt=.129;
 }else{
   walkTo(cityX-.56,-35,0);camTilt=.149;lookZoom=.87
 }
 // Do not let a dismissal block the pitch or the running track.
 if(kind!=='courier'&&life.rush&&!life.rush.dc)life.rush=null;
 match=roundFor(kind,clock,Number(get('best-'+kind))||0);
 $('toast').classList.remove('show');$('streetTip').hidden=true;
 $('hud').dataset.sport=kind;$('scoreCard').hidden=false;$('replay').hidden=true;
 $('context').hidden=true;
 lastNavigation=-1;scoreView()
}
function batNow(){
 const runs=swing(match,clock);
 if(runs===null)return;
 audio.bat(runs);
 scoreView()
}
function playStep(){
 if(result&&clock>result.expire)closeGame();
 if(!match)return;
 const a=match;
 const event=tickRound(a,clock,dt,point(),speed,jump,outside(point()));
 if(event==='clear')audio.ring();
 if(event==='fault'||event==='bounce')audio.step(true);
 if(event==='stop'){waypoint=stops[a.stage];lastNavigation=-1;audio.bell()}
 if(a.complete){
   if(a.record)save('best-'+a.kind,String(a.score));
   if(a.won){aura+=a.aura;cash+=a.reward;audio.bell()}
   else audio.bump();
   if(a.kind==='courier')clearRoute();
   result=a;match=null;a.expire=clock+7;
   $('hud').dataset.sport='result';$('replay').hidden=false;
   lastNavigation=-1
 }
 scoreView()
}
function scoreView(){
 const a=match||result;
 if(!a)return;
 const age=clock-a.start,cricket=a.kind==='cricket',sprint=a.kind==='sprint';
 const card=$('scoreCard'),bar=$('raceBar');
 let title=a.name,stat='',msg='';
 if(a.complete){
   title=a.record?'Personal best':a.won?'Challenge won':'Try again';
   stat=a.won?'+৳'+a.reward+'  ·  +'+a.aura+' aura':a.name;
   msg=a.summary
 }else if(cricket){
   stat=a.points+' / 12  ·  '+(a.stage+1)+' / 6';
   msg=a.outcome!==null?a.note:clock<a.release&&a.stage?a.history.join('  ·  ')+'   /   Next ball':
    touch?'Tap Swing in the green':'Space or click in the green';
 }else if(sprint){
   stat=age<0?Math.ceil(-age)+'…':max(0,age).toFixed(1)+' s'+(a.penalty?' +'+a.penalty.toFixed(2):'');
   msg=a.arrival?'Time penalty':clock<a.until?a.note:touch?'Stick fully up  ·  Jump at yellow':'Shift + W  ·  Space at yellow'
 }else{
   stat=(a.stage+1)+'/3  ·  '+Math.ceil(a.left??85)+' s';
   msg=clock<a.until?a.note:stops[a.stage].name+'  ·  '+(a.inRing?'Brake now!':(a.meters??Math.round(stops[0].z-playerPos.z))+' m  ·  Stop in ring')
 }
 text('matchTitle',title);text('matchScore',stat);text('matchNote',msg);
 const active=cricket&&a.outcome===null;
 card.classList.toggle('timing',active);
 card.classList.toggle('success',!!a.won||cricket&&a.outcome>0||sprint&&clock<a.until&&a.note.startsWith('Clean'));
 bar.hidden=!!a.complete;
 $('raceInk').style.transform='scaleX('+a.progress+')';
 $('needle').style.left=(a.progress*100)+'%'
}
function records(){
 for(const k in sports){
   const best=Number(get('best-'+k));
   if(best>0)text(k+'Best','Best  ·  '+timeScore(k,best))
 }
}

const boating=()=>drive&&ride?.type===5;
const up=V(0,1,0);
let waterMotion=wakeState(),rideChoices=[];
function visitPier(){
 walkTo(dock.x-.78,-30.84,-.92);
 camTilt=.212;lookZoom=1.14;
 toast(touch?'ধানমন্ডি লেক  ·  Tap Swan boat':'ধানমন্ডি লেক  ·  E to pedal',2200)
}
function launchBoat(){
 const v=boat();
 Object.assign(v,berth,{yaw:0});
 v.model.group.position.set(v.x,level,v.z);v.model.bodyModel.rotation.set(0,0,0);
 waterMotion=wakeState();board(v);clearRoute();
 camMode=0;camTilt=.24;camYaw=-.61;stationary=false;dragUntil=clock+1.9;
 toast(touch?'Hold Pedal  ·  Steer right of the pier':'W to pedal  ·  A / D steer  ·  S reverse',2700)
}
function moor(){
 if(!boating())return;
 visitPier();toast('Back at the jetty')
}
function showRides(){
 if(drive||bridgeTour||boarding||match)return;
 open('rides');
 rideChoices=picker(walker,({v,mode})=>{
   open('');
   if(v.type===5){launchBoat();return}
   if(mode==='Passenger'){streetRide(v);return}
   board(v)
 },fare());
 rideChoices[0]?.focus({preventScroll:true})
}

function streetAction(){
 if(boating())return {type:'moor',label:'Return to jetty'};
 if(!drive&&nearPier(walker))return {type:'swan',label:'Swan boat  ·  Pedal'};
 if(match)return match.kind==='cricket'?{type:'bat',label:'Swing'}:null;
 if(bridgeTour)return {type:'finish',label:'Finish crossing'};
 if(footSpan)return null;
 const stair=!drive&&entrance(walker);
 if(stair)return {type:'bridge',...stair,label:'Auto-cross'};
 if(inClash(point()))return {type:'peace',label:life.rally.peace?audio.caption(2):'Blow whistle  ·  +2,000 AURA'};
 if(passenger)return {type:'exit',label:'Stop the rickshaw'};
 if(drive)return null;
 const stall=shopNear(walker),v=closest(walker);
 if(stall){
  const id=stall.id,prod=products[id];
  return {type:'stall',id,label:owned[id]?(worn[id]?'Remove ':'Wear ')+prod[1]:prod[1]+'  ·  ৳'+prod[2]}
 }
 const game=offer(walker,clock);
 if(game)return game;
 return v?.type===3?{type:'taxi',v,label:'Science Lab  ·  ৳'+fare()}:null
}
function interact(){
 const action=streetAction();
 if(!action){toast('Go near a stall or rickshaw  ·  G for street events');return}
 if(action.type==='swan'){launchBoat();return}
 if(action.type==='moor'){moor();return}
 if(action.type==='game'){adventure(action.id);return}
 if(action.type==='bat'){batNow();return}
 if(action.type==='bridge'){crossBridge(action.side,action.z);return}
 if(action.type==='finish'){bridgeTour.progress=42;walkBridge(.01);return}
 if(action.type==='taxi'){streetRide(action.v);return}
 if(action.type==='exit'){swap();return}
 if(action.type==='peace'){calm(clock,point());return}
 let id=action.id,[,name,cost,info]=products[id];
 if(!owned[id]&&cash<cost){toast('Complete a bus stop to earn ৳100');return}
 if(!owned[id])cash-=cost;
 if(id<3){
  sprintMult=id===2?1.56:1.29;boostUntil=clock+120
 }else if(id===3)aura+=50;
 else{owned[id]=true;worn[id]=!worn[id];hero.wear(id,worn[id]);info=worn[id]?'Equipped':'Back in uniform'}
 audio.bell();toast(name+'  ·  '+info);
}
function adventure(k){
 open('');
 if(k==='weather'){
   sky(weather===2?(life.beforeStorm??0):2);toast(life.wet?'Rain mode  ·  Rickshaw fare ৳60':'Dry roads  ·  Rickshaw fare ৳30');return}
 closeGame();
 if(Object.prototype.hasOwnProperty.call(sports,k)){playGame(k);return}
 if(k==='lake'){visitPier();return}
 if(k==='one'||k==='four'){
   const dc=k==='four';dismissal(clock,dc);
   dc?walkTo(-8.32,dcZ,pi/2):walkTo(cityX,-8.32,0);camTilt=.043;
   toast((dc?'Dhaka College  ·  4 PM':'City College  ·  1 PM')+'  /  কলেজ ছুটি!');
 }else if(k==='clash'){
   clash(clock);
   if(drive&&!passenger&&dist(point(),{x:0,z:100})>23){
     let found=false;
     for(let x of [6.35,-6.16,1.74])for(let z of [83,80,78]){
       if(found||collision(x,z,pi))continue;
       chassis=motion();playerPos.set(x,0,z);speed=steer=0;camYaw=yaw=pi;camMode=0;
       syncRide();found=true;doors(false);door=0;clearRoute();dragUntil=0
     }
     if(!found)walkTo(4.1,89.5,pi+.055)
   }else if(!drive||passenger)walkTo(4.1,89.5,pi+.055);
   stationary=false;camTilt=drive?.21:.103;
   toast(drive?'Science Lab  ·  Dodge or blow the whistle':touch?'Use fist or kick':'J punch  ·  K kick  ·  E for peace',1900)
 }else if(k==='tea'){walkTo(cityX+5.54,-11.92,0);camTilt=.015}
 else if(k==='market'){walkTo(-13.365,115.94,.69);camTilt=.037}
 else if(k==='moto'){board(motorbike)}
 else if(k==='taxi'){
   const v=traffic.find(v=>v.type===3&&!v.controlled&&abs(v.z-24)<.1&&abs(v.x+9.54)<.1)||standRick;
   if(dist(v,places[5])<35&&!v.controlled){
     const free=traffic.find(o=>o.type===3&&abs(o.z)<40&&!o.controlled);
     if(free){streetRide(free);return}
   }
   streetRide(v)
 }else if(k==='rickshaw'){board(standRick)}
 else if(k==='newMarket'){walkTo(-12.1,marketZ-14.4,pi/2)}
 else if(k==='bridge'){
   walkTo(-stairX,bridges[0]-entry-1.48,pi);camTilt=-.154;
   toast(touch?'Push the stick up to climb  ·  Turn on the landing':'W to climb  ·  A / D to turn at the top',3600)
 }
 else if(k==='gate')home();
 else if(k==='view')viewpoint(13.84,-19.8,1.017,-.299,53,places[0].name)
}
// Run on the simulation clock so pauses, menus and hidden tabs don't eat the hints.
let nextTip=14,tipUntil=0,tipCount=0;
function streetTips(){
 const el=$('streetTip');
 if(boating()||match||result||!lobby?.tips||passenger||onBridge()||boarding||inClash(point())||$('toast').classList.contains('show')){
  el.hidden=true;return
 }
 if(clock>=tipUntil)el.hidden=true;
 if(clock<nextTip)return;
 const music=tipCount%2===1;
 if(music?lobby.playing&&lobby.sound:stage>=0||dist(point(),places[5])<45){
  tipCount++;nextTip=clock+28;return
 }
 tipCount++;tipUntil=clock+5.6;nextTip=clock+(tipCount===1?31:56);
 el.dataset.action=music?'music':'clash';
 icon(el,music?'music':'pin');
 text('streetTipCopy',music?(touch?'নস্টালজিক গান শুনতে Music-এ ট্যাপ করো।':'নস্টালজিক গান শুনতে Music-এ ক্লিক করো।'):'গ্যাঞ্জাম দেখতে সায়েন্স ল্যাবে যাও!');
 el.hidden=false
}
function streetUI(){
 const p=point(),action=streetAction(),n=floor(life.time);
 text('time',String(floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));
 text('wallet','৳'+cash);text('aura',aura.toLocaleString('en-US')+' AURA');
 const hp=drive&&!passenger&&!boating(),low=hp&&ride.hp<32;
 $('health').hidden=!hp;
 if(hp){text('health',ride.hp>0?'HP '+Math.ceil(ride.hp):'R  ·  Repair');$('health').classList.toggle('bad',low)}
 const weatherLabel=water(p)?'Waterlogged':outside(p)?'Rain':weather===4?'Winter fog':'';
 const label=inClash(p)?'Science Lab Clash':life.rush&&abs(life.rush.z-p.z)<57?'Rush hour':
  boostUntil>clock&&!drive?'Sprint +  '+Math.ceil(boostUntil-clock)+'s':weatherLabel;
 text('eventTag',label);$('eventTag').hidden=!label;
 $('talk').hidden=!action;$('context').classList.toggle('two',!!action);
 if(action)text('talk',(touch?'':'E   ·   ')+action.label);
 if(drive&&ride.hp<=0)text('health',touch?'Tap ↻':'R  ·  Repair');
 if(passenger){text('taskName','Passenger  ·  ৳'+passenger.cost);text('action','Get out')}
 if(action?.type==='stall'&&$('context').textContent==='Walk through the college gate')$('context').hidden=true;
 if(action?.type==='bridge'){
   text('context',touch?'Walk up with the joystick':'W  ·  Walk up the stairs');
   $('context').hidden=false
 }
 if(match||inClash(p)&&action?.type!=='bridge')$('context').hidden=true;
 streetTips();
}
const captions=[];
function bubbles(){
 const placed=[];
 for(const b of life.bubbles){
   const v=V(b.x,b.y,b.z).project(camera);
   if(abs(v.x)>.99||v.z<=-1||v.z>=1||v.y>.92||v.y<-.92)continue;
   const i=placed.length;
   if(!captions[i]){
    const el=document.createElement('div');
    $('dialogue').appendChild(el);captions.push(el)
   }
   const el=captions[i];
   el.hidden=false;
   const content=b.team+'\n'+b.line;
   if(el.textContent!==content){el.textContent=content;el.className=b.police?'cop':b.team==='City College'?'city':'dhaka'}
   const w=el.offsetWidth/2+5,h=el.offsetHeight+9;
   const x=clamp((v.x+1)*.5*innerWidth,w,innerWidth-w);
   let y=(1-v.y)*.5*innerHeight;
   for(const a of placed)if(abs(x-a.x)<a.w+w&&y>a.y-a.h&&y-h<a.y)y=a.y-a.h;
   y=max(y,h+5);
   el.style.left=x+'px';el.style.top=y+'px';
   placed.push({x,y,w,h})
 }
 for(let i=placed.length;i<captions.length;i++)captions[i].hidden=true
}
function updateStreet(){
 const p=point(),v=drive&&!passenger&&!boating()?ride:null;
 const actors=extras(clock,dt,p,v,{
   toast,slow(f){if(drive)speed*=f;else stagger=clock+.44},
   bonus(){aura+=2000;cash+=150;audio.bell();toast('Peacekeeper  ·  +2,000 AURA  /  +৳150',4600)}
 });
 residents(actors,life.bubbles,clock,p,match,drive||!!result||!!life.rush||!!arrivalLens||!!shopNear(p));
 if(!drive&&!match&&!bridgeTour&&!gripEdge&&(act('KeyK')?startKick(clock):act('KeyJ')&&startPunch(clock))){stationary=false;arrivalLens=0;heroYaw=camYaw}
 const hits=crowd(dt,p,drive,clock,fastMode(),actors,v,passenger||boating()||onBridge()||walker.y+jump>.74&&!drive?0:drive?speed:walk*(run?5.79:2.86),drive?yaw:camYaw,match?.kind);
 if(hits){
   if(drive){speed*=max(.58,1-.12*hits);ride.hp=max(0,ride.hp-min(hits*1.3,6))}
   else if(jump<.5)stagger=clock+.19;
   audio.bump()
 }
 fragments(dt,clock)
}
async function fullscreen(force=false){
 try{
   if(document.fullscreenElement&&!force){await document.exitFullscreen();return}
   if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   if(touch||force)await screen.orientation?.lock?.('landscape')
 }catch{if(force||touch)text('rotateHint','ফোনটা আড়াআড়ি করে ধরো।');else toast('Fullscreen unavailable')}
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
 footRide=gripEdge=footSpan=null;
 if(!drive)return;
 closeGame();
 if(passenger){passenger=null;waypoint=null;ride.unmanned=false}
 driver.group.visible=false;
 syncRide();bodyPose(motion());take(ride,false);
 if(boating()){
   Object.assign(ride,berth,{yaw:0});car.group.position.set(berth.x,level,berth.z);car.group.rotation.y=0;
   playerPos.copy(car.group.position)
 }
 drive=false;
 speed=steer=walk=jump=vz=0;gas=brake=false;
 doors(false);door=0;
 for(let d of car.doors)d.o.position.z=car.doorZ+d.s*.259;
 camMode=0;dragUntil=0;boarding=0
}
function board(v,quick=false){
 closeGame();
 bridgeTour=footSpan=null;
 if(!v)return;
 const resume=v===ride&&stage>=0;
 const savedPin=stage===-1?waypoint:null;
 if(drive&&ride!==v)leave();
 if(v.type===3&&!v.unmanned&&!v.controlled){dismount(v,clock);v.unmanned=true}
 arrivalLens=0;chassis=motion();ride=v;take(v);drive=true;lookZoom=1;
 yaw=v.yaw;playerPos.set(v.x,v.model.group.position.y,v.z);
 car=v.model;car.group.visible=true;syncRide();
 if(bus()){
  vehicle=v.idx;sequence=fleet[vehicle].stops;record=Number(get(recordKey()))||0;
  if(quick||(!resume&&autoRoute))resetTrip();
 }else {clearRoute();waypoint=savedPin}
 speed=steer=walk=jump=vz=0;camMode=touch&&v.type<=2?2:0;gas=brake=false;
 doors(false);door=0;stationary=camMode!==2;
 hero.group.visible=false;camYaw=yaw;camTilt=camMode===2?driverTilt(ride,passenger):.18;dragUntil=0;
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
 return {x:cityX-.36,z:-11.42}
}
let arrivalLens=0,arrivalName='';
function walkTo(x,z,a,quiet=false){
 closeGame();
 arrivalLens=0;
 bridgeTour=null;
 leave();clearRoute();autoRoute=true;
 const q=safeFoot(x,z);
 walker.set(q.x,0,q.z);walker.y=isPier(walker.x,walker.z)?.316:onSidewalk(walker)?.12:0;
 footRide=gripEdge=null;landing=airborne=0;lookZoom=1;walk=jump=vz=speed=steer=0;camYaw=heroYaw=a;camTilt=quiet?-.137:.066;camMode=0;
 stationary=quiet;dragUntil=0;hero.group.visible=true;hero.group.position.copy(walker);
 hero.group.rotation.y=heroYaw;hero.step(0,0);updateControls();updateTabs();clearKeys();tipsAt=clock
}
function home(){
 if(!ride){
  ride=depots[0];car=ride.model;playerPos.set(ride.x,0,ride.z);yaw=ride.yaw
 }
 walkTo(cityX-.36,-11.42,-.009,true);
}
// Frame street-level landmarks without the backpack covering the inscriptions.
// Walking or changing cameras returns to the normal view.
function viewpoint(x,z,yaw,tilt,fov,name){
 walkTo(x,z,yaw);camTilt=tilt;arrivalLens=fov;arrivalName=name
}
function visit(pin){
 const a=snap(pin),e=a.e,side=a.lane>0?1:-1;
 const q=e.at(a.t,side*(e.width+1.16));
 if(pin===places[0])home();
 else if(pin===places[15])viewpoint(-710.8,-34.4,pi-.34,-.124,49,pin.name);
 else if(pin===places[16])viewpoint(-690,73,-pi/2,-.459,72,pin.name);
 else if(pin===places[17])viewpoint(-636,-19,pi,-.315,61,pin.name);
 else if(pin===places[1])visitPier();
 else if(pin===places[4])viewpoint(12.6,arcadeZ,pi/2,-.245,49,pin.name);
 else if(pin===places[6])viewpoint(-101,-11.55,pi,-.229,49,pin.name);
 else if(pin===places[11])viewpoint(-12.13,pin.z,-pi/2,-.306,55,pin.name);
 else if(pin===places[13])viewpoint(11.92,pin.z,pi/2,-.124,27,pin.name);
 else if(pin===places[3]||pin===places[2])viewpoint(11.92,pin.z,pi/2,-.136,36,pin.name);
 else if(pin===places[14])viewpoint(duGate[0]-24,duGate[1]-16,-2.16,-.151,36,pin.name);
 else walkTo(q.x,q.z,e.angle+side*pi/2);
 open('');toast(pin.name);
}
function recover(){
 closeGame();
 if(boating()){moor();return}
 if(!drive){home();return}
 chassis=motion();repair(ride);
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
 closeGame();
 autoRoute=true;
 if(!drive||!bus())board(depots[vehicle],true);
 resetTrip();open('');toast('Stop at each yellow marker')
}
function setPin(pin){
 closeGame();
 if(boating())visitPier();
 autoRoute=false;clearRoute();waypoint=pin;doors(false);open('');
 toast(pin?'Route set  ·  '+pin.name:'Free roam')
}
function mission(){
 playStep();
 if(match)return;
 const p=point();
 if(passenger){$('context').hidden=true;return}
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
    doors(false);audio.bell();cash+=100;$('context').hidden=true;
    if(stage===2){
     let best=record===0||timer<record;
     if(best){record=timer;save(recordKey(),timer)}
     toast('Route complete  ·  '+fmt(timer)+(best?'  ·  New best!':''),4700);
     stage=-1;waypoint=null;started=false;passengers=0
    }else{
     let n=3;passengers+=n;
     toast('+'+n+' passengers  ·  '+passengers+' on board  ·  +৳100');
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
 if(boating()||!drive&&nearPier(p)){
   text('place','Dhanmondi Lake');text('taskName',boating()?'Swan boat':'Jetty');
   text('stage','');text('distance',boating()?round(dist(p,dock))+' m to jetty':'Swan boat');
   text('action',boating()?'Return to jetty':'Choose ride');
   $('context').hidden=$('turn').hidden=true;return
 }
 $('turn').hidden=$('turn').hidden||stationary;
 text('taskName',stage<0?(waypoint?'GPS route':'Free roam'):'Bus route');
 text('stage',stage<0?'':(stage+1)+' / 3');
 text('place',waypoint?.name||'Explore Dhaka');
 let d=waypoint?max(a.length,dist(p,waypoint)):0;
 text('distance',waypoint?round(d)+' m'+(stage>=0&&started?'   ·   '+fmt(timer):''):'Open city map');
 icon($('objective'),stage<0?(waypoint?'pin':'map'):'flag');
 if(onBridge()){
    const z=footSpan?.centre??bridgeTour.z;
    text('taskName',z===bridges[0]?'Science Lab':'Mirpur Road');text('place','Footbridge');
    text('distance',bridgeTour?'Auto-cross':footSpan.stairs?'Stairs':abs(walker.x)>10.5?'Turn on the landing':'Above Mirpur Road');
    text('stage','');text('action','On foot');$('context').hidden=$('turn').hidden=true;return
 }
 if(!drive){
   let nearby=closest(walker),inside=inCampus(walker.x,walker.z),msg='';
   let label=nearby?.name;
   if(nearby?.type===2)label=nearby.name+' bus';
   if(nearby)msg=(touch?'Choose ride':'F  ·  Choose ride')+'  ·  '+label;
   else if(inside)msg=walker.z< -56?'Room 101   ·   Physics':walker.z< -31?'DCC   ·   Courtyard':'Dhaka City College   ·   Main hall';
   else if(walker.z< -9&&walker.z> -18&&abs(walker.x-cityX)<5)msg='Walk through the college gate';
   $('context').hidden=!msg;
   text('context',msg);
   if(!waypoint){
    text('taskName',inside?'On campus':'On foot');text('stage','');
    text('place',inside?roadAt(walker.x,walker.z):nearby?nearby.name:districtName(walker.x,walker.z));
    text('distance',inside?'Open city map':nearby?'Choose ride  ·  '+(touch?'Tap':'F'):'Explore the city');
   }
   if(!waypoint&&walker.z< -9&&walker.z>= -16&&abs(walker.x-cityX)<5&&cos(camYaw)>.35){
     text('place','Dhaka City College');
     text('distance',touch?'Walk through the gate':'W  ·  Walk into campus')
   }
   if(!waypoint&&abs(walker.x-cityX)<34&&walker.z< -9&&walker.z> -17&&cos(camYaw)<-.63)text('place','Popular Medical');
   if(!waypoint&&arrivalLens)text('place',arrivalName);
   if(!waypoint&&roadAt(walker.x,walker.z)==='Happy Arcade')text('place','Happy Arcade • Udvash');
   text('action','Choose ride')
 }else if(!bus()){
   $('context').hidden=true;if(!waypoint){text('place',ride.name);text('taskName','Free roam')}
 }
}
function updateControls(){
 $('dash').hidden=!drive;$('context').hidden=true;
 text('movement',drive?'Drive':'Walk');text('action',drive?'Get out':'Choose ride');$('doorBtn').hidden=!(drive&&bus());
 icon(document.querySelector('[data-act="KeyF"]'),drive?'step':'bus');
 $('hud').classList.toggle('boating',boating());
 $('hud').classList.toggle('driving',drive);setGear('D');cancelPunch();releasePad();
 text('recover',boating()?'Return to jetty':drive?'Recover vehicle':'Return to gate');lastNavigation=-1;
}
function swap(){
 if(boating()){moor();return}
 if(footSpan){toast('Walk down to street level to choose a ride');return}
 if(bridgeTour||boarding>0)return;
 if(drive){
   if(passenger)speed=0;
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
   showRides()
 }
}
function blocked(x,z,r,moving=true){
 if(solid(x,z,r,moving))return true;
 if(!moving)return false;
 const courtyard=inCampus(x,z)||x<0&&x> -182&&abs(z-dcZ)<72||x<0&&x> -130&&abs(z-ttcZ)<43||x<0&&x> -105&&abs(z-marketZ)<88;
 const q=snap({x,z});
 if(isPier(x,z,-.13))return false;
 if(inLake(x,z)||!courtyard&&q.d>q.e.width+19&&!onBank(x,z))return true;
 for(let a of traffic){
   if(a.controlled||abs(a.x-x)>8||abs(a.z-z)>8)continue;
   if(gap(a,{x,z})<r)return true
 }
 return false;
}
function clearKeys(){releasePad();cancelPunch();for(let k in key)key[k]=false;for(let k in pressed)pressed[k]=false;mouse=false;lookBack=false;all('#pads button').forEach(b=>b.classList.remove('active'))}
function open(panel){
 menu=panel;clearKeys();audio.quiet(!!menu);
 $('overlay').hidden=!menu;$('hud').hidden=!!menu;
 $('life').hidden=menu!=='life';$('chooseRide').hidden=menu!=='rides';
 if(menu==='life'){
   records();
   text('weatherName',life.wet?'Clear skies':'Rain mode');
   text('price','৳'+fare()+'  ·  Sit in the back');
   text('balance','৳'+cash+'   /   '+aura.toLocaleString('en-US')+' AURA')
 }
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
  all('#places button').forEach((b,i)=>b.classList.toggle('active',waypoint===places[mapOrder[i]]));
 }
 if(menu){$(menu==='pause'?'menu':menu==='life'?'life':menu==='rides'?'chooseRide':'mapView').scrollTop=0}
 else{canvas.focus({preventScroll:true});last=performance.now();lastNavigation=-1}
}
function setScale(v){
 scale=v;resize(v);
}
const fastMode=()=>quality===1||quality===2||quality===0&&(touch||scale<.78);
function setQuality(v){
 quality=v;lobby.chooseTier(v);
 avg=.027;lastTune=frame;
 setScale([touch?.77:1,software?.78:.665,.85,1][v]);
 [...$('quality').children].forEach((b,i)=>b.classList.toggle('selected',i===v))
}
function sky(i,storm=false){
 if((storm||i===2)&&weather!==2)life.beforeStorm=weather;
 life.wet=i===2;U.rain.value=+life.wet;
 life.nextStorm=i===4?Infinity:clock+124;life.clearAt=storm?clock+48:0;
 [...$('lights').children].forEach((el,n)=>el.classList.toggle('selected',i===n));
 weather=i;lighting(weather);if(!fastMode())captureEnv(point());
 icon($('clock'),['sun','sun','fog','moon','winter'][i]);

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
 if(k==='KeyG'){open(menu==='life'?'':'life');return}
 if(k==='KeyM'){open(menu==='map'?'':'map');return}
 if(menu==='rides'){
   if(k==='KeyF'||k==='Enter')rideChoices[0]?.click();
   else if(/^(Digit|Numpad)[1-9]$/.test(k))rideChoices[+k.slice(-1)-1]?.click();
   return
 }
 if(menu)return;
 if(k==='KeyN'){lobby.toggleMusic();toast(lobby.playing?$('musicTitle').textContent:'Music paused',1400);return}
 if(k==='KeyB'){
   lobby.setSound(!lobby.sound);
   if(audio.sound)audio.ring();
   toast(lobby.sound?'Sound on':'Sound off',1250);return
 }
 if(match?.kind==='cricket'&&(k==='Space'||k==='KeyJ')){batNow();return}
 if(match?.kind==='cricket'&&(k==='KeyC'||k==='KeyF'))return;
 if(k==='KeyE'){interact();return}
 if(k==='KeyF'){swap();return}
 if(/^(Digit|Numpad)[1-7]$/.test(k)){selectBus(Number(k.at(-1))-1);return}
 if(k==='KeyO'&&drive&&bus()&&!boarding){
  if(abs(speed)>.67){toast('Stop the bus to use the door');return}
  speed=0;doors(!doorTarget);return
 }
 if(k==='KeyH'){if(drive&&(ride.type===3||boating()))audio.ring();else audio.horn()}
 if(k==='KeyC'){
   if(arrivalLens){arrivalLens=0;return}
   camMode=(camMode+1)%(drive?3:2);stationary=false;
   camTilt=camMode===1&&drive?.332:camMode===0?(drive?.178:.138):drive?driverTilt(ride,passenger):.03;
   if(drive)camYaw=yaw;
   toast((drive?['Chase camera','High camera','Driver view']:['Third person','First person'])[camMode],1100)
 }
 if(k==='KeyR'){
   if(boating()){moor();return}
   if(passenger){swap();return}
   recover();toast(drive?'Repaired  ·  Back on the road':'Dhaka City College');
   if(stage>=0&&started){timer+=5;toast("Recovered  ·  +5 seconds")}
 }
 if(k==='Space'&&!(match&&clock<match.start)&&!drive&&!onBridge()&&jump===0&&!gripEdge){vz=5.18;takeoff=walker.y;footRide=null}
}
function setup(){
 bindPads(()=>speed,toast);steeringUI(save,get);
 $('streetTip').onclick=()=>{
  if(menu||$('streetTip').hidden)return;
  $('streetTip').hidden=true;
  if($('streetTip').dataset.action==='music')pulse('KeyN');
  else adventure('clash');
  canvas.focus({preventScroll:true})
 };
 $('menuMusic').onclick=lobby.toggleMusic;$('nextTrack').onclick=()=>lobby.play(1);
 $('toLobby').onclick=()=>{open('pause');menu='lobby';lobby.show()};
 lobby.syncSound=on=>{audio.enable(on);audio.quiet(!!menu)};
 lobby.notice=toast;

 $('map').onclick=e=>{
   const r=$('map').getBoundingClientRect(),p=mapTap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
   if(mapVisit)visit(p);else setPin(p)
 };
 $('visit').onclick=()=>{mapVisit=true;open('map')};
 $('gps').onclick=()=>{mapVisit=false;open('map')};
 $('zoom').onclick=()=>{toggleZoom();open('map')};
 $('context').onclick=()=>{if(!drive&&!entrance(walker)&&!onBridge())swap()};
 $('engine').textContent=software?'Compatibility graphics':'WebGL 2 graphics';
 if(location.protocol==='file:')$('download').hidden=true;
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('menuFull').hidden=!document.fullscreenEnabled;
 $('menuFull').onclick=$('full').onclick=()=>fullscreen();$('rotate').onclick=()=>fullscreen(true);
 $('events').onclick=$('menuLife').onclick=()=>open('life');
 $('talk').onclick=()=>pulse('KeyE');
 $('stopMatch').onclick=()=>{closeGame();canvas.focus({preventScroll:true})};
 $('replay').onclick=()=>{if(result)adventure(result.kind)};
 all('[data-trip]').forEach(b=>b.onclick=()=>adventure(b.dataset.trip));
 $('playSound').onclick=()=>{open('');if(!audio.sound)pulse('KeyB');else audio.ring()};
 $('audio').onclick=()=>pulse('KeyB');$('pause').onclick=()=>open('pause');
 $('menuMap').onclick=$('radar').onclick=$('objective').onclick=()=>open('map');
 $('start').onclick=beginTour;$('free').onclick=()=>setPin(null);
 $('recover').onclick=()=>{open('');pulse('KeyR')};
 $('home').onclick=()=>{home();open('');toast('Dhaka City College')};
 all('.close').forEach(b=>b.onclick=()=>open(''));
 $('overlay').onclick=e=>{if(e.target===$('overlay'))open('')};
 options('garage',fleet.map(l=>l.name),i=>{selectBus(i);open('')},vehicle);
 $('doorBtn').onclick=()=>pulse('KeyO');
 fleet.slice(0,4).forEach((l,i)=>{
  const b=document.createElement('button');b.innerHTML='<span>'+(i+1)+'</span>'+l.name;
  b.setAttribute('aria-label','Drive '+l.long+' bus');b.title=l.long+' ('+(i+1)+')';
  b.onclick=()=>{selectBus(i);canvas.focus({preventScroll:true})};$('busBar').appendChild(b)
 });
 options('lights',modes.map(a=>a[0]),sky,0);

 options('quality',['Auto','Low','Medium','High'],setQuality,quality);
 for(const [i,id] of mapOrder.entries()){
  const l=places[id];
  let b=document.createElement('button');b.innerHTML='<b style="background:'+l.color+'">'+(i+1)+'</b>'+l.name;
  b.onclick=()=>mapVisit?visit(l):setPin(l);$('places').appendChild(b)
 }
 addEventListener('keydown',e=>{
   if(menu==='lobby'||e.ctrlKey||e.altKey||e.metaKey)return;
   let k=aliases[e.code]||e.code;
   if(menu==='rides'&&(k==='KeyF'||/^(Digit|Numpad)[1-9]$/.test(k))){
     e.preventDefault();if(!e.repeat)pulse(k);return
   }
   if(menu&&!['Escape','KeyP','KeyG','KeyM'].includes(k))return;
   if(k==='Space'&&e.target.tagName==='BUTTON'&&menu)return;
   if(['KeyW','KeyS','KeyA','KeyD','Space','KeyF','KeyG','KeyE','KeyR','KeyC','KeyM'].includes(k))e.preventDefault();
   if(e.repeat)return;
   key[k]=true;pressed[k]=true;pulse(k)
 });
 addEventListener('keyup',e=>{key[aliases[e.code]||e.code]=false});
 addEventListener('blur',()=>{clearKeys();if((started&&speed>1||match)&&!menu)open('pause')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!menu&&!stationary)open('pause')});
 addEventListener('resize',()=>{setScale(scale);if(menu==='map')open('map')});
 let mx=0,my=0,click=null;
 const fingers=new Map();
 const zoomBy=k=>{arrivalLens=0;lookZoom=clamp(lookZoom*k,drive?.65:.48,1.68)};
 const spread=()=>{
   const [a,b]=fingers.values();
   return max(12,hypot(a.x-b.x,a.y-b.y))
 };
 canvas.onpointerdown=e=>{
  if(match?.kind==='cricket'){batNow();return}
  if(fingers.size>=2)return;
  click=e.pointerType==='mouse'&&e.button===0?[e.clientX,e.clientY]:null;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  canvas.setPointerCapture(e.pointerId);mouse=e.pointerId;mx=e.clientX;my=e.clientY;
  if(!menu&&stationary){if(drive)camYaw=yaw+introYaw;stationary=false;}
 };
 canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;
  const r=fingers.size===2?spread():0;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(r){zoomBy(r/spread());dragUntil=clock+1.6;return}
  if(mouse!==e.pointerId)return;
  camYaw-=(e.clientX-mx)*.0054*controls.look;camTilt=clamp(camTilt+(e.clientY-my)*.0035*controls.look,drive&&camMode<2?-.074:-.95,1.18);
  mx=e.clientX;my=e.clientY;dragUntil=clock+1.6;
 };
 canvas.onpointerup=e=>{
  if(click&&!menu&&!drive&&hypot(e.clientX-click[0],e.clientY-click[1])<5)pressed.KeyJ=true;
  click=null
 };
 canvas.onlostpointercapture=e=>{
  fingers.delete(e.pointerId);mouse=false;
  for(let [id,p] of fingers){mx=p.x;my=p.y;mouse=id}
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{
   if(menu)return;e.preventDefault();
   zoomBy(Math.exp(e.deltaY*.0009));
 };
 all('[data-key],[data-act]').forEach(b=>{
  let k=b.dataset.key||b.dataset.act;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key[k]=true;pressed[k]=true;b.classList.add('active');pulse(k)};
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>{key[k]=false;b.classList.remove('active')}
 })
}
function onSidewalk(p){
 const nearest=snap(p);return nearest.d>nearest.e.width;
}
// Static world and traffic use the same oriented hull for placement and motion.
function contacts(x,z,a){
 const range=ride.len*.54+ride.width*.32;
 let best=null;
 function test(o){
   let hit=contact(ride,x,z,a,o);
   if(hit&&(!best||hit.depth>best.depth))best=hit
 }
 for(const o of traffic)if(o!==ride&&abs(o.x-x)<range+6&&abs(o.z-z)<range+6)test(o);
 const cells=nearby(x,z);
 for(const o of cells)test(o);
 if(ride.len>5)for(const side of [-1,1]){
   const rest=nearby(x+sin(a)*side*3.55,z+cos(a)*side*3.55);
   if(rest!==cells)for(const o of rest)test(o)
 }
 if(z<-9&&z>-38&&abs(x-cityX)<11)test({x:cityX,z:-23,w:4.21,d:6.15,c:1,s:0});
 const q=snap({x,z});
 if(q.d>q.e.width+16||inLake(x,z)){
   const len=max(.01,q.d);
   best={nx:(q.x-x)/len,nz:(q.z-z)/len,depth:.02,hx:0,hz:-ride.len*.44,x,z}
 }
 return best
}
function collision(x,z,a){return !!contacts(x,z,a)}
let chassis=motion(),airborne=0,landing=0,lookZoom=1;
function bodyPose(d){
 const body=car.bodyModel;
 body.rotation.order='YXZ';
 body.rotation.z=d.roll;body.rotation.x=d.pitch;
 body.position.y=d.heave;
 for(let t of car.tires){
   t.restY??=t.hub.position.y;
   const axle=t.hub.position;
   axle.y=t.restY+clamp((d===chassis?(t.ground??0)-d.ground:0)-d.heave+d.pitch*t.z-d.roll*axle.x,-.16,.16)
 }
}
function advance(p,step,A,W,hand){
 const flood=water(p),road=snap(p),pavement=road.d>road.e.width;
 if((W||hand)&&!boarding&&doorTarget)doors(false);
 let d=chassis;
 d.speed=speed;
 if(boarding>0||door>.08||ride.hp<=0){
   d.speed=d.side=d.rate=0;W=0;hand=true
 }
 const s=sin(yaw),c=cos(yaw);
 // Avoid querying four lanes per substep when the complete car is on asphalt.
 const flat=road.d+hypot(ride.width,ride.len)*.5+.2<road.e.width;
 terrain(d,car.tires,flat?()=>0:(x,z)=>{
   const q=snap({x:p.x+x*c+z*s,z:p.z-x*s+z*c});
   return .113*clamp(.5+(q.d-q.e.width)*3.46)
 });
 integrate(d,ride,step,A,W,hand,weather===2,flood,passengers,pavement);
 steer=d.steer;gas=!!W&&!d.braking;brake=d.braking;
 let next=yaw+step*d.rate;
 let x=p.x+step*(-sin(next)*d.speed+cos(next)*d.side);
 let z=p.z+step*(-cos(next)*d.speed-sin(next)*d.side);
 let h=contacts(x,z,next);
 if(h){
   const strike=impulse(d,ride,next,h,passengers);
   if(h.closing>3.65&&clock-damageAt>.58){
     crash(ride,speed,clock,h,strike);
     damageAt=clock;
     toast(ride.hp<=0?'Wrecked  ·  Repair with R':'Crash  ·  '+Math.ceil(ride.hp)+' HP',1700)
   }
   // Keep the component sliding along the wall. Reject turns into a second obstacle.
   x+=h.nx*(h.depth+.003);z+=h.nz*(h.depth+.003);
   if(h.depth>.63||contacts(x,z,next)){d.rate*=.44;x=p.x;z=p.z;next=yaw}
 }
 p.x=x;p.z=z;yaw=next;speed=d.speed;
 p.y=damp(p.y,d.ground,18,step);
}

let takeoff=0,footRide=null,gripEdge=null;
const localRides=[];
function probeFeet(x,z,feet,forward){
 const span=bridgeStep(footSpan,x,z);
 if(span===false)return null;
 if(span&&(footSpan||feet<.6))return {h:span.h,span};
 const pier=isPier(x,z,-.13);
 if(!pier&&inLake(x,z))return null;
 const q=snap({x,z}),curb=pier?.316:q.d>q.e.width?.121:0;
 if(q.d>q.e.width+19&&!pier&&!onBank(x,z)&&!inCampus(x,z)&&
   !(x<0&&(x> -182&&abs(z-dcZ)<72||x> -130&&abs(z-ttcZ)<43||x> -105&&abs(z-marketZ)<88)))return null;
 const catchable=forward&&!match&&jump>.61&&feet-takeoff>.61&&vz>=-1.6;
 const stepUp=jump>.01?.055:.245,limit=feet+(catchable?2.2:stepUp);
 const obstacle=solid(x,z,.287);
 if(obstacle&&solid(x,z,.287,false))return null;
 let h=curb,vehicle=null;
 if(!match&&!pier&&(obstacle||feet>.235)){
   const surface=topAt(x,z,limit,obstacle?.355:.115);
   if(obstacle&&!surface)return null;
   h=max(h,surface)
 }else if(obstacle)return null;
 for(const v of localRides){
   if(gap(v,{x,z})>.289)continue;
   const roof=roofOf(v,x,z);
   if(roof>limit||match)return null;
   if(roof>h){vehicle=v;h=roof}
 }
 if(h>feet+stepUp+.001&&(!catchable||vehicle&&abs(vehicle.vel)>1.7)&&h>.33)return null;
 return {h,vehicle,grab:h>max(feet+stepUp+.001,.33)}
}
function climbStep(step,p){
 const g=gripEdge;
 g.age+=step;
 const u=clamp(g.age/g.duration),a=u*u*(3-2*u);
 const x=g.x+(g.vehicle?g.vehicle.x-g.vx:0),z=g.z+(g.vehicle?g.vehicle.z-g.vz:0);
 p.x=mix(g.sx,x,a);p.z=mix(g.sz,z,a);
 p.y=mix(g.start,g.h,1-(1-u)**2)+sin(pi*u)*.072;
 if(u===1){gripEdge=null;footRide=g.vehicle;landing=.72;audio.step(true)}
}
function moveFeet(p,dx,dz,step){
 if(gripEdge){climbStep(step,p);return}
 const feet=p.y+jump;
 let support;
 function go(x,z){
   let hit=probeFeet(x,z,feet,true);
   if(!hit)return;
   if(hit.grab){
     // Pull over the lip only when there is a second contact on top.
     const scale=.47/(hypot(dx,dz)||1),tx=x+dx*scale,tz=z+dz*scale;
     const land=probeFeet(tx,tz,feet,true);
     if(!land||abs(land.h-hit.h)>.32)return;
     const v=land.vehicle;
     gripEdge={age:0,sx:p.x,sz:p.z,x:tx,z:tz,start:feet,h:land.h,
       duration:.16+.17*(land.h-feet),vehicle:v,vx:v?.x,vz:v?.z};
     footRide=null;vz=jump=walk=0;climbStep(step,p);return
   }
   p.x=x;p.z=z;support=hit
 }
 if(dx)go(p.x+dx,p.z);
 if(dz&&!gripEdge)go(p.x,p.z+dz);
 if(gripEdge)return;
 support??=probeFeet(p.x,p.z,feet,false);
 footSpan=support?.span||null;
 const base=support?.h??(isPier(p.x,p.z)?.316:onSidewalk(p)?.121:0);
 const standing=jump===0&&vz===0&&feet-base<=.245;
 airborne=jump;
 vz-=step*10.8;
 jump=standing?0:max(0,feet+step*vz-base);
 p.y=base;
 footRide=jump===0?support?.vehicle:null;
 if(jump===0){
   if(airborne>0&&vz<-1){landing=min(1,-vz*.27);audio.step(true)}
   vz=0
 }else if(!airborne&&vz<0)takeoff=feet
}
function physics(step){
 if(match&&(match.kind==='cricket'||clock<match.start||match.arrival))return;
 let A=+act('KeyA')-act('KeyD'),W=+act('KeyW')-act('KeyS'),hand=act('Space');
 const stick=hypot(pad.x,pad.y);
 if(drive){
  [A,W,hand]=drivingInput(A,W,hand,!!act('PedalBrake'),!!act('PedalGas'));
  A=steerAxis(step,A,act('SteerL'),act('SteerR'));
 }else if(!drive&&stick>.01)W=stick;
 let p=point();
 if(A||W||hand||drive)arrivalLens=0;
 if(A||W){if(stationary){stationary=false;dragUntil=0;if(drive)camYaw=yaw+introYaw}if(drive&&stage>=0)started=true}
 if(bridgeTour)walkBridge(step);
 else if(passenger)chauffeur(step);
 else if(boating()){
   yaw=paddle(waterMotion,p,yaw,clock,step,A,W,hand);
   speed=waterMotion.surge;steer=A;gas=!!W;brake=hand;
   chassis.pitch=waterMotion.pitch;chassis.roll=waterMotion.roll;
   car.pedals.rotation.x=waterMotion.phase
 }
 else if(drive)advance(p,step,A,W,hand);
 else{
   camYaw+=A*step*2.42;
   const face=stick>.01?camYaw+Math.atan2(-pad.x,pad.y):camYaw;
   if(A||W)heroYaw+=angle(face-heroYaw)*(1-Math.exp(-17*step));
   if(W&&!mouse&&clock>dragUntil){
     const incline=footSpan?.stairs?cos(camYaw)*Math.sign(p.x):0;
     camTilt=damp(camTilt,.108-.315*incline,4.5,step)
   }
   run=!!(act('ShiftLeft')||act('ShiftRight')||stick>.83);
   walk=damp(walk,W,jump>.01?3:W?9.8:13.5,step);
   let pace=walk*(run?5.79*(clock<boostUntil?sprintMult:1):2.86)*(water(p)?.55:outside(p)?.75:1)*(clock<stagger?.33:1);
   if(footSpan?.stairs)pace*=.69;
   let dx=-sin(heroYaw)*step*pace,dz=-cos(heroYaw)*step*pace;
   const x0=p.x,z0=p.z;
   moveFeet(p,dx,dz,step);
   const travel=footSpan?hypot(p.x-x0,p.z-z0):abs(pace)*step;
   walkTime+=Math.sign(walk)*travel*(footSpan?.stairs?(run?3.48:5.2):run?2.06:3.67);
   if(floor(walkTime/pi)!==prevPace){prevPace=floor(walkTime/pi);if(jump<.01)audio.step(run)}
   landing=max(0,landing-step*3.65);
 }
 if(drive)syncRide()
}
// Tyre contacts still run at 100 Hz. Step the traffic network once per frame
// with a bounded catch-up step instead of scanning the city at every tyre step.
function simulateWorld(elapsed){
 localRides.length=0;
 if(!drive&&!bridgeTour)for(const v of traffic){
   if(!v.controlled&&abs(v.x-walker.x)<10&&abs(v.z-walker.z)<10)localRides.push(v)
 }
 const steps=max(1,Math.ceil(elapsed*100));
 for(let i=0;i<steps;i++)physics(elapsed/steps);
 const platform=drive||bridgeTour?null:footRide;
 const anchor=platform&&{x:platform.x,z:platform.z,yaw:platform.yaw};
 const ticks=max(1,Math.ceil(elapsed*24));
 for(let i=0;i<ticks;i++)animateTraffic(elapsed/ticks,clock-elapsed+(i+1)*elapsed/ticks,point(),ride,drive||platform||onBridge()?null:walker,fastMode(),trafficStop(clock),weather===2);
 if(platform&&hypot(anchor.x-platform.x,anchor.z-platform.z)<2)carry(walker,platform,anchor)
}
function cameraUpdate(){
 let p=point();
 const viewing=!drive&&arrivalLens;
 const fov=viewing?min(85,max(arrivalLens,arrivalLens/max(.46,camera.aspect)*1.25)):max(!drive?stationary?68:63:camMode===2?68:54,camera.aspect<.9?min(85,57+(.96-camera.aspect)*61):54)+abs(speed)*.194;
 if(abs(fov-camera.fov)>.016){camera.fov=fov;camera.updateProjectionMatrix()}
 if(!drive){
  hero.group.visible=camMode===0&&!viewing;hero.group.position.copy(walker);hero.group.rotation.set(0,heroYaw,0,"YXZ");
  hero.group.position.y+=max(0,jump-1.24);
  hero.step(walkTime,abs(walk),run&&abs(walk)>.15?1:0,min(1.24,jump),clock,landing);
  if(footSpan?.stairs||bridgeTour&&p.y<deckHeight){
    // The controller follows a smooth slope. Lift the soles to mid-tread
    // and bend the recovering knee to clear the next riser.
    hero.group.position.y+=max(0,min(rise*.52,p.y-.121,deckHeight-p.y));
    const lift=abs(walk)*max(0,cos(heroYaw)*Math.sign(p.x)*Math.sign(walk));
    hero.body.rotation.x-=lift*.064;
    for(const {s,thigh,calf} of hero.limbs){
      const flex=lift*(.14+.34*max(0,s*sin(walkTime+.36)));
      thigh.rotation.x+=flex;calf.rotation.x-=flex*1.21
    }
  }
  if(gripEdge){
    const u=gripEdge.age/gripEdge.duration;
    hero.body.rotation.x=-.29*sin(pi*u);
    for(const limb of hero.limbs){
      limb.arm.rotation.x=2.44*(1-u);limb.forearm.rotation.x=.81*sin(pi*u);
      limb.thigh.rotation.x=(limb.s>0?1.24:.48)*sin(pi*u);
      limb.calf.rotation.x=-1.27*sin(pi*u)
    }
  }else heroStrike(hero,clock)
 }else if(boating()){
  hero.group.visible=camMode!==2;
  hero.group.position.set(-.39,-.254,.286).applyEuler(car.bodyModel.rotation).applyAxisAngle(up,yaw).add(p);
  hero.group.rotation.set(chassis.pitch,yaw,chassis.roll,'YXZ');hero.sit();
  for(const {s,thigh,calf,arm,forearm} of hero.limbs){
   thigh.rotation.x=1.38+.26*s*sin(waterMotion.phase);
   calf.rotation.x=-1.25+.38*s*cos(waterMotion.phase);
   arm.rotation.x=.25;forearm.rotation.x=.96
  }
 }else if(ride.type===3||ride.type===4){
  hero.group.visible=camMode!==2;
  let shift=passenger?.606:ride.type===4?.128:-.117;
  hero.group.position.set(p.x+shift*sin(yaw),p.y,p.z+shift*cos(yaw));
  hero.group.rotation.set(ride.type===4?chassis.pitch:0,yaw,chassis.roll,'YXZ');
  hero.group.position.y+=chassis.heave;
  walkTime+=speed*dt*2.83;
  if(passenger){placeDriver(ride,walkTime);hero.sit()}
  else if(ride.type===4)hero.sit(true);
  else hero.pedal(walkTime);
  prevPace=floor(walkTime/pi)
 }
 if(drive&&!mouse&&clock>dragUntil&&!stationary&&abs(speed)>.13){
  camYaw+=angle(yaw-camYaw)*(1-Math.exp(-(camMode===2?22:6.4)*dt));
  camTilt=damp(camTilt,camMode===1?.332:camMode===2?driverTilt(ride,passenger):.199,4,dt)
 }
 let back=act('KeyV')?pi:0;
 let az=camYaw+back,tilt=camTilt;
 if(drive&&stationary){
   az=yaw+introYaw+back+.091*max(0,1.22-camera.aspect);tilt=.149;
 }
 if(!drive&&stationary&&camera.aspect<.91)tilt=-.155;
 let dx=sin(az),dz=cos(az);
 const first=drive?camMode===2:camMode===1||viewing;
 if(first){
  camera.position.copy(p);
  if(drive){
    let pivot=back?ride.len/2+.22:passenger?.785:ride.offset,seat=passenger?.204:ride.seat;
    camera.position.x+=sin(yaw)*pivot+cos(yaw)*seat;camera.position.z+=cos(yaw)*pivot-sin(yaw)*seat;
    az=yaw+back+clamp(angle(camYaw-yaw),-1.24,1.24);
    tilt=clamp(tilt,-.38,.38)
  }
  camera.position.y+=drive?(passenger?1.54:ride.eye):1.611+jump+.026*abs(walk)*sin(walkTime*2)
 }else{
  let distance=drive?(camMode===1?14.71:stationary?12.71:11.65)*(bus()?1:ride.type===0?.674:.525):stationary?3.59:3.27;
  if(boating())distance=camMode===1?10.5:6.74;
  if(onBridge())distance=2.45;
  if(camera.aspect<.8&&drive)distance*=1.15;
  distance*=lookZoom;
  if(!drive&&tilt<-.19&&abs(walk)<.01)distance+=clamp((-tilt-.19)*13.8,0,2.7);
  let h=drive?(bus()?camMode===1?2.15:stationary?2.61:2.79:1.55):stationary?1.654:1.312+jump*.65;
  let ex=distance*cos(tilt),ey=distance*sin(tilt);
  for(let i=.5;i<ex;i+=.27){
    if(!boating()&&!onBridge()&&blocked(p.x+i*dx,p.z+i*dz,.185,false)){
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
      const height=[1.54,1.94,3.34,1.85,1.1][v.type];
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
  // Stepping down looks back toward the deck. Lift the trailing camera
  // over higher treads, and keep it below the covered bridge roof.
  if(onBridge()){
    const centre=footSpan?.centre??bridgeTour.z;
    const behind=abs(p.z+dz*ex-centre);
    if(abs(p.x)>10&&behind<abs(p.z-centre))ey=max(ey,heightAt(behind)-p.y+.76-h);
    if(centre===bridges[0]&&behind<1.93)ey=min(ey,8.13-p.y-h);
    tilt=Math.atan2(ey,ex)
  }
  camera.position.set(p.x+dx*ex,max(.42,p.y+h+ey),p.z+dz*ex);
 }
 if(drive&&!passenger){
    const f=camMode===2?1:.26;
    camera.position.y+=chassis.heave*f;
    tilt-=chassis.pitch*f*.66;
 }else if(!drive)camera.position.y-=.081*sin(pi*landing);
 if(damageAt+.46>clock){
    const k=1-(clock-damageAt)/.46;
    camera.position.y+=sin(clock*69)*.14*k;camera.position.x+=cos(clock*41)*.103*k
 }
 camera.rotation.order='YXZ';camera.rotation.set(-tilt,az,drive&&!passenger?chassis.roll*(first?.37:.065):0,'YXZ');
 if(drive&&stationary&&camera.aspect>=1.22)camera.rotation.y=az+.074;
 if(!drive&&stationary&&camera.aspect>1.2)camera.rotation.y=az-.032;
 if(match?.kind==='cricket'){
   // Look down the pitch past the student's right shoulder.
   camera.position.set(cityX+.38,2.01,-32.58);
   camera.rotation.set(-.194,.074,0,'YXZ')
 }
 camera.updateMatrixWorld()
}
function visuals(){
 let p=point();
 if(drive){
 syncRide();
 car.bodyModel.visible=boating()||camMode!==2||!!passenger&&!act('KeyV');
 door=damp(door,doorTarget,7.4,dt);
 for(let {o,s} of car.doors)o.position.z=car.doorZ+s*(.259+.455*door);
 if(car.brakes)car.brakes.visible=brake&&drive;bodyPose(chassis);
 for(let t of car.tires){
  t.o.rotation.x-=speed*dt/(car.radius||.482)*t.i;
  if(t.z<0)t.hub.rotation.y=(t.i<0?pi:0)+chassis.delta
 }
 U.hd.value.set(-sin(yaw),0,-cos(yaw));U.head.value.copy(playerPos).addScaledVector(U.hd.value,ride.len*.39);
 }
 if(!drive||boating())U.head.value.set(0,-100,0);
 dockside(p,clock,boating());
 if(boating())U.wake.value.set(p.x,p.z,yaw,min(1,abs(speed)*.53));
 else U.wake.value.set(berth.x,berth.z,0,0);
 U.time.value=clock;platform(boarding,playerPos,yaw,stage===2,car.doorZ);
 updateStreet();cameraUpdate();sportPose(match,clock,hero);bubbles();
 marker(waypoint,p,clock);
 tracks(drive&&!passenger&&!boating()?ride:null,chassis,p,yaw,clock,outside(p),fastMode());
 animateGates(p,dt,life.rush);seeBlocks(p,fastMode());setShadows(p);
 monsoon(scene,camera,U,clock,dt,fastMode(),hero.group,drive&&(ride.type<=2||boating()||!!passenger),peopleInView());
 drawCrowd(camera,clock,dt,fastMode(),weather===2,drive&&camMode===2);
 if(drive&&!boating())updateCab(ride,camMode===2&&!passenger&&!act('KeyV'),steer,speed,chassis,clock,dt,outside(p),fastMode());
 render(!fastMode(),p);
 if(drive)gauge(speed*3.6,brake,ride.type===3||boating()?null:chassis.gear);
 if(drive&&(touch||innerWidth<761))text('gear',pad.gear);
 if(clock-lastNavigation>(touch?.106:.071)||lastNavigation<0){navView();streetUI();lastNavigation=clock}
 $('tips').style.opacity=(stationary||clock-tipsAt<4.7&&abs(speed)<7)?1:0
}
let avg=.028,wasMoving=false,lastTune=-100;
function loop(t){
 requestAnimationFrame(loop);
 if(menu||document.hidden||rotateScreen.matches){last=t;return}
 let raw=(t-last)/1000;if(raw<.0021)return;
 last=t;dt=clamp(raw,.001,.31);clock+=dt;frame++;
 const moving=(!stationary&&!arrivalLens)||life.rush&&abs(point().z-life.rush.z)<46||inClash(point());
 if(touch&&quality!==3){
   // Low controls the effects budget independently of resolution. Filter
   // transient hitches and avoid reallocating buffers every time movement stops.
   avg=.91*avg+.09*min(.09,raw);
   const hi=[.84,software?.89:.72,.89][quality],lo=software?.63:[.56,.54,.68][quality];
   if(frame-lastTune>=32){
     if(avg>.038&&scale>lo+.015){setScale(max(lo,scale-.065));lastTune=frame}
     else if(avg<.026&&frame-lastTune>=86&&scale<hi-.015){setScale(min(hi,scale+.042));lastTune=frame}
   }
 }else if(quality===0){
   // Adapt within the first few movement frames on a slow device.
   // Keep still shots sharp and give the new scale time to settle.
   avg=.86*avg+.14*min(.22,raw);
   if(!moving&&scale!==(touch?.72:1))setScale(touch?.72:1);
   if(moving&&!wasMoving)lastTune=frame-32;
   if(moving&&frame-lastTune>=6){
    let v=scale;
    if(avg>.122&&frame>=4)v=.54;
    else if(avg>.075&&frame>=4)v=Math.min(v,.675);
    else if(avg>.045&&frame>=9)v=max(.56,scale-.12);
    else if(avg<.025&&frame-lastTune>=38)v=min(touch?.76:1,scale+.105);
    if(software&&!wasMoving)v=min(v,.74);
    if(abs(v-scale)>.034){lastTune=frame;setScale(v)}
   }
 }
 wasMoving=moving;
 stepClock(clock,dt,point(),sky,toast,!stationary&&!match,!!match);
 simulateWorld(dt);
 mission();visuals();
 for(let k in pressed)pressed[k]=false;
 audio.updateAudio(speed,gas,drive&&chassis.slip>.52&&abs(speed)>4,drive&&ride.type!==3&&!boating(),weather,chassis.rpm,ride.type,weather===2&&(sheltered(point())||drive&&camMode===2&&(ride.type<=2||boating()||!!passenger)))
}
const paintFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function init(){
 lobby.progress(20,'Loading buildings and roads…');
 await Promise.all([loadArt(compactGraphics),document.fonts.load('bold 24px BN','ঢাকা'),document.fonts.load('800 20px Barlow'),document.fonts.load('italic 700 18px Sport'),document.fonts.load('600 18px Barlow')]);
 lobby.progress(44,'Building Dhanmondi…');await paintFrame();
 initWorld();buildMap();
 lobby.progress(68,'Placing buses and traffic…');await paintFrame();
 addTraffic();
 lobby.progress(86,'Getting ready…');await paintFrame();
 hero=initPeople();marker=getMark();hero.group.visible=false;
 quality=lobby.tier;setup();
 lobby.enter=spawn=>{
   setQuality(lobby.tier);lobby.syncSound(lobby.sound);
   stopClash(clock);life.nextClash=clock+16;life.rush=null;life.cross=null;
   nextTip=clock+14;tipCount=0;tipUntil=0;$('streetTip').hidden=true;
   home();
   if(spawn==='clash')adventure('clash');
   else visit(places[Number(spawn)]||places[0]);
   seeBlocks(walker,fastMode());setShadows(walker);sky(lobby.weather??0);
   animateTraffic(0,clock,walker,ride,walker,fastMode(),trafficStop(clock));visuals();
   lobby.ready();last=performance.now()
 };
 lobby.enter(lobby.spawn);requestAnimationFrame(loop)
}
// An older cached page does not include the launcher.
if(!lobby&&location.protocol!=='file:'&&!location.search.includes('street=2')){
 const fresh=new URL(location.href);fresh.searchParams.set('street','2');location.replace(fresh.href)
}else init().catch(e=>{console.error(e);lobby.failed()})
