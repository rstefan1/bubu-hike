import {marmots} from './marmots.js';
import * as T from '../../mountain/three/vendor/three.module.min.js';
import {cairns} from './cairns.js';
import {photographer} from './photographer.js';
import {runawayHat} from './runaway-hat.js';
import {giantClock} from './giant-clock.js';
import {spring} from './spring.js';
import {group,ball,box,cylinder,light,paint,mesh} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from '../../mountain/three/field.js';
import {label} from '../../mountain/three/landmarks.js';
import * as path from './path.js';
import {sheepfold} from './sheepfold.js';

const wood=0x874325,blue=0x226dcc;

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

const missions={cairns,photographer,'windy-hat':runawayHat,sheepfold,spring,marmots,'arrival-clock':giantClock,footbridge:bridge};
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
