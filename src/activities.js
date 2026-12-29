import {banks,benches,nearLake} from './water.js';
import {Batch,scene,shadow,pi,clamp,abs,sin,cos,max,min} from './render.js';
import {cityX as X,marketZ,dcZ,arcadeZ,ttcZ} from './streets.js';
import {lanes,finish,stops} from './challenges.js';
import {stalls} from './bazaar.js';

// Keep identities and outfits when a person leaves the camera. The crowd
// renderer only allocates poses for people close enough to see.
const regulars=[];
function local(x,z,yaw,look,who,line,game,label){
 regulars.push({x,z,y:.12,yaw,look,who,line,game,label,job:!!game,w:{},idle:true})
}
local(X-1.92,-14.41,-2.76,7,'সিয়াম','উঠান পর্যন্ত রেস দিবি?','sprint','Race Siam');
local(X+1.84,-34.67,2.69,11,'রাফি','এক ওভারে বারো রান, পারবি?','cricket','Play cricket');
local(X+2.19,-19.37,2.71,10,'শুভ','বাইক রেডি। তিনটা পার্সেল দিবি?','courier','Deliver parcels');
local(X-2.65,-25.4,-1.66,13,'নিশাত','ক্লাস শেষে ছাদে আসিস!');
local(X-1.76,-25,-4.87,12);
local(X+2.45,-28,1.49,6,'স্যার','আজ কিন্তু সারপ্রাইজ টেস্ট!');
local(X-4.38,-38.4,-1.18,1,'তানিম','ছক্কা হলে চা আমার!');
local(X-3.83,-39.21,-1.94,5);
local(X+4.66,-42,1.26,14,'রূপম','আজকে আমি আম্পায়ার।');
local(X+4.9,-43.22,2.13,9);
local(X-4.34,-49,-2.05,0,'সাকিব','বল জানালায় মারিস না ভাই!');
local(X-5.08,-48.13,-.99,11);
local(X+4.17,-50.9,2.47,2);
for(const [x,z,look,who,line] of [
 [X+8.2,-12.25,3,'মামা','চা দিব নাকি লেবু পানি?'],
 [X-7.6,-12.36,13,'তিথি','ফুচকায় একটু ঝাল বেশি দেন!'],
 [-12.61,89,4,'ইমন','মিরপুরের বাস গেল নাকি?'],
 [12.94,100,10,'শুভ','পার্সেলটা এইদিকে ভাই!'],
 [-12.87,138,8,'চাচা','এই ভিড়ে হাঁটাই ভালো!'],
 [-12.89,dcZ-5.5,1,'রাকিব','নিউ মার্কেট যাবি?'],
 [-12.8,dcZ+6.6,14,'আসিফ','মাঠে আসিস বিকেলে।'],
 [-12.75,marketZ,2,'সায়মা','দাম কিন্তু অর্ধেক বলবি!'],
 [-13,ttcZ-6,6,'ম্যাডাম','রিকশা, খালি আছেন?'],
 [-12.8,arcadeZ+7,0,'সাদ','উদ্ভাসের শিটটা আনছিস?'],
 [-716,-11.6,15,'মীম','হাতির সামনে ছবি তুলবি?']
]){
 const horizontal=x< -40;
 local(x,z,horizontal?-2.28:-.86,look,who,line);
 local(x+(horizontal?.94:.7),z+(horizontal?.58:-.79),horizontal?.83:2.48,(look+5)%16)
}
for(const {x,z,a,id} of stalls)local(x-(a?1:0),z-(a?0:1.02),a?-pi/2:pi,[8,3,10,6,5,4,2][id]);
const dates=[
 [16,17,'আকাশ','আবার নৌকায় উঠবি?','তিথি','আরেক চক্কর চল!'],
 [19,18,'রাইসা','চা খেয়ে বাসায় ফিরি?','আদিব','আগে সূর্যটা ডুবুক।'],
 [20,21,'তানভীর','ছবিটা অনেক সুন্দর হইছে।','মীরা','দেখাও দেখি!']
];
const pairs=Array.from({length:18},()=>[{},{}]);
function lakeside(out,bubbles,t,p,quiet){
 if(!nearLake(p))return;
 let active=false;
 for(const [i,[x,z,yaw]] of benches.entries()){
   if((p.x-x)**2+(p.z-z)**2>52**2)continue;
   const people=dates[i];
   for(const j of [0,1]){
    const pair=j*2-1,w=pairs[i][j];
    out.push({w,x:x+pair*.282,y:.12,z,yaw,pair,delay:i+1,look:people[j],bench:true,idle:true});
    if(!active&&!quiet&&Math.hypot(p.x-x,p.z-z)<4.9&&t%15<8&&j===Math.floor(t%15/4)&&!(t-w.hit<2.4)){
      bubbles.push({x:x+pair*.282,y:1.745,z,team:people[2+j*2],line:people[3+j*2]});active=true
    }
   }
 }
 // The two partners travel the same arc at matched cadence, with a
 // small glance toward each other. Offset follows the tangent of the shore.
 for(let i=3;i<pairs.length;i++){
   const side=i%2,sign=side?1:-1,k=Math.floor((i-3)/2);
   const base=[-44,-88,-135,-208,-307,-394,43,104][k];
   const f=.074*t+i*1.74,z=base+Math.sin(f)*12;
   if(abs(p.z-z)>54)continue;
   const edge=banks(z)[side],x=edge+sign*2.08;
   if(abs(p.x-x)>54)continue;
   const slope=(banks(z+.4)[side]-banks(z-.4)[side])/.8;
   const yaw=Math.atan(slope)+(cos(f)>0?pi:0);
   for(const j of [0,1]){
    const pair=j*2-1;
    out.push({w:pairs[i][j],x:x+pair*.307*cos(yaw),z:z-pair*.307*sin(yaw),y:.128,
     pair,delay:i,yaw,phase:sin(f)*48+i,look:dates[i%3][j],idle:abs(cos(f))<.085})
   }
 }
}
export function offer(p,t){
 let dist=3.78**2,host;
 for(const n of regulars){
   if(!n.game||n.w.hit>t-2.4)continue;
   const d=(p.x-n.x)**2+(p.z-n.z)**2;
   if(d<dist){dist=d;host=n}
 }
 return host&&{type:'game',id:host.game,label:host.label}
}
export function residents(out,bubbles,t,p,a,quiet){
 lakeside(out,bubbles,t,p,quiet);
 let nearest=6.5**2,speaker;
 for(const n of regulars){
   if(abs(p.x-n.x)>49||abs(p.z-n.z)>49||a&&n.game===a.kind)continue;
   if(a?.kind==='sprint'&&abs(n.x-X)<2.4)continue;
   const d=(p.x-n.x)**2+(p.z-n.z)**2;
   if(n.who&&(!n.game&&d<13||n.game)&&d<nearest&&!(t-n.w.hit<2.4)){
     speaker=n;nearest=d
   }
   n.wave=!!a&&a.kind==='cricket'&&a.outcome>1&&d<300;
   out.push(n)
 }
 if(!a&&!quiet&&speaker&&!bubbles.length&&t%12<5.7){
   const {x,z,who,line,w}=speaker;
   w.chat=t+.65;
   bubbles.push({x,y:2.01,z,team:who,line})
 }
 if(!a)return;
 if(a.kind==='sprint'){
   let jump=0;
   for(const z of lanes)jump=max(jump,.95*(1-((a.rival-z)/2.18)**2));
   out.push({w:a.actor,x:X+.84,y:.12+jump,z:a.rival,yaw:0,look:7,run:true,idle:t<a.start||a.rival<=finish,phase:a.rival*2.24})
 }else if(a.kind==='cricket'){
   const u=(t-a.release)/a.flight;
   out.push({w:a.actor,x:X-.45,y:.12,z:-52.56+clamp(1+u*2)*1.41,yaw:pi,phase:t*11,look:11,
     idle:u<-.49||u>0,run:u>-.49&&u<0,bowl:clamp((u+.21)*2.68)})
 }else{
   const stop=stops[a.stage];
   if(stop&&abs(p.z-stop.z)<44)out.push({w:a.actor,x:12.16,y:.12,z:stop.z+2.7,yaw:1.14,idle:true,wave:true,look:[7,0,9][a.stage]})
 }
}
let course,pitch,ball,bat,spot;
function raceCourse(){
 const b=new Batch();
 for(const z of lanes){
   for(const i of [-1,0,1])b.box(i*2.47,.17,z,.055,.32,.065,0xf7c03d,'trim');
   for(let j=-5;j<5;j++)b.box((j+.5)*.5,.34,z,.5,.085,.065,j%2?0xff6a32:0xffedac,'glow');
   b.flat(0,.021,z+2.12,4.96,.12,0xf1c04e,'glow')
 }
 for(let j=0;j<2;j++)for(let i=-9;i<9;i++)b.flat((i+.5)*.3,.023,finish+.3*j,.3,.3,(i+j)%2?0x172035:0xffedc1,'trim');
 for(const i of [-1,1]){
   b.box(i*2.7,1.16,finish,.064,2.32,.064,0xffd15d,'trim');
   b.box(i*3.06,2,finish,.72,.54,.054,0xd23c29,'trim')
 }
 course=b.build(scene);course.position.set(X,.125,0)
}
function cricketKit(){
 const b=new Batch();
 for(const z of [-34.19,-50.6]){
   const dz=z< -40?1:-1;
   for(let i=-1;i<=1;i++)b.rod([i*.104,0,z],[i*.104,.733,z],.026,0xf5c064,'trim');
   b.box(0,.749,z,.281,.034,.041,0xfef1c7,'trim');
   b.flat(0,.016,z+dz,3.31,.052,0xf7f6ff,'trim');
   for(const s of [-1,1])b.flat(s*1.28,.016,z,.045,2,0xf7f6ff,'trim')
 }
 pitch=b.build(scene);pitch.position.set(X,.124,0);
 const stick=new Batch();
 stick.rod([0,.15,0],[0,-.244,0],.029,0x214064,'trim');
 stick.box(0,-.53,0,.152,.65,.062,0xf4c689,'trim');
 stick.box(0,-.39,0,.143,.215,.068,0x126950,'trim');
 stick.box(0,-.49,0,.15,.034,.072,0xe4a526,'trim');
 bat=stick.build(pitch);
 const red=new Batch();
 for(let i=0;i<8;i++){
   const u=i*pi/8,v=u+pi/8,r=.102;
   red.rod([0,-r*cos(u),0],[0,-r*cos(v),0],r*sin(u),i===4?0xfff4eb:0xff3826,'glow',10,r*sin(v),false)
 }
 ball=red.build(pitch);spot=shadow(0,0,.39,.35);pitch.add(spot)
}
export function sportPose(a,t,hero){
 if(course)course.visible=a?.kind==='sprint';
 if(pitch)pitch.visible=a?.kind==='cricket';
 if(a?.kind==='sprint'&&!course)raceCourse();
 if(a?.kind!=='cricket')return;
 if(!pitch)cricketKit();
 const u=clamp((t-a.release)/a.flight,0,1.24),stroke=clamp((t-a.swing)/.48);
 const lift=sin(pi*stroke),turn=sin(clamp(stroke*1.65)*pi);
 hero.body.rotation.y=-.31+.61*turn;
 for(const {s,arm,forearm} of hero.limbs){
   arm.rotation.x=.63+lift*.88;
   arm.rotation.z=(s<0?.71:.13)-.29*turn;
   forearm.rotation.x=.44+lift*.37;
   forearm.rotation.z=s<0?.63:-.24
 }
 bat.visible=hero.group.visible;
 bat.position.set(-.162-.12*turn,1.035+.44*lift,-35.422-.158*lift);
 bat.rotation.set(.39+2.36*turn,-.22*turn,.66-1.52*lift,'YXZ');
 let x=.02+a.curve*sin(pi*min(1,u)),z=-50.89+15.26*u;
 let y=u<.69?1.82-1.71*(u/.69)**2:.11+(u-.69)*3.01-(u-.69)**2*2.77;
 if(a.outcome>0){
   const travel=t-a.swing,dir=a.stage%2?1:-1;
   x=.09+dir*travel*(a.outcome>2?7:3);
   z=-35.63-travel*(a.outcome>2?19:8);
   y=.73+travel*(a.outcome*2.2-5.36*travel)
 }
 ball.visible=t>=a.release&&z> -55.8&&z< -34.1;
 ball.position.set(x,max(.12,y),z);
 ball.rotation.x=t*14;
 spot.visible=ball.visible;spot.position.set(x,.029,z);
 spot.material.opacity=.65/(1+.4*y)
}
