import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {forestPiano} from './piano.js';
import {brookStones} from './brook.js';
import {calmBear} from './calm-bear.js';
import {shadowPlay} from './shadow-play.js';
import {sunriseRace} from './sunrise-race.js';

const missions={piano:forestPiano,'brook-stones':brookStones,'calm-bear':calmBear,'shadow-play':shadowPlay,'sunrise-race':sunriseRace};
export function challenge(scene,task,state,sound,save,complete){
  const f=field(path,scene,state,sound,save,complete);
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
