import {marmots} from './marmots.js';
import * as T from '../../mountain/three/vendor/three.module.min.js';
import {cairns} from './cairns.js';
import {photographer} from './photographer.js';
import {runawayHat} from './runaway-hat.js';
import {spring} from './spring.js';
import {group,ball,box,cylinder,light,paint,mesh} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from '../../mountain/three/field.js';
import {label} from '../../mountain/three/landmarks.js';
import * as path from './path.js';
import {sheepfold} from './sheepfold.js';

const wood=0x874325,blue=0x226dcc;

function clock(f,{now,walk}){
  const start=now[0]*60+now[1];
  const format=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  const duration=Math.floor(walk/60)+' h '+walk%60+' min';
  const o=f.at(409,2.6,'Adaugă 10 minute',4.4);
  const check=f.at(409,-2.6,'Verifică ora',2.24);
  cylinder(check.model,wood,0,.81,0,.09,.11,1.66);
  box(check.model,wood,0,1.59,0,2.62,.76,.17);
  label(check.model,'Groapa Seacă',2.54,.69,1.59,.1);
  const p=group(o.model,0,1.12,0);
  cylinder(o.model,wood,0,1.44,0,.1,.1,2.88);
  cylinder(p,wood,0,1.74,.1,1.3,1.3,.19,64).rotation.x=Math.PI/2;
  const face=paint(512,512,c=>{
    c.fillStyle='#fffae5';
    c.fillRect(0,0,512,512);
    c.translate(256,256);
    c.fillStyle='#142d39';
    c.textAlign='center';
    c.textBaseline='middle';
    c.font='bold 62px sans-serif';
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6;
      c.fillText(String(i),194*Math.sin(a),-194*Math.cos(a)+4);
    }
    for(let i=0;i<60;i++){
      c.rotate(Math.PI/30);
      if(i%5===4)c.fillRect(-4,-252,8,17);
      else c.fillRect(-2,-252,4,8);
    }
  });
  mesh(p,new T.MeshBasicMaterial({map:face}),new T.CircleGeometry(1.235,64),0,1.74,.2);
  const minute=group(p,0,1.74,.25),hour=group(p,0,1.74,.32);
  box(minute,blue,0,.365,0,.062,.77,.05);
  box(hour,wood,0,.23,0,.098,.54,.06);
  ball(p,0xcd492c,0,1.74,.38,.093);
  const setTime=t=>{
    minute.rotation.z=-Math.PI*t/30;
    hour.rotation.z=-Math.PI*t/360;
  };
  f.refresh=()=>{
    const t=start+f.state.step*10;
    setTime(t);
    f.set('',[o,check],409,'Ceasul tău arată '+format(t));
  };
  const button=matchMedia('(any-pointer:coarse)').matches?'Atinge butonul':'Apasă E';
  f.tick=()=>{
    const goal='Acum e ora '+format(start)+'. Până la cabană faci '+duration+'. ';
    const instruction=f.focus===check?button+' pentru a verifica ora sosirii.':
      f.focus===o?button+' pentru +10 min. Verifică ora la panoul din stânga.':
      f.state.step?'Verifică ora sosirii la panoul din stânga.':'Mergi la ceas și setează ora sosirii.';
    f.instruction=goal+instruction;
  };
  f.interact=target=>{
    if(target===o){
      f.state.step=(f.state.step+1)%13;
      return f.changed(480+f.state.step*42);
    }
    if(f.state.step*10===walk)return f.next(f.state.step+1);
    if(f.state.step*10>walk){
      f.state.step=0;
      f.changed();
      return f.miss('Ai trecut de ora sosirii. Pornim iar de la '+format(start)+'.');
    }
    f.miss('E prea devreme. Mai adaugă minute la ceas.');
  };
  f.settle=()=>setTime(start+walk);
}

function bridge(f,{holes}){
  const s=437;
  const deck=group(f.root,path.center(s),path.height(s),-s);
  deck.rotation.y=-Math.atan((path.center(s+4)-path.center(s-4))/8);
  box(deck,0x239db7,0,-.4,0,26,.1,5.3);
  for(const d of [-1,1])box(deck,wood,d*2.7,-.13,0,.2,.21,7.6);
  const boards=[];
  for(let i=-9;i<=9;i++){
    const plank=box(deck,i%2?0xc88045:0xd59962,0,.012,i*.4,6.6,.1,.38);
    if(i===5||i===2||i===-1||i===-4)boards.push(plank);
  }
  boards.reverse();
  const pile=f.at(429,-2.55,'Ia o scândură',1.64);
  for(const z of [-1.4,1.4])box(pile.model,wood,0,.065,z,1.02,.21,.25);
  const stacks=boards.map((_,i)=>box(pile.model,i%2?0xd59962:0xb57541,0,.27+i*.2,0,.67,.2,3.8));
  const edge=f.at(433,1.55,'Pune scândura',1.24,1.45);
  const hammer=group(edge.model,0,.76,0);
  cylinder(hammer,wood,0,0,0,.074,.074,.93);
  box(hammer,0x555966,0,.42,0,.63,.24,.21);
  f.refresh=()=>{
    const n=Math.floor(f.state.step/2),carry=f.state.step%2;
    boards.forEach((b,i)=>b.visible=i<n);
    stacks.forEach((b,i)=>b.visible=i<holes-n-carry);
    hammer.visible=!!carry;
    f.set(carry?'Du scândura la ciocan.':'Ia o scândură din stânga.',[carry?edge:pile],433,n+'/'+holes);
  };
  f.interact=()=>f.next(holes*2);
  f.settle=()=>{
    boards.forEach(b=>b.visible=true);
    pile.model.visible=edge.model.visible=false;
  };
}

const missions={cairns,photographer,'windy-hat':runawayHat,sheepfold,spring,marmots,'arrival-clock':clock,footbridge:bridge};
export function challenge(scene,task,state,tone,save,complete){
  const f=field(path,scene,state,tone,save,complete);
  missions[task.type](f,task.config);
  f.refresh();
  return f;
}

export function keepScenery(scene,task,live){
  if(task.type==='station')return;
  // The wind takes nothing twice.
  if(!live&&task.type==='windy-hat')return;
  const f=live||field(path,scene,{step:0});
  if(!live)missions[task.type](f,task.config);
  f.retire();
  if(task.type==='windy-hat')return f.dispose();
  return (s,time)=>{
    f.root.visible=Math.abs(s-path.stops[task.segment])<95;
    if(f.root.visible)f.animateScenery?.(time);
  };
}
