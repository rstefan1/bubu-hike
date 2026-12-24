import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {cableRide} from './ride.js';
import {rimeRocks} from './wind.js';
import {snowshoes} from './snowshoes.js';
import {sundial} from './sundial.js';
import {frostnip} from './frostnip.js';
import {wardrobe} from './outfit.js';

const missions={'cable-car':cableRide,rime:rimeRocks,snowshoes,sundial,frostnip};
export function challenge(scene,task,state,tone,save,complete){
  const f=field(path,scene,state,tone,save,complete);
  missions[task.type](f,task.config);
  f.refresh();
  return f;
}

// Finished places stay beside the trail. A resumed hike rebuilds them.
export function keepScenery(scene,task,live){
  if(task.type==='station'){
    // At the first stop Bubu has dressed for the winter.
    wardrobe.wear?.();
    return;
  }
  const f=live||field(path,scene,{step:0});
  if(!live)missions[task.type](f,task.config);
  f.retire();
  const from=path.stops[task.segment]-55,to=path.stops[task.segment+1]+75;
  return (s,time)=>{
    f.root.visible=s>from&&s<to;
    if(f.root.visible)f.animateScenery?.(time);
  };
}
