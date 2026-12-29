// Forward speed is positive towards local -Z. Positive steer/yaw turns left.
// Dimensions are in metres, time in seconds and mass in kilograms. The model
// blends kinematic steering at walking speed with two slip angles above it.
const {abs,min,max,sin,cos,tan,atan,atan2,hypot,sign,exp,PI}=Math;
const clamp=(v,l,h)=>min(h,max(l,v)),follow=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt));
const specs=[
 // mass, wheelbase, static front load share, CoM height, lock, grip, brake, rolling loss, drag, ride frequency, steer response
 [1390,2.65,.56,.53,.61,.97,9.5,.2,.48,1.63,5.8],
 [ 475,1.70,.38,.67,.69,.76,6.3,.27,.68,1.93,6.7],
 [8840,5.37,.39,1.2,.67,.83,6.85,.24,3.72,1.18,3.5],
 [ 184,1.69,.31,.75,.75,.66,4.16,.36,.45,2.08,7.2],
 [ 238,1.48,.49,.61,.56,1.03,9.2,.19,.24,2.3,6.4]
];
export const massOf=(v,n=0)=>specs[v.type][0]+n*68;
export const preset=i=>specs[i];
const g=9.81;
export function motion(){
 return {speed:0,side:0,rate:0,steer:0,delta:0,throttle:0,accel:0,lat:0,slip:0,gear:1,
  rev:0,rpm:0,shift:0,bank:0,grade:0,ground:0,roll:0,rollV:0,pitch:0,pitchV:0,heave:0,heaveV:0,travel:0,braking:false}
}
function spring(d,k,target,hz,ratio,dt){
 const f=hz*2*PI,key=k+'V';
 d[key]+=dt*((target-d[k])*f*f-2*ratio*f*d[key]);
 d[k]=clamp(d[k]+dt*d[key],-.86,.86)
}
function gears(d,v,dt){
 const steps=v.type===2?[4.4,8.1,13,18.5,27]:v.type===0?[8.4,14,21,28,39]:v.type===4?[9,15,22,29,36,43]:[5,9.3,13,19];
 const s=abs(d.speed);
 d.shift=max(0,d.shift-dt);
 if(v.type===3){d.rev=0;d.rpm=0;return}
 let old=d.gear;
 if(d.shift===0&&d.gear<steps.length&&s>steps[d.gear-1]*(.78+.2*d.throttle))d.gear++;
 if(d.gear>1&&s<steps[d.gear-2]*.61)d.gear--;
 if(d.gear!==old)d.shift=v.type===2?.31:v.type===4?.095:.18;
 const rev=clamp(s/steps[d.gear-1]+d.throttle*.12,.04,1);
 d.rev=follow(d.rev,rev,d.shift>.01?14:8,dt);
 d.rpm=(v.type===2?635:880)+d.rev*[5150,4530,1920,0,8530][v.type]
}
// Fit a road plane to the tyre contacts. Three wheel layouts use the
// real front or rear axle width. A motorbike has no lateral wheel pair.
export function terrain(d,wheels,sample){
 let y=0,ny=0,fy=0,ry=0,fn=0,rn=0,front=0,rear=0,bank=0,spread=0;
 for(const tyre of wheels){
   const x=tyre.hub.position.x,z=tyre.z,h=sample(x,z);
   tyre.ground=h;y+=h;ny++;
   if(z<0){fy+=h;fn++;front-=z}else{ry+=h;rn++;rear+=z}
   bank+=h*x;spread+=x*x
 }
 const old=d.ground;
 d.ground=ny?y/ny:0;
 d.bank=spread?clamp(bank/spread,-.14,.14):0;
 d.grade=fn&&rn?(fy/fn-ry/rn)/(front/fn+rear/rn):0;
 if(abs(d.speed)>1){
   const change=d.ground-old;
   d.heaveV+=change*min(4,abs(d.speed)*.73);
   d.pitchV+=change*1.2
 }
}
export function integrate(d,v,dt,turn,input,park,wet,flood,load=0,offRoad=false){
 let [mass,L,front,h,lock,mu,brake,rolling,drag,hz,response]=specs[v.type];
 const weight=massOf(v,load),s=abs(d.speed),wheel=turn,loaded=mass/weight;
 const reverse=input*d.speed<-.001;
 const grip=mu*(flood?.48:wet?.695:1)*(offRoad?.78:1);
 const av=grip*g;
 d.braking=park||reverse;
 d.steer=follow(d.steer,wheel,response*(wheel===0?1.46:1)*(1-.25*min(1,s/26)),dt);
 // Limit lock as the speed rises. There is still enough steering range to exceed the grip limit.
 d.delta=d.steer*lock/(1+s*s/(v.type===2?176:v.type===4?76:130));
 d.throttle=follow(d.throttle,(d.braking||v.hp<=0)?0:abs(input),input?8:14,dt);
 gears(d,v,dt);
 const loss=rolling+drag*s*s/weight+(flood?.105*s:wet?.015*s:0)+(offRoad?.13*s:0);
 let drive=0;
 const top=v.speed*(wet?.88:1)*(flood?.72:1)*(.48+.52*v.hp/100);
 if(d.braking){
  const braking=min(av*(park?.94:1),brake*(park?1.01:1.08)*Math.sqrt(loaded)*(flood?.65:wet?.84:1));
  drive=-sign(d.speed)*min(s/dt,braking+loss)
 }else if(input&&v.hp>0){
  const factor=(1-.67*min(1,s/top)**1.63)*(d.shift>0?.41:1);
  const torque=(input>0?v.acc:2.86)*d.throttle*factor*loaded;
  drive=sign(input)*min(torque,av*.87)-sign(d.speed)*min(loss,s/dt);
 }else{
  const coast=loss+(v.type===3?.055:.48)+d.rev*.38;
  drive=-sign(d.speed)*min(s/dt,coast)
 }
 if(s>top)drive-=sign(d.speed)*(s-top)*2.25;
 // Apply load transfer and a shared friction budget for braking and cornering.
 const q=clamp(front-d.accel*h/(L*g),.18,.83),frontL=L*(1-front),rearL=L*front;
 // As weight moves to the outer tyres the unloaded pair lose grip
 // slightly faster than the other pair gain it.
 const transfer=v.type===4?0:clamp(abs(d.lat)*h/(max(v.width,.9)*g),0,.55);
 const friction=av*(1-.27*transfer**2)*Math.sqrt(max(.145,1-(drive/av)**2*.92));
 const a=atan2(d.side-d.rate*frontL,max(2.8,s))+d.delta*sign(d.speed);
 const b=atan2(d.side+d.rate*rearL,max(2.8,s));
 const ff=q*friction*Math.tanh(11.6*a/grip);
 const fr=(1-q)*friction*Math.tanh(13.5*b/grip)*(park?.37:1);
 const slipBlend=clamp((s-1.5)/3.8,0,1);
 const target=d.speed*tan(d.delta)/L;
 const inertia=L*L*(v.type===2?.31:.265);
 const dynamicRate=d.rate+((ff*frontL-fr*rearL)/inertia-d.rate*.32)*dt;
 d.rate=clamp(dynamicRate*slipBlend+follow(d.rate,target,22,dt)*(1-slipBlend),-1.64,1.64);
 const lateral=ff+fr;
 d.side+=(d.speed*d.rate-lateral)*dt;
 d.side=follow(d.side,-rearL*d.rate,(1-slipBlend)*19+.6,dt);
 d.side=clamp(d.side,-max(.32,s*.53),max(.32,s*.53));
 d.lat=follow(d.lat,lateral*slipBlend+d.speed*d.rate*(1-slipBlend),13,dt);
 let rollingSpeed=d.speed+dt*(drive-d.side*d.rate);
 if(!input||d.braking){
   if(sign(rollingSpeed)!==sign(d.speed)||abs(rollingSpeed)<.031)rollingSpeed=0
 }
 d.speed=clamp(rollingSpeed,v.type===3?-2.4:-5.2,v.speed);
 d.accel=follow(d.accel,drive,12,dt);
 d.slip=follow(d.slip,clamp((abs(b)-.089)*2.43+(park?s*.075:0),0,1),11,dt);
 d.travel+=dt*d.speed;
 const t=d.travel;
 const rough=clamp(s/5,0,1)*(offRoad?.034:.012);
 const tracks=t=>rough*(.68*sin(t*1.44)+.38*sin(t*4.26)+.27*cos(t*7.27));
 const fore=tracks(t+L*(1-front)),aft=tracks(t-L*front);
 const bump=fore*front+aft*(1-front);
 const lean=v.type===4?atan(d.lat/g)*.82:-d.lat*[.0108,.0154,.0135,.012,0][v.type];
 spring(d,'roll',clamp(lean,-.71,.71)+.27*bump+d.bank,hz*.94,.72,dt);
 spring(d,'pitch',clamp(d.accel*h/L*.026,-.097,.09)+(fore-aft)/L+d.grade,hz,.65,dt);
 spring(d,'heave',bump,hz*1.48,.6,dt);
 if(abs(d.speed)<.03){d.rate=follow(d.rate,0,20,dt);d.side=follow(d.side,0,19,dt)}
 return d
}
// Oriented rectangle contact. Normal points from the obstacle to the driver.
// Reuse for the moving fleet and the rotated static city collision boxes.
export function contact(v,x,z,yaw,o){
 const dx=x-o.x,dz=z-o.z;
 const C=cos(yaw),S=sin(yaw),c=o.c??cos(o.yaw),s=o.s??sin(o.yaw);
 const ww=v.width*.481,ll=v.len*.487,w=o.w??o.width*.481,l=o.d??o.len*.487;
 const cc=abs(C*c+S*s),ss=abs(C*s-S*c);
 let depth=Infinity,nx=0,nz=0;
 const axis=(ax,az,r)=>{
  const u=dx*ax+dz*az,p=r-abs(u);
  if(p<=0)return false;
  if(p<depth){depth=p;nx=u>=0?ax:-ax;nz=u>=0?az:-az}
  return true
 };
 if(!axis(C,-S,ww+w*cc+l*ss)||!axis(S,C,ll+l*cc+w*ss)||
    !axis(c,-s,w+ww*cc+ll*ss)||!axis(s,c,l+ll*cc+ww*ss))return null;
 const right=C*nx-S*nz,along=S*nx+C*nz;
 const hx=abs(right)>.78?-sign(right)*ww:clamp(-dx*C+dz*S,-ww,ww);
 const hz=abs(along)>.78?-sign(along)*ll:clamp(-dx*S-dz*C,-ll,ll);
 return {depth,nx,nz,hx,hz,x:x+hx*C+hz*S,z:z-hx*S+hz*C,other:o.type===undefined?null:o}
}
export function impulse(d,v,yaw,hit,load=0){
 const {nx,nz,hx,hz,other}=hit;
 const m=massOf(v,load),m2=other?massOf(other):Infinity;
 const C=cos(yaw),S=sin(yaw),right=nx*C-nz*S,forward=-nx*S-nz*C;
 const closing=-(d.speed*forward+d.side*right+(other?other.vel*(sin(other.yaw)*nx+cos(other.yaw)*nz):0));
 if(closing<=.01)return 0;
 const impulse=closing*(other?1.15:1.09)/(1/m+1/m2);
 const dv=impulse/m;
 d.speed=(d.speed+dv*forward)*.94;d.side=(d.side+dv*right)*.87;
 const twist=(hz*right+hx*forward)*dv;
 d.rate+=clamp(twist*4/(v.len*v.len+v.width*v.width),-.89,.89);
 d.rollV+=clamp(-dv*right*.13,-1.6,1.6);
 d.pitchV+=clamp(dv*forward*.088,-1.2,1.2);
 hit.push=impulse/m2;hit.closing=closing;
 return dv
}
