/**
 * @file Entry point of the spring hike on Ceahlău (Durău → Vârful Toaca):
 * Bubu goes on her own, with her hat and backpack, up to Cabana Dochia, a
 * night there and the summit at sunrise. Everything else is the common
 * start of a hike (mountain/js/game/hike-game.js, where the testing
 * parameters are listed).
 */

import { startHike } from '../../mountain/js/game/hike-game.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { BearMission } from '../../mountain/js/missions/bear-mission.js';
import { BirdsongMission } from '../../mountain/js/missions/birdsong-mission.js';
import { BrookStonesMission } from '../../mountain/js/missions/brook-stones-mission.js';
import { ContourMission } from '../../mountain/js/missions/contour-mission.js';
import { ConglomerateMission } from '../../mountain/js/missions/conglomerate-mission.js';
import { DochiaLegendMission } from '../../mountain/js/missions/dochia-legend-mission.js';
import { RightOfWayMission } from '../../mountain/js/missions/right-of-way-mission.js';
import { SteadyStarMission } from '../../mountain/js/missions/steady-star-mission.js';
import { MountainShadowMission } from '../../mountain/js/missions/mountain-shadow-mission.js';
import { RainbowMission } from '../../mountain/js/missions/rainbow-mission.js';
import { SpringSignsFriend } from '../../mountain/js/missions/spring-signs-friend.js';
import { CEAHLAU_BIOMES, SPRING_LOOK } from '../../mountain/js/world/biomes/spring.js';
import { CEAHLAU_CHAPTERS } from './chapters-data.js';
import { CEAHLAU_MISSIONS } from './missions-data.js';
import { CEAHLAU_ROUTE, CEAHLAU_TRAIL } from './route-data.js';

startHike({
  route: CEAHLAU_ROUTE,
  trail: CEAHLAU_TRAIL,
  chapters: CEAHLAU_CHAPTERS,
  missions: CEAHLAU_MISSIONS,
  missionTypes: {
    contour: ContourMission,
    birdsong: BirdsongMission,
    rainbow: RainbowMission,
    'brook-stones': BrookStonesMission,
    bear: BearMission,
    'dochia-legend': DochiaLegendMission,
    'steady-star': SteadyStarMission,
    conglomerate: ConglomerateMission,
    'right-of-way': RightOfWayMission,
    'mountain-shadow': MountainShadowMission,
  },
  biomes: CEAHLAU_BIOMES,
  look: SPRING_LOOK,
  hiker: new BubuHiker({ hat: true }),
  saveKey: 'hike/trail-06',
  secondary: ctx => new SpringSignsFriend(ctx, { storeKey: 'hike/trail-06/spring' }),
  month: 4,
});
