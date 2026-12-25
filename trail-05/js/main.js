import {startTrail} from '../../mountain/three/trail.js';
import {sounds} from './sounds.js';
import {winterLandscape,simpleWinter} from '../../mountain/three/winter.js';
import * as path from './path.js';
import {places,stopSigns} from './places.js';
import {BUCEGI_CHAPTERS} from './chapters-data.js';
import {challenge,keepScenery} from './missions.js';
import {january} from './light.js';
import {dress} from './outfit.js';
import {createCompany} from './snowman.js';

startTrail({
  sounds,
  path,places,stopSigns,chapters:BUCEGI_CHAPTERS,
  key:'hike/trail-05/platou',region:'MUNȚII BUCEGI',
  finishTitle:'Ai ajuns la Cabana Piatra Arsă!',
  invitation:'Ai urcat cu telecabina, ai văzut Babele și Sfinxul și ai trecut platoul alb pe rachete de zăpadă. Ce ai vrea să revezi?',
  stationFor:task=>task.station,
  challenge,keepScenery,follower:createCompany,atmosphere:january,outfit:dress,
  land:{detailed:winterLandscape,simple:simpleWinter},
});
