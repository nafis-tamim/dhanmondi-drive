import {cityX,dcZ,marketZ} from './streets.js';
import {pi,tau,cos,sin,white,Batch,texture,paint,scene} from './render.js';
export const products=[
 ['মামার চা','রঙ চা',10,'Two minutes of extra sprint speed',0xa11d23],
 ['ঝালমুড়ি','ঝালমুড়ি',25,'Refill your sprint boost',0x127354],
 ['ফুচকা ঘর','ফুচকা',45,'Double the snack boost',0xe35b18],
 ['বই মেলা','বই',50,'Keep a book and earn 50 aura',0x15618a],
 ['ফ্যাশন হাউস','হুডি',180,'Wear or remove a maroon hoodie',0x722036],
 ['জুতা বাজার','স্নিকার্স',120,'Switch between trainers and uniform shoes',0x15483c],
 ['চশমা ঘর','সানগ্লাস',90,'Put on or take off sunglasses',0x16203b]
];
export const stalls=[
 [0,-14.84,-5.54],[1,-14.95,5.42],[2,-14.75,9.25],
 [3,-14.92,110.3],[4,-14.97,114.3],[5,-14.85,118],[6,-14.83,121.7],
 [0,-14.84,126],[1,-14.9,130.1],[2,-14.9,134],
 [4,-14.87,712],[5,-14.84,715.55],[3,-14.82,719.2],[0,-14.81,722.68],
 [1,-14.82,737],[6,-14.88,740.5],[2,-14.79,744],
 [0,-14.8,412],[2,-14.81,429.2]
].map(([id,x,z],i)=>i<3?{id,x:cityX-z,z:x,a:0}:
 {id,x,z:z>600?marketZ+z-730:z>400?dcZ+z-421:z,a:pi/2});
export function shopNear(p){
 let result=null,best=3.4;
 for(const q of stalls){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<best){result=q;best=d}}
 return result
}
const shade=0x242b28,steel=0x878885,wood=0x7e4228;
function drawStall(b,id){
 const [title,label,price,desc,paintCol]=products[id],snack=id<3;
 const w=snack?1.95:2.55;
 const line=(a,d,r,c,m='trim',n=7,t=r)=>b.rod(a,d,r,c,m,n,t);
 for(let i of [-1,1]){
  for(let side of [-1,1]){
   let z=side*.383,x=i*.725;
   line([x,.159,z],[x,.955,z],.03,shade);
   for(let j=0;j<14;j++){
    let p=a=>[x+.222*cos(a),.332+.222*sin(a),z];
    line(p(j*tau/14),p((j+1)*tau/14),.023,0x282728);
    if(j%2===0)line([x,.33,z],p(j*tau/14),.006,steel)
   }
  }
  line([i*(w*.5-.07),.85,-.36],[i*(w*.5-.07),2.45,-.36],.035,0xcdad7d);
  b.box(i*.725,.792,.01,.055,.49,1.03,wood)
 }
 b.box(0,.719,0,w-.091,.5,.876,paintCol);
 b.box(0,.965,0,w,.079,1.002,0xdea670);
 for(let i of [-1,1])b.box(0,.72,.443*i,w-.105,.306,.022,0x1f3630);
 let a=id/8,h=1/8;
 const sign=(y,width,height,z)=>b.wall(0,y,z,width,height,white,'bazaar',[.005,1-a-h+.001,.995,1-a-.001]);
 sign(.728,w-.126,.298,.464);sign(2.23,w+.058,.381,.56);
 b.box(0,2.17,.526,w+.066,.31,.055,paintCol);
 for(let i=0;i<12;i++){
  const col=i%2?paintCol:0xffedd1,x=(i-5.5)*(w+.32)/12;
  b.box(x,2.495,0,(w+.325)/12,.06,1.59,col);
  b.box(x,2.41,.761,(w+.33)/12,.184,.047,col)
 }
 b.box(0,2.004,.334,w*.685,.027,.05,0xffed96,'glow');
 const colors=[0xebb02b,0xb62126,0x20828a,0xeee4c7,0x223445,0x983456];
 if(id===0){
  // Brass kettle, burner, handles, glass cups and stacks of biscuit jars.
  b.box(-.46,1.071,0,.5,.135,.38,0x413332);
  line([-.46,1.139,0],[-.46,1.172,0],.14,0xf27533,'glow');
  line([-.46,1.171,0],[-.46,1.345,0],.156,0xc5b39b,'metal',14,.19);
  line([-.46,1.34,0],[-.46,1.429,0],.19,0xa8834b,'metal',14,.092);
  line([-.46,1.431,0],[-.46,1.47,0],.045,shade);
  line([-.577,1.27,0],[-.779,1.455,0],.057,0xc9ae85,'metal',9,.033);
  for(let j=0;j<9;j++){
   let q=i=>[-.46+cos(i*pi/9)*.197,1.318+sin(i*pi/9)*.29,.002];
   line(q(j),q(j+1),.014,shade)
  }
  for(let j=0;j<5;j++){
   const x=-.112+j*.146;
   line([x,1.023,.356],[x,1.143,.356],.041,0xaf6341,'glass',10,.061);
   line([x,1.141,.356],[x,1.15,.356],.063,white);
  }
  b.box(.482,.32,.796,.16,.38,.149,wood);
  b.box(-.432,.32,.796,.16,.38,.149,wood);b.box(.036,.534,.796,1.45,.073,.223,wood)
 }
 if(snack){
  for(let i=0;i<(id?6:3);i++){
    let x=.726-i*.264;
    line([x,1.005,-.18],[x,1.332,-.18],.108,i%2?0xeabe75:0xd18b44,'metal',10);
    for(let j=0;j<6;j++)line([x,1.016+j*.047,-.18],[x,1.023+j*.047,-.18],.109,0xceb389);
    line([x,1.334,-.18],[x,1.368,-.18],.116,colors[i]);
  }
  if(id){
   line([0,1.002,.231],[0,1.127,.231],.21,steel,'metal',12,.25);
   for(let i=0;i<57;i++){
    let x=.703*cos(i*1.612)*Math.sqrt(i/57),z=.221+.16*sin(i*1.67);
    line([x,1.037+.016*(i%3),z],[x,1.139+.01*(i%5),z],.063,i%5?id===1?0xffd784:0xd88528:0x619341,'base',6,.051)
   }
  }
 }else if(id===3){
  for(let i=-3;i<=3;i++)for(let j=0;j<4+(i+4)%4;j++){
   let y=1.043+j*.056,x=i*.335;
   b.box(x,y,.155,.29,.058,.41,colors[(i+j+5)%6]);b.box(x,y,.361,.255,.038,.008,0xe7d5ba)
  }
  for(let i=-3;i<=3;i++)b.box(i*.31,1.551,-.295,.279,.427,.066,colors[i+3===6?0:i+3])
 }else if(id===4){
  b.box(0,1.946,-.15,2.536,.044,.054,shade);
  for(let i=-2;i<=2;i++){
   const c=colors[i+3];
   b.box(i*.486,1.544,-.16,.345,.55,.081,c);
   for(let d of [-1,1])line([i*.486+.14*d,1.785,-.17],[i*.486+.198*d,1.49,-.15],.072,c);
   b.box(i*.486,1.802,-.114,.126,.093,.031,0xdbbd9b);
   b.box(i*.486,1.23,.152,.45,.427,.35,colors[2-i])
  }
 }else{
  for(let j=0;j<3;j++){
   const y=1.03+j*.285;
   b.box(0,y,.024,2.4,.035,.573,wood);
   for(let k=-3;k<4;k++){
    let x=.309*k;
    if(id===5){
     b.box(x,y+.089,.025,.196,.138,.344,colors[(j+k+4)%6]);
     b.box(x,y+.038,.054,.212,.041,.41,white);
     b.box(x,y+.113,.193,.14,.034,.08,0x2c3138)
    }else{
     b.box(x,y+.122,.122,.29,.017,.028,0xc7a456);
     for(let s of [-1,1])b.rod([x+s*.066,y+.089,.103],[x+s*.066,y+.089,.144],.059,0x152334,'glass',8)
    }
   }
  }
 }
}
export function bazaar(block,finish){
 texture('bazaar',paint(1024,1024,g=>{
  for(let [i,row] of products.entries()){
   const [title,,,,color]=row;
   g.fillStyle='#'+color.toString(16).padStart(6,'0');g.fillRect(0,i*128,1024,128);
   g.fillStyle='#fff3bb';g.fillRect(0,i*128+3,1024,5);g.fillRect(0,i*128+119,1024,5);
   g.font='bold 95px BN';g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';g.fillText(title,512,i*128+70,951)
  }
 }));
 const batches={};
 for(const {x,z,id,a} of stalls){
   let bucket=Math.round(z/88),b=batches[bucket]??=new Batch();
   b.frame(x,z,a);drawStall(b,id);b.frame();
   block(x,z,1.12,id<3?1.95:2.56,false,true,a-pi/2)
 }
 for(let [i,b] of Object.entries(batches))finish(b,-14,i*88,false)
}

