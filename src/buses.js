import {T, V, scene, pi, tau, cos, sin, Batch, dark, white, shadow, paint, texture} from './render.js';
import {crest} from './landmarks.js';
import {wheel} from './vehicles.js';

export const fleet=[
 {name:'City College',long:'Dhaka City College',bn:'ঢাকা সিটি কলেজ',route:'ছাত্রছাত্রী পরিবহন',line:'CAMPUS SHUTTLE',primary:'#131518',secondary:'#9e3042',base:'#191b20',plate:'১১-১৯৫৭',code:'DCC  •  01',stops:[4,1,0],speed:20.4,acc:4.08},
 {name:'Romjan',long:'Romjan',bn:'রমজান',route:'মোহাম্মদপুর  •  সায়েন্স ল্যাব',line:'ROMJAN PARIBAHAN',primary:'#1f456c',secondary:'#cf2823',base:'#f9e9bd',plate:'১২-৩১৫৮',code:'RJ  •  02',stops:[5,3,0],speed:22.1,acc:4.35},
 {name:'Midline',long:'Midline',bn:'মিডলাইন',route:'মোহাম্মদপুর  •  খিলগাঁও',line:'MIDLINE EXPRESS',primary:'#115486',secondary:'#e14d33',base:'#eae8db',plate:'১৪-৪০২৬',code:'ML  •  03',stops:[5,9,0],speed:21.4,acc:4.22},
 {name:'Dhaka College',long:'Dhaka College',bn:'ঢাকা কলেজ',route:'ঢাকা কলেজ  •  রূপসা',line:'DHAKA COLLEGE',primary:'#145332',secondary:'#ad2426',base:'#eeeae2',plate:'১১-০৫৫৩',code:'DC  •  04',stops:[8,5,3],speed:21,acc:4.6},
 {name:'Bikash',long:'Bikash',bn:'বিকাশ',route:'আজিমপুর  •  মিরপুর',line:'BIKASH',primary:'#15357b',secondary:'#ce3327',base:'#e9edf1',plate:'১২-৫৬১৯',code:'BK  •  05',stops:[5,3,8],speed:22,acc:4.6},
 {name:'Thikana',long:'Thikana',bn:'ঠিকানা',route:'নিউ মার্কেট  •  সায়েন্স ল্যাব',line:'THIKANA',primary:'#952527',secondary:'#ecaf2c',base:'#eee3bc',plate:'১৩-৬৭১৬',code:'TK  •  06',stops:[3,2,5],speed:22,acc:4.8},
 {name:'Mirpur Link',long:'Mirpur Link',bn:'মিরপুর লিংক',route:'মিরপুর  •  ফার্মগেট  •  শাহবাগ',line:'MIRPUR LINK',primary:'#165c64',secondary:'#f18d2a',base:'#fbf8e8',plate:'১৩-৭০৭৮',code:'ML  •  07',stops:[5,9,10],speed:21,acc:4.6}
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
   // Painted side panels. Windows, bodywork, shadow under the rub rail and
   // surface wear are separate layers, so letters stay legible on both sides.
   const stripe=(points,width,color)=>{
    g.beginPath();for(let [x,y] of points)g.lineTo(x,y);
    g.lineWidth=width;g.strokeStyle=color;g.lineJoin='round';g.stroke()
   };
   const shield=(x,y,size)=>{
    g.save();g.translate(x,y);g.scale(size,size);
    poly([[-42,-54],[42,-54],[38,20],[0,55],[-38,20]],'#eddcb8');
    poly([[-37,-49],[37,-49],[33,18],[0,49],[-33,18]],'#164579');
    for(let j=0;j<22;j++){g.rotate(tau/22);fill(-1,-29,2,28,'#ffe498')}
    circle(0,0,12,'#e75d37');fill(-2,1,4,37,'#fff4dd');
    g.restore()
   };
   if(i===0){
     const lacquer=g.createLinearGradient(0,0,0,640);
     for(const [v,c] of [[0,'#555963'],[.08,'#161820'],[.49,'#17191d'],[.59,'#25262a'],[.79,'#0d1014'],[.88,'#313237'],[1,'#151619']])lacquer.addColorStop(v,c);
     fill(0,0,w,640,lacquer);panes(0,44,w,251,10);fill(0,305,w,6,'#474c51');
     for(const [shift,color,width] of [[0,'#873342',6],[45,'#959598',12],[94,'#692331',6]]){
      stripe([[0,470+shift],[1411,470+shift],[1640,344+shift],[2048,344+shift]],width,color)
     }
     crest(g,592,390,.54);
     type('DHAKA CITY COLLEGE',1103,377,82,833,'#ece8dc',true);
     type('DHANMONDI, DHAKA',1097,435,32,421,'#c8cac7',true);
     type('ঢাকা সিটি কলেজ',364,359,27,182,'#c6c4c0');
     fill(0,27,w,4,'#6a7075');
   }else if(i>=3){
     fill(0,0,w,640,l.base);
     panes(0,41,w,267,10);
     for(let x=0;x<2048;x+=205){
       fill(x+5,50,27,229,i===3?'#50242c':'#334751');fill(x+12,54,4,222,'#eeeeee34');
       if(i===3)fill(x+97,51,5,244,'#8e8881')
     }
     fill(0,307,w,6,'#494c53');fill(0,527,w,114,l.primary);
     if(i===3)shield(661,399,.74);
     type(i===3?'ঢাকা কলেজ–ঢাকা':l.bn,1099,396,i===3?78:99,690,i===3?'#0a356b':l.primary);
     for(const [j,c] of [l.secondary,i===3?'#ce9637':'#fdf4c6',i===3?'#2486a8':l.primary].entries()){
       let y=486+j*19;
       stripe([[0,y],[1463,y],[1634,y-117],[2048,y-117]],j===0?21:13,c)
     }
     if(i!==3){fill(0,0,w,41,l.primary);type(l.route,950,24,29,681,'white')}
   }else if(i===1){
     fill(0,0,w,640,'#fff1c7');fill(0,0,w,15,'#bd3028');fill(0,24,w,4,'#a09172');
     panes(0,47,w,274,10);fill(0,320,w,6,'#a6ad7e');
     const curve=(a,c)=>{
       g.fillStyle=c;g.beginPath();g.moveTo(...a[0]);for(let v of a.slice(1))g.bezierCurveTo(...v);g.fill()
     };
     curve([[0,550],[531,433,1551,611,2048,452],[2048,452,2048,676,2048,676],[1200,676,0,692,0,550]],'#c92822');
     fill(0,560,w,80,'#c92822');
     curve([[805,472],[1093,478,1546,426,1686,324],[1686,324,1911,324,1911,324],[1726,435,1314,506,805,472]],'#215084');
     curve([[1045,508],[1480,506,1863,428,1934,323],[1934,323,2048,323,2048,323],[1999,445,1526,518,1045,508]],'#8bb63a');
     fill(936,338,327,117,'#055e38');g.lineWidth=3;g.strokeStyle='#f2d65b';g.strokeRect(941,343,317,107);
     type('রমজান',1099,387,75,292,'#fffef2');type('পরিবহন লিমিটেড',1099,435,21,266,'#e4dc90');
     type('রমজান',311,403,62,229,'#174773');type('বিরতিহীন',311,452,28,171,'#9c2c2b');
     for(let x of [191,601,1009,1426,1819]){
       fill(x-44,69,88,35,'#f5d868');type('সিটিং',x,87,23,77,'#b72519')
     }
   }else{
     fill(0,0,w,640,'#eeeadd');fill(0,0,w,87,'#113c62');
     panes(0,91,w,226,10);
     fill(0,312,w,9,'#244464');fill(0,478,w,162,'#138d9a');
     poly([[0,401],[290,481],[941,482],[1244,344],[1415,344],[1010,495],[217,495],[0,438]],'#e25334');
     poly([[1010,492],[1442,336],[1576,336],[1250,495]],'#efbe36');
     poly([[1236,494],[1620,337],[2048,337],[2048,508]],'#0e8591');
     for(let [j,label]of ['মোহাম্মদপুর','সায়েন্স ল্যাব','শাহবাগ','গুলিস্তান','খিলগাঁও'].entries()){
       type(label,206+j*410,54,46,352,'#eef1e9')
     }
     type(l.bn,312,390,101,513,'#084f85');
     type(l.bn,1088,388,83,399,'#063e69');
     type('পরিবহন',1086,446,32,257,'#135074');
     type(l.line,1696,417,46,480,'#efeee6',true)
   }
   type(l.code,1873,573,27,226,'#f5eedb',true);
   for(let j=0;j<16;j++)fill(128*j,538,2,86,'#15232660');
   fill(0,622,2048,5,'#0e1c26');fill(0,627,2048,4,'#bdc3bf');
   for(let j=0;j<2;j++){
    g.save();g.translate(j*550,640);
    const roof=i===1?'#efdeac':i===2?'#eceadf':i>=3?l.base:l.primary;
    const header=i===1?'#0e1a29':i===2?'#103650':i===3?'#153d82':l.primary;
    const bottom=i===1?'#c4221c':i===2?'#108996':l.primary;
    fill(0,0,550,640,l.base);fill(0,0,550,107,roof);
    fill(62,0,424,13,i===1?'#bf211a':l.secondary);
    fill(16,25,518,90,header);
    type(l.bn,275,68,i===1?79:68,463,'#fffdf0');
    panes(16,105,518,j===0?189:234,1);
    if(!j){
     type(l.route,275,151,34,457,'#ffe6b6');
     for(let x=57;x<530;x+=101){fill(x,198,38,81,'#182125');circle(x+19,201,19,'#182125')}
     fill(15,294,520,12,header);fill(0,323,550,8,l.secondary);
     fill(0,360,550,200,bottom);fill(0,570,550,70,bottom);
     if(i===1){
      poly([[0,303],[185,344],[377,344],[550,303],[550,367],[306,427],[232,427],[0,367]],'#203b67');
      fill(138,322,274,94,'#04643d');type('রমজান',275,360,55,214,'white');
      type('পরিবহন',275,399,22,128,'#fff2b6')
     }else{
      fill(80,342,390,68,header);
      type(i===0?'DHAKA CITY COLLEGE':l.bn+(i===3?'':' পরিবহন'),275,379,i===0?34:43,372,'#f8f5e4',i===0)
     }
     for(let n=0;n<5;n++){fill(121,431+n*17,308,9,'#101f25');fill(122,430+n*17,305,2,'#adada1')}
     type('নিরাপদ দূরত্ব বজায় রাখুন',275,530,26,336,'#fffdf2')
    }else{
     // Windshield reflections, a driver silhouette and route permits.
     fill(15,335,520,28,header);
     const reflection=g.createLinearGradient(0,116,0,338);
     reflection.addColorStop(0,'#c9e8ed42');reflection.addColorStop(.37,'#70848a22');
     reflection.addColorStop(1,'#01071489');fill(24,117,502,216,reflection);
     circle(134,242,23,'#132126');
     poly([[91,310],[97,271],[135,259],[168,270],[199,310]],'#18252a');
     fill(353,161,41,30,'#e1c9aa');fill(360,165,25,4,'#cf4534');
     fill(359,175,30,3,'#543432');fill(359,182,29,3,'#654337');
     fill(37,199,9,111,'#0a1c21');
     for(let a of [0,1,2])fill(20,317+a*5,509,2,'#76919a44');
     type(i===1?'যাত্রী সেবা':'সিটি সার্ভিস',455,307,26,122,'#fff1d7');
     fill(0,496,550,144,bottom);
     fill(0,490,550,8,i===1?'#145741':'#d44423');
     if(i===1){
       for(let s of [-1,1]){
        g.save();g.translate(275,0);g.scale(s,1);
        g.fillStyle='#b51f1a';g.beginPath();g.moveTo(218,413);g.bezierCurveTo(228,374,264,381,257,414);g.bezierCurveTo(251,448,207,449,179,451);g.bezierCurveTo(217,437,188,391,226,391);g.fill();
        g.fillStyle='#203a66';g.beginPath();g.moveTo(107,464);g.bezierCurveTo(137,466,150,416,176,438);g.bezierCurveTo(185,463,214,462,229,463);g.bezierCurveTo(157,497,151,457,107,464);g.fill();
        g.restore()
       }
       poly([[182,392],[368,392],[343,431],[205,431]],'#a52a25');
       for(let f=0;f<3;f++)fill(192+f*6,397+f*10,166-f*12,5,'#19232b')
     }else{
       fill(0,366,550,24,l.secondary);
       type(l.line,275,422,36,444,i===0?'#ddd':l.primary,true)
     }
     for(let n=0;n<3;n++)fill(168+n*7,502+n*16,214-14*n,7,'#192022')
    }
    if(i===0||i===3){
     const city=i===0;
     if(j){
      fill(0,0,550,640,city?'#181b1d':'#ede7d9');
      fill(2,1,546,402,'#101517');
      panes(10,19,530,361,1);
      poly([[11,58],[217,24],[87,360],[35,344]],'#cae2df1e');
      for(let x of [28,512])fill(x,95,11,265,'#0b1114');
      if(city){
        type('DHAKA CITY COLLEGE',275,72,49,421,'#fff',true);
        type(l.bn,275,119,31,239,'#f2f1ed');
        poly([[40,401],[510,401],[429,509],[121,509]],'#0a0e12');
        for(let y of [432,478])fill(116,y,318,7,'#a8b3b8');
        crest(g,275,452,.204);
      }else{
        fill(66,46,379,77,'#d0bc96');fill(68,48,375,73,'#0f3584');
        type(l.bn,265,89,56,300,'#ffe660');shield(106,85,.52);
        fill(449,55,61,58,'#086e69');type('রূপসা',480,89,23,58,'#ffffff');
        poly([[97,421],[453,421],[421,514],[136,514]],'#ad2120');
        circle(275,468,20,'#ccc3b0');circle(275,468,15,'#942021');fill(260,455,30,6,'#e8debf');fill(272,458,6,24,'#e8debf');
      }
      for(let v of [-1,1]){
       g.save();g.translate(275,0);g.scale(v,1);
       poly([[139,488],[239,404],[269,510],[171,516]],'#141a1f');
       stripe([[145,489],[234,425],[248,503],[179,505]],6,'#828988');
       g.restore()
      }
      fill(0,538,550,102,city?'#0e1013':'#116239');
      for(let v=0;v<4;v++)fill(124+6*v,548+v*18,302-12*v,10,'#080d0e')
     }else if(city){
       type('DHAKA CITY COLLEGE',275,373,37,375,'#fff',true);
       crest(g,275,218,.35)
     }else{shield(275,230,.63)}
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
   if(i>0){
     for(let j=0;j<32;j++)fill(0,334+j*8,2048,.77,rnd()<.4?'#2e2b2638':'#fff7ca44');
     for(let j=0;j<(i===2?2700:740);j++){
      let xx=rnd()*2048,yy=337+298*Math.pow(rnd(),.54);
      fill(xx,yy,rnd()*19,rnd()*2.15,rnd()<.52?'#372e2959':'#fffbeb85');
      if(j%25===0)fill(xx,yy,1,rnd()*50,'#352e2126')
     }
   }
   for(let j=0;j<15500;j++)fill(rnd()*w,rnd()*h,rnd()*2.4,1+rnd()*2.1,rnd()>.6?'#ffffff16':'#26262117');
 }));
 return name
}
function uv(x,y,w,h){return [(x+1)/2048,1-(y+h-1)/1280,(x+w-1)/2048,1-(y+1)/1280]}
function sidePanel(b,s,z,y,w,h,col,m='trim',crop,d=1.247){
 b.frame(s*d,z,s*pi/2);
 if(m.startsWith('bus')){
  const [u,v,uu,vv]=crop;
  const xs=[0,.035,.127,.8,.884,.956,1],ys=[0,.25,.5,.876,.95,1];
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
   let l=xs[i-1],r=xs[i],a=ys[j-1],t=ys[j];
   b.wall((l+r-1)*w/2,y+(a+t-1)*h/2,0,(r-l)*w,(t-a)*h,col,m,[u+l*(uu-u),v+a*(vv-v),u+r*(uu-u),v+t*(vv-v)])
  }
 }else b.wall(0,y,0,w,h,col,m,crop);
 b.frame()
}
export function coach(i){
 const l=fleet[i],b=new Batch(),skin=art(i);
 const body=l.base,primary=l.primary;
 // Recessed corners, curved roof, sloped front glass and rolled lower skirt.
 const trimColor=i===1?0xc52820:i===2?0x108996:primary;
 const roof=i===1?0xf4e2ab:i===2?0xf3f1e7:i>=3?body:primary;
 let ring=(y,w,d,t)=>[[-w,y,-d+t],[-w+.04,y,-d+t*.38],[-w+t,y,-d],[w-t,y,-d],[w-.04,y,-d+t*.38],[w,y,-d+t],[w,y,d-t],[w-t,y,d],[-w+t,y,d],[-w,y,d-t]];
 let last;
 for(let [y,w,d,t,color]of [[.29,1.17,4.32,.12,trimColor],[.537,1.233,4.42,.11,trimColor],[1.088,1.235,4.42,.14,trimColor],[1.64,1.235,4.42,.14,body],[3.064,1.228,4.41,.137,0x20282f],[3.203,1.218,4.397,.172,roof],[3.297,1.111,4.282,.213,roof],[3.327,.86,4.12,.222,body]]){
   const r=ring(y,w,d,t);
   if(last)for(let k=0;k<r.length;k++){let n=(k+1)%r.length;b.quad(last[k],r[k],r[n],last[n],color,'paint')}
   last=r;
 }
 b.flat(0,3.327,0,1.72,8.24,body,'paint');
 b.box(0,.391,0,2.11,.372,8.612,black,'trim');
 if(i===0){
  b.box(0,3.399,.574,1.633,.134,2.566,0xd5d6ce,'trim');
  for(let j=0;j<8;j++)b.box(0,3.47,j*.103+.531,1.17,.02,.039,0x56616a,'trim');
 }else for(let z of [-1.37,1.97]){
  b.box(0,3.36,z,1.138,.113,.746,0xb8b7af,'trim');
  b.box(0,3.418,z,.992,.023,.573,0x756e6c,'trim')
 }
 for(let s of [-1,1]){
  sidePanel(b,s,0,1.793,8.82,2.84,white,skin,uv(0,0,2048,640));
  b.box(s*1.252,1.797,0,.025,.036,8.763,rim,'metal');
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
  b.box(s*1.55,2.415,-4.53,.197,.509,.149,i===3?primary:ink,'trim');
  b.box(s*1.55,2.415,-4.446,.168,.472,.019,0x9db2b2,'glass');
  b.box(s*1.015,.968,4.465,.234,.822,.103,black,'trim');
  for(let j=0;j<4;j++){
   let y=1.248-j*.184;
   b.rod([s*1.015,y,4.511],[s*1.015,y,4.539],.078,[0xffb233,0xef2214,0xe43117,0xe8eeed][j],'glow',16);
  }
  b.box(s*.893,.832,-4.492,.532,.295,.086,rim,'metal');
  b.box(s*.893,.832,-4.517,.504,.257,.044,0x142129,'trim');
  for(let j=0;j<2;j++)b.rod([s*(.785+j*.209),.857,-4.493],[s*(.785+j*.209),.857,-4.553],.091,0xfff5c9,'glow',14);
  b.box(s*1.082,1.065,-4.495,.185,.098,.042,0xffae31,'glow');
  for(let z of [-4.43,4.43]){
   b.box(s*1.198,1.774,z,.06,2.801,.062,i===0?primary:body,'trim');
   b.box(s*1.046,3.103,z*1.005,.147,.06,.044,z>0?0xff391f:0xffca56,'glow')
  }
 }
 for(let n of [0,1]){
  b.frame(0,0,n*pi);
  // Bend the texture around the body corners. Windscreen leans back
  // towards the header, while the two bumpers keep a separate profile.
  const [u,v,uu,vv]=uv(n*550,640,550,640);
  const a=[-1,-.954,-.89,-.69,0,.69,.89,.954,1],h=[0,.1,.37,.45,.81,.945,1];
  const bodyPoint=(x,t)=>{
   let c=Math.abs(x),rim=Math.max(0,(c-.899)/.101);
   let depth=(n?(i===1?.086:.064):.031)*(1-c*c);
   if(t>.46)depth*=1-(t-.46)*1.61;
   return [x*(1.235-.01*t),.371+t*2.848,4.435+depth-.054*rim*rim];
  };
  for(let j=1;j<a.length;j++)for(let k=1;k<h.length;k++){
   const l=a[j-1],r=a[j],b0=h[k-1],t=h[k],U=x=>u+(x+1)*.5*(uu-u),V=y=>v+y*(vv-v);
   b.quad(bodyPoint(l,b0),bodyPoint(r,b0),bodyPoint(r,t),bodyPoint(l,t),white,skin,[U(l),V(b0),U(r),V(t)])
  }
  b.box(0,.365,4.446,2.421,.206,.171,i===0?ink:trimColor,'trim');
  b.box(0,.442,4.536,2.38,.041,.02,rim,'metal');
  b.wall(0,n?(i===1?1.61:.668):.661,4.542,.53,.227,white,skin,uv(1650,640,398,203));
  if(!n){
   b.box(0,1.836,4.473,2.308,.042,.053,rim,'metal');
   for(let slat=0;slat<5;slat++)b.box(0,1.286-slat*.075,4.48,1.33,.019,.024,0x777b75,'metal');
   for(let side of [-1,1]){
    b.box(side*.95,.21,2.937,.513,.332,.045,0x1b2023,'trim');
    b.box(side*.927,.288,4.329,.267,.086,.212,0x202424,'trim')
   }
   b.rod([-.75,.257,4.05],[-.75,.233,4.534],.067,0x414749,'metal',10);
   b.rod([-.75,.233,4.534],[-.75,.233,4.541],.054,0x151c20,'trim',10);
   b.box(0,2.826,4.465,.59,.055,.06,0xdc2916,'glow');
   for(let t of [-1,1])b.box(t*.754,.549,4.466,.244,.069,.049,0xece4bd,'trim')
  }else{
   if(i!==0&&i!==3)b.wall(0,2.626,4.491,1.93,.215,white,skin,uv(1652,858,392,138));
   if(i!==1&&i!==0&&i!==3)b.box(0,2.033,4.501,.038,1.07,.064,ink,'trim');
   if(i!==0&&i!==3)b.box(0,1.154,4.511,.827,.069,.061,0x1a2a3b,'trim');
   if(i!==0&&i!==3)b.box(0,1.13,4.554,.749,.028,.038,rim,'metal');
   for(let side of [-1,1]) {
     b.box(side*.97,.568,4.517,.31,.125,.058,0xffffde,'glow');
     b.box(side*.94,.611,4.553,.281,.033,.015,0x52534d,'trim')
   }
   for(let s of [-1,1]){
    b.rod([s*.892,1.635,4.486],[s*.367,1.925,4.54],.017,ink,'trim');
    b.rod([s*.62,1.763,4.514],[s*.122,2.141,4.536],.019,ink,'trim')
   }
  }
 }
 b.frame();
 // A recessed entrance and sliding twin leaves on the left-hand side.
 const doorZ=(i===0||i===3)?-3.66:i===1?-1.23:-1.396;
 sidePanel(b,-1,doorZ,1.577,1.058,2.373,0x15212a,'trim',undefined,1.28);
 for(let j=0;j<3;j++)b.box(-1.302,.397+j*.159,doorZ,.057,.06,.944,0xa5a8a5,'trim');
 b.box(-1.322,1.429,doorZ-.43,.054,1.843,.057,0xf0b337,'trim');
 // A three-dimensional condenser intake and louvres above the passenger cabin.
 for(let s of [-1,1]){
   const x=s*.417;
   b.rod([x,3.455,-.248],[x,3.482,-.248],.364,0x1a2225,'trim',24);
   b.rod([x,3.478,-.248],[x,3.497,-.248],.083,0x737e80,'metal',10);
   for(let j=0;j<11;j++){
     let l=(j-5)*.063;
     b.box(x+l,3.503,-.248,.014,.014,2*Math.sqrt(.354*.354-l*l),0x8d9494,'trim')
   }
   b.box(s*.991,3.326,.046,.035,.072,7.91,0x767774,'metal');
   // Window rubbers, luggage bay catches, seals and reflectors.
   for(let z of [-1.62,-.542,.557,1.655]){
     b.box(s*1.271,.557,z,.021,.047,.163,ink,'trim');
     b.box(s*1.283,.557,z,.014,.028,.086,rim,'metal')
   }
   for(let j=0;j<6;j++){
     let z=-3.935+j*1.553;
     b.box(s*1.288,.461,z,.028,.046,.171,0xff9d24,'glow')
   }
   b.box(s*1.26,2.882,.147,.034,.022,8.439,ink,'trim');
   b.box(s*1.259,1.872,.147,.023,.026,8.483,ink,'trim');
   b.rod([s*1.228,2.819,-4.174],[s*1.507,2.923,-4.24],.022,ink,'trim',6);
   b.rod([s*1.534,2.161,-4.527],[s*1.534,2.078,-4.522],.046,ink,'trim');
   b.box(s*1.53,2.051,-4.521,.174,.135,.129,ink,'trim');
   b.box(s*1.53,2.051,-4.451,.149,.109,.022,0x869796,'glass');
   for(let j of [0,1]){
     let x=s*(.785+j*.209);
     b.rod([x,.857,-4.542],[x,.857,-4.562],.103,0xa4a9ab,'metal',14);
     b.rod([x,.857,-4.562],[x,.857,-4.573],.087,0x344049,'trim',14);
     b.rod([x,.857,-4.572],[x,.857,-4.579],.071,0xffedc8,'glow',14);
     b.rod([x,.857,-4.579],[x,.857,-4.583],.046,0xfffff8,'glow',12)
   }
   b.rod([s*1.172,.733,-4.511],[s*.667,.668,-4.548],.016,rim,'metal',6);
   b.rod([s*.664,.664,-4.551],[s*.571,.468,-4.569],.021,ink,'trim',6);
   b.box(s*.866,.463,-4.557,.392,.024,.027,rim,'metal');
   for(let j=0;j<5;j++)b.box(s*(.307+j*.061),.604,-4.53,.023,.145,.023,0x283032,'trim');
   b.box(s*.56,.653,-4.532,.026,.195,.037,ink,'trim');
   b.rod([s*.344,.844,4.479],[s*.349,.852,4.502],.022,rim,'metal',8)
 }
 for(let j=0;j<3;j++)b.box(0,.52+j*.064,-4.514,1.11,.033,.032,0x141c21,'trim');
 for(let j=0;j<12;j++)b.box(-.64+j*.117,1.143,4.467,.014,.363,.015,0x252d32,'trim');
 b.box(0,.842,4.48,1.34,.03,.018,0xc2b39e,'metal');
 for(let j=0;j<16;j++){
   const x=(j-7.5)*.112;
   b.box(x,.263,4.523,.088,.041,.025,j%2?0x9d2f21:0xc7ad74,'trim')
 }
 // Reverse rake below the bumper, swept glazing and tapered corners.
 for(const a of Object.values(b.m)){
   for(let j=0;j<a.p.length;j+=3){
    const x=a.p[j],y=a.p[j+1],z=a.p[j+2];
    const f=Math.max(0,Math.min(1,(-z-3.13)/1.13)),high=Math.max(0,y-1.54);
    const t=Math.max(0,Math.abs(z)-4.11);
    if(Math.abs(x)<1.39)a.p[j]=x*(1-.052*high*f-.23*t*t-.24*Math.max(0,y-3.05));
    a.p[j+2]+=f*(high*(i===0?.214:i===3?.147:.105)+.16*Math.max(0,.85-y))
   }
 }
 const group=new T.Group(),bodyModel=b.build(group);
 let doors=[];
 for(let s of [-1,1]){
  let door=new Batch();
  door.box(0,1.585,0,.036,2.38,.514,0x18272c,'trim');
  door.box(-.029,1.91,0,.03,1.538,.427,0x28414a,'glass');
  door.box(-.032,.754,0,.04,.589,.441,primary,'paint');
  let o=door.build(bodyModel);o.position.set(-1.329,0,doorZ+s*.259);
  doors.push({o,s})
 }
 group.add(shadow(0,0,4.93,12.86,.94));
 const tires=[];
 for(let i of [-1,1])for(let z of [-2.695,2.676]){
   let hub=new T.Group(),o=wheel(.482,.274,true,true);hub.add(o);
   hub.rotation.y=i<0?pi:0;hub.position.set(i*1.166,.484,z);
   bodyModel.add(hub);tires.push({hub,o,i,z})
 }
 const stops=new Batch();stops.box(0,2.826,4.503,.583,.069,.02,0xff7250,'glow');
 for(let i of [-1,1])for(let y of [.875,1.063])stops.rod([i*1.015,y,4.531],[i*1.015,y,4.556],.085,0xff8554,'glow',14);
 const brakes=stops.build(bodyModel);brakes.visible=false;
 const {cab,steering,hands,wipers}=cabView(group,skin);
 const slim=new Batch();
 for(let s of [-1,1]){
  sidePanel(slim,s,0,1.793,8.82,2.84,white,skin,uv(0,0,2048,640));
  for(let z of [-2.695,2.676])slim.box(s*1.16,.482,z,.24,.96,.946,black)
 }
 for(let n of [0,1]){
  slim.frame(0,0,n*pi);slim.wall(0,1.795,4.41,2.495,2.848,white,skin,uv(n*550,640,550,640))
 }
 slim.frame();slim.box(0,3.219,0,2.496,.161,8.821,roof);
 const far=slim.build(group);far.visible=false;
 return {group,bodyModel,brakes,tires,doors,doorZ,cab,steering,hands,wipers,far}
}
let dials=false;
function cabView(group,skin){
 if(!dials){
   dials=true;
   texture('dials',paint(768,384,(g,w,h)=>{
     for(let j=0;j<2;j++){
       g.save();g.translate(192+384*j,192);
       const body=g.createRadialGradient(0,0,1,0,0,192);
       body.addColorStop(0,'#35424a');body.addColorStop(.58,'#16212a');body.addColorStop(.96,'#0e151c');body.addColorStop(1,'#4c5355');
       g.fillStyle=body;g.fillRect(-192,-192,384,384);
       g.textAlign='center';g.textBaseline='middle';
       for(let k=0;k<=60;k++){
         const a=k/60*4.47-.66;
         g.strokeStyle=k>(j?48:56)?'#fb6a4e':'#e7edf2';g.lineWidth=k%5?2:4;
         const l=k%5?160:148;
         g.beginPath();g.moveTo(-176*cos(a),-176*sin(a));g.lineTo(-l*cos(a),-l*sin(a));g.stroke();
         if(k%10===0){
           g.font='600 29px Barlow';g.fillStyle=g.strokeStyle;
           g.fillText(k/(j?10:.5),-116*cos(a),-116*sin(a))
         }
       }
       g.fillStyle='#dce5e9';g.font='600 24px Barlow';
       g.fillText(j?'×1000 RPM':'km/h',0,62);
       g.fillStyle='#111a20';g.fillRect(-70,89,140,44);
       g.font='600 32px Barlow';g.fillStyle='#ffbe61';
       g.fillText(j?'24 V':'013572',0,111);
       g.restore()
     }
   }))
 }
 const b=new Batch();
 // Dash defroster vents and trim.
 for(let j=0;j<7;j++)b.box(-.78+j*.121,1.64,-4.187,.083,.009,.16,ink,'trim');
 b.box(.062,1.654,-3.973,.232,.096,.135,0x192127,'trim');
 for(let j=0;j<3;j++)b.box(.007+j*.047,1.66,-3.897,.035,.027,.021,[0x80c175,0xdbaa45,0x5b6067][j],'glow');
 b.box(0,1.39,-4.205,2.48,.459,.53,0x252e32,'trim');
 b.box(0,1.589,-4.201,2.478,.091,.55,0x404d55,'trim');
 b.box(.607,1.635,-4.14,.694,.217,.383,0x20292b,'trim');
 b.box(.607,1.653,-3.935,.657,.199,.042,0x131f25,'trim');
 for(let j=0;j<2;j++){
  let x=.605+(j-.5)*.292;
  b.rod([x,1.676,-3.914],[x,1.676,-3.896],.081,0x81959f,'trim',22);
  b.rod([x,1.676,-3.895],[x,1.676,-3.89],.073,0x12192a,'trim',22);
  b.wall(x,1.676,-3.885,.139,.139,white,'dials',[j*.5,0,(j+1)*.5,1]);
 }
 // Moulded cluster hood, air vents, indicator stalks and textured switches.
 b.box(.608,1.752,-4.065,.738,.032,.422,0x192226,'trim');
 b.box(.608,1.757,-3.856,.723,.013,.009,0x6e7c80,'metal');
 b.box(.608,1.611,-3.907,.084,.011,.019,0x555f64,'metal');
 for(let j=0;j<4;j++)b.box(.604+(j-1.5)*.027,1.709,-3.908,.018,.009,.012,j===1?0xffb935:0x4a5d61,'glow');
 for(let j=0;j<6;j++){
   let x=1.038+(j%3)*.067,y=1.533-.091*Math.floor(j/3);
   b.box(x,y,-3.901,.054,.079,.054,0x101618,'trim');
   b.box(x,y+.012,-3.869,.046,.051,.019,0x323c42,'trim');
   b.box(x,y+.016,-3.858,.022,.006,.009,j===2?0xec5732:0xb3bcbd,'glow')
 }
 for(let s of [-1,1]){
   b.rod([.61+s*.035,1.529,-3.736],[.61+s*.24,1.577,-3.766],.012,0x34383b,'trim',7,.021);
   b.rod([.61+s*.229,1.577,-3.766],[.61+s*.277,1.59,-3.764],.023,ink,'trim',8)
 }
 b.box(0,1.564,-3.917,.469,.032,.04,0x697172,'metal');
 b.box(.088,1.453,-3.91,.348,.091,.057,0x0d1418,'trim');
 for(let j=-2;j<=2;j++)b.box(.088,1.454+j*.015,-3.866,.332,.005,.018,0x434c4e,'trim');
 for(let j=0;j<12;j++)b.box(.973+j*.018,1.64,-4.155,.011,.017,.172,0x171f23,'trim');
 b.box(0,2.928,-4.303,2.52,.39,.24,0x252c31,'trim');
 b.box(0,2.146,-4.397,.038,1.184,.067,0x252c31,'trim');
 for(let s of [-1,1]){
   b.box(s*1.178,2.121,-4.329,.092,1.622,.139,0x242c31,'trim');
   b.rod([.61,1.619,-4.385],[.61+s*.422,1.631,-4.391],.009,ink,'trim')
 }
 b.wall(-.284,1.483,-3.883,.412,.162,white,skin,uv(1650,1000,398,260));
 let cab=b.build(group);
 const r=new Batch();
 for(let j=0;j<36;j++){
  let p=a=>[.234*cos(a),.234*sin(a),0];
  r.rod(p(tau*j/36),p(tau*(j+1)/36),.019,0x171b1c,'trim',7,.02,false);
 }
 r.rod([0,0,-.052],[0,0,.02],.069,0x2f3a3f,'trim',14);
 for(let a of [0,pi,pi*1.5])r.rod([0,0,0],[.227*cos(a),.227*sin(a),0],.019,ink,'trim',6);
 r.rod([0,0,.021],[0,0,.026],.047,0xadb8b6,'metal',26);
 r.rod([0,0,.026],[0,0,.03],.042,0x202327,'trim',26);
 for(let k of [-1,1]){
   r.rod([k*.006,-.013,.032],[k*.031,.012,.032],.004,rim,'metal');
   r.rod([k*.06,.002,0],[k*.194,-.009,0],.024,0x272d30,'trim',8,.031);
   r.rod([k*.066,.021,.015],[k*.18,.021,.015],.004,rim,'metal');
   for(let j=0;j<3;j++)r.box(k*(.097+j*.03),-.002,.028,.02,.019,.006,0x10181c,'trim')
 }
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
 const wipers=[];
 for(let s of [-1,1]){
   const blade=new Batch();
   blade.rod([0,0,0],[-s*.056,.47,0],.011,0x191e21,'trim',6);
   blade.rod([-s*.056,.22,-.008],[-s*.056,.884,-.008],.012,0x0c1016,'trim',6);
   blade.box(-s*.056,.472,0,.045,.106,.035,0x333637,'trim');
   const root=blade.build(cab);
   root.position.set(s*.774,1.664,-4.441);root.rotation.z=s*1.36;wipers.push(root)
 }
 return {cab,steering,hands,wipers}
}
