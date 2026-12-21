import {group,ball,box,cylinder} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ring,wood,cream,mint,gold} from './objects.js';

function paddle(parent){
  const blade=group(parent);
  box(blade,mint,0,.81,0,.38,.26,.48,.03);
  for(const x of [-.11,.11])ball(blade,cream,x,.82,.25,.033);
  return blade;
}

export function waterwheel(f){
  const spare=f.at(79,-2.7,'Ia paleta',1.42);
  const blade=paddle(spare.model);
  blade.position.y=-.32;
  blade.scale.setScalar(1.3);
  const mill=f.at(84,2.9,'Montează paleta',2.45,1.9);
  const p=mill.model;
  for(const z of [-.4,.4]){
    box(p,wood,0,.44,z,.18,1.18,.16);
    box(p,wood,0,.09,z,1.18,.16,.22);
  }
  const rotor=group(p,0,.89,0);
  for(const z of [-.21,.21])ring(rotor,0,0,z,.66,wood);
  cylinder(rotor,gold,0,0,0,.16,.16,1.08,12).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
    const arm=group(rotor);
    arm.rotation.z=i*Math.PI/4;
    box(arm,wood,0,.36,0,.095,.8,.14);
    if(i)paddle(arm);
  }
  const replacement=paddle(rotor);
  const drops=Array.from({length:7},()=>ball(p,0x82eafa,0,0,0,.048,.077,.048));
  function spin(time){
    rotor.rotation.z=-time*1.65;
    drops.forEach((drop,i)=>{
      const t=(time*1.7+i/7)%1;
      drop.position.set(-.34-t*.83,1.7*t*(1-t),.22*Math.sin(i*4));
    });
  }
  f.animateScenery=spin;
  f.settle=()=>{
    spare.model.removeFromParent();
    replacement.visible=true;
  };
  f.refresh=()=>{
    const carrying=f.state.step===1;
    spare.model.visible=!carrying;
    replacement.visible=false;
    drops.forEach(d=>d.visible=false);
    f.set(carrying?'Du paleta la roata din dreapta podețului.':'Găsește paleta turcoaz din stânga potecii.',
      carrying?[mill]:[spare],carrying?84:79,f.state.step+'/2');
  };
  let start;
  f.interact=()=>{
    if(!f.state.step)return f.next(2);
    replacement.visible=true;
    drops.forEach(d=>d.visible=true);
    start=f.time;
    f.tone(784);
    f.set('Apa învârte iar roata!',[],84,'2/2');
  };
  f.tick=()=>{
    if(start===undefined){
      blade.rotation.y=.5*Math.sin(f.time*3);
      return;
    }
    spin(f.time-start);
    if(f.time-start>1.8)f.next(2);
  };
}
