import { startHike } from '../js/game/hike-game.js';
import { BubuHiker } from '../js/hiker/bubu-hiker.js';

export function startStop(setup){
  const stationId = new URLSearchParams(location.search).get('from');
  const station = setup.route.stations.find(s => s.id === stationId) ?? setup.route.stations[0];
  const byId = id => document.getElementById(id);
  const mission = setup.missions.stations[station.id];
  byId('stopName').textContent = station.short;
  byId('next').textContent = mission.config.title;
  byId('tip').textContent = mission.config.tip;

  const back = () => parent.postMessage('stop-back', location.origin);
  document.getElementById('btnExit').onclick = back;
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !byId('stopMenu').open) back();
  });

  const { audio, missionHud } = startHike({
    hiker: new BubuHiker({ hat: true }),
    ...setup,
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
}
