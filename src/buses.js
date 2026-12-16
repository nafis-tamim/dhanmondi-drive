import {T, V, scene, pi, tau, cos, sin, Batch, dark, white, shadow, paint, texture} from './render.js';
import {wheel} from './vehicles.js';

export const fleet=[
 {name:'City College',long:'Dhaka City College',bn:'ঢাকা সিটি কলেজ',route:'ছাত্রছাত্রী পরিবহন',line:'CAMPUS SHUTTLE',primary:'#00614a',secondary:'#df262c',base:'#fff6e0',plate:'১১-১৯৫৭',code:'DCC  •  01',stops:[1,2,0],speed:20.4,acc:4.08},
 {name:'Romjan',long:'Romjan',bn:'রমজান',route:'মোহাম্মদপুর  •  সায়েন্স ল্যাব',line:'ROMJAN PARIBAHAN',primary:'#1067bb',secondary:'#eb3f2b',base:'#efefe7',plate:'১২-৩১৫৮',code:'RJ  •  02',stops:[5,4,0],speed:22.1,acc:4.35},
 {name:'Midline',long:'Midline',bn:'মিডলাইন',route:'মোহাম্মদপুর  •  খিলগাঁও',line:'MIDLINE EXPRESS',primary:'#a52136',secondary:'#f9ad26',base:'#fce8c3',plate:'১৪-৪০২৬',code:'ML  •  03',stops:[6,5,0],speed:21.4,acc:4.22}
];
const ink=0x131c21,black=0x10171a,rim=0x98a4a8;
const atlas={};
function art(i){
 const name='bus'+i;
 if(atlas[name])return name;
 const l=fleet[i];
 atlas[name]=texture(name,paint(2048,1280,(g,w,h)=>{
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const type=(s,x,y,size,max,c,en=false)=>{
     g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
     g.font=en?'800 '+size+'px Barlow':'700 '+size+'px BN,Barlow';
     g.fillText(s,x,y,max)
   };
   function poly(pts,c){
    g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()
   }
   const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
   function panes(x,y,w,h,count){
    fill(x,y,w,h,'#101c22');
    for(let a=0;a<count;a++){
      let L=x+a*w/count+5,W=w/count-10;
      const t=g.createLinearGradient(L,y,L+35,y+h);
      t.addColorStop(0,'#112330');t.addColorStop(.34,'#4c656f');t.addColorStop(.6,'#203942');t.addColorStop(1,'#16242b');
      fill(L,y+6,W,h-12,t);
      if(count>1){
        fill(L,y+h*.33,W,5,'#0a161c');fill(L,y+h*.33+5,W,2,'#627681');
        for(let k=0;k<2;k++){let X=L+(k+.46)*W/2;
         fill(X-24,y+h-53,50,46,'#0f1d23');
         if((a+2*k)%3){circle(X,y+h-58,20,'#132128');fill(X-18,y+h-52,36,34,'#132128')}
        }
        for(let n=0;n<4;n++)fill(L+3+n*6,y+7,5,h-14,n%2?l.primary+'a8':'#0c222787')
      }
      poly([[L,y+8],[L+W*.64,y+8],[L+W*.3,y+h*.65],[L,y+h*.69]],'#c0d9e514')
    }
   }
   fill(0,0,w,h,l.base);
   fill(0,0,2048,38,l.primary);fill(0,39,2048,7,l.secondary);
   panes(0,56,2048,258,10);
   fill(0,312,w,14,l.primary);
   fill(0,331,w,5,l.secondary);
   fill(0,530,w,110,l.primary);fill(0,515,w,11,l.secondary);
   if(i===0){
     poly([[0,340],[164,340],[678,530],[0,530]],l.primary);
     poly([[2048,342],[1790,342],[1410,533],[2048,533]],l.primary);
     poly([[2048,412],[1740,488],[1930,412],[2048,381]],l.secondary);
     circle(710,422,59,l.primary);circle(710,422,52,'#e2c477');circle(710,422,47,l.primary);
     type('DCC',710,425,35,84,'white',true);
   }else if(i===1){
     poly([[0,354],[592,459],[282,464],[623,527],[0,535]],l.primary);
     poly([[2048,345],[1450,430],[1750,438],[1340,538],[2048,552]],l.primary);
     poly([[2048,439],[1740,535],[2048,516]],l.secondary);
     fill(0,541,w,13,'white')
   }else{
     for(let j=0;j<4;j++){
      let x=1340+150*j;poly([[x,536],[x+141,341],[x+255,341],[x+114,536]],j%2?l.primary:l.secondary)
     }
     poly([[0,343],[368,343],[606,532],[0,532]],l.primary)
   }
   type(l.bn,i===0?1114:995,418,i===0?99:124,610,l.primary);
   type(l.line,i===0?1114:995,488,32,602,'#212b30',true);
   type(l.code,1850,581,32,257,'#ffffff',true);
   for(let j=0;j<16;j++)fill(128*j,538,2,98,'#15232660');
   fill(0,622,2048,5,'#0e1c26');fill(0,627,2048,4,'#bdc3bf');
   for(let j=0;j<3;j++){
    let x=j*550;
    g.save();g.translate(x,640);
    fill(0,0,550,640,l.base);fill(0,0,550,90,l.primary);
    fill(0,88,550,7,l.secondary);
    type(l.bn,275,52,66,414,'#fffdf3');
    panes(12,100,526,j===0?202:259,1);
    if(j===0){
     type(l.route,275,145,35,465,'#ffe0a0');
     type(l.line,275,254,31,450,'#fdfcf1',true);
     fill(0,316,550,13,l.primary);fill(0,336,550,7,l.secondary);
     fill(0,362,550,171,l.primary);
     fill(0,539,550,12,l.secondary);
     for(let n=0;n<7;n++){
       fill(108,385+n*18,334,10,'#0b1720');fill(110,385+n*18,330,2,'#939e97')
     }
     fill(187,409,176,68,l.primary);type(i===0?'DCC':l.name.toUpperCase(),275,444,40,145,'#f0e0b0',true);
     fill(0,590,550,50,l.primary);
    }else{
     fill(0,370,550,18,l.secondary);fill(0,396,550,103,l.primary);
     type(l.line,275,448,43,477,'#f3eee0',true);
     fill(0,501,550,10,l.secondary);fill(0,578,550,62,l.primary);
    }
    g.restore()
   }
   fill(1650,640,398,203,'#101b1d');fill(1656,646,386,191,'#157445');
   type('ঢাকা মেট্রো-ব',1849,704,57,346,'#fff');type(l.plate,1849,787,77,334,'#fff');
   fill(1652,858,392,138,'#101a20');
   type(l.route,1847,931,50,365,'#ffbc43');
   fill(1650,1000,398,260,l.primary);
   type(l.bn,1848,1093,56,355,'white');
   type(l.line,1849,1170,27,343,'#fbdb86',true);
   let seed=75198;
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let j=0;j<15500;j++)fill(rnd()*w,rnd()*h,rnd()*2.4,1+rnd()*2.1,rnd()>.6?'#ffffff16':'#26262117');
 }));
 return name
}
function uv(x,y,w,h){return [(x+1)/2048,1-(y+h-1)/1280,(x+w-1)/2048,1-(y+1)/1280]}
function sidePanel(b,s,z,y,w,h,col,m='trim',crop,d=1.247){
 b.frame(s*d,z,s*pi/2);b.wall(0,y,0,w,h,col,m,crop);b.frame()
}
export function coach(i){
 const l=fleet[i],b=new Batch(),skin=art(i);
 const body=l.base,primary=l.primary;
 b.box(0,1.785,0,2.47,2.87,8.84,body,'paint');
 b.box(0,3.212,0,2.406,.165,8.758,primary,'paint');
 b.box(0,3.288,0,2.16,.092,8.662,body,'paint');
 b.box(0,.391,0,2.11,.372,8.612,black,'trim');
 b.box(0,3.399,.574,1.633,.134,2.566,0xd5d6ce,'trim');
 for(let j=0;j<8;j++)b.box(0,3.47,j*.103+.531,1.17,.02,.039,0x56616a,'trim');
 for(let s of [-1,1]){
  sidePanel(b,s,0,1.793,8.82,2.84,white,skin,uv(0,0,2048,640));
  b.box(s*1.252,1.804,0,.025,.036,8.763,rim,'metal');
  b.box(s*1.251,.44,0,.047,.065,8.829,ink,'trim');
  b.box(s*1.252,2.954,0,.053,.032,8.74,rim,'metal');
  for(let n=0;n<11;n++)b.box(s*1.251,2.386,4.392-n*.878,.046,1.114,.034,0x1c2c33,'trim');
  for(let n=0;n<5;n++)b.box(s*1.26,.543,-4+n*1.987,.046,.064,.133,0xffb636,'glow');
  for(let z of [-2.695,2.676]){
   b.box(s*1.255,.439,z,.041,.32,1.087,black,'trim');
   for(let j=0;j<16;j++){
    let a=pi*j/16,d=pi*(j+1)/16;
    let p=(u,r)=>[s*1.277,.482+r*sin(u),z+r*cos(u)];
    b.quad(p(a,.045),p(a,.541),p(d,.541),p(d,.045),0x101619,'trim');
    b.quad(p(a,.541),p(a,.571),p(d,.571),p(d,.541),primary,'paint')
   }
  }
  for(let k=0;k<4;k++)b.box(s*1.254,.78,1.62-k*1.102,.035,.56,.021,0x445358,'trim');
  b.box(s*1.266,2.927,-4.24,.503,.072,.082,ink,'trim');
  b.rod([s*1.503,2.928,-4.24],[s*1.545,2.591,-4.53],.044,ink,'trim');
  b.box(s*1.55,2.415,-4.53,.197,.509,.149,ink,'trim');
  b.box(s*1.55,2.415,-4.446,.168,.472,.019,0x9db2b2,'glass');
  b.box(s*1.015,.968,4.465,.234,.822,.103,black,'trim');
  for(let j=0;j<4;j++){
   let y=1.248-j*.184;
   b.rod([s*1.015,y,4.511],[s*1.015,y,4.539],.078,[0xffb233,0xef2214,0xe43117,0xe8eeed][j],'glow',16);
  }
  b.box(s*.893,.832,-4.476,.504,.275,.073,0x142129,'trim');
  for(let j=0;j<2;j++)b.rod([s*(.785+j*.209),.857,-4.493],[s*(.785+j*.209),.857,-4.539],.091,0xfff5c9,'glow',14);
  b.box(s*1.082,1.065,-4.495,.185,.098,.042,0xffae31,'glow');
  for(let z of [-4.43,4.43]){
   b.box(s*1.18,1.771,z,.076,2.806,.062,primary,'trim');
   b.box(s*1.046,3.103,z*1.005,.147,.06,.044,z>0?0xff391f:0xffca56,'glow')
  }
 }
 for(let n of [0,1]){
  b.frame(0,0,n*pi);
  b.wall(0,1.795,4.431,2.431,2.848,white,skin,uv(n*550,640,550,640));
  b.box(0,.365,4.446,2.463,.195,.171,ink,'trim');
  b.box(0,.442,4.536,2.38,.041,.02,rim,'metal');
  b.wall(0,.644,4.49,.574,.263,white,skin,uv(1650,640,398,203));
  if(!n){
   b.box(0,1.836,4.464,2.308,.042,.053,rim,'metal');
   b.box(0,2.826,4.465,.59,.055,.06,0xdc2916,'glow');
   for(let t of [-1,1])b.box(t*.754,.549,4.466,.244,.069,.049,0xece4bd,'trim')
  }else{
   b.wall(0,2.625,4.447,1.448,.289,white,skin,uv(1652,858,392,138));
   b.box(0,2.023,4.465,.038,1.154,.064,ink,'trim');
   for(let s of [-1,1]){
    b.rod([s*.892,1.635,4.486],[s*.367,1.925,4.486],.017,ink,'trim');
    b.rod([s*.62,1.763,4.496],[s*.122,2.141,4.496],.019,ink,'trim')
   }
  }
 }
 b.frame();
 // A recessed entrance and sliding twin leaves on the left-hand side.
 sidePanel(b,-1,-3.657,1.577,1.058,2.373,0x15212a,'trim',undefined,1.28);
 for(let j=0;j<3;j++)b.box(-1.302,.397+j*.159,-3.66,.057,.06,.944,0xa5a8a5,'trim');
 b.box(-1.322,1.429,-4.089,.054,1.843,.057,0xf0b337,'trim');
 const group=new T.Group(),bodyModel=b.build(group);
 let doors=[];
 for(let s of [-1,1]){
  let door=new Batch();
  door.box(0,1.585,0,.036,2.38,.514,0x18272c,'trim');
  door.box(-.029,1.91,0,.03,1.538,.427,0x28414a,'glass');
  door.box(-.032,.754,0,.04,.589,.441,primary,'paint');
  let o=door.build(bodyModel);o.position.set(-1.333,0,-3.66+s*.259);
  doors.push({o,s})
 }
 group.add(shadow(0,0,4.93,12.86,.94));
 const tires=[];
 for(let i of [-1,1])for(let z of [-2.695,2.676]){
   let hub=new T.Group(),o=wheel(.482,.274,true);hub.add(o);
   hub.rotation.y=i<0?pi:0;hub.position.set(i*1.166,.484,z);
   bodyModel.add(hub);tires.push({hub,o,i,z})
 }
 const stops=new Batch();stops.box(0,2.826,4.503,.583,.069,.02,0xff7250,'glow');
 for(let i of [-1,1])for(let y of [.875,1.063])stops.rod([i*1.015,y,4.531],[i*1.015,y,4.556],.085,0xff8554,'glow',14);
 const brakes=stops.build(bodyModel);brakes.visible=false;
 const {cab,steering,hands}=cabView(group,skin);
 return {group,bodyModel,brakes,tires,doors,cab,steering,hands}
}
function cabView(group,skin){
 const b=new Batch();
 b.box(0,1.39,-4.205,2.48,.459,.53,0x252e32,'trim');
 b.box(0,1.589,-4.201,2.478,.091,.55,0x404d55,'trim');
 b.box(.607,1.635,-4.14,.694,.217,.383,0x20292b,'trim');
 b.box(.607,1.653,-3.935,.657,.199,.042,0x131f25,'trim');
 for(let j=0;j<2;j++){
  let x=.605+(j-.5)*.292;
  b.rod([x,1.676,-3.914],[x,1.676,-3.896],.081,0x81959f,'trim',22);
  b.rod([x,1.676,-3.895],[x,1.676,-3.89],.073,0x12192a,'trim',22);
  for(let k=0;k<13;k++){
    let a=k/12*4.47-.66;
    b.rod([x-.066*cos(a),1.676+.066*sin(a),-3.884],[x-.052*cos(a),1.676+.052*sin(a),-3.884],.0027,white,'glow',4)
  }
 }
 b.box(0,2.928,-4.303,2.52,.39,.24,0x252c31,'trim');
 b.box(0,2.146,-4.397,.038,1.184,.067,0x252c31,'trim');
 for(let s of [-1,1]){
   b.box(s*1.178,2.121,-4.329,.092,1.622,.139,0x242c31,'trim');
   b.rod([.61,1.619,-4.385],[.61+s*.422,1.631,-4.391],.009,ink,'trim')
 }
 b.wall(-.173,1.577,-3.931,.412,.162,white,skin,uv(1650,1000,398,260));
 let cab=b.build(group);
 const r=new Batch();
 for(let j=0;j<36;j++){
  let p=a=>[.234*cos(a),.234*sin(a),0];
  r.rod(p(tau*j/36),p(tau*(j+1)/36),.019,0x171b1c,'trim',7,.02,false);
 }
 r.rod([0,0,-.052],[0,0,.02],.069,0x2f3a3f,'trim',14);
 for(let a of [0,pi,pi*1.5])r.rod([0,0,0],[.227*cos(a),.227*sin(a),0],.019,ink,'trim',6);
 let mount=new T.Group();mount.position.set(.613,1.631,-3.672);mount.rotation.x=-.676;cab.add(mount);
 let steering=r.build(mount);cab.visible=false;
 let hands=[];
 for(let j=0;j<2;j++){
   let needle=new Batch();
   needle.rod([0,0,0],[-.055,0,0],.0033,0xff653c,'glow',5);
   needle.rod([0,0,0],[0,0,.006],.009,0xc3c5be,'trim',8);
   let arm=needle.build(cab);arm.position.set(.605+(j-.5)*.292,1.676,-3.876);
   hands.push(arm)
 }
 return {cab,steering,hands}
}
