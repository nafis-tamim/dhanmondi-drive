import {bridgeZ} from './streets.js';

// Rendering, the pedestrian controller and the optional tour all share this
// profile. A spot on the street below the deck is a separate walkable level.
export const bridges=[bridgeZ,605,784];
export const stairX=11.6,entry=9.3,deckHeight=5.68,landingEdge=1.5,steps=26;
export const tread=(entry-landingEdge)/steps,rise=(deckHeight-.121)/steps;
const {abs,sign,min,max}=Math;
// Match the outer limit of each landing to its flight so walking up to
// the end rail and turning ninety degrees always leads down the stairs.
const clearance=.69,deckHalfWidth=1.086;
export const heightAt=d=>.121+min(steps,max(0,(entry-d)/tread))*rise;

export function entrance(p){
 if(abs(abs(p.x)-stairX)>1.24||p.y>.35)return;
 for(const z of bridges){
   const side=sign(p.x),d=(p.z-z)*side;
   if(d>=entry-.08&&d<entry+2.45)return {side,z}
 }
}

// A returned false means a rail or the low underside of a flight. Null
// leaves the street, shops and vehicles to the general collision solver.
export function bridgeStep(current,x,z){
 if(!current&&(abs(x)<stairX-1.23||abs(x)>stairX+1.23))return null;
 const centre=current?.centre??bridges.find(c=>abs(z-c)<=entry);
 if(centre===undefined)return null;
 const dz=z-centre,dist=abs(dz),side=sign(x);
 if(current){
   if(dist>entry)return null;
   if(dist<=deckHalfWidth&&abs(x)<=stairX+clearance)return {centre,h:deckHeight,stairs:false};
 }
 const inside=abs(abs(x)-stairX)<=clearance&&side*dz>0;
 if(current&&!inside)return false;
 const h=heightAt(dist);
 if(!current){
   if(inside&&dist>entry-.17)return {centre,h,stairs:true};
   if(dist>=landingEdge&&abs(abs(x)-stairX)<1.2&&side*dz>0&&h<2.22)return false;
   return null
 }
 return {centre,h,stairs:dist>deckHalfWidth}
}
