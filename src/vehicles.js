import {T,V,scene,pi,tau,cos,sin,rand,range,pick,abs,hypot,max,min,floor,clamp,dark,white,Batch,shadow} from './render.js';
import {sign,X,Z,roadW,near,collider} from './world.js';
const rubber=0x14161b,trim=0x1b2227,glass=0x0b1820,chrome=0xbac4c4,red=0xff2315;
export function wheel(r=.362,w=.284,detail=true){
 const b=new Batch();let h=w/2;
 const spin=(radius,t)=>[h+.009,radius*cos(t),radius*sin(t)];
 const axle=(r1,r2,c,m,n=detail?26:10)=>b.rod([r1,0,0],[r2,0,0],c,m,'trim',n);
 axle(-h,h,r,rubber);
 axle(h,h+.009,r*.777,0x666d72);
 axle(h+.01,h+.014,r*.709,0x141a20);
 if(detail){
  for(let j=0;j<10;j++){
    let a=j*tau/10,P=(l,t)=>[h+.018,r*l*cos(t+a),r*l*sin(t+a)];
    b.quad(P(.13,-.217),P(.699,.01),P(.711,.126),P(.11,.264),0xb8bcc1,'metal');
  }
  axle(h+.01,h+.033,r*.191,0x9ba1a3);axle(h+.033,h+.039,r*.134,0x22262b);
 }else axle(h+.012,h+.023,r*.439,0x747b7f);
 return b.build(null);
}
function shell(b,sections,color,m){
 let prev;
 for(let section of sections){
  const [z,w,crest,belt,bot=.227]=section;
  let ring=[[-w*.91,bot,z],[-w*.997,bot+.14,z],[-w,belt-.112,z],[-w*.965,belt-.025,z],[-w*.854,belt+.045,z],[-w*.681,crest-.016,z],[0,crest,z],[w*.681,crest-.016,z],[w*.854,belt+.045,z],[w*.965,belt-.025,z],[w,belt-.112,z],[w*.997,bot+.14,z],[w*.91,bot,z]];
  if(prev)for(let k=0;k<ring.length-1;k++){
   let c= k===0||k===11?dark(color,.68):color;
   b.quad(prev[k],ring[k],ring[k+1],prev[k+1],c,m)
  }
  prev=ring;
 }
 for(let i of [0,sections.length-1]){
  let [z,w,crest,belt,bot=.227]=sections[i];
  b.wall(0,(bot+belt)/2,z,w*1.92,belt-bot,color,m);
  b.wall(0,(crest+belt)*.5,z,w*1.62,max(.02,crest-belt),color,m)
 }
}
function cabin(b,parts,color,real){
 let prev;
 for(let j=0;j<parts.length;j++){
  let [z,w,high,lw,low]=parts[j];
  let ring=[[-lw,low,z],[-w-.035,high-.055,z],[-w*.86,high,z],[0,high+.024,z],[w*.86,high,z],[w+.035,high-.055,z],[lw,low,z]];
  if(prev)for(let k=0;k<6;k++){
   let window=k===0||k===5||j===1||j===parts.length-1;
   b.quad(prev[k],ring[k],ring[k+1],prev[k+1],window?glass:color,window?'glass':'paint');
  }
  prev=ring;
 }
 for(let i of [-1,1]){
  for(let j=1;j<parts.length;j++){
   let [z,w,y]=parts[j],[z0,w0,y0]=parts[j-1];
   b.rod([i*w0,y0-.018,z0],[i*w,y-.018,z],.045,color,'paint',5,undefined,false)
  }
  let [z,w,y,lw,l]=parts[2];
  b.rod([i*(w+.04),y-.03,z],[i*lw,l,z],.051,trim,'trim',5);
 }
}
function trafficCar(c,b){
 shell(b,[[-2.1,.803,.689,.665],[-1.81,.942,.803,.789],[-1.29,.945,.863,.839],[.72,.93,.932,.902],[1.733,.956,.931,.921],[2.08,.881,.856,.865]],c,'paint');
 cabin(b,[[-1.02,.8,.846,.85,.83],[-.356,.676,1.442,.87,.88],[.35,.677,1.476,.868,.912],[.827,.661,1.45,.883,.912],[1.574,.782,.928,.834,.89]],c,false);
 b.box(0,.475,-2.11,1.05,.249,.042,trim,'trim');
 b.box(0,.243,0,1.743,.204,3.944,rubber,'trim');
 for(let i of [-1,1]){
  b.box(i*.67,.615,-2.098,.336,.121,.042,0xfffbdc,'glow');
  b.box(i*.631,.711,2.086,.456,.144,.05,red,'glow');
  b.box(i*.937,1,-.656,.177,.128,.147,c,'paint')
 }
 b.wall(0,.532,2.09,.47,.216,white,'plate');
}
function cng(b){
 const green=0x098242;
 b.box(0,.52,0,1.384,.437,2.284,green,'paint');
 b.box(0,.71,.797,1.471,.493,.835,green,'paint');
 b.box(0,.97,.798,1.411,.07,.73,0xdcb638,'trim');
 b.box(0,1.289,.956,1.418,.59,.412,0x242824,'trim');
 b.wall(0,1.316,1.174,.973,.363,0x2c4344,'glass');
 b.box(0,1.63,.069,1.475,.185,2.262,0x171c19,'trim');
 b.box(0,1.746,.054,1.338,.092,2.095,0x202423,'trim');
 b.box(0,.891,-1.03,1.289,.31,.281,green,'paint');
 b.quad([.621,.98,-1.181],[-.621,.98,-1.181],[-.67,1.557,-.97],[.67,1.557,-.97],0x152326,'glass');
 for(let i of [-1,1]){
  for(let z of [-.965,.074,.851])b.box(i*.674,1.115,z,.063,.884,.066,0x202c27,'trim');
  for(let j=0;j<5;j++)b.box(i*.697,.812+j*.14,-.01,.021,.023,1.95,0x596b61,'trim');
  b.box(i*.495,.803,-1.191,.202,.143,.036,0xffefae,'glow');
  b.box(i*.543,.723,1.221,.162,.189,.05,0xff442b,'glow');
 }
 b.box(0,.797,-.23,1.22,.529,.306,0x202825,'trim');
 b.box(0,1.102,-.63,.452,.411,.354,0xad946d,'trim');
 b.box(0,1.431,-.625,.222,.231,.224,0x6c4432,'trim');
 sign(b,31,0,.731,1.225,.589,.237);
 b.box(0,.34,1.192,1.499,.112,.109,chrome,'metal')
}
function bus(b,c){
 b.box(0,1.763,0,2.548,2.88,8.86,c,'paint');
 b.box(0,2.342,0,2.592,1.209,8.916,0x1b3037,'glass');
 b.box(0,1.256,0,2.586,.523,8.922,0xf4dec4,'trim');
 b.box(0,1.201,0,2.605,.166,8.958,0xe34c29,'trim');
 b.box(0,3.203,0,2.564,.179,8.897,0xe3dfce,'trim');
 for(let i of [-1,1]){
  for(let j=-4;j<=4;j++)b.box(i*1.312,2.334,j*1.087,.072,1.292,.098,0x2a3130,'trim');
  b.box(i*.918,.812,-4.456,.496,.21,.088,0xfffbd9,'glow');
  b.box(i*1.024,.793,4.466,.33,.405,.094,0xe22417,'glow');
  b.box(i*1.419,2.285,-4.596,.199,.54,.171,trim,'trim');
  b.box(i*1.291,2.607,-4.592,.415,.08,.425,trim,'trim')
 }
 b.wall(0,.752,4.451,.51,.231,white,'plate');
 b.frame(0,0,pi);sign(b,32,0,2.938,4.482,2.275,.454);
 b.frame();sign(b,35,0,1.339,4.495,2.294,.578)
}
function makeVehicle(type,color){
 let b=new Batch();
 if(type===0)trafficCar(color,b);
 if(type===1)cng(b);
 if(type===2)bus(b,color);
 let [track,r,base,len]=[[.855,.324,1.346,4.3],[.652,.246,.774,2.63],[1.202,.467,2.895,9.35]][type];
 for(let s of [-1,1])for(let f of [-1,1]){
  if(type===1&&f<0&&s>0)continue;
  let x=type===1&&f<0?0:s*track;
  for(let d of [1,-1].slice(0,x===0?2:1)){
   let k=s*d;
   b.rod([x-.114*k,r,base*f],[x+.132*k,r,base*f],r,rubber,'trim',12);
   b.rod([x+.132*k,r,base*f],[x+.151*k,r,base*f],r*.61,0xaaa89f,'trim',10);
   b.rod([x+.151*k,r,base*f],[x+.167*k,r,base*f],r*.307,0x3a4447,'trim',8);
  }
 }
 let g=b.build(null);
 g.add(shadow(0,0,track*3.95,len*1.46,.87));
 return g;
}
export const traffic=[];
export function addTraffic(){
 const pool=[0xe6ebe6,0x526773,0x982925,0xc7b9a6,0x1d2832,0xe9ece7].map(c=>makeVehicle(0,c));
 const green=makeVehicle(1),buses=[makeVehicle(2,0x139a80),makeVehicle(2,0x1976ab),makeVehicle(2,0xde3d2e)];
 for(let axis=0;axis<2;axis++){
  for(let i=0;i<7;i++)for(let s of [-1,1]){
   let n=i===3?7:3;
   for(let k=0;k<n;k++){
    let type=i===3&&k===3?2:rand()<.45?1:0;
    let o=(type===0?pick(pool):type===1?green:pick(buses)).clone();
    let pos=-305+(k+range(.1,.8))*615/n;
    let lane=i===3?(type===2?6.65:pick([2.72,7.26,2.72])):3.15;
    if(i===3&&axis===0){
     if(s===1&&k===3){pos=4;lane=6.57}
     if(s===-1&&k===3)pos=-81;
     if(s===-1&&k===4){pos=3;lane=2.74;type=1;o=green.clone()}
     if(pos>9&&pos<105)pos=111;
    }
    let fixed=(axis===0?X:Z)[i]+(axis===0?1:-1)*s*lane;
    let speed=(type===2?7:type===1?5.7:8.35)+range(0,2.6);
    let a={axis,s,i,fixed,pos,speed,vel:speed,type,o,len:type===2?9.35:type===1?2.6:4.32,width:type===2?2.62:type===1?1.48:1.94};
    o.rotation.y=axis===0?(s>0?pi:0):-s*pi/2;
    a.x=axis?pos:fixed;a.z=axis?fixed:pos;o.position.set(a.x,0,a.z);
    scene.add(o);traffic.push(a)
   }
  }
 }
}
export function animateTraffic(dt,t,focus,pCar,ped,busYaw=0){
 let busX=abs(sin(busYaw))*9.2+abs(cos(busYaw))*2.66,busZ=abs(cos(busYaw))*9.2+abs(sin(busYaw))*2.66;
 let signal=floor(t/13)%2;
 for(let a of traffic){
   const {axis,fixed,pos,s,vel,type}=a;
   const lanes=axis?X:Z,j=near(lanes,pos);
   const dist=(lanes[j]-pos)*s-roadW(j)-a.len*.5-1.2;
   let want=a.speed;
   if(signal!==axis&&dist>-.65&&dist<16)want=min(want,max(0,dist*1.28));
   function check(otherAxis,of,op,ol,ow){
    if(abs(of-fixed)>ow*.5+a.width*.5+.33)return;
    let dx=(op-pos)*s;
    if(dx>0&&dx<23)want=min(want,max(0,(dx-(a.len+ol)/2-1.65)*1.12))
   }
   for(let o of [pCar,ped])if(o)check(axis,axis?o.z:o.x,axis?o.x:o.z,o===ped?.66:(axis?busX:busZ),o===ped?.68:(axis?busZ:busX));
   for(let o of traffic)if(a!==o&&axis===o.axis&&o.s===s)check(axis,o.fixed,o.pos,o.len,o.width);
   a.vel=clamp(want,max(0,vel-dt*14),vel+dt*3.63);
   a.pos+=dt*a.vel*s;
   if(abs(a.pos)>330)a.pos=-329.8*s;
   a.x=axis?a.pos:fixed;a.z=axis?fixed:a.pos;
   a.o.visible=hypot(a.x-focus.x,a.z-focus.z)<142;
   if(a.o.visible)a.o.position.set(a.x,0,a.z)
 }
}

export function stand(){
 for(let [x,z,yaw] of [[-9.18,17.45,-.18],[9.22,65,pi],[9.3,-71,pi],[-117.2,71,pi],[-219,-112,1.5],[101,242,.1],[110,256,-2.8],[-280,-209,pi/2]]){
  collider(x,z,1.08,2.21,false,true);
  let b=new Batch();b.frame(x,z,yaw);
  let rr=0xb22c19,gold=0xffbf29;
  for(let [dx,dz] of [[-.513,.709],[.513,.709],[0,-.978]]){
    for(let j=0;j<18;j++){
      let a=j*tau/18,t=(j+1)*tau/18;
      let p=[dx,.359+cos(a)*.33,dz+sin(a)*.33],q=[dx,.359+cos(t)*.33,dz+sin(t)*.33];
      b.rod(p,q,.028,rubber,'trim',5,.028,false);
      b.rod([dx,.36,dz],p,.006,0xcbccc4,'trim',3,.006,false)
    }
    b.rod([dx,.361,dz],[0,.761,dz+.095],.026,0x2d6146,'trim')
  }
  b.rod([0,.359,-.98],[0,1.155,-.749],.03,chrome,'trim');
  b.rod([-.258,1.137,-.75],[.258,1.137,-.75],.024,chrome,'trim');
  b.rod([0,.454,-.391],[0,.918,-.196],.032,0x285243,'trim');
  b.rod([0,.463,-.383],[0,.736,-.876],.029,0x346854,'trim');
  b.box(0,.939,-.213,.223,.082,.298,0x4f2e1c,'trim');
  b.box(0,.481,.405,.926,.092,1.136,0x17695e,'trim');
  b.box(0,.676,.71,.911,.34,.658,rr,'trim');b.box(0,.891,.71,.94,.092,.65,0x164ea2,'trim');
  b.box(0,1.116,.987,.981,.515,.156,0x105649,'trim');
  b.box(0,1.318,.998,1,.067,.2,gold,'trim');
  for(let i=0;i<14;i++){
   let a=pi*i/14,t=pi*(i+1)/14,cp=(r,d)=>[.546*cos(r),1.247+.579*sin(r),d];
   b.quad(cp(a,.28),cp(t,.28),cp(t,1.087),cp(a,1.087),i%3?rr:0xf29227,'trim');
   b.quad([0,1.246,1.087],cp(a,1.087),cp(t,1.087),[0,1.246,1.087],i%2?0xdc412b:0xe49b21,'trim');
  }
  sign(b,41,0,1.426,1.093,.494,.231);
  for(let i of [-1,1]){
    for(let z of [.31,1.05])b.rod([i*.449,.838,z+.029],[i*.541,1.257,z],.024,0xf4bf29,'trim');
    b.box(i*.426,.71,1.068,.1,.309,.062,0x0b949e,'trim');
    for(let j=0;j<3;j++)b.rod([i*(.098+j*.132),1.113,1.061],[i*(.098+j*.132),1.113,1.104],.054,j%2?0xf04231:gold,'trim',7)
  }
  let g=b.build(scene,true);let o=shadow(x,z,2.06,3.56);o.rotation.z=yaw;g.add(o)
 }
}
