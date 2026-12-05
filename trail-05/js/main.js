/**
 * @file Entry point of the winter hike on the Bucegi plateau (Bușteni →
 * Cabana Piatra Arsă): Bubu goes on her own, in her knitted winter hat, up
 * with the cable car and across the white plateau. Everything else is the
 * common start of a hike (mountain/js/game/hike-game.js, where the testing
 * parameters are listed).
 */

import { startHike } from '../../mountain/js/game/hike-game.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { CableCarMission } from '../../mountain/js/missions/cable-car-mission.js';
import { ErosionMission } from '../../mountain/js/missions/erosion-mission.js';
import { RimeMission } from '../../mountain/js/missions/rime-mission.js';
import { SphinxMission } from '../../mountain/js/missions/sphinx-mission.js';
import { SnowshoesMission } from '../../mountain/js/missions/snowshoes-mission.js';
import { SundialMission } from '../../mountain/js/missions/sundial-mission.js';
import { AvalancheMission } from '../../mountain/js/missions/avalanche-mission.js';
import { FrostnipMission } from '../../mountain/js/missions/frostnip-mission.js';
import { SnowmanFriend } from '../../mountain/js/missions/snowman-friend.js';
import { SnowflakeMission } from '../../mountain/js/missions/snowflake-mission.js';
import { LayersMission } from '../../mountain/js/missions/layers-mission.js';
import { BUCEGI_BIOMES, WINTER_LOOK } from '../../mountain/js/world/biomes/winter.js';
import { BUCEGI_CHAPTERS } from './chapters-data.js';
import { BUCEGI_MISSIONS } from './missions-data.js';
import { BUCEGI_ROUTE, BUCEGI_TRAIL } from './route-data.js';

startHike({
  route: BUCEGI_ROUTE,
  trail: BUCEGI_TRAIL,
  chapters: BUCEGI_CHAPTERS,
  missions: BUCEGI_MISSIONS,
  missionTypes: {
    layers: LayersMission,
    'cable-car': CableCarMission,
    erosion: ErosionMission,
    rime: RimeMission,
    sphinx: SphinxMission,
    snowshoes: SnowshoesMission,
    sundial: SundialMission,
    avalanche: AvalancheMission,
    frostnip: FrostnipMission,
    snowflake: SnowflakeMission,
  },
  biomes: BUCEGI_BIOMES,
  look: WINTER_LOOK,
  hiker: new BubuHiker({ hat: 'winter' }),
  saveKey: 'hike/trail-05',
  secondary: ctx => new SnowmanFriend(ctx, { storeKey: 'hike/trail-05/snowman' }),
  month: 0,
});
