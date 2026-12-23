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
 ['চাঁদনী চক শপিং কমপ্লেক্স','#84293b','#fff8c5'],
 ['পিলখানা','#454342','#ffe3a6'],
 ['সীমান্তের অতন্দ্র প্রহরী','#4a4541','#f7d5a1'],
 ['সীমান্ত সম্ভার','#97402c','#fff7ed'],
 ['SHIMANTO SQUARE','#504131','#ffe7a5'],
 ['SHIMANTO SHAMBHAR','#204667','#ffffff']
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
function arch(b,x,y,r,rim,top,d,tiles=false,bgb=false){
 const point=(i,R,z)=>[x+R*cos(pi*i/36),y+R*sin(pi*i/36),z];
 const rows=tiles?6:1;
 for(let i=0;i<36;i++){
  for(let s of [-1,1]){
   let z=s*d/2,a=point(i,r+rim,z),c=point(i+1,r+rim,z);
   const face=(a,b0,c,d,col)=>s===1?b.quad(a,b0,c,d,col):b.quad(d,c,b0,a,col);
   face(point(i,r,z),a,c,point(i+1,r,z),bgb?0x503a36:tiles?clay:trim);
   face(a,[a[0],top,z],[c[0],top,z],c,bgb?0x683e33:tiles?red:stone)
  }
  for(let j=0;j<rows;j++){
   const l=(j/rows-.5)*d,h=l+d/rows;
   b.quad(point(i,r,l),point(i,r,h),point(i+1,r,h),point(i+1,r,l),bgb?0x543731:tiles?((j+i)%2?0x5d443f:0xdac9ae):0xc4bda7)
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

// Carved stone elephants. Each trunk and tusk follows a tapered spine.
// Statue coordinates are scaled from the foot of the plinth.
function elephant(b,cx,cy,cz,size,heading){
 const limestone=0xdddcd1,edge=0xc4c4ba;
 function at(x,y,z){
  return [cx+size*(x*cos(heading)+z*sin(heading)),cy+size*y,cz+size*(z*cos(heading)-x*sin(heading))]
 }
 function oval(x,y,z,w,h,d,color=limestone){
  const p=(a,v)=>at(x+w*cos(a)*cos(v),y+h*sin(v),z+d*sin(a)*cos(v));
  for(let j=0;j<8;j++)for(let k=0;k<14;k++){
   let a=k*pi/7,v=j*pi/8-pi/2,m=a+pi/7,n=v+pi/8;
   b.quad(p(a,v),p(a,n),p(m,n),p(m,v),color)
  }
 }
 function curve(points,color){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],v=points[i];
   b.rod(at(...a),at(...v),a[3]*size,color,'base',10,v[3]*size)
  }
 }
 oval(0,1.76,-.32,1,1.01,1.62);
 oval(0,2.08,1.02,.76,.81,.79);
 for(let s of [-1,1]){
  for(let f of [-1,1]){
   let z=f*.92-.21+s*.14;
   curve([[s*.51,1.72,z,.39],[s*.58,.86,z+.04,.27],[s*.6,.09,z+.14,.31]],limestone);
   oval(s*.6,.13,z+.163,.327,.135,.37,edge)
  }
  oval(s*.938,2.13,.83,.65,.758,.196,edge);
  oval(s*.83,2.26,.99,.54,.641,.118);
  oval(s*.43,2.44,1.13,.344,.36,.46);
  oval(s*.489,2.11,1.596,.055,.042,.041,0x58534c);
  curve([[s*.35,1.88,1.48,.121],[s*.47,1.76,1.98,.079],[s*.575,1.8,2.38,.041],[s*.65,1.98,2.74,.004]],0xfffae4)
 }
 curve([[0,2.36,1.45,.375],[0,1.94,1.74,.305],[0,1.52,1.85,.229],[.01,.99,1.93,.178],[.09,.66,2.06,.136],[.27,.48,2.33,.113],[.51,.5,2.57,.097],[.61,.72,2.67,.079],[.51,.87,2.69,.081]],limestone)
}
export function jigatola(b,block,tree){
 const slate=0x686c70,tile=0x59463b;
 const heading=pi-.39;
 b.frame(-721,-6,heading);
 const ledge=(x,y,w)=>{
  for(const [dy,grow,h] of [[0,0,.38],[.29,.62,.21],[.48,.31,.16],[.67,.92,.21],[.88,1.18,.22]])
   b.box(x,y+dy,0,w+grow,h,3.8+grow,dy===.48?steel:slate)
 };
 b.flat(0,.126,-3,43,14,0xb5987b,'pave',[0,0,17,7]);
 b.box(0,3.61,0,8,7.22,2.64,tile);
 b.wall(0,2.1,1.34,7.35,3.17,0xc5ab7b,'brick',[0,0,3,1]);
 b.wall(0,5.24,1.34,7.37,2.65,0x26343f,'glass');
 for(let i=-3;i<4;i++)b.box(i,5.24,1.39,.084,2.68,.088,steel);
 plaque(b,12,0,3.81,1.48,7.46,.92);
 ledge(0,7.04,9.07);plaque(b,11,0,7.56,2.52,5.56,1.01);
 elephant(b,0,8.02,0,1.15,1.24);
 for(let s of [-1,1]){
  arch(b,s*7.2,3.31,2.68,.39,6.39,2.7,false,true);
  ledge(s*7.24,6.42,6.36);
  b.box(s*13.82,2.66,-.4,6.32,5.31,1.55,0x4f4541);
  ledge(s*13.54,5.17,6.78);
  for(let i of [3.97,10.43,12.75,15.4,17.1]){
   let x=s*i,h=i>11?5.1:6.39;
   b.rod([x,.41,1.23],[x,h,1.23],.404,slate,'base',16,.346);
   for(let y of [.22,.47,.68,h-.16,h-.42])b.box(x,y,1.23,1.06,.183,1.12,slate);
   if(i>11)continue;
   b.box(x,h/2,0,1.16,h,2.7,tile);
   for(let j=0;j<9;j++)b.rod([x+.39*cos(j*pi/8),.71,1.23+.39*sin(j*pi/8)],[x+.35*cos(j*pi/8),h-.46,1.23+.35*sin(j*pi/8)],.026,0x838488)
  }
  for(let x of [11.59,14.08,16.25]){
   b.wall(x*s,2.57,.4,2.1,4.42,0x2d3640,'glass');
   b.rod([x*s,1.78,.64],[x*s,3.33,.64],.29,0x916543,'base',8,.427);
   b.rod([x*s,3.32,.64],[x*s,3.89,.64],.224,0xb0875c);
   for(let m of [-1,1])b.box(x*s+m*.22,1.27,.64,.28,1.28,.38,0x856848)
  }
  b.box(16*s,.4,1.96,4.96,.63,4.85,0xa37e61);
  elephant(b,16*s,.71,2.06,1.18,-s*.34);
  b.box(s*22.5,1.34,-1.27,11.5,2.69,.65,0x675a4d)
 }
 block(-721,-6,35,3.53,false,false,heading);
 for(let s of [-1,1]){
  const [x,,z]=b.pos(16*s,0,2.01);block(x,z,5,4.84,false,false,heading)
 }
 b.frame();
 for(let i=-3;i<=3;i++)tree(b,-723+i*7,9+i*3,14+cos(i*11)*3,10);
 // Road 2 frontage, followed by the second mall on the south side of the plaza.
 b.frame(-636,8,pi);
 b.box(0,11,-17,60,22,30,0xdedbcd);block(-636,25,60,30);
 b.box(0,22,-18,41,5,21,0xbcbab2);
 for(let i=-6;i<=6;i++){
  const x=i*4.41;
  b.wall(x,2,-1.94,4.29,4.04,0xdfe8f0,'store');
  for(let j=1;j<=4;j++){
   b.wall(x,j*4.05+2,-1.94,4.36,3.49,i< -3?0x975246:0xc3a564,'glass');
   b.box(x-2.17,j*4.05+2,-1.88,.076,3.7,.22,steel)
  }
 }
 for(let i=0;i<5;i++)b.box(0,4.05+i*4,-1.62,60.2,.59,1.04,trim);
 for(let i=0;i<18;i++){
  let a=(i-9)*pi/27,c=a+pi/27;
  const arc=(r,y,t)=>[r*sin(t),y,r*cos(t)-9.45];
  for(let k=0;k<5;k++){
   let y=k*4.19;
   b.quad(arc(12,y,a),arc(12,y,c),arc(12,y+3.68,c),arc(12,y+3.68,a),k>2?0xc1a262:0x90abba,'glass');
   b.quad(arc(12.1,y+3.68,a),arc(12.1,y+3.68,c),arc(12.1,y+4.19,c),arc(12.1,y+4.19,a),trim);
   b.rod(arc(12,y,a),arc(12,y+3.7,a),.054,steel)
  }
 }
 block(-636,8,19,4.91);
 plaque(b,14,0,7.12,2.82,14.7,1.72);
 for(let i of [-1,1])for(let j=0;j<5;j++){
  let x=i*(10+j*4.05);b.box(x,.98,3,4,1.96,.31,0xb1aca1);
  b.wall(x,1.09,3.17,3.79,1.47,white,'store',[j*.2,0,j*.2+.19,1]);
  b.box(x+2.02,1.46,3,.374,2.92,.52,0x28583c)
 }
 b.frame();
 for(let i of [-664,-655,-616,-609])tree(b,i,3.25,8+cos(i*3),5.1);
 // Green pillars and twin folding gates at the Shambhar approach.
 for(let i of [-1,1]){
   const x=-683+i*8.22;
   b.box(x,1.5,4,.96,3,.92,0x1a5a39);b.box(x,2.95,4,1.11,.23,1.11,trim);
   b.box(x,1.33,10,.17,1.97,12.5,0x9b4836);
   for(let j=0;j<26;j++)b.box(x,1.52,4+j*.48,.22,1.82,.055,0x5b332b);
   block(x,10,.94,13);
 }
 b.frame(-673,73,-pi/2);block(-644,73,58,49);
 b.box(0,14,-29,49,28,58,0xa5543d);
 for(let i=-4;i<5;i++){
  let x=i*5.34;
  b.box(x,14,.11,4.95,27.84,.72,0x954b38);
  for(let j=0;j<7;j++)b.wall(x,2+j*3.88,.49,4.94,2.96,i%3===0?0x75aacb:0x367caa,'glass');
  b.box(x-2.54,14,.42,.22,28,.64,trim)
 }
 b.box(0,14,.72,14.77,27.8,.72,0x215372);
 for(let i=0;i<6;i++)b.wall(0,2.02+i*3.86,1.1,14.4,3.76,0x6097b9,'glass',[0,0,4,1]);
 plaque(b,13,0,25,1.11,14.4,3.01);plaque(b,15,0,6,1.17,14.44,1.66);
 b.box(0,4.64,1.63,19,.37,4.93,0x81756e);
 for(let s of [-1,1])b.box(s*8.53,2.32,3.3,.57,4.65,.57,steel);
 for(let x=-6.6;x<=6.7;x+=1.32){
  b.box(x,2.27,1.142,.067,4.51,.076,steel);
  b.box(x,1.56,1.23,.052,.58,.113,trim);
  if(Math.abs(x)>1) b.box(x,14.06,1.13,.039,18.31,.053,0x2e4458)
 }
 b.box(0,3.54,1.148,14.6,.073,.105,trim);
 b.frame();for(let i of [47,58,87,96])tree(b,-675,i,9,5)
}
