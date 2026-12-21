import {group,ball,cylinder,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {cream,gold,ring,wood} from './objects.js';

function owl(p,coat){
  cylinder(p,wood,0,.35,0,.37,.45,.82);
  cylinder(p,0xe9b572,0,.77,0,.36,.36,.04);
  const body=group(p,0,.84,0);
  ball(body,coat,0,.4,0,.42,.49,.35);
  ball(body,cream,0,.36,.18,.33,.36,.21);
  const head=group(body,0,.78,0);
  ball(head,coat,0,0,0,.53,.42,.41);
  for(const d of [-1,1]){
    ball(body,gold,d*.16,0,.2,.11,.07,.15);
    ball(body,coat,d*.37,.38,0,.13,.35,.27).rotation.z=d*.22;
    cylinder(head,coat,d*.33,.32,0,.012,.16,.4,6).rotation.z=-d*.35;
    ball(head,cream,d*.21,0,.31,.235,.25,.13);
    ball(head,gold,d*.21,0,.41,.154,.16,.065);
    ball(head,0x23182e,d*.21,0,.46,.105,.117,.05);
    ball(head,0xffffff,d*.21-.035,.045,.505,.031);
  }
  cylinder(head,0xff8820,0,-.14,.45,.086,.005,.18,5);
  return head;
}

export function owls(f){
  const pair=[-2.65,2.65].map((d,i)=>{
    const o=f.at(378,d,'Hu-hu!',2.64,1.56);
    o.head=owl(o.model,i?0x624681:0xab522b);
    o.halo=ring(o.model,0,1.62,0,.73,light(0xffed63));
    o.halo.visible=false;
    return o;
  });
  // Keep both perches in frame while input is disabled for the duet.
  f.subjects=pair;
  const calls=[0,1,1,0];
  const notes=[330,523];
  let beat=-1,calling=-1,until=0,elapsed=0;
  function call(i){
    calling=i;
    until=f.time+.58;
    f.tone(notes[i],.42);
  }
  function prompt(){
    const n=f.state.step;
    const arrows=calls.slice(n).map(i=>i?'→':'←').join(' ');
    f.set('Repetă chemarea în ordinea săgeților: '+arrows,pair,378,n+'/4');
  }
  f.refresh=()=>{
    if(f.state.step)prompt();
    else f.set('Apropie-te de bufnițe și urmărește cum cântă.',pair,378);
  };
  f.tick=(x,s,dt)=>{
    if(beat<calls.length&&(elapsed||s>375)&&!f.state.step){
      if(!elapsed){
        f.set('Urmărește cercurile luminoase!',[],378);
      }
      elapsed+=dt;
      const next=Math.floor(elapsed/.95);
      if(next!==beat){
        beat=next;
        if(beat<calls.length)call(calls[beat]);
        else prompt();
      }
    }
    pair.forEach((o,i)=>{
      const singing=i===calling&&f.time<until;
      o.halo.visible=singing;
      o.head.position.y=.78+(singing ? .13*Math.sin((until-f.time)*5.4):0);
      o.head.rotation.z=.12*Math.sin(f.time*2+i);
    });
  };
  f.interact=o=>{
    const i=pair.indexOf(o);
    if(i!==calls[f.state.step]){
      f.miss(calls[f.state.step]?'Acum cântă bufnița din dreapta.':'Acum cântă bufnița din stânga.');
      return;
    }
    call(i);
    f.next(calls.length,null);
  };
  f.settle=()=>pair.forEach(o=>{
    o.halo.removeFromParent();
    o.head.position.y=.78;
  });
}
