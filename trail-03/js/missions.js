import {field} from '../../mountain/three/field.js';
import * as path from './path.js';
import {mountainGarden} from './mountain-garden.js';
import {bujorNose} from './bujor-nose.js';
import {glacier} from './glacier.js';
import {stars} from './stars.js';
import {nightEyes} from './eyes.js';
import {oneByOne} from './one-by-one.js';

const missions={'mountain-garden':mountainGarden,'bujor-nose':bujorNose,glacier,stars,'night-eyes':nightEyes,'one-by-one':oneByOne};
export function challenge(scene,task,state,sound,save,complete){
  const f=field(path,scene,state,sound,save,complete);
  f.tall=[];
  missions[task.type](f,task.config);
  f.refresh();
  const {update}=f;
  f.update=(x,s,...rest)=>{
    clearView(f,s);
    update(x,s,...rest);
  };
  return f;
}

// Tall things Bubu has just passed would stand between her and the camera.
function clearView({tall,view},s){
  for(const {s:at,model} of tall)model.visible=!!view||at>s-.7||at<s-9;
}

// Finished places stay beside the trail. A resumed hike rebuilds them.
export function keepScenery(scene,task,live){
  if(task.type==='station')return;
  const f=live||field(path,scene,{step:0});
  if(!live){
    f.tall=[];
    missions[task.type](f,task.config);
  }
  f.retire();
  const from=path.stops[task.segment]-55,to=path.stops[task.segment+1]+75;
  return (s,time)=>{
    f.root.visible=s>from&&s<to;
    if(!f.root.visible)return;
    clearView(f,s);
    f.animateScenery?.(time);
  };
}
