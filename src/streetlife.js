import {cityX,dcZ} from './streets.js';
import {Batch,pi,sin,cos,floor,min,max,abs,clamp,hypot} from './render.js';
import {traffic,gap} from './vehicles.js';
import {damage} from './impact.js';
import * as audio from './audio.js';

// Absolute event times keep animation, traffic lights and captions in sync at any frame rate.
export const life={time:776,rush:null,rally:null,cross:null,wet:false,bubbles:[],smoke:false,
 nextCross:6,nextStorm:124,clearAt:0,nextClash:65,lastCall:-1,steppedOut:null};
const students=Array.from({length:224},()=>({}));
const teams=Array.from({length:18},()=>({}));
const shots=[],officers=[{},{}];
const banter=[
 ['এই টাকলা, কই যাস?', 'টাকলা, গেট পর্যন্ত আয়!', 'ভাই, আমার কাল পরীক্ষা!', 'টাকলা, চা খাবি?'],
 ['এই মুরগি, পালাস কেন?', 'মুরগি, সামনে আয়!', 'কোচিংয়ের টাইম শেষ!', 'মুরগি, রাস্তা ছাড়!']
];
const centre=100;
const near=(p,x,z,d)=>hypot(p.x-x,p.z-z)<d;
export function dismissal(t,dc){
 life.time=dc?960:780;
 life.rush={start:t,z:dc?dcZ:0,dc};
 for(let w of students)delete w.hit
}
export function dismount(v,t){
 life.steppedOut={x:v.x-1.17*cos(v.yaw),z:v.z+1.17*sin(v.yaw),a:v.yaw+pi/2,t}
}
export function clash(t){
 life.rally={start:t,next:t+.25,i:0,peace:0,reply:t+.6,thump:t+.35};
 for(let w of teams)delete w.hit;
 if(!shots.length)for(let i=0;i<15;i++){
   const b=new Batch();
   if(i%3===0){
     b.box(0,0,0,.26,.148,.146,0xb85b32,'trim');b.box(.091,.047,.013,.132,.066,.114,0xd18d68,'trim')
   }else if(i%3===1){
     b.rod([0,-.148,0],[0,.118,0],.071,0x83deeb,'trim',7,.064);b.rod([0,.115,0],[0,.19,0],.036,0x1266cb,'trim',7);
     b.rod([0,-.071,0],[0,.053,0],.075,0xf9ffff,'trim',7)
   }else{
     b.rod([0,-.171,0],[0,.147,0],.023,0xf5d59e,'trim',6,.139);
     b.rod([0,.121,0],[0,.167,0],.125,0xdea32e,'trim',6)
   }
   let o=b.build();o.visible=false;shots.push({o,start:-10});

 }
 for(let r of shots)r.start=-10
}
export function stopClash(t){
 life.rally=null;life.nextClash=t+152;life.smoke=false;life.bubbles=[];
 for(let r of shots)r.o.visible=false;

}
export const inClash=p=>!!life.rally&&near(p,0,centre,26);
export function calm(t,p){
 if(!inClash(p)||life.rally.peace)return false;
 life.rally.peace=t+1.42;
 audio.whistle();return true
}
export function stepClock(t,dt,p,sky,toast,allowEvents=true,playing=false){
 const before=floor(life.time);
 life.time+=dt/5;
 if(life.time>=1050)life.time=754;
 if(!playing&&floor(life.time)!==before&&[780,960].includes(floor(life.time))){
   dismissal(t,life.time>=960);
   toast('Rush hour  ·  '+(life.rush.dc?'Dhaka College':'City College')+' ছুটি!')
 }
 if(!allowEvents)return;
 if(life.clearAt&&t>=life.clearAt){sky(life.beforeStorm??0);toast('Skies clearing  ·  Normal fares')}
 else if(t>life.nextStorm&&!life.wet){sky(2,true);toast('হঠাৎ বৃষ্টি!  ·  Slippery roads  •  Fares ×2')}
 if(!life.rally&&t>life.nextClash&&near(p,0,centre,43)){clash(t);toast('Science Lab Clash')}
}
export function trafficStop(t){
 if(life.rally)return {z:centre,span:20};
 if(life.rush&&t-life.rush.start<30)return life.rush;
 return life.cross
}
function rush(out,t,p){
 const r=life.rush;if(!r)return;
 let age=t-r.start;
 if(age>48){life.rush=null;return}
 if(!near(p,r.dc?-8:cityX,r.z,90))return;
 const parked=traffic.filter(a=>a.parked&&!a.controlled&&abs((r.dc?a.z:cityX-a.x)-r.z)<=11&&abs((r.dc?a.x:a.z)+5)<26);
 for(let i=0;i<students.length;i++){
   const w=students[i],lane=i%7,row=floor(i/7),u=age-row*.84-(i%4)*.16;
   if(u<0||u>21)continue;
   const z0=(lane-3)*.72,progress=u*(2.88+.38*sin(i*23));
   const turn=34.85+(i%3)*.59,side=(row+lane)%2===0?1:-1;
   let x=-23+min(turn,progress),z=r.z+z0*(1+clamp((x+14)*.15,0,1.4))+side*max(0,progress-turn);
   if(progress>turn)z+=side*.37*sin(i*5);
   // Resolve parked traffic in the gate's local coordinates.
   for(const a of parked){
     const ax=r.dc?a.x:a.z,az=r.dc?a.z:cityX-a.x;
     if(!a.parked||a.controlled||abs(az-r.z)>11||abs(ax-x)>3)continue;
     const h=a.len*.5+.39;
     if(abs(z-az)<h)z+=(az>r.z?-1:1)*(h-abs(z-az))*clamp((3-abs(ax-x))/(2.69-a.width*.5),0,1)
   }
   if(!r.dc)[x,z]=[cityX-z,x];
   out.push({w,uniform:true,x,z,yaw:(progress<turn?-pi/2:side>0?pi:0)-(r.dc?0:pi/2),phase:u*9+i,run:true,raise:i%17===0})
 }
}
function incident(out,t,dt,p,v,callbacks){
 const a=life.rally;if(!a)return;
 let u=t-a.start,d=hypot(p.x,p.z-centre);
 if((a.peace&&a.peace<=t)||u>68&&!a.peace){
   if(a.peace&&d<26)callbacks.bonus();
   else if(d<45)callbacks.toast('Science Lab  ·  Traffic moving');
   stopClash(t);return
 }
 if(d>76){for(const r of shots)r.o.visible=false;return}
 const wave=sin(u*1.24)*1.42;
 let leaders=[];
 for(let i=0;i<teams.length;i++){
   const w=teams[i],s=i%2===0?-1:1,k=floor(i/2);
   const cycle=u*1.15+k*1.31+(s+1)*.27;
   let x=s*(.57+(k%3)*.15+1.65*Math.max(0,sin(k*.8+u*2.02)))+wave;
   let z=centre-4.2+k*1.06+.19*cos(1.5*u+k);
   if(a.peace)x+=s*(1.42-a.peace+t)*3;
   const close=!v&&near(p,x,z,1.52)&&!a.peace;
   const swing=a.peace?1:cycle%1;
   const actor={x,z,w,uniform:true,fighter:true,hand:floor(cycle)%2?-1:1,
      yaw:close?Math.atan2(x-p.x,z-p.z):s*pi/2,phase:u*10+k,swing,run:true};
   if(t-w.hit<2.39)actor.swing=1;
   if(close&&actor.swing>.099&&actor.swing<.32&&a.reply<t){
    a.reply=t+1.15;callbacks.slow(.64);audio.punch(true,.44)
   }
   out.push(actor);leaders.push(actor)
 }
 if(!a.peace){
   if(t>a.thump&&d<18){audio.punch(true,.19);a.thump=t+.43+abs(sin(t*7))*.6}
   const call=floor(u/3.44);
   for(let i=0;i<2;i++){
    const actor=leaders[(call*6+i*5)%18];
    if(t-actor.w.hit<2.35)continue;
    life.bubbles.push({x:actor.x,y:2.05,z:actor.z,team:i?'Dhaka College':'City College',
     line:banter[i][call%banter[i].length]})
   }
 }
 for(const [seat,w] of officers.entries()){
  const officer={w,x:11.97,z:centre-3.65+seat*1.23,yaw:1.43-seat*.34,police:true,seat};
  out.push(officer);
  if(!seat)life.bubbles.unshift({x:officer.x,y:1.8,z:officer.z,police:true,team:'বাংলাদেশ পুলিশ',line:'এদের মারামারি যে কেন লাগে, তা কেউ জানে না।'})
 }
 if(v&&d<8.6&&!a.peace){
   v.hp=max(0,v.hp-dt*1.22);callbacks.slow(Math.exp(-.54*dt))
 }
 if(!a.peace&&a.next<=t){
   const j=a.i++,r=shots[j%shots.length],thrower=leaders[(j*5)%18],side=j%2?1:-1;
   Object.assign(r,{start:t,x:thrower.x,z:thrower.z,goalX:-side*(6.8+cos(j)*2),goalZ:centre+sin(j*12.31)*6,hit:false,length:1.09+.31*abs(sin(j))});
   a.next=t+.265;thrower.raise=true
 }
 for(let r of shots){
   let f=(t-r.start)/r.length;
   r.o.visible=!r.hit&&f<=1;
   if(!r.o.visible)continue;
   let x=r.x+(r.goalX-r.x)*f,z=r.z+(r.goalZ-r.z)*f,y=1.49*(1-f)+4*f*(1-f)*1.74;
   r.o.position.set(x,y,z);r.o.rotation.set(f*11,8*f,16*f);
   if(v&&y<([1.53,1.98,3.35,1.92,1.74][v.type])&&gap(v,{x,z})<.18){
     damage(v,3.5,((x-v.x)*sin(v.yaw)+(z-v.z)*cos(v.yaw))<0);
     callbacks.slow(.81);audio.bump();r.hit=true
   }else if(!v&&y<1.83&&near(p,x,z,.47)){callbacks.slow(.31);r.hit=true}
 }
}
export function extras(t,dt,p,v,callbacks){
 const out=[];life.bubbles=[];life.smoke=false;
 rush(out,t,p);incident(out,t,dt,p,v,callbacks);
 if(!life.cross&&t>life.nextCross&&abs(p.x)<17&&p.z<911&&p.z>-470){
   life.cross={start:t,z:p.z+(v?-cos(v.yaw)*17:12),side:floor(t)%2?1:-1};life.nextCross=t+11+abs(sin(t))*5
 }
 const c=life.cross;
 if(c){
   let f=clamp((t-c.start-.63)/5,0,1);
   if(f>=1)life.cross=null;
   else out.push({w:c,x:c.side*(12.57-f*25.14),z:c.z+f*1.6,run:true,idle:!f,phase:t*13,yaw:c.side*pi/2,raise:true})
 }
 const e=life.steppedOut;
 if(e&&t-e.t<7){
   out.push({w:e,x:e.x-sin(e.a)*min(t-e.t,2.6),z:e.z-cos(e.a)*min(t-e.t,2.6),yaw:e.a,idle:t-e.t>2.6,phase:t*6})
 }
 let bell=false,bus=false;
 for(let a of traffic){
   if(!near(a,p.x,p.z,39))continue;
   if(a.type===3)bell=true;
   if(a.type!==2)continue;
   bus=true;
   if(a.controlled||a.parked||!a.loading)continue;
   a.queue??=[{},{},{}];
   for(let i=0;i<3;i++){
     let u=(4.3+t-a.hold-.62*i)/2.58;
     if(u<0||u>=1)continue;
     let x=-1.33-(1-u)*3.1,z=a.model.doorZ+(i-1)*(1-u);
     out.push({w:a.queue[i],x:a.x+x*cos(a.yaw)+z*sin(a.yaw),z:a.z+z*cos(a.yaw)-x*sin(a.yaw),yaw:a.yaw-pi/2,phase:u*16})
   }
 }
 audio.ambience(t,bell,bus,inClash(p),!!life.rush&&near(p,life.rush.dc?-8:cityX,life.rush.z,48));
 return out
}
