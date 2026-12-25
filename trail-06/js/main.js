import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import {springLandscape,simpleSpring} from '../../mountain/three/spring.js';
import * as path from './path.js';
import {places,stopSigns} from './places.js';
import {CEAHLAU_CHAPTERS} from './chapters-data.js';
import {challenge,keepScenery} from './missions.js';
import {ceahlauSky} from './light.js';
import {dress} from './outfit.js';
import {springSigns} from './signs.js';

startTrail({
  sounds,
  path,places,stopSigns,chapters:CEAHLAU_CHAPTERS,
  key:'hike/trail-06/toaca',region:'MUNTELE CEAHLĂU',
  finishTitle:'Ai ajuns pe Vârful Toaca!',
  invitation:'Ai urcat pe lângă Cascada Duruitoarea, ai dormit la Cabana Dochia și ai prins răsăritul la 1904 metri. Ce ai vrea să revezi?',
  stationFor:task=>task.station,
  challenge,keepScenery,atmosphere:ceahlauSky,outfit:dress,follower:springSigns,
  land:{detailed:springLandscape,simple:simpleSpring},
});
