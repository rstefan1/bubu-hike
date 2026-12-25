import {light,star} from '../../mountain/three/shared/art.js?v=20261219-6';
import {giftBox,ring,mint} from './objects.js';

export function gift(f){
  const box=f.at(7,-2.92,'Deschide',1.9,2);
  const lid=giftBox(box.model);
  f.settle=()=>{
    lid.rotation.x=-1.85;
    lid.position.y=.93;
    invite.model.removeFromParent();
  };
  const invite=f.at(13,2.7,'Acceptă invitația',2.35);
  const seal=star(invite.model,light(0xffda30),0,1.45,0,.53);
  f.refresh=()=>{
    const open=f.state.step===1;
    lid.rotation.x=open?-1.85:0;
    invite.model.visible=open;
    f.set(open?'Sunt Lică! Mergi la steaua din dreapta ca să vii la petrecere.':
      'Deschide cadoul din stânga, lângă cabană.',[open?invite:box],open?13:7);
  };
  f.tick=()=>{
    seal.rotation.y=.6*Math.sin(f.time*3);
    if(!f.state.step)lid.position.y=.93+.1*Math.max(0,Math.sin(f.time*5));
  };
  f.interact=()=>{
    f.sound('pop');
    f.next(2);
  };
}

export function sparkles(f){
  const drops=[-2.9,2.9,-2.9,2.9].map((d,i)=>{
    const o=f.at(21+7*i,d,'',2.88,1.05);
    o.spark=star(o.model,light(0xffe334),0,2.2,0,.42);
    ring(o.model,0,.23,0,.92,mint).rotation.x=Math.PI/2;
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    drops.forEach((o,i)=>o.model.visible=i>=n);
    f.set('Intră în cerc. Sari după stea cu Space sau ↥.',[drops[n]],drops[n].s,n+'/4');
  };
  f.tick=()=>{
    for(const o of drops)o.spark.rotation.y=.7*Math.sin(f.time*3+o.s);
    if(f.focus&&f.jump>.35){
      f.focus.model.visible=false;
      f.sound('sparkle');
      f.next(4);
    }
  };
}
