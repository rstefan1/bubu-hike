import { startStop } from '../../mountain/three/stop.js';
import { BackpackMission } from '../../mountain/js/missions/backpack-mission.js';
import { BridgeCrossingMission } from '../../mountain/js/missions/bridge-crossing-mission.js';
import { TunnelBatsMission } from '../../mountain/js/missions/tunnel-bats-mission.js';
import { CleanWaterMission } from '../../mountain/js/missions/clean-water-mission.js';
import { SpringLakeMission } from '../../mountain/js/missions/spring-lake-mission.js';
import { TravertineMission } from '../../mountain/js/missions/travertine-mission.js';
import { AUTUMN_LOOK, NERA_BIOMES } from '../../mountain/js/world/biomes/autumn.js';
import { NERA_CHAPTERS } from './chapters-data.js';
import { NERA_MISSIONS } from './missions-data.js';
import { NERA_ROUTE, NERA_TRAIL } from './route-data.js';

startStop({
  route: NERA_ROUTE,
  trail: NERA_TRAIL,
  chapters: NERA_CHAPTERS,
  missions: {travel: [], stations: NERA_MISSIONS.stations},
  missionTypes: {
    backpack: BackpackMission,
    'bridge-crossing': BridgeCrossingMission,
    'tunnel-bats': TunnelBatsMission,
    'clean-water': CleanWaterMission,
    'spring-lake': SpringLakeMission,
    travertine: TravertineMission,
  },
  biomes: NERA_BIOMES,
  look: AUTUMN_LOOK,
  saveKey: 'hike/trail-04',
  month: 9,
});
