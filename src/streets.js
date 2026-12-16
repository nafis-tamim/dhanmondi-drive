// Meter coordinates in a tangent plane. The origin is on Mirpur Road at DCC.
// +z follows Mirpur Road toward Nilkhet. The city map rotates back to true north.
const {hypot,sin,cos,atan2,min,max,abs}=Math;
export const bearing=.218;
const c=cos(bearing),s=sin(bearing);
export const northUp=({x,z})=>({x:c*x+s*z,z:-s*x+c*z});
export const local=({x,z})=>({x:c*x-s*z,z:s*x+c*z});
export const geo=(lat,lon)=>local({x:(lon-90.38308)*101960,z:(23.73971-lat)*110735});
export const latlon=p=>{
 const k=northUp(p);return {lat:23.73971-k.z/110735,lon:90.38308+k.x/101960}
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
// The landmark anchors constrain a simplified road network. Local lanes and
// junction widths are adjusted for vehicle clearance. No map tiles are loaded.
const pt=(lat,lon)=>{const p=geo(lat,lon);return [Math.round(p.x),Math.round(p.z)]};
const kat=pt(23.73839,90.39128),shah=pt(23.73833,90.39605);
const jig=[-756,42],road2=[0,77],science=[0,153],nil=[0,928],az=[-16,1194];
const m=street('Mirpur Road',11,[0,-495],[0,-324],[0,-180],[0,-37],road2,science,[0,277],[0,443],[0,607],[0,779],nil);
street('Road No. 2',8.4,jig,[-618,72],[-352,77],[-186,77],[-91,77],road2);
street('New Elephant Road',9,science,[132,175],[283,192],[432,228],[580,286],kat,[1039,399],shah);
street('Nilkhet Road',8.4,[-445,922],[-223,935],nil,[201,949],[430,974],[641,1001],[835,1031]);
street('Katabon Road',7.4,[201,949],[247,831],[343,747],[536,607],kat);
street('Azimpur Road',7,nil,[-2,1022],az);
street('Road No. 3',5.6,[-352,-34],[-186,-37],[-91,-37],[0,-37]);
street('Road No. 4',6.4,[-334,-177],[-186,-180],[0,-180]);
street('Road No. 5',6.4,[-435,-330],[-186,-324],[0,-324]);
street('Dhanmondi Lake Road',5.8,[-435,-330],[-334,-177],[-352,-34],[-352,77],[-323,245]);
street('Road No. 2A',5.5,[-186,-324],[-186,-180],[-186,-37],[-186,77],[-166,269]);
street('Road No. 1',5.2,[-91,-37],[-91,77],[-87,273]);
street('Jigatola Road',7,[-937,53],jig,[-657,196],[-596,334]);
street('Satmasjid Road',9,[-822,-368],[-794,-173],jig);
street('Pilkhana Road',6.6,[-596,334],[-323,245],[-166,269],[-87,273],[0,277]);
street('Green Road',6.5,[132,175],[169,41],[226,-157],[292,-359]);
street('Central Road',6,[283,192],[349,33],[409,-164],[451,-333]);
street('Dhanmondi Road',5.4,[0,-180],[226,-157],[409,-164]);
street('Hatirpool Road',5.4,[169,41],[349,33],[597,119],[834,159]);
street('Elephant Road',6.7,[432,228],[380,388],[347,549],[343,747]);
street('Bata Signal',5.9,[580,286],[597,119],[652,-123]);
street('Katabon Extension',7,kat,[834,159],[903,-80]);
street('New Market Road',6.2,[0,607],[166,623],[347,549],[536,607]);
street('Gausia Lane',5.9,[0,443],[198,441],[380,388]);
street('Bakushah Market Road',5.6,[0,779],[247,831]);
street('Dhaka University Road',7.2,shah,[1049,704],[835,1031]);
street('Kazi Nazrul Islam Avenue',9.5,[1354,-39],[1334,211],shah);
street('Campus Road',5.9,[430,974],[504,824],[1049,704]);
street('Nilkhet Bypass',5.9,[201,949],[143,1204],az);
export const mirpur=m;
export const district={left:-970,right:1390,top:-520,bottom:1242};
export const gates={city:[-16,0],happy:[-17,-66],popular:[16,2],dhaka:[-17,420],market:[-16,733]};
const landmark=(x,z,name,color,type,dx=x,dz=z)=>({x,z,name,color,type,dx,dz});
export const places=[
 landmark(-7,7,'Dhaka City College','#ffce49','campus',-23,0),
 landmark(-512,70,'Dhanmondi Lake','#51ddc7','lake',-512,41),
 landmark(-7,730,'New Market','#ff9875','shop',-47,736),
 landmark(-7,421,'Dhaka College','#92dfa8','campus',-58,419),
 landmark(-7,-68,'Happy Arcade • Udvash','#ff9471','shop',-19,-73),
 landmark(31,152,'Science Lab','#c0a9ff','city',32,155),
 landmark(7,3,'Popular Medical','#8be0fc','hospital',33,-4),
 landmark(-727,42,'Jigatola','#7ad9cc','city'),
 landmark(23,922,'Nilkhet','#ffca85','city'),
 landmark(kat[0]-27,kat[1]-11,'Katabon','#cfa3ef','city'),
 landmark(shah[0]-14,shah[1]-9,'Shahbag','#94c4ff','city'),
 landmark(7,-245,'Labaid','#7fe0df','hospital',33,-246),
 landmark(620,991,'Dhaka University','#a5d884','campus')
];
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
 if(x< -610)return 'Jigatola';
 if(x>1080)return 'Shahbag';
 if(x>530&&z>740)return 'Dhaka University';
 if(x>570)return 'Katabon';
 if(z>1000)return 'Azimpur';
 if(z>862)return 'Nilkhet';
 if(z>565)return 'New Market';
 if(z>320&&x<0)return 'Dhaka College';
 if(x>46&&z<0)return 'Kalabagan';
 if(z>109||x>84)return 'Science Lab';
 return 'Dhanmondi'
}
export function inCampus(x,z){return x< -16&&x> -81&&z> -24&&z<26}
export function roadAt(x,z){
 if(inCampus(x,z))return x< -55?'Classroom 101':x< -28?'College courtyard':'Main entrance';
 if(x< -8&&z< -42&&z> -99&&x> -41)return 'Happy Arcade';
 if(x>9&&x<42&&z> -28&&z<38)return 'Popular Medical';
 if(x< -11&&x> -205&&abs(z-421)<81)return 'Main gate';
 if(x< -9&&x> -120&&abs(z-730)<80)return 'New Market';
 if(abs(x)<17&&abs(z)<24)return 'Mirpur Road';
 return snap({x,z}).e.way.name
}
export const lakeShape=[[-554,-419],[-520,-360],[-489,-325],[-486,-276],[-533,-172],[-516,-82],[-533,-15],[-541,70],[-531,138],[-499,162],[-475,167],[-462,139],[-478,74],[-468,10],[-446,-48],[-474,-157],[-426,-253],[-451,-326],[-472,-411]];
export function inLake(x,z){
 if(x< -555||x> -424||z>55&&z<90)return false;
 let inside=false;
 for(let i=0,j=lakeShape.length-1;i<lakeShape.length;j=i++){
   let [a,b]=lakeShape[i],[c,d]=lakeShape[j];
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
 }
 return inside
}
