import {bridges,stairX,entry,steps,tread,rise,landingEdge,deckHeight,heightAt} from './footbridge.js';
import {benches} from './water.js';
import {lakeMeshes,lakeView} from './lake.js';
import {plaques,trainingGate,dhakaCollege,universityGate,jigatola,shops} from './gates.js';
import {coast,dcZ,ttcZ,marketZ,labaidZ,bridgeZ,duGate} from './streets.js';
import {campusArt,paving,curbDetails} from './details.js';
import {bazaar} from './bazaar.js';
import {parkHidden,T,V,scene,pi,tau,cos,sin,range,pick,rand,round,abs,floor,hypot,max,min,clamp,paint,texture,dark,Batch,white,U} from './render.js';
import {edges,nodes,streets,snap,project,inLake} from './streets.js';
import {campus,frontage,newMarket,initBoards,badge} from './landmarks.js';
export {places,roadAt} from './streets.js';
export const bounds=[],mapBuildings=[],chunks=[];
const cells=new Map();
const key=(x,z)=>x+4096*z;
export function nearby(x,z){return cells.get(key(floor(x/20),floor(z/20)))||[]}
export function collider(x,z,w,d,low=false,prop=false,yaw=0){
 const c=cos(yaw),s=sin(yaw),dx=abs(c*w/2)+abs(s*d/2)+3,dz=abs(s*w/2)+abs(c*d/2)+3;
 const o={x,z,w:w/2,d:d/2,low,prop,c,s};bounds.push(o);
 for(let i=floor((x-dx)/20);i<=floor((x+dx)/20);i++)for(let j=floor((z-dz)/20);j<=floor((z+dz)/20);j++){
  const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)
 }
 if(!prop&&w*d>7)mapBuildings.push({x,z,w,d,yaw})
}
export function solid(x,z,r,detail=true){
 for(const b of nearby(x,z)){
   if(!detail&&(b.prop||b.low))continue;
   const a=x-b.x,t=z-b.z;
   if(abs(a*b.c-t*b.s)<b.w+r&&abs(a*b.s+t*b.c)<b.d+r)return true;
 }
 return false
}
const boards=[
 ['ঢাকা সিটি কলেজ','#f2eedf','#005837'],['DHAKA CITY COLLEGE','#075342','#fff4d3'],['DCC','#105b44','#f7d875'],['১৯৫৭','#f5eee1','#055e4a'],
 ['আলিফ স্টোর','#a81921','#fff3a1'],['সুমন টেলিকম','#185398','white'],['মেডিসিন কর্নার','#08715d','white'],['মামার চা','#cc4025','#ffec83'],
 ['KAPOR','#211f24','#f4c39a'],['MOBILE  POINT','#005ace','white'],['বিরিয়ানি ঘর','#ab2019','#fff4c9'],['বিসমিল্লাহ স্টোর','#edc351','#9c171b'],
 ['মিষ্টি মহল','#cc315e','#fff8ba'],['BOOKS & MORE','#274848','#efe9cf'],['বাংলা ফার্মেসি','#00895c','white'],['চায়ের আড্ডা','#782e1e','#ffd98b'],
 ['DHAKA  DENIM','#142235','white'],['জি এস ইলেকট্রনিক্স','#622082','#ffde59'],['কাচ্চি বাজার','#b22d20','#fff2c7'],['নিত্য বাজার','#347544','#ffef94'],
 ['ধানমন্ডি লেক','#006349','white'],['মিরপুর রোড','#116142','white'],['সায়েন্স ল্যাব','#145b3d','white'],['নিউ মার্কেট','#075d46','white'],
 ['FOOT OVERBRIDGE','#083f52','#e3f2ee'],['নিউ মার্কেট','#3a492f','#ffe7a3'],['NORTH  PLAZA','#1d343f','white'],['LAKEVIEW  CAFÉ','#40251c','#ffd379'],
 ['আবাহনী মাঠ','#055a38','white'],['SKYLINE','#142634','#c3eef1'],['ঢাকা মেট্রো–গ','#f7f7eb','#202935'],['ঢাকা মেট্রো–থ','#177643','white'],
 ['মিরপুর   •   সিটি কলেজ','#153c3d','white'],['ধানমন্ডি   •   নিউ মার্কেট','#233445','#ffdb5c'],['ঢাকা পরিবহন','#ffd550','#942118'],['সিটি এক্সপ্রেস','#eee9d2','#be2e23'],
 ['রোজ  ফুডস','#ec344b','white'],['CITY  BANKING','#26355b','white'],['ফুলের দোকান','#1e714c','#ffde88'],['নাজির হোটেল','#922738','white'],
 ['GRAPHLAIR','#191922','#e5ff47'],['ঢাকা','#134758','white'],['DHAKA  CITY','#fcce32','#15213b'],['সিটি কলেজ','#175f51','white'],
 ['শুভ যাত্রা','#134367','white'],['সায়েন্স ল্যাব','#084788','white'],['ঢাকা মেট্রো–খ','#eeeada','#161924'],['১৫ – ২০২৬','#f7f7eb','#1d2933']
];
function initAtlas(){
 texture('sign',paint(2048,1536,(g,W,H)=>{
   boards.forEach(([label,bg,fg],i)=>{
    g.save();g.translate(i%4*512,floor(i/4)*128);g.fillStyle=bg;g.fillRect(0,0,512,128);
    if(i>3&&i!==30&&i!==31&&i<46){g.lineWidth=2;g.strokeStyle=fg+'55';g.strokeRect(6,6,500,116)}
    g.font=(i==0?'bold 85px BN, Barlow':'800 68px BN, Barlow, sans-serif');g.fillStyle=fg;
    g.textAlign='center';g.textBaseline='middle';g.fillText(label,256,69,464);g.restore()
   });
 }));
 texture('plate',paint(512,256,(g,W,H)=>{
   g.fillStyle='#e8eee4';g.fillRect(0,0,W,H);g.lineWidth=10;g.strokeStyle='#2c2d26';g.strokeRect(6,6,500,244);g.fillStyle='#1c1c17';g.textAlign='center';g.font='bold 82px BN';g.fillText('ঢাকা মেট্রো–গ',256,106,474);g.font='bold 101px BN';g.fillText('১৫-২০২৬',256,221,478);
 }));
 texture('brick',paint(512,512,(g,w,h)=>{
  g.fillStyle='#b37c67';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){for(let j=-1;j<6;j++){
   g.fillStyle='hsl('+range(10,20)+', '+range(41,55)+'%, '+range(40,52)+'%)';g.fillRect(j*102.4+(i%2)*51.2,32*i,100.5,30);
  }}
 }),true);
 campusArt();
 const tint=Array.from({length:48},()=>range(54,64));
 texture('pave',paint(1024,1024,(g,w,h)=>paving(g,w,h,tint)),true);
}
const tile=(i,n,m,gap=.0014)=>[i%n/n+gap,1-(floor(i/n)+1)/m+gap,(i%n+1)/n-gap,1-floor(i/n)/m-gap];
export function sign(b,i,x,y,z,w,h){
 b.wall(x,y,z,w,h,white,'sign',tile(i,4,12))
}
function tree(b,x,z,h,w=h*.94){
 if(abs(abs(x)-12)<1.5&&abs(z-115)<12)z=z>115?129:99;
 const line=snap({x,z}); if(line.d<line.e.width+.66)return;
 collider(x,z,.34,.34,false,true);
 let a=range(-.47,.47),f=range(.78,1.08);
 b.frame(x,z,a);b.wall(0,.496*h,0,w,h,[f,f*.986,f*.98],'leaves');
 b.frame(x,z,pi/2+a);b.wall(0,.496*h,0,w*.93,h,[f,f,f],'leaves');
 b.frame();
 if(h>5&&abs(x)<45){
   for(let j=0;j<5;j++){
    let dx=cos(j*2.4+a),dz=sin(j*2.4+a);
    b.rod([x-.06,h*(.21+.025*j),z],[x+dx*w*.209,h*.54,z+dz*w*.209],h*.012,0x56463a,'base',5,h*.004,false);
    b.rod([x,.55,z],[x+dx*h*.044,.047,z+dz*h*.045],h*.015,0x645345,'base',5,h*.008,false)
   }
 }
 b.rod([x,0,z],[x-.08,.406*h,z],.022*h,0x574636,'base',6,.014*h,false);
}
function lamp(b,x,z,a,full=false){
 collider(x,z,.22,.22,false,true);
 b.frame(x,z,a);
 const c=0x4b5254;
 b.box(0,.5,0,.29,1,.29,0x393e42);
 b.rod([0,.52,0],[0,7.43,0],.109,c,'base',7,.066,false);
 for(let i of full?[-1,1]:[1]){
  b.rod([0,6.8,0],[i*1.6,7.68,0],.05,c,'base',4,.043,false);
  b.rod([0,7.41,0],[i*2.44,7.79,0],.067,c,'base',5,.057,false);
  b.box(i*2.42,7.76,0,1.23,.142,.375,0x505555);
  b.box(i*2.46,7.68,0,1.07,.066,.34,0xffedbe,'glow');
 }
 b.frame();
}
function cables(b,x,z,len,a){
 const h=7.24;
 for(let t=0;t<=len+.05;t+=len/3){
   b.frame(x,z,a);b.rod([0,0,t],[0,h+.94,t],.133,0x898478,'base',6,.092,false);
   b.box(0,h+.42,t,1.53,.105,.17,0x514e47);
   b.box(0,h-.42,t,1.14,.09,.16,0x514e47);
   if(rand()>.52)b.box(.22,5.4,t,.65,.97,.55,0x666d6a);
   if(t>len-.05)break;
   for(let j=0;j<4;j++){
     let dx=j*.39-.62,y=h+(j%2)*.85-.46;
     let sag=range(.76,1.59);
     for(let k=0;k<5;k++){
      let l=k/5,r=(k+1)/5;
      b.rod([dx,y-l*(1-l)*4*sag,t+l*len/3],[dx,y-r*(1-r)*4*sag,t+r*len/3],j===0?.037:.017,0x1c2225,'base',3,undefined,false)
     }
   }
 }
 b.frame()
}
function bridge(b,x,z){
 b.frame(x,z);
 const metal=0x314444;
 if(z===bridgeZ){
  for(let i=-6;i<=6;i++){
   b.box(i*1.99,8.377,0,.063,.11,2.82,0x2c5343);
   for(const d of [-1,1])if(i*d<6)b.box(i*1.99,7.41,d*1.4,.077,2.28,.11,0x134036)
  }
  b.box(0,8.606,0,26.24,.134,3.5,0x1d614c);
  for(const d of [-1,1]){
   b.box(0,8.46,d*1.69,26.24,.36,.11,0x547a54);
   for(let j=-11;j<12;j++)if(d*j<10)b.rod([j,5.39,d*1.46],[j+d,6.86,d*1.46],.041,0x365547)
  }
 }
 for(const i of [-1,1]){
  b.box(i*11.28,2.84,0,1.05,5.68,2.04,0x918d80);
  collider(x+i*11.28,z,1.05,2.04,false,true);
  // Leave both landings open to the stairways. Guard the ends of the deck.
  for(const y of [6.24,6.84]){
    b.box(-i*1.035,y,i*1.39,23.27,.078,.098,metal);
    b.box(i*12.62,y,0,.09,.078,2.83,metal)
  }
  for(let j=0;j<=41;j++)b.box(i*(10.59-j*.565),6.2,i*1.39,.054,1.41,.054,metal);
  for(let j=-2;j<=2;j++)b.box(i*12.62,6.2,j*.56,.054,1.41,.054,metal);
  for(let j=0;j<steps;j++){
    const d=entry-(j+.5)*tread,y=.121+rise*(j+1);
    b.box(stairX*i,y-rise*.55,i*d,2.04,rise*1.1,tread+.002,0x928e86);
    b.box(stairX*i,y+.004,i*(d+tread*.5-.018),1.91,.011,.034,
      j%5===0||j===steps-1?0xf5b844:0xcac6b8)
  }
  for(const edge of [-.98,.98]){
    const sx=i*(stairX+edge);
    for(const dy of [.59,1.115])b.rod([sx,deckHeight+dy,i*landingEdge],[sx,.121+dy,i*entry],.043,metal,'base',7);
    for(let j=0;j<=steps;j+=2){
      const d=entry-j*tread;
      b.box(sx,heightAt(d)+.573,i*d,.056,1.17,.056,metal)
    }
    b.rod([sx,deckHeight-.164,i*landingEdge],[sx,.06,i*entry],.135,metal,'base',5)
  }
 }
 b.box(0,deckHeight-.27,0,25.36,.54,landingEdge*2,metal);
 // Face both approaches. Keep the other bridges' directional signs.
 for(const reverse of [false,true]){
  b.frame(x,z,reverse?pi:0);
  b.box(-4.62,5.96,1.54,7.78,1.73,.16,0xeee9db);
  sign(b,z===bridgeZ?22:reverse?21:23,-4.62,5.96,1.645,7.68,1.63)
 }
 b.frame();
}

function unit(b,x,z,angle,w,main){
 b.frame(x,z,angle);
 const tint=pick([0xece3d5,0xd6d9d7,0xc9c8ba,0xd8d1bf,0xd8c3ad,0xdde4e2,0xe8e6d7]);
 const d=range(12,19),style=floor(rand()*4),n=pick(main?[1,2,2,2,3]:[1,1,2,2,3]),h=3.76+n*range(9.8,13.1),f=(h-3.76)/n;
 for(let xf of [-.5,0,.5])for(let zf of [0,-.5,-1]){
   const [px,_,pz]=b.pos(w*xf,0,d*zf);
   const nearest=snap({x:px,z:pz});
   if(nearest.d<nearest.e.width+1.52){b.frame();return}
 }
 b.box(0,h/2,-d/2-.16,w,h,d,tint,'base',false);
 for(let j=0;j<n;j++){
  b.wall(0,3.76+f*(j+.5),-.15,w,f,tint,'walls',tile(style,2,2));
  b.box(0,3.78+j*f,.03,w,.184,1.02,tint,'base',false)
 }
 for(let s of [-1,1]){
  let X=s*(w*.5+.014);
  b.quad([X,0,-.15-d/2+s*d/2],[X,0,-.15-d/2-s*d/2],[X,h,-.15-d/2-s*d/2],[X,h,-.15-d/2+s*d/2],tint,'walls',tile(style,2,2));
  b.box(s*(w/2-.18),h/2,-.06,.4,h,.59,tint,'base',false)
 }
 b.box(0,h+.18,-.51,w+.25,.51,1.64,tint);
 if(rand()<.4)b.box(.17*w,h+1.1,-4,4,2.21,3.6,0x9c9893);
 const stores=round(w/6);
 for(let j=0;j<stores;j++){
  const l=(w-.39)/stores,q=(j+.5-stores*.5)*l,k=floor(rand()*8);
  b.wall(q,1.54,-.1,l-.07,2.91,white,'store',tile(k,4,2));
  sign(b,rand()<.14?pick([36,37,38,39,40]):4+k+(rand()>.49?8:0),q,3.48,.3,l-.055,1.02);
  if(rand()<.33)b.box(q,2.98,.6,l-.1,.15,1.62,pick([0x13795e,0xaa3527,0xe59731,0x165379]))
 }
 if(main&&rand()<.2)sign(b,pick([39,40,42,6,10]),0,h+1.04,-.5,w*.75,2.3);
 let [px,_,pz]=b.pos(0,0,-d*.5-.16);
 collider(px,pz,w,d+.34,false,false,angle);b.frame()
}
function reserved(e,p){
 if(p.x> -767&&p.x< -578&&p.z> -31&&p.z<136)return true;
 if(p.x<0&&p.x> -134&&p.z> -118&&p.z<49)return true;
 if(p.x<0&&p.x> -201&&(abs(p.z-ttcZ)<54||abs(p.z-dcZ)<85||abs(p.z-marketZ)<99))return true;
 if(p.x>0&&p.x<50&&(abs(p.z-labaidZ)<31||abs(p.z-606)<37||abs(p.z-659)<39))return true;
 if(p.x> -725&&p.x< -411&&p.z<224)return true;
 if(p.x>215&&p.x<291&&abs(p.z-duGate[1])<37)return true;
 if(p.x>410&&p.x<911&&p.z>745&&p.z<966)return true;
 return false
}
function finish(b,x,z,cast=true){
 const obj=parkHidden(b.build(scene,true,cast));
 chunks.push({x,z,obj})
}
function roadside(e){
 const major=e.width>=8,main=e.way.id===0;
 const cut=n=>n.links.length<2?2:Math.max(...n.links.map(q=>q.e.width))+(n.links.length>2?3:0);
 const start=cut(e.a),end=e.length-cut(e.b),n=Math.max(1,Math.ceil(e.length/109));
 for(let k=0;k<n;k++){
  let b=new Batch(),length=e.length/n,lo=k*length,hi=lo+length,mid=e.at(lo+length/2);
  b.frame(mid.x,mid.z,e.angle);
  let w=e.width;
  for(let s of [-1,1]){
   const f=s*(w-.41);
   b.flat(f,.011,0,.102,length,0xd5c7a1,'mark');
   for(let j=3.51;j<length;j+=7.02){
     b.flat(w*.5*s,.012,j-length/2,.145,3.43,0xe4ddc9,'mark')
   }
   if(!major)b.flat(s*.14,.012,0,.091,length,0xe5ad43,'mark');
   const low=k===0&&e.a.links.length>=3?start-2:0,top=k===n-1&&e.b.links.length>=3?e.length-end-2:0;
   let sidewalk=length-low-top;
   if(sidewalk<.21)continue;
   curbDetails(b,w,s,low-length/2,sidewalk,major&&main);
   b.flat(s*(w+3.46),.112,(low-top)/2,6.96,sidewalk,white,'pave',[0,0,2.28,sidewalk/3]);
   b.box(s*(w+.048),.072,(low-top)/2,.23,.144,sidewalk,0xcdc7b3,'base',false);
   if(main||major){
    let steps=max(1,round(sidewalk/2.18)),len=sidewalk/steps;
    for(let j=0;j<steps;j++)b.box(s*(w-.022),.084,(low-top)/2+(j+.5-steps/2)*len,.187,.163,len,j%2?0x3c454a:0xd7cca3,'base',false)
   }
   for(let at of [lo,hi])if((at===0&&low>0||at===e.length&&top>0)&&s===1){
    const side=at===0?1:-1,z=-side*length/2+side*((at===0?low:top)+1.96);
    for(let j=-w+.95;j<w-.5;j+=1.27)b.flat(j,.019,z,.65,3,0xe5ddc8,'mark');
    b.flat(0,.021,z+side*2.24,w*2-.6,.18,0xd6d2bf,'mark')
   }
  }
  if(major){
   let a=k===0?start+6:lo,d=k===n-1?end-6:hi;
   const steps=round((d-a)/1.65);
   for(let j=0;j<steps;j++)b.box(0,.108,a-lo-length/2+(j+.5)*(d-a)/steps,.52,.218,(d-a)/steps,j%2?0xf4b92e:0x33393b,'base',false)
  }
  b.frame();
  if(major&&length>56){
    let lampPoint=e.at(lo+length*.53);
    if((abs(lampPoint.z)>25||!main)&&hypot(lampPoint.x-duGate[0],lampPoint.z-duGate[1])>13)lamp(b,lampPoint.x,lampPoint.z,e.angle,true)
  }
  for(let s of [-1,1]){
   const first=max(lo,start),last=min(hi,end),units=round((last-first)/(main?18.6:24));
   for(let j=0;j<units;j++){
    let w0=(last-first)/units,dist=first+w0*(j+.5);
    const q=e.at(dist,s*(w+range(4.91,5.67)));
    if(!reserved(e,q)){
      let skip=false;
      for(let j of [-.43,.43]){
       const v=e.at(dist+j*w0,s*(w+5.1));
       if(snap(v).d<e.width+1||solid(v.x,v.z,1))skip=true
      }
      if(!skip)unit(b,q.x,q.z,e.angle-s*pi/2,w0-.27,major)
    }
    if(rand()<.5&&!reserved(e,q)){
     let t=e.at(dist+w0*.35,s*(w+1.42));
     if(snap(t).d>w+.38&&!solid(t.x,t.z,.2))tree(b,t.x,t.z,range(7.1,13.5))
    }
   }
   if(major&&(main&&s===1||s===-1&&!main&&rand()<.36)&&last-first>18){
    let start=e.at(first,s*(w+2.15));
    cables(b,start.x,start.z,last-first,e.angle)
   }
  }
  finish(b,mid.x,mid.z)
 }
}
function lakeDistrict(){
 let b=new Batch();lakeMeshes(sign);
 b.box(-591,.061,-22.26,69,.119,6.5,0xab9880);
 b.box(-591,.105,-25.53,69,.16,.17,0x81735e);
 for(const [x,z,yaw] of benches){
  b.frame(x,z,yaw);
  for(let s of [-1,1]){
   for(let a of [-1,1])b.box(s*.757,.325,a*.197,.078,.45,.075,0x164739);
   b.box(s*.757,.716,.23,.068,.757,.093,0x153c38);
   b.box(s*.76,.746,.0,.075,.07,.566,0x243b32)
  }
  for(let i=0;i<4;i++)b.box(0,.535,-.194+.135*i,1.96,.055,.129,i%2?0x894526:0xad6438);
  for(let i=0;i<3;i++)b.box(0,.766+.121*i,.194,1.942,.107,.075,0x994d2c);
  collider(x,z,1.926,.49,true,true,yaw);b.frame()
 }
 // Boat hire supplies form a short parkour line on the quay.
 for(const [i,h] of [.81,1.57,2.35].entries()){
  const x=-615.4-1.77*i,z=-22.24;
  b.frame(x,z);b.box(0,.12+h*.5,0,1.47,h,1.55,0x945837);
  for(let s of [-1,1]){
   for(let a of [-1,1]){
    b.box(s*.674,.12+h*.5,a*.79,.111,h+.02,.057,0xd29963);
    b.box(s*.749,.12+h*.5,a*.707,.052,h+.02,.116,0xd1995f)
   }
   for(let i=0;i<2;i++)b.box(0,.18+i*(h-.12),s*.789,1.46,.115,.044,0xcf975e)
  }
  for(let j=-3;j<=3;j++)b.box(j*.207,.13+h,0,.202,.042,1.55,j%2?0xbb864e:0xcf9b66);
  collider(x,z,1.51,1.6,true,true);b.frame()
 }
 for(let j=1;j<coast.length;j++){
   const [z,a,c]=coast[j-1],[zz,d,f]=coast[j];
   if(z===-24)continue;

   for(let s of [-1,1]){
    let x=s===1?c:a,X=s===1?f:d;
    const shore=s===-1&&z>=12?8:53;
    b.quad([x,.112,z],[X,.112,zz],[X+s*shore,.112,zz],[x+s*shore,.112,z],0x769456);
    b.quad([x+s*.35,.121,z],[X+s*.35,.121,zz],[X+s*3.8,.121,zz],[x+s*3.8,.121,z],0xbba284);
    for(let h of [.27,1.11])b.rod([x,h,z],[X,h,zz],h<.4?.165:.051,0x606d6c,'base',5);
    for(let i=0;i<7;i++){
      let k=i/7;b.box(x+(X-x)*k,.65,z+(zz-z)*k,.103,1.13,.11,0x454d47);
      tree(b,x+(X-x)*k+s*range(4,Math.min(22,shore)),z+(zz-z)*(k+.037),range(7,13.5))
    }
   }
 }
 for(let z of [-22,10]){
  let s=z===-22?-1:1;
  b.box(-570,.425,z,64,.542,.7,0xb3aba0);
  b.box(-570,1.27,z,64,.09,.11,0x2f6a56);collider(-570,z,64,.65,true);
  for(let x=-602;x< -538;x+=2.49)b.box(x,.94,z,.151,.7,.149,0x255450);
  b.frame(-570,z,s===-1?0:pi);sign(b,20,0,1.92,.44,7.68,1.59);b.frame()
 }
 finish(b,-590,-114);chunks.at(-1).span=530;
}
function streetLabel(b,x,z,a,id){
 b.frame(x,z,a);
 for(let s of [-1,1])b.box(s*3.28,1.9,0,.107,3.79,.116,0x636967);
 b.box(0,3.14,0,6.97,1.54,.25,0x202f39);badge(b,id,0,3.14,.146,6.76,1.4);
 b.frame(x,z,a+pi);badge(b,id,0,3.14,.146,6.76,1.4);b.frame()
}
export function initWorld(){
 initAtlas();initBoards();plaques();
 let b=new Batch();b.flat(224,0,360,3090,2442,white,'road');b.build(scene,true,false);
 b=new Batch();campus(b,collider,tree);finish(b,-62,-34);
 b=new Batch();frontage(b,collider,tree);finish(b,-48,-134);chunks.at(-1).span=405;
 b=new Batch();trainingGate(b,collider,tree);finish(b,-48,ttcZ);
 b=new Batch();dhakaCollege(b,collider,tree);finish(b,-60,dcZ);
 b=new Batch();newMarket(b,collider,tree);finish(b,-40,marketZ);
 b=new Batch();universityGate(b,collider);finish(b,...duGate);
 b=new Batch();shops(b,collider);finish(b,23,634);
 b=new Batch();jigatola(b,collider,tree);finish(b,-660,28);
 lakeDistrict();
 for(const e of edges)roadside(e);
 bazaar(collider,finish);
 for(let z of bridges){
   b=new Batch();bridge(b,0,z);finish(b,0,z)
 }
 for(let [x,z,a,id] of [[-28,13,pi/2,33],[12.88,61,pi,17],[44,102,pi/2,35],[12.62,788,0,19],[-721,4,-pi/2,21],[743,264,pi/2,18],[1206,432,pi/2,20],[633,876,pi/2,22]]){
   b=new Batch();streetLabel(b,x,z,a,id);finish(b,x,z)
 }
 for(let n of nodes)if(n.links.length===1){
   b=new Batch();let h=n.links[0].n,a=Math.atan2(h.x-n.x,h.z-n.z);b.frame(n.x,n.z,a);
   b.box(0,.426,1,35,.837,.65,0x242d36);
   for(let j=-16;j<=16;j+=2)b.box(j,.43,1,1.03,.86,.671,0xf2ba45);
   b.box(0,3.01,1,9,2,.18,0x184432);sign(b,41,0,3.01,1.13,8.93,1.91);
   for(let j of [-4,4])b.box(j,1.48,1,.147,2.96,.147,0x344438);
   collider(n.x,n.z,36,2,false,false,a);b.frame();edge(b,n.x,n.z,131,a);
   finish(b,n.x,n.z)
 }
 for(let j=0;j<3;j++){
  b=new Batch();const x=461+92*j;b.flat(x,.091,798,92,101,0x618848);
  for(let i=0;i<27;i++)tree(b,x+range(-46,48),range(756,838),range(9,17));
  finish(b,x,798)
 }
}
export function seeBlocks(p,fast=false){
 lakeView(p,fast,U.time.value);
 const radius=fast?184:266;
 for(let c of chunks)c.obj.visible=abs(c.x-p.x)<radius&&abs(c.z-p.z)<(c.span||radius)
}

function edge(b,x,z,l,a){
 b.frame(x,z,a);
 for(let i=-l/2;i<l/2;i+=16){
  let h=range(10,34);
  b.box(i,h/2,-12,15.87,h,15.2,0xafaea0,'base',false);
  b.wall(i,h*.5,-4.28,15.86,h,0xe9e2db,'walls',tile(floor(rand()*4),2,2));
  b.box(i,.57,-1.12,16,1.14,.58,0x969184,'base',false);
 }
 b.frame()
}
