import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {leafRain} from './leaf-rain.js';
import {tortoisePath} from './tortoise.js';
import {mushroomBook} from './mushroom.js';
import {jayCache} from './jay.js';
import {beechHeight} from './beech.js';

const missions={'leaf-rain':leafRain,tortoise:tortoisePath,mushroom:mushroomBook,jay:jayCache,'tree-height':beechHeight};
export function challenge(scene,task,state,tone,save,complete){
  const f=field(path,scene,state,tone,save,complete);
  missions[task.type](f,task.config);
  f.refresh();
  return f;
}

// Finished places stay beside the trail. A resumed hike rebuilds them.
export function keepScenery(scene,task,live){
  if(task.type==='station')return;
  const f=live||field(path,scene,{step:0});
  if(!live)missions[task.type](f,task.config);
  f.retire();
  const from=path.stops[task.segment]-55,to=path.stops[task.segment+1]+75;
  return (s,time)=>{
    f.root.visible=s>from&&s<to;
    if(f.root.visible)f.animateScenery?.(time);
  };
}
