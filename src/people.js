import {T,scene,Batch,range,pick,rand,shadow,pi,cos,sin,abs,hypot,min,max,white} from './render.js';
import {gap,traffic} from './vehicles.js';
import {solid} from './world.js';
import {edges} from './streets.js';
import {paint,texture,tau} from './render.js';
import {crest,udLogo} from './landmarks.js';
function kit(){
 texture('emblem',paint(512,768,(g,w,h)=>{
   const bg=g.createLinearGradient(0,0,w,512);bg.addColorStop(0,'#293343');bg.addColorStop(.52,'#191f2b');bg.addColorStop(1,'#0c111b');
   g.fillStyle=bg;g.fillRect(0,0,w,512);
   for(let i=0;i<512;i+=4){g.fillStyle='#788ca015';g.fillRect(i,0,1,512);g.fillRect(0,i,512,1)}
   g.font='bold 29px BN';g.textAlign='center';g.fillStyle='#e8e6e3';g.fillText('স্বপ্ন জয়ের দৃঢ় পণ...',256,125);
   udLogo(g,256,233,1.91);
   g.font='bold 36px BN';g.fillStyle='#f24139';g.fillText('উদ্ভাস-উন্মেষ-উত্তরণ',256,365,428);
   g.fillStyle='#ececec';g.fillRect(0,512,512,256);crest(g,128,640,1);
   g.fillStyle='#264470';g.fillRect(256,512,256,44);
   g.fillStyle='white';g.font='800 24px Barlow';g.fillText('DHAKA CITY COLLEGE',384,542,224);
   g.fillStyle='#a9bdd4';g.fillRect(343,571,82,91);
   g.fillStyle='#675042';g.beginPath();g.arc(384,608,25,0,tau);g.fill();
   g.fillStyle='#172239';g.fillRect(356,636,57,27);g.fillText('STUDENT',384,700);
   for(let i=0;i<37;i++)g.fillRect(309+i*4,719,1+i%3,23)
 }))
}
function form(b,levels,color,cx=0,parts=18,m='trim'){
 let prev;
 for(const [y,rx,rz,z=0,c=color]of levels){
   const row=[];
   for(let j=0;j<=parts;j++){
      const a=tau*j/parts;
      row.push([cx+rx*sin(a),y,z+rz*cos(a)]);
      if(prev&&j)b.quad(prev[j-1],prev[j],row[j],row[j-1],c,m)
   }
   prev=row
 }
}
function student(b,tone){
 const shirt=0xf7f7f6,grey=0xe8eaef,navy=0x17202b,hair=0x17171b,m='trim';
 form(b,[[.80,.14,.124],[.922,.177,.131],[.95,.18,.14],[.989,.186,.14],[1.043,.175,.124],[1.267,.211,.143],[1.373,.236,.128],[1.414,.184,.114],[1.454,.091,.085]],shirt);
 form(b,[[.832,.167,.13],[.94,.18,.135],[.98,.18,.14,0,0x121517]],0x21242c);
 b.box(0,.954,-.142,.079,.042,.012,0x8a8a85,'metal');
 form(b,[[1.41,.072,.064],[1.54,.073,.072,-.011]],tone);
 form(b,[[1.488,.024,.024,-.066],[1.514,.073,.081,-.04],[1.56,.094,.101,-.018],[1.617,.101,.109,-.014],[1.683,.102,.106,-.005],[1.735,.083,.09]],tone,0,20);
 form(b,[[1.577,.076,.053,.054],[1.644,.11,.084,.029],[1.696,.111,.13,-.007],[1.741,.108,.127,-.014],[1.779,.079,.099,-.011],[1.793,0,0,0]],hair,0,20);
 for(let i=-5;i<=5;i++){
   let x=i*.017;
   b.rod([x,1.704+abs(i)*.004,-.11+.00085*i*i],[x+.038,1.77,-.043],.019,i%3?hair:0x201c1b,m,8,.028);
 }
 b.box(0,1.58,-.124,.021,.046,.023,tone,m);
 b.box(0,1.548,-.119,.043,.006,.006,0x794133,m);
 b.box(0,1.621,-.139,.036,.006,.006,navy,m);
 b.box(0,1.18,-.139,.028,.4,.012,grey,m);
 for(let i=0;i<5;i++)b.box(0,1.35-i*.075,-.147,.009,.009,.008,0xbac1c8,m);
 for(let s of [-1,1]){
   const x=.047*s;
   b.box(s*.102,1.59,0,.023,.049,.032,tone,m);
   b.box(x,1.622,-.113,.027,.009,.008,0x30211b,m);
   for(let y of [1.598,1.644])b.box(x,y,-.135,.076,.006,.007,navy,m);
   for(let t of [-1,1])b.box(x+t*.036,1.62,-.135,.006,.046,.007,navy,m);
   b.rod([s*.084,1.64,-.135],[s*.111,1.619,.008],.004,navy,m);
   b.rod([.044*s,1.474,-.052],[.104*s,1.391,-.081],.027,shirt,m,7,.035);
   b.quad([0,1.393,-.135],[.065*s,1.328,-.15],[.112*s,1.413,-.107],[.051*s,1.474,-.078],grey,m);
   b.rod([.099*s,1.422,-.12],[.015*s,1.1,-.162],.009,0x192133,m,6);
 }
 b.frame(0,0,pi);b.wall(-.091,1.27,.141,.064,.067,white,'emblem',[0,0,.5,1/3]);
 b.box(0,1.067,.172,.091,.117,.01,navy,m);b.wall(0,1.068,.18,.086,.111,white,'emblem',[.501,.005,.997,.331]);b.frame();
 const bag=0x151c29;
 form(b,[[.87,.093,.054,.222],[.9,.159,.092,.214],[.98,.188,.104,.214],[1.286,.189,.114,.2],[1.376,.164,.084,.197],[1.412,.107,.068,.177],[1.431,.018,.011,.159]],bag);
 for(let s of [-1,1]){
   b.rod([s*.134,1.418,-.103],[s*.158,1.059,-.082],.031,bag,m,8,.021);
   b.rod([s*.158,1.059,-.082],[s*.157,.963,.192],.021,bag,m,8);
   b.rod([s*.133,1.416,-.108],[s*.137,1.386,.203],.028,bag,m,7,.035);
   b.rod([s*.176,1.317,.244],[s*.171,.951,.267],.009,0x303846,m,6);
   b.rod([s*.041,1.398,.194],[s*.038,1.456,.174],.009,navy,m);
   b.box(s*.167,1.018,.191,.059,.173,.151,0x222b36,m)
 }
 b.rod([-.04,1.456,.174],[.04,1.456,.174],.009,navy,m);
 b.box(0,1.096,.29,.333,.34,.059,bag,m);
 b.wall(0,1.087,.324,.32,.319,white,'emblem',[.01,.344,.99,.999]);
 for(let y of [1.245,1.309])b.rod([-.152,y,.32],[.152,y,.32],.006,0x414c5b,m);
 b.box(.103,1.21,.329,.012,.062,.008,0x888b84,'metal')
}

const skin=[0x925734,0xb7744e,0xae7356,0x824d33],denim=[0x1b2839,0x363534,0x212831,0x53677a];
export function figure(top,trousers,tone,player=false,long=false){
 const group=new T.Group(),body=new T.Group();group.add(body);group.add(shadow(0,0,1.14,.87));
 let face=0x2c201f,hair=0x211b19,bag=player||rand()<.28;
 let b=new Batch(),m='trim';
 if(player)student(b,tone);else{
 b.rod([0,.825,0],[0,1.37,0],.168,top,m,9,.213);
 b.rod([0,1.34,0],[0,1.442,0],.217,top,m,9,.108);
 b.rod([0,1.398,0],[0,1.539,0],.079,tone,m,7);
 b.rod([0,1.482,-.018],[0,1.588,-.011],.081,tone,m,10,.117);
 b.rod([0,1.588,-.011],[0,1.703,-.006],.117,tone,m,10,.105);
 b.rod([0,1.648,.008],[0,1.742,-.004],.124,hair,m,10,.103);
 b.rod([0,1.737,-.004],[0,1.78,.012],.105,hair,m,9,.05);
 b.box(0,1.612,.069,.179,.158,.102,hair,m);
 b.box(0,1.575,-.128,.028,.039,.028,tone,m);
 for(let i of [-1,1]){
  b.box(i*.047,1.612,-.119,.033,.015,.011,face,m);b.box(i*.112,1.58,0,.028,.056,.042,tone,m);
  b.rod([i*.036,1.482,-.069],[i*.158,1.391,0],.037,top,m,5)
 }
 if(top===0xf5f7fc){
   for(let s of [-1,1])b.rod([.094*s,1.424,-.112],[.009*s,1.138,-.207],.012,0x1a5687,m,5);
   b.box(0,1.1,-.202,.083,.108,.024,0xe2edff,m);
   b.box(-.096,1.302,-.199,.061,.065,.014,0x1e699b,m)
 }
 if(long){b.rod([0,.552,0],[0,1.052,0],.23,top,m,9,.181);b.box(0,1.482,.106,.23,.384,.105,hair,m)}
 if(bag){
  let bagColor=0x433e39;
  b.box(0,1.16,.197,.327,.427,.18,bagColor,m);
  b.box(0,1.086,.297,.308,.18,.069,bagColor,m);
  b.box(0,1.178,.332,.285,.017,.016,0x24212a,m);
  b.box(0,1.298,.292,.084,.061,.014,0xd6bd8c,m);
  for(let i of [-1,1]){
   b.rod([.151*i,1.418,-.122],[.148*i,1.045,-.134],.032,0x322c2e,m,5);
   b.rod([.151*i,1.414,-.122],[.151*i,1.365,.23],.034,0x342e2e,m,5)
  }
 }
 }
 b.build(body);let limbs=[];
 for(let s of [-1,1]){
  let thigh=new T.Group(),calf=new T.Group(),arm=new T.Group(),forearm=new T.Group();
  body.add(thigh,arm);thigh.add(calf);arm.add(forearm);
  thigh.position.set(.102*s,.89,0);calf.position.set(0,-.414,0);
  arm.position.set(s*.213,1.348,0);forearm.position.set(0,-.308,0);
  arm.rotation.z=s*.127;
  b=new Batch();if(player)form(b,[[-.43,.074,.077],[-.384,.081,.08],[-.33,.079,.085],[-.166,.089,.094],[.04,.093,.113]],trousers);else b.rod([0,.021,0],[0,-.43,0],.098,trousers,m,7,.077);b.build(thigh);
  b=new Batch();if(player)form(b,[[-.374,.059,.068],[-.302,.065,.068,.005],[-.273,.061,.068,.006],[-.137,.071,.081,.005],[.016,.077,.078]],trousers);else b.rod([0,.033,0],[0,-.397,0],.077,trousers,m,7,.053);
  b.box(0,-.405,-.049,.139,.088,.244,player?0x191b1f:0x292622,m);
  b.box(0,-.452,-.049,.146,.03,.251,player?0x34363d:0x302f2d,m);b.build(calf);
  b=new Batch();b.rod([0,.037,0],[0,-.246,0],.081,top,m,7,.068);
  b.rod([0,-.233,0],[0,-.32,0],.064,player?top:tone,m,7,.052);b.build(arm);
  b=new Batch();b.rod([0,.016,0],[0,-.242,0],.056,tone,m,7,.041);
  b.rod([0,-.231,0],[0,-.344,-.013],.047,tone,m,7,.039);
  if(player){
    b.rod([0,.013,0],[0,-.113,0],.066,top,m,12,.061);
    b.rod([0,-.098,0],[0,-.133,0],.067,0xe8e8e9,m,12,.064);
    if(s===-1){b.rod([0,-.183,0],[0,-.213,0],.049,0x222632,m,9);b.box(-.046,-.198,0,.021,.046,.043,0x818788,'metal')}
   }
  b.build(forearm);limbs.push({s,thigh,calf,arm,forearm});
 }
 scene.add(group);
 const outfit={};
 function apparel(id,parent,draw){
   let b=new Batch();draw(b);let obj=b.build(parent);obj.visible=false;(outfit[id]??=[]).push(obj)
 }
 if(player){
   let cloth=0x851e37;
   apparel(4,body,b=>{
     form(b,[[.832,.184,.155],[.911,.189,.149],[.945,.209,.151],[1.052,.207,.176],[1.22,.22,.183],[1.39,.256,.147],[1.464,.163,.119],[1.48,.077,.082]],cloth);
     form(b,[[1.203,.117,.081,.132],[1.369,.173,.111,.127],[1.478,.13,.11,.055],[1.506,.111,.082,.044]],0x651630);
     for(let i of [-1,1]){
       b.rod([.073*i,1.445,-.117],[.058*i,1.231,-.199],.006,0xe6caba,m,6);
       b.rod([.124*i,1.152,-.138],[.178*i,1.025,-.085],.011,0x5b1425,m,6);
       b.rod([.155*i,1.411,-.125],[.156*i,1.029,-.112],.029,0x1a2438,m)
     }
   });
   for(let {arm,forearm,calf} of limbs){
     apparel(4,arm,b=>b.rod([0,.044,0],[0,-.33,0],.1,cloth,m,10,.079));
     apparel(4,forearm,b=>b.rod([0,.034,0],[0,-.249,0],.082,cloth,m,10,.059));
     apparel(5,calf,b=>{
       b.box(0,-.405,-.052,.149,.098,.256,0xeee9d9,m);
       b.box(0,-.453,-.05,.155,.035,.267,0xfaf9ef,m);
       b.box(0,-.411,-.048,.153,.031,.09,0x354e6a,m)
     })
   }
   apparel(6,body,b=>{for(let i of [-1,1]){
     b.box(i*.047,1.621,-.14,.085,.061,.013,0x091828,'metal');
     b.box(i*.047,1.651,-.143,.084,.007,.016,0xe4b557,m)
   }})
 }
 return {group,body,limbs,wear(id,on){for(const o of outfit[id]||[])o.visible=on},
 sit(motor=false){
   body.rotation.set(motor?-.164:.026,0,0);body.position.y=motor?-.12:.074;
   for(let {thigh,calf,arm,forearm} of limbs){
    thigh.rotation.x=motor?1.01:1.42;calf.rotation.x=motor?-1.72:-1.48;
    arm.rotation.x=motor?1.135:.49;forearm.rotation.x=motor?.445:.835
   }
 },pedal(phase){
   body.position.y=.071;
   body.rotation.y=0;
   body.rotation.x=-.121;
   for(let {s,thigh,calf,arm,forearm} of limbs){
    thigh.rotation.x=.85+s*.28*sin(phase);
    calf.rotation.x=-1.25-s*.46*sin(phase)+s*.28*cos(phase);
    arm.rotation.x=1.09;
    forearm.rotation.x=.17;
   }
 },step(phase,stride=1,run=0,jump=0){
   body.rotation.z=0;body.rotation.x=0;
   body.position.y=jump+stride*.038*(1-abs(cos(phase)));
   body.rotation.y=.064*stride*cos(phase);
   for(let {s,thigh,calf,arm,forearm} of limbs){
    let q=s*sin(phase)*stride;
    thigh.rotation.x=q*(.483+run*.37)+.075*stride+jump*.41*s;
    calf.rotation.x=-(.084+max(0,-cos(phase)*s)*(.52+.54*run))*stride-jump*.49;
    arm.rotation.x=-q*(.42+run*.46)-.068;
    forearm.rotation.x=.2+.28*stride+run*.67;
   }
 }};
}
let people=[],students=[],pullers=[];
export let driver;let officer;
export function placeDriver(v,phase,rig=driver){
 rig.group.position.set(v.x-.117*sin(v.yaw),0,v.z-.117*cos(v.yaw));
 rig.group.rotation.y=v.yaw;rig.group.visible=true;rig.pedal(phase)
}
// Campus crowds switch to a single mesh per person beyond the foreground.
function distant(i){
 const b=new Batch(),top=0xf5f7fc,navy=0x242c3a,m='trim',face=skin[i%4];
 b.rod([0,.82,0],[0,1.419,0],.16,top,m,6,.232);
 b.box(0,1.556,0,.193,.252,.204,face,m);b.box(0,1.698,.007,.214,.124,.22,0x211c1c,m);
 b.box(0,1.18,.204,.34,.42,.15,0x1d2c3b,m);b.box(0,1.274,-.194,.048,.26,.028,0x235a84,m);
 for(let s of [-1,1]){
  let k=(i%2?1:-1)*s;
  b.rod([s*.185,1.362,0],[s*.239,.93,.207*k],.078,top,m,5,.057);
  b.rod([s*.239,.93,.207*k],[s*.26,.815,.224*k],.051,face,m,5);
  b.rod([s*.083,.89,0],[s*.114,.105,-.23*k],.102,navy,m,6,.061);
  b.box(.114*s,.067,-.23*k-.046,.141,.112,.22,0x22212a,m)
 }
 let group=b.build();group.add(shadow(0,0,1,.65));return {group,step(phase){group.position.y+=abs(sin(phase))*.079}}
}
export function initPeople(){
 kit();let hero=figure(0xf8f9fc,0x242730,0xa26743,true);
 for(let i=0;i<30;i++){
  const student=i%5===0;
  let color=student?0xf5f7fc:pick([0xeacc6c,0xe5e9eb,0xeea571,0xc24937,0x279297,0x494363,0xce6169,0x316878,0x612740,0x679cb5]);
  let rig=figure(color,student?0x25394f:pick(denim),pick(skin),false,rand()<.33);
  let k=range(.911,1.042);rig.group.scale.setScalar(k);
  people.push(rig);
 }
 officer=figure(0x1b597a,0x193453,0x9e6744);officer.group.visible=false;
 const kitBag=new Batch();
 kitBag.rod([0,1.694,0],[0,1.804,0],.128,0x172639,'trim',9);
 kitBag.box(0,1.708,-.116,.186,.026,.153,0x132134,'trim');
 kitBag.box(0,1.169,-.19,.299,.065,.044,0xe7ef82,'trim');
 kitBag.rod([-.21,1.348,-.12],[-.21,1.47,-.72],.065,0x49606d,'metal',8);
 kitBag.build(officer.body);
 driver=figure(0x45948c,0x53545a,0x955834);driver.group.visible=false;
 for(let j=0;j<6;j++)pullers.push(figure(j%2?0x778aa1:0xbc8141,0x354651,skin[j%4]));
 return hero;
}
const walkers=[];
export function crowd(dt,p,drive,t,fast=false,extra=[],ride,speed=0,yaw=0){
 if(!walkers.length){
   for(let i=0;i<4;i++)walkers.push({h:false,start:-21,end:27,fixed:-12.7-i*.38,v:i%2?.76:-.85,pos:-18+i*11.33,a:i*2.2});
   for(let i=0;i<5;i++)walkers.push({h:i>2,start:i>2?-51:-8,end:i>2?-34:8,fixed:i>2?7:-33-i*9,v:i%2?.63:-.77,pos:i>2?-41:2.77*i,a:i});
   for(const e of edges)for(let i=0;i<Math.ceil(e.length/(e.width>8?29:59));i++){
     let side=i%2===0?1:-1;
     walkers.push({e,start:8,end:e.length-8,fixed:side*(e.width+range(1.32,3.25)),v:pick([-1,1])*range(.74,1.37),pos:range(9,e.length-9),a:range(-pi,pi)})
   }
 }
 let near=[];
 for(let w of walkers){
  w.pos+=dt*w.v;
  if(w.pos<w.start||w.pos>w.end){w.v*=-1;w.pos+=dt*w.v}
  const {x,z}=w.e?w.e.at(w.pos,w.fixed):{x:w.h?w.pos:w.fixed,z:w.h?w.fixed:w.pos};
  const d=hypot(p.x-x,p.z-z);
  if(d>55||solid(x,z,.24))continue;
  near.push({w,x,z,d,y:.115,yaw:w.e?w.e.angle+(w.v>0?pi:0):w.h?(w.v>0?-pi/2:pi/2):(w.v>0?pi:0),phase:w.pos*4.14+w.a})
 }
 officer.group.visible=false;let school=[],hits=0;
 for(let e of extra){
   e.d=hypot(p.x-e.x,p.z-e.z);
   if(e.police)e.rig=officer;
   if(e.d<65)(e.uniform?school:near).push(e)
 }
 const byDist=(a,b)=>a.d-b.d;
 near.sort(byDist);near.length=min(near.length,fast?17:people.length);
 const left=new Set(people);
 for(let e of near)if(e.w.rig&&e.w.rig.owner===e.w)left.delete(e.w.rig);
 for(let e of near)if(!e.w.rig||e.w.rig.owner!==e.w){let rig=left.values().next().value;rig.owner=e.w;e.w.rig=rig;left.delete(rig)}
 for(let rig of left)rig.group.visible=false;
 school.sort(byDist);school.length=min(school.length,fast?52:99);
 while(students.length<school.length){
   let i=students.length,rig=i<12?figure(0xf5f7fc,0x202839,skin[i%4]):distant(i);
   rig.group.scale.setScalar(.94+.079*Math.abs(sin(i*31)));students.push(rig)
 }
 for(let i=school.length;i<students.length;i++)students[i].group.visible=false;
 for(let [i,e] of school.entries()){e.rig=students[i];near.push(e)}
 for(let e of near){
   const {w,x,z}=e,rig=e.rig||w.rig,g=rig.group;
   if(abs(speed)>(drive?1.8:1.7)&&t>(w.hit??-10)+2.5&&e.d<6&&(drive?gap(ride,e)<.32:e.d<.55)){
    const lateral=(x-p.x)*cos(yaw)-(z-p.z)*sin(yaw)<0?-1:1;
    w.hit=t;w.sign=lateral;w.power=min(6.6,abs(speed)*.34+.75);
    w.dx=(-sin(yaw)*Math.sign(speed)+cos(yaw)*lateral*.74)*w.power;
    w.dz=(-cos(yaw)*Math.sign(speed)-sin(yaw)*lateral*.74)*w.power;
    w.px=x;w.pz=z;hits++;
   }
   g.visible=true;g.position.set(x,e.y??(abs(x)>11?.114:0),z);
   g.rotation.set(0,e.yaw,0,'YXZ');
   rig.step(e.phase??t*9,e.idle?0:.87,e.run?1:0);
   if(e.raise&&rig.limbs){rig.limbs[0].arm.rotation.x=2.54+sin(t*9)*.52;rig.limbs[0].forearm.rotation.x=.29}
   const age=t-w.hit;
   if(age>=0&&age<2.4){
    const down=min(1,age*3.25,max(0,(1.9-age)*1.9)),fly=min(1,age*1.53),u=1-(1-fly)**2,back=min(1,(2.4-age)*1.82);
    const tx=w.px+w.dx*u,tz=w.pz+w.dz*u;
    if(!solid(tx,tz,.18)){g.position.x+=(tx-x)*back;g.position.z+=(tz-z)*back}
    g.position.y+=sin(fly*pi)*min(1.62,.32+w.power*.18)+down*.152;
    g.rotation.z=-w.sign*1.47*down;
    if(rig.limbs)for(let {s,arm,thigh,calf} of rig.limbs){
      arm.rotation.x=down*(1.38+s*.61);thigh.rotation.x=down*(.175+s*.41);calf.rotation.x=-down*.57
    }
   }
 }
 // A driver disappears from the saddle when control transfers to the player.
 const ricks=traffic.filter(v=>v.type===3&&!v.controlled&&!v.unmanned&&hypot(v.x-p.x,v.z-p.z)<37)
   .sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z));
 pullers.forEach((r,i)=>{r.group.visible=!!ricks[i];if(ricks[i])placeDriver(ricks[i],0,r)});
 return hits
}

let boardingRigs;
export function platform(remaining,p,yaw,outbound,doorZ=-3.66){
 if(!boardingRigs&&!remaining)return;
 if(!boardingRigs){
   boardingRigs=[0xe1e7eb,0x456681,0x973c31,0x419076,0xe8b943,0x445994].map((c,k)=>figure(c,0x25384a,skin[k%4],false,k===2||k===4))
 }
 boardingRigs.forEach((rig,i)=>{
   let n=outbound?6:3;
   let u=(1.95-remaining-(outbound?.215:.395)*i)/(outbound?.784:1.068);
   rig.group.visible=!!remaining&&i<n&&u>=0&&u<1;
   if(!rig.group.visible)return;
   let t=outbound?1-u:u;
   let dx=-1.33-(1-t)*2.14,dz=doorZ+(1-t)*(.95*i-.72);
   rig.group.position.set(p.x+cos(yaw)*dx+sin(yaw)*dz,p.y+.09+.28*max(0,t-.72)/.28,p.z-sin(yaw)*dx+cos(yaw)*dz);
   rig.group.rotation.y=yaw+(outbound?pi/2:-pi/2)+Math.atan2(.95*i-.72,2.14);
   rig.step(u*8.83,.93)
 });
}

