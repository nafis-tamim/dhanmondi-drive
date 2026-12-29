import {lookCount,gesture,drawPeople,preparePeople} from './citizens.js';
import {watchRain} from './monsoon.js';
import {punch} from './audio.js';
import {head,uniform,satchel,detailedArms,leg,pedestrian} from './sculpt.js';
import {T,scene,Batch,clamp,range,pick,rand,shadow,pi,cos,sin,abs,hypot,min,max,white} from './render.js';
import {gap,traffic} from './vehicles.js';
import {solid} from './world.js';
import {bridges,entry,stairX} from './footbridge.js';
import {edges,cityX} from './streets.js';
import {paint,texture,tau} from './render.js';
import {crest,udLogo} from './landmarks.js';
function kit(){
 texture('emblem',paint(512,768,(g,w,h)=>{
   const bg=g.createLinearGradient(0,0,w,512);bg.addColorStop(0,'#293343');bg.addColorStop(.52,'#191f2b');bg.addColorStop(1,'#0c111b');
   g.fillStyle=bg;g.fillRect(0,0,w,512);
   for(let i=0;i<512;i+=4){g.fillStyle='#788ca015';g.fillRect(i,0,1,512);g.fillRect(0,i,512,1)}
   g.font='bold 29px BN';g.textAlign='center';g.fillStyle='#e8e6e3';g.fillText('স্বপ্ন জয়ের দৃঢ় পণ...',256,125);
   udLogo(g,256,233,1.91);
   g.font='bold 36px BN';g.fillStyle='#f24139';g.fillText('উদ্ভাস-উন্মেষ-উত্তরণ',256,365,428);
   g.fillStyle='#ececec';g.fillRect(0,512,512,256);crest(g,128,640,1);
   g.fillStyle='#264470';g.fillRect(256,512,256,44);
   g.fillStyle='white';g.font='800 24px Barlow';g.fillText('DHAKA CITY COLLEGE',384,542,224);
   g.fillStyle='#a9bdd4';g.fillRect(343,571,82,91);
   g.fillStyle='#675042';g.beginPath();g.arc(384,608,25,0,tau);g.fill();
   g.fillStyle='#172239';g.fillRect(356,636,57,27);g.fillText('STUDENT',384,700);
   for(let i=0;i<37;i++)g.fillRect(309+i*4,719,1+i%3,23)
 }))
}
function form(b,levels,color,cx=0,parts=18,m='trim'){
 let prev;
 for(const [y,rx,rz,z=0,c=color]of levels){
   const row=[];
   for(let j=0;j<=parts;j++){
      const a=tau*j/parts;
      row.push([cx+rx*sin(a),y,z+rz*cos(a)]);
      if(prev&&j)b.quad(prev[j-1],prev[j],row[j],row[j-1],c,m)
   }
   prev=row
 }
}
const skin=[0x925734,0xb7744e,0xae7356,0x824d33],denim=[0x1b2839,0x363534,0x212831,0x53677a];
export function figure(top,trousers,tone,player=false,long=false){
 const group=new T.Group(),body=new T.Group();group.add(body);group.add(shadow(0,0,1.14,.87));
 let hair=0x211b19,bag=player||rand()<.28;
 let b=new Batch(),m='trim';
 let pack,neck,lids;
 if(player){
   uniform(b,tone);pack=satchel(body);
   neck=new T.Group();neck.position.y=1.47;body.add(neck);
   const skull=new Batch();head(skull,tone);
   const faceGroup=skull.build(neck);faceGroup.position.y=-1.47;
   const eyelids=new Batch();
   for(const s of [-1,1]){
     eyelids.box(.034*s,0,-.109,.034,.015,.003,tone,'skin');
     eyelids.box(.034*s,-.003,-.111,.029,.002,.002,0x493127,'skin')
   }
   lids=eyelids.build(neck);lids.visible=false
 }else{
 pedestrian(b,tone,top,m);
 if(top===0xf5f7fc){
   for(let s of [-1,1])b.rod([.094*s,1.424,-.112],[.009*s,1.138,-.161],.012,0x1a5687,m,5);
   b.box(0,1.1,-.162,.083,.108,.024,0xe2edff,m);
   b.box(-.096,1.302,-.132,.061,.065,.014,0x1e699b,m)
 }
 if(long){b.rod([0,.552,0],[0,1.052,0],.23,top,m,9,.181);b.box(0,1.482,.106,.23,.384,.105,hair,m)}
 if(bag){
  let bagColor=0x433e39;
  b.box(0,1.16,.197,.327,.427,.18,bagColor,m);
  b.box(0,1.086,.297,.308,.18,.069,bagColor,m);
  b.box(0,1.178,.332,.285,.017,.016,0x24212a,m);
  b.box(0,1.298,.292,.084,.061,.014,0xd6bd8c,m);
  for(let i of [-1,1]){
   b.rod([.151*i,1.418,-.122],[.148*i,1.045,-.134],.032,0x322c2e,m,5);
   b.rod([.151*i,1.414,-.122],[.151*i,1.365,.23],.034,0x342e2e,m,5)
  }
 }
 }
 b.build(body);let limbs=[];
 for(let s of [-1,1]){
  let thigh=new T.Group(),calf=new T.Group(),arm=new T.Group(),forearm=new T.Group();
  body.add(thigh,arm);thigh.add(calf);arm.add(forearm);
  thigh.position.set(.102*s,.89,0);calf.position.set(0,-.414,0);
  arm.position.set(s*.213,1.348,0);forearm.position.set(0,-.308,0);
  arm.rotation.z=s*.127;
  b=new Batch();
  if(player)leg(b,trousers,true);else b.rod([0,.021,0],[0,-.43,0],.095,trousers,m,8,.072);
  b.build(thigh);
  b=new Batch();
  if(player)leg(b,trousers,false);else{
    b.rod([0,.033,0],[0,-.397,0],.074,trousers,m,8,.053);
    b.box(0,-.409,-.049,.132,.088,.238,0x292622,m);
    b.box(0,-.452,-.049,.139,.03,.251,0x302f2d,m)
  }
  b.build(calf);
  b=new Batch();
  if(player)detailedArms(b,s,top,tone,true);
  else{b.rod([0,.037,0],[0,-.211,0],.08,top,m,8,.066);b.rod([0,-.206,0],[0,-.324,0],.061,tone,m,7,.046)}
  b.build(arm);
  b=new Batch();
  if(player)detailedArms(b,s,top,tone,false);
  else{b.rod([0,.016,0],[0,-.239,0],.052,tone,m,7,.031);b.rod([0,-.228,0],[0,-.355,-.022],.036,tone,m,7,.026)}
  b.build(forearm);limbs.push({s,thigh,calf,arm,forearm});
 }
 scene.add(group);watchRain(group);
 const outfit={};
 function apparel(id,parent,draw){
   let b=new Batch();draw(b);let obj=b.build(parent);obj.visible=false;(outfit[id]??=[]).push(obj)
 }
 if(player){
   let cloth=0x851e37;
   apparel(4,body,b=>{
     form(b,[[.832,.184,.155],[.911,.189,.149],[.945,.209,.151],[1.052,.207,.176],[1.22,.22,.183],[1.39,.256,.147],[1.464,.163,.119],[1.48,.077,.082]],cloth);
     form(b,[[1.203,.117,.081,.132],[1.369,.173,.111,.127],[1.478,.13,.11,.055],[1.506,.111,.082,.044]],0x651630);
     for(let i of [-1,1]){
       b.rod([.073*i,1.445,-.117],[.058*i,1.231,-.199],.006,0xe6caba,m,6);
       b.rod([.124*i,1.152,-.138],[.178*i,1.025,-.085],.011,0x5b1425,m,6);
       b.rod([.155*i,1.411,-.125],[.156*i,1.029,-.112],.029,0x1a2438,m)
     }
   });
   for(let {arm,forearm,calf} of limbs){
     apparel(4,arm,b=>b.rod([0,.044,0],[0,-.33,0],.1,cloth,m,10,.079));
     apparel(4,forearm,b=>b.rod([0,.034,0],[0,-.249,0],.082,cloth,m,10,.059));
     apparel(5,calf,b=>{
       b.box(0,-.405,-.052,.149,.098,.256,0xeee9d9,m);
       b.box(0,-.453,-.05,.155,.035,.267,0xfaf9ef,m);
       b.box(0,-.411,-.048,.153,.031,.09,0x354e6a,m)
     })
   }
   apparel(6,neck,b=>{for(let i of [-1,1]){
     b.box(i*.034,.124,-.125,.064,.044,.009,0x091828,'metal');
     b.box(i*.034,.146,-.128,.066,.006,.014,0xe4b557,m)
   }})
 }
 const step=walking(body,limbs,player,neck,pack,lids);
 return {group,body,limbs,wear(id,on){for(const o of outfit[id]||[])o.visible=on},
 sit(motor=false){
   body.position.x=0;body.position.z=0;body.rotation.set(motor?-.164:.026,0,0);body.position.y=motor?-.12:.074;
   for(let {thigh,calf,arm,forearm} of limbs){
    thigh.rotation.x=motor?1.01:1.42;calf.rotation.x=motor?-1.72:-1.48;
    arm.rotation.z=forearm.rotation.z=0;arm.rotation.x=motor?1.135:.49;forearm.rotation.x=motor?.445:.835
   }
 },pedal(phase){
   body.position.set(0,.071,0);body.rotation.z=0;
   body.rotation.y=0;
   body.rotation.x=-.121;
   for(let {s,thigh,calf,arm,forearm} of limbs){
    thigh.rotation.x=.85+s*.28*sin(phase);
    calf.rotation.x=-1.25-s*.46*sin(phase)+s*.28*cos(phase);
    arm.rotation.x=1.09;
    forearm.rotation.x=.17;
   }
 },step};
}
function walking(body,limbs,player,neck,pack,lids){
 return function step(phase,stride=1,run=0,jump=0,t=0,land=0){
   const breathe=sin(2.58*t),bounce=sin(pi*land),idle=1-stride;
   const sway=player?.015*sin(t*1.12)*idle:0;
   body.rotation.z=sway-.019*stride*cos(phase);
   body.rotation.x=-.039*stride-.076*run-.098*bounce-.085*jump;
   // Transfer weight onto the planted leg and ease the shoulders in
   // the opposite direction. Both effects fade during take-off.
   const contact=stride*max(0,1-jump*2);
   body.position.x=.021*contact*sin(phase-.52);
   body.position.z=-.85*body.rotation.x;
   body.position.y=jump+stride*(.024+.029*run)*(1-abs(cos(phase)))-.017*stride-.092*bounce+.004*breathe*idle;
   body.rotation.y=.084*stride*cos(phase)+sway*2;
   if(player){
     const blink=max(0,1-abs((t+.64)%3.91-1.94)*11);
     lids.visible=blink>0;lids.scale.y=blink;lids.position.y=.132-.007*blink;
     neck.rotation.y=-.68*body.rotation.y+.106*idle*sin(.81*t);
     neck.rotation.x=-.57*body.rotation.x+.012*breathe-.024*contact*cos(2*phase);
     neck.rotation.z=-body.rotation.z*.75+.013*idle*sin(.56*t);
     pack.rotation.z=.038*contact*sin(phase-.83);
     pack.position.x=.01*sin(phase-.47)*stride;
     pack.position.y=.006*breathe+.024*stride*sin(phase*2-.92)+.034*bounce;
     pack.rotation.y=-.034*sin(phase+.48)*stride
   }
   for(let {s,thigh,calf,arm,forearm} of limbs){
    const q=s*sin(phase)*stride,release=max(0,-cos(phase)*s);
    thigh.rotation.x=q*(.49+run*.34)+(.061+.173*run)*stride+jump*.45*s+.41*bounce;
    calf.rotation.x=-(.096+release*(.61+.68*run))*stride-jump*.49-.89*bounce-.044*idle;
    arm.rotation.x=-q*(.51+run*.33)-.137+.052*s+.02*breathe*idle;
    arm.rotation.z=s*(.091+.052*stride+.16*jump);
    forearm.rotation.x=.241+.32*stride+run*.67+.17*release*stride+.52*jump;
    forearm.rotation.z=-s*.051
   }
 }
}
const pool=[],pullers=[];
export let driver;
const officers=[];
let swung=-1,side=1,pending=false,kicking=false;
export function startKick(t){
 if(t-swung<(kicking?.68:.39))return false;
 swung=t;side=-side;pending=kicking=true;punch(false,1.22);return true
}
export function startPunch(t){
 if(t-swung<(kicking?.68:.39))return false;
 kicking=false;
 swung=t;side=-side;pending=true;punch();return true
}
export function cancelPunch(){swung=-1;pending=kicking=false}
function strikePose(r,age,hand){
 if(!r.limbs||age<0||age>.39)return;
 const reach=Math.sin(pi*Math.min(1,age/.34)**.7),guard=Math.min(1,age*24,(.39-age)*10);
 r.body.rotation.y+=hand*reach*.41;
 r.body.position.z-=.12*reach;
 for(let a of r.limbs){
  const f=a.s===hand?reach:0;
  a.arm.rotation.x+=(.65-a.arm.rotation.x)*guard+f*.93;
  a.arm.rotation.z+=a.s*(.13*guard-.29*f);
  a.forearm.rotation.x+=(1.94-a.forearm.rotation.x)*guard-f*1.85
 }
}
export function heroStrike(r,t){
 const age=t-swung;
 if(!kicking)return strikePose(r,age,side);
 if(age<0||age>.65)return;
 // Lift the knee before extending the lower leg. Shift onto the supporting foot.
 const lift=Math.sin(pi*(age/.65)**.76),reach=Math.sin(pi*clamp((age-.108)/.31));
 r.body.rotation.y+=side*.24*lift;r.body.rotation.x+=.133*lift;
 r.body.position.x=-side*.081*lift;r.body.position.z-=.105*lift;
 for(const a of r.limbs){
   if(a.s===side){
    a.thigh.rotation.x+=(1.53-a.thigh.rotation.x)*lift;
    a.calf.rotation.x+=(-1.49-a.calf.rotation.x)*lift+1.37*reach
   }else{
    a.thigh.rotation.x*=1-lift;a.calf.rotation.x*=1-lift
   }
   a.arm.rotation.x+=lift*(a.s===side?-.37:.6);
   a.arm.rotation.z+=lift*a.s*.43;a.forearm.rotation.x+=lift*.61
 }
}
function teaBreak(index){
 const officer=figure(0x176166,0x162e44,index?0xae7053:0x965c37);
 officer.group.visible=false;
 const b=new Batch();
 b.rod([0,1.693,0],[0,1.801,0],.133,0x122737,'trim',12,.153);
 b.box(0,1.711,-.117,.207,.024,.173,0x16252f,'trim');
 b.box(0,1.755,-.14,.042,.051,.014,0xe6b254,'trim');
 b.box(-.099,1.306,-.143,.107,.036,.021,0x172834,'trim');
 b.box(.1,1.29,-.147,.044,.055,.022,0xdec174,'trim');
 for(let s of [-1,1])b.box(.191*s,1.406,0,.089,.042,.139,0x172b38,'trim');
 b.build(officer.body);
 const chair=new Batch();
 chair.box(0,.439,0,.61,.076,.53,0x902d26,'trim');
 chair.box(0,.802,.248,.592,.714,.061,0x882826,'trim');
 for(let s of [-1,1])for(let i of [-1,1])chair.rod([s*.284,.016,i*.234],[s*.24,.438,i*.198],.037,0x6c221e,'trim');
 if(!index){
  const brown=0x884729;
  chair.rod([.65,.1,-.24],[.65,.6,-.24],.064,0x354045,'trim');
  chair.rod([.65,.03,-.24],[.65,.085,-.24],.215,0x38484a,'trim',10);
  chair.rod([.65,.571,-.24],[.65,.624,-.24],.283,brown,'trim',14);
  chair.rod([.67,.624,-.23],[.67,.82,-.23],.082,0xd9bc7c,'metal',9,.072);
  chair.rod([.67,.82,-.23],[.67,.86,-.23],.075,0x34464f,'trim',9,.035)
 }
 chair.build(officer.group);
 const cup=new Batch();
 cup.rod([0,-.254,-.043],[0,-.368,-.043],.046,0xffedd5,'trim',12,.064);
 cup.rod([0,-.368,-.043],[0,-.37,-.043],.054,0xb45613,'trim',12);
 cup.rod([0,-.322,-.043],[0,-.343,-.043],.062,0x247b62,'trim',12,.063);
 const mug=cup.build(officer.limbs[0].forearm);
 officer.sip=t=>{
  officer.sit();officer.body.position.y=-.348;
  const lift=Math.max(0,Math.sin(t*1.54+index*2.51))**2;
  const {arm,forearm}=officer.limbs[0];
  arm.rotation.x=.88+.34*lift;forearm.rotation.x=1.17+.98*lift;
  arm.rotation.z=-.09;forearm.rotation.z=.29+.14*lift;
  mug.rotation.x=pi-arm.rotation.x-forearm.rotation.x+.22*lift;
  mug.position.set(0,-.303+.303*cos(mug.rotation.x),.303*sin(mug.rotation.x))
 };
 return officer
}
export function placeDriver(v,phase,rig=driver){
 rig.group.position.set(v.x-.117*sin(v.yaw),0,v.z-.117*cos(v.yaw));
 rig.group.rotation.y=v.yaw;rig.group.visible=true;rig.pedal(phase)
}
// Pose nearby people on reusable joints and stream their visible faces together.
// Only the host player, police and riders need individual scene graphs.
function poseRig(){
 const group=new T.Group(),body=new T.Group(),neck=new T.Group();
 group.add(body);body.add(neck);neck.position.y=1.47;
 const joints=[body,neck],limbs=[];
 for(const s of [-1,1]){
   const thigh=new T.Group(),calf=new T.Group(),arm=new T.Group(),forearm=new T.Group();
   body.add(thigh,arm);thigh.add(calf);arm.add(forearm);
   thigh.position.set(.095*s,.89,0);calf.position.set(0,-.414,0);
   arm.position.set(s*.203,1.353,0);forearm.position.set(0,-.308,0);
   joints.push(thigh,calf,arm,forearm);limbs.push({s,thigh,calf,arm,forearm})
 }
 return {group,body,neck,joints,limbs,step:walking(body,limbs,false)}
}
let visiblePeople=[];
export function drawCrowd(...args){drawPeople(visiblePeople,...args)}
export function peopleInView(){return visiblePeople}
export function initPeople(){
 preparePeople();kit();let hero=figure(0xf8f9fc,0x242730,0xa26743,true);
 officers.push(teaBreak(0),teaBreak(1));
 driver=figure(0x45948c,0x53545a,0x955834);driver.group.visible=false;
 for(let j=0;j<6;j++)pullers.push(figure(j%2?0x778aa1:0xbc8141,0x354651,skin[j%4]));
 return hero;
}
const walkers=[];let nextCode=1;
export function crowd(dt,p,drive,t,fast=false,extra=[],ride,speed=0,yaw=0,game){
 if(!walkers.length){
   for(let i=0;i<4;i++)walkers.push({h:false,start:-21,end:27,fixed:-12.7-i*.38,v:i%2?.76:-.85,pos:-18+i*11.33,a:i*2.2});
   for(let i=0;i<5;i++)walkers.push({h:i>2,start:i>2?-51:-8,end:i>2?-34:8,fixed:i>2?7:-33-i*9,v:i%2?.63:-.77,pos:i>2?-41:2.77*i,a:i});
   for(let w of walkers){
    if(w.h){w.fixed=cityX-w.fixed;w.h=false}
    else{const start=w.start;w.start=cityX-w.end;w.end=cityX-start;w.pos=cityX-w.pos;w.v*=-1;w.h=true}
   }
   for(const e of edges)for(let i=0;i<Math.ceil(e.length/(e.width>8?8.7:24));i++){
     let side=i%2===0?1:-1;
     walkers.push({e,start:8,end:e.length-8,fixed:side*(e.width+range(1.32,3.25)),v:pick([-1,1])*range(.74,1.37),pos:range(9,e.length-9),a:range(-pi,pi)})
   }
 }
 let near=[];
 for(let w of walkers){
  w.pos+=dt*w.v;
  if(w.pos<w.start||w.pos>w.end){w.v*=-1;w.pos+=dt*w.v}
  if(w.e&&(abs(w.e.a.x+w.pos*w.e.u-p.x)>73||abs(w.e.a.z+w.pos*w.e.v-p.z)>73))continue;
  let {x,z}=w.e?w.e.at(w.pos,w.fixed):{x:w.h?w.pos:w.fixed,z:w.h?w.fixed:w.pos};
  // Steer along the outer pavement instead of walking through the bottom steps.
  if(abs(abs(x)-stairX)<1.4){
    const side=Math.sign(x);
    for(const centre of bridges){
      const dz=(z-centre)*side;
      if(dz>1&&dz<entry+3)x+=clamp(min(dz-1,entry+3-dz)/2.5)*(side*(stairX+1.4)-x)
    }
  }
  if(game==='cricket'&&abs(x-cityX)<3.65&&z< -30&&z> -54)continue;
  if(game==='sprint'&&abs(x-cityX)<2.79&&z< -10&&z> -54)continue;
  const ds=(p.x-x)**2+(p.z-z)**2;
  if(ds>55*55||solid(x,z,.24))continue;
  const d=Math.sqrt(ds);
  near.push({w,x,z,d,y:.115,yaw:w.e?w.e.angle+(w.v>0?pi:0):w.h?(w.v>0?-pi/2:pi/2):(w.v>0?pi:0),phase:w.pos*4.14+w.a})
 }
 for(const r of officers)r.group.visible=false;let school=[],hits=0;
 for(let e of extra){
   e.d=hypot(p.x-e.x,p.z-e.z);
   if(e.police){
     if(e.d<52){
      const r=officers[e.seat];r.group.visible=true;
      r.group.position.set(e.x,.12,e.z);r.group.rotation.y=e.yaw;r.sip(t)
     }
     continue
   }
   if(e.d<65)(e.uniform?school:near).push(e)
 }
 const byDist=(a,b)=>a.d-b.d;
 const ricks=traffic.filter(v=>v.type===3&&!v.controlled&&!v.unmanned&&hypot(v.x-p.x,v.z-p.z)<37)
   .sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z));
 if(fast)for(const [i,v] of ricks.slice(0,6).entries()){
   const x=v.x-.117*sin(v.yaw),z=v.z-.117*cos(v.yaw);
   near.push({x,z,y:0,w:v.driver??={},look:11-i%2*4,d:hypot(x-p.x,z-p.z),yaw:v.yaw,idle:true,saddle:true})
 }
 near.sort(byDist);
 near.length=min(near.length,fast?43:77);
 school.sort(byDist);school.length=min(school.length,fast?70:126);
 near.push(...school);near.sort(byDist);
 visiblePeople=near;
 if(pending&&t-swung>=(kicking?.235:.09)){
   pending=false;
   if(!drive&&t-swung<(kicking?.57:.46)){
    let target,best=Infinity;
    for(const e of near){
     const dot=-(e.x-p.x)*sin(yaw)-(e.z-p.z)*cos(yaw);
     if(e.saddle||Math.abs((p.y||0)-(e.y||0))>.72||e.d>(kicking?2.12:1.88)||solid((p.x+e.x)*.5,(p.z+e.z)*.5,.03)||dot<e.d*.48||t-e.w.hit<2.36)continue;
     const score=e.d+(e.d-dot)*1.2;
     if(score<best){best=score;target=e}
    }
    if(target){
     const {w,x,z}=target,force=kicking?2.38:1.43;
     Object.assign(w,{hit:t,sign:side,power:kicking?1.98:1.18,px:x,pz:z,dx:-sin(yaw)*force,dz:-cos(yaw)*force});
     punch(true,kicking?1.19:1)
    }
   }
 }
 for(const [index,e] of near.entries()){
   const {w,x,z}=e,rig=pool[index]??=poseRig(),g=rig.group;
   e.rig=rig;
   w.code??=nextCode++;
   e.look??=e.uniform?[0,1,14,12][w.code%4]:(w.code*7+3)%lookCount;
   g.scale.setScalar(e.height||(.93+.10*abs(sin(w.code*31.31))));
   if(!e.saddle&&abs(speed)>(drive?1.8:1.7)&&t>(w.hit??-10)+2.5&&e.d<6&&(drive?gap(ride,e)<.32:e.d<.55)){
    const lateral=(x-p.x)*cos(yaw)-(z-p.z)*sin(yaw)<0?-1:1;
    w.hit=t;w.sign=lateral;w.power=min(6.6,abs(speed)*.34+.75);
    w.dx=(-sin(yaw)*Math.sign(speed)+cos(yaw)*lateral*.74)*w.power;
    w.dz=(-cos(yaw)*Math.sign(speed)-sin(yaw)*lateral*.74)*w.power;
    w.px=x;w.pz=z;hits++;
   }
   g.visible=true;g.position.set(x,e.y??(abs(x)>11?.114:0),z);
   g.rotation.set(0,e.yaw,0,'YXZ');
   rig.step(e.phase??t*9,e.idle?0:.87,e.run?1:0,0,t);
   if(e.saddle){
     rig.body.position.set(0,.071,0);rig.body.rotation.x=-.121;
     for(let {thigh,calf,arm,forearm} of rig.limbs){
       thigh.rotation.x=.85;calf.rotation.x=-1.25;arm.rotation.x=1.09;forearm.rotation.x=.17
     }
   }else gesture(rig,e,t,p);
   if(e.fighter)strikePose(rig,e.swing,e.hand);
   if(e.raise&&rig.limbs){rig.limbs[0].arm.rotation.x=2.54+sin(t*9)*.52;rig.limbs[0].forearm.rotation.x=.29}
   const age=t-w.hit;
   if(age>=0&&age<2.4){
    const down=min(1,age*3.25,max(0,(1.9-age)*1.9)),fly=min(1,age*1.53),u=1-(1-fly)**2,back=min(1,(2.4-age)*1.82);
    const tx=w.px+w.dx*u,tz=w.pz+w.dz*u;
    if(!solid(tx,tz,.18)){g.position.x+=(tx-x)*back;g.position.z+=(tz-z)*back}
    g.position.y+=sin(fly*pi)*min(1.62,.32+w.power*.18)+down*.152;
    g.rotation.z=-w.sign*1.47*down;
    if(rig.limbs)for(let {s,arm,thigh,calf} of rig.limbs){
      arm.rotation.x=down*(1.38+s*.61);thigh.rotation.x=down*(.175+s*.41);calf.rotation.x=-down*.57
    }
   }
 }
 // A driver disappears from the saddle when control transfers to the player.
 pullers.forEach((r,i)=>{r.group.visible=!fast&&!!ricks[i];if(r.group.visible)placeDriver(ricks[i],0,r)});
 return hits
}

let boardingRigs;
export function platform(remaining,p,yaw,outbound,doorZ=-3.66){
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
   let dx=-1.33-(1-t)*2.14,dz=doorZ+(1-t)*(.95*i-.72);
   rig.group.position.set(p.x+cos(yaw)*dx+sin(yaw)*dz,p.y+.09+.28*max(0,t-.72)/.28,p.z-sin(yaw)*dx+cos(yaw)*dz);
   rig.group.rotation.y=yaw+(outbound?pi/2:-pi/2)+Math.atan2(.95*i-.72,2.14);
   rig.step(u*8.83,.93)
 });
}
