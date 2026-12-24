import {startStop} from '../../mountain/three/stop.js';
import { APUSENI_BIOMES } from '../../mountain/js/world/biomes/apuseni.js';
import { APUSENI_ROUTE, APUSENI_TRAIL } from './route-data.js';
import { APUSENI_CHAPTERS } from './chapters-data.js';
import { MapMission } from '../../mountain/js/missions/map-mission.js';
import { DropPathMission } from '../../mountain/js/missions/drop-path-mission.js';
import { PortalPhotoMission } from '../../mountain/js/missions/portal-photo-mission.js';
import { CaveMemoryMission } from '../../mountain/js/missions/cave-memory-mission.js';
import { TulnicMission } from '../../mountain/js/missions/tulnic-mission.js';
import { SunbeamMission } from '../../mountain/js/missions/sunbeam-mission.js';

const missions = {
  travel: [],
  stations: {
    'focul-viu': {
      type: 'sunbeam',
      config: {
        id: 'apuseni-raza',
        title: 'Raza de soare',
        tip: 'Du raza de soare până la gheață.',
        text: 'În peșteră intră o rază de soare. Întoarce oglinzile ca raza să ajungă la gheață.',
        fact: 'Ghețarul Focul Viu e o peșteră în care gheața nu se topește nici vara. Când intră soarele, lumina se joacă pe gheață ca niște flăcări: de aici îi vine numele.',
      },
    },
    'poiana-glavoi': {
      type: 'tulnic',
      config: {
        id: 'apuseni-tulnic',
        title: 'Tulnicul moților',
        tip: 'Repetă trei chemări ale tulnicului',
        text: 'O femeie cântă la tulnic, un corn lung de lemn. Cântă și tu la fel!',
        calls: ['LSS', 'SLSL', 'LLSSL'],
        fact: 'Tulnicul e un corn din lemn de brad, mai lung decât un om. Demult, moții din Apuseni își trimiteau cu el vești de pe un deal pe altul.',
      },
    },
    portalul: {
      type: 'cave-memory',
      config: {
        id: 'apuseni-pestera',
        title: 'Stalactită sau stalagmită?',
        tip: 'Patru perechi de cartonașe',
        text: 'Găsește perechile de cartonașe și află ce crește în peșteră.',
        motifs: ['stalactite', 'stalagmite', 'column', 'bat'],
        doneText: 'Știi acum ce crește în peșteră!',
        fact: 'Stalactitele atârnă din tavan, iar stalagmitele cresc din podea. Când se unesc, se face o coloană. Cresc foarte încet: un centimetru în zeci sau sute de ani.',
      },
    },
    balcoanele: {
      type: 'portal-photo',
      config: {
        id: 'apuseni-portal',
        title: 'Fotografia portalului',
        tip: 'O poză cu tot portalul',
        text: 'Fotografiază portalul, intrarea uriașă a peșterii. Trebuie să încapă tot în poză.',
        fact: 'Portalul Cetăților Ponorului e una dintre cele mai mari intrări de peșteră din România: are peste 70 de metri înălțime. Lângă el, un om pare cât o furnică.',
      },
    },
    'poiana-ponor': {
      type: 'drop-path',
      config: {
        id: 'apuseni-picatura',
        title: 'Drumul picăturii',
        tip: 'Urmărește picătura până iese la lumină.',
        text: 'O picătură de ploaie dispare sub pământ. Află pe unde trece și unde iese!',
        fact: 'Ponorul e gaura prin care un pârâu intră în pământ. Izbucul e locul unde apa iese din nou la lumină. În Poiana Ponor le vezi pe amândouă.',
      },
    },
    'cabana-padis': {
      type: 'map',
      config: {
        id: 'apuseni-harta',
        title: 'Harta',
        tip: 'Trei izvoare, apoi Poiana Ponor',
        text: 'Adună cele trei izvoare de pe hartă, apoi mergi la Poiana Ponor.',
        hidden: 3,
        doneText: 'Drumul e marcat cu punct albastru!',
        fact: 'Potecile de munte sunt marcate cu semne pictate pe copaci și pe pietre: bandă, cruce, triunghi sau punct, roșu, albastru sau galben. Spre Cetățile Ponorului urmezi punctul albastru.',
      },
    },
  },
};

startStop({
  route: APUSENI_ROUTE,
  trail: APUSENI_TRAIL,
  chapters: APUSENI_CHAPTERS,
  missions,
  missionTypes: {
    map: MapMission,
    'drop-path': DropPathMission,
    'portal-photo': PortalPhotoMission,
    'cave-memory': CaveMemoryMission,
    tulnic: TulnicMission,
    sunbeam: SunbeamMission,
  },
  biomes: APUSENI_BIOMES,
  month: 6,
  saveKey: 'hike/trail-01',
});
