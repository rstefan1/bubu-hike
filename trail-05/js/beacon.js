import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,mat,cloth,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {person} from '../../mountain/three/people.js';
import {createDog} from '../../mountain/three/dog.js';
import {puffs,hoop,chase,clamp,lerp,turnTo} from '../../mountain/three/play.js';
import {weather} from './light.js';
import * as path from './path.js';

// An exercise of the mountain rescuers. Three backpacks with a transmitter lie
// under the snow. The beeps come faster near them. Bubu checks the place with
// a probe and the dog digs.
const {center,height,exercise}=path;
const buried=[[242,3.6,0x2f7fd0],[254,-4.7,0xf2a72c],[246,-1.4,0x7b57b8]];
const near=1.05,digs=2.1;

function backpack(p,color){
  const main=mat(color,cloth),dark=mat(0x2b333d,cloth);
  box(p,main,0,.42,0,.62,.78,.36,.13);
  box(p,main,0,.3,.21,.46,.36,.16,.07);
  box(p,dark,0,.8,.02,.56,.13,.38,.06);
  for(const s of [-1,1]){
    box(p,dark,s*.33,.32,0,.08,.38,.24,.03);
    box(p,dark,s*.17,.42,-.2,.09,.62,.05,.02);
    box(p,0xf6e7c8,s*.13,.56,.19,.035,.3,.02);
  }
  const loop=mesh(p,dark,new T.TorusGeometry(.09,.02,6,16),0,.88,-.08);
  loop.scale.y=.8;
  // The transmitter on top blinks.
  box(p,0xff7a1f,.0,.93,.08,.24,.09,.16,.03);
  return ball(p,light(0xff3b2e),0,.985,.08,.03);
}

export function beaconSearch(f){
  const start=f.at(232.4,1.5,'Ia aparatul de căutare',.1,1.8);
  const rx=center(233.4)+2.7,rescuer=person(f.root,{size:1.02,jacket:0xd7281f,trim:0xf6c631,trousers:0x23262e,hat:0x2f6fc4,hair:0x9a5a2c,braids:true,pack:0x23262e});
  rescuer.root.position.set(rx,height(233.4,rx)-.02,-233.4);
  f.solid=[{s:233.4,x:rx,r:.35}];
  f.begin=227;
  // Snow churned up for the exercise, and a flag at every corner.
  const field=group(f.root);
  for(let i=0;i<34;i++){
    const s=exercise.s+(i*.7549%1*2-1)*(exercise.half-1),x=center(s)+(i*.5698%1*2-1)*5.7,r=.13+.17*(i*.27%1);
    ball(field,0xeaf1fc,x,height(s,x)+r*.25,-s,r*1.3,r*.7,r,lump(i%7,1,.16));
  }
  for(const s of [235.5,259.5])for(const d of [-5.8,5.8]){
    const x=center(s)+d,y=height(s,x);
    cylinder(field,0x8a5a34,x,y+.7,-s,.03,.035,1.5);
    box(field,0xf26a1f,x+.24,y+1.28,-s,.46,.3,.03);
  }
  batch(field);

  const dog={errand:null,heel:false,happy:0,dig:false,x:0,s:0},walkDog=createDog(f.root,path,dog,{pale:.62,vest:true});
  const dust=puffs(f.root,0xffffff,24,.12);
  const finds=buried.map(([s,d,color],i)=>{
    const x=center(s)+d,y=height(s,x),root=group(f.root,x,y,-s),pit=group(root),pack=group(root);
    // The pit: a rim of dug snow with a blue shade in the middle.
    ball(pit,0x9fb6da,0,.0,0,.74,.07,.62);
    for(let k=0;k<13;k++){
      const a=k/13*Math.PI*2,r=.92+.12*Math.sin(k*2.3);
      ball(pit,0xf6faff,r*Math.cos(a),.05,r*.86*Math.sin(a),.3,.2+.07*(k%3),.27,lump(k%5+1,1,.12));
    }
    batch(pit);
    const lamp=backpack(pack,color);
    pack.rotation.set(-.12,.5-i*.5,.1);
    return {s,x,root,pit,pack,lamp};
  });
  // The probe: a long, thin rod with a red mark every 40 cm.
  const probe=group(f.root),rod=group(probe);
  for(let i=0;i<7;i++)cylinder(rod,i%2?0xd7281f:0xf4f6f8,0,.2+i*.4,0,.026,.026,.4,7);
  batch(rod);
  // The device floats over Bubu: an arrow and lamps that fill near the pack.
  const device=group(f.root);
  box(device,0xff7a1f,0,0,0,1.16,.9,.12,.09);
  box(device,0x15242c,0,.1,.05,.98,.54,.05,.04);
  const arrow=group(device,0,.1,.09),bolt=light(0xffd24b);
  const tip=mesh(arrow,bolt,new T.ConeGeometry(.17,.24,3),0,.1,0);
  tip.scale.z=.15;
  box(arrow,bolt,0,-.09,0,.1,.2,.03);
  const lamps=Array.from({length:6},(_,i)=>ball(device,light(0x31434d),-.375+i*.15,-.3,.07,.048,.048,.02));
  const wave=hoop(f.root,1,0x58b7e8,.035);
  const search=f.hold('Împinge sonda');
  const cold=new T.Color(0x4aa8ea),warm=new T.Color(0xffc52e),hot=new T.Color(0xf0392b),tint=new T.Color();

  let away=[0,-1],beep=0,since=9,poke=0,hit=false,digging=0,hunt=0,helped=false,took=0,tries=0;
  const which=()=>f.state.step-1;
  f.beacon={finds,dog,get digging(){return digging;}};
  f.ready=()=>!digging&&!poke;
  f.refresh=()=>{
    const n=which();
    finds.forEach((o,i)=>{o.pit.visible=o.pack.visible=i<n;});
    device.visible=n>=0;
    arrow.visible=n===0;
    wave.visible=false;
    hunt=0;helped=false;
    dog.errand=n<0?{s:232.6,x:center(232.6)+4.4,face:Math.atan2(-1,.4)}:null;
    if(n<0)return f.set('O salvamontistă și câinele Fulg se antrenează. Ia de la ea aparatul de căutare!',[start],start.s+1.2,'');
    f.set(['Urmează săgeata de pe aparat. Bip-urile sunt mai dese? Ești pe drumul bun!','Acum fără săgeată! Plimbă-te și ascultă: mai des înseamnă mai aproape.','Ecranul a înghețat de frig! Te ajută doar bip-urile și cercurile de la picioare.'][n],[search],exercise.s+exercise.half,n+'/3');
  };
  f.interact=o=>{
    if(o===start){
      f.next(4);
      return f.say('Aparatul prinde semnalul de sub zăpadă. Oricine merge iarna pe munte poartă unul!',3.6);
    }
    const a=f.heading,px=f.x+.62*Math.sin(a),ps=f.s-.62*Math.cos(a),goal=finds[which()];
    const far=Math.min(Math.hypot(goal.s-f.s,goal.x-f.x),Math.hypot(goal.s-ps,goal.x-px));
    hit=far<near;
    poke=1.15;
    f.sound('snow',{gain:.6});
    probe.position.set(px,height(ps,px),-ps);
    if(hit){
      f.sound('tock');
      f.say('Toc! Sonda a lovit ceva. Fulg, sapă!',3);
      digging=digs+1.2;
      // Bubu steps back and the dog digs from the other side.
      const dx=f.x-goal.x,ds=f.s-goal.s,l=Math.hypot(dx,ds);
      away=l>.3?[dx/l,ds/l]:[-Math.sin(a),Math.cos(a)];
      dog.errand={s:goal.s-away[1]*1.25,x:goal.x-away[0]*1.25,face:Math.atan2(away[0],-away[1]),run:true};
    }else{
      tries++;
      f.miss(far>4?'Sonda nu atinge nimic: ești încă departe. Mergi încotro bip-urile se îndesesc.':'Aproape! Mișcă-te câte puțin și oprește-te unde bip-urile sunt cele mai dese.');
    }
  };
  f.tick=(x,s,dt)=>{
    const n=which(),t=f.time;
    dust.tick(dt);
    weather.gust=chase(weather.gust,.08,1,dt);
    f.back=1.1;f.up=.9;
    walkDog({s,x,heading:f.heading,moving:f.moving,time:t,portrait:innerHeight>innerWidth,viewing:false});
    rescuer.animate(t,0,n<0||t%8<1.4?1:0);
    turnTo(rescuer.root,Math.atan2(x-rx,233.4-s),5,dt);
    finds.forEach((o,i)=>{o.lamp.visible=(t*1.6+i*.4)%1<.5;});
    // The probe slides in, stops, and comes out.
    poke=Math.max(0,poke-dt);
    probe.visible=poke>0;
    if(poke)rod.position.y=-(hit?.75:1.5)*Math.sin(Math.PI*clamp(1-poke/1.15,0,1))**.6;
    if(n<0)return;
    took+=dt;hunt+=dt;
    // She finds her way by the beeps.
    f.quiet=true;
    const goal=finds[n],far=Math.hypot(goal.s-s,goal.x-x),close=clamp(1-(far-.5)/13,0,1);
    f.goal={s,x};
    if(close<.6)tint.lerpColors(cold,warm,close/.6);else tint.lerpColors(warm,hot,(close-.6)/.4);
    f.pace=lerp(1,.62,clamp((close-.75)/.25,0,1));
    device.position.set(x,height(s,x)+2.75+.04*Math.sin(t*2),-s);
    arrow.rotation.z=chase(arrow.rotation.z,-Math.atan2(goal.x-x,goal.s-s),7,dt);
    if(digging){
      digging=Math.max(0,digging-dt);
      f.counter=n+'/3';
      wave.visible=false;
      const bs=goal.s+away[1]*1.8,bx=goal.x+away[0]*1.8;
      if(Math.hypot(bs-s,bx-x)>.06)f.put(chase(s,bs,5,dt),chase(x,bx,5,dt),Math.atan2(-away[0],away[1]));
      const there=Math.hypot(dog.s-dog.errand.s,dog.x-dog.errand.x)<.25;
      // He digs only once he is there.
      if(!there)digging=Math.max(digging,digs);
      dog.dig=there&&digging>.25;
      if(dog.dig){
        goal.pit.visible=true;
        goal.pit.scale.setScalar(clamp(1-(digging-.25)/digs,.15,1));
        beep-=dt;
        if(beep<=0){beep=.17;dust.burst(goal.x-.2,height(goal.s,goal.x)+.1,-goal.s,1.05,4);f.sound('dig');}
      }
      goal.pack.visible=digging<.7;
      goal.pack.position.y=lerp(0,-.7,clamp(digging/.7,0,1));
      if(digging)return;
      dog.dig=false;dog.errand=null;dog.happy=3;
      goal.pit.scale.setScalar(1);
      f.sound('bark',{at:dog});
      f.next(4);
      if(n<2)f.say(['Primul rucsac! Bravo, Fulg!','Al doilea! Mai e unul singur.'][n],2.6);
      return;
    }
    // The number on the device, until the screen freezes.
    f.counter=n+'/3 · '+(n<2?far.toFixed(1).replace('.',',')+' m':'?? m');
    beep-=dt;since+=dt;
    if(beep<=0){
      beep=lerp(1.15,.13,close**1.35);
      since=0;
      f.sound('beep',{rate:lerp(.75,1.4,close)});
    }
    const lit=Math.round(close*6);
    lamps.forEach((o,i)=>o.material.color.set(n<2&&i<lit?tint:0x31434d));
    const grow=since/.42;
    wave.visible=grow<1;
    wave.position.set(x,height(s,x)+.09,-s);
    wave.scale.setScalar(.6+1.1*grow);
    wave.material.color.copy(tint);
    // After a while the dog helps: he sniffs round the place.
    if(hunt>24&&!helped){
      helped=true;
      dog.errand={s:goal.s-1.6,x:goal.x-Math.sign(goal.x-center(goal.s))*1.2};
      f.say('Fulg miroase ceva! Mergi după el.',3);
      f.sound('bark',{at:dog});
    }
  };
  f.settle=()=>{
    device.visible=wave.visible=probe.visible=false;
    weather.gust=0;
    finds.forEach(o=>{o.pit.visible=o.pack.visible=true;o.pit.scale.setScalar(1);o.pack.position.y=0;});
    dog.dig=false;
    dog.errand={s:233.6,x:rx-1.3,face:Math.PI};
    dog.happy=4;
  };
  // Afterwards the dog goes back to the rescuer and sits down.
  f.animateScenery=time=>{
    walkDog({s:dog.errand.s,x:dog.errand.x+1.3,heading:Math.PI,moving:false,time,portrait:false,viewing:false});
    rescuer.animate(time,0,time%9<1.7?1:0);
    finds.forEach((o,i)=>{o.lamp.visible=(time*1.6+i*.4)%1<.5;});
  };
}
