import * as T from './vendor/three.module.min.js';
import {mesh,box,paint,cylinder,ball,light,random} from './shared/art.js?v=20261219-6';

export function label(p,text,w,h,y,z){
  const map=paint(512,128,c=>{
    c.fillStyle='#ffedbd';
    c.font='bold 62px sans-serif';
    c.textAlign='center';
    c.fillText(text,256,86,480);
  });
  mesh(p,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry(w,h),0,y,z);
}
export function cabin(p,name,stone=0xafafa9,timber=0x9d5429,logs=0x874125){
  const trim=0xffdb94, dark=0x352521;
  p.rotation.y=.53;
  box(p,stone,0,.24,0,6.6,1.55,5.3);
  for(let i=0;i<17;i++)box(p,i%2?timber:logs,0,1+i*.192,0,6.45,.19,5);
  for(let i=0;i<13;i++)box(p,timber,0,4.2+i*.2,0,6.4-i*.49,.2,5);
  for(const a of [-1,1]){
    box(p,0x732f23,1.82*a,5.55,0,4.8,.22,6.6).rotation.z=-a*.68;
    box(p,trim,1.82*a,5.55,3.32,4.83,.18,.15).rotation.z=-a*.68;
    for(let i=0;i<21;i++)box(p,0x57251e,1.82*a,5.65,3-i*.31,4.78,.075,.05).rotation.z=-a*.68;
    box(p,trim,a*1.94,2.52,2.53,1.36,1.54,.12);
    for(const b of [-1,1])for(const d of [-1,1])
      box(p,0x314346,1.94*a+b*.29,2.52+d*.32,2.61,.51,.58,.06);
    box(p,dark,3*a,2.1,3,.18,4,.21);
  }
  box(p,stone,-2,5.4,-1,.78,3,.85);
  box(p,dark,0,2,2.52,1.3,2.38,.2);
  box(p,0x512919,0,4.14,2.61,4,.84,.16);
  label(p,name,3.65,.88,4.14,2.71);
  for(let i=0;i<5;i++)box(p,timber,0,.86-i*.19,3+i*.32,2.3,.19,.55);
}

const red=0xde292c,steel=0x485665;
// A red band, or a dot, or a cross when dot is 'cross'.
export function marker(p,dot,color=red){
  cylinder(p,steel,0,1,0,.065,.09,2.4);
  box(p,0xfffcf4,0,1.71,.1,.76,.76,.08);
  if(dot==='cross')for(const [w,h] of [[.2,.6],[.6,.2]])box(p,color,0,1.71,.16,w,h,.04);
  else if(dot)cylinder(p,color,0,1.71,.15,.235,.235,.03).rotation.x=Math.PI/2;
  else box(p,color,0,1.71,.16,.22,.71,.04);
}

export function summit(p,metres){
  for(let i=0;i<6;i++)ball(p,i%2?0xa9a49c:0x827d77,0,.18+i*.34,0,1.35-i*.18,.36,1-i*.1);
  cylinder(p,steel,0,3,0,.055,.07,3.8);
  for(let j=0;j<3;j++)box(p,[0x174684,0xffce22,red][j],.34+j*.62,4.27,0,.63,1.15,.06);
  box(p,0x663817,0,2.68,0,2.35,.72,.16);
  label(p,metres+' m',2.24,.72,2.68,.09);
}

// One smooth sheet of water with a few glints, w and l units across from the middle.
export function lake(p,w=10,l=16,water=0x218fa9,shine=0x82dfdf){
  ball(p,water,0,0,0,w,.12,l,new T.SphereGeometry(1,40,12));
  const glint=light(shine);
  for(let i=0;i<32;i++){
    const a=i*.82,r=random()*.85;
    box(p,glint,Math.cos(a)*r*w*.9,.13,Math.sin(a)*r*l*.94,.35+random()*1.5,.015,.07);
  }
  return glint;
}
// The bed under it slopes evenly from the shore to the deep.
export function lakeBed(y,lake,x,s,d){
  const {w=10,l=16}=lake,r=Math.hypot((x-lake.x)/w,(s-lake.s)/l);
  if(r>=1.3||d>=-4)return y;
  const clamp=v=>Math.min(1,Math.max(0,v));
  return y+(lake.y+(r-1)*7-y)*clamp((1.3-r)*4)*clamp((-d-4)/2);
}
