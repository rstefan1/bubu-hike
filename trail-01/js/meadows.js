import {group,ball,cylinder,light,star,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {giftBox,ring,cream,mint} from './objects.js';

import {meadowFlower,leaves} from './blossoms.js';

export function gift(f){
  const box=f.at(7,-2.92,'Deschide',1.9,2);
  const lid=giftBox(box.model);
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
  f.interact=()=>f.next(2);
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
      f.next(4);
    }
  };
}

export function wings(f){
  const flowers=[2.65,-2.65,2.65].map((d,i)=>{
    const o=f.at(53+i*11,d,'',2.55,1.82);
    o.flap=meadowFlower(o.model,i);
    return o;
  });
  let rest=0;
  f.refresh=()=>{
    const n=f.state.step;
    f.set('Oprește-te lângă floare. Lasă fluturele să se așeze.',[flowers[n]],flowers[n].s,n+'/3');
  };
  f.tick=(x,s,dt)=>{
    if(f.focus&&!f.moving&&!f.jump)rest+=dt;
    else rest=0;
    flowers.forEach((o,i)=>{
      const left=i<f.state.step?0:i===f.state.step?Math.max(0,1-rest/1.6):1;
      o.flap(f.time,left*left*(3-2*left));
    });
    if(rest>1.95){
      rest=0;
      f.next(3);
    }
  };
}

export function dandelions(f){
  const white=light(0xfffdf0);
  const plants=[-2.7,2.7,-2.7].map((d,i)=>{
    const o=f.at(93+6*i,d,'Suflă',2.24,1.65);
    cylinder(o.model,0x589526,0,.68,0,.045,.065,1.36);
    const base=group(o.model);
    leaves(base,true);
    batch(base);
    ball(o.model,0xc0ad56,0,1.36,0,.14);
    o.puff=group(o.model,0,1.36,0);
    o.puff.visible=i>=f.state.step;
    // Spread the tufts over a sphere, each on its own slender stalk.
    o.seeds=Array.from({length:32},(_,j)=>{
      const a=j*2.4,y=(j+.5)/16-1;
      const tuft=group(o.puff);
      tuft.rotation.set(0,a,Math.acos(y),'YXZ');
      cylinder(tuft,cream,0,.23,0,.012,.014,.39,4);
      ball(tuft,white,0,.44,0,.16,.09,.16);
      return tuft;
    });
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    const side=plants[n].d<0?'stânga':'dreapta';
    f.set('Mergi la păpădia din '+side+' și apasă „Suflă”.',[plants[n]],plants[n].s,n+'/3');
  };
  f.interact=o=>{
    o.blown=f.time;
    if(o===plants[2]){
      f.set('Trei dorințe au prins aripi!',[],o.s,'3/3');
    }else f.next(3);
  };
  f.tick=()=>{
    for(const o of plants){
      if(o.blown===undefined||!o.puff.visible)continue;
      const t=f.time-o.blown;
      if(t>=2){
        o.puff.visible=false;
        if(o===plants[2])f.next(3);
        continue;
      }
      o.seeds.forEach((seed,j)=>{
        const u=Math.max(0,t-(j%5)*.045);
        seed.rotation.z=Math.acos((j+.5)/16-1)*Math.exp(-4*u)+.22*Math.sin(4*u);
        seed.position.set(-Math.sign(o.d)*u*(.65+.55*Math.sin(j)),
          u*(.55+.12*(j%7))+.13*Math.sin(u*4),-u*(1+.7*Math.cos(j)));
        seed.scale.setScalar(Math.min(1,(2-t)*2));
      });
    }
  };
}
