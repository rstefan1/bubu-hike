import { startHike } from '../../mountain/js/game/hike-game.js';
import { BubuHiker } from '../../mountain/js/hiker/bubu-hiker.js';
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
        tip: 'Întoarce oglinzile ca raza să atingă gheața.',
        text: 'În peștera cu gheață intră o rază de soare. Întoarce oglinzile ca raza să ajungă până la gheață.',
        fact: 'Ghețarul Focul Viu e o peșteră în care gheața nu se topește nici vara. Când intră soarele, lumina se joacă pe gheață ca niște flăcări: de aici îi vine numele.',
      },
    },
    'poiana-glavoi': {
      type: 'tulnic',
      config: {
        id: 'apuseni-tulnic',
        title: 'Tulnicul moților',
        tip: 'Repetă chemarea cu sunete lungi și scurte.',
        text: 'În poiană, o femeie cântă la tulnic, un corn lung de lemn. Ascultă chemarea, apoi cânt-o și tu la fel, cu sunete lungi și scurte.',
        calls: ['LSS', 'SLSL', 'LLSSL'],
        fact: 'Tulnicul e un corn din lemn de brad, mai lung decât un om. Demult, moții din Apuseni își trimiteau cu el vești de pe un deal pe altul.',
      },
    },
    portalul: {
      type: 'cave-memory',
      config: {
        id: 'apuseni-pestera',
        title: 'Stalactită sau stalagmită?',
        tip: 'Găsește perechile de cartonașe.',
        text: 'Ne uităm în gura peșterii. Găsește perechile de cartonașe și citește ce e pe fiecare.',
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
        tip: 'Depărtează imaginea și fotografiază portalul.',
        text: 'De la balcon se vede intrarea uriașă a peșterii. Depărtează imaginea până încape tot portalul în poză, apoi fotografiază-l.',
        fact: 'Portalul Cetăților Ponorului e una dintre cele mai mari intrări de peșteră din România: are peste 70 de metri înălțime. Lângă el, un om pare cât o furnică.',
      },
    },
    'poiana-ponor': {
      type: 'drop-path',
      config: {
        id: 'apuseni-picatura',
        title: 'Drumul picăturii',
        tip: 'Alege pe unde trece picătura de ploaie.',
        text: 'Unde se duce apa din Poiana Ponor? Urmărește o picătură de ploaie: alege, pe rând, pe unde trece.',
        fact: 'Ponorul e gaura prin care un pârâu intră în pământ. Izbucul e locul unde apa iese din nou la lumină. În Poiana Ponor le vezi pe amândouă.',
      },
    },
    'cabana-padis': {
      type: 'map',
      config: {
        id: 'apuseni-harta',
        title: 'Harta',
        tip: 'Găsește drumul spre poiană și cele trei izvoare.',
        text: 'Folosește WASD, săgețile sau atinge harta. Găsește drumul de la cabană până la Poiana Ponor. Pe drum se ascund trei izvoare: le găsești?',
        hidden: 3,
        doneText: 'Drumul e marcat cu punct albastru!',
        fact: 'Potecile de munte sunt marcate cu semne pictate pe copaci și pe pietre: bandă, cruce, triunghi sau punct, roșu, albastru sau galben. Spre Cetățile Ponorului urmezi punctul albastru.',
      },
    },
  },
};

const stationId = new URLSearchParams(location.search).get('from');
const station = APUSENI_ROUTE.stations.find(s => s.id === stationId) ?? APUSENI_ROUTE.stations[0];
const byId = id => document.getElementById(id);
const mission = missions.stations[station.id];
byId('stopName').textContent = station.short;
byId('next').textContent = mission.config.title;
byId('tip').textContent = mission.config.tip;

const back = () => parent.postMessage('stop-back', location.origin);
document.getElementById('btnExit').onclick = back;
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !byId('stopMenu').open) back();
});

const { audio, missionHud } = startHike({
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
  hiker: new BubuHiker({ hat: true }),
  month: 6,
  saveKey: 'hike/trail-01',
  onStationDone: () => parent.postMessage('stop-done', location.origin),
});

const menu = byId('stopMenu');
function renderSound() {
  byId('sound').textContent = audio.muted ? '×' : '♫';
  byId('toggleSound').textContent = audio.muted ? 'Pornește sunetul' : 'Oprește sunetul';
  byId('sound').setAttribute('aria-label', byId('toggleSound').textContent);
}
audio.setMuted(new URLSearchParams(location.search).get('muted') === '1', false);
renderSound();
byId('sound').onclick = byId('toggleSound').onclick = () => {
  audio.setMuted(!audio.muted, false);
  renderSound();
  parent.postMessage('stop-sound', location.origin);
};
const host = parent.document;
function renderFull() {
  byId('toggleFull').hidden = !host.fullscreenEnabled;
  byId('toggleFull').textContent = host.fullscreenElement ? 'Ieși din ecran complet' : 'Ecran complet';
}
byId('full').onclick = byId('toggleFull').onclick = async () => {
  if (host.fullscreenElement) await host.exitFullscreen();
  else await host.documentElement.requestFullscreen?.();
  renderFull();
};
byId('pause').onclick = () => {
  missionHud.paused = true;
  renderFull();
  menu.showModal();
};
menu.onclose = () => { missionHud.paused = false; };
byId('resume').onclick = byId('btnHelp').onclick = () => menu.close();
