// Joystick axes are in camera space. The wheel integrates the finger angle
// around its hub and can be steered at the same time as either pedal.
export const pad={x:0,y:0,wheel:0,gear:'D'};
let stickId=null,wheelId=null,last=0;
const $=id=>document.getElementById(id);
function hit(el,e){
 const box=el.getBoundingClientRect();
 return [e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2,box.width]
}
function joystick(e){
 if(stickId!==e.pointerId)return;
 const [dx,dy,w]=hit($('stick'),e),r=w*.38,d=Math.hypot(dx,dy);
 const strength=Math.min(1,Math.max(0,(d/r-.12)/.88))/Math.max(1,d);
 pad.x=dx*strength;pad.y=-dy*strength;
 $('stick').querySelector('i').style.transform='translate('+pad.x*r+'px,'+(-pad.y*r)+'px)'
}
function steer(e){
 if(wheelId!==e.pointerId)return;
 const [x,y,w]=hit($('wheel'),e);
 const theta=Math.atan2(y,x);
 if(Math.hypot(x,y)>w*.12){
   let diff=theta-last;
   pad.wheel=Math.max(-1,Math.min(1,pad.wheel-Math.atan2(Math.sin(diff),Math.cos(diff))/2.12));
   $('wheel').querySelector('svg').style.transform='rotate('+(-pad.wheel*122)+'deg)'
 }
 last=theta
}
function release(id){
 if(id===stickId){stickId=null;pad.x=pad.y=0;$('stick').querySelector('i').style.transform=''}
 if(id===wheelId){wheelId=null;pad.wheel=0;$('wheel').querySelector('svg').style.transform=''}
}
export function releasePad(){if(stickId!==null)release(stickId);if(wheelId!==null)release(wheelId)}
export function setGear(value){
 pad.gear=value;
 for(const b of document.querySelectorAll('[data-gear]')){
  b.classList.toggle('engaged',b.dataset.gear===value);b.setAttribute('aria-pressed',b.dataset.gear===value)
 }
}
export function bindPads(getSpeed,toast){
 for(let id of ['stick','wheel']){
  const el=$(id),isStick=id==='stick';
  el.onpointerdown=e=>{
   e.preventDefault();
   if((isStick?stickId:wheelId)!==null)return;
   el.setPointerCapture(e.pointerId);
   if(isStick){stickId=e.pointerId;joystick(e)}
   else{wheelId=e.pointerId;const [x,y]=hit(el,e);last=Math.atan2(y,x)}
  };
  el.onpointermove=isStick?joystick:steer;
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>release(e.pointerId)
 }
 for(const b of document.querySelectorAll('[data-gear]'))b.onclick=()=>{
  const value=b.dataset.gear;
  if(value!=='N'&&Math.abs(getSpeed())>.6&&value!==pad.gear){toast('Brake to a stop before shifting');return}
  setGear(value)
 }
}
export function drivingInput(a,w,park,brake,gas){
 if(brake||pad.gear==='P')return [a+pad.wheel,0,true];
 const throttle=gas?(pad.gear==='R'?-1:pad.gear==='D'?1:0):w;
 return [Math.max(-1,Math.min(1,a+pad.wheel)),pad.gear==='N'?0:throttle,park]
}
