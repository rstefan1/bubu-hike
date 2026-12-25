import {marmots} from './marmots.js';
import {cairns} from './cairns.js';
import {photographer} from './photographer.js';
import {runawayHat} from './runaway-hat.js';
import {giantClock} from './giant-clock.js';
import {footbridge} from './footbridge.js';
import {spring} from './spring.js';
import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {sheepfold} from './sheepfold.js';

const missions={cairns,photographer,'windy-hat':runawayHat,sheepfold,spring,marmots,'arrival-clock':giantClock,footbridge};
export function challenge(scene,task,state,sound,save,complete){
  const f=field(path,scene,state,sound,save,complete);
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
