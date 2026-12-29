import {T,software,Batch,sin,cos,abs,min,max,pi,dark,scene,shadow,surface,clamp,angle} from './render.js';
import {loft} from './sculpt.js';
import {sheltered} from './cover.js';

// Outfits are keyed to people rather than their order in the visibility pool.
const tones=[0xa35f3b,0x985c40,0xbc8054,0x80482d,0xab7150,0xc4875e];
const looks=[
 // shirt, trousers, trim, accessories
 [0xf6f8fe,0x22283a,0x152c52,'student glasses bag'],
 [0xe5f3ff,0x1b3043,0x2681b6,'student bag'],
 [0x128c88,0x142e39,0xf2b83b,'kurta scarf pony'],
 [0xd58435,0x414551,0x743020,'beard checks cup'],
 [0x213857,0x395878,0xeda547,'cap sling phone'],
 [0x99284b,0x241f35,0xebae87,'kurta scarf braid'],
 [0x6597a3,0x303943,0x2b465c,'checks glasses book'],
 [0xf4c451,0x232532,0x116355,'jersey'],
 [0xeddece,0x674945,0x5d4235,'kurta beard cap'],
 [0x9fbae6,0x213353,0x57365c,'scarf pony book'],
 [0xb44a32,0x223343,0xfbc136,'sling cap beard'],
 [0x255f59,0x303343,0xecc270,'jersey glasses'],
 [0xffffff,0x20252f,0x752b40,'student book'],
 [0xf9fbff,0x273149,0x244b72,'student pony bag'],
 [0xf5f6f7,0x232a35,0x204b89,'student'],
 [0x6b4875,0x25344e,0xd9ae72,'kurta braid scarf phone'],
 [0x35736d,0x142135,0xe0e5ca,'kurta beard glasses'],
 [0xf9a548,0x803042,0x9d2639,'kurta scarf braid flowers'],
 [0x3c5273,0x252431,0xede7ce,'checks beard glasses'],
 [0x7759a9,0xf4ddbb,0xf8b270,'kurta scarf pony earrings'],
 [0xead6b0,0x29324a,0x9d4c29,'bag glasses'],
 [0x951e37,0x492c47,0xffc997,'scarf braid earrings flowers'],
 [0x97b2ab,0x34453a,0x103536,'checks cap phone'],
 [0x29658e,0x132c38,0xd0ebdf,'kurta scarf pony book earrings']
];
export const lookCount=looks.length;
const M='folk',ink=0x141e2e,models=new Map();
// WebGL normalizes packed colours automatically. The fallback rasterizer
// reads floating-point colours directly. Both share the source models.
const pigment=software?Float32Array:Uint8Array;
function part(b){
 const data=b.m[M];b.m={};
 return {p:Float32Array.from(data.p),n:Float32Array.from(data.n),t:software?Float32Array.from(data.t):Uint8Array.from(data.t,x=>Math.round(255*clamp(x)))}
}
// A shared set of articulated heads, torsos and limbs at three levels of detail.
function model(id,lod){
 const key=id*3+lod;
 if(models.has(key))return models.get(key);
 const [shirt,pants,accent,tags]=looks[id],has=v=>tags.includes(v),
   tone=tones[(id*7+2)%tones.length],hi=lod===0,far=lod===2;
 const hair=[0x211e20,0x2a2020,0x271c1a,0x332a29][id%4];
 const b=new Batch(),n=hi?12:far?5:8,parts=[];
 const ring=(rows,c=shirt,steps=n,x=0,shape=.91,warp)=>loft(b,rows,c,M,steps,x,shape,warp);
 const rod=(a,d,r,c,k=5,end=r)=>b.rod(a,d,r,c,M,k,end,false);
 const box=(x,y,z,w,h,d,c)=>b.box(x,y,z,w,h,d,c,M);
 const front=(x,y,z,w,h,c)=>b.wall(x,y,z,w,h,c,M);
 const darker=dark(shirt,.7);
 const student=has('student'),scarf=has('scarf'),long=has('kurta'),bag=has('bag');
 const start=long?.555:.885;
 ring(far?[[start,.175,.13],[1.36,.221,.14],[1.43,.085,.092]]:
   [[start,long?.229:.178,long?.176:.127,0,.79],[.921,.183,.144],[.975,.191,.138,0,.89],
    [1.012,.179,.124,0,.95],[1.238,.203,.138],[1.357,.224,.125],[1.409,.161,.104],[1.43,.076,.077]],
    shirt,n,0,.87,hi?(p,a,i)=>{p[2]+=.003*sin(7*a+i);p[1]+=.004*cos(6*a-i)}:null);
 if(!far){
  ring([[1.381,.064,.062],[1.527,.055,.058]],tone,8);
  ring([[1.401,.112,.108],[1.447,.078,.074]],scarf?accent:dark(shirt,1.07),9);
  if(!long)ring([[.845,.17,.13],[.93,.18,.149],[.957,.18,.146]],pants,9);
  if(hi&&student){
    ring([[.921,.185,.151],[.958,.188,.152]],ink,11);
    box(0,.94,-.153,.059,.032,.008,0x8a939c);
    box(0,.94,-.158,.046,.022,.009,ink);
    for(const s of [-1,1])rod([.149*s,.966,-.098],[.184*s,1.078,-.038],.0038,darker,4)
  }
  if(hi){
   // Short seams following the folds across the back and waist.
   for(const s of [-1,1])for(let i=0;i<3;i++){
    rod([s*.089,.984+i*.039,.13],[s*.018,1.018+i*.034,.143],.0023,dark(shirt,.82),4,.0007)
   }
   if(has('flowers'))for(let j=0;j<7;j++)for(let side of [-1,1]){
     const y=.62+j*.111,x=side*(j%2?.051:.085);
     rod([x,y,-.169],[x+.012,y+.009,-.17],.007,accent,5,.004)
   }
  }
  if(has('checks')){
    for(let j=0;j<5;j++)ring([[1+.074*j,.192+.007*j,.146],[1.013+.074*j,.192+.007*j,.146]],darker,9);
    if(hi)for(let x of [-.103,-.038,.038,.103])rod([x,1,-.146+abs(x)*.169],[x,1.355,-.146+abs(x)*.169],.007,accent)
  }
  if(has('sling')){
    rod([-.15,1.405,-.105],[.156,.98,-.157],.019,ink);
    box(.144,.977,-.113,.175,.164,.131,0x533e36);front(.142,1.017,-.18,.158,.017,accent)
  }
  if(scarf){
   for(const s of [-1,1]){
    const a=s*.121;
    b.quad([a-.042,.862,-.156],[a+.039,.875,-.156],[a+.042,1.361,-.131],[a-.029,1.439,-.086],accent,M);
    front(a,.914,-.16,.071,.018,darker)
   }
   ring([[1.31,.17,.149],[1.39,.192,.151],[1.443,.092,.094]],accent,9)
  }else if(has('jersey')){
   front(0,1.218,-.144,.173,.039,accent);
   for(let j of [-1,1])front(.028*j,1.226,.146,.029,.168,accent)
  }else{
   for(const s of [-1,1]){
     b.quad([0,1.393,-.133],[s*.064,1.335,-.147],[s*.092,1.42,-.092],[s*.052,1.453,-.082],dark(shirt,1.035),M);
     if(student)rod([.083*s,1.422,-.099],[.012*s,1.144,-.159],.0075,accent)
   }
   if(student){
    front(0,1.108,-.161,.07,.094,0xe3edff);front(0,1.139,-.162,.07,.014,accent);
    front(.099,1.288,-.13,.047,.055,accent);
    if(hi){front(-.008,1.108,-.163,.025,.031,tone);front(0,1.08,-.164,.045,.006,ink)}
   }
   if(hi)for(let i=0;i<5;i++)front(0,1.038+i*.067,-.15,.007,.007,darker)
  }
 }
 if(bag){
  if(far)box(0,1.164,.181,.299,.443,.16,ink);
  else{
   ring([[.91,.138,.062,.201],[.974,.176,.105,.217],[1.309,.163,.098,.209],[1.409,.094,.049,.187]],ink,9,0,.61);
   box(0,1.082,.303,.252,.166,.059,0x2e4359);
   front(0,1.129,.335,.237,.011,0x94a3ac);
   front(0,1.22,.309,.091,.037,accent);
   for(let s of [-1,1]){
     rod([.147*s,1.416,-.114],[.138*s,1.061,-.121],.022,ink);
     rod([.147*s,1.416,-.114],[.147*s,1.356,.208],.027,ink)
   }
  }
 }
 parts.push(part(b));
 // Head in neck-local space. The hairline, nose, eyes, brows, ears and
 // glasses turn with the head rather than sliding across the shirt.
 ring(far?[[.001,.047,.071],[.133,.094,.105],[.226,.066,.087]]:
    [[.006,.029+.004*(id%3),.061,-.043,.72],[.036,.052+.006*(id%4),.087,-.018,.88],[.086,.083,.105],
     [.127,.086,.108],[.149,.087,.113],[.207,.082,.101],[.236,.051,.069]],
    tone,hi?18:n,0,.91,hi?(p,a,i)=>{
      p[0]*=1+.048*sin(id*1.624);
      p[1]+=.006*(i-3)/3*cos(id*2.58);
      if(i===3&&cos(a)<-.58)p[2]+=.005*sin(4*a)**2
    }:null);
 ring([[.064,.085,.097,.014],[.139,.095,.12,.012],[.208,.099,.119],[.255,.074,.093,-.014],[.272,.002,.003,-.018]],
    hair,n,0,.93,(p,a,i)=>{
      if(i<2)p[1]+=max(0,-cos(a))*(i?.042:.113)+.009*sin(4*a+id);
      if(i>=2){p[0]+=(i-2)*.008*(id%3-1);p[1]+=(i-2)*.005*((id%4)-2)}
    });
 if(!far){
   rod([0,.112,-.104],[0,.078,-.124],.009,tone,7,.015);
   if(hi){
    for(const s of [-1,1]){
     rod([s*.087,.105,-.009],[s*.094,.071,-.023],.009,dark(tone,.74),5,.004);
     if(has('earrings'))rod([s*.094,.075,-.021],[s*.097,.052,-.025],.003,0xf4ba53,6,.009);
     rod([s*.031,.089,-.103],[s*.056,.095,-.086],.0025,dark(tone,.94),4,.001)
    }
    if(has('beard'))for(let j=-5;j<=5;j++){
     const x=j*.009,z=-.109+.021*(j/5)**2;
     rod([x,.038,z],[x,.01+.02*abs(j/5),z+.014],.004,dark(hair,1+.09*sin(j*45)),4,.002)
    }
   }
   const smile=has('jersey')||has('pony')?.057:.053;
   for(const s of [-1,1]){
     rod([0,.052,-.113],[.021*s,smile,-.105],.0032,0x733f34,5,.0016);
     if(hi)rod([0,.047,-.112],[.019*s,smile-.002,-.106],.0025,0x91513e,5,.001)
   }
   for(let s of [-1,1]){
    const x=s*.034;
    rod([s*.081,.076,0],[s*.083,.128,0],.014,tone);
    front(x,.121,-.107,.027,.008,0xe5d4b7);front(x,.12,-.108,.011,.011,0x2b1f1c);
    rod([.015*s,.14,-.115],[s*.056,.135,-.094],.0037,hair);
    if(hi){
     front(x-.002,.124,-.109,.003,.003,0xfff8e2);
     rod([.017*s,.121,-.109],[.025*s,.127,-.107],.0015,hair);
     rod([.047*s,.126,-.105],[.055*s,.12,-.095],.0015,hair);
     rod([.083*s,.091,-.011],[.089*s,.112,-.008],.006,dark(tone,.75));
     if(has('pony')||has('braid'))rod([.087*s,.078,-.005],[.087*s,.064,-.006],.005,0xe5ac39);
     rod([.022*s,.126,-.109],[.048*s,.126,-.105],.0019,hair);
     rod([.009*s,.076,-.132],[.011*s,.077,-.131],.0026,0x482921)
    }
    if(has('glasses')){
      for(let side of [-1,1]){
       rod([x-.027,.121+side*.018,-.12],[x+.027,.121+side*.018,-.12],.0028,ink);
       rod([x+.027*side,.103,-.12],[x+.027*side,.141,-.12],.0024,ink)
      }
      rod([s*.061,.13,-.12],[s*.089,.132,0],.003,ink)
    }
   }
   if(has('glasses'))rod([-.01,.128,-.121],[.01,.128,-.121],.003,ink);
   if(has('beard')){
    ring([[-.015,.029,.054,-.057],[.035,.071,.096,-.015],[.082,.083,.089]],0x362926,9);
    rod([-.023,.061,-.114],[.023,.061,-.114],.005,0x392e26)
   }
   if(hi&&!has('cap'))for(let j=0;j<8;j++){
     let t=2*pi*j/8;
     const side=id%3-1,cut=id%2?.196:.206;
     rod([.081*sin(t),cut+.011*cos(3*t),.099*cos(t)],[.027*sin(t)+side*.021,.243+id%2*.019,.023*cos(t)],.018,dark(hair,1.07+.12*sin(j)),6,.026);
     if(j<6&&!long){
       const x=(j-2.5)*.026;
       rod([x,.185+.008*sin(j+id),-.119+x*x*4],[x+.024*side,.235+.005*cos(j),-.083],.009,dark(hair,1.2+.1*sin(j)),5,.02)
     }
   }
 }
 if(has('cap')){
  ring([[.164,.107,.13],[.22,.099,.121],[.258,.066,.077],[.267,.01,.009]],accent,9);
  if(!far)box(0,.17,-.129,.164,.012,.112,accent)
 }
 if(has('pony')||has('braid')){
  ring([[has('braid')?-.301:-.192,.04,.038,.173],[.08,.085,.08,.094],[.194,.069,.06,.07]],hair,7);
  if(!far)rod([0,.073,.125],[0,.093,.123],.064,accent,7)
 }
 parts.push(part(b));
 for(const s of [-1,1]){
  const seg=hi?8:5;
  ring(hi?[[-.449,.059,.061],[-.386,.071,.079,0,.81],[-.335,.076,.082],[-.16,.089,.091],[.033,.093,.111]]:
    [[-.433,.067,.063],[.028,.092,.106]],pants,seg);
  parts.push(part(b));
  ring(hi?[[-.391,.052,.064],[-.334,.06,.064,0,.84],[-.264,.063,.074],[-.095,.073,.081],[.018,.072,.071]]:
    [[-.402,.052,.058],[.021,.075,.075]],pants,seg);
  ring([[-.467,.062,.119,-.05],[-.438,.069,.135,-.049],[-.395,.063,.113,-.041],[-.369,.058,.061]],0x20232b,seg,0,.66);
  if(!far){
   ring([[-.467,.064,.129,-.05],[-.451,.067,.134,-.049]],student?0x333039:0xc9bfab,seg,0,.7);
   if(hi)for(let j=0;j<3;j++)rod([-.03,-.386+j*.006,-.125+j*.016],[.03,-.386+j*.006,-.125+j*.016],0.003,0x858782,4)
  }
  parts.push(part(b));
  ring(far?[[-.31,.05,.057],[.041,.083,.079]]:
    [[-.31,.057,.061],[-.251,.069,.066],[-.212,.071,.071],[-.063,.083,.083],[.016,.077,.072],[.06,.027,.038]],
    shirt,seg);
  if(!far)ring([[-.259,.069,.072],[-.238,.073,.074]],has('jersey')?accent:darker,seg);
  parts.push(part(b));
  ring([[-.352,.021,.032,-.017],[-.287,.031,.044],[-.23,.033,.032],[0,.057,.063]],tone,seg);
  if(!far){
   if(long||student)ring([[-.149,.065,.066,0,.83],[-.126,.069,.067],[-.105,.065,.065],[.018,.063,.067]],shirt,seg);
   rod([s*.016,-.255,-.025],[s*.005,-.307,-.052],.013,tone);
   if(hi)for(let j=0;j<4;j++)rod([0,-.317,j*.016-.031],[-s*.011,-.362+abs(j-1)*.005,j*.016-.04],.009,dark(tone,1-.035*j),4);
   if(s===-1&&has('glasses'))ring([[-.225,.037,.044],[-.194,.042,.046]],ink,6);
   if(s===1){
    if(has('book')){box(0,-.318,-.082,.194,.039,.223,accent);box(0,-.313,-.081,.19,.024,.229,0xf3dfb6)}
    if(has('phone')){box(0,-.334,-.038,.083,.163,.019,ink);front(0,-.334,-.049,.071,.14,0x87c6d9)}
    if(has('cup')){rod([0,-.314,-.041],[0,-.207,-.046],.031,0xe6c38f,9,.044);front(0,-.245,-.089,.04,.012,accent)}
   }
  }
  parts.push(part(b))
 }
 const result={parts,size:parts.reduce((sum,v)=>sum+v.p.length/3,0),tags};
 models.set(key,result);return result
}

// Build one appearance at a time between frames, so turning into a busy
// street rarely needs to create multiple high-detail models on the spot.
export function preparePeople(){
 if(!window.requestIdleCallback)return;
 let next=0;
 function prepare(deadline){
   do{
     const id=next%lookCount,lod=[1,0,2][Math.floor(next/lookCount)];
     next++;model(id,lod)
   }while(next<lookCount*3&&deadline.timeRemaining()>5);
   if(next<lookCount*3)window.requestIdleCallback(prepare)
 }
 window.requestIdleCallback(prepare)
}
let mesh,shade,used,feet;
const buffer=(length,n,Type=Float32Array)=>new T.BufferAttribute(new Type(length*n),n,Type!==Float32Array).setUsage(T.DynamicDrawUsage);
function geometry(size,foot=false){
 const g=new T.BufferGeometry(),indices=[];
 for(let j=0;j<size;j+=4)indices.push(j,j+1,j+2,j,j+2,j+3);
 g.setIndex(indices);g.setAttribute('position',buffer(size,3));g.setAttribute('normal',buffer(size,3));g.setAttribute('uv',buffer(size,2,foot?Float32Array:pigment));
 if(!foot)g.setAttribute('tint',buffer(size,3,pigment));
 else for(let j=0;j<size;j+=4)g.attributes.uv.array.set([0,0,1,0,1,1,0,1],j*2);
 g.boundingSphere=new T.Sphere(new T.Vector3(),100);
 return g
}
function init(){
 mesh=new T.Mesh(geometry(65536),surface('folk'));mesh.layers.enable(4);
 shade=shadow(0,0,1,1,.59);shade.geometry.dispose();shade.geometry=geometry(1024,true);
 shade.rotation.x=0;shade.position.y=0;
 mesh.frustumCulled=shade.frustumCulled=false;
 mesh.name='Street crowd';scene.add(mesh,shade)
}
function commit(item,count){
 const g=item.geometry;
 item.visible=count>0;g.setDrawRange(0,count*1.5);
 for(const [name,attr] of Object.entries(g.attributes)){
   if(item===shade&&name!=='position')continue;
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true
 }
}
// All poses use the same indexed quad layout. Stream the visible portion once
// per frame for the main view, rear view and shadows, including on WebGL 2.
function stream(actor,rig,water){
 const a=mesh.geometry.attributes,P=a.position.array,N=a.normal.array;
 if(!software)water=Math.round(255*water);
 for(let j=0;j<actor.parts.length;j++){
  const {p,n,t}=actor.parts[j],m=rig.joints[j].matrixWorld.elements;
  const k=used*3;
  a.tint.array.set(t,k);
  for(let i=0;i<p.length;i+=3){
    let x=p[i],y=p[i+1],z=p[i+2],o=k+i;
    P[o]=m[0]*x+m[4]*y+m[8]*z+m[12];P[o+1]=m[1]*x+m[5]*y+m[9]*z+m[13];P[o+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
    x=n[i];y=n[i+1];z=n[i+2];
    N[o]=m[0]*x+m[4]*y+m[8]*z;N[o+1]=m[1]*x+m[5]*y+m[9]*z;N[o+2]=m[2]*x+m[6]*y+m[10]*z;
    a.uv.array[used*2+1]=water;used++
  }
 }
}
const cull=new T.Frustum(),projection=new T.Matrix4(),person=new T.Sphere(new T.Vector3(),1.14);
export function drawPeople(entries,camera,t,dt,fast,rain,rearView){
 if(!mesh)init();
 cull.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 used=feet=0;
 let close=0,medium=0;
 for(const {rig,w,look,d,job} of entries){
  const p=rig.group.position;
  person.center.copy(p);person.center.y+=.91;
  const near=person.center.distanceToSquared(camera.position);
  // Keep a passer-by between the chase camera and the player from filling
  // the screen. Continue to simulate movement and contacts for culled people.
  if(near<.66||!cull.intersectsSphere(person)&&(!rearView||d>32))continue;
  let lod=(d<8||job&&d<12)&&close<(fast?5:10)?0:d<24&&medium<(fast?14:27)?1:2;
  let avatar=model(look,lod);
  if(used+avatar.size>mesh.geometry.attributes.position.count){
    const prev=mesh.geometry,g=geometry(prev.attributes.position.count*2);
    for(const key in g.attributes)g.attributes[key].array.set(prev.attributes[key].array);
    mesh.geometry=g;prev.dispose()
  }
  if(!lod)close++;else if(lod===1)medium++;
  rig.group.updateMatrixWorld(true);
  const duration=min(2.3,max(dt,t-(w.seenAt??t)));
  w.seenAt=t;w.damp=clamp((w.damp||0)+duration*(rain&&!sheltered(p)?.46:-.061));
  stream(avatar,rig,w.damp);
  if(d<42){
   const v=shade.geometry.attributes.position.array,y=p.y+.019,k=feet*3;
   v[k]=v[k+9]=p.x-.49;v[k+3]=v[k+6]=p.x+.49;
   v[k+1]=v[k+4]=v[k+7]=v[k+10]=y;
   v[k+2]=v[k+5]=p.z+.34;v[k+8]=v[k+11]=p.z-.34;feet+=4
  }
 }
 mesh.geometry.boundingSphere.center.copy(camera.position);
 shade.geometry.boundingSphere.center.copy(camera.position);
 commit(mesh,used);commit(shade,feet)
}
export function gesture(rig,e,t,p){
 const {look,w,x,z,d}=e;
 const tags=looks[look][3],arm=rig.limbs[1],other=rig.limbs[0];
 const phase=t*1.87+look;
 const speak=e.job&&d<8||w.chat>t;
 rig.neck.rotation.y=speak?clamp(angle(Math.atan2(x-p.x,z-p.z)-e.yaw),-.49,.49):.149*sin(phase);
 rig.neck.rotation.x=sin(phase*1.3)*.028+(tags.includes('phone')?.19:0);
 if(e.pair){
   const side=e.pair;
   rig.neck.rotation.y=side*(.25+.27*sin(t*1.31+e.delay));
   if(e.bench){
    rig.body.position.y=-.344;rig.body.rotation.x=.035;
    for(const a of rig.limbs){
     a.thigh.rotation.x=1.52;a.calf.rotation.x=-1.49;
     a.arm.rotation.x=.28;a.forearm.rotation.x=.93
    }
   }else if(!e.idle){
    const a=side===1?other:arm;
    a.arm.rotation.z=-side*.164;a.arm.rotation.x=.09+.092*sin(e.phase);
    a.forearm.rotation.x=.14;a.forearm.rotation.z=0
   }
   return
 }
 if(e.bowl!==undefined){
   other.arm.rotation.x=.26+e.bowl*5.74;
   other.forearm.rotation.x=.19;
   rig.body.rotation.z=-.23*sin(e.bowl*pi);
   return
 }
 if(e.run||e.fighter||!e.idle&&e.uniform)return;
 if(tags.includes('book')||tags.includes('phone')){
  arm.arm.rotation.x=.29;arm.forearm.rotation.x=tags.includes('phone')?1.82:1.15;arm.forearm.rotation.z=-.41
 }
 if(tags.includes('cup')){
  const sip=max(0,sin(t*1.68+look));
  arm.arm.rotation.x=.22+.45*sip;arm.forearm.rotation.x=1.15+1.24*sip;arm.forearm.rotation.z=-.38
 }
 if(speak||e.wave){
   other.arm.rotation.z=-.61;other.arm.rotation.x=.87;
   other.forearm.rotation.x=1.91;other.forearm.rotation.z=.3*sin(t*7.5)
 }
}
