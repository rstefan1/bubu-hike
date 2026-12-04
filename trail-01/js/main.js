/**
 * @file Entry point of the Apuseni hike (Cabana Padiș → Ghețarul Focul Viu):
 * Bubu rides in the backpack of a child, a girl or a boy chosen by the
 * player. Everything else is the common start of a hike
 * (mountain/js/game/hike-game.js, where the testing parameters are listed);
 * this hike adds one:
 *   ?child=girl|boy      who carries Bubu (not saved)
 */

import { ChildHiker } from '../../mountain/js/hiker/child-hiker.js';
import { startHike } from '../../mountain/js/game/hike-game.js';
import { BlueberriesMission } from '../../mountain/js/missions/blueberries-mission.js';
import { DolinesMission } from '../../mountain/js/missions/dolines-mission.js';
import { PortalPhotoMission } from '../../mountain/js/missions/portal-photo-mission.js';
import { CablesMission } from '../../mountain/js/missions/cables-mission.js';
import { MudTracksMission } from '../../mountain/js/missions/mud-tracks-mission.js';
import { TulnicMission } from '../../mountain/js/missions/tulnic-mission.js';
import { StormMission } from '../../mountain/js/missions/storm-mission.js';
import { SunbeamMission } from '../../mountain/js/missions/sunbeam-mission.js';
import { CaveMemoryMission } from '../../mountain/js/missions/cave-memory-mission.js';
import { DropPathMission } from '../../mountain/js/missions/drop-path-mission.js';
import { MapMission } from '../../mountain/js/missions/map-mission.js';
import { CompassMission } from '../../mountain/js/missions/compass-mission.js';
import { TrekkingPolesMission } from '../../mountain/js/missions/trekking-poles-mission.js';
import { SerpentineMission } from '../../mountain/js/missions/serpentine-mission.js';
import { ChildChoice } from '../../mountain/js/ui/child-choice.js';
import { APUSENI_BIOMES } from '../../mountain/js/world/biomes/apuseni.js';
import { APUSENI_CHAPTERS } from './chapters-data.js';
import { APUSENI_MISSIONS } from './missions-data.js';
import { APUSENI_ROUTE, APUSENI_TRAIL } from './route-data.js';

/** Who carries Bubu is kept apart from the saved hike: starting over does not forget it. */
const CHILD_KEY = 'hike/trail-01/child';

const child = new URLSearchParams(location.search).get('child');
const hiker = new ChildHiker();
const choice = new ChildChoice(CHILD_KEY, kind => hiker.setKind(kind), child === 'boy' || child === 'girl' ? child : null);
hiker.setKind(choice.kind);

const { bubuLoaded } = startHike({
  route: APUSENI_ROUTE,
  trail: APUSENI_TRAIL,
  chapters: APUSENI_CHAPTERS,
  missions: APUSENI_MISSIONS,
  missionTypes: {
    map: MapMission,
    blueberries: BlueberriesMission,
    'drop-path': DropPathMission,
    dolines: DolinesMission,
    'portal-photo': PortalPhotoMission,
    cables: CablesMission,
    'cave-memory': CaveMemoryMission,
    'mud-tracks': MudTracksMission,
    tulnic: TulnicMission,
    storm: StormMission,
    sunbeam: SunbeamMission,
    compass: CompassMission,
    'trekking-poles': TrekkingPolesMission,
    serpentine: SerpentineMission,
  },
  biomes: APUSENI_BIOMES,
  hiker,
  saveKey: 'hike/trail-01',
  month: 6,
});
// Bubu is in the backpack in the portraits of the children too
bubuLoaded.then(() => choice.paintPortraits());
