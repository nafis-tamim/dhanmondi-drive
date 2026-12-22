import {texture,paint,pi,tau,sin,cos,white} from './render.js';

// Independent seed so adding detail never changes bus routes or street population.
let seed=41753;
const jitter=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function patina(g,w,h){
 const pixels=g.getImageData(0,0,w,h);
 if(!pixels)return;
 const a=pixels.data;
 for(let i=0;i<a.length;i+=4){
   const v=(jitter()+jitter()-1)*29;
   for(let j=i;j<i+3;j++)a[j]+=v
 }
 g.putImageData(pixels,0,0)
}
export function paving(g,w,h,brightness){
 g.fillStyle='#514e47';g.fillRect(0,0,w,h);
 const tile=w/8;
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let x=j*tile,y=i*tile,v=brightness[i*6+j%6]+jitter()*5;
   g.save();g.translate(x,y);
   g.fillStyle='#635e56';g.fillRect(1,1,tile-2,tile-2);
   g.fillStyle='hsl(26,12%,'+v+'%)';g.fillRect(2,2,tile-4,tile-4);
   g.fillStyle='#f9f3d458';g.fillRect(2,2,tile-4,2);g.fillRect(2,2,1.6,tile-4);
   g.strokeStyle='#64504375';g.lineWidth=1.9;
   for(let r=22;r<tile;r+=18){
      g.beginPath();g.arc(i%2?tile:0,j%2?0:tile,r,0,tau);g.stroke()
   }
   if(jitter()<.22){
     g.beginPath();g.moveTo(0,20);let a=20;
     for(let n=1;n<12;n++){a+=jitter()*19-6;g.lineTo(n*10,a)}
     g.strokeStyle='#36302b9e';g.lineWidth=1.6;g.stroke()
   }
   for(let n=0;n<105;n++){
     g.fillStyle=jitter()<.5?'#4f423633':'#efe6c937';g.fillRect(jitter()*tile,jitter()*tile,jitter()*4,1.7)
   }
   g.restore()
 }
 patina(g,w,h)
}
export function campusArt(){
 texture('notice',paint(768,512,(g,w,h)=>{
   g.fillStyle='#f6f1df';g.fillRect(0,0,w,h);
   for(let i=0;i<3;i++){
     g.save();g.translate(i*256,0);
     g.fillStyle=['#204272','#a63824','#21604d'][i];g.fillRect(8,12,240,79);
     g.font='bold 32px BN';g.textAlign='center';g.fillStyle='#fff9ea';
     g.fillText(['বিজ্ঞপ্তি','পরীক্ষা','ক্লাব মেলা'][i],128,62,211);
     g.fillStyle='#363634';g.font='bold 24px BN';g.fillText('ঢাকা সিটি কলেজ',128,128,215);
     for(let y=158;y<443;y+=16){
       g.fillStyle=y%5?'#55504a':'#706958';
       for(let x=17;x<220;){let d=5+jitter()*19;g.fillRect(x,y,d,4);x+=d+4}
     }
     g.fillStyle='#163867';g.fillRect(122,469,117,4);g.restore()
   }
   patina(g,w,h)
 }))
}
function fern(b,x,z,n){
 const r=.21;
 b.rod([x,.116,z],[x,.532,z],.146,0xa24f32,'base',14,r);
 b.rod([x,.468,z],[x,.539,z],.23,0xc66c48,'base',16,.226);
 b.rod([x,.54,z],[x,.545,z],.19,0x47312a,'base',14);
 for(let i=0;i<n;i++){
   const a=i*2.3999,d=.17+jitter()*.33,h=.32+jitter()*.69;
   const c=[0x356435,0x457036,0x71953e,0x284d32,0x658f42][i%5];
   let pos=(t,k)=>[x+cos(a)*d*t*t+sin(a)*k,.544+h*(t*1.84-t*t*1.066),z+sin(a)*d*t*t-cos(a)*k];
   for(let j=0;j<4;j++){
     let t=j/4,u=t+.25,l=sin(pi*t)*.06,r=sin(pi*u)*.06;
     b.quad(pos(t,-l),pos(u,-r),pos(u,r),pos(t,l),c,'trim')
   }
 }
}
export function portico(b){
 // The passage stays open along the actual walkable indoor route.
 for(let s of [-1,1]){
   const x=s*3.68;
   b.box(x,2.27,1.321,.56,2.9,.045,0xc4b8a0);
   b.box(x,2.28,1.35,.416,2.841,.023,0xe4dfcc);
   for(let y of [.86,.959,3.654,3.78])b.box(x,y,1.33,.759,.046,.136,0x837a64,'metal');
   for(let y of [1.3,2.13,3.13]){
     b.box(4.04*s,y,.708,.113,.24,.067,0x667177,'metal');
     b.rod([4.08*s,y-.196,.742],[4.08*s,y+.197,.742],.037,0x444c4c,'metal',9)
   }
   b.box(s*5.454,2.235,.645,2.22,2.22,.037,0x465561,'metal');
   for(let y of [1.245,3.24])for(let k of [-1,1])b.rod([5.43*s+.981*k,y,.662],[5.43*s+.981*k,y,.698],.023,0x414140,'metal');
   b.box(s*3.684,3.015,1.416,.241,.529,.127,0x2d3535,'trim');
   b.box(s*3.684,3.016,1.485,.177,.428,.048,0xffe8b5,'glow');
   for(let j=-2;j<=2;j++)b.box(x,3.016+j*.09,1.52,.226,.018,.03,slate,'metal');
   fern(b,s*3.926,1.927,31);fern(b,s*4.504,1.68,21);
   b.box(s*3.352,1.112,-6.61,.091,.088,13.874,0x274050);
   b.box(s*3.3,3.91,-6.81,.289,.16,14.08,0xa2a89d);
   for(let j=0;j<4;j++){
     let z=-1.85-j*3.4;
     b.box(s*3.3,2.139,z,.129,1.52,2.306,0x274568);
     for(let i=-1;i<=1;i++){
       b.frame(-17.7+z+i*.737,-s*3.201,s===1?0:pi);
       // Boards sit on the two walls facing the centre aisle.
       b.wall(0,2.15,0,.646,1.173,white,'notice',[(i+1)/3,.001,(i+2)/3,.999])
     }
     b.frame(-17.7,0,pi/2);
     b.box(s*1.821,4.035,z,1.549,.106,.307,0x565956,'trim')
   }
   for(let j=0;j<7;j++){
     let z=.013-j*2.12;
     b.box(s*3.32,2.01,z,.147,3.957,.095,0xd1c8b4);
     b.box(s*3.32,.527,z,.154,.874,.108,0x344655);
     b.box(s*3.32,1.47,z,.172,.324,.34,0x2c4044)
   }
   for(let j=0;j<9;j++)b.box(s*(4.97+j*.262),4.981,1.802,.068,1.467,.046,0xc4bda9);
   b.box(s*4.67,5.005,1.827,.071,1.593,.063,0xb19c72,'metal');
   b.box(s*5.359,6.478,1.661,.046,1.08,.078,0x9a885b,'metal');
   for(let j=-2;j<=2;j++){
    b.box(s*(6.112+j*.363),4.095,1.26,.046,.167,1.399,0x5a4d3f);
    b.box(s*(6.112+j*.363),4.159,2.071,.029,.116,.035,0x938460)
   }
 }
 for(let y of [4.212,5.782,6.011,7.013])b.box(0,y,y>5.9?1.699:1.841,y>5.9?10.72:14.827,.033,.053,0xb39968,'metal');
 // Drain grooves and dark granite borders inside the canopy.
 for(let x of [-3.04,-2.898,2.898,3.04])b.flat(x,.134,-6.1,.06,14.7,0x395251,'mark');
 for(let z of [1.25,1.42])b.flat(0,.134,z,6.19,.052,0x5a5e56,'mark');
 for(let j=0;j<7;j++)b.box(0,4.016,.532-j*2.113,6.58,.089,.097,0xc2c5bc);
}
const slate=0x2c3939;
export function curbDetails(b,w,side,lo,len,major){
 if(!major||len<7)return;
 // Drain covers, circular iron manholes and discarded paper near the kerb.
 const x=side*(w-.577);
 for(let z=lo+4;z<lo+len-1;z+=21.77){
   b.flat(x,.022,z,.649,1.036,0x252a2d,'mark');
   for(let j=-5;j<=5;j++)b.flat(x,.025,z+j*.085,.575,.039,0x666867,'mark');
   b.flat(x,.025,z,.051,.998,0x454745,'mark');
   for(let j=0;j<5;j++){
     const t=z-1+jitter()*2.7;
     b.flat(side*(w+.46+jitter()*.83),.12,t,.055+jitter()*.106,.083+jitter()*.15,[0xb7a265,0xe2d6b8,0xa76948,0xcac3b3,0xffffff][j],'mark')
   }
 }
 const z=lo+len*.35,p=side*(w-2.65);
 for(let [r,y,c] of [[.362,.016,0x292927],[.325,.017,0x595855],[.302,.018,0x414243]]){
   for(let j=0;j<16;j++){
    let a=j*pi/8,d=a+pi/8;
    b.quad([p,y,z],[p+sin(a)*r,y,z+cos(a)*r],[p+sin(d)*r,y,z+cos(d)*r],[p,y,z],c,'mark')
   }
 }
 for(let j=-3;j<=3;j++)b.flat(p,.019,z+j*.07,.479-.027*Math.abs(j),.012,0x696960,'mark')
}
