import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import * as path from './path.js';
import {places,stopSigns} from './places.js';
import {RETEZAT_CHAPTERS} from './chapters-data.js';
import {challenge,keepScenery} from './missions.js';
import {createBujor} from './bujor.js';
import {retezatSky} from './sky.js';

startTrail({
  sounds,
  path,places,stopSigns,chapters:RETEZAT_CHAPTERS,
  key:'hike/trail-03/bucura',region:'MUNȚII RETEZAT',
  finishTitle:'Ați ajuns pe Vârful Peleaga!',
  invitation:'Tu și Bujor ați dormit la Lacul Bucura și ați prins răsăritul pe cel mai înalt vârf din Retezat. Ce ai vrea să revezi?',
  stationFor:task=>task.station,
  challenge,keepScenery,
  follower:createBujor,atmosphere:retezatSky,
});
