import {snap,nodes} from './streets.js';
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// All-pairs shortest paths over the junctions. Start and end projections are
// inserted per request, so a destination on the current road needs no detour.
const n=nodes.length;
const length=nodes.map(()=>new Float64Array(n).fill(Infinity));
const next=nodes.map(()=>new Int16Array(n).fill(-1));
for(const {index:i,links} of nodes){
 length[i][i]=0;
 for(const {n:j,e} of links){length[i][j.index]=e.length;next[i][j.index]=j.index}
}
for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
 const via=length[i][k]+length[k][j];
 if(via<length[i][j]-1e-6){length[i][j]=via;next[i][j]=next[i][k]}
}
export function route(p,d){
 if(!d)return {path:[],length:0};
 const a=snap(p),b=snap(d);
 let best=a.e===b.e?dist(a,b):Infinity,ends=null;
 for(const i of [a.e.a,a.e.b])for(const j of [b.e.a,b.e.b]){
   let trial=dist(a,i)+length[i.index][j.index]+dist(j,b);
   if(trial<best){best=trial;ends=[i.index,j.index]}
 }
 const path=[];
 function push(p){
  const v=path.at(-1),u=path.at(-2);
  if(v&&dist(v,p)<.01)return;
  if(u&&Math.abs(dist(u,v)+dist(v,p)-dist(u,p))<1e-7)path.pop();
  path.push({x:p.x,z:p.z})
 }
 push(a);
 if(ends){
   let [i,j]=ends;push(nodes[i]);
   for(let k=0;i!==j&&k<n;k++){i=next[i][j];push(nodes[i])}
 }
 push(b);
 return {path,length:best};
}
