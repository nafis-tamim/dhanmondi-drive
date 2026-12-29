import {T,Batch,pi,sin,cos,clamp,texture,paint,white,camera,renderer,U,scene} from './render.js';
import {cpu} from './soft.js';
import {windshield} from './glass.js';
import {fleet} from './buses.js';

export function driverTilt(v,riding){
 return riding?.105:[.157,.169,.145,.224,.239,.087][v.type]
}
const cache=[],ink=0x10151a,coal=0x20262c,trim=0x67747f,steel=0xb6bfc3,gold=0xf1b44d;
const C='cockpit';
const bar=(b,p,q,r,c=coal,n=8,r1=r)=>b.rod(p,q,r,c,C,n,r1);
function bend(b,p,r,c,n=8){
 for(let i=1;i<p.length;i++)bar(b,p[i-1],p[i],r,c,n)
}
function disc(b,x,y,z,r,c,depth=.006,m=C){
 b.rod([x,y,z-depth],[x,y,z],r,c,m,36)
}
// All offsets below are relative to the driver's eyes at rest. Grouping fixed
// trim in batches keeps the number of draw calls independent of detail count.
let dials=false;
function dialArt(){
 if(!dials){
   dials=true;
   texture('dials',paint(768,384,(g,w,h)=>{
     for(let j=0;j<2;j++){
       g.save();g.translate(192+384*j,192);
       const body=g.createRadialGradient(0,0,1,0,0,192);
       body.addColorStop(0,'#35424a');body.addColorStop(.58,'#16212a');body.addColorStop(.96,'#0e151c');body.addColorStop(1,'#4c5355');
       g.fillStyle=body;g.fillRect(-192,-192,384,384);
       g.textAlign='center';g.textBaseline='middle';
       for(let k=0;k<=60;k++){
         const a=k/60*4.47-.66;
         g.strokeStyle=k>(j?48:56)?'#fb6a4e':'#e7edf2';g.lineWidth=k%5?2:4;
         const l=k%5?160:148;
         g.beginPath();g.moveTo(-176*cos(a),-176*sin(a));g.lineTo(-l*cos(a),-l*sin(a));g.stroke();
         if(k%10===0){
           g.font='600 29px Barlow';g.fillStyle=g.strokeStyle;
           g.fillText(k/(j?10:.5),-116*cos(a),-116*sin(a))
         }
       }
       g.fillStyle='#dce5e9';g.font='600 24px Barlow';
       g.fillText(j?'×1000 RPM':'km/h',0,62);
       g.fillStyle='#111a20';g.fillRect(-70,89,140,44);
       g.font='600 32px Barlow';g.fillStyle='#ffbe61';
       g.fillText(j?'FUEL':'013572',0,111);
       g.restore()
     }
   }))
 }
}

let atlas;
function labels(){
 if(atlas)return;
 dialArt();
 atlas=texture('console',paint(1024,1024,g=>{
   g.textAlign='center';g.textBaseline='middle';
   const label=(text,x,y,size,color='#e7f5f6')=>{
    g.font='bold '+size+'px Barlow, "Noto Sans Bengali", sans-serif';g.fillStyle=color;g.fillText(text,x,y)
   };
   g.fillStyle='#101b22';g.fillRect(0,0,1024,1024);
   // Printed service plates, fare meter and permanently backlit markings.
   for(let j=0;j<fleet.length;j++){
    const bus=fleet[j];
    g.fillStyle=bus.primary;g.fillRect(0,j*96,640,96);
    g.fillStyle=bus.secondary;g.fillRect(0,j*96,10,96);
    label(bus.bn,315,j*96+48,54,'#fff4de')
   }
   label('CNG   •   METER',830,30,31,'#d0ceac');
   label('৳ 40.00',830,98,71,'#bcff82');
   label('ঢাকা মেট্রো',830,193,45,'#fbd17a');
   label('ঢাকা সিটি',831,327,54,'#fff6d4');
   label('RIDE SAFE',830,413,48,'#eeac53');
   label('HIGH BEAM',832,505,33,'#77cefa');
   for(let j=0;j<7;j++)label(j||'N',666+j*54,595,65,j?'#94eaff':'#9af392');
   label('D H A K A',830,711,54);
   label('D R I V E',830,795,49,'#6dd3e6');
   label('FM   88.0',321,786,74,'#94eaff');
   label('D H A N M O N D I',320,869,34,'#f6be7b');
   g.fillStyle='#607781';g.fillRect(44,935,551,4);
   for(let i=0;i<=48;i++)g.fillRect(44+i*11.4,941,2,i%4?11:24);
   g.fillStyle='#f4995b';g.fillRect(220,916,6,53)
 }))
}
function sign(b,x,y,z,w,h,u,v,a,d){
 b.wall(x,y,z,w,h,white,'console',[u/1024,1-(v+d)/1024,(u+a)/1024,1-v/1024])
}
function vent(b,x,y,z,w,h){
 b.box(x,y,z,w,h,.028,trim,C);
 b.box(x,y,z+.006,w-.007,h-.008,.023,ink,C);
 for(let j=-2;j<=2;j++)b.box(x,y+j*h*.15,z+.02,w-.012,.003,.009,0x42494f,C);
 b.box(x-.012,y,z+.027,.032,.007,.012,steel,C)
}
function switches(b,x,y,z,n){
 for(let j=0;j<n;j++){
   const c=x+.036*j;
   b.box(c,y,z,.032,.046,.012,ink,C);
   b.box(c,y+.001,z+.004,.025,.037,.014,0x333b42,C);
   b.box(c,y+.011,z+.012,.013,.003,.003,[0x6fdef4,0xeea850,0x88dcab,0xc0cdd6][j%4],'glow');
   b.box(c,y-.006,z+.013,.01,.004,.003,trim,C)
 }
}
function dial(b,parent,needles,x,y,z,r,rpm=false){
 disc(b,x,y,z,r*1.16,ink,.063);disc(b,x,y,z+.004,r*1.075,steel);
 disc(b,x,y,z+.008,r*1.044,coal);
 const at=rpm?.5:0;
 for(let i=0;i<42;i++){
   const rim=j=>{
     let a=2*pi*j/42;
     return [[x+r*cos(a),y+r*sin(a),z+.009],[at+.25+.25*cos(a),.5+.5*sin(a)]]
   };
   const [p,u]=rim(i),[q,v]=rim(i+1);
   // A radial sector with centroid UV and two rim UVs.
   const f=[x,y,z+.009];
   b.quad(f,p,q,q,white,'dials');
   b.m.dials.uv.splice(-8,8,at+.25,.5,...u,...v,...v)
 }
 let hand=new Batch();
 bar(hand,[r*.24,0,0],[-r*.82,0,0],.0038,0xff5833,6,.0014);
 disc(hand,0,0,.004,r*.119,trim);disc(hand,0,0,.006,r*.079,coal);
 const o=hand.build(parent,false,false);
 o.position.set(x,y,z+.014);needles.push(o)
}
// The instrument cowl is a continuous extruded arch with a stitched front lip.
function cowl(b,z,y,w,h){
 let prev;
 for(let j=0;j<=30;j++){
   const t=pi*j/30;
   const x=w*cos(t),u=y+h*Math.pow(sin(t),.64);
   let next=[[x,u,z],[x*.87,u-.049,z-.165],[x*.965,u-.012,z+.003],[x*.87,y-.019,z-.165]];
   if(prev){
     b.quad(prev[0],next[0],next[1],prev[1],0x292f36,C);
     b.quad(prev[2],next[2],next[0],prev[0],0x384249,C);
     b.quad(prev[3],next[3],next[1],prev[1],ink,C)
   }
   prev=next
 }
}
function rim(b,r,tube){
 const p=(j,k)=>{
  const a=2*pi*j/78,q=2*pi*k/14,t=r+tube*cos(q);
  return [cos(a)*t,sin(a)*t,tube*sin(q)]
 };
 for(let j=0;j<78;j++){
   for(let k=0;k<14;k++){
    const shade=(sin(k*pi/7)+cos(k*pi/7)*.24);
    const l=25+Math.round(shade*10)+Math.round(sin(j*pi/39)*4);
    const color=(l<<16)+((l+4)<<8)+l+8;
    b.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),color,C)
   }
   if(j%2===0)bar(b,p(j,5),p(j+.63,5),.00085,trim,4)
 }
}
function wheel(parent,bus){
 const post=new T.Group();parent.add(post);
 post.position.set(0,bus?-.395:-.343,bus?-.545:-.486);
 post.rotation.x=bus?-.631:-.441;
 const b=new Batch(),r=bus?.25:.212;
 rim(b,r,bus?.021:.019);
 for(let s of [-1,1]){
  const pt=(x,y,z)=>[x*r*s,y*r,z];
  b.quad(pt(.11,-.26,.003),pt(.93,-.15,.003),pt(.98,.06,.007),pt(.14,.12,.016),0x252b30,C);
  bar(b,pt(.29,-.23,.009),pt(.91,-.14,.008),.0045,steel);
  bar(b,pt(.14,-.192,.005),pt(.088,-.93,.002),.012,trim,7,.009);
  for(let j=0;j<3;j++)b.box((.49+j*.11)*s*r,-.005,.014,.016,.011,.007,j===1?trim:ink,C);
  b.box(s*.6*r,-.005,.019,.009,.002,.001,0xd8e8ed,'glow')
 }
 bar(b,[0,-.038,-.012],[0,-r*.9,0],.032,coal,10,.015);
 disc(b,0,-.006,.024,r*.388,ink,.113);
 disc(b,0,-.006,.03,r*.358,0x30373d,.022);
 disc(b,0,.002,.033,r*.126,steel);
 disc(b,0,.002,.035,r*.104,ink);
 for(let i of [-1,1])bar(b,[0,-.006,.037],[i*.012,.009,.037],.0024,steel);
 return b.build(post,false,false)
}

function mirror(b,x,y,z,w,h,start,s=0){
 bar(b,start,[x,y,z-.02],.008,coal);
 // Chamfered black housing, silver inset and a slightly tinted rear view.
 for(const [scale,c,d] of [[1,ink,0],[.94,trim,.006],[.91,0x96b2c0,.009]]){
  let verts=[],uv=[];
  for(let [u,v] of [[-.9,-1],[.9,-1],[1,-.75],[1,.75],[.9,1],[-.9,1],[-1,.75],[-1,-.75]]){
    verts.push([x+u*w*.5*scale,y+v*h*.5*scale,z+d]);
    uv.push([.5+s*.193+u*(s?.22:.45),.5+v*(s?.38:.291)])
  }
  for(let i=1;i<7;i++){
   const m=scale===.91?'mirror':C;
   b.quad(verts[0],verts[i],verts[i+1],verts[i+1],c,m);
   if(m==='mirror')b.m[m].uv.splice(-8,8,...uv[0],...uv[i],...uv[i+1],...uv[i+1])
  }
 }
}
function ceiling(b,left,right,base,top,z,lean,color=coal){
 const roof=z+(top-base)*Math.tan(lean);
 for(const [x,s] of [[left,1],[right,-1]]){
   const xx=x+s*.056,low=[x,base-.041,z],high=[xx,top,roof];
   bar(b,low,high,.058,color,9,.046);
   bar(b,[x+s*.055,base,z],[xx+s*.048,top,roof],.011,ink);
   bar(b,[xx,top,roof],[xx,top,.38],.054,coal);
   b.box(x,base-.179,(z+.4)/2,.096,.425,.4-z,0x20292d,C);
   b.box(x,base+.031,(z+.4)/2,.114,.027,.4-z,0x32393e,C);
   b.box(x+s*.033,base-.008,(z+.4)/2,.084,.01,.4-z,trim,C);
   bar(b,[x+s*.09,base-.116,-.406],[x+s*.09,base-.144,-.214],.013,steel)
 }
 b.box((left+right)*.5,top+.035,(roof+.45)/2,right-left+.11,.081,.45-roof,color,C);
 b.box((left+right)*.5,top,roof,right-left,.043,.045,ink,C);
 b.box((left+right)*.5,base,z,right-left,.035,.039,ink,C)
}
function dash(b,l,r,depth,base,edge){
 // Sculpted glare pad, waterfall fascia and satin accent reveal.
 const profile=[[depth-.023,base,ink],[depth+.091,base+.016,0x303940],[edge-.094,base-.008,0x394148],
   [edge-.028,base-.021,0x343c41],[edge-.004,base-.044,0x252c33],[edge,base-.053,0x1a2027],
   [edge+.003,base-.061,0x89989f],[edge+.003,base-.065,0x283037],[edge-.01,base-.177,0x1b2026],
   [edge-.075,base-.33,ink]];
 for(let i=1;i<profile.length;i++){
   const [a,u,c]=profile[i-1],[d,v,k]=profile[i];
   b.quad([l,v,d],[r,v,d],[r,u,a],[l,u,a],c,C,undefined,k)
 }
 for(let x=l+.14;x<r-.1;x+=.055){
   b.flat(x,base+.019,depth+.081,.034,.077,ink,C)
 }
}
function van(cab,b,needles,bus){
 const l=bus?-1.844:-1.244,r=bus?.609:.539,z=bus?-1.466:-1.084;
 const base=bus?-.421:-.339,top=bus?.76:.313,lean=bus?.114:.59;
 ceiling(b,l,r,base,top,z,lean,bus?0x40474d:0x777b7e);
 const screen=windshield(cab,bus?2:0,l,r,base,top,z,lean);
 const edge=bus?-.761:-.648;
 dash(b,l,r,z,base,edge);
 if(!bus){
  // The leading edge of the bonnet can be seen past the defroster slots.
  b.quad([l,-.38,z],[r,-.38,z],[r-.074,-.447,-1.976],[l+.074,-.447,-1.976],0x515963,C);
  for(const x of [l+.27,r-.23])bar(b,[x,-.36,z],[x*.91,-.443,-1.951],.008,0x6c737a);
  mirror(b,-.303,.169,-.638,.224,.065,[-.3,.316,-.646]);
  b.box(-.006,.316,-.483,.355,.033,.246,0x5f6568,C);
  b.box(-.416,-.291,-.815,.254,.146,.068,ink,C);
  b.box(-.416,-.291,-.778,.233,.125,.01,trim,C);
  sign(b,-.416,-.291,-.771,.227,.119,3,710,634,297);
  for(let s of [-1,1])vent(b,-.388+s*.092,-.446,edge+.012,.156,.061);
  b.box(-.388,-.445,edge+.039,.023,.022,.01,0xa83935,C)
 }else{
  // Route card, grab rail, side window, switch banks and dash fan.
  b.box(-.715,-.359,-.879,.489,.154,.084,ink,C);
  b.box(-.715,-.359,-.833,.464,.124,.012,trim,C);
  switches(b,-.738,-.547,edge+.024,8);
  vent(b,-1.063,-.543,edge+.008,.257,.083);
  bar(b,[-1.452,-.423,-1.139],[-1.452,.778,-1.139],.021,gold);
  bar(b,[r-.092,-.352,-1.105],[r-.092,.74,-1.105],.013,steel);
  mirror(b,-.875,.247,-1.053,.347,.111,[-.871,.758,-1.12]);
  mirror(b,.672,.025,-1.097,.171,.29,[r,.354,-1.166],1);
  const x=-1.111,y=-.226,f=-1.083;
  bar(b,[x,-.422,f],[x,y,f],.016);
  disc(b,x,y,f,.134,ink,.033);
  for(let i=0;i<24;i++){
    let a=i*pi/12;
    if(i%8===0)bar(b,[x,y,f],[x+.081*cos(a),y+.081*sin(a),f+.003],.023,trim,9,.037);
    bar(b,[x+.023*cos(a),y+.023*sin(a),f+.044],[x+.126*cos(a),y+.126*sin(a),f+.013],.0017,steel,4);
    for(let h of [.074,.111,.13])bar(b,[x+h*cos(a),y+h*sin(a),f+.021],[x+h*cos(a+pi/12),y+h*sin(a+pi/12),f+.021],.002,trim,4)
  }
  disc(b,x,y,f+.049,.028,coal)
 }
 const dz=bus?-.821:-.691,dy=bus?-.36:-.304,size=bus?.079:.068;
 cowl(b,dz+.059,dy-.094,bus?.307:.251,bus?.216:.202);
 for(let s of [-1,1]){
   dial(b,cab,needles,s*size*1.23,dy,dz,size,s===1);
   bar(b,[0,dy-.117,dz+.081],[s*(bus?.285:.222),dy-.063,dz+.132],.011,ink,8,.014);
   bar(b,[s*.171,dy-.077,dz+.123],[s*(bus?.287:.235),dy-.061,dz+.137],.019,0x30353a);
   bar(b,[s*.196,dy-.07,dz+.129],[s*.199,dy-.07,dz+.13],.0195,steel);
 }
 for(let j=0;j<3;j++){
   b.box((j-1)*.017,dy+.011,dz+.016,.01,.009,.002,[0x65dda3,0xf7a13f,0x74ccf1][j],'glow')
 }
 vent(b,bus?.409:.331,base-.115,edge+.01,bus?.19:.144,.089);
 if(bus)switches(b,.265,-.602,edge+.02,6);
 return {steer:wheel(cab,bus),screen}
}

// Right hand throttle or bell, left hand clutch, separate curved cables and
// levers. Hands follow the bars while the fairing and rider's seat stay fixed.
function grips(b,k){
 const moto=k===4,rick=k===3,glove=moto?0x272d35:0x9c5c39,shaft=rick?steel:trim;
 const reach=moto?.356:.337;
 for(let i of [-1,1]){
   const p=(x,y,z)=>[i*x,y,z];
   bend(b,[p(0,-.06,-.018),p(.096,-.048,-.018),p(.177,.036,-.026),p(.278,.055,.042)],.014,shaft,10);
   bar(b,p(.199,.04,-.012),p(.24,.051,.016),.035,ink,10);
   bar(b,p(.229,.052,.01),p(reach,.073,.079),.018,ink,10);
   for(let j=0;j<8;j++){
     let u=j*.125;
     bar(b,p(.237+u*.113,.052+u*.02,.017+u*.061),p(.24+u*.113,.052+u*.02,.017+u*.061),.02,0x3c4145)
   }
   bar(b,p(reach,.073,.079),p(reach+.016,.075,.086),.023,steel);
   bend(b,[p(.218,.066,-.018),p(.25,.072,-.085),p(reach+.009,.056,-.016)],.0055,steel);
   bar(b,p(reach+.009,.056,-.016),p(reach+.013,.056,-.011),.009,steel);
   bend(b,[p(.221,.053,-.027),p(.184,.061,-.092),p(.095,.048,-.104),p(.022,-.117,-.067)],.004,ink,5);
   b.box(i*.218,.049,.02,.027,.023,.028,i<0?0x526779:0xbd3829,C);
   bar(b,p(.391,-.205,.412),p(.304,.009,.134),.065,0xcdd3d2,12,.044);
   bar(b,p(.305,.008,.14),p(.297,.025,.112),.048,0xeef1ee,12,.046);
   bar(b,p(.297,.025,.114),p(.286,.073,.06),.033,glove,12,.044);
   bar(b,p(.298,.055,.094),p(.26,.048,.046),.021,glove,9,.015);
   for(let j=0;j<4;j++){
    let x=.256+.02*j,y=.078+.003*j,z=.038+.011*j;
    bar(b,p(x,y,z+.032),p(x,y+.014,z-.012),.0135,glove,8,.011);
    bar(b,p(x,y+.014,z-.012),p(x,y-.008,z-.023),.011,glove,8,.009)
   }
   if(moto)b.box(.295*i,.079,.076,.053,.018,.029,0x414950,C);
   if(!rick){
    const x=moto?.442:.49,h=moto?.269:.234;
    bend(b,[p(.196,.041,-.02),p(.24,.172,-.087),p(x-.063,h-.041,-.147)],.0074,shaft);
    mirror(b,x*i,h,-.163,moto?.182:.133,moto?.112:.153,p(x-.063,h-.041,-.147),i)
   }
 }
}
function bars(cab,b,k,needles){
 const moto=k===4,auto=k===1,rick=k===3,y=moto?-.472:rick?-.472:-.438,z=moto?-.636:rick?-.623:-.621;
 let screen;
 if(auto){
  const green=0x096a42,l=-.67,r=.67,f=-1.065;
  ceiling(b,l,r,-.332,.338,f,.206,green);
  screen=windshield(cab,k,l,r,-.332,.338,f,.206);
  dash(b,l,r,f,-.319,-.724);
  b.box(0,-.505,-.729,1.28,.221,.055,green,C);
  b.box(0,-.386,-.681,1.28,.019,.048,steel,C);
  b.box(-.304,-.238,-.887,.195,.107,.099,ink,C);
  b.box(-.304,-.237,-.833,.183,.095,.013,0x525554,C);
  sign(b,-.304,-.236,-.822,.172,.082,646,5,369,143);
  b.box(.313,-.266,-.916,.246,.068,.082,0x75482b,C);
  sign(b,.313,-.265,-.871,.227,.054,657,153,346,77);
  switches(b,.358,-.458,-.691,5);
  for(let i=0;i<30;i++){
    let x=l+.045*i;
    bar(b,[x,.355,-.921],[x,.299-.021*(i%2),-.921],.018,i%3===0?0xefae32:i%3===1?0xae382d:0x147557,7,.005)
  }
  mirror(b,0,.201,-.773,.195,.069,[0,.325,-.797]);
  dial(b,cab,needles,0,-.291,-.754,.062)
 }else if(moto){
  // Tank shoulder and ring of bolts around the filler cap.
  for(let i=0;i<18;i++){
   const section=j=>{const a=pi*j/18;return [.181*cos(a),-.723+.094*sin(a),-.287]};
   let p=section(i),q=section(i+1);
   b.quad(p,q,[q[0]*.59,q[1]+.063,-.578],[p[0]*.59,p[1]+.063,-.578],i===8||i===9?0xe9dbba:0xb52126,'paint')
  }
  bar(b,[0,-.619,-.479],[0,-.575,-.491],.065,steel,16);
  bar(b,[0,-.584,-.491],[0,-.571,-.501],.05,ink,16);
  const shield=[[0,-.443,-.934],[.206,-.424,-.837],[.142,-.303,-.909],[0,-.276,-.97]];
  for(const side of [-1,1])b.quad(...shield.map(([x,y,z])=>[x*side,y,z]),0x303e47,C);
  b.box(0,-.441,-.818,.315,.146,.061,ink,C);
  b.box(.075,-.429,-.776,.138,.089,.026,trim,C);
  b.wall(.074,-.428,-.761,.127,.075,ink,C);
  dial(b,cab,needles,-.065,-.409,-.751,.084)
 }else{
  bar(b,[0,-.941,-.958],[0,-.518,-.626],.027,0x9f261b);
  bar(b,[0,-.896,-.991],[0,-.741,-1.131],.046,0x25262b);
  for(let i=0;i<4;i++)bar(b,[0,-.589+i*.012,-.701+i*.012],[0,-.581+i*.012,-.693+i*.012],.03,i%2?gold:0x277752)
 }
 const m=new Batch();
 grips(m,k);
 for(let i of [-1,1]){
   m.box(i*.046,-.047,-.018,.043,.06,.062,shaftColor(k),C);
   disc(m,i*.046,-.044,.017,.011,steel)
 }
 if(rick){
   for(let j=0;j<9;j++){
    let a=pi*j/8;
    bar(m,[.19,.068+.005*j,-.021],[.19,.073+.005*j,-.021],.043*cos(a*.44),gold,14,.043*cos((a+.35)*.44))
   }
   bar(m,[.14,.058,-.022],[.191,.077,-.021],.009,ink);
   const chain=[];
   for(let j=-18;j<=18;j++){
     let x=j*.01,p=[x,.007-1.92*x*x,-.058];
     chain.push(p);disc(m,...p,.009,j%4===0?0xcd3821:j%3?0xffb421:0x237862)
   }
   bend(m,chain,.003,gold,4);
   sign(m,0,-.043,.024,.182,.052,655,262,352,116)
 }
 if(!auto){
   // Open vehicles have no roof to keep the bars, cuffs and controls dry.
   m.m.handlebar=m.m.cockpit;delete m.m.cockpit
 }
 const steer=m.build(cab,false,false);
 steer.position.set(0,y,z);
 return {steer,screen}
}
function shaftColor(k){return k===3?0xc23726:0x384047}


function build(type){
 labels();camera.layers.enable(5);
 const cab=new T.Group(),b=new Batch(),needles=[];
 const controls=type===0||type===2?van(cab,b,needles,type===2):bars(cab,b,type,needles);
 b.build(cab,false,false);
 const plates=[],gears=[];
 if(type===4){
   for(let j=0;j<7;j++){
     const b=new Batch();
     sign(b,.073,-.428,-.758,.049,.073,642+j*54,551,47,88);
     const o=b.build(cab,false,false);o.visible=false;gears.push(o)
   }
 }
 if(type===2){
   for(let i=0;i<fleet.length;i++){
     const card=new Batch();
     sign(card,-.715,-.359,-.825,.452,.108,1,96*i+1,638,94);
     const o=card.build(cab,false,false);o.visible=false;plates.push(o)
   }
 }
 cab.traverse(o=>{if(o.isMesh)o.layers.set(5)});
 cab.visible=false;
 return {cab,plates,gears,needles,...controls}
}
// Only allocate an interior on the first visit to that type of vehicle.
export function cockpitOf(v){
 const rig=cache[v.type]??=build(v.type);
 if(rig.cab.parent!==v.model.group){
   if(rig.owner)rig.owner.cab=null;
   rig.owner=v.model;v.model.group.add(rig.cab);v.model.cab=rig.cab;
   rig.cab.position.set(v.seat,v.eye,v.offset);
   rig.plates.forEach((plate,i)=>plate.visible=i===v.idx)
 }
 return rig
}
const rear=new T.PerspectiveCamera(53,2.1,.18,162);
rear.layers.enable(3);
let target,last=-10,owner,preview;
function rearView(v,t,fast){
 if(v.type===3||owner===v&&t>=last&&t-last<(!renderer?.42:fast?.24:.109))return;
 last=t;owner=v;
 const {yaw,x,z,len}=v;
 rear.position.set(x+sin(yaw)*len*.51,v.model.group.position.y+v.eye,z+cos(yaw)*len*.51);
 rear.rotation.set(-.079,yaw+pi,0,'YXZ');
 if(!renderer){
   if(!preview){
     const surface=document.createElement('canvas');
     preview=cpu(surface,scene,rear,U,true);
     preview.resize(1);U.rear.value=new T.CanvasTexture(surface)
   }
   preview.render();U.rear.value.needsUpdate=true;
   return
 }
 if(!target){
   target=new T.WebGLRenderTarget(fast?210:378,fast?100:180);
   U.rear.value=target.texture
 }
 const mode=U.simple.value;
 U.simple.value=1;
 renderer.setRenderTarget(target);renderer.render(scene,rear);renderer.setRenderTarget(null);
 U.simple.value=mode
}
export function updateCab(v,active,steer,speed,d,t,dt,rain,fast){
 if(!active){
   if(v.model.cab)v.model.cab.visible=false;
   return
 }
 const rig=cockpitOf(v),{cab}=rig;
 cab.visible=true;
 cab.position.y=v.eye+d.heave;
 cab.rotation.set(d.pitch*.79,0,d.roll*.64,'YXZ');
 if(v.type===0||v.type===2)rig.steer.rotation.z=steer*2.2;
 else rig.steer.rotation.y=steer*.278;
 for(let i=0;i<rig.needles.length;i++)rig.needles[i].rotation.z=.66-4.47*clamp(i?d.rpm/6000:Math.abs(speed)*3.6/120);
 if(v.type===4){
   const gear=Math.abs(speed)<.12?0:clamp(d.gear,1,6);
   rig.gears.forEach((o,j)=>o.visible=j===gear)
 }
 rig.screen?.update(t,dt,rain);
 rearView(v,t,fast)
}
