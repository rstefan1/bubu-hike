/**
 * @file Entry point of the Retezat hike (Poiana Pelegii → Lacul Bucura →
 * Vârful Peleaga): Bubu walks with Bujor, her dog (a Carpathian shepherd, or the breed
 * chosen on the gear page).
 * Everything else is the common start of a hike
 * (mountain/js/game/hike-game.js, where the testing parameters are listed).
 */

import { startHike } from '../../mountain/js/game/hike-game.js';
import { gear } from '../../mountain/js/gear/gear.js';
import { TrailParty } from '../../mountain/js/hiker/bujor.js';
import { breedOf } from '../../mountain/js/hiker/dog-breeds.js';
import { ParkRulesMission } from '../../mountain/js/missions/park-rules-mission.js';
import { VegetationMission } from '../../mountain/js/missions/vegetation-mission.js';
import { LitterMission } from '../../mountain/js/missions/litter-mission.js';
import { MarmotsMission } from '../../mountain/js/missions/marmots-mission.js';
import { RescueCallMission } from '../../mountain/js/missions/rescue-call-mission.js';
import { EdelweissMission } from '../../mountain/js/missions/edelweiss-mission.js';
import { DrinkingWaterMission } from '../../mountain/js/missions/drinking-water-mission.js';
import { ConstellationsMission } from '../../mountain/js/missions/constellations-mission.js';
import { CampMission } from '../../mountain/js/missions/camp-mission.js';
import { NightEyesMission } from '../../mountain/js/missions/night-eyes-mission.js';
import { WeatherMission } from '../../mountain/js/missions/weather-mission.js';
import { ScreeMission } from '../../mountain/js/missions/scree-mission.js';
import { SummitPanoramaMission } from '../../mountain/js/missions/summit-panorama-mission.js';
import { RETEZAT_BIOMES } from '../../mountain/js/world/biomes/alpine.js';
import { RETEZAT_CHAPTERS } from './chapters-data.js';
import { RETEZAT_MISSIONS } from './missions-data.js';
import { RETEZAT_ROUTE, RETEZAT_TRAIL } from './route-data.js';

// Bujor's breed, as chosen on the gear page, in Bubu's words of the intro
const dogIntro = document.getElementById('dogIntro');
if (dogIntro) dogIntro.textContent = breedOf(gear().dog).intro;

startHike({
  route: RETEZAT_ROUTE,
  trail: RETEZAT_TRAIL,
  chapters: RETEZAT_CHAPTERS,
  missions: RETEZAT_MISSIONS,
  missionTypes: {
    'park-rules': ParkRulesMission,
    vegetation: VegetationMission,
    litter: LitterMission,
    marmots: MarmotsMission,
    'rescue-call': RescueCallMission,
    edelweiss: EdelweissMission,
    'drinking-water': DrinkingWaterMission,
    constellations: ConstellationsMission,
    camp: CampMission,
    'night-eyes': NightEyesMission,
    weather: WeatherMission,
    scree: ScreeMission,
    'summit-panorama': SummitPanoramaMission,
  },
  biomes: RETEZAT_BIOMES,
  hiker: new TrailParty(),
  saveKey: 'hike/trail-03',
  month: 6,
});
