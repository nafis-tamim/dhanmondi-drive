import {coverHeight} from './cover.js';
// Compatibility rasterizer for machines without a WebGL2 context. Shares the real
// camera, geometry, atlases and world state. Uses a reciprocal depth buffer.
import * as T from 'three';
const {floor,ceil,abs,min,max,sqrt,round,sin,cos}=Math;
const packed=(r,g,b)=>0xff000000|(min(255,b)<<16)|(min(255,g)<<8)|min(255,r);
const texdata=new WeakMap();
function get(t){
 if(!t||!t.image)return;
 if(texdata.has(t)&&texdata.get(t).version===t.version)return texdata.get(t);
 const c=document.createElement('canvas'),mips=[];
 let src=t.image,w=src.width,h=src.height;
 for(let i=0;i<=6;i++){
  c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(src,0,0,w,h);let a=g.getImageData(0,0,w,h);
  mips.push({w,h: h,d:new Uint32Array(a.data.buffer)});w=max(1,w>>1);h=max(1,h>>1)
 }
 mips.version=t.version;texdata.set(t,mips);return mips;
}
export function cpu(canvas,world,cam,U,preview=false){
 const ctx=canvas.getContext('2d',{alpha:false}),clip=new T.Frustum(),pv=new T.Matrix4(),mv=new T.Matrix4(),temp=new T.Sphere();
 let W,H,hw,hh,focal,horizon,img,pixels,depth,res=0;
 let film=0,mode=0,tile=false,tex=null,cr=1,cg=1,cb=1,fog=0,fr=0,fg=0,fb=0;
 let uvB=false,drop=false,CX,CZ,headX,headZ,dirX,dirZ,rain,night,offset=0;
 const sunmap=new Float32Array(preview?0:1600*1600);let sx=-1000000,sz=-1000000;
 function bake(p){
  let ox=p.x,oz=p.z;
  if(abs(ox-sx)<38&&abs(oz-sz)<38)return;
  sx=ox;sz=oz;
  sunmap.fill(0);
  world.traverseVisible(o=>{
    if(!o.isMesh||!o.layers.isEnabled(1))return;
    const g=o.geometry; if(!g.index)return;
    let s=g.boundingSphere;
    if(s&&(abs(s.center.x-ox)>s.radius+105||abs(s.center.z-oz)>s.radius+105))return;
    const pt=g.attributes.position.array,idx=g.index.array;
    if(o.material.name==='leaves'){
     for(let i=0;i<pt.length;i+=12){
      const h=pt[i+7];
      let cx=((pt[i]+pt[i+3])*.5-ox-h*.393)*9+800,cz=((pt[i+2]+pt[i+5])*.5-oz+h*.29)*9+800;
      let rad=h*3.2;
      for(let y=max(0,floor(cz-rad));y<min(1600,cz+rad);y++)for(let x=max(0,floor(cx-rad));x<min(1600,cx+rad);x++)
       if((y-cz)**2+(x-cx)**2<rad*rad*(.7+.3*Math.random())&&Math.random()>.123)sunmap[x+y*1600]=h*.6;
     }return;
    }
    for(let i=0;i<idx.length;i+=3){
     let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
     let ya=pt[a+1],yb=pt[b+1],yc=pt[c+1];
     if(max(ya,yb,yc)<.3)continue;
     let ax=(pt[a]-ox-.9014*ya)*9+800,az=(pt[a+2]-oz+.6197*ya)*9+800;
     let bx=(pt[b]-ox-.9014*yb)*9+800,bz=(pt[b+2]-oz+.6197*yb)*9+800;
     let cx=(pt[c]-ox-.9014*yc)*9+800,cz=(pt[c+2]-oz+.6197*yc)*9+800;
     let x1=max(0,ceil(min(ax,bx,cx))),x2=min(1599,floor(max(ax,bx,cx)));
     let z1=max(0,ceil(min(az,bz,cz))),z2=min(1599,floor(max(az,bz,cz)));
     if(x1>x2||z1>z2)continue;
     let A=bx-ax,B=cx-ax,C=bz-az,D=cz-az,det=A*D-B*C;
     if(abs(det)<.01)continue;
     for(let j=z1;j<=z2;j++)for(let k=x1;k<=x2;k++){
       let u=((k-ax)*D-(j-az)*B)/det,v=((j-az)*A-(k-ax)*C)/det;
       if(u>=0&&v>=0&&u+v<=1){
        let q=j*1600+k;sunmap[q]=max(sunmap[q],ya+u*(yb-ya)+v*(yc-ya));
       }
     }
    }
  });
 }
 function span(ax,ay,aq,au,av,bx,by,bq,bu,bv,cx,cy,cq,cu,cv){
  const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
  if(abs(area)<.12||max(ax,bx,cx)<0||min(ax,bx,cx)>=W)return;
  let mip,tw=0,th=0,dat;
  if(tex){
   let d=tex[0],texel=abs(((bu-au)*(cv-av)-(cu-au)*(bv-av))*d.w*d.h/area);
   mip=tex[min(6,max(0,floor(Math.log2(texel)*.5+.28)))];tw=mip.w;th=mip.h;dat=mip.d;
   au*=aq*tw;av*=-aq*th;bu*=bq*tw;bv*=-bq*th;cu*=cq*tw;cv*=-cq*th;
  }
  if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=aq;aq=bq;bq=t;t=au;au=bu;bu=t;t=av;av=bv;bv=t}
  if(by>cy){let t=bx;bx=cx;cx=t;t=by;by=cy;cy=t;t=bq;bq=cq;cq=t;t=bu;bu=cu;cu=t;t=bv;bv=cv;cv=t}
  if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=aq;aq=bq;bq=t;t=au;au=bu;bu=t;t=av;av=bv;bv=t}
  const y0=max(0,ceil(ay)),y2=min(H,ceil(cy));
  if(y2<=y0)return;
  let inv=1/(cy-ay),idx=(cx-ax)*inv,idq=(cq-aq)*inv,idu=(cu-au)*inv,idv=(cv-av)*inv;
  let width=bx-ax-idx*(by-ay);
  if(abs(width)<.00001)return;
  let dq=(bq-aq-idq*(by-ay))/width,du=(bu-au-idu*(by-ay))/width,dv=(bv-av-idv*(by-ay))/width;
  let k1=(bx-ax)/(by-ay),k2=(cx-bx)/(cy-by);
  let solid=packed(cr*255+fr,cg*255+fg,cb*255+fb);
  for(let y=y0;y<y2;y++){
    const l=ax+idx*(y-ay),r=y<by?ax+k1*(y-ay):bx+k2*(y-by);
    let xl=max(0,ceil(min(l,r))),xr=min(W,ceil(max(l,r)));
    let q=aq+idq*(y-ay)+dq*(xl-l),u=au+idu*(y-ay)+du*(xl-l),v=av+idv*(y-ay)+dv*(xl-l);
    for(let i=y*W+xl,end=y*W+xr;i<end;i++,q+=dq,u+=du,v+=dv){
      if(depth[i]>=q)continue;
      if(mode===4){
       // Reflect the visible skyline about the horizon. Edge pixels beyond
       // the field of view fall back to sky colour on software-only devices.
       const m=cam.matrixWorld.elements,d=1/q,f=((i%W)-hw)/focal,h=(hh-y)/focal;
       const px=CX+d*(m[0]*f+m[4]*h-m[8]),pz=CZ+d*(m[2]*f+m[6]*h-m[10]);
       const t=U.time.value,k=.6*sin(1.4*px+.87*pz-3.28*t)+.4*sin(3.23*pz-1.51*px-4*t);
       const ripple=.63*k+.31*sin(9*px+21*pz+2*t)+.1*sin(29*pz+px+t);
       const row=floor(horizon-(y-horizon)*.79+ripple*focal*.071);
       const col=floor((i%W)+k*3);
       const c=row>=0&&row<H&&col>=0&&col<W?pixels[row*W+col]:0xffedd4b9;
       const fres=.19+.43*max(0,1-(y-horizon)/focal)**3;
       const a=U.wake.value,dx=px-a.x,dz=pz-a.y,along=dx*sin(a.z)+dz*cos(a.z);
       const edge=abs(dx*cos(a.z)-dz*sin(a.z))-.78-.24*along;
       const foam=a.w*max(0,1-abs(edge)*2.7)*max(0,1-abs(along-4.3)/4.3)*max(0,56+95*ripple);
       const glint=foam+max(0,18+15*ripple+110*max(0,ripple-.81))*(1-night*.52);
       pixels[i]=packed((c&255)*fres+glint,((c>>>8)&255)*fres+glint+46,((c>>>16)&255)*fres+glint+54);
      }else if(!tex){
       pixels[i]=solid;
      }else{
       let zz=1/q,tx=floor(u*zz),ty=floor(v*zz);
       if(uvB){tx=((tx%tw)+tw)%tw;ty=((ty%th)+th)%th}
       else{tx=min(tw-1,max(0,tx));ty=min(th-1,max(0,ty+th))}
       let t=dat[ty*tw+(mode===3?tw-tx-1:tx)];
       if(mode===2){
        const alpha=(t>>>24)/255;
        const old=pixels[i];
        pixels[i]=packed((old&255)*(1-alpha)+(t&255)*alpha,((old>>>8)&255)*(1-alpha)+((t>>>8)&255)*alpha,((old>>>16)&255)*(1-alpha)+((t>>>16)&255)*alpha);
        continue
       }
       if(mode===1&&(t>>>24)<105)continue;
       if(drop){let k=1-(t>>>24)*.00238,old=pixels[i];pixels[i]=packed((old&255)*k,((old>>>8)&255)*k,((old>>>16)&255)*k);continue}
       let mul=1;
       if(tile){
        const m=cam.matrixWorld.elements,h=(hh-y)/focal,f=(i%W-hw)/focal;
        const x0=CX+zz*(m[0]*f+m[4]*h-m[8]),z0=CZ+zz*(m[2]*f+m[6]*h-m[10]);
        const id=floor((x0-sx-.11)*9+800)+1600*floor((z0-sz+.069)*9+800);
        const shade=(+(sunmap[id]>.35))+(sunmap[id+1]>.35)+(sunmap[id+1600]>.35)+(sunmap[id+1601]>.35);
        mul=.968-.093*shade*(1-night*.63)-.105*rain*(U.rain.value&&coverHeight(x0,z0)>1?0:1)
       }
       let sheen=0;
       if(film>0&&zz<18){
        // Anchor water to the coach livery, even when the bus is turning.
        const u=tx*2048/tw,v=ty*1280/th;
        const column=floor(u/16),seed=(column*179)%127;
        const phase=(v+seed*11-U.time.value*(37+seed*.44)+4096000)%256;
        const line=abs(u%16-(3+seed*.082))<1.2&&phase<58;
        const dots=((floor(u/2)*271+floor(v/2)*173)%353)<4;
        sheen=film*(7+13*(1-abs(ty*2/th-1))+(line?42*(1-phase/58):dots?52:0))
       }
       pixels[i]=packed((t&255)*cr*mul+fr+sheen*.69,((t>>>8)&255)*cg*mul+fg+sheen*.9,((t>>>16)&255)*cb*mul+fb+sheen);
      }
      depth[i]=q;
    }
  }
 }
 let pos=new Float32Array(450000);
 const near=.115;
 function clipped(i0,i1,i2,uv){
  let out=[],last=i2;
  for(let i of [i0,i1,i2]){
   let a=last*3,b=i*3;
   if((pos[a+2]>=near)!==(pos[b+2]>=near)){
    let t=(near-pos[a+2])/(pos[b+2]-pos[a+2]);
    out.push([hw+(pos[a]+t*(pos[b]-pos[a]))*focal/near,hh-(pos[a+1]+t*(pos[b+1]-pos[a+1]))*focal/near,1/near,uv[2*last]+t*(uv[2*i]-uv[2*last]),uv[2*last+1]+t*(uv[2*i+1]-uv[2*last+1])]);
   }
   if(pos[b+2]>=near)out.push([hw+pos[b]*focal/pos[b+2],hh-pos[b+1]*focal/pos[b+2],1/pos[b+2],uv[2*i],uv[2*i+1]]);
   last=i;
  }
  for(let j=2;j<out.length;j++)span(...out[0],...out[j-1],...out[j]);
 }
 function mesh(o){
  let g=o.geometry,m=o.material,n=m.name,geo=g.attributes;
  if(!g.index||!geo.position||n==='road'||(!geo.tint&&!m.map))return;
  if(!g.boundingSphere)g.computeBoundingSphere();
  temp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
  if(!clip.intersectsSphere(temp)||temp.center.distanceTo(cam.position)>150+temp.radius)return;
  let mat=o.matrixWorld.elements;
  let a=mv.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld).elements;
  const v=geo.position.array,N=geo.normal.array,uv=geo.uv.array,colors=geo.tint?.array,indices=g.index.array;
  let isTree=n==='leaves',bright=n==='glow'||n==='dials'||n==='console',sign=n==='heritage'||n==='districtSigns'||n==='emblem'||n==='sign'||n==='store'||n==='plate'||n.startsWith('bus'),spec=n==='paint'||n==='glass'||n==='metal';
  drop=!colors;tex=get(n==='mirror'?U.rear.value:m.uniforms?.atlas?.value||m.map);
  film=n.startsWith('bus')?max(0,m.uniforms.soak.value):0;
  mode=n==='lake'?4:n==='windshield'?2:n==='mirror'?3:isTree?1:0;tile=n==='pave';uvB=tile||n==='brick';
  let env=U.ambience.value,light=U.sunlight.value,sky=U.mist.value;
  let sx1=hw/focal,sy1=hh/focal;
  const count=Math.min(g.drawRange.count,indices.length);
  const size=o.frustumCulled?v.length:Math.min(v.length,count*2);
  if(size>pos.length)pos=new Float32Array(size);
  for(let i=0;i<size;i+=3){
    let x=v[i],y=v[i+1],z=v[i+2];
    pos[i]=a[0]*x+a[4]*y+a[8]*z+a[12];
    pos[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13];
    pos[i+2]=-(a[2]*x+a[6]*y+a[10]*z+a[14]);
  }
  for(let t=0;t<count;t+=3){
    let i=indices[t],j=indices[t+1],k=indices[t+2],p=i*3,q=j*3,r=k*3;
    let z1=pos[p+2],z2=pos[q+2],z3=pos[r+2];
    if(max(z1,z2,z3)<near||min(z1,z2,z3)>151)continue;
    let x1=pos[p],x2=pos[q],x3=pos[r],y1=pos[p+1],y2=pos[q+1],y3=pos[r+1];
    if(x1< -sx1*z1&&x2< -sx1*z2&&x3< -sx1*z3 || x1>sx1*z1&&x2>sx1*z2&&x3>sx1*z3 ||
      y1< -sy1*z1&&y2< -sy1*z2&&y3< -sy1*z3 || y1>sy1*z1&&y2>sy1*z2&&y3>sy1*z3)continue;
    let z=(z1+z2+z3)*.333333;
    if(z>55&&abs((x2-x1)*(y3-y1)-(x3-x1)*(y2-y1))+abs(z3-z1)+abs(z2-z1)<.12)continue;
    if(colors){
     const nx=mat[0]*N[p]+mat[4]*N[p+1]+mat[8]*N[p+2],ny=mat[1]*N[p]+mat[5]*N[p+1]+mat[9]*N[p+2],nz=mat[2]*N[p]+mat[6]*N[p+1]+mat[10]*N[p+2];
     let xx=(v[p]+v[q]+v[r])/3,yy=(v[p+1]+v[q+1]+v[r+1])/3,zz=(v[p+2]+v[q+2]+v[r+2])/3;
     let wx=mat[0]*xx+mat[4]*yy+mat[8]*zz+mat[12],wy=mat[1]*xx+mat[5]*yy+mat[9]*zz+mat[13],wz=mat[2]*xx+mat[6]*yy+mat[10]*zz+mat[14];
     let idx=floor((wx-sx-.9014*wy)*9+800)+1600*floor((wz-sz+.6197*wy)*9+800);
     let sh=tile?1:sunmap[idx]>wy+.46?.136:1;
     let amb=(.86+.14*ny)*(.82+.18*min(1,wy/4));
     let direct=sh*(.24+.92*max(0,nx*.608+ny*.675-nz*.418));
     if(isTree){amb=.88;direct=.58}
     let tr=(amb*env.x+light.x*direct),tg=amb*env.y+light.y*direct,tb=amb*env.z+light.z*direct;
     if(n==='cockpit')tr=tg=tb=.861+.113*ny+.07*direct;
     if(n==='mirror'){tr=1.47;tg=1.32;tb=1.24}
     if(bright)tr=tg=tb=1;
     if(sign){let f=.36+.52*night;tr+=f*(1-tr);tg+=f*(1-tg);tb+=f*(1-tb)}
     let r0=colors[p]*tr,g0=colors[p+1]*tg,b0=colors[p+2]*tb;
     if(n==='skin'||n==='weave'||n==='hair'){
       let dx=CX-wx,dy=cam.position.y-wy,dz=CZ-wz;
       let rim=1-min(1,abs(nx*dx+ny*dy+nz*dz)/sqrt(dx*dx+dy*dy+dz*dz+.001));
       let f=rim*rim*(n==='skin'?.114:n==='hair'?.062:.082);
       r0+=f;g0+=f*(n==='skin'?.57:.98);b0+=f*(n==='skin'?.36:1.09);
     }
     if(spec){
       let ex=CX-wx,ey=cam.position.y-wy,ez=CZ-wz;
       let id=1/sqrt(ex*ex+ey*ey+ez*ez),ndv=(ex*nx+ey*ny+ez*nz)*id;
       let up=2*ndv*ny-ey*id;
       let gloss=.15+.85*(1-abs(ndv))**3;
       let f=n==='glass'?.18+gloss*.38:gloss*.41;
       let rr=(.34+.52*min(1,max(0,up*2+.28)))*f;
       r0=r0*(1-f*.52)+rr*env.x;g0=g0*(1-f*.52)+rr*env.y;b0=b0*(1-f*.52)+rr*env.z;
     }
     const amount=n==='folk'?uv[i*2+1]:m.uniforms?.soak?.value??0;
     const wet=amount<0?(U.rain.value&&coverHeight(wx,wz)<wy+.38?1:0):amount;
     if(wet&&!bright&&n!=='cockpit'&&n!=='mirror'){
      const cloth=n==='folk'||m.uniforms?.fabric?.value,glossy=spec||n.startsWith('bus');
      const shade=1-wet*(cloth?.36:glossy?.15:.115);
      const gloss=wet*(glossy?.1:cloth?.07:.021)*(.38+ny*ny);
      if(cloth&&z<7){
       const seam=.039*wet*(sin(94*xx+7*yy+zz*84)+sin(yy*53+xx*37));
       r0+=seam*.73;g0+=seam*.9;b0+=seam
      }
      r0=r0*shade+gloss*.68;g0=g0*shade+gloss*.9;b0=b0*shade+gloss
     }
     fog=min(.96,max(0,z-3)*.0065);if(n==='pave'||n==='lake')fog*=.2;
     cr=r0*(1-fog);cg=g0*(1-fog);cb=b0*(1-fog);
     fr=sky.x*fog*255;fg=sky.y*fog*255;fb=sky.z*fog*255;

    }
    if(min(z1,z2,z3)<near)clipped(i,j,k,uv);
    else span(hw+x1*focal/z1,hh-y1*focal/z1,1/z1,uv[i*2],uv[i*2+1],hw+x2*focal/z2,hh-y2*focal/z2,1/z2,uv[j*2],uv[j*2+1],hw+x3*focal/z3,hh-y3*focal/z3,1/z3,uv[k*2],uv[k*2+1]);
  }
 }
 function storm(g){
   const v=g.attributes.position.array,c=g.attributes.color.array;
   const a=new T.Vector3(),b=new T.Vector3();
   for(let j=0;j<g.drawRange.count;j+=2){
    a.fromArray(v,j*3).applyMatrix4(cam.matrixWorldInverse);
    b.fromArray(v,j*3+3).applyMatrix4(cam.matrixWorldInverse);
    if(a.z>-.24||b.z>-.24)continue;
    const x=hw-a.x*focal/a.z,y=hh+a.y*focal/a.z;
    const dx=hw-b.x*focal/b.z-x,dy=hh+b.y*focal/b.z-y;
    const n=max(1,ceil(max(abs(dx),abs(dy))));
    for(let k=0;k<=n;k++){
     const t=k/n,u=round(x+dx*t),f=round(y+dy*t),i=f*W+u;
     if(u<0||u>=W||f<0||f>=H||depth[i]>=-1/(a.z+t*(b.z-a.z)))continue;
     const old=pixels[i],alpha=c[j*4+7]*(.25+.7*t);
     pixels[i]=packed((old&255)*(1-alpha)+205*alpha,((old>>>8)&255)*(1-alpha)+225*alpha,((old>>>16)&255)*(1-alpha)+249*alpha)
    }
   }
 }
 function background(){
  let mist=U.mist.value,s=U.sky.value,light=U.sun.value;
  let v=cam.matrixWorld.elements;
  let sunX=hw+focal*(v[0]*.41-v[2]*.86);
  let sunY=horizon-focal*.31;
  let align=max(0,-v[8]*.41+v[10]*.86);
  for(let y=0;y<H;y++){
    let ratio=sqrt(min(1,max(0,(horizon-y)/focal)));
    let r=255*(mist.x+(s.x-mist.x)*ratio),g=255*(mist.y+(s.y-mist.y)*ratio),b=255*(mist.z+(s.z-mist.z)*ratio);
    if(y>=horizon||align<.58)pixels.fill(packed(r,g,b),y*W,y*W+W);
    else for(let x=0;x<W;x++){
     let d=((x-sunX)**2+(y-sunY)**2)/(focal*focal);
     let glow=(U.winter.value?11/(1+d*24)+76/(1+d*460):d<.00068?255:72/(1+d*40)+126/(1+d*510))*align;
     pixels[y*W+x]=packed(r+glow*light.x,g+glow*light.y,b+glow*light.z)
    }
  }
 }
 // Use the reciprocal depth buffer once for the whole compatibility view,
 // including road and lake. Update a small distance table instead of taking
 // an exponential for every pixel.
 const mistRamp=new Float32Array(513);
 function winterFog(){
   const mist=U.mist.value,phase=.094*CX+.046*CZ+U.time.value*.21;
   const density=(.013+.019*Math.exp(-.095*max(0,cam.position.y-1.5)))*(.96+.093*sin(phase));
   for(let i=0;i<=512;i++){
    const d=max(0,i*.25-3.8)*density;
    mistRamp[i]=1-Math.exp(-d*(.63+.39*d))
   }
   for(let i=0;i<depth.length;i++){
    const inv=depth[i];if(!inv||inv>.26)continue;
    const f=mistRamp[min(512,floor(4/inv))],c=pixels[i];
    pixels[i]=packed((c&255)*(1-f)+255*mist.x*f,((c>>>8)&255)*(1-f)+255*mist.y*f,((c>>>16)&255)*(1-f)+255*mist.z*f)
   }
 }
 function road(){
   const m=cam.matrixWorld.elements,cy=cam.position.y,T=get(U.grit.value),lit=U.sunlight.value,amb=U.ambience.value,mist=U.mist.value;
   for(let y=max(0,ceil(horizon)+1);y<H;y++){
    let h=(hh-y)/focal,q=(m[9]-m[5]*h)/cy,z=1/q;if(z>210||z<=0)continue;
    let stepX=m[0]*z/focal,stepZ=m[2]*z/focal;
    let wx=CX+z*(m[4]*h-m[8])-hw*stepX,wz=CZ+z*(m[6]*h-m[10])-hw*stepZ;
    let t=T[min(6,max(0,floor(Math.log2(z*235/focal))))],tw=t.w,dat=t.d;
    let fog=min(1,max(0,z-4)*.0061);
    let reflect=max(0,.075+rain*.44*(1-cy/z));
    let row=round(horizon-(y-horizon)*.72);
    for(let x=0,i=W*y;x<W;x++,i++,wx+=stepX,wz+=stepZ){
     if(depth[i]>q)continue;
     let tx=floor((wx*.14+256)*tw)%tw,ty=floor((256-wz*.14)*tw)%tw;
     let v=(dat[ty*tw+tx]&255)*(.72-rain*.24);
     let shadow=sunmap[floor((wz-sz)*9+800)*1600+floor((wx-sx)*9+800)]>.25?.0:.89;
     let l=0;
     if(night){
      let a=wx-headX,b=wz-headZ,c=a*dirX+b*dirZ;
      if(c<23&&c>0)l=max(0,1-abs(a*dirZ-b*dirX)/(1.5+c*.29))*(1-c/23)*night*1.86
     }
     const covered=U.rain.value>0&&coverHeight(wx,wz)>0;
     let extra=U.rain.value>0&&!covered?Math.max(0,Math.min(1,(Math.sin(wx*.85)*.34+.41*Math.sin(wz*.18)-.3)*2.95)):0;
     if(extra>.01)v+=extra*(8+Math.sin(57*wz+wx*9+U.time.value*5.4)*7);
     let reflected=pixels[W*max(0,min(H-1,row+floor(v-60)))+x],f=Math.min(.86,reflect*(covered?.19:1)*(.38+v*.005)+extra*.35);
     let r=(amb.x*.77+lit.x*shadow+l)*v*(1-f)+f*(reflected&255);
     let g=(amb.y*.77+lit.y*shadow+l)*v*(1-f)+f*((reflected>>>8)&255);
     let b=(amb.z*.81+lit.z*shadow+l*.73)*v*(1-f)+f*((reflected>>>16)&255);
     pixels[i]=packed(r*(1-fog)+mist.x*255*fog,g*(1-fog)+mist.y*255*fog,b*(1-fog)+mist.z*255*fog);
     depth[i]=q;
    }
   }
 }
 return {
 resize(scale,compact=false){
   let w=innerWidth,h=innerHeight,px=min(devicePixelRatio,Math.sqrt((compact?530000:1450000)/(w*h)))*scale;
   W=canvas.width=preview?210:round(w*px);H=canvas.height=preview?100:round(h*px);hw=W/2;hh=H/2;
   img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H)
 },
 bake,
 render(){
    cam.updateMatrixWorld();world.updateMatrixWorld();pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    clip.setFromProjectionMatrix(pv);CX=cam.position.x;CZ=cam.position.z;
    rain=U.wet.value;night=U.night.value;headX=U.head.value.x;headZ=U.head.value.z;dirX=U.hd.value.x;dirZ=U.hd.value.z;
    focal=cam.projectionMatrix.elements[5]*hh;
    horizon=hh-focal*cam.matrixWorld.elements[9]/cam.matrixWorld.elements[5];
    depth.fill(0);background();
    const shadows=[],list=[],panes=[],lines=[],lakes=[];
    world.traverseVisible(o=>{
      if(preview&&(o.layers.isEnabled(5)||o.isLineSegments))return;
      if(o.isLineSegments&&o.geometry.attributes.color)lines.push(o);
      if(o.material?.name==='windshield'){panes.push(o);return}
      if(o.isMesh&&o.geometry.index){
       if(o.material?.name==='lake')lakes.push(o);
       else if(o.geometry.attributes.tint)list.push(o);
       else if(o.material.map)shadows.push(o)
      }
    });
    for(let o of list)mesh(o);
    for(let o of lakes)mesh(o);
    road();
    for(let o of shadows)mesh(o);
    if(U.winter.value)winterFog();
    for(const o of lines)storm(o.geometry);
    for(const o of panes)mesh(o);
    ctx.putImageData(img,0,0)
 }
 }
}
