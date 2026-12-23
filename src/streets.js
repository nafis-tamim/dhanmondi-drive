// Meter coordinates in a tangent plane. The origin is on Mirpur Road at Road No. 2.
// +z follows Mirpur Road toward Nilkhet. The city map rotates back to true north.
const {hypot,sin,cos,atan2,min,max,abs}=Math;
export const bearing=.222;
const c=cos(bearing),s=sin(bearing);
export const northUp=({x,z})=>({x:c*x+s*z,z:-s*x+c*z});
export const local=({x,z})=>({x:c*x-s*z,z:s*x+c*z});
export const geo=(lat,lon)=>local({x:(lon-90.383259)*101960,z:(23.739539-lat)*110735});
export const latlon=p=>{
 const k=northUp(p);return {lat:23.739539-k.z/110735,lon:90.383259+k.x/101960}
};
export const streets=[],edges=[],nodes=[];
const ids=new Map();
function node(pair){
 const [x,z]=pair,k=pair.join('/');
 if(!ids.has(k)){
   const n={x,z,index:nodes.length,links:[]};nodes.push(n);ids.set(k,n)
 }
 return ids.get(k)
}
function street(name,width,...points){
 const way={name,width,parts:[],length:0,id:streets.length};
 streets.push(way);
 for(let i=1;i<points.length;i++){
   const a=node(points[i-1]),b=node(points[i]),length=hypot(b.x-a.x,b.z-a.z),u=(b.x-a.x)/length,v=(b.z-a.z)/length;
   const e={a,b,length,u,v,angle:atan2(u,v),width,way,from:way.length,
    at(t,lane=0){return {x:a.x+t*u+v*lane,z:a.z+t*v-u*lane}}
   };
   a.links.push({n:b,e});b.links.push({n:a,e});
   edges.push(e);way.parts.push(e);way.length+=length;
 }
 return way;
}
// Measured from the Mirpur Road / Road 2 junction. Metres along Mirpur
// increase southward. Entrance drives and building centres are distinct.
export const cityX=-83,ttcZ=324,dcZ=453,marketZ=690,arcadeZ=-93,labaidZ=-303;
export const scienceZ=83,bridgeZ=115,naemZ=375,nilZ=809,duGate=[241,840];
const jig=[-749,-48],road2=[0,0],science=[0,scienceZ],nil=[0,nilZ],az=[10,1141];
const kat=[757,255],shah=[1231,426],bata=[536,171],polashi=[206,835];
const naem=[0,naemZ],green=[0,-83],central=[92,-200];
const m=street('Mirpur Road',11,[0,-514],[0,-470],[0,-351],[0,-238],[0,-119],green,road2,[0,60],science,[0,195],naem,[0,551],[0,579],[0,750],nil);
street('Road No. 2',10.7,jig,[-715,-25],[-683,-13],[-585,-5],[-529,-3],[-448,-2],[-222,0],road2);
street('New Elephant Road',9,science,[188,106],[275,117],bata,kat,[1040,355],shah);
street('Pilkhana Road',8.4,[-461,718],[-294,766],[-92,797],nil);
street('Nilkhet Road',8.4,nil,polashi,[397,857],[650,865],[852,913],[1046,1002]);
street('Katabon Road',7.4,polashi,[270,669],[396,550],[608,376],kat);
street('Azimpur Road',7,nil,[6,1003],az);
street('Road No. 3',5.6,[-448,-118],[-224,-119],[0,-119]);
street('Road No. 4',6.4,[-532,-238],[-284,-238],[-224,-238],[0,-238]);
street('Road No. 5',6.4,[-526,-351],[-284,-351],[0,-351],[172,-347]);
street('Road No. 6',5.7,[-490,-466],[-284,-470],[0,-470],[229,-461]);
street('Dhanmondi Lake Road',5.8,[-490,-466],[-526,-351],[-532,-238],[-537,-121],[-529,-3]);
street('Dhanmondi Road 4',5.8,[-284,-470],[-284,-351],[-284,-238],[-224,-119],[-222,0],[-222,61]);
street('Dhanmondi Road 2A',5.4,[-448,-118],[-448,-2],[-450,60]);
street('Road No. 1',5.3,[-450,60],[-222,61],[0,60]);
street('Jigatola Road',6.8,[-935,-55],jig);
street('Satmasjid Road',9,[-823,-455],[-789,-228],jig);
street('Green Road',6.8,green,central,[108,-240],[172,-347],[229,-461]);
street('Central Road',5.8,central,[273,-170],[428,-132],[603,-124]);
street('Road No. 4',5.4,[0,-238],[108,-240]);
street('Laboratory Road',5.7,[188,106],[232,-3],[414,21],[496,28]);
street('S. Jahanara Imam Sarani',6.3,[0,551],[218,396],[362,292],bata);
street('Bata Signal Road',5.9,bata,[496,28],[428,-132]);
street('Sonargaon Road',8.3,kat,[846,113],[916,-3],[995,-200]);
street('Elephant Road',5.9,[218,396],[275,117]);
street('Babupura Lane',5.5,[0,750],[116,604],[327,488],[513,391],[608,376]);
street('NAEM Road',5.8,[-298,372],[-181,373],naem);
street('New Market Backside Road',5.7,[-294,766],[-279,575],[0,579]);
street('Kazi Nazrul Islam Avenue',9.4,[1369,-116],[1292,168],shah);
street('Shahbagh Road',7.5,shah,[1114,746],[1046,1002]);
street('Fuller Road',6.2,[650,865],[563,1057],[518,1186]);
street('Zahir Raihan Road',6.3,polashi,[179,1104],az);
street('Arts Building Road',5.6,[604,703],[794,743],[978,789],[1114,746]);
street('DUCSU Road',5.6,[794,743],[852,913]);
street('Mohsin Hall Road',5.4,[608,376],[707,558],[604,703]);
street('Shimanto Shambhar Access',5.6,[-683,-13],[-683,73],[-683,114]);
export const mirpur=m;
export const district={left:-970,right:1390,top:-520,bottom:1242};
export const gates={city:[cityX,-16],happy:[-17,arcadeZ],popular:[-101,16],teachers:[-18,ttcZ],dhaka:[-17,dcZ],market:[-16,marketZ],du:duGate,pilkhana:[-721,-6],shambhar:[-673,73],square:[-636,7]};
const landmark=(x,z,name,color,type,dx=x,dz=z)=>({x,z,name,color,type,dx,dz});
export const places=[
 landmark(cityX,-6,'Dhaka City College','#ffce49','campus',cityX,-26),
 landmark(-587,-9,'Dhanmondi Lake','#51ddc7','lake',-593,-41),
 landmark(-7,marketZ,'New Market','#ff9875','shop',-100,684),
 landmark(-7,dcZ,'Dhaka College','#92dfa8','campus',-52,dcZ-17),
 landmark(-7,arcadeZ,'Happy Arcade • Udvash','#ff9471','shop',-33,arcadeZ),
 landmark(27,86,'Science Lab','#c0a9ff','city',8,scienceZ),
 landmark(-101,7,'Popular Medical','#8be0fc','hospital',-104,23),
 landmark(-728,-34,'Jigatola','#7ad9cc','city',...jig),
 landmark(21,811,'Nilkhet','#ffca85','city',0,nilZ),
 landmark(739,248,'Katabon','#cfa3ef','city',...kat),
 landmark(1208,418,'Shahbag','#94c4ff','city',...shah),
 landmark(7,labaidZ,'Labaid','#7fe0df','hospital',36,labaidZ),
 landmark(655,862,'Dhaka University','#a5d884','campus',688,775),
 landmark(-7,ttcZ,'Govt. Teachers’ Training College','#f1b381','campus',-43,ttcZ),
 landmark(234,834,'DU • Mukti O Gonotontro Toron','#f59e94','campus',...duGate),
 landmark(-715,-25,'Pilkhana • Elephant Gate','#ffc795','city',-721,-6),
 landmark(-683,65,'Shimanto Shambhar','#e2b2fc','shop',-645,76),
 landmark(-635,-9,'Shimanto Square','#ffbb78','shop',-632,26)
];
// Map numbers follow the Mirpur Road corridor. Fleet stop IDs remain stable.
export const mapOrder=[11,4,0,6,5,13,3,2,8,14,12,9,10,1,7,15,16,17];
export function project(p,e){
 let t=max(0,min(e.length,(p.x-e.a.x)*e.u+(p.z-e.a.z)*e.v)),q=e.at(t);
 return {...q,t,e,d:hypot(q.x-p.x,q.z-p.z),lane:(p.x-q.x)*e.v-(p.z-q.z)*e.u}
}
export function snap(p){
 let best=Infinity,k=null,t=0;
 for(const e of edges){
  let a=max(0,min(e.length,(p.x-e.a.x)*e.u+(p.z-e.a.z)*e.v));
  let dx=p.x-e.a.x-e.u*a,dz=p.z-e.a.z-e.v*a,v=dx*dx+dz*dz;
  if(v<best){best=v;k=e;t=a}
 }
 return project(p,k)
}
export function along(way,d,lane=0){
 let e=way.parts.find(e=>e.from+e.length>=d)||way.parts.at(-1);
 return {...e.at(d-e.from,lane),angle:e.angle,e}
}
export function districtName(x,z){
 if(x< -610&&z>40&&z<130)return 'Pilkhana';
 if(x< -670)return 'Jigatola';
 if(x>1080&&z<660)return 'Shahbag';
 if(x>210&&z>745)return 'Dhaka University';
 if(x>590)return 'Katabon';
 if(z>965)return 'Azimpur';
 if(z>767)return 'Nilkhet';
 if(x>=12&&x<57&&z>=573&&z<637)return 'Gausia Market';
 if(x>=12&&x<57&&z>=637&&z<688)return 'Chandni Chawk';
 if(z>566)return 'New Market';
 if(z>naemZ&&x<14)return 'Dhaka College';
 if(z>=260&&z<=naemZ&&x<14)return 'Teachers’ Training College';
 if(z>248&&x>14)return 'Elephant Road';
 if(x>46&&z<0)return 'Kalabagan';
 if(z>56||x>84)return 'Science Lab';
 return 'Dhanmondi'
}
export function inCampus(x,z){return z< -16&&z> -77&&abs(x-cityX)<21}
export function roadAt(x,z){
 if(x< -673&&x> -696&&z>43&&z<104)return 'Shimanto Shambhar';
 if(x< -600&&x> -676&&z> -24&&z<42)return 'Shimanto Square';
 if(hypot(x+721,z+6)<35)return 'Pilkhana • Elephant Gate';
 if(inCampus(x,z))return z< -55?'Classroom 101':z< -28?'College courtyard':'Main entrance';
 if(x< -9&&x> -50&&abs(z-arcadeZ)<21)return 'Happy Arcade';
 if(x< -45&&x> -133&&z>9&&z<40)return 'Popular Medical';
 if(x< -11&&x> -195&&abs(z-dcZ)<70)return 'Dhaka College gate';
 if(x< -11&&x> -140&&abs(z-ttcZ)<43)return 'Teachers’ Training College gate';
 if(x< -9&&x> -130&&abs(z-marketZ)<87)return 'New Market';
 if(hypot(x-duGate[0],z-duGate[1])<37)return 'Mukti O Gonotontro Toron';
 if(x> -55&&x< -10&&z< -12&&z> -72)return 'City College • Mirpur Road';
 return snap({x,z}).e.way.name
}
export const coast=[[-457,-650,-527],[-355,-654,-585],[-260,-647,-586],[-162,-607,-574],[-110,-616,-581],[-61,-641,-587],[-24,-614,-560],[12,-587,-539],[38,-576,-534],[70,-574,-530],[125,-545,-488],[171,-486,-456],[204,-453,-442]];
export const lakeShape=coast.map(([z,x])=>[x,z]).concat([...coast].reverse().map(([z,_,x])=>[x,z]));
export function inLake(x,z){
 if(x< -686||x> -438||z> -26&&z<14)return false;
 let inside=false;
 for(let i=0,j=lakeShape.length-1;i<lakeShape.length;j=i++){
   let [a,b]=lakeShape[i],[c,d]=lakeShape[j];
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 }
 return inside
}
