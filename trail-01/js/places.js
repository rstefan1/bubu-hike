import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,cylinder,ball,paint,random,batch,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {surface} from '../../mountain/three/nature.js';
import {center,height,stops,stations} from './path.js';

let bark=0x663913,stone=0xafafa9,timber=0x9d5429,logs=0x874125;
const trim=0xffdb94, dark=0x352521;
function place(scene,s,d){
  const x=center(s)+d;
  return group(scene,x,height(s,x),-s);
}
// A little before each landmark, clear of the activity at the stop.
export const stopSigns=stops.map((stop,i)=>{
  const s=stop-1.6,d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+2.41,action:stations[i].short};
});

function label(p,text,w,h,y,z){
  const map=paint(512,128,c=>{
    c.fillStyle='#ffedbd';
    c.font='bold 62px sans-serif';
    c.textAlign='center';
    c.fillText(text,256,86,480);
  });
  mesh(p,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry(w,h),0,y,z);
}
function cabin(p){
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
  label(p,'Cabana Padiș',3.65,.88,4.14,2.71);
  for(let i=0;i<5;i++)box(p,timber,0,.86-i*.19,3+i*.32,2.3,.19,.55);
}
export function cave(p,ice=false){
  const geo=new T.DodecahedronGeometry(1,1);
  ball(p,light(0x101923),0,1,-1,5,6,2);
  for(let j=0;j<=26;j++){
    const a=j*Math.PI/26;
    ball(p,stone,6*Math.cos(a),7*Math.sin(a),0,1.65+random(),2+random(),1.7+random(),geo);
  }
  if(ice)for(let i=0;i<25;i++){
    const h=1+random()*3;
    cylinder(p,0x92e4fc,random()*7-3.5,h/2,1+random(),.05,.44,h,6);
  }
}
function rail(p,n){
  for(let j=0;j<n;j++)box(p,bark,0,.53,-j*1.5,.15,1.3,.15);
  for(const y of [.44,1])box(p,timber,0,y,-.75*(n-1),.13,.14,(n-1)*1.5);
}
export function places(scene,economy){
  if(!economy){
    bark=surface('bark_willow');
    stone=surface('rock_face_03',0xe8edfa);
    timber=new T.MeshLambertMaterial({map:bark.map,color:0xffbc76});
    timber.emissive.setHex(0x65340f);
    logs=timber.clone();
    logs.emissive.setHex(0x51290c);
  }
  const signs=[];
  cabin(place(scene,16,-11));
  function post(s,d,name){
    const p=place(scene,s,d);
    signs.push([s,p]);
    cylinder(p,bark,0,.95,0,.1,.15,2.4);
    box(p,0xfefbf0,0,1.74,.11,.5,.5,.07);
    cylinder(p,s<390?0x0957cd:0xffb400,0,1.74,.16,.17,.17,.02).rotation.x=Math.PI/2;
    if(name){
      box(p,0x593015,0,2.41,0,2.83,.62,.18);
      label(p,name,2.68,.64,2.41,.1);
    }
    batch(p);
  }
  for(const sign of stopSigns)post(sign.s,sign.d,sign.action);
  for(let s=5;s<459;s+=13){
    // Leave space around the playable marker pairs.
    if([44,226,317,343,369].includes(s))continue;
    if((s>=105&&s<=194)||(s>=288&&s<=305)||(s>=402&&s<=448))continue;
    if(stopSigns.every(sign=>Math.abs(sign.s-s)>7))post(s,2.32);
  }
  const bridge=place(scene,84,0);
  bridge.rotation.y=-Math.atan((center(86)-center(82))/4);
  box(bridge,0x409ba8,0,-.08,0,26,.1,3.8);
  for(let j=-6;j<=6;j++)box(bridge,timber,0,-.015,j*.38,3.6,.1,.36);
  for(const a of [-1,1])rail(group(bridge,a*1.68,0,2.25),4);
  const portal=place(scene,301,-6.8);
  portal.rotation.y=.72;
  cave(portal);
  cave(place(scene,467,0),true);
  for(let j=0;j<3;j++){
    const tent=place(scene,396+j*4,j%2?-7:6);
    tent.rotation.y=j*.6;
    cylinder(tent,[0xf69a21,0x357d91,0xdf5522][j],0,1,0,.04,2,2,8);
    cylinder(tent,dark,0,.64,.65,.05,1.48,1.32,8);
  }
  for(let s=226;s<284;s+=2){
    const x=center(s)-3.65,y=height(s,x);
    cylinder(scene,0x555351,x,y+.5,-s,.05,.06,1.22);
    const v=new T.Vector3(center(s+2)-3.65-x,height(s+2)-y,-2);
    const cable=box(scene,0x90959c,x+v.x/2,y+1+v.y/2,-s-1,.05,.05,v.length());
    cable.lookAt(x,y+1,-s);
  }
  scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return s=>{
    for(const [d,post] of signs)post.visible=d>=s-.65;
  };
}
