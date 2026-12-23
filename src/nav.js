import {compactGraphics,abs,min,max,clamp,floor,round,hypot,sin,cos,pi,tau,angle,V,scene,Batch} from './render.js';
import {mapBuildings} from './world.js';
import {roadAt,districtName,edges,lakeShape,places,mapOrder,northUp,local,bearing,inCampus,snap} from './streets.js';
import {route,dist} from './gps.js';
export {route,dist,snap};
const $=id=>document.getElementById(id);

export const fmt=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')+'.'+floor(t*10%10);
const mini=$('mini'),map=$('map'),rad=mini.getContext('2d'),big=map.getContext('2d');
const base=document.createElement('canvas');base.width=base.height=compactGraphics?1536:3240;
const board=base.getContext('2d');
function rect(g,x,z,w,h,c){g.fillStyle=c;g.fillRect(x-w/2,z-h/2,w,h)}
function dot(g,x,y,r,c,stroke,sw){
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}
}
function line(g,pts,c,w){
 if(pts.length<2)return;
 g.beginPath();for(let p of pts)g.lineTo(p.x,p.z);
 g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke()
}
function player(g,x,z,ang,sz){
 g.save();g.translate(x,z);g.rotate(-ang);g.scale(sz,sz);
 g.beginPath();g.moveTo(0,-18);g.lineTo(12.4,12.5);g.lineTo(0,7.1);g.lineTo(-12.4,12.5);g.closePath();g.fillStyle='#fff';g.lineWidth=3.1;g.strokeStyle='#0e2029';g.stroke();g.fill();g.restore()
}
const span=2500,origin={x:266,z:265},pixels=base.width/span;
export function buildMap(){
 let g=board;g.translate(base.width/2,base.height/2);g.scale(pixels,pixels);g.translate(-origin.x,-origin.z);
 rect(g,origin.x,origin.z,span,span,'#16242e');
 for(let [x,z,w,h]of [[-69,324,97,84],[-94,453,152,140],[-598,-137,162,569],[625,794,383,102]])rect(g,x,z,w,h,'#264f46');
 g.fillStyle='#237794';g.beginPath();for(let [x,z]of lakeShape)g.lineTo(x,z);g.fill();
 for(let {x,z,w,d,yaw} of mapBuildings){
   g.save();g.translate(x,z);g.rotate(-yaw);
   const focus=inCampus(x,z)||x< -17&&x> -64&&z> -70&&z< -17;
   rect(g,0,0,w-.8,d-.8,focus?'#968668':'#334654');g.restore()
 }
 for(let j=0;j<3;j++)for(let e of edges){
   const tone=e.width>=8;
   line(g,[e.a,e.b],j===0?'#101f28':j===1?(tone?'#a7bbc5':'#5b7484'):(tone?'#586d7e':'#3b535f'),j===0?e.width*2+4:j===1?e.width*2:1.32);
 }
}
function trace(g,path,r){
 line(g,path,'#13212d',5.5*r);line(g,path,'#ffce38',3.8*r);
}
function label(g,text,x,y,sz,col='white',outline=false){
 g.fillStyle=col;g.font='800 '+sz+'px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';
 if(outline){g.lineWidth=sz*.29;g.strokeStyle='#14232e';g.strokeText(text,x,y)}
 g.fillText(text,x,y);
}
let mapCenter=origin,mapSpan=span;
export let zoomed=false;
export function toggleZoom(){zoomed=!zoomed}
export function unproject(rx,ry){
 let v=northUp(mapCenter);
 return local({x:v.x+mapSpan*(rx-.5),z:v.z+mapSpan*(ry-.5)})
}
const iconOffset=i=>zoomed?({1:[0,-50],15:[-12,30],16:[17,22],17:[15,-8]})[i]||[0,0]:({0:[-28,-5],4:[-7,-23],6:[-29,26],5:[29,16],13:[-18,-4],3:[-15,4],1:[6,-27],7:[-25,17],15:[-34,47],16:[-66,179],17:[-72,157]})[i]||[0,0];
export function mapTap(x,y){
 let point=unproject(x,y),match=null,threshold=mapSpan*.026;
 for(const [i,l] of places.entries()){
  const [dx,dy]=iconOffset(i);
  const d=dist(unproject(x-dx/1100,y-dy/1100),{x:l.dx,z:l.dz});
  if(d<threshold){match=l;threshold=d}
 }
 if(match)return match;
 const r=snap(point);return {x:r.x,z:r.z,name:r.e.way.name}
}
export function mapUI(p,yaw,nav,where,parked){
 let g=big;g.setTransform(1,0,0,1,0,0);g.fillStyle='#14232c';g.fillRect(0,0,1100,1100);
 mapSpan=zoomed?625:span;
 mapCenter=zoomed?{x:p.x,z:p.z}:origin;
 let k=1100/mapSpan;
 function drawPoint(q){
   const a=northUp({x:q.x-mapCenter.x,z:q.z-mapCenter.z});return [550+a.x*k,550+a.z*k]
 }
 g.save();g.translate(550,550);g.scale(k,k);g.rotate(-bearing);g.translate(-mapCenter.x,-mapCenter.z);
 g.drawImage(base,origin.x-span/2,origin.z-span/2,span,span);
 trace(g,nav.path,2.53/k);g.restore();
 function tag(title,x,z,rot=0,sz=25,tone='#a8bfcd'){
  g.save();g.translate(...drawPoint({x,z}));g.rotate(rot-bearing);label(g,title,0,0,sz,tone,true);g.restore();
 }
 if(!zoomed){
  tag('DHANMONDI',-429,-481,bearing,34,'#8ec0b7');
  tag('KALABAGAN',344,-348,bearing,26);
  tag('MIRPUR ROAD',82,430,pi/2,20);
  tag('GREEN ROAD',256,-170,-1.05,17);
  tag('NEW ELEPHANT ROAD',495,119,.25,18);
  tag('AZIMPUR',-100,1101,bearing,26);
  tag('KATABON RD',483,550,-.68,18);
 }else{
  tag('MIRPUR ROAD',34,256,pi/2,20);
  tag('ROAD NO. 2',-227,-19,0,18);tag('ROAD NO. 3',-217,-138,0,18);
  tag('NEW ELEPHANT ROAD',171,84,.122,18);
  tag('NAEM ROAD',-129,390,0,17);tag('NILKHET ROAD',113,849,.126,17)
 }
 const names=['CITY COLLEGE','DHANMONDI LAKE','NEW MARKET','DHAKA COLLEGE','HAPPY ARCADE • UDVASH','SCIENCE LAB','POPULAR MEDICAL','JIGATOLA','NILKHET','KATABON','SHAHBAG','LABAID','DHAKA UNIVERSITY','TEACHERS’ TRAINING COLLEGE','DU GATE','PILKHANA','SHIMANTO SHAMBHAR','SHIMANTO SQUARE'];
 for(const [i,l] of places.entries()){
   const [x,y]=drawPoint({x:l.dx,z:l.dz}),[dx,dy]=iconOffset(i);
   if(dx||dy)line(g,[{x,z:y},{x:x+dx,z:y+dy}],l.color,2.5)
 }
 for(let [i,l] of places.entries()){
   let [x,y]=drawPoint({x:l.dx,z:l.dz});
   const [dx,dy]=iconOffset(i);x+=dx;y+=dy;
   if(l===where)dot(g,x,y,31,'#ffcf423d','#ffcb43',4);
   dot(g,x,y,19,l.color,'#101d27',4);label(g,mapOrder.indexOf(i)+1,x,y,24,'#101f2a');
   const text=zoomed?l.name:names[i],size=zoomed?21:i===13?16:18;
   const left=zoomed?l.dx<0&&![1,16,17].includes(i):[0,2,3,4,6,8,13].includes(i);
   g.font='800 '+size+'px Barlow,sans-serif';
   let labelX=x+(left?-1:1)*(28+g.measureText(text).width/2);
   const row=zoomed?0:({1:-48,9:40,10:40,12:39,14:10})[i]||0;
   if(!zoomed&&[1,9,10,12].includes(i))labelX=x;
   label(g,text,labelX,y+row,size,zoomed?'#f8f8ec':l.color,true)
 }
 if(where&&!places.includes(where))dot(g,...drawPoint(where),17,'#ffcb42','#101a24',3);
 if(parked&&(zoomed||dist(p,parked)>90)){
    let [x,y]=drawPoint(parked);dot(g,x,y,14,'#84dbf2','#13212e',3);label(g,'P',x,y,19,'#122031')
 }
 player(g,...drawPoint(p),yaw+bearing,zoomed?1.02:.82);
 dot(g,1046,53,30,'#0c1721','#8092a1',2);label(g,'N',1046,54,28);
 rect(g,147,1062,zoomed?176:220,5,'#c5d7de');label(g,zoomed?'100 m':'500 m',147,1035,22,'#e0e8ee',true);
}
export function miniUI(p,yaw,nav,where,parked){
 let g=rad;
 g.setTransform(1,0,0,1,0,0);g.translate(220,220);
 g.save();g.rotate(yaw);let k=parked?2.48:1.31;g.scale(k,k);g.translate(-p.x,-p.z);g.fillStyle='#121c24';g.fillRect(p.x-400,p.z-400,800,800);
 g.drawImage(base,origin.x-span/2,origin.z-span/2,span,span);
 trace(g,nav.path,2.7/k);
 for(let l of places){
  if(dist(p,l)<12||l===where)continue;
  dot(g,l.dx,l.dz,8/k,l.color,'#1d272f',2/k)
 }
 if(where)dot(g,where.x,where.z,11/k,'#ffcd43','#161c24',3/k);
 if(parked)dot(g,parked.x,parked.z,10/k,'#73dfff','#182633',3/k);
 g.restore();player(g,0,0,0,1.75);
 let n=$('north');n.style.left=(50+50*sin(yaw+bearing))+'%';n.style.top=(50-50*cos(yaw+bearing))+'%';n.style.transform='translate(-50%,-50%)';
 $('area').textContent=inCampus(p.x,p.z)?'Dhaka City College':districtName(p.x,p.z);
 $('street').textContent=roadAt(p.x,p.z);
}

export function hint(nav,yaw){
 let [a,b,c]=nav.path,el=$('turn');el.hidden=true;
 if(!b)return;
 let d=dist(a,b),angleTo=Math.atan2(a.x-b.x,a.z-b.z);
 let behind=abs(angle(angleTo-yaw))>2.24;
 if(d<5&&c)return;
 if(!behind&&(!c||d>74))return;
 el.hidden=false;
 let left=behind||angle(Math.atan2(b.x-c.x,b.z-c.z)-angleTo)>0;
 $('dir').style.transform=left?'none':'scaleX(-1)';
 $('dir').firstElementChild.setAttribute('d',behind?'M19 21V10a7 7 0 0 0-14 0v6m-4-4 4 5 5-5':'M18 21v-8q0-5-5-5H4m5-5L4 8l5 5');
 $('turnDist').textContent=behind?'Turn around':round(d)+' m';
}
export function getMark(){
 let b=new Batch();
 for(let i=0;i<64;i++){
  let t1=i*tau/64,t2=(i+1)*tau/64;
  let p=(a,r)=>[r*sin(a),.163,r*cos(a)];
  b.quad(p(t1,4.92),p(t2,4.92),p(t2,5.13),p(t1,5.13),0xffcb3e,'glow');
  if(i%2===0)b.quad(p(t1,4.56),p(t2,4.56),p(t2,4.77),p(t1,4.77),0xffe594,'glow')
 }
 const ring=b.build(scene);ring.visible=false;
 b=new Batch();for(let s of [-1,1]){
  b.quad([0,0,0],[1.05*s,.7,0],[1.05*s,1.09,0],[0,.39,0],0xffca26,'glow');
  b.quad([0,.44,0],[1.05*s,1.14,0],[1.05*s,1.25,0],[0,.55,0],0xfff8d2,'glow');
 }
 let chev=b.build(ring);
 return (where,p,t)=>{
   ring.visible=!!where&&dist(p,where)<114;
   if(!ring.visible)return;
   ring.position.set(where.x,0,where.z);
   chev.position.y=4.78+sin(t*3.39)*.24;
   chev.rotation.y=Math.atan2(p.x-where.x,p.z-where.z);
 }
}
const dash=$('gauge').getContext('2d');
let lastVal=-1;
export function gauge(kph,brake,gear){
 let v=round(abs(kph));
 $('gear').textContent=kph<-.48?'R':v<1?'N':gear||'D';
 $('speed').textContent=v;
 if(v===lastVal)return;lastVal=v;
 let g=dash;g.setTransform(1,0,0,1,240,240);g.clearRect(-240,-240,480,480);
 let grad=g.createRadialGradient(0,0,4,0,0,224);grad.addColorStop(0,'#0c161ec4');grad.addColorStop(.73,'#111c253d');grad.addColorStop(1,'#10172200');g.fillStyle=grad;g.fillRect(-240,-240,480,480);
 const l=.788*pi,r=2.212*pi;
 function arc(radius,from,to,color,w){
  g.beginPath();g.lineWidth=w;g.strokeStyle=color;g.arc(0,0,radius,from,to);g.stroke()
 }
 arc(198,l,r,'#ffffff4a',13);arc(198,l,l+(r-l)*clamp(v/85,.015,1),'#ffce40',14);
 for(let j=0;j<=56;j++){
  let a=l+(r-l)*j/56,r1=j%7===0?153:169;
  g.beginPath();g.moveTo(r1*cos(a),r1*sin(a));g.lineTo(181*cos(a),181*sin(a));
  g.strokeStyle=j>49?'#ff7b56':j%7===0?'#fff':'#ffffffbd';g.lineWidth=j%7===0?4.4:2;g.stroke()
 }
 arc(217,l,r,'#fff7',1.5);
}
