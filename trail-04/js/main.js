/**
 * @file Entry point of the autumn hike in Cheile Nerei (Sasca Montană →
 * Cascada Beușnița): Bubu walks on her own, with her hat and her small
 * backpack, through the copper beech forests of October; Tomiță the
 * squirrel goes the same way through the treetops. Everything else is the
 * common start of a hike (mountain/js/game/hike-game.js, where the testing
 * parameters are listed).
 */

import { startHike } from '../../mountain/js/game/hike-game.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { BackpackMission } from '../../mountain/js/missions/backpack-mission.js';
import { BridgeCrossingMission } from '../../mountain/js/missions/bridge-crossing-mission.js';
import { CleanWaterMission } from '../../mountain/js/missions/clean-water-mission.js';
import { JayMission } from '../../mountain/js/missions/jay-mission.js';
import { LeafKeyMission } from '../../mountain/js/missions/leaf-key-mission.js';
import { MushroomMission } from '../../mountain/js/missions/mushroom-mission.js';
import { SpringLakeMission } from '../../mountain/js/missions/spring-lake-mission.js';
import { SquirrelFriend } from '../../mountain/js/missions/squirrel-friend.js';
import { TortoiseMission } from '../../mountain/js/missions/tortoise-mission.js';
import { TravertineMission } from '../../mountain/js/missions/travertine-mission.js';
import { TreeHeightMission } from '../../mountain/js/missions/tree-height-mission.js';
import { TunnelBatsMission } from '../../mountain/js/missions/tunnel-bats-mission.js';
import { AUTUMN_LOOK, NERA_BIOMES } from '../../mountain/js/world/biomes/autumn.js';
import { NERA_CHAPTERS } from './chapters-data.js';
import { NERA_MISSIONS } from './missions-data.js';
import { NERA_ROUTE, NERA_TRAIL } from './route-data.js';

startHike({
  route: NERA_ROUTE,
  trail: NERA_TRAIL,
  chapters: NERA_CHAPTERS,
  missions: NERA_MISSIONS,
  missionTypes: {
    backpack: BackpackMission,
    'leaf-key': LeafKeyMission,
    'bridge-crossing': BridgeCrossingMission,
    tortoise: TortoiseMission,
    'tunnel-bats': TunnelBatsMission,
    mushroom: MushroomMission,
    'clean-water': CleanWaterMission,
    jay: JayMission,
    'spring-lake': SpringLakeMission,
    'tree-height': TreeHeightMission,
    travertine: TravertineMission,
  },
  secondary: ctx => new SquirrelFriend(ctx, { storeKey: 'hike/trail-04/tomita' }),
  biomes: NERA_BIOMES,
  look: AUTUMN_LOOK,
  hiker: new BubuHiker({ hat: true }),
  saveKey: 'hike/trail-04',
  month: 9,
});
