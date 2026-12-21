import { startStop } from '../../mountain/three/stop.js';
import { BootsMission } from '../../mountain/js/missions/boots-mission.js';
import { ChamoisMission } from '../../mountain/js/missions/chamois-mission.js';
import { PeaksMission } from '../../mountain/js/missions/peaks-mission.js';
import { SignpostMission } from '../../mountain/js/missions/signpost-mission.js';
import { ReflectionMission } from '../../mountain/js/missions/reflection-mission.js';
import { LunchMission } from '../../mountain/js/missions/lunch-mission.js';
import { StampMission } from '../../mountain/js/missions/stamp-mission.js';
import { ChairliftMission } from '../../mountain/js/missions/chairlift-mission.js';
import { PARANG_BIOMES } from '../../mountain/js/world/biomes/alpine.js';
import { PARANG_CHAPTERS } from './chapters-data.js';
import { PARANG_MISSIONS } from './missions-data.js';
import { PARANG_ROUTE, PARANG_TRAIL } from './route-data.js';

startStop({
  route: PARANG_ROUTE,
  trail: PARANG_TRAIL,
  chapters: PARANG_CHAPTERS,
  missions: {travel: [], stations: PARANG_MISSIONS.stations},
  missionTypes: {
    chairlift: ChairliftMission,
    boots: BootsMission,
    chamois: ChamoisMission,
    peaks: PeaksMission,
    signpost: SignpostMission,
    reflection: ReflectionMission,
    lunch: LunchMission,
    stamp: StampMission,
  },
  biomes: PARANG_BIOMES,
  saveKey: 'hike/trail-02',
  month: 7,
});
