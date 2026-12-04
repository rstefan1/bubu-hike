/**
 * @file Entry point of the Parâng hike (Telescaunul Parâng → Cabana Groapa
 * Seacă): Bubu walks on her own, with her mountain hat and her small
 * backpack. Everything else is the common start of a hike
 * (mountain/js/game/hike-game.js, where the testing parameters are listed).
 */

import { startHike } from '../../mountain/js/game/hike-game.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
import { FogMission } from '../../mountain/js/missions/fog-mission.js';
import { BootsMission } from '../../mountain/js/missions/boots-mission.js';
import { HerbariumMission } from '../../mountain/js/missions/herbarium-mission.js';
import { ChamoisMission } from '../../mountain/js/missions/chamois-mission.js';
import { WindyHatMission } from '../../mountain/js/missions/windy-hat-mission.js';
import { PeaksMission } from '../../mountain/js/missions/peaks-mission.js';
import { SheepfoldMission } from '../../mountain/js/missions/sheepfold-mission.js';
import { SignpostMission } from '../../mountain/js/missions/signpost-mission.js';
import { SpringMission } from '../../mountain/js/missions/spring-mission.js';
import { ReflectionMission } from '../../mountain/js/missions/reflection-mission.js';
import { CirqueLakesMission } from '../../mountain/js/missions/cirque-lakes-mission.js';
import { LunchMission } from '../../mountain/js/missions/lunch-mission.js';
import { FootbridgeMission } from '../../mountain/js/missions/footbridge-mission.js';
import { ArrivalClockMission } from '../../mountain/js/missions/arrival-clock-mission.js';
import { StampMission } from '../../mountain/js/missions/stamp-mission.js';
import { ChairliftMission } from '../../mountain/js/missions/chairlift-mission.js';
import { PARANG_BIOMES } from '../../mountain/js/world/biomes/alpine.js';
import { PARANG_CHAPTERS } from './chapters-data.js';
import { PARANG_MISSIONS } from './missions-data.js';
import { PARANG_ROUTE, PARANG_TRAIL } from './route-data.js';

startHike({
  route: PARANG_ROUTE,
  trail: PARANG_TRAIL,
  chapters: PARANG_CHAPTERS,
  missions: PARANG_MISSIONS,
  missionTypes: {
    chairlift: ChairliftMission,
    fog: FogMission,
    boots: BootsMission,
    herbarium: HerbariumMission,
    chamois: ChamoisMission,
    'windy-hat': WindyHatMission,
    peaks: PeaksMission,
    sheepfold: SheepfoldMission,
    signpost: SignpostMission,
    spring: SpringMission,
    reflection: ReflectionMission,
    'cirque-lakes': CirqueLakesMission,
    lunch: LunchMission,
    footbridge: FootbridgeMission,
    'arrival-clock': ArrivalClockMission,
    stamp: StampMission,
  },
  biomes: PARANG_BIOMES,
  hiker: new BubuHiker({ hat: true }),
  saveKey: 'hike/trail-02',
  month: 7,
});
