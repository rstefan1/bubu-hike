import {signpost} from './sign.js';
import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,cylinder,ball,line,batch,light,random} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label,cabin} from '../../mountain/three/landmarks.js';
import {center,height,stops,stations,altitude,lakes} from './path.js';

const red=0xde292c,wood=0x663817,steel=0x485665;
export const stopSigns=stops.map((s,i)=>{
  const d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+1.55,action:stations[i].short};
});

export function marker(p,dot,color=red){
  cylinder(p,steel,0,1,0,.065,.09,2.4);
  box(p,0xfffcf4,0,1.71,.1,.76,.76,.08);
  if(dot)cylinder(p,color,0,1.71,.15,.235,.235,.03).rotation.x=Math.PI/2;
  else box(p,color,0,1.71,.16,.22,.71,.04);
}

function chairlift(p){
  for(const x of [-1,1]){
    cylinder(p,steel,x,3,0,.17,.22,6);
    box(p,0xf2a524,x,1,0,.6,2,.6);
  }
  box(p,red,0,6,0,5,.65,2.3,.16);
  label(p,'PARÂNG',3.3,.72,6,1.17);
  for(const side of [-1,1]){
    const x=side*1.85;
    line(p,steel,[[x,5.6,-5],[x,5.6,0],[x,3,22]],.045);
    for(let i=0;i<3;i++){
      const chair=group(p,x,5.6-i*.79,i*7);
      cylinder(chair,steel,0,-.8,0,.05,.05,1.6);
      box(chair,0x24639b,0,-1.7,0,2.2,.68,.16,.08);
      box(chair,red,0,-2,.35,2.2,.2,.91,.08);
      for(const d of [-1,1])box(chair,steel,d,-1.7,.37,.075,.09,.86);
    }
  }
}

function summit(p,s){
  for(let i=0;i<6;i++)ball(p,i%2?0xa9a49c:0x827d77,0,.18+i*.34,0,1.35-i*.18,.36,1-i*.1);
  cylinder(p,steel,0,3,0,.055,.07,3.8);
  for(let j=0;j<3;j++)box(p,[0x174684,0xffce22,red][j],.34+j*.62,4.27,0,.63,1.15,.06);
  box(p,wood,0,2.68,0,2.35,.72,.16);
  label(p,altitude(s)+' m',2.24,.72,2.68,.09);
}

export function places(scene,economy){
  const models=[];
  function place(s,d){
    const x=center(s)+d,p=group(scene,x,height(s,x),-s);
    models.push([s,p]);
    return p;
  }
  const signs=stopSigns.map(({s,d,action})=>{
    const p=place(s,d);
    signpost(p,action,s>=stops[4]);
    return p;
  });
  const lift=place(19,-9);
  lift.position.y=height(13)-.6;
  chairlift(lift);
  const peaks=stops.slice(1,4).map(s=>{
    const p=place(s,-4.75);
    summit(p,s);
    return p;
  });
  for(const {s,x,y} of lakes){
    const p=place(s,x-center(s));
    p.position.y=y;
    ball(p,0x218fa9,0,0,0,10,.12,16,new T.SphereGeometry(1,40,12));
    for(let i=0;i<32;i++){
      const a=i*.82,r=random()*.85;
      box(p,light(0x82dfdf),Math.cos(a)*r*9,.13,Math.sin(a)*r*15,.35+random()*1.5,.015,.07);
    }
  }
  cabin(place(466,-5),'Groapa Seacă');
  // Distant crags frame the exposed ridge even in software mode.
  for(let s=12;s<445;s+=9){
    for(const side of [-1,1]){
      const p=place(s,side*(32+random()*8));
      const h=12+random()*20;
      p.position.y=height(s)-12;
      const rock=cylinder(p,0x697f8c,0,h/2,0,.3,13,h,6);
      rock.rotation.z=(random()-.5)*.51;
      if(h>26)cylinder(rock,0xe6eef0,0,h*.415,0,.31,2.55,h*.17,6);
    }
  }
  for(const [,p] of models){
    batch(p);
    if(!economy)p.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
  }
  const pointer=mesh(scene,light(0xffd24b),new T.ConeGeometry(.255,.39,5));
  pointer.name='stop-pointer';
  pointer.rotation.z=Math.PI;
  return (s,time,sign)=>{
    pointer.visible=!!sign&&sign.s-s<70;
    if(pointer.visible){
      pointer.position.set(sign.x,height(sign.s,sign.x)+3.53+.09*Math.sin(time*4),-sign.s);
      pointer.rotation.y=time*2;
    }
    for(const [at,p] of models)p.visible=Math.abs(at-s)<80;
    peaks.forEach((peak,i)=>peak.visible=stops[i+1]>=s-1&&stops[i+1]<s+70);
    signs.forEach((post,i)=>post.visible=stops[i]>=s-.65&&stops[i]<s+70);
  };
}
