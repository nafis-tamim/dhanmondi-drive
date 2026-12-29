import {traffic,gap} from './vehicles.js';
import {fleet} from './buses.js';
import {isPier} from './water.js';
import {boat} from './lake.js';
const $=id=>document.getElementById(id);
const titles=['Sedan','CNG','Bus','Rickshaw','Motorbike','Swan boat'];
export function nearPier(p){
 return isPier(p.x,p.z,.19)&&p.z< -28
}
export function optionsFor(p){
 const choices=[],parked=new Map(),nearby=new Set();
 if(nearPier(p))choices.push({v:boat(),d:0,mode:'Pedal'});
 for(const v of traffic){
   if(v.controlled)continue;
   const kind=v.type===2?'bus'+v.idx:v.type,d=gap(v,p);
   if(d<=5.6){
     choices.push({v,d,mode:v.type===3?'Pedal':'Drive'});nearby.add(kind);
     if(v.type===3)choices.push({v,d,mode:'Passenger'})
   }else if(v.parked&&(!parked.has(kind)||parked.get(kind).d>d)){
     parked.set(kind,{v,d,mode:'Visit'})
   }
 }
 choices.sort((a,b)=>a.d-b.d);
 const more=[...parked].filter(([id])=>!nearby.has(id)).map(([,q])=>q);
 if(!nearPier(p))more.push({v:boat(),d:Math.hypot(p.x+607,p.z+33),mode:'Visit'});
 more.sort((a,b)=>a.d-b.d);
 return {choices,more}
}
// Pause the city while browsing, so a moving bus cannot leave mid-selection.
export function picker(p,choose,fare){
 const list=$('nearChoices'),rest=$('allChoices');
 list.replaceChildren();rest.replaceChildren();
 const {choices,more}=optionsFor(p);
 $('ridePrompt').textContent=choices.length?'Nearby  ·  Choose a ride':'No ride within reach. Visit one below.';
 const buttons=[];
 for(const [parent,items] of [[list,choices],[rest,more]]){
   for(const o of items){
     const {v,d,mode}=o,idx=buttons.length+1;
     const btn=document.createElement('button');
     btn.dataset.type=v.type;
     const name=v.type===2?fleet[v.idx].name+' bus':titles[v.type];
     const text=mode==='Passenger'?'Science Lab  ·  ৳'+fare:mode==='Visit'?'Visit  ·  '+Math.round(d)+' m':mode+'  ·  '+d.toFixed(1)+' m';
     const tag=v.type===5?'anchor':v.type===4?'bike':v.type===2?'bus':v.type===3?'rick':v.type===1?'cng':'car';
     btn.innerHTML='<svg><use href="#i-'+tag+'"/></svg><span><b>'+name+'</b><small>'+text+'</small></span>'+(idx<=9?'<kbd>'+idx+'</kbd>':'');
     btn.onclick=()=>choose(o);buttons.push(btn);parent.appendChild(btn)
   }
 }
 return buttons
}
