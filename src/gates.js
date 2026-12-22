import {Batch,texture,paint,white,pi,sin,cos,damp} from './render.js';
import {dcZ,ttcZ,cityX,duGate} from './streets.js';

const stone=0xe6e0cf, trim=0xf9f3e4, steel=0x414848, red=0x934336, clay=0xd69069;
const boards=[
 ['DHAKA CITY COLLEGE','#bfc5c2','#377364'],
 ['ঢাকা কলেজ','#d8d2c1','#fffcf1'],
 ['DHAKA COLLEGE','#dedaca','#4a463d'],
 ['ESTABLISHED 1841','#dedaca','#4a463d'],
 ['সরকারি টিচার্স ট্রেনিং কলেজ, ঢাকা','#867d6e','#f8e4b6'],
 ['মুক্তি ও গণতন্ত্র তোরণ','#edd9b9','#592f26'],
 ['ঢাকা বিশ্ববিদ্যালয়','#edd9b9','#863826'],
 ["GOVT. TEACHERS’ TRAINING COLLEGE, DHAKA",'#314942','#ffffff'],
 ['নায়েম রোড','#145341','#ffffff'],
 ['গাউছিয়া মার্কেট','#0f5245','#fbe8b0'],
 ['চাঁদনী চক শপিং কমপ্লেক্স','#84293b','#fff8c5']
];
export function plaques(){
 texture('heritage',paint(2048,1024,g=>boards.forEach(([label,bg,fg],i)=>{
  g.save();g.translate(i%2*1024,Math.floor(i/2)*128);
  g.fillStyle=bg;g.fillRect(0,0,1024,128);
  g.textAlign='center';g.textBaseline='middle';
  g.font=/[\u0980-\u09ff]/.test(label)?'bold 86px BN':'800 85px Barlow';
  g.fillStyle='#1d1c1a80';g.fillText(label,515,70,955);
  g.fillStyle=fg;g.fillText(label,512,65,955);g.restore()
 })))
}
function plaque(b,i,x,y,z,w,h){
 const u=i%2*.5,t=1-Math.floor(i/2)*.125;
 b.wall(x,y,z,w,h,white,'heritage',[u+.001,t-.122,u+.499,t-.002])
}

// The interior is authored in gate-relative coordinates. Rotate the entire
// campus, including the collision boxes, to face south onto Road No. 2.
export function campusOnRoad2(parent,block,tree,build){
 const b=new Batch();b.m=parent.m;
 b.frame=function(x=0,z=0,a=0){return Batch.prototype.frame.call(this,cityX-z,x,a-pi/2)};
 b.frame();
 build(b,(x,z,w,d,low,prop,a=0)=>block(cityX-z,x,w,d,low,prop,a-pi/2),
    (_,x,z,h,w)=>tree(parent,cityX-z,x,h,w));
 parent.frame()
}
function wing(b,w,n){
 const dx=w/n;
 b.wall(0,11.81,.012,w,23.59,0xe9a987,'brick',[0,0,w/2.55,11]);
 for(let j=0;j<n;j++){
  let x=-w/2+dx*(j+.5);
  b.box(x-dx/2+.35,11.8,.21,.70,23.6,.56,0xb7b9b2);
  for(let k=0;k<7;k++){
   const y=1.97+k*3.29;
   b.box(x,y,.08,dx*.58,2.44,.22,0x393b3d);
   b.wall(x,y,.194,dx*.56,2.27,0x655b55,'glass');
   for(let d of [-1,1]){
    b.box(x+d*dx*.097,y,.226,.055,2.29,.088,0x373838);
    if(k>0){
     let ax=x+d*dx*.184;
     b.box(ax,y-.94,.48,1.05,.759,.58,0xe2dfd5);
     b.rod([ax-.087,y-.937,.762],[ax-.087,y-.937,.80],.302,0x5f6360,'base',12);
     b.wall(ax-.087,y-.937,.813,.516,.043,0xc3beb2);
     b.wall(ax-.087,y-.937,.814,.043,.516,0xc3beb2);
     b.box(ax,y-1.35,.51,1.135,.055,.72,steel)
    }
   }
  }
 }
 for(let k=1;k<7;k++)b.box(0,3.29*k+.15,.21,w,.22,.6,0xa5a49d);
 b.box(0,19.94,.58,w+.53,1.51,1.12,0xbfc5c2);
 b.box(0,19.115,.58,w+.6,.115,1.22,0x858985);
 plaque(b,0,0,19.94,1.154,21.5,1.50);
 b.box(0,23.61,.34,w+.45,.42,1.03,0xa8aaa3);
 b.box(0,24.18,.31,w,.87,.71,0x2c5b84);
 for(let i=0;i<w;i+=.57)b.wall(-w/2+i,24.18,.679,.046,.86,0x5280a6)
}
export function cityCorner(b,block,tree){
 b.frame();b.box(-40.71,11.8,-42.63,46.6,23.6,51.45,0xbfb9a5);
 block(-40.71,-42.63,46.61,51.46);
 b.frame(-17.4,-42.62,pi/2);wing(b,51.47,7);
 b.frame(-40.74,-16.88);wing(b,46.6,7);
 b.frame(cityX,-17.62);b.box(0,21.86,.75,38.69,1.55,1.42,0xbfc5c2);
 plaque(b,0,0,21.86,1.472,19.91,1.51);
 b.box(0,24.061,.96,38.58,.83,.82,0x2f6187);b.frame();
 for(let z of [-62,-52,-36,-24])tree(b,-14.4,z,10.2,5.6)
}

const hinges=[];
function doors(z,r,h){
 for(let s of [-1,1]){
  let b=new Batch();
  for(let j=0;j<=19;j++)b.box(-s*r*j/19,h/2+.19,0,.042,h,.065,steel);
  for(let y of [.18,.43,1.64,h])b.box(-s*r/2,y,0,r,.068,.081,steel);
  let hinge=b.build();hinge.position.set(-17.84,.011,z-s*r);hinge.rotation.y=pi/2;
  hinges.push({hinge,s,z})
 }
}
export function animateGates(p,dt,rush){
 for(const {hinge,s,z} of hinges){
  const d=Math.hypot(p.x+17.8,p.z-z);
  hinge.visible=d<131;
  const open=d<10.9||rush?.dc&&z===dcZ;
  const a=pi/2-(open?s*1.49:0);
  hinge.rotation.y=d<5?a:damp(hinge.rotation.y,a,5.7,dt)
 }
}

// Stone arch with a continuous curved reveal. The DU gate has a chequered soffit.
function arch(b,x,y,r,rim,top,d,tiles=false){
 const point=(i,R,z)=>[x+R*cos(pi*i/36),y+R*sin(pi*i/36),z];
 const rows=tiles?6:1;
 for(let i=0;i<36;i++){
  for(let s of [-1,1]){
   let z=s*d/2,a=point(i,r+rim,z),c=point(i+1,r+rim,z);
   const face=(a,b0,c,d,col)=>s===1?b.quad(a,b0,c,d,col):b.quad(d,c,b0,a,col);
   face(point(i,r,z),a,c,point(i+1,r,z),tiles?clay:trim);
   face(a,[a[0],top,z],[c[0],top,z],c,tiles?red:stone)
  }
  for(let j=0;j<rows;j++){
   const l=(j/rows-.5)*d,h=l+d/rows;
   b.quad(point(i,r,l),point(i,r,h),point(i+1,r,h),point(i+1,r,l),tiles?((j+i)%2?0x5d443f:0xdac9ae):0xc4bda7)
  }
 }
}
function grounds(b,block,tree,z,span,opening,depth){
 b.frame(-17.8,z,pi/2);
 b.flat(0,.113,-depth/2,2*span,depth,0x708a4b);
 b.flat(0,.13,-depth*.49,opening*2,depth+5,0xece2c9,'pave',[0,0,3,30]);
 const w=span-opening;
 for(let s of [-1,1]){
  b.box(s*(opening+w/2),1.12,-1.27,w,2.2,.71,0xafa694);
  b.box(s*(opening+w/2),2.28,-1.27,w,.17,.86,0xddd9c8);
  block(-18.1,z-s*(opening+w/2),3.23,w);
  for(let i=opening+3;i<span;i+=3.56)b.box(s*i,1.32,-1.2,.4,2.59,1,0x999388)
 }
 const front=depth-14,facade=span*1.6;
 b.box(0,6.64,-front-7,facade,13.24,14,z===dcZ?0xd8c8ac:0x985741);
 block(-17.8-front-7,z,14,facade);
 for(let k=0;k<4;k++){
  let y=1.84+3.21*k;
  b.box(0,y+1.36,-front+.38,facade,.22,1.1,trim);
  for(let j=2;j<facade;j+=4)b.wall(j-facade/2,y,-front+.04,2.82,2.21,0x384849,'glass')
 }
 b.frame();
 for(let s of [-1,1])for(let i=0;i<16;i++)tree(b,-26-(i*7.9)%(depth-23),z+s*(opening+4.7+(i*13)%(span-opening-6)),12+i%8);
 for(let s of [-1,1]){
  const size=z===ttcZ?23:19;
  tree(b,-24.36,z+s*13.4,size,18.1);tree(b,-36.2,z+s*5.2,size-3,15.2)
 }
 b.frame(-17.8,z,pi/2)
}
export function dhakaCollege(b,block,tree){
 grounds(b,block,tree,dcZ,70,3.83,140);
 arch(b,0,3.87,3.83,.55,8.53,2.39);
 for(let s of [-1,1]){
  let x=s*8.85;
  b.box(x,3.3,-.41,8.63,6.6,1.86,stone);
  b.box(x,3.96,.54,7.54,.48,.19,0x453f3a);
  for(let i of [-2.58,0,2.58])b.box(x+i,3.96,.66,.17,.5,.12,stone);
  plaque(b,s<0?2:3,x,5.35,.56,6.85,1.05);
  for(let [y,h,d] of [[6.38,.49,2.64],[6.72,.23,2.98],[6.96,.12,3.17]])b.box(x,y,-.38,9.41,h,d,trim);
  for(let i of [4.28,12.74]){
   let h=i<5?9.82:6.34;
   b.box(s*i,h*.5,0,.88,h,2.36,stone);
   for(let y of [.54,1.41,h-.32,h-.07])b.box(s*i,y,0,1.11,y===.54?.92:.167,2.68,trim)
  }
  b.box(x,2.12,.65,.91,.91,.17,0x32483b);
  b.rod([x,2.18,.76],[x,2.18,.82],.49,0x99743b,'base',12);
  b.rod([x,2.18,.825],[x,2.18,.84],.36,0x24684c,'base',12);
  b.box(x,.42,1.48,8.38,.75,.61,0xcac1a8);
  for(let j=0;j<39;j++)b.box(x-4.04+j*.212,1.2,1.46,.047,1.86,.055,0xb99d62);
  for(let y of [.89,1.84,2.01])b.box(x,y,1.46,8.41,.06,.078,0xe1c284)
 }
 b.box(0,9.15,0,9.22,1.65,2.58,stone);
 plaque(b,1,0,9.12,1.305,7.12,1.31);
 for(let [h,w,d] of [[8.35,9.25,2.79],[9.98,9.41,2.77],[10.22,9.91,3.08],[10.46,10.22,3.25]])b.box(0,h,0,w,.23,d,trim);
 doors(dcZ,3.82,4.16);b.frame()
}

export function trainingGate(b,block,tree){
 grounds(b,block,tree,ttcZ,43,2.57,99);
 const granite=0xc2b9a9;
 b.box(-15.62,5.93,-5.51,10,11.81,9.49,0x723a2a);
 b.wall(-15.62,5.93,-.74,10,11.81,white,'brick',[0,0,7,8]);
 block(-23.31,ttcZ+15.62,9.49,10);
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){
  const x=-12.08-2.29*k;
  b.wall(x,2.91+j*3.43,-.73,1.47,2.65,0x2f4146,'glass');
  b.box(x,4.21+j*3.43,-.59,1.76,.11,.69,0xb8a68b)
 }
 for(let s of [-1,1]){
  const x=s*4.78;
  b.box(s*2.83,4.35,0,.51,8.7,3.49,granite);
  b.box(s*6.68,3.24,-.4,.36,6.48,2.28,granite);
  b.box(x,3.67,-.39,3.48,1.38,2.38,0x928972);
  for(let j=0;j<11;j++)b.box(x,4.54+j*.172,-.22,3.42,.069,1.97,0x747978);
  for(let j=0;j<16;j++)b.box(x-1.58+j*.21,1.55,.54,.066,3.06,.088,steel);
  for(let y of [.25,2.88,3.35])b.box(x,y,.68,3.55,.15,.25,granite);
  for(let i=1;i<12;i++)b.wall(s*2.83,i*.71,1.753,.49,.018,0x857d70);
  for(let [r,d,c] of [[.43,.87,0xbeb682],[.35,.91,0x236549],[.22,.95,0xb32e28]])b.rod([x,3.86,d-.045],[x,3.86,d],r,c,'base',18);
  b.wall(x-.49,1.84,.79,1.07,1.41,white,'notice',[0,0,1/3,1]);
  b.wall(x+.73,1.16,.79,.96,1.22,white,'notice',[1/3,0,2/3,1]);
  b.box(s*8.98,2.56,-.7,4.26,5.1,1.54,red);
  b.wall(s*8.98,2.56,.08,4.25,5.07,0xc6a997,'brick',[0,0,2.5,3])
 }
 b.box(0,7.28,-.5,5.25,2.36,2.34,0x857969);
 b.box(0,8.51,0,6.18,.55,3.51,granite);
 for(let j=-2;j<=2;j++)b.wall(1.03*j,8.53,1.76,.024,.49,0x887e6c);
 plaque(b,4,0,7.67,.692,5.16,.91);
 plaque(b,7,0,6.89,.698,4.99,.45);
 doors(ttcZ,2.54,4.51);b.frame();
 b.frame(-18.62,365);b.box(0,1.54,0,.12,3.08,.12,steel);
 b.box(0,2.88,0,4.1,.95,.15,steel);plaque(b,8,0,2.88,.09,4.04,.89);b.frame()
}
export function universityGate(b,block){
 const [x,z]=duGate,a=-pi/2-Math.atan2(22,191);
 b.frame(x,z,a);
 for(let u of [-4.9,4.9])arch(b,u,4.67,3.977,.54,10.73,3.35,true);
 for(let dx of [0,-9.8,9.8]){
  b.box(dx,5.365,0,1.845,10.73,3.35,red);
  b.box(dx,.5,0,2.096,1,3.61,0x63504b);
  const [px,_,pz]=b.pos(dx,0,0);block(px,pz,2.096,3.61,false,false,a)
 }
 for(let side of [a,a+pi]){
  b.frame(x,z,side);
  for(let dx of [0,-9.8,9.8]){
   for(let j=0;j<5;j++){
    let y=2.12+1.83*j;
    for(let s of [-1,1]){
     b.wall(dx+s*.806,y,1.7,.086,1.83,clay);
     b.wall(dx,y+s*.82,1.7,1.72,.086,clay)
    }
    b.rod([dx,y,1.69],[dx,y,1.74],.54,clay,'base',18);
    b.rod([dx,y,1.74],[dx,y,1.76],.34,0xb15e44,'base',18)
   }
  }
  for(let s of [-1,1])for(let j=0;j<5;j++){
   let dx=s*(1.65+1.59*j);
   b.wall(dx,9.92,1.7,1.47,1.41,clay);
   b.wall(dx,9.92,1.72,1.23,1.18,red);
   b.rod([dx,9.92,1.73],[dx,9.92,1.78],.41,clay,'base',12)
  }
  b.box(0,9.95,1.8,6.52,1.48,.27,0x593c32);
  plaque(b,5,0,10.17,1.95,6.22,.83);
  plaque(b,6,0,9.57,1.95,6.22,.42);
  if(side===a)b.box(0,10.78,0,21.87,.17,3.59,0xb65e41)
 }
 b.frame()
}
export function shops(b,block){
 for(const [i,z,w] of [[9,606,42],[10,659,49]]){
  b.frame(17.4,z,-pi/2);
  b.box(0,7,-8,w,14,16,0xcfbfa3);block(25.4,z,16,w);
  for(let j=0;j<3;j++){
   for(let v=3;v<w;v+=6)b.wall(v-w/2,1.66+4.42*j,.025,5.59,3.25,white,'store',[j/4,0,(j+1)/4,.5]);
   b.box(0,3.48+4.42*j,.45,w,.27,1.92,0xe8ddc6)
  }
  b.box(0,5.01,.99,24.1,2.39,.92,steel);plaque(b,i,0,5.01,1.465,23.93,2.3)
 }
 b.frame()
}
