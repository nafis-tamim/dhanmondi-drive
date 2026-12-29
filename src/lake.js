import {T,scene,Batch,pi,tau,cos,sin,abs,clamp,white,shadow,software,parkHidden,surface,compactGraphics} from './render.js';
import {loft} from './sculpt.js';
import {berth,dock,level,sampleWater,nearLake,banks} from './water.js';
import {coast} from './streets.js';

const snow=0xf7f4e6,blue=0x0486c2,deep=0x054f82,navy=0x143754,steel=0x9aadb2,black=0x151b23;
function tube(b,path,r,c,m='metal',n=7){
 for(let i=1;i<path.length;i++)b.rod(path[i-1],path[i],r,c,m,n,r,false)
}
function swan(b){
 // Feather vanes, tapered neck, cheek patches and a two-piece bill.
 const body=[[.54,.093,.21,-1.08],[.62,.201,.39,-1.05],[.763,.235,.478,-1.017],
   [.894,.191,.409,-1.047],[.971,.129,.227,-1.218],[1.055,.089,.108,-1.368],
   [1.18,.081,.09,-1.374],[1.33,.075,.08,-1.349],[1.46,.077,.083,-1.355],
   [1.565,.096,.112,-1.396],[1.61,.109,.169,-1.493],[1.674,.119,.191,-1.503],
   [1.741,.107,.148,-1.487],[1.791,.061,.086,-1.482],[1.806,.004,.01,-1.485]];
 loft(b,body,snow,'paint',24);
 for(const i of [-1,1]){
   b.rod([i*.094,1.693,-1.548],[i*.118,1.693,-1.548],.043,0x181717,'trim',14,.028);
   b.rod([i*.119,1.704,-1.552],[i*.121,1.704,-1.552],.007,white,'glow',8);
   tube(b,[[i*.080,1.732,-1.553],[i*.069,1.706,-1.635],[i*.052,1.674,-1.664]],.009,black,'trim');
   for(let j=0;j<10;j++){
    const f=j/9,x=i*(.18+.042*sin(f*pi));
    const start=[x,.669+.068*f,-1.278+.098*f],tip=[x*1.11,.787+.422*f,-.449-.076*f];
    const mid=[x*1.18,.772+.139*f,-.807];
    b.rod(start,mid,.028,0xd9e3e1,'paint',8,.061);
    b.rod(mid,tip,.061,snow,'paint',8,.005);
    tube(b,[[start[0]+i*.024,start[1],start[2]],[mid[0]+i*.059,mid[1],mid[2]],[tip[0]+i*.007,tip[1],tip[2]]],.004,0x445563,'trim',4)
   }
 }
 b.rod([0,1.657,-1.603],[0,1.634,-1.844],.076,0xffac0d,'paint',13,.039);
 b.rod([0,1.634,-1.844],[0,1.648,-1.898],.039,0xe38706,'paint',12,.012);
 for(let i of [-1,1])tube(b,[[.057*i,1.627,-1.681],[.037*i,1.625,-1.842],[0,1.64,-1.899]],.004,black,'trim',5)
}
export let goose;
function makeBoat(){
 const group=parkHidden(new T.Group()),bodyModel=new T.Group(),b=new Batch();
 group.add(bodyModel);scene.add(group);group.name='Dhanmondi • Swan 01';
 const sections=[[-2.16,.034,.064],[-2.04,.364,.036],[-1.84,.563,.009],[-1.49,.716,0],[-.92,.853,0],[-.55,.9,0],[1.22,.9,.012],[1.84,.842,.025],[1.991,.742,.027]];
 const section=([z,w,h],i)=>[
  [0,-.152,z],[i*.65*w,-.085,z],[i*w*.894,.198,z],[i*w,.366+h,z],[i*w,.418+h,z],
  [i*w,.452+h,z],[i*w*.973,.56+h,z],[i*w*.81,.59+h,z],[i*w*.81,.218,z],[0,.218,z]];
 for(const i of [-1,1]){
  let prev;
  for(const s of sections){
   let row=section(s,i);
   if(prev)for(let j=0;j<9;j++)b.quad(prev[j],row[j],row[j+1],prev[j+1],[navy,snow,snow,blue,snow,blue,blue,deep,deep][j],'paint');
   prev=row
  }
  b.box(.793*i,.598,.71,.163,.155,2.29,blue,'paint');
  b.box(i*.807,.761,1.197,.121,.295,1.16,blue,'paint');
  for(const z of [-.53,1.79]){
    b.rod([.828*i,.551,z],[.825*i,2.01,z+.098],.026,steel,'metal',9);
    b.rod([.826*i,.577,z],[.826*i,.728,z],.043,0xa45333,'metal',9)
  }
  tube(b,[[0,.649,-2.1],[i*.621,.655,-1.774],[i*.809,.66,-1.18],[i*.824,.66,-.53]],.018,steel);
  tube(b,[[i*.822,.603,-1.43],[i*.825,1.99,-.44],[i*.825,1.998,1.898]],.017,steel);
  for(const z of [.3,1.275]){
    b.box(i*.418,.566,z,.737,.216,.506,blue,'paint');
    b.box(i*.419,.842,z+.215,.741,.626,.126,deep,'paint');
    b.box(i*.411,1.152,z+.214,.748,.065,.146,blue,'paint');
    for(let j=-2;j<=2;j++)b.box(i*.411+.115*j,.914,z+.147,.012,.391,.01,0x0f79ac,'paint')
  }
 }
 for(let j=1;j<sections.length;j++){
  const [z,w,h]=sections[j-1],[Z,W,H]=sections[j];
  if(Z<=-.55)b.quad([-w,.56+h,z],[w,.56+h,z],[W,.56+H,Z],[-W,.56+H,Z],blue,'paint')
 }
 b.box(0,.265,1.978,1.49,.515,.042,snow,'paint');
 // Transom step, grab bar, reflective strips and a small rudder.
 for(const side of [-1,1]){
   b.box(side*.61,.314,2.003,.181,.057,.011,0xff7b45,'glow');
   b.rod([side*.36,.244,1.998],[side*.36,.244,2.095],.024,steel,'metal',7)
 }
 b.box(0,.257,2.072,.86,.046,.146,deep,'paint');
 b.rod([-.44,.263,2.141],[.44,.263,2.141],.014,steel,'metal',7);
 b.box(0,-.015,2.031,.061,.414,.157,navy,'paint');
 b.box(0,.594,1.942,1.521,.163,.094,blue,'paint');
 b.box(0,.69,.32,.085,.208,.552,deep,'paint');
 for(let j=-10;j<10;j++){
  const at=(k,z)=>[k*.096,2.183-.166*(k/10)**2+.014*cos(z*5),z];
  for(let k=0;k<6;k++){
    const z=-.592+k*.439;
    b.quad(at(j,z),at(j+1,z),at(j+1,z+.439),at(j,z+.439),j%5?0x13476d:0x1a547c,'weave')
  }
  for(const z of [-.592,2.042]){
    b.rod(at(j,z),at(j+1,z),.022,0xd3b163,'trim',5);
    b.rod(at(j,z),at(j+1,z),.014,snow,'trim',6)
  }
 }
 for(const s of [-1,1])b.box(.951*s,1.989,.723,.039,.073,2.634,navy,'weave');
 swan(b);b.build(bodyModel);
 const crank=new Batch();
 for(let s of [-1,1]){
  crank.rod([s*.083,0,0],[s*.121,.133*s,0],.018,steel);
  crank.box(s*.144,.133*s,0,.14,.034,.085,black,'trim')
 }
 const pedals=crank.build(bodyModel);pedals.position.set(-.391,.393,-.274);
 goose={x:berth.x,z:berth.z,yaw:0,len:4.16,width:1.8,eye:1.43,offset:.342,seat:-.39,type:5,hp:100,
  name:'Swan pedal boat',model:{group,bodyModel,pedals,doors:[],tires:[],doorZ:0}};
 group.position.set(goose.x,level,goose.z);
 return goose
}
export function boat(){return goose||makeBoat()}
export function dockside(p,t,using){
 if(!nearLake(p)&&!goose)return;
 const v=boat(),g=v.model.group;
 g.visible=nearLake(p)&&Math.hypot(v.x-p.x,v.z-p.z)<148;
 if(using||!g.visible)return;
 g.position.set(v.x,sampleWater(v.x,v.z,t),v.z);
 v.model.bodyModel.rotation.set(.011*sin(1.35*t),0,.021*sin(t*.94))
}

function timberPier(b){
 b.frame(dock.x,0);
 for(let k=0;k<77;k++){
  b.box(0,.224,-20.55-.226*k,3.38,.184,.217,[0x986745,0x86563b,0x9e714e,0xab7852][k%4]);
  for(const s of [-1,1])b.flat(1.42*s,.318,-20.55-.226*k,.035,.038,0x434339)
 }
 for(const i of [-1,1])for(let z=-21.93;z>=-38;z-=2.64){
  b.rod([1.59*i,-.09,z],[1.59*i,.94,z],.09,0x514334,'base',8);
  b.rod([1.59*i,.87,z],[1.59*i,1,z],.099,0xd6d4c8,'trim',8);
  if((i<0||z>-29)&&z> -35)tube(b,[[1.59*i,.82,z],[1.59*i,.61,z-1.32],[1.59*i,.82,z-2.64]],.023,0xccb987,'base')
 }
 for(const s of [-1,1]){
  b.rod([1.46*s,.28,-24.69],[1.46*s,3.35,-24.69],.059,navy);
  b.box(1.46*s,3.16,-24.69,.23,.265,.23,0xffd989,'glow')
 }
 b.box(0,2.69,-24.69,3.274,.657,.085,deep,'paint');
 b.frame()
}

// Draw only nearby water tiles. The compatibility path animates the same
// grid on the CPU. WebGL uses the analytic vertex displacement.
export function lakeMeshes(sign){
 for(let j=1;j<coast.length;j++){
  const start=coast[j-1][0],end=coast[j][0];
  if(start===-24)continue;
  // Neighbouring wave cells share their vertices. No JS arrays of
  // repeated corners, colours or normals are built at startup.
  const step=software?3.22:compactGraphics?1.14:.77;
  const n=Math.ceil((end-start)/step);
  const w=Math.ceil(Math.max(coast[j][2]-coast[j][1],coast[j-1][2]-coast[j-1][1])/step);
  const grid=new T.PlaneGeometry(1,1,w,n),a=grid.attributes;
  const tint=new Float32Array(a.position.count*3);tint.fill(1);
  grid.setAttribute('tint',new T.BufferAttribute(tint,3));
  for(let i=0;i<=n;i++){
    const z=start+(end-start)*(i/n),[l,r]=banks(z);
    for(let k=0;k<=w;k++){
     let idx=i*(w+1)+k;
     a.position.setXYZ(idx,l+(r-l)*k/w,level,z);a.normal.setXYZ(idx,0,1,0)
    }
  }
  grid.computeBoundingSphere();grid.boundingSphere.radius+=.19;
  const tile=parkHidden(new T.Mesh(grid,surface('lake')));
  tile.layers.set(3);tile.visible=false;scene.add(tile);
  tiles.push({tile,z:(start+end)*.5})
 }
 const b=new Batch();timberPier(b);
 b.frame(dock.x,-24.639);sign(b,20,0,2.69,.001,3.13,.56);
 b.frame(dock.x,-24.741,pi);sign(b,20,0,2.69,.001,3.13,.56);
 dockGroup=parkHidden(b.build(scene,true));
 reeds()
}
let dockGroup,grove;
const tiles=[];
function reeds(){
 // Generate clumps once and instance the geometry along both banks.
 const plant=new Batch();
 for(let j=0;j<7;j++){
   const x=sin(j*2.4),z=cos(j*2.4),h=.44+.36*sin(j*.94)**2;
   plant.quad([x*.07-.04,0,z*.07],[x*.07+.04,0,z*.07],[x*.3+.016,h*.67,z*.3],[x*.3-.024,h*.67,z*.3],0x467341);
   plant.quad([x*.3-.024,h*.67,z*.3],[x*.3+.016,h*.67,z*.3],[x*.49,h,z*.49],[x*.49,h,z*.49],0x86a947);
   if(j%3===0)plant.rod([x*.18,0,z*.18],[x*.21,h+.21,z*.21],.017,0xb98537,'base',4,.031)
 }
 let seed=4851;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const positions=[];
 for(let z=-451;z<199;z+=1.46){
   if(z>-27&&z<15)continue;
   for(const s of [-1,1]){
    if(rng()<.28)continue;
    const x=banks(z)[s<0?0:1]-s*rng()*.62;
    positions.push([x,z,rng()*tau,.55+rng()*.94])
   }
 }
 const source=plant.build(null).children[0];
 grove=parkHidden(new T.Group());scene.add(grove);
 const m=new T.Matrix4();
 for(let j=0;j<positions.length;j+=90){
   const patch=positions.slice(j,j+90);
   if(software){
     const b=new Batch();
     for(let [x,z,a,h] of patch){
       b.frame(x,z,a);
       for(let k=-1;k<=1;k++)b.quad([-.068,.08,0],[.065,.08,0],[.3*k,h*.63,.053],[.3*k,h*.63,.053],0x557d4c)
     }
     b.build(grove);
   }else{
     const clump=new T.InstancedMesh(source.geometry,source.material,patch.length);
     patch.forEach(([x,z,a,h],i)=>{
       m.makeRotationY(a).scale(new T.Vector3(h,h,h));m.setPosition(x,.026,z);clump.setMatrixAt(i,m)
     });
     clump.name='Reeds';clump.computeBoundingSphere();grove.add(clump)
   }
 }
}
export function lakeView(p,fast,t){
 const near=nearLake(p);
 dockGroup.visible=near&&abs(p.z+30)<180;
 grove.visible=near;
 for(const {tile,z} of tiles){
   tile.visible=near&&abs(p.z-z)<(fast?130:211);
   if(software&&tile.visible){
     const buf=tile.geometry.attributes.position;
     for(let i=0;i<buf.count;i++)buf.setY(i,sampleWater(buf.getX(i),buf.getZ(i),t));
   }
 }
}
