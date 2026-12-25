import {watchRain} from './monsoon.js';
import {parkHidden,T,V,scene,pi,tau,cos,sin,rand,range,pick,abs,hypot,max,min,floor,clamp,dark,white,Batch,shadow} from './render.js';
import {sign,solid} from './world.js';
import {cityX,ttcZ,dcZ,marketZ,streets,along,inLake} from './streets.js';
import {coach,fleet} from './buses.js';
const rubber=0x14161b,trim=0x1b2227,glass=0x0b1820,chrome=0xbac4c4,red=0xff2315;
export function wheel(r=.362,w=.284,detail=true,coach=false){
 const b=new Batch();let h=w/2;
 const spin=(radius,t)=>[h+.009,radius*cos(t),radius*sin(t)];
 const axle=(r1,r2,c,m,n=detail?26:10)=>b.rod([r1,0,0],[r2,0,0],c,m,'trim',n);
 axle(-h,h,r,rubber);
 if(detail){
   for(let j=0;j<24;j++){
     let t=j*tau/24,u=t+tau/24;
     const q=(a,x,k)=>[x,r*k*cos(a),r*k*sin(a)];
     b.quad(q(t,h,.972),q(u,h,.972),q(u,h+.006,.825),q(t,h+.006,.825),j%2?0x242628:0x212326,'trim');
     b.quad(q(t,-.9*h,1.002),q(t+.023,-.9*h,1.002),q(t+.109,h,1.002),q(t+.083,h,1.002),0x313033,'trim')
   }
 }
 axle(h,h+.009,r*.777,0x666d72);
 axle(h+.01,h+.014,r*.709,0x141a20);
 if(coach){
  // Recessed, pressed steel rim with ventilation slots and a bolted hub.
  axle(h+.011,h+.018,r*.717,0x333436);
  axle(h+.019,h+.026,r*.648,0xb5b4aa);
  axle(h+.027,h+.039,r*.386,0x747574);
  axle(h+.04,h+.065,r*.213,0x434548);
  for(let j=0;j<8;j++){
    const a=j*tau/8,y=r*cos(a),z=r*sin(a);
    b.rod([h+.025,y*.503,z*.503],[h+.029,y*.503,z*.503],r*.089,0x23262a,'trim',6,.034);
    b.rod([h+.039,y*.305,z*.305],[h+.057,y*.305,z*.305],.019,0xc3bfb4,'metal',6)
  }
 }else if(detail){
  for(let j=0;j<10;j++){
    let a=j*tau/10,P=(l,t)=>[h+.018,r*l*cos(t+a),r*l*sin(t+a)];
    b.quad(P(.13,-.217),P(.699,.01),P(.711,.126),P(.11,.264),0xb8bcc1,'metal');
  }
  axle(h+.01,h+.033,r*.191,0x9ba1a3);axle(h+.033,h+.039,r*.134,0x22262b);
 }else {
    axle(h+.012,h+.023,r*.286,0x999ca1);
    for(let j=0;j<6;j++){
      let a=j*tau/6;
      const v=(rr,t)=>[h+.015,r*rr*cos(a+t),r*rr*sin(a+t)];
      b.quad(v(.13,-.25),v(.716,-.11),v(.716,.125),v(.13,.33),0xbbc4c9,'metal')
    }
 }
 return b.build(null);
}
function shell(b,sections,color,m){
 let prev;
 for(let section of sections){
  const [z,w,crest,belt,bot=.227]=section;
  let ring=[[-w*.91,bot,z],[-w*.997,bot+.14,z],[-w,belt-.112,z],[-w*.965,belt-.025,z],[-w*.854,belt+.045,z],[-w*.681,crest-.016,z],[0,crest,z],[w*.681,crest-.016,z],[w*.854,belt+.045,z],[w*.965,belt-.025,z],[w,belt-.112,z],[w*.997,bot+.14,z],[w*.91,bot,z]];
  if(prev)for(let k=0;k<ring.length-1;k++){
   let c= k===0||k===11?dark(color,.68):color;
   b.quad(prev[k],ring[k],ring[k+1],prev[k+1],c,m)
  }
  prev=ring;
 }
 for(let i of [0,sections.length-1]){
  let [z,w,crest,belt,bot=.227]=sections[i];
  b.wall(0,(bot+belt)/2,z,w*1.92,belt-bot,color,m);
  b.wall(0,(crest+belt)*.5,z,w*1.62,max(.02,crest-belt),color,m)
 }
}
function cabin(b,parts,color,real){
 let prev;
 for(let j=0;j<parts.length;j++){
  let [z,w,high,lw,low]=parts[j];
  let ring=[[-lw,low,z],[-w-.035,high-.055,z],[-w*.86,high,z],[0,high+.024,z],[w*.86,high,z],[w+.035,high-.055,z],[lw,low,z]];
  if(prev)for(let k=0;k<6;k++){
   let window=k===0||k===5||j===1||j===parts.length-1;
   b.quad(prev[k],ring[k],ring[k+1],prev[k+1],window?glass:color,window?'glass':'paint');
  }
  prev=ring;
 }
 for(let i of [-1,1]){
  for(let j=1;j<parts.length;j++){
   let [z,w,y]=parts[j],[z0,w0,y0]=parts[j-1];
   b.rod([i*w0,y0-.018,z0],[i*w,y-.018,z],.045,color,'paint',5,undefined,false)
  }
  let [z,w,y,lw,l]=parts[2];
  b.rod([i*(w+.04),y-.03,z],[i*lw,l,z],.051,trim,'trim',5);
 }
}
function trafficCar(c,b){
 shell(b,[[-2.1,.803,.689,.665],[-1.81,.942,.803,.789],[-1.29,.945,.863,.839],[.72,.93,.932,.902],[1.733,.956,.931,.921],[2.08,.881,.856,.865]],c,'paint');
 cabin(b,[[-1.02,.8,.846,.85,.83],[-.356,.676,1.442,.87,.88],[.35,.677,1.476,.868,.912],[.827,.661,1.45,.883,.912],[1.574,.782,.928,.834,.89]],c,false);
 b.box(0,.475,-2.11,1.05,.249,.042,trim,'trim');
 b.box(0,.243,0,1.743,.204,3.944,rubber,'trim');
 for(let i of [-1,1]){
  b.box(i*.67,.615,-2.098,.336,.121,.042,0xfffbdc,'glow');
  b.box(i*.631,.711,2.086,.456,.144,.05,red,'glow');
  b.box(i*.937,1,-.656,.177,.128,.147,c,'paint')
 }
 b.wall(0,.532,2.09,.47,.216,white,'plate');
 b.wall(0,.401,-2.153,.466,.177,white,'plate');
 for(let j=0;j<5;j++)b.box(0,.405+j*.044,-2.142,1.08,.012,.025,0x75787a,'metal');
 b.box(0,.266,-2.129,1.67,.062,.12,trim,'trim');
 b.box(0,.257,2.08,1.73,.063,.092,trim,'trim');
 b.box(0,.961,1.901,1.69,.044,.174,c,'paint');
 b.box(0,1.455,.45,1.21,.059,1.11,c,'paint');
 for(const side of [-1,1]){
  b.rod([side*.84,.891,-.943],[side*.89,.936,.909],.014,chrome,'metal',6);
  b.rod([side*.802,.861,-1.068],[side*.711,1.41,-.356],.029,c,'paint');
  b.rod([side*.712,1.42,.818],[side*.822,.924,1.532],.042,c,'paint');
  b.rod([side*.72,.713,-2.11],[side*.559,.865,-1.112],.014,c,'paint');
  b.box(side*.937,1.011,-.574,.145,.092,.014,0x7e8f96,'glass');
  b.box(side*.629,.712,2.117,.409,.032,.02,0xe4dcd6,'glow');
  b.box(side*.62,.651,2.118,.421,.021,.02,0x9b151a,'trim');
  b.box(side*.731,.303,2.132,.177,.034,.012,0xb31e15,'trim');
  b.box(side*.948,.451,-.023,.037,.04,3.33,chrome,'metal');
  b.box(side*.955,.826,.21,.027,.046,2.492,trim,'trim');
  b.box(side*.954,.653,.107,.018,.427,.021,0x252526,'trim');
  for(const z of [-.152,.791])b.box(side*.966,.76,z,.029,.034,.186,chrome,'metal');
  for(let z of [-1.31,1.343])for(let k=0;k<15;k++){
    let pt=(n,r)=>[side*.958,.327+sin(n*pi/15)*r,z+cos(n*pi/15)*r];
    b.quad(pt(k,.12),pt(k,.363),pt(k+1,.363),pt(k+1,.12),rubber,'trim');
    b.quad(pt(k,.363),pt(k,.381),pt(k+1,.381),pt(k+1,.363),c,'paint')
  }
  b.box(side*.731,.32,-2.127,.166,.061,.028,0xe4edf5,'glow');
  b.box(side*.677,.584,-2.12,.393,.157,.017,0x213039,'trim');
  for(let j of [0,1])b.rod([side*(.595+j*.154),.614,-2.133],[side*(.595+j*.154),.614,-2.147],j?.052:.066,0xdfeeff,'glow',10);
  b.box(side*.617,.598,2.105,.478,.038,.028,0xc62c19,'glow');
  b.rod([side*.586,.255,2.086],[side*.586,.255,2.177],.053,chrome,'metal',10);
  b.box(side*.339,.872,-.443,.13,.013,.89,trim,'trim')
 }
}
function cng(b){
 const green=0x098242;
 b.box(0,.52,0,1.384,.437,2.284,green,'paint');
 b.box(0,.71,.797,1.471,.493,.835,green,'paint');
 b.box(0,.97,.798,1.411,.07,.73,0xdcb638,'trim');
 b.box(0,1.289,.956,1.418,.59,.412,0x242824,'trim');
 b.wall(0,1.316,1.174,.973,.363,0x2c4344,'glass');
 b.box(0,1.63,.069,1.475,.185,2.262,0x171c19,'trim');
 b.box(0,1.746,.054,1.338,.092,2.095,0x202423,'trim');
 b.box(0,.891,-1.03,1.289,.31,.281,green,'paint');
 b.quad([.621,.98,-1.181],[-.621,.98,-1.181],[-.67,1.557,-.97],[.67,1.557,-.97],0x152326,'glass');
 for(let i of [-1,1]){
  for(let z of [-.965,.074,.851])b.box(i*.674,1.115,z,.063,.884,.066,0x202c27,'trim');
  for(let j=0;j<5;j++)b.box(i*.697,.812+j*.14,-.01,.021,.023,1.95,0x596b61,'trim');
  b.box(i*.495,.803,-1.191,.202,.143,.036,0xffefae,'glow');
  b.box(i*.543,.723,1.221,.162,.189,.05,0xff442b,'glow');
 }
 b.box(0,.797,-.23,1.22,.529,.306,0x202825,'trim');
 for(let i of [-1,1]){
   b.rod([i*.627,.975,-1.177],[i*.682,1.58,-.982],.043,green,'paint');
   b.rod([i*.637,1.24,-1.13],[i*.827,1.415,-1.125],.015,chrome,'metal');
   b.box(i*.839,1.42,-1.125,.122,.147,.044,trim,'trim');
   b.rod([i*.495,.798,-1.17],[i*.495,.798,-1.22],.108,0x35454b,'trim',9);
   b.rod([i*.495,.798,-1.217],[i*.495,.798,-1.239],.076,0xf4ebcf,'glow',9);
   b.box(i*.49,.631,-1.184,.179,.066,.046,0xf7972a,'glow');
   b.box(i*.719,1.28,.437,.019,.69,.016,chrome,'metal')
 }
 b.box(0,.469,-1.179,1.393,.071,.084,chrome,'metal');
 b.box(0,.797,-1.188,.501,.129,.026,trim,'trim');
 b.rod([-.31,1.037,-1.22],[.432,1.22,-1.135],.014,trim,'trim',5);
 b.box(0,1.575,-1.017,1.386,.102,.116,green,'paint');
 b.wall(0,.57,-1.241,.367,.158,white,'plate')


 for(let s of [-1,1]){
   for(let j=0;j<11;j++)b.box(s*.71,1.161,-.907+j*.18,.012,.71,.014,0x485450,'trim');
   b.rod([s*.654,.372,-1.21],[s*.654,.647,-1.215],.029,chrome,'metal',6);
   b.rod([s*.678,.91,.907],[s*.682,1.637,.907],.022,green,'paint');
   b.box(s*.517,.58,1.225,.207,.036,.04,0xd39336,'glow');
   b.box(s*.639,.889,-1.186,.109,.046,.039,0xffad31,'glow');
   b.box(s*.729,.707,.562,.039,.087,.81,green,'paint')
 }
 for(let j=0;j<6;j++)b.box(0,.463+j*.018,1.22,.705,.009,.019,trim,'trim');
 sign(b,31,0,.731,1.225,.589,.237);
 b.box(0,.34,1.192,1.499,.112,.109,chrome,'metal')
}
// A single coloured mesh keeps parked two- and three-wheelers recognizable
// beyond the boarding distance without drawing every spoke and hub.
function parkedModel(parent,rick){
 const b=new Batch(),rim=0x292b32;
 for(const [x,z] of (rick?[[-.51,.71],[.51,.71],[0,-.98]]:[[0,.72],[0,-.75]])){
   const p=(i,r)=>[x,.35+r*cos(i*pi/6),z+r*sin(i*pi/6)];
   for(let j=0;j<12;j++)b.quad(p(j,.35),p(j+1,.35),p(j+1,rick?.27:.19),p(j,rick?.27:.19),rim);
   b.rod([x,.34,z],[0,rick?.78:.64,z*.57],.053,0x525456,'base',4)
 }
 if(rick){
   b.box(0,.62,.65,.94,.4,.83,0x1b8a71);b.box(0,1.03,1.01,1,.51,.124,0xe4a232);
   const roof=(j,z)=>[.55*cos(j*pi/8),1.24+.59*sin(j*pi/8),z];
   for(let j=0;j<8;j++){
     b.quad(roof(j,.28),roof(j+1,.28),roof(j+1,1.08),roof(j,1.08),j%3?0xb32c20:0xe9a236);
     b.quad([0,1.24,1.08],roof(j,1.08),roof(j+1,1.08),[0,1.24,1.08],j%2?0xd34923:0xf3b03e)
   }
   b.rod([0,.36,-.97],[0,1.17,-.76],.037,0xa1a0a1);
   b.box(0,.88,-.22,.24,.13,.26,0x472e28)
 }else{
   b.box(0,.53,.13,.36,.4,1.08,0x212631);
   b.rod([0,.74,.11],[0,.84,-.37],.22,0x9c1724,'base',6,.13);
   b.box(0,.76,.45,.32,.15,.68,rim);b.box(0,.74,.81,.29,.08,.1,0xde3d27);
   b.rod([0,.36,-.75],[0,1.08,-.423],.062,0x9e9f9d)
 }
 const far=b.build(parent);far.visible=false;return far
}
function motorcycle(){
 const group=new T.Group(),b=new Batch(),tires=[],red=0x9c1724,silver=0x92989a;
 for(let i of [-1,1]){
  b.rod([i*.061,.32,-.76],[i*.062,1.059,-.437],.035,silver,'metal',8);
  b.rod([i*.074,.32,.72],[i*.078,.43,.05],.038,trim,'trim',7);
  b.rod([i*.082,.39,.5],[i*.105,.749,.264],.035,silver,'metal',7);
  b.rod([i*.164,.35,.084],[i*.204,.46,.828],.061,silver,'metal',9,.081);
  b.rod([i*.201,.457,.816],[i*.201,.47,.867],.054,rubber,'trim',10);
  b.rod([i*.241,1.04,-.43],[i*.302,1.266,-.536],.012,trim,'trim',6);
  b.box(i*.321,1.281,-.53,.136,.085,.041,trim,'trim');
  b.box(i*.321,1.281,-.503,.118,.07,.018,chrome,'glass');
  b.box(i*.194,.821,-.575,.067,.067,.076,0xff9d21,'glow')
 }
 b.rod([0,.342,-.05],[0,.674,-.09],.208,0x212425,'trim',10,.181);
 for(let j=0;j<7;j++)b.box(0,.452+j*.025,-.114,.397,.013,.294,silver,'metal');
 b.box(0,.659,.172,.342,.163,.82,0x2b3037,'trim');
 b.rod([0,.712,-.098],[0,.907,-.192],.218,red,'paint',12,.134);
 b.rod([0,.854,-.373],[0,.802,-.003],.125,red,'paint',10,.151);
 b.box(0,.75,.281,.324,.121,.537,rubber,'trim');
 b.box(0,.8,.655,.281,.101,.34,trim,'trim');
 b.box(0,.714,.729,.295,.072,.235,red,'paint');
 b.box(0,.734,.853,.273,.056,.031,0xee2412,'glow');b.wall(0,.625,.888,.25,.128,white,'plate');
 b.rod([0,.853,-.463],[0,.883,-.629],.136,trim,'trim',12);
 b.rod([0,.883,-.63],[0,.886,-.656],.111,0xfff5d4,'glow',14);
 b.rod([-.352,1.033,-.435],[.352,1.033,-.435],.028,rubber,'trim');
 for(let j=0;j<10;j++){
   const f=(a,t)=>[a,.319+.364*sin(.615+t*.193),-.75+.364*cos(.615+t*.193)];
   b.quad(f(-.09,j),f(.09,j),f(.09,j+1),f(-.09,j+1),red,'paint')
 }
 const bodyModel=b.build(group);
 for(let z of [-.75,.72]){
   const hub=new T.Group(),o=wheel(.32,.137,true);
   hub.position.set(0,.329,z);hub.add(o);bodyModel.add(hub);tires.push({o,hub,z,i:1})
 }
 group.add(shadow(0,0,1.21,2.86));
 return {group,bodyModel,tires,radius:.32,far:parkedModel(group,false)}
}
function rickshaw(){
  let b=new Batch();
  let rr=0xb22c19,gold=0xffbf29;const wheels=[];
  for(let [dx,dz] of [[-.513,.709],[.513,.709],[0,-.978]]){
    let w=new Batch();
    for(let j=0;j<18;j++){
      let a=j*tau/18,t=(j+1)*tau/18;
      let p=[dx,.359+cos(a)*.33,dz+sin(a)*.33],q=[dx,.359+cos(t)*.33,dz+sin(t)*.33];
      b.rod(p,q,.028,rubber,'trim',5,.028,false);
      w.rod([0,0,0],[0,cos(a)*.33,sin(a)*.33],.006,0xcbccc4,'trim',3,.006,false);
      if(!j)w.box(0,.289,.01,.024,.061,.021,0xe7951e,'trim')
    }
    const hub=new T.Group(),o=w.build(hub);hub.position.set(dx,.359,dz);wheels.push({o,hub,z:dz,i:1});
    b.rod([dx,.361,dz],[0,.761,dz+.095],.026,0x2d6146,'trim')
  }
  b.rod([0,.359,-.98],[0,1.155,-.749],.03,chrome,'trim');
  b.rod([-.258,1.137,-.75],[.258,1.137,-.75],.024,chrome,'trim');
  b.rod([0,.454,-.391],[0,.918,-.196],.032,0x285243,'trim');
  b.rod([0,.463,-.383],[0,.736,-.876],.029,0x346854,'trim');
  b.box(0,.939,-.213,.223,.082,.298,0x4f2e1c,'trim');
  b.box(0,.481,.405,.926,.092,1.136,0x17695e,'trim');
  b.box(0,.676,.71,.911,.34,.658,rr,'trim');b.box(0,.891,.71,.94,.092,.65,0x164ea2,'trim');
  b.box(0,1.116,.987,.981,.515,.156,0x105649,'trim');
  b.box(0,1.318,.998,1,.067,.2,gold,'trim');
  for(let i=0;i<14;i++){
   let a=pi*i/14,t=pi*(i+1)/14,cp=(r,d)=>[.546*cos(r),1.247+.579*sin(r),d];
   b.quad(cp(a,.28),cp(t,.28),cp(t,1.087),cp(a,1.087),i%3?rr:0xf29227,'trim');
   b.quad([0,1.246,1.087],cp(a,1.087),cp(t,1.087),[0,1.246,1.087],i%2?0xdc412b:0xe49b21,'trim');
  }
  sign(b,41,0,1.426,1.093,.494,.231);
  for(let i of [-1,1]){
    for(let z of [.31,1.05])b.rod([i*.449,.838,z+.029],[i*.541,1.257,z],.024,0xf4bf29,'trim');
    b.box(i*.426,.71,1.068,.1,.309,.062,0x0b949e,'trim');
    for(let j=0;j<3;j++)b.rod([i*(.098+j*.132),1.113,1.061],[i*(.098+j*.132),1.113,1.104],.054,j%2?0xf04231:gold,'trim',7)
  }
  let group=new T.Group(),bodyModel=b.build(group);
  group.add(shadow(0,0,2.06,3.56));
  for(const {hub} of wheels)bodyModel.add(hub);
  return {group,bodyModel,tires:wheels,radius:.33,far:parkedModel(group,true)}
}

function compact(type,color){
 const group=new T.Group(),b=new Batch(),auto=type===1;
 if(auto)cng(b);else trafficCar(color,b);
 const bodyModel=b.build(group),tires=[];
 let radius=auto?.244:.327;
 for(let i of [-1,1])for(let z of (auto?[-.87,.83]:[-1.31,1.343])){
  if(auto&&z<0&&i===1)continue;
  let hub=new T.Group(),o=wheel(radius,auto?.15:.224,false);
  hub.add(o);hub.rotation.y=i<0?pi:0;hub.position.set(auto?(z<0?0:i*.663):i*.873,radius,z);bodyModel.add(hub);
  tires.push({hub,o,i,z})
 }
 group.add(shadow(0,0,auto?2.75:3.52,auto?3.98:6.42));
 let m=new Batch();
 for(let i of [-1,1])m.box(i*(auto?.54:.643),.714,auto?1.252:2.128,auto?.16:.44,.118,.018,0xff6a47,'glow');
 let brakes=m.build(bodyModel);brakes.visible=false;
 // Shared low-detail version for traffic beyond the boarding area.
 const farBatch=new Batch();
 if(auto){
  farBatch.box(0,.651,0,1.46,.67,2.31,0x098242);
  farBatch.box(0,1.295,0,1.42,.79,2.26,0x1a2727);
  farBatch.box(0,1.712,0,1.47,.116,2.24,0x1f201e);
 }else{
  farBatch.box(0,.566,0,1.89,.592,4.17,color);
  farBatch.box(0,1.151,.25,1.54,.635,1.722,0x253640);
  farBatch.box(0,1.442,.25,1.46,.089,1.705,color);
 }
 for(let s of [-1,1]){
   farBatch.box(s*(auto?.54:.67),.718,auto?1.181:2.11,.358,.148,.038,red);
   farBatch.box(s*(auto?.54:.67),.662,auto?-1.181:-2.11,.358,.149,.038,0xffffd5);
   for(let z of [-1,1])farBatch.box(s*(auto?.55:.828),radius,z*(auto?.806:1.313),.253,2*radius,2*radius,rubber)
 }
 const far=farBatch.build(group);far.visible=false;
 return {group,bodyModel,brakes,tires,radius,far}
}
function copy(model){
 const group=parkHidden(model.group.clone()),old=[],pairs=new Map();
 model.group.traverse(o=>old.push(o));let j=0;
 group.traverse(o=>pairs.set(old[j++],o));
 const result={...model,group};
 for(let k of ['bodyModel','brakes','far'])result[k]=pairs.get(model[k]);
 parkHidden(result.bodyModel);
 if(result.far)parkHidden(result.far);
 result.tires=model.tires?.map(t=>({...t,o:pairs.get(t.o),hub:pairs.get(t.hub)}))||[];
 result.doors=model.doors?.map(d=>({...d,o:pairs.get(d.o)}))||[];
 return result
}
// One collection owns every parked or moving vehicle. Driving transfers
// control of the exact object, including its paint, steering, and wheel pose.
export const traffic=[],depots=[];
export let motorbike,standRick;
const profiles=[
 {name:'Sedan',len:4.28,width:1.97,speed:35,acc:7.45,steer:.236,eye:1.216,seat:.36,offset:-.014},
 {name:'CNG',len:2.59,width:1.55,speed:16.8,acc:5.6,steer:.34,eye:1.303,seat:0,offset:-.023},
 {name:'Bus',len:9.19,width:2.61,speed:20,acc:4,steer:.137,eye:2.068,seat:.61,offset:-3.044},
 {name:'Rickshaw',len:2.33,width:1.18,speed:7.8,acc:3.5,steer:.4,eye:1.63,seat:0,offset:-.062},
 {name:'Motorbike',len:2.14,width:.79,speed:39,acc:9.85,steer:.294,eye:1.48,seat:0,offset:.118}
];
export function take(v,active=true){
 v.controlled=active;v.parked=true;v.model.bodyModel.visible=true;if(v.model.far)v.model.far.visible=false;v.vel=0;v.model.group.visible=true;
 if(!active){
  if(v.model.cab)v.model.cab.visible=false;
  v.model.bodyModel.visible=true;
  if(v.model.brakes)v.model.brakes.visible=false;
  v.model.group.rotation.z=0
 }
}
export function gap(v,p){
 const a=p.x-v.x,b=p.z-v.z,c=cos(v.yaw),s=sin(v.yaw);
 return hypot(max(0,abs(a*c-b*s)-v.width*.5),max(0,abs(a*s+b*c)-v.len*.5))
}
export function closest(p){
 let v=null,best=Infinity;
 for(let o of traffic){
  if(o.controlled||abs(o.x-p.x)>12||abs(o.z-p.z)>12)continue;
  const d=gap(o,p);
  if(d<= (o.type===2?4.36:3.25)&&d<best){best=d;v=o}
 }
 return v
}
export function addTraffic(){
 const cars=[0xdcded5,0x364352,0x942423,0xb6a492,0x142533,0xd5dce1,0x6097a6].map(c=>compact(0,c));
 const green=compact(1),buses=fleet.map((_,i)=>coach(i)),bike=rickshaw(),moto=motorcycle();
 function add(type,x,z,yaw,idx=0,track=null){
  const model=copy(type===0?pick(cars):type===1?green:type===2?buses[idx]:type===4?moto:bike);
  const props=profiles[type],bus=type===2?fleet[idx]:null;
  const v={...props,x,z,yaw,type,idx,model,track,hp:100,hitAt:-5,controlled:false,parked:!track,
    name:bus?.name||props.name,speed:bus?.speed||props.speed,acc:bus?.acc||props.acc,vel:track?.cruise||0};
  model.group.rotation.y=yaw;model.group.position.set(x,0,z);model.group.visible=false;
  scene.add(model.group);v.finish=watchRain(model.group,v);traffic.push(v);return v
 }
 // The student starts between the coach stop and the open gate.
 depots.push(add(2,cityX+6.33,-6.44,-pi/2,0),add(2,-6.44,19.82,pi,1),add(2,6.44,-17.87,pi,2),
   add(2,6.47,dcZ+14,pi,3),add(2,-8.88,111,0,4),add(2,-8.88,124,0,5),add(2,-8.88,137,0,6));
 motorbike=add(4,-9.61,-15.44,0);
 add(4,9.27,27.53,pi);add(4,-9.39,dcZ-13,0);add(4,8.75,152,pi);
 for(let z of [101.2,104.3,136,139.2,147,150,153,157,dcZ+9,dcZ+13,marketZ+9,marketZ+13]){
   add(3,z>440?-9.45:9.34,z,pi)
 }
 add(0,-9.03,31.78,0);add(1,9.25,-27.8,pi);add(1,-9.16,-45.87,0);
 add(0,8.92,14.81,pi);add(0,-9,-70,0);
 for(let [x,z,yaw]of [[-9.54,24,0],[-9.63,-56.97,-.08],[9.4,22,pi],[-9.22,dcZ-22,.14],[9.3,marketZ-7,pi],[-9.2,marketZ-24,0],[-317,-8,pi/2],[10,-78,pi]])add(3,x,z,yaw);
 standRick=traffic.find(o=>o.type===3&&o.z===24);
 for(let z of [-447,-227,-152,42,193,298,391,410,507,661,719,775]){
   for(let i of [-1,1])add(rand()<.49?0:1,i*9.14,z+i*2.9,i<0?0:pi)
 }
 for(const way of streets){
  let main=way.id===0,busy=way.width>=8;
  for(let side of [-1,1]){
   const total=Math.max(1,Math.round(way.length/(main?34:busy?86:224)));
   for(let k=0;k<total;k++){
    let pos=(k+range(.15,.84))*way.length/total,lane=side*(main?3.52:way.width*.49);
    let type=busy&&k%4===2?2:rand()<.43?1:0;
    let {x,z,angle}=along(way,pos,lane);
    if(way.id===1&&x> -154)continue;
    if(main&&abs(z)<53){pos+=112;({x,z,angle}=along(way,pos,lane))}
    if(main&&z>74&&z<119)continue;
    if(traffic.some(v=>hypot(v.x-x,v.z-z)<7.8)||solid(x,z,1))continue;
    let cruise=(type===2?7.8:type===1?6.45:9.56)+range(-.58,2.86);
    add(type,x,z,angle+(side>0?pi:0),main?4+Math.floor(k/4)%3:k%3,{way,side,lane,pos,cruise})
   }
  }
 }
}
export function animateTraffic(dt,t,focus,player,ped,fast=false,crossing=null,rain=false){
 const limit=fast?133:198;
 const active=traffic.filter(a=>abs(a.x-focus.x)<limit&&abs(a.z-focus.z)<limit);
 for(let a of traffic){
  if(a.controlled)continue;
  const distance=Math.max(abs(a.x-focus.x),abs(a.z-focus.z));
  let near=distance<(fast?105:167);
  if(near&&a.model.far){
    const far=a.type>=3?fast&&distance>19:distance>(fast?24:67);
    a.model.bodyModel.visible=!far;a.model.far.visible=far;
  }
  let obj=a.model.group;obj.visible=near;
  if(a.parked){if(near){obj.position.x=a.x;obj.position.z=a.z;obj.rotation.y=a.yaw}continue}
  const w=a.track,{way,side,lane,pos,cruise}=w;
  let goal=(t-a.hitAt<2.1||a.hp<=0)?0:cruise*(rain?.75:1)*(.51+.49*a.hp/100);
  let e=way.parts.find(e=>e.from+e.length>=pos)||way.parts.at(-1);
  if(near){
   const toLight=(side>0?e.from+e.length-pos:pos-e.from)-14-a.len/2;
   const at=side>0?e.b:e.a;
   if(at.links.length>=3&&floor(t/12)%2!==(abs(e.u)>.65?1:0)&&toLight>-.66&&toLight<19)goal=min(goal,max(0,toLight*1.4));
   const check=(x,z,len,wid,angle,walk=false)=>{
    const ax=x-a.x,az=z-a.z,df=side*(ax*e.u+az*e.v);
    if(df<0||df>25)return;
    const lat=abs(ax*e.v-az*e.u),f=abs(cos(angle-e.angle)),g=abs(sin(angle-e.angle));
    if(lat>(a.width+wid*f+len*g)*.5+(walk?1.32:.27))return;
    goal=min(goal,max(0,(df-(a.len+len*f+wid*g)*.5-(walk?2.44:1.09))*1.31));
   };
   if(ped)check(ped.x,ped.z,.65,.65,0,true);
   if(way.id===1&&crossing?.dc===false&&abs(a.x-cityX)<29)check(cityX,a.z,3,.6,0,true);
   if(way.id===0){
    if(crossing&&crossing.dc!==false&&Math.abs(a.z-crossing.z)<29)check(a.x,crossing.z,crossing.span||.6,3,0,true);
    if(a.type===2){
     const stop=[-92,17,121,ttcZ,dcZ,marketZ].find(z=>Math.abs(z-a.z)<6.5&&a.stop!==z);
     if(stop!==undefined&&side*(stop-a.z)>=0){a.hold=t+4.3;a.stop=stop}
     if(t<a.hold)goal=0;
     const open=t<a.hold-.37&&a.vel<.56;
     for(const door of a.model.doors)door.o.position.z=a.model.doorZ+door.s*(open?.71:.259);
     a.loading=open
    }
   }
   for(let o of active)if(o!==a&&abs(a.x-o.x)<30&&abs(a.z-o.z)<30&&(o.parked||o.controlled||o.track.way===way&&o.track.side===side||o.track.way.id<way.id))check(o.x,o.z,o.len,o.width,o.yaw)
  }
  const previous=a.vel;
  const decel=a.type===2&&t<a.hold?8.4:goal<.18?10.6:5.2;
  a.vel=clamp(goal,max(0,a.vel-decel*dt),a.vel+(a.type===2?1.7:3.1)*(rain?.72:1)*dt);
  w.pos+=side*a.vel*dt;
  if(w.pos>way.length-6||w.pos<6){
    w.side*=-1;w.lane*=-1;w.pos=clamp(w.pos,6,way.length-6);
  }
  if(w.pos<e.from||w.pos>e.from+e.length)e=way.parts.find(e=>e.from+e.length>=w.pos)||way.parts.at(-1);
  const offset=w.pos-e.from;
  a.x=e.a.x+offset*e.u+w.lane*e.v;a.z=e.a.z+offset*e.v-w.lane*e.u;a.yaw=e.angle+(w.side>0?pi:0);
  if(near){
    obj.position.set(a.x,0,a.z);obj.rotation.y=a.yaw;
    if(dt>0)a.model.bodyModel.rotation.x+=((a.vel-previous)/dt*.0035-a.model.bodyModel.rotation.x)*min(1,dt*7);
    if(a.model.brakes)a.model.brakes.visible=goal<cruise*.6;
    for(let tire of a.model.tires)tire.o.rotation.x-=a.vel*dt/(a.model.radius||.482)*tire.i
  }
 }
}
