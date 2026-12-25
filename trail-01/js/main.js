import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import * as path from './path.js';
import {places,stopSigns} from './places.js';
import {APUSENI_CHAPTERS} from './chapters-data.js';
import {firefly} from './firefly.js';
import {summerEvening} from './light.js';
import {challenge,keepScenery} from './missions.js';

const stopTasks=['gift','leaf-boat','echo','recycling','camp','party'];
startTrail({
  sounds,
  path,places,stopSigns,challenge,keepScenery,chapters:APUSENI_CHAPTERS,
  key:'hike/trail-01/lica',region:'MUNȚII APUSENI',
  finishTitle:'Ai ajuns la Focul Viu!',
  invitation:'Lică te invită la o plimbare cu un adult. Ce marcaje puteți descoperi împreună în natură?',
  stationFor:task=>stopTasks.indexOf(task.type),
  companion:firefly,atmosphere:summerEvening,
});
