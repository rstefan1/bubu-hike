import {challenge,keepScenery} from './missions.js';
import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import * as path from './path.js';
import {places,stopSigns} from './places.js';
import {dress} from './hat.js';
import {august} from './light.js';
import {PARANG_CHAPTERS} from './chapters-data.js';

startTrail({
  sounds,
  path,places,stopSigns,chapters:PARANG_CHAPTERS,
  key:'hike/trail-02/creasta',region:'MUNȚII PARÂNG',
  finishTitle:'Ai ajuns la Cabana Groapa Seacă!',
  invitation:'De la telescaun până la cabană ai trecut peste trei vârfuri și pe lângă două lacuri. Ce ai vrea să revezi?',
  stationFor:task=>task.station,
  challenge,keepScenery,atmosphere:august,outfit:dress,
});
