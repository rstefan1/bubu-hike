import { startStop } from '../../mountain/three/stop.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { LayersMission } from '../../mountain/js/missions/layers-mission.js';
import { ErosionMission } from '../../mountain/js/missions/erosion-mission.js';
import { SphinxMission } from '../../mountain/js/missions/sphinx-mission.js';
import { AvalancheMission } from '../../mountain/js/missions/avalanche-mission.js';
import { SnowflakeMission } from '../../mountain/js/missions/snowflake-mission.js';
import { BUCEGI_BIOMES, WINTER_LOOK } from '../../mountain/js/world/biomes/winter.js';
import { BUCEGI_CHAPTERS } from './chapters-data.js';
import { BUCEGI_MISSIONS } from './missions-data.js';
import { BUCEGI_ROUTE, BUCEGI_TRAIL } from './route-data.js';

startStop({
  route: BUCEGI_ROUTE,
  trail: BUCEGI_TRAIL,
  chapters: BUCEGI_CHAPTERS,
  missions: {travel: [], stations: BUCEGI_MISSIONS.stations},
  missionTypes: {
    layers: LayersMission,
    erosion: ErosionMission,
    sphinx: SphinxMission,
    avalanche: AvalancheMission,
    snowflake: SnowflakeMission,
  },
  biomes: BUCEGI_BIOMES,
  look: WINTER_LOOK,
  hiker: new BubuHiker({ hat: 'winter' }),
  saveKey: 'hike/trail-05',
  month: 0,
});
