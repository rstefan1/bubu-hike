import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import {autumnLandscape,simpleAutumn} from '../../mountain/three/autumn.js';
import * as route from './path.js';
import {places,stopSigns} from './places.js';
import {NERA_CHAPTERS} from './chapters-data.js';
import {challenge,keepScenery} from './missions.js';
import {october,inside} from './light.js';
import {createTomita} from './tomita.js';

const path={...route,shade:inside};
startTrail({
  sounds,
  path,places,stopSigns,chapters:NERA_CHAPTERS,
  key:'hike/trail-04/nera',region:'CHEILE NEREI · BANAT',
  finishTitle:'Ai ajuns la Cascada Beușnița!',
  invitation:'Ai trecut podul suspendat și tunelurile, ai văzut lacul care nu îngheață și ai ajuns la cascadă. Ce ai vrea să revezi?',
  stationFor:task=>task.station,
  challenge,keepScenery,follower:createTomita,atmosphere:october,
  land:{detailed:autumnLandscape,simple:simpleAutumn},
});
