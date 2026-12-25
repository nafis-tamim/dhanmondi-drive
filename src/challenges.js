import {cityX,dcZ,marketZ} from './streets.js';

// Simulation time only. Opening the map, pausing or leaving the tab freezes the clock.
export const sports={
 sprint:{name:'Campus sprint',reward:150,aura:300},
 cricket:{name:'Courtyard cricket',reward:250,aura:500},
 courier:{name:'Mirpur express',reward:400,aura:800}
};
export const stops=[
 {name:'Science Lab',x:5.6,z:100},
 {name:'Dhaka College',x:5.6,z:dcZ},
 {name:'New Market',x:5.6,z:marketZ}
];
export const lanes=[-23.4,-35,-45.6],finish=-52;
const cap=n=>Math.min(1,Math.max(0,n));
export const timeScore=(kind,n)=>kind==='cricket'?n+' runs':n.toFixed(2)+' s';
export function roundFor(kind,t,best=0){
 const start=t+(kind==='sprint'?3:0);
 const a={kind,...sports[kind],start,best,stage:0,next:0,progress:0,points:0,
  note:'',until:0,penalty:0,rival:-13,actor:{},swing:-10,history:[],complete:false};
 if(kind==='cricket')serve(a,start+1.35);
 return a
}
function serve(a,t){
 // A slower opening delivery, then change of pace and a different bounce.
 a.release=t;
 a.flight=a.stage?[1.18,.96,1.32,1.04,1.22,.94][a.stage]+(Math.random()-.5)*.13:1.45;
 a.target=t+a.flight;a.outcome=null;a.bounced=false;
 a.curve=(Math.random()-.5)*.98
}
export function swing(a,t){
 if(!a||a.kind!=='cricket'||t<a.release||a.outcome!==null||a.complete)return null;
 const error=(t-a.target)/a.flight;
 a.swing=t;
 const d=Math.abs(error);
 a.outcome=d<=.048?6:d<=.098?4:d<=.14?2:d<=.188?1:0;
 a.note=a.outcome===6?'ছক্কা!  +6':a.outcome===4?'চার!  +4':a.outcome?'+'+a.outcome+' run'+(a.outcome>1?'s':''):error<0?'Too early':'Too late';
 a.points+=a.outcome;
 a.history.push(a.outcome);
 return a.outcome
}
function finishRound(a,won,score,summary){
 a.complete=true;a.won=won;a.score=score;a.summary=summary;
 a.record=won&&(!a.best||(a.kind==='cricket'?score>a.best:score<a.best));
 if(a.record)a.best=score
}
// Events returned to the shell drive sound, waypoint changes and feedback.
export function tickRound(a,t,dt,p,speed,jump,wet){
 if(a.complete)return;
 const age=t-a.start;
 if(a.kind==='cricket'){
   const u=(t-a.release)/a.flight;
   a.progress=cap(u*.75);
   if(!a.bounced&&u>.69&&a.outcome===null){a.bounced=true;return 'bounce'}
   if(u>1.19&&a.outcome===null){a.outcome=0;a.note='Bowled!';a.history.push(0)}
   if(t>a.target+1.06){
     a.stage++;
     if(a.stage===6){
       finishRound(a,a.points>=12,a.points,a.points+' / 12 runs  ·  '+a.history.join('  '));
     }else serve(a,t+.5)
   }
   return
 }
 if(a.kind==='sprint'){
   if(age<0)return;
   let event;
   a.rival=Math.max(finish,a.rival-4.73*Math.min(age,dt)*(wet?.75:1));
   a.progress=cap((-13-p.z)/39);
   if(a.stage<lanes.length&&p.z<=lanes[a.stage]){
     const clean=jump>=.24&&Math.abs(p.x-cityX)<2.65;
     a.stage++;
     if(clean){a.points++;a.note='Clean jump  ·  '+a.points+' / 3';event='clear'}
     else{a.penalty+=.86;a.note='Missed hurdle  +0.86 s';event='fault'}
     a.until=t+.75
   }
   // Each fault delays the finish, so an unbroken sprint alone cannot win.
   if(!a.arrival&&p.z<=finish&&Math.abs(p.x-cityX)<=2.7)a.arrival=age;
   if(a.arrival&&age+.001>=a.arrival+a.penalty||a.rival<=finish||age>14){
     const elapsed=(a.arrival||age)+a.penalty;
     const won=!!a.arrival&&age+.001>=elapsed;
     finishRound(a,won,elapsed,(won?timeScore(a.kind,elapsed):'Siam wins')+'  ·  '+a.points+'/3 jumps')
   }
   return event
 }
 const left=85-age;
 a.left=left;a.progress=cap(left/85);
 const q=stops[a.stage],d=Math.hypot(q.x-p.x,q.z-p.z);
 a.meters=Math.round(d);
 a.inRing=d<5;
 if(left<=0){finishRound(a,false,age,'Time up  ·  '+a.stage+'/3 delivered');return}
 if(a.inRing&&Math.abs(speed)<2.4){
   a.stage++;
   if(a.stage===stops.length)finishRound(a,true,age,timeScore(a.kind,age)+'  ·  3/3 delivered');
   else{a.note=q.name+'  ·  Delivered';a.until=t+1.8;return 'stop'}
 }
}
