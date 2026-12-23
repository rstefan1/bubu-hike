import { startStop } from '../../mountain/three/stop.js';
import { TrailParty } from '../../mountain/js/hiker/bujor.js';
import { ParkRulesMission } from '../../mountain/js/missions/park-rules-mission.js';
import { LitterMission } from '../../mountain/js/missions/litter-mission.js';
import { RescueCallMission } from '../../mountain/js/missions/rescue-call-mission.js';
import { DrinkingWaterMission } from '../../mountain/js/missions/drinking-water-mission.js';
import { CampMission } from '../../mountain/js/missions/camp-mission.js';
import { WeatherMission } from '../../mountain/js/missions/weather-mission.js';
import { SummitPanoramaMission } from '../../mountain/js/missions/summit-panorama-mission.js';
import { RETEZAT_BIOMES } from '../../mountain/js/world/biomes/alpine.js';
import { RETEZAT_CHAPTERS } from './chapters-data.js';
import { RETEZAT_MISSIONS } from './missions-data.js';
import { RETEZAT_ROUTE, RETEZAT_TRAIL } from './route-data.js';

startStop({
  route: RETEZAT_ROUTE,
  trail: RETEZAT_TRAIL,
  chapters: RETEZAT_CHAPTERS,
  missions: {travel: [], stations: RETEZAT_MISSIONS.stations},
  missionTypes: {
    'park-rules': ParkRulesMission,
    litter: LitterMission,
    'rescue-call': RescueCallMission,
    'drinking-water': DrinkingWaterMission,
    camp: CampMission,
    weather: WeatherMission,
    'summit-panorama': SummitPanoramaMission,
  },
  biomes: RETEZAT_BIOMES,
  hiker: new TrailParty(),
  saveKey: 'hike/trail-03',
  month: 6,
});
