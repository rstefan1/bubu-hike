import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {cableRide} from './ride.js';
import {gustRun} from './wind.js';
import {snowballs} from './snowballs.js';
import {beaconSearch} from './beacon.js';
import {rescueSledge} from './sledge.js';
import {wardrobe} from './outfit.js';

const missions={'cable-car':cableRide,gusts:gustRun,snowballs,beacon:beaconSearch,sledge:rescueSledge};
export function challenge(scene,task,state,sound,save,complete){
  const f=field(path,scene,state,sound,save,complete);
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
