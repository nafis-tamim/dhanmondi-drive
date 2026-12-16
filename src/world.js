import {T,V,scene,pi,tau,cos,sin,range,pick,rand,round,abs,floor,hypot,max,min,clamp,paint,texture,dark,Batch,white} from './render.js';
export const X=[-324,-218,-112,0,105,213,318], Z=[-314,-205,-105,0,112,216,322];
export const Xnames=['Satmasjid Road','Lake West Road','Road 8A','Mirpur Road','Elephant Road','College Road','Green Road'];
export const Znames=['Road 16','Road 12','Lake Bridge','Science Lab','Road 2','New Market Road','Nilkhet Road'];
export const roadW=i=>i===3?10:(i===0||i===6?7:6.2);
export const near=(a,t)=>a.reduce((i,y,j)=>abs(t-y)<abs(t-a[i])?j:i,0);
export const places=[
 {x:-6,z:26,name:'Dhaka City College',type:'campus',color:'#f9bb42'},
 {x:-163,z:-101,name:'Dhanmondi Lake',type:'lake',color:'#51ddc7'},
 {x:109,z:243,name:'New Market',type:'shop',color:'#fa8875'},
 {x:-269,z:-201,name:'Abahani Field',type:'sport',color:'#93d47b'},
 {x:5,z:-237,name:'North Plaza',type:'shop',color:'#fb9f86'},
 {x:76,z:4,name:'Science Lab',type:'city',color:'#b39fff'},
 {x:-108,z:72,name:'Lakeview Café',type:'cafe',color:'#f0bb75'},
 {x:210,z:-149,name:'Skyline Tower',type:'city',color:'#9fcaff'}];
export const bounds=[], mapBuildings=[], chunks=[];
export function roadAt(x,z){
 const i=near(X,x),j=near(Z,z),v=abs(X[i]-x)<abs(Z[j]-z);
 if(hypot(x,z)<23)return 'Science Lab';
 if(x<-114&&x>-219&&z<0&&z>-205&&abs(z+105)<11)return 'Lake Bridge';
 return v?Xnames[i]:Znames[j];
}
export function collider(x,z,w,d,low=false,prop=false){
 bounds.push({x,z,w:w/2,d:d/2,low,prop});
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
 texture('pave',paint(512,512,(g,w,h)=>{
   g.fillStyle='#504f4c';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=-1;j<5;j++){
   let x=j*128+(i%2)*64,y=i*64;g.fillStyle='hsl(34,8%,'+range(54,64)+'%)';g.fillRect(x+1,y+1,126,62);g.fillStyle='#f2ede567';g.fillRect(x+2,y+1,125,2);
  }
 }),true);
}
const tile=(i,n,m,gap=.0014)=>[i%n/n+gap,1-(floor(i/n)+1)/m+gap,(i%n+1)/n-gap,1-floor(i/n)/m-gap];
export function sign(b,i,x,y,z,w,h){
 b.wall(x,y,z,w,h,white,'sign',tile(i,4,12))
}
function tree(b,x,z,h,w=h*.94){
 collider(x,z,.34,.34,false,true);
 let a=range(-.47,.47),f=range(.78,1.08);
 b.frame(x,z,a);b.wall(0,.496*h,0,w,h,[f,f*.986,f*.98],'leaves');
 b.frame(x,z,pi/2+a);b.wall(0,.496*h,0,w*.93,h,[f,f,f],'leaves');
 b.frame();b.rod([x,0,z],[x-.08,.406*h,z],.022*h,0x574636,'base',6,.014*h,false);
}
function pane(b,x,y,z,w,h){
 b.box(x,y,z,w,.095,.43,0xdad5c5);
 b.wall(x,y+.89,z-.04,w,1.69,0x264350);
 b.box(x,y+1.8,z,w,.14,.58,0xece8dc);
 for(let j=1;j<4;j++)b.box(x-w/2+w*j/4,y+.89,z+.01,.047,1.72,.07,0x999a91);
 b.box(x,y+.79,z+.02,w,.06,.07,0xa1a299);
}
function college(b){
 // Mirpur Road, entrance facing east.
 b.frame(-15.32,26,pi/2);
 const rust=0xb35d3e,ivory=0xf6f1dd;
 b.box(0,11.8,-7.5,25,23.6,12.5,0xccc4ad,'base',false);
 b.box(-17.4,10.8,-9.5,10.3,21.6,12.5,0xeee4cc,'base',false);
 b.wall(-17.4,13.6,-3.22,10.3,15.5,white,'walls',tile(0,2,2));
 b.box(13.68,13.1,-9.9,2.65,26.2,13.2,0xccbfb1,'base',false);
 for(let j=1;j<7;j++){
   let y=1.3+j*3.12;
   b.box(0,y+.04,-1.16,25,.38,1.65,ivory);
   for(let k=-3;k<=3;k++)pane(b,k*3.41,y+.53,-1.16,3.02,1.9)
 }
 for(let i=-3.5;i<=3.5;i++){
  let x=i*3.41;
  b.box(x,13.9,-.58,.51,19.7,1.52,rust);
  b.wall(x,13.87,.19,.51,19.7,white,'brick',[0,0,.32,11]);
  b.box(x-.26,13.9,.08,.105,19.75,.35,ivory);
 }
 for(let x of [-8.56,-5.12,5.12,8.56])for(let i=0;i<5;i++){
  let y=6.25+i*3.12;
  b.box(x,y,-.1,1.1,.68,.58,0xd1cebd);b.wall(x,y,.197,.97,.5,0x817f74);
  for(let j=0;j<6;j++)b.wall(x,y-.23+j*.092,.205,1,.032,0xe9e6d4)
 }
 b.box(0,23.8,-.38,25.3,.44,2.5,ivory);
 b.wall(13.68,14.6,-3.27,2.6,16,white,'walls',tile(3,2,2));
 b.box(0,3.15,-.88,23.9,6.3,1.4,0xefe4c9);
 for(let i of [-1,1]){
  let x=i*8.8;
  b.wall(x,2.15,-.14,6.6,3.94,0x393f3c);
  for(let j=0;j<16;j++)b.wall(x-3.24+j*.43,2.19,-.119,.055,3.9,0x98988a);
  b.box(i*10,2.15,.01,1.52,4.3,.56,rust);
  b.wall(i*10,2.15,.306,1.5,4.3,white,'brick',[0,0,.85,2.4]);
  b.box(i*5.33,2.52,.65,1.48,5.04,2.17,ivory);
  b.box(i*5.33,.42,.69,1.66,.84,2.34,0x706d61);
  b.box(i*5.33,4.29,.71,1.8,.4,2.42,ivory);
  b.box(i*5.33,2.61,1.71,.84,3.13,.12,0xd4c6a9);
 }
 b.box(0,2.18,.56,9.28,4.28,.18,0x343537);
 for(let j=-22;j<=22;j++)b.box(j*.204,2.24,.68,.041,4.05,.09,0x747574);
 for(let y of [.34,1.4,3.43,4.04])b.box(0,y,.74,9.23,.088,.08,0x939181);
 b.box(0,2.06,.76,.14,4.13,.12,0x868981);
 for(let i of [-1,1]){
  b.rod([2.31*i,2.54,.79],[2.31*i,2.54,.87],.67,0xb8a269,'base',28);
  b.rod([2.31*i,2.54,.88],[2.31*i,2.54,.9],.585,0x12664d,'base',28);
  sign(b,2,2.31*i,2.52,.916,.89,.39)
 }
 b.box(0,5.18,.71,12.48,1.94,2.48,ivory);
 b.box(0,6.23,.76,12.8,.27,2.89,0xfffaee);
 b.box(0,4.28,.76,12.56,.23,2.68,0xfffaee);
 sign(b,0,0,5.27,1.96,10.24,1.58);
 b.box(0,6.95,1.23,10.12,1.09,.57,0x0d5444);
 sign(b,1,0,6.96,1.53,10,1.045);
 b.rod([0,7.51,0],[0,11.6,0],.046,0x878a82);
 b.wall(1.21,10.75,.03,2.4,1.35,0x00674b);
 b.rod([1.10,10.75,.042],[1.1,10.75,.065],.44,0xf42a41,'base',24);
 for(let x of [-10.7,-8.4,8.4,10.7]){b.box(x,.45,1.36,.14,.84,.14,0x292b2b);b.box(x,.67,1.36,.15,.22,.15,0xf3be3a)}
 b.frame();
 collider(-26,29.8,25,37.7);
 mapBuildings.push([-26,29.8,25,37.7,'college']);
}
function buildings(b,x,z,yaw,width,style,special=-1){
 b.frame(x,z,yaw);
 let floors=style===1?pick([2,2,3]):pick([1,1,1,2]),floorH=range(10.8,13.35),h=4.1+floorH*floors;
 let depth=range(12,18);let shade=pick([0xfef3e2,0xdadad3,0xecddd2,0xcbcac4,0xe1e2de,0xccc6b5]);
 let tone=pick([0xe5e0d6,0xbebaba,0xfaf4ed,0xe7f1f0,0xe2cdb7,0xfdfdfd]);
 if(special===29)h=44;
 b.box(0,h/2,-depth/2-.14,width,h,depth,shade,'base',false);
 for(let j=0;j<floors;j++){
    const y=4.08+(j+.5)*floorH;
    b.wall(0,y,-.12,width,floorH,tone,'walls',tile(style,2,2,.003));
    if(style!==1)b.box(0,y-floorH/2,.025,width+.12,.16,.68,shade);
 }
 for(let i of [-1,1]){
  b.box(i*(width/2-.22),h*.5,.029,.45,h,.62,style===1?0x35505a:shade,'base',false);
  if(style===1||rand()<.43||Math.abs(yaw)>.4&&Math.abs(yaw)<2){
   let u=tile(style,2,2);
   let x=i*(width/2+.01);
   for(let j=0;j<3;j++){
     let z1=-depth/3*j,z2=-depth/3*(j+1),side=i<0?[z2,z1]:[z1,z2];
     b.quad([x,.095,side[0]],[x,.095,side[1]],[x,3.22,side[1]],[x,3.22,side[0]],tone,'store',tile((style*2+j)%8,4,2));
     b.quad([x,3.22,side[0]],[x,3.22,side[1]],[x,4.09,side[1]],[x,4.09,side[0]],white,'sign',tile((style*2+j)%8+4,4,12))
   }
   for(let j=0;j<floors;j++){
    let y=4.09+j*floorH;
    b.quad([x,y,-depth/2+i*depth/2],[x,y,-depth/2-i*depth/2],[x,y+floorH,-depth/2-i*depth/2],[x,y+floorH,-depth/2+i*depth/2],tone,'walls',u)
   }
  }
 }
 b.box(0,h+.18,-.36,width+.5,.44,1.8,shade);
 if(rand()<.52)b.box(range(-3,3),h+1.26,-5,4.2,2.6,4.8,0x8b8980);
 if(rand()<.52)b.rod([2,h,-2.5],[2,h+1.95,-2.5],1.12,0x3c4246,'base',10);
 const count=round(width/5.55);
 for(let j=0;j<count;j++){
  let w=(width-.53)/count,dx=(j-(count-1)/2)*w,idx=floor(rand()*8);
  b.wall(dx,1.53,-.08,w,2.88,white,'store',tile(idx,4,2,.002));
  let id=4+idx+(rand()>.47?8:0);
  if(rand()<.08)id=pick([36,37,38,39,40]);
  b.box(dx,3.53,.09,w-.01,1.13,.48,0x47433d);
  sign(b,id,dx,3.53,.343,w-.085,1.05);
  if(rand()<.26)b.box(dx,2.97,.65,w-.06,.118,1.49,pick([0xc04328,0xf29435,0x04665d,0x2d5479,0xd39e57]));
 }
 if(special>=0){
   b.box(0,5.46,.49,width*.95,2.36,.45,0x343c40);sign(b,special,0,5.46,.75,width*.95-.14,2.18);
 }else if(rand()<.135){
   b.box(0,h+1.6,-.5,width*.73,2.5,.22,0x564d48);sign(b,pick([36,37,40,42,5,10]),0,h+1.6,-.35,width*.72,2.42)
 }
 let [xx,_,zz]=b.pos(0,0,-depth/2);let d=depth+.9;
 if(abs(sin(yaw))>.5){[width,d]=[d,width]}
 collider(xx,zz,width,d);mapBuildings.push([xx,zz,width,d]);
 b.frame();
}

function park(b,x,z,w,d,sport){
 b.flat(x,.109,z,w,d,0x72934e);
 const n=sport?10:24;
 for(let i=0;i<n;i++){
   let dx=range(-w*.47,w*.47),dz=range(-d*.47,d*.47);
   if(sport)dx=pick([-1,1])*(w/2-4);
   tree(b,x+dx,z+dz,range(7,14))
 }
 if(sport){
  let h=w*.32,g=d*.35;
  b.flat(x,.115,z,h*2.05,g*2.1,0x87ad64);
  b.flat(x,.126,z,h*2,.11,white);
  for(let i of [-1,1]){
   b.flat(x+i*h,.126,z,.12,g*2,white);
   b.flat(x,.126,z+i*g,2*h,.12,white);
   b.box(x,2.42,z+i*g,7.2,.15,.15,white);
   for(let a of [-1,1])b.box(x+a*3.55,1.22,z+i*g,.13,2.46,.12,white)
  }
  b.box(x,2.5,z+d/2-.5,8,1.3,.3,0x0e6242);
  sign(b,28,x,2.5,z+d/2-.32,7.9,1.24);
  for(let dx of [-3.5,3.5])b.box(x+dx,1.15,z+d/2-.48,.11,2.3,.14,0x565950)
 }else{
  b.flat(x,.115,z,w,3,0xd5c09b,'pave',[0,0,w/4,1]);
  b.flat(x,.115,z,3,d,0xd5c09b,'pave',[0,0,1,d/4]);
 }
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
 for(let i of [-1,1]){
  b.box(i*11.28,2.84,0,1.05,5.68,2.04,0x918d80);
  collider(x+i*11.28,z,1.05,2.04,false,true);
  b.box(0,6.24,i*1.39,25.48,.078,.112,metal);
  b.box(0,6.84,i*1.39,25.51,.078,.093,metal);
  for(let j=-22;j<=22;j++)b.box(j*.57,6.2,i*1.39,.054,1.41,.054,metal);
  for(let j=0;j<21;j++)b.box(11.6*i,5.45-.251*j,i*(2+.34*j),2,.26,.34,0x85847b);
  b.rod([11.6*i,6.57,1.32*i],[11.6*i,1.35,8.9*i],.088,metal);
 }
 b.box(0,5.41,0,25.36,.54,3,metal);
 b.box(-4.62,5.96,1.54,7.78,1.73,.16,0xeee9db);
 sign(b,22,-4.62,5.96,1.645,7.68,1.63);
 b.box(4.62,5.96,-1.54,7.78,1.73,.16,0xeee9db);
 b.frame(x,z,pi);sign(b,21,-4.62,5.96,1.645,7.68,1.63);
 b.frame();
}
function lake(b,x,z,w,d){
 b.flat(x,.07,z,w,d,0x778b4e);
 let ww=w-10,dd=d-7;
 b.flat(x,.136,z,ww,dd,white,'lake');collider(x,z,ww+.3,dd+.3,true);
 for(let s of [-1,1]){
  for(let i=0;i<8;i++)tree(b,x+s*(ww/2+2),z+range(-d*.44,d*.44),range(6.5,12));
  for(let axis=0;axis<2;axis++){
   const [l,k]=axis?[dd,ww]:[ww,dd];
   b.frame(x,z,axis?pi/2:0);
   const dz=s*(k/2+.3);
   b.box(0,.22,dz,l+.46,.24,.73,0x969083);
   for(let i=-l/2;i<l/2;i+=3.5)b.box(i,.64,dz,.094,1.01,.094,0x434847);
   b.box(0,1.108,dz,l+.08,.1,.08,0x5c4d3e);
   b.box(0,.659,dz,l+.08,.059,.053,0x434847);
  }b.frame()
 }
}
function addBlock(i,j){
 const b=new Batch();
 let l=X[i]+roadW(i),r=X[i+1]-roadW(i+1),t=Z[j]+roadW(j),d=Z[j+1]-roadW(j+1);
 let x=(l+r)/2,z=(t+d)/2,w=r-l,h=d-t;
 b.flat(x,.107,z,w,h,white,'pave',[0,0,w/3.15,h/3.15]);
 for(let k of [-1,1]){
  b.box(x,.064,z+k*h/2,w,.139,.29,0xb9b3a4,'base',false);
  b.box(x+k*w/2,.064,z,.29,.139,h,0xb9b3a4,'base',false);
 }
 let school=i===2&&j===3,water=i===1&&(j===1||j===2),open=i===0&&(j===1||j===2)||i===4&&j===4;
 if(water)lake(b,x,z,w,h);
 else if(open)park(b,x,z,w,h,j===1);
 else{
  if(school)college(b);
  for(let s of [-1,1]){
   for(let a=0;a<2;a++){
    let horiz=a===1;
    let start=horiz?l+21:t+4,end=horiz?r-21:d-4;
    if(school&&s===1&&!horiz)start=48.5;
    let n=max(1,round((end-start)/16.9)),unit=(end-start)/n;
    for(let k=0;k<n;k++){
      let u=start+unit*(k+.5);
      let bx=horiz?u:x+s*(w/2-4.5-range(0,1.78));
      let bz=horiz?z+s*(h/2-4.5-range(0,1.7)):u;
      let style=pick([0,3,1,0,2,2,3,1]);
      let sp=-1;
      if(i===4&&j===5&&s===-1&&!horiz) {style=3;if(k===0)sp=25}
      if(i===3&&j===0&&s===-1&&!horiz){style=1;if(k===n-2)sp=26}
      if(i===2&&j===3&&s===-1&&!horiz&&k===n-2)sp=27;
      if(i===4&&j===1&&s===1&&!horiz&&k===2){style=1;sp=29}
      if(i===3&&j===2&&!horiz&&s===-1&&k>n-3)style=1;
      buildings(b,bx,bz,horiz?(s>0?0:pi):s*pi/2,unit-.29,style,sp);
    }
   }
  }
  for(let s of [-1,1]){
    for(let a=0;a<2;a++){
     let n=pick([1,2,2,3,4]);
     for(let k=0;k<n;k++){
       let u=(k+range(.22,.8))/n-.5;
       let ax=a?x+u*w:x+s*(w*.5-range(1.15,2.1)),az=a?z+s*(h*.5-range(1.2,2.3)):z+u*h;
       if(school&&ax>-28&&az<55)continue;
       tree(b,ax,az,range(6.9,13.7));
     }
    }
  }
 }
 if(school){
   tree(b,-11.65,43.63,10.7);tree(b,-11.6,12.58,9.95);
   tree(b,-12.3,50.25,13.3);
 }
 if(!water){
  for(let k of [0,1])lamp(b,l+1.01,t+h*(.28+.53*k),pi);
  if(i===3||i===2||j===2||j===3)cables(b,l+2.35,t+3,h-6,0);
  else if((i+j)%2===0)cables(b,l+3,t+2.35,w-6,pi/2);
 }
 if(i===3&&j===2)bridge(b,0,-41);
 if(i===2&&j===4)bridge(b,0,181);
 if(i===1&&j===2){
    b.frame(-128,-113);b.box(0,3,.05,7.7,1.68,.29,0x445346);sign(b,20,0,3,.21,7.5,1.55);
    for(let dx of [-3.3,3.3])b.box(dx,1.12,.03,.124,2.24,.124,0x484e4b);b.frame()
 }
 const obj=b.build(scene,true);chunks.push({x,z,obj})
}
function street(b,x,z,len,w,yaw,major){
 b.frame(x,z,yaw);
 for(let s of [-1,1]){
    b.flat(s*(w-.4),.009,0,.11,len,0xc3bb98,'mark');
    for(let j=-len/2+4;j<len/2-3;j+=7.3)b.flat(s*w*.51,.012,j,.134,3.28,0xd7d4c6,'mark');
    if(!major)b.flat(s*.13,.011,0,.095,len,0xdda642,'mark');
    let side=len/2-2.09;
    for(let i=-w+.98;i<w-.5;i+=1.22)b.flat(i,.012,s*side,.645,2.85,0xccc8ba,'mark');
    b.flat(0,.013,s*(side-2.39),w*2-.5,.19,0xc8c7b9,'mark');
 }
 if(major){
   let n=round((len-12)/1.44),d=(len-12)/n;
   for(let i=0;i<n;i++)b.box(0,.104,(i+.5-n*.5)*d,.64,.21,d,i%2?0xe9b02b:0x292c30,'base',false);
   if(yaw===0)for(let i of [-1,1])lamp(b,x,z+i*len*.223,0,true)
 }
 b.frame()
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
export function initWorld(){
 initAtlas();
 let b=new Batch();
 b.flat(0,0,0,920,920,white,'road');
 for(let i=0;i<7;i++){
  for(let j=0;j<6;j++){
   let len=Z[j+1]-Z[j]-roadW(j+1)-roadW(j);
   street(b,X[i],Z[j]+roadW(j)+len/2,len,roadW(i),0,i===3);
   len=X[j+1]-X[j]-roadW(j+1)-roadW(j);
   street(b,X[j]+roadW(j)+len/2,Z[i],len,roadW(i),pi/2,i===3);
  }
 }
 for(let i=0;i<4;i++){
  let [x,z,a]=[[-334,0,pi/2],[328,0,-pi/2],[0,-324,0],[0,332,pi]][i];edge(b,x,z,700,a)
 }
 b.build(scene,true,false);
 for(let j=0;j<6;j++)for(let i=0;i<6;i++)addBlock(i,j);
}
export function seeBlocks(p){
 for(let c of chunks)c.obj.visible=abs(c.x-p.x)<282&&abs(c.z-p.z)<282;
}

