import {abs,min,max,clamp,floor,round,hypot,sin,cos,pi,tau,angle,V,scene,Batch} from './render.js';
import {X,Z,near,roadW,roadAt,mapBuildings,places} from './world.js';
const $=id=>document.getElementById(id);
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const fmt=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')+'.'+floor(t*10%10);
export function snap(p){
 let x=clamp(p.x,X[0],X[6]),z=clamp(p.z,Z[0],Z[6]);
 let a=X[near(X,x)],b=Z[near(Z,z)],v=abs(a-x)<=abs(b-z);
 return {x:v?a:x,z:v?z:b,v};
}
function ends(p){
 let roads=p.v?Z:X,t=p.v?p.z:p.x;
 let lo=roads[0],hi=roads[6];for(let n of roads){if(n<=t)lo=n;if(n>=t){hi=n;break}}
 return [lo,hi].map(n=>p.v?{x:p.x,z:n}:{x:n,z:p.z})
}
export function route(p,d){
 if(!d)return {path:[],length:0};
 let a=snap(p),b=snap(d);
 let best=1e9,path=[];
 function tryLine(pts){
   let length=0,vec=[];
   for(let pt of pts){
    let i=vec.length;
    if(i&&dist(vec[i-1],pt)<.02)continue;
    if(i)length+=dist(vec[i-1],pt);
    if(i>1&&(vec[i-2].x===pt.x&&vec[i-1].x===pt.x||vec[i-2].z===pt.z&&vec[i-1].z===pt.z))vec.pop();
    vec.push(pt)
   }
   if(length<best){path=vec;best=length}
 }
 if(a.x===b.x||a.z===b.z)tryLine([a,b]);
 for(let f of ends(a))for(let g of ends(b)){
   let elbow=a.v?{x:f.x,z:g.z}:{x:g.x,z:f.z};
   tryLine([a,f,elbow,g,b])
 }
 return {path,length:best};
}
const mini=$('mini'),map=$('map'),rad=mini.getContext('2d'),big=map.getContext('2d');
const base=document.createElement('canvas');base.width=base.height=1800;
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
export function buildMap(){
 board.translate(900,900);board.scale(2.5,2.5);
 rect(board,0,0,720,720,'#141e28');rect(board,-3,4,649,650,'#24343e');
 for(let [x,z,w,d,isCollege] of mapBuildings)rect(board,x,z,w-1.6,d-1.6,isCollege?'#6b7567':'#354550');
 rect(board,-165,-102,102,203,'#325649');rect(board,-165,-102,83,173,'#286581');
 rect(board,-271,-102,101,203,'#325c50');rect(board,158,164,99,98,'#34594a');
 for(let i=0;i<7;i++){
  let w=roadW(i)*1.65;let color=i===3?'#83929b':'#667681';
  rect(board,X[i],4,w,649,color);rect(board,-3,Z[i],649,w,color);
 }
 for(let i=0;i<7;i++){
  rect(board,X[i],4,.8,649,'#485962');rect(board,-3,Z[i],649,.8,'#485962')
 }
}
function trace(g,path,r){
 line(g,path,'#13212d',5.5*r);line(g,path,'#ffce38',3.8*r);
}
function label(g,text,x,y,sz,col='white'){
 g.fillStyle=col;g.font='800 '+sz+'px Barlow,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y);
}
export function mapUI(p,yaw,nav,where,parked){
 let g=big;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1100,1100);
 g.drawImage(base,0,0,1100,1100);
 g.translate(550,550);g.scale(1100/720,1100/720);
 trace(g,nav.path,1.72);
 label(g,'DHANMONDI',-60,-157,18,'#aec5cb9f');
 label(g,'KALABAGAN',157,-255,16,'#aec5cb8c');
 label(g,'AZIMPUR',217,284,16,'#aec5cb8c');
 label(g,'N',335,-335,18);
 label(g,'MIRPUR ROAD',2,165,13,'#d6dfe5');
 label(g,'SCIENCE LAB',181,0,13,'#e0e7e9');
 if(where)dot(g,where.x,where.z,20,'#ffcf4233','#ffcf42',3);
 for(let [i,l] of places.entries()){
  dot(g,l.x,l.z,13,l.color,'#0c1d29',2.6);label(g,i+1,l.x,l.z+.55,16,'#122332');
 }
 if(parked){dot(g,parked.x,parked.z,9,'#73daff','#152330',2);label(g,'P',parked.x,parked.z,13,'#162a38')}
 player(g,p.x,p.z,yaw,.95);
}
export function miniUI(p,yaw,nav,where,parked){
 let g=rad;
 g.setTransform(1,0,0,1,0,0);g.translate(220,220);
 g.save();g.rotate(yaw);g.scale(1.55,1.55);g.translate(-p.x,-p.z);g.fillStyle='#121c24';g.fillRect(-600,-600,1200,1200);
 g.drawImage(base,-360,-360,720,720);
 trace(g,nav.path,1.9);
 for(let l of places){
  if(dist(p,l)<8||l===where)continue;
  dot(g,l.x,l.z,5.2,l.color,'#1d272f',2)
 }
 if(where)dot(g,where.x,where.z,8,'#ffcd43','#161c24',2.5);
 if(parked)dot(g,parked.x,parked.z,7,'#73dfff','#182633',2.2);
 g.restore();player(g,0,0,0,1.93);
 let n=$('north');n.style.left=(50+50*sin(yaw))+'%';n.style.top=(50-50*cos(yaw))+'%';n.style.transform='translate(-50%,-50%)';
 $('area').textContent=p.x>66&&p.z>133?'New Market':p.x>60&&p.z<-88?'Kalabagan':'Dhanmondi';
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
export function gauge(kph,brake){
 let v=round(abs(kph));
 $('gear').textContent=kph<-.48?'R':v<1?'N':min(6,1+floor(v/15));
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
