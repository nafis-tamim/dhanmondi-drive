import {pad} from './controls.js';
const $=id=>document.getElementById(id);
const bound=n=>Math.max(-1,Math.min(1,n));
const rad=Math.PI/180;
export function leanDegrees(beta,gamma,angle){
 // Project the gravity vector onto the current screen's horizontal axis.
 // Taking sin(beta) also handles devices held past vertical.
 const x=Math.sin(gamma*rad)*Math.cos(beta*rad)*Math.cos(angle*rad)+Math.sin(beta*rad)*Math.sin(angle*rad);
 return Math.asin(bound(x))/rad
}
export const controls={mode:'wheel',center:null,reading:null,angle:0,target:0,strength:1,roll:0,look:1,reverse:false,noise:2.4};
export function steerAxis(dt,a,left,right){
 const s=controls;
 const tilted=s.mode==='tilt';
 let target=tilted?s.target:0;
 if(left||right)target=Number(!!left)-Number(!!right);
 s.roll+=(target-s.roll)*(1-Math.exp(-dt*(tilted?10:15)));
 return bound(a+s.roll)
}
export function center(){
 const s=controls;
 s.center=s.reading;s.target=s.roll=0
}
export function motionReading(e){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 const s=controls,angle=window.screen?.orientation?.angle??window.orientation??0;
 s.reading=leanDegrees(e.beta,e.gamma,angle);
 if(s.center===null||s.angle!==angle){s.angle=angle;center()}
 const d=(s.center-s.reading)*(s.reverse?-1:1);
 s.target=bound(Math.sign(d)*Math.max(0,Math.abs(d)-s.noise)*s.strength/24)||0
}
export function steeringUI(save,get){
 const s=controls,modes=['wheel','arrows','tilt'];
 let attempt=0,timeout;
 const status=msg=>{$('tiltStatus').textContent=msg};
 function apply(mode){
  s.mode=mode;s.target=s.roll=pad.wheel=0;
  $('hud').dataset.steering=mode;
  for(const m of modes)$('mode-'+m).setAttribute('aria-pressed',String(mode===m));
  $('calibrate').hidden=mode!=='tilt';$('trimPad').hidden=mode!=='tilt';
  for(const id of ['sensitivity','deadzone','invert'])$(id).disabled=mode!=='tilt';
  save('steer',mode)
 }
 function disable(){
   clearTimeout(timeout);
   window.removeEventListener?.('deviceorientation',motionReading);
   s.reading=null;center()
 }
 async function choose(mode){
   const id=++attempt;disable();status('');
   if(mode!=='tilt'){apply(mode);return}
   try{
     const D=window.DeviceOrientationEvent;
     if(!D||!window.isSecureContext)throw Error();
     if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')throw Error();
     if(id!==attempt)return;
     window.addEventListener('deviceorientation',motionReading);
     apply('tilt');status('Hold level, then tap Centre. Arrows still work.');
     timeout=setTimeout(()=>{
       if(s.reading===null&&id===attempt){disable();apply('arrows');status('No sensor signal. Arrow controls active.')}
     },3500)
   }catch{
     if(id===attempt){apply('arrows');status('Motion unavailable. Try HTTPS and allow motion, or use the arrows.')}
   }
 }
 for(const m of modes)$('mode-'+m).onclick=()=>choose(m);
 $('calibrate').onclick=$('trimPad').onclick=()=>{center();status('Centred. Tilt gently left or right.')};
 for(const [id,key] of [['sensitivity','strength'],['lookSpeed','look']]){
   const slider=$(id);
   slider.value=Number(get('controls-'+key))||100;
   slider.oninput=()=>{
     const val=Math.max(55,Math.min(180,+slider.value));
     s[key]=val/100;$(id+'Val').textContent=val+'%';save('controls-'+key,val)
   };
   slider.oninput()
 }
 s.reverse=get('invert')==='1';
 const invert=$('invert');
 const label=()=>{invert.textContent=s.reverse?'Inverted':'Invert';invert.setAttribute('aria-pressed',String(s.reverse))};
 label();
 invert.onclick=()=>{s.reverse=!s.reverse;save('invert',s.reverse?'1':'0');label();center()};
 const dead=$('deadzone');dead.value=Number(get('deadzone'))||2.4;
 dead.oninput=()=>{
   s.noise=Math.max(.6,Math.min(6,Number(dead.value)));
   $('noiseVal').textContent=s.noise.toFixed(1)+'°';save('deadzone',s.noise)
 };
 dead.oninput();
 const saved=get('steer');
 // iOS can only ask for motion in direct response to the Tilt button.
 if(saved==='tilt'&&!window.DeviceOrientationEvent?.requestPermission)choose('tilt');
 else apply(saved==='arrows'?'arrows':'wheel')
}
