import {group,ball,box,cylinder,light,star,line} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {gift,sparkles} from './meadows.js';
import {leafBoat} from './leaf-boat.js';
import {beeDance} from './bee-dance.js';
import {trailMarks} from './trail-marks.js';
import {echo} from './echo.js';
import {places} from './places.js';
import {kite} from './kite.js';
import {fireflyTrain} from './firefly-train.js';
import {cream,gold,wood,pink,giftBox} from './objects.js';
import {recycling} from './recycling.js';
import {hide} from './hide.js';
import {tasks} from './missions-data.js';

function camp(f){
  f.root.name='glavoi-camp';
  const tent=f.at(390,-4.05,'Ridică pânza',2.92,2.14);
  const p=group(tent.model);
  p.rotation.y=Math.PI/2;
  box(p,0x337481,0,.12,0,2.7,.16,2.3);
  const roof=group(p);
  const stakes=[-1,1].map(d=>{
    box(roof,d===1?pink:gold,d*.68,1.18,0,.09,2.56,2.52).rotation.z=d*.57;
    const o=f.at(390+d*1.95,-2.9,'Fixează sfoara',1.22,1.55);
    cylinder(o.model,wood,0,.29,0,.08,.08,.78);
    ball(o.model,gold,0,.68,0,.13);
    const end=p.worldToLocal(o.model.position.clone());
    o.rope=line(p,cream,[[0,2.28,1.2],[d*1.38,.9,1.28],[end.x,end.y+.6,end.z]],.035);
    return o;
  });
  const bag=group(p,0,.2,.04);
  bag.name='sleeping-bag';
  box(bag,0x184769,0,.06,0,1.02,.12,2.1,.055);
  ball(bag,cream,0,.19,-.74,.44,.135,.29);
  for(let i=0;i<6;i++){
    box(bag,0x18baa5,0,.175,-.36+i*.25,.96,.2,.27,.098);
  }
  box(bag,0x184769,.416,.273,.265,.032,.018,1.46);
  box(bag,gold,.416,.29,-.39,.065,.028,.12);

  f.refresh=()=>{
    const n=f.state.step;
    bag.visible=false;
    roof.scale.y=n?1:.14;
    stakes.forEach((o,i)=>o.rope.visible=!!(f.state.tied&(1<<i)));
    tent.action=n?'Întinde sacul de dormit':'Ridică pânza';
    f.set(['Ridică pânza cortului din stânga.','Leagă cortul de cei doi țăruși.',
      'Mai e o sfoară de prins.','Întinde sacul de dormit în cort.'][n],
      n===0||n===3?[tent]:stakes.filter(o=>!o.rope.visible),392,n+'/4');
  };
  f.interact=o=>{
    if(o!==tent)f.state.tied=(f.state.tied||0)|(1<<stakes.indexOf(o));
    if(f.state.step===3)bag.visible=true;
    f.sound(o===tent?'cloth':'hammer');
    f.next(4);
  };
}

function party(f){
  const gift=f.at(458,-2.95,'Deschide cadoul',1.96,2);
  const lid=giftBox(gift.model);
  if(f.restoring){
    lid.rotation.x=-1.98;
    return;
  }
  const colors=[0xffde41,0xff5588,0x48fff1].map(light);
  const stars=tasks.map((_,i)=>star(gift.model,colors[i%3],0,0,0,.26));
  let start=0;
  f.refresh=()=>f.set('Deschide cadoul din stânga, la Focul Viu!',[gift],458);
  f.interact=()=>{
    start=f.time;
    f.celebrating=true;
    f.sound('pop');
    f.set('Stelele tale dansează! Mulțumesc că ai venit cu mine!',[],458);
  };
  let chord=0;
  f.tick=()=>{
    const t=f.time-start;
    if(start){
      lid.rotation.x=-1.98*Math.min(1,t*3);
      if(t>=chord*.36&&chord<5)f.sound.tone([392,494,587,784,988][chord++],.6);
    }
    stars.forEach((o,i)=>{
      o.visible=!!start;
      const a=i*Math.PI*2/stars.length;
      const k=Math.min(1,Math.max(0,(t-i*.06)*.65));
      const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
      o.position.set(k*(-1.05+1.76*Math.sin(a)**3),1+k*(2.25+y*.116),-2*k);
      o.rotation.z=(1-k)*6+.14*Math.sin(t*5+i);
    });
    if(start&&t>5)f.next(1);
  };
}

const missions={gift,sparkles,'bee-dance':beeDance,'leaf-boat':leafBoat,'trail-marks':trailMarks,echo:f=>{f.flock=places.flock;echo(f);},kite,
  recycling,hide,camp,'firefly-train':fireflyTrain,party};

// Reuse the live models on completion. On reload only build permanent props.
export function keepScenery(scene,task,live){
  if(task.type==='sparkles'||task.type==='kite'){
    live?.dispose();
    return;
  }
  const f=live||field(path,scene,{step:0});
  if(!live){
    f.restoring=true;
    missions[task.type](f);
  }
  f.retire();
  const {root,animateScenery}=f;
  root.name ||= 'trail-'+task.type;
  const distances=root.children.map(model=>-model.position.z);
  const from=Math.min(...distances)-110,to=Math.max(...distances)+110;
  return (s,time)=>{
    root.visible=s>=from&&s<=to;
    if(root.visible)animateScenery?.(time);
  };
}

export function challenge(scene,task,state,sound,save,complete){
  const f=field(path,scene,state,sound,save,complete);
  missions[task.type](f);
  f.refresh();
  return f;
}
