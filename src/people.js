import {T,scene,Batch,range,pick,rand,shadow,pi,cos,sin,abs,hypot,min,max,white} from './render.js';
import {X,Z,roadW,near} from './world.js';
const skin=[0x925734,0xb7744e,0xae7356,0x824d33],denim=[0x1b2839,0x363534,0x212831,0x53677a];
function figure(top,trousers,tone,player=false,long=false){
 const group=new T.Group(),body=new T.Group();group.add(body);group.add(shadow(0,0,1.14,.87));
 let face=0x2c201f,hair=0x211b19,bag=player||rand()<.28;
 let b=new Batch(),m='trim';
 // torso is built around a hip joint
 b.rod([0,.825,0],[0,1.37,0],.168,top,m,9,.213);
 b.rod([0,1.34,0],[0,1.442,0],.217,top,m,9,.108);
 b.rod([0,1.398,0],[0,1.539,0],.079,tone,m,7);
 b.rod([0,1.482,-.018],[0,1.588,-.011],.081,tone,m,10,.117);
 b.rod([0,1.588,-.011],[0,1.703,-.006],.117,tone,m,10,.105);
 b.rod([0,1.648,.008],[0,1.742,-.004],.124,hair,m,10,.103);
 b.rod([0,1.737,-.004],[0,1.78,.012],.105,hair,m,9,.05);
 b.box(0,1.612,.069,.179,.158,.102,hair,m);
 b.box(0,1.575,-.128,.028,.039,.028,tone,m);
 for(let i of [-1,1]){
  b.box(i*.047,1.612,-.119,.033,.015,.011,face,m);b.box(i*.112,1.58,0,.028,.056,.042,tone,m);
  b.rod([i*.036,1.482,-.069],[i*.158,1.391,0],.037,top,m,5)
 }
 if(player){
  b.wall(0,1.163,-.198,.133,.425,0xf6f3df,m);
  b.box(.124,1.233,-.169,.083,.077,.025,0x4d697e,m);
 }
 if(long){b.rod([0,.552,0],[0,1.052,0],.23,top,m,9,.181);b.box(0,1.482,.106,.23,.384,.105,hair,m)}
 if(bag){
  let bagColor=player?0x893930:0x433e39;
  b.box(0,1.16,.197,.327,.427,.18,bagColor,m);
  b.box(0,1.086,.297,.308,.18,.069,bagColor,m);
  b.box(0,1.178,.332,.285,.017,.016,0x24212a,m);
  b.box(0,1.298,.292,.084,.061,.014,0xd6bd8c,m);
  for(let i of [-1,1]){
   b.rod([.151*i,1.418,-.122],[.148*i,1.045,-.134],.032,0x322c2e,m,5);
   b.rod([.151*i,1.414,-.122],[.151*i,1.365,.23],.034,0x342e2e,m,5)
  }
 }
 b.build(body);let limbs=[];
 for(let s of [-1,1]){
  let thigh=new T.Group(),calf=new T.Group(),arm=new T.Group(),forearm=new T.Group();
  body.add(thigh,arm);thigh.add(calf);arm.add(forearm);
  thigh.position.set(.102*s,.89,0);calf.position.set(0,-.414,0);
  arm.position.set(s*.213,1.348,0);forearm.position.set(0,-.308,0);
  arm.rotation.z=s*.127;
  b=new Batch();b.rod([0,.021,0],[0,-.43,0],.098,trousers,m,7,.077);b.build(thigh);
  b=new Batch();b.rod([0,.033,0],[0,-.397,0],.077,trousers,m,7,.053);
  b.box(0,-.405,-.049,.139,.088,.244,player?white:0x292622,m);
  b.box(0,-.452,-.049,.146,.03,.251,player?0xd1d7d8:0x302f2d,m);b.build(calf);
  b=new Batch();b.rod([0,.037,0],[0,-.246,0],.081,top,m,7,.068);
  b.rod([0,-.233,0],[0,-.32,0],.064,player?top:tone,m,7,.052);b.build(arm);
  b=new Batch();b.rod([0,.016,0],[0,-.242,0],.056,tone,m,7,.041);
  b.rod([0,-.231,0],[0,-.344,-.013],.047,tone,m,7,.039);
  if(player)b.rod([0,-.179,0],[0,-.215,0],.049,0x222632,m,8);
  b.build(forearm);limbs.push({s,thigh,calf,arm,forearm});
 }
 scene.add(group);
 return {group,step(phase,stride=1,run=0,jump=0){
   body.position.y=jump+stride*.038*(1-abs(cos(phase)));
   body.rotation.y=.064*stride*cos(phase);
   for(let {s,thigh,calf,arm,forearm} of limbs){
    let q=s*sin(phase)*stride;
    thigh.rotation.x=q*(.483+run*.37)+.075*stride+jump*.41*s;
    calf.rotation.x=-(.084+max(0,-cos(phase)*s)*(.52+.54*run))*stride-jump*.49;
    arm.rotation.x=-q*(.42+run*.46)-.068;
    forearm.rotation.x=.2+.28*stride+run*.67;
   }
 }};
}
let people=[];
export function initPeople(){
 let hero=figure(0x254864,0x222632,0xb67950,true);
 for(let i=0;i<30;i++){
  const student=i%5===0;
  let color=student?0xededde:pick([0xeacc6c,0xe5e9eb,0xeea571,0xc24937,0x279297,0x494363,0xce6169,0x316878,0x612740,0x679cb5]);
  let rig=figure(color,student?0x25394f:pick(denim),pick(skin),false,rand()<.33);
  let k=range(.911,1.042);rig.group.scale.setScalar(k);
  people.push(rig);
 }
 return hero;
}
const walkers=[];
export function crowd(dt,p,drive,t){
 if(!walkers.length){
   for(let i=0;i<4;i++)walkers.push({h:false,start:14,end:35,fixed:-11.05-i*.48,v:i%2?.76:-.85,pos:15.8+i*4.11,a:i*2.2});
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    for(let l=0;l<9;l++){
     let h=l>4,side=l%2===0?1:-1;
     let idx=h?j:i;if(side<0)idx++;
     let start=h?X[i]:Z[j],end=h?X[i+1]:Z[j+1];
     let fixed=(h?Z[idx]:X[idx])+side*(roadW(idx)+range(1.32,3.26));
     let d=range(13,end-start-13);
     walkers.push({h,start:start+12,end:end-12,fixed,v:pick([-1,1])*range(.74,1.37),pos:start+d,a:range(-pi,pi)})
    }
   }
 }
 let near=[];
 for(let w of walkers){
  w.pos+=dt*w.v;
  if(w.pos<w.start||w.pos>w.end){w.v*=-1;w.pos+=dt*w.v}
  let x=w.h?w.pos:w.fixed,z=w.h?w.fixed:w.pos,d=hypot(p.x-x,p.z-z);
  if(d<55&&(!drive||d>2.6)){near.push({w,x,z,d})}
 }
 near.sort((a,b)=>a.d-b.d);near.length=min(near.length,people.length);
 const left=new Set(people);
 for(let e of near)if(e.w.rig&&e.w.rig.owner===e.w)left.delete(e.w.rig);
 for(let e of near)if(!e.w.rig||e.w.rig.owner!==e.w){let rig=left.values().next().value;rig.owner=e.w;e.w.rig=rig;left.delete(rig)}
 for(let rig of left)rig.group.visible=false;
 for(let e of near){
   let rig=e.w.rig;rig.group.visible=true;
   let {w,x,z}=e;rig.group.position.set(x,.115,z);
   rig.group.rotation.y=w.h?(w.v>0?-pi/2:pi/2):(w.v>0?pi:0);
   rig.step(w.pos*4.14+w.a,.83)
 }
}

let boardingRigs;
export function platform(remaining,p,yaw,outbound){
 if(!boardingRigs&&!remaining)return;
 if(!boardingRigs){
   boardingRigs=[0xe1e7eb,0x456681,0x973c31,0x419076,0xe8b943,0x445994].map((c,k)=>figure(c,0x25384a,skin[k%4],false,k===2||k===4))
 }
 boardingRigs.forEach((rig,i)=>{
   let n=outbound?6:3;
   let u=(1.95-remaining-(outbound?.215:.395)*i)/(outbound?.784:1.068);
   rig.group.visible=!!remaining&&i<n&&u>=0&&u<1;
   if(!rig.group.visible)return;
   let t=outbound?1-u:u;
   let dx=-1.33-(1-t)*2.14,dz=-3.64+(1-t)*(.95*i-.72);
   rig.group.position.set(p.x+cos(yaw)*dx+sin(yaw)*dz,p.y+.09+.28*max(0,t-.72)/.28,p.z-sin(yaw)*dx+cos(yaw)*dz);
   rig.group.rotation.y=yaw+(outbound?pi/2:-pi/2)+Math.atan2(.95*i-.72,2.14);
   rig.step(u*8.83,.93)
 });
}

