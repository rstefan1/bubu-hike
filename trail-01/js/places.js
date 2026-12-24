import {label,cabin} from '../../mountain/three/landmarks.js';
import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,cylinder,ball,random,batch,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {surface} from '../../mountain/three/nature.js';
import {ripples,river} from '../../mountain/three/water.js';
import {lump} from '../../mountain/three/winter.js';
import {center,height,stops,stations,brook} from './path.js';
import {chasm} from './chasm.js';
import {arches} from './kite.js';

let bark=0x663913,stone=0xafafa9,timber=0x9d5429,logs=0x874125;
const dark=0x352521;
function place(scene,s,d){
  const x=center(s)+d;
  return group(scene,x,height(s,x),-s);
}
// A little before each landmark, clear of the activity at the stop.
export const stopSigns=stops.map((stop,i)=>{
  const s=stop-1.6,d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+2.41,action:stations[i].short};
});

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
  cabin(place(scene,16,-11),'Cabana Padiș',stone,timber,logs);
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
    // Leave space for the missions. From s 130 the marks are painted by Bubu.
    if([44,226,317,343,369].includes(s))continue;
    if((s>=105&&s<=194)||(s>=288&&s<=305))continue;
    if(stopSigns.every(sign=>Math.abs(sign.s-s)>7))post(s,2.32);
  }
  const bridge=place(scene,84,0);
  bridge.rotation.y=-Math.atan((center(86)-center(82))/4);
  box(bridge,0x409ba8,0,-.08,0,26,.1,3.8);
  for(let j=-6;j<=6;j++)box(bridge,timber,0,-.015,j*.38,3.6,.1,.36);
  for(const a of [-1,1])rail(group(bridge,a*1.68,0,2.25),4);
  // The brook of the Ponor meadow, from the izbuc to the ponor.
  const flow=economy?null:ripples(),waters=[];
  const stream=economy?new T.MeshLambertMaterial({color:0x46a3ae}):new T.MeshPhongMaterial({color:0x5fb3b8,map:flow,shininess:70,specular:0x4c5f60});
  river({from:brook.from,to:brook.to-.7,off:s=>brook.x(s)-center(s),y:brook.y,half:brook.half*.62},stream,waters,scene,center);
  for(const [at,n] of [[brook.from,9],[brook.to,13]]){
    const p=group(scene,brook.x(at),brook.y(at),-at),ponor=at===brook.to;
    for(let i=0;i<n;i++){
      const a=ponor?-1.9+i*3.8/(n-1):-1.5+i*3/(n-1),r=ponor?2.15:1.55,y=(ponor?.1:.35)+.2*Math.sin(i*5);
      ball(p,0xaaa79b,r*Math.sin(a),y,(ponor?-1:1)*(ponor?-1:1)*-r*Math.cos(a)*(ponor?1:-1),.55+.2*Math.sin(i*3),.6+.25*Math.cos(i*7),.55,lump(i+at,2,.18));
    }
    ball(p,light(0x0c1518),0,ponor?-2.1:.05,ponor?0:.55,ponor?.95:.8,ponor?.2:.42,ponor?.95:.3);
  }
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
  // A wooden rail at the balcony, a cable along the rest of the edge.
  for(let s=201;s<211;s+=1.25){
    const x=center(s)-3.5,y=height(s,x),v=new T.Vector3(center(s+1.25)-3.5-x,height(s+1.25)-height(s),-1.25);
    box(scene,bark,x,y+.5,-s,.15,1.35,.15);
    for(const up of [.5,1.08])box(scene,timber,x+v.x/2,y+up+v.y/2,-s-.625,.12,.13,v.length()+.05).lookAt(x,y+up,-s);
  }
  for(let s=190;s<284;s+=2){
    if(s>199&&s<211)continue;
    const x=center(s)-3.65,y=height(s,x);
    cylinder(scene,0x555351,x,y+.5,-s,.05,.06,1.22);
    const v=new T.Vector3(center(s+2)-3.65-x,height(s+2)-y,-2);
    const cable=box(scene,0x90959c,x+v.x/2,y+1+v.y/2,-s-1,.05,.05,v.length());
    cable.lookAt(x,y+1,-s);
  }
  arches(scene,economy);
  const gap=chasm(scene,economy);
  places.flock=gap;
  scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return (s,time=0)=>{
    gap.update(s,time);
    if(flow)flow.offset.y=-time*.22;
    for(const [at,water] of waters)water.visible=Math.abs(at-s)<75;
    for(const [d,post] of signs)post.visible=d>=s-.65;
  };
}
