import { startStop } from '../../mountain/three/stop.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { ContourMission } from '../../mountain/js/missions/contour-mission.js';
import { ConglomerateMission } from '../../mountain/js/missions/conglomerate-mission.js';
import { DochiaLegendMission } from '../../mountain/js/missions/dochia-legend-mission.js';
import { MountainShadowMission } from '../../mountain/js/missions/mountain-shadow-mission.js';
import { RainbowMission } from '../../mountain/js/missions/rainbow-mission.js';
import { CEAHLAU_BIOMES, SPRING_LOOK } from '../../mountain/js/world/biomes/spring.js';
import { CEAHLAU_CHAPTERS } from './chapters-data.js';
import { CEAHLAU_MISSIONS } from './missions-data.js';
import { CEAHLAU_ROUTE, CEAHLAU_TRAIL } from './route-data.js';

startStop({
  route: CEAHLAU_ROUTE,
  trail: CEAHLAU_TRAIL,
  chapters: CEAHLAU_CHAPTERS,
  missions: {travel: [], stations: CEAHLAU_MISSIONS.stations},
  missionTypes: {
    contour: ContourMission,
    rainbow: RainbowMission,
    'dochia-legend': DochiaLegendMission,
    conglomerate: ConglomerateMission,
    'mountain-shadow': MountainShadowMission,
  },
  biomes: CEAHLAU_BIOMES,
  look: SPRING_LOOK,
  hiker: new BubuHiker({ hat: true }),
  saveKey: 'hike/trail-06',
  month: 4,
});
