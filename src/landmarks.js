import {portico} from './details.js';
import {Batch,scene,paint,texture,white,pi,tau,cos,sin} from './render.js';
const blue=0x1d3c68,bone=0xedece3,slate=0x39444b,wood=0x955736;
export function crest(g,x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const band=(a,b,r,h,c)=>{g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=c;g.lineWidth=h;g.stroke()};
 const poly=(p,c)=>{g.fillStyle=c;g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath();g.fill()};
 g.fillStyle='#f5f4ef';g.beginPath();g.arc(0,0,114,0,tau);g.fill();
 band(-2.53,-.61,91,42,'#203e73');band(.14,pi-.14,93,38,'#203e73');
 for(let i of [-1,1])poly([[i*3,-14],[i*57,-40],[i*57,31],[i*3,60]],'#653325');
 for(let j=-5;j<=5;j++)band(-pi/2+j*.154-.035,-pi/2+j*.154+.035,46,30,'#884737');
 g.textAlign='center';g.textBaseline='middle';g.font='800 34px Barlow';g.fillStyle='white';g.fillText('DCC',0,-88);
 g.font='bold 24px BN';g.fillText('ঢাকা সিটি কলেজ',0,83,132);g.restore()
}
export function udLogo(g,x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);
 for(let i=-1;i<=1;i++){
   g.save();g.translate(i*47,0);g.lineWidth=1.7;g.strokeStyle='#dfdfd8';g.strokeRect(-22,-30,44,60);
   g.fillStyle=i===0?'#f0cf55':'#d6363c';g.beginPath();g.moveTo(2,-26);g.bezierCurveTo(-2,-17,18,-12,6,1);g.bezierCurveTo(0,6,-14,-3,2,-26);g.fill();
   g.lineWidth=6;g.strokeStyle=i===0?'#dd323a':'#e8cf61';g.beginPath();g.moveTo(-13,-12);g.lineTo(-13,6);g.quadraticCurveTo(-12,22,0,22);g.quadraticCurveTo(14,22,13,7);g.lineTo(13,-13);g.stroke();
   g.strokeStyle='white';g.lineWidth=3;g.strokeRect(-4,4,8,13);g.restore()
 }
 g.restore()
}
const panels=[
 ['ঢাকা সিটি কলেজ','#f6f4eb','#104938'],['DHAKA CITY COLLEGE','#134c42','#fff8df'],['crest','#e5e7e3',''],
 ['পপুলার মেডিকেল কলেজ হাসপাতাল','#145547','#f0f5ee'],['পপুলার কনসালটেশন সেন্টার','#16585c','white'],
 ['ভবন-৪','#155648','#fcfaf0'],['ভবন-৫','#16585c','white'],['EMERGENCY   +','#ac292e','white'],
 ['HAPPY  ARCADE','#202a3b','#ffde91'],['উদ্ভাস','#a71326','white'],['উন্মেষ','#096849','white'],
 ['সায়েন্স ল্যাব শাখা','#fffef2','#bd1b29'],['ঢাকা কলেজ','#194637','#fff9d0'],['DHAKA COLLEGE  •  1841','#1d513d','white'],
 ['ঢাকা নিউ মার্কেট','#244b40','#fff4c8'],['NEW MARKET','#e6cfac','#302b23'],['LABAID','#e9f1ef','#005488'],
 ['সায়েন্স ল্যাব','#155749','white'],['কাটাবন','#145149','white'],['নীলক্ষেত','#155848','white'],
 ['শাহবাগ','#11584c','white'],['জিগাতলা','#166047','white'],['ঢাকা বিশ্ববিদ্যালয়','#693b30','#fff9df'],
 ['১২শ শ্রেণি   •   বিজ্ঞান','#17345f','white'],['ROOM    101','#203858','white'],['LIBRARY','#174339','white'],
 ['CLASSROOMS    →','#173c58','white'],['NOTICE  BOARD','#223c5f','white'],['WELCOME TO DCC','#163963','white'],
 ['পপুলার ফার্মেসি','#15694f','white'],['HAPPY ARCADE   •   SHOPPING MALL','#3c2424','white'],
 ['উদ্ভাস  •  উন্মেষ  •  উত্তরণ','#f8f3e6','#b31823'],
 ['DHAKA  CITY  COLLEGE','#192f4d','white'],['রোড নং  ২','#11543e','white'],['মিরপুর রোড','#135941','white'],
 ['নিউ এলিফ্যান্ট রোড','#10563d','white'],['DCC   •   CANTEEN','#194c43','white'],['পরিবহন','#104d38','white'],
 ['POPULAR MEDICAL COLLEGE HOSPITAL','#194e49','white'],['বিজ্ঞপ্তি','#b0292e','white']
];
export function initBoards(){
 texture('districtSigns',paint(2048,1280,(g)=>{
   panels.forEach(([label,bg,fg],i)=>{
    g.save();g.translate(i%4*512,Math.floor(i/4)*128);g.fillStyle=bg;g.fillRect(0,0,512,128);
    if(i===2){crest(g,256,64,.553);g.restore();return}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
    if(i===9||i===10){g.fillStyle='#1a2029';g.fillRect(0,0,151,128);udLogo(g,75,64,.98);g.fillStyle=fg}
    const bengali=/[\u0980-\u09ff]/.test(label);
    g.font=bengali?'bold '+(i===9||i===10?100:81)+'px BN':'800 79px Barlow';
    g.fillText(label,i===9||i===10?326:256,bengali?69:64,i===9||i===10?295:484);
    g.restore()
   })
 }));
 texture('blackboard',paint(1024,444,g=>{
   g.fillStyle='#173c35';g.fillRect(0,0,1024,444);g.fillStyle='#ffefb4';g.font='700 50px BN';g.fillText('পদার্থবিজ্ঞান   ।   তড়িৎ চুম্বকত্ব',57,85);
   g.fillStyle='#e6ebe1';g.font='italic 51px serif';g.fillText('F = q ( v × B )',65,196);g.fillText('r = mv / qB',66,284);
   g.font='600 27px Barlow';g.fillText('DHAKA CITY COLLEGE    /    CLASS XII',66,388);
   g.strokeStyle='#dae7dd';g.lineWidth=3;g.beginPath();g.moveTo(59,113);g.lineTo(517,113);g.stroke();
   for(let j=0;j<7;j++)for(let k=0;k<6;k++){let x=617+49*j,y=90+50*k;
     g.beginPath();g.moveTo(x-4,y-4);g.lineTo(x+4,y+4);g.moveTo(x-4,y+4);g.lineTo(x+4,y-4);g.stroke()}
   g.strokeStyle='#ffd681';g.lineWidth=4;g.beginPath();g.arc(760,215,103,.15,6.17);g.stroke();
   g.beginPath();g.moveTo(846,201);g.lineTo(863,218);g.lineTo(874,193);g.stroke()
 }))
}
export function badge(b,i,x,y,z,w,h){
 let a=i%4*512,v=Math.floor(i/4)*128;
 if(i===2){a+=192}
 b.wall(x,y,z,w,h,white,'districtSigns',[(a+1)/2048,1-(v+127)/1280,(a+(i===2?127:511))/2048,1-(v+1)/1280]);
}
function windowRow(b,w,h,z,y,n=7){
 let unit=w/n;
 for(let i=0;i<n;i++){
   const x=unit*(i+.5)-w/2;
   b.wall(x,y,z,unit-.24,h,0x325069,'glass');
   for(let f of [-1,0,1])b.box(x+f*(unit-.24)*.47,y,z+.035,.055,h,.07,0x939892);
   b.box(x,y+.32,z+.05,unit-.16,.045,.07,0xb6b6b0);
   b.box(x,y-h*.5,z,unit,.14,.36,bone);
 }
}
function bench(b,x,z){
 b.frame(x,z);
 for(let k=0;k<4;k++)b.box(0,.52,(k-1.5)*.143,2.42,.07,.13,wood);
 for(let k=0;k<3;k++)b.box(0,.695+k*.145,-.26,2.42,.12,.055,wood);
 for(let s of [-1,1]){
   b.box(.93*s,.31,0,.093,.47,.52,slate);
   b.box(.93*s,.69,-.33,.075,.77,.075,slate)
 }
 b.frame()
}
function classroom(b,block){
 b.frame(-56,0,pi/2);
 const plaster=0xe9e5d9;
 b.box(0,10.3,-7.1,36,12.3,14.5,plaster);
 b.box(0,4.04,-7.1,36,.25,14.5,slate);
 for(let s of [-1,1]){
   b.box(s*11.95,2.05,-7.2,12,4,14.4,plaster);
   block(-63.2,-s*11.95,14.4,12);
   b.box(s*3.92,2.04,-.18,4.09,4.01,.35,plaster);
   block(-56.18,-s*3.92,.35,4.09);
   b.wall(s*3.92,2.02,.009,3.46,1.64,0x3c5868,'glass');
   for(let j=-2;j<=2;j++)b.box(s*3.92+j*.63,2.02,.04,.056,1.68,.08,0x819498);
   b.wall(s*1.83,1.7,0,.13,3.2,wood);
   b.box(s*6,1.92,-7.4,.24,4,14.42,bone)
 }
 b.box(0,3.73,-.17,4,1.11,.4,plaster);
 badge(b,24,0,3.63,.044,2.23,.51);
 badge(b,23,0,4.78,.29,5.87,1.1);
 badge(b,25,-11,3.43,.045,3.2,.8);badge(b,36,11,3.43,.045,4,.78);
 for(let y of [6.5,9.9,13.3]){windowRow(b,34,1.94,.29,y,10);b.box(0,y-1.21,.54,36,.23,1.66,bone)}
 b.flat(0,.144,-7.2,11.96,14.4,0xe4ddd2,'pave',[0,0,6,7]);
 b.box(0,2.08,-14.25,12,4.4,.25,plaster);block(-70.25,0,.25,12);
 b.box(0,2.36,-14.06,5.25,2.26,.19,wood);
 b.wall(0,2.36,-13.952,5.13,2.14,white,'blackboard');
 b.box(0,1.22,-13.91,5.4,.07,.31,wood);
 for(let i of [-1,1])for(let j=0;j<5;j++){
   let x=i*2.92,z=-2.4-j*1.94;
   b.box(x,.91,z,3.21,.114,.55,wood);b.box(x,.566,z+.52,3.22,.09,.37,wood);
   for(let t of [-1,1]){
     b.box(x+t*1.42,.524,z,.079,.78,.29,slate);b.box(x+t*1.42,.356,z+.5,.061,.41,.212,slate);
     b.box(x+t*1.42,.206,z+.24,.081,.061,.88,slate)
   }
   b.box(x+.18,.98,z,.33,.03,.28,bone);
   block(-56+z+.19,-x,.99,3.22,true)
 }
 for(let x of [-3,0,3])for(let z of [-3,-7.3,-11.5])b.box(x,3.85,z,1.48,.08,.16,0xfff6c8,'glow');
 b.frame()
}
export function campus(b,block,tree){
 b.frame(-17.7,0,pi/2);portico(b);
 const brick=0xa9523c;
 b.box(0,14.3,-6.88,38,19.8,13.4,0xcdbca5);
 for(let i=0;i<6;i++){
  let y=6.04+i*3.16;windowRow(b,36.75,1.91,-.15,y,11);
  b.box(0,y-1.26,-.04,38,.32,1.61,bone);
  for(let s of [-1,1])for(let k=1;k<4;k++){
    let x=s*(k*4.8+1.1);
    b.box(x,y-1.06,.64,.98,.63,.66,0xc8c9bd);b.wall(x,y-1.06,.979,.86,.53,0x717473);
    for(let j=-2;j<=2;j++)b.wall(x,y-1.06+j*.094,.99,.92,.03,0xd9d9ce)
  }
 }
 for(let k=-5.5;k<=5.5;k++){
   let x=k*3.34;
   b.box(x,14.72,.52,.51,19.86,1.35,brick);
   b.wall(x,14.72,1.21,.5,19.84,white,'brick',[0,0,.36,11]);
   b.box(x+.28,14.72,1.17,.081,19.86,.19,bone)
 }
 b.box(0,24.73,.1,38.7,.43,2.58,bone);
 b.box(0,4.24,-6.6,38,.35,14.5,0xc8c6b7);
 b.flat(0,.125,-7,9.1,17,0xfdfcf1,'pave',[0,0,4,7]);
 for(let s of [-1,1]){
  b.box(11.22*s,2.11,-6.81,15.51,4.28,13.67,0xebe8df);
  block(-24.51,-11.22*s,13.67,15.51);
  b.box(12.85*s,2.12,.12,11.74,4.15,.45,0x4c585c);
  for(let j=0;j<36;j++)b.box(s*(7.2+j*.316),2.16,.425,.058,3.82,.12,0xa8acaa);
  b.box(s*5.48,2.01,.48,3.11,4,.24,0xbec7c8);
  for(let j=0;j<9;j++)b.box(s*(4.01+j*.35),2.02,.62,.048,3.91,.063,0x859192);
  badge(b,2,5.43*s,2.25,.665,2.1,2.1);
  b.box(s*3.68,2.37,.56,.7,4.74,1.48,bone);
  b.box(s*3.68,.45,.56,.76,.75,1.55,slate);
  b.box(s*3.64,3.98,.62,.87,.32,1.57,bone);
  b.box(s*7.25,2.2,.29,.68,4.4,1.05,brick);
  b.wall(s*7.25,2.2,.829,.66,4.32,white,'brick',[0,0,.5,2.45]);
  for(let i=0;i<4;i++){
    let z=-1.85-i*3.4;
    b.box(3.41*s,.48,z,.085,.91,3.42,0x49647a);
    b.box(3.37*s,2.12,z,.105,1.68,2.49,blue);
    for(let l=-1;l<=1;l++)b.box(3.29*s,2.149,z+l*.737,.058,1.213,.683,0xd0c6ad);
    b.box(1.8*s,3.994,z,1.26,.093,.215,0xfff8d1,'glow')
  }
  b.box(s*3.11,.54,1.64,.24,1.1,.24,0x202d34);b.box(s*3.11,.84,1.64,.25,.25,.25,0xfec438);
  b.box(s*17.6,7.96,-26.83,7.5,15.9,28,0xf3e5ce);
  block(-44.53,-17.6*s,28,7.5);
  for(let j=0;j<7;j++){
    let z=-15-j*4;
    b.box(s*13.7,7.88,z,.58,15.76,.58,brick);
    for(let i=0;i<4;i++)b.box(13.697*s,2.16+i*3.4,z-1.9,.28,1.87,3.47,0x345568,'glass')
  }
  for(let i=0;i<4;i++)b.box(s*13.8,3.69+3.4*i,-27,1.08,.23,26.1,bone)
 }
 b.box(0,4.972,.9,14.7,1.7,1.77,bone);
 b.box(0,5.88,1.07,15.12,.19,1.99,0xfffcf4);
 b.box(0,4.132,1.07,14.94,.16,1.98,0xe8ddcc);
 badge(b,0,0,5.003,1.803,9.25,1.51);
 b.box(0,6.5,1.08,10.74,1.078,1.16,0x124537);badge(b,1,0,6.5,1.679,10.65,.98);
 b.rod([0,6.97,1.22],[0,11.79,1.22],.043,slate);
 b.wall(1.19,10.93,1.23,2.36,1.39,0x006a4e);
 b.rod([1.11,10.93,1.24],[1.11,10.93,1.26],.433,0xf42a41,'base',24);
 b.frame();
 b.flat(-43,.12,0,27,29,0xeaddcc,'pave',[0,0,9,9]);
 for(let z of [-9.4,9.4]){
   let x=-43;
   b.box(x,.294,z,4.11,.44,3.55,brick);b.flat(x,.525,z,3.74,3.28,0x598043);
   block(x,z,4.11,3.55,true);tree(b,x,z,8);
   for(let f of [-1,1]){bench(b,x+f*4.26,z);block(x+f*4.26,z,2.44,.8,true)}
 }
 b.frame(-31.5,0,-pi/2);badge(b,32,0,5.21,.16,11.68,1.09);
 for(let j=0;j<4;j++)windowRow(b,35,1.96,.15,8.14+j*3.46,10);
 b.frame();
 classroom(b,block)
}

function glassTower(b,x,z,w,stories,face,block,shade=0x356081){
 let height=5+stories*3.18;
 b.frame(x,z,face);
 b.box(0,height*.5,-10.5,w,height,18.6,0xc8d0d2);
 block(x-Math.sin(face)*10.5,z,18.6,w);
 b.wall(0,2,-1.153,w-.2,3.75,0x1a313e,'glass');
 for(let k=0;k<6;k++)b.box((k/5-.5)*(w-1.3),2.19,-.7,.54,4.38,1.55,0xe9e6df);
 for(let i=0;i<stories;i++){
  let y=5.94+3.18*i;
  b.wall(0,y,-.69,w,3.19,shade,'walls',[.507,.557,.997,.812]);
  b.box(0,y-1.59,-.6,w,.092,.35,0xa2adb2);
  if(i===0||i===4)b.box(0,y-1.51,-.41,w,.42,1.4,0xc7ccce)
 }
 for(let k=0;k<=10;k++){
   let x=w*(k/10-.5);
   b.box(x,(4+height)/2,-.49,.068,height-4,.23,0x7d909e)
 }
 for(let s of [-1,1]){
   b.box(s*(w/2-.66),height*.5,-.51,1.32,height,1.53,0xdddcd6);
   b.box(s*(w/2-1.21),height*.5,.29,.14,height,.12,0x8292a3)
 }
 b.box(0,height,-.33,w+.66,.62,1.36,0xc3cdd4);
 b.box(0,4.07,.03,w-.18,1.34,1.34,0x39656a)
}
export function frontage(b,block,tree){
 // Happy Arcade on the next corner, shared sign over the shops.
 glassTower(b,-17.45,-68,38.2,7,pi/2,block,0xb7c8ce);
 b.box(0,4.5,.43,37.9,2.03,1.1,0x1e2332);
 badge(b,8,0,4.49,1.01,14.13,1.85);
 b.box(0,9.75,.4,34,3,.91,0xddd9c8);
 for(let x of [-5.12,5.12]){
   badge(b,x<0?9:10,x,9.76,.904,10.21,2.8)
 }
 badge(b,11,13.16,9.76,.91,5.97,2.81);
 badge(b,11,-13.16,9.76,.91,5.97,2.81);
 for(let j=0;j<6;j++)b.wall((j-2.5)*6.15,1.81,.087,5.17,3.15,white,'store',[(j%4)/4,.5,(1+(j%4))/4,1]);
 for(const z of [-52,-84]){
  b.frame(-15.14,z,0);b.box(0,6.8,0,5.86,3.17,.30,blue);
  b.frame(-15.14,z+.18,0);badge(b,9,0,6.79,0,5.8,3.14);
 b.frame(-15.14,z-.18,pi);badge(b,9,0,6.79,0,5.8,3.14);
 }
 b.frame();
 for(let k=0;k<2;k++){
   let z=k===0?10:-18,w=k===0?30:25;
   glassTower(b,17,z,w,k===0?10:9,-pi/2,block,k===0?0xc6ecff:0x9acce2);
   b.box(0,5.61,.505,w-.8,2.84,.59,0x145449);
   badge(b,k===0?3:4,0,6.05,.815,w-4,1.77);badge(b,k===0?5:6,0,4.72,.82,4.25,.9);
   badge(b,k===0?38:29,0,3.53,.78,w-4,.89);
   for(let x of [-7.5,7.5]){
     b.box(x,.21,1.43,3.97,.23,3.81,0xacaaa0);
     for(let j=0;j<4;j++)b.box(x,.3+j*.15,2.17-.61*j,3.83,.145,.61,0xdad5c8)
   }
   if(!k){
    b.box(-10,11.66,.23,3.19,3.38,1,0xf8f4e7);
    b.box(-10,11.66,.81,.81,2.38,.28,0xc1162d,'glow');
    b.box(-10,11.66,.82,2.44,.8,.3,0xc1162d,'glow');
    for(let x of [-11,11])b.box(x,1.72,3.38,.12,3.36,.12,slate);
    badge(b,7,11,3.17,3.5,4.36,.978);
   }
 }
 b.frame();
 glassTower(b,16.7,-244,30,10,-pi/2,block,0xcde6f1);
 badge(b,16,0,4.55,.73,12.2,2.47);
 b.frame();
 for(let [x,z,h]of [[-12.44,18,9.7],[-12.1,-21,11.32],[-13,-91,10.3],[12.44,24,9.7],[13,-36,10.3],[13,-214,11.6]])tree(b,x,z,h);
 // Bracketed street banner visible from the campus.
 b.frame(-12.68,-17.79,0);b.box(0,4.5,0,.13,8.8,.13,slate);b.box(0,5.5,0,3.19,1.43,.12,slate);
 badge(b,9,0,5.5,.073,3.14,1.39);
 b.frame(-12.68,-17.79,pi);badge(b,9,0,5.5,.073,3.14,1.39);b.frame()
}
export function dhakaCollege(b,block,tree){
 b.frame(-16.4,421,pi/2);
 for(let i of [-1,1]){
  b.box(i*6.41,3.45,0,1.71,6.9,2.24,wood);
  b.wall(i*6.41,3.48,1.136,1.63,6.72,white,'brick',[0,0,.85,4]);
  b.box(i*6.41,6.96,0,2.24,.24,2.61,bone);
  b.box(i*6.41,1.09,0,2.05,2.18,2.57,0xd8c7a7);
  b.box(43*i,.88,-.39,72.4,1.76,.53,0xb78469);
  for(let j=0;j<26;j++){
   let x=i*(7.94+j*2.79);
   b.box(x,1.42,-.35,.476,2.84,.69,wood);
   for(let t=0;t<6;t++)b.box(x+i*t*.46,2.16,-.29,.046,1.49,.084,slate)
  }
  b.box(43*i,2.69,-.31,72,.1,.11,slate);block(-16.7,421-i*42.6,1.54,74.31);
 }
 b.box(0,5.41,.24,11.28,2.51,1.81,0x224839);
 badge(b,12,0,5.95,1.17,10.98,1.38);badge(b,13,0,4.73,1.17,9.81,.94);
 b.box(0,6.77,.21,12,.27,2.27,0xffebc3);
 b.flat(0,.085,-93,161,184,0x688641);
 b.flat(0,.127,-75,9.5,153,white,'pave',[0,0,3,45]);
 b.box(0,6.24,-135,113,12.48,16,0xe8d9ae);block(-151.4,421,16,113);
 for(let y of [2,6,10])windowRow(b,110,2.46,-126.94,y,26);
 for(let j=-6;j<=6;j++)b.box(j*5.82,6.71,-125.74,.62,13.42,1.95,bone);
 b.box(0,13.65,-125,74,.86,4.1,bone);
 badge(b,13,0,12.83,-122.9,21,2.11);
 b.frame();
 for(let i=0;i<16;i++)for(let s of [-1,1])tree(b,-23-i*6.22,421+s*(8.34+(i%3)*1.38),13+(i%4));
 for(let j=0;j<15;j++)for(let s of [-1,1])tree(b,-24,421+s*(15+j*4.3),10+j%4)
}
export function newMarket(b,block,tree){
 b.frame(-16,730,pi/2);
 for(let s of [-1,1]){
  b.box(47*s,4,-11,80,8,22,0xe8c7a5);block(-27,730-47*s,22,80);
  for(let j=0;j<14;j++){
    let x=s*(10+j*5.64);
    b.wall(x,1.93,.01,5.3,3.62,white,'store',[j%4/4,.5,(1+j%4)/4,1]);
    b.box(x,3.44,.9,5.52,.162,2.3,j%2?0x0d7b5d:0x9d2f22)
  }
  b.box(s*7,4.08,0,1.44,8.16,2.76,0xd7b98c)
 }
 for(let j=0;j<32;j++){
  const P=(r,t)=>[r*cos(t*pi/32),4+r*.7*sin(t*pi/32),1.38];
  b.quad(P(6.3,j),P(7.7,j),P(7.7,j+1),P(6.3,j+1),0xe1c495)
 }
 b.box(0,9.51,0,18,2.74,3.12,0xd8c195);badge(b,14,0,9.6,1.59,15.4,2.32);
 b.flat(0,.121,-45,174,90,white,'pave',[0,0,32,21]);
 for(let j=-5;j<=5;j++){
  b.box(j*9,3,-45,8.91,6,12,0xf6dab4);block(-61,730-j*9,12,8.91);
  b.wall(j*9,2,-38.93,8.8,3.67,white,'store',[(j+5)%4/4,0,((j+5)%4+1)/4,.5])
 }
 b.frame()
}
