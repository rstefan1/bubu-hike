/**
 * @file Entry point of the Apuseni hike (Cabana Padiș → Ghețarul Focul Viu).
 *
 * Wires the shared engine (journey, missions, chapters, saving, HUD) to the
 * hike's world (mountain/js: the trail view, the Apuseni landscapes, the child
 * who carries Bubu) and to this hike's content, starts the render loop and
 * hands over to the campaign (introduction with the choice of the child,
 * menu, chapters, saving).
 *
 * The teacher can open every chapter with ?profesor.
 *
 * Testing helpers (URL parameters; they bypass the menu and do not save):
 *   ?from=<stop id>      start stopped at that stop (e.g. ?from=portalul)
 *   ?speed=<factor>      walk faster (e.g. ?speed=4)
 *   ?skip                skip the introduction
 *   ?at=<seconds>        skip the introduction and fast-forward the hike
 *   ?child=girl|boy      who carries Bubu (not saved)
 *   ?debug               expose the game objects as window.hikeDebug
 */

import { PointerInput } from '../../shared/js/core/input.js';
import { GameLoop } from '../../shared/js/core/loop.js';
import { clamp } from '../../shared/js/core/math.js';
import { Stage } from '../../shared/js/core/stage.js';
import { Campaign } from '../../shared/js/game/campaign.js';
import { ChapterBook } from '../../shared/js/game/chapters.js';
import { SaveStore } from '../../shared/js/game/save.js';
import { GameState } from '../../shared/js/game/state.js';
import { Journey } from '../../shared/js/journey/journey.js';
import { Route } from '../../shared/js/journey/route.js';
import { loadBubu } from '../../shared/js/train/bubu.js';
import { MissionHud } from '../../shared/js/ui/mission-hud.js';
import { AudioEngine, setupSoundButton } from '../../shared/js/audio/audio.js';
import { balanceSounds, clickSound, finaleSound, playSound } from '../../shared/js/audio/effects.js';
import { setupExitButton, setupFullscreen, showOverlay } from '../../shared/js/ui/screens.js';
import { keepScreenAwake } from '../../shared/js/ui/wake-lock.js';
import { ChildHiker } from '../../mountain/js/hiker/child-hiker.js';
import { ChildChoice } from '../../mountain/js/ui/child-choice.js';
import { HikeDirector } from '../../mountain/js/missions/hike-director.js';
import { HikeHud } from '../../mountain/js/ui/hike-hud.js';
import { HikeScreens } from '../../mountain/js/ui/hike-screens.js';
import { APUSENI_BIOMES } from '../../mountain/js/world/biomes/apuseni.js';
import { TrailView } from '../../mountain/js/world/trail-view.js';
import { APUSENI_CHAPTERS } from './chapters-data.js';
import { APUSENI_MISSIONS } from './missions-data.js';
import { APUSENI_ROUTE, APUSENI_TRAIL } from './route-data.js';

/** Mission types used by the hike (none yet). */
const MISSION_TYPES = {};

/** Where the hike is saved, and who carries Bubu (kept apart: starting over does not forget it). */
const SAVE_KEY = 'hike/trail-01';
const CHILD_KEY = 'hike/trail-01/child';

const params = new URLSearchParams(location.search);
const timeScale = clamp(Number(params.get('speed')) || 1, 0.25, 20);
/** Testing: start straight on the trail, without the menu and without saving. */
const testMode = ['from', 'at', 'skip'].some(p => params.has(p));
const forcedChild = params.get('child') === 'boy' ? 'boy' : params.get('child') === 'girl' ? 'girl' : null;

const byId = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

// ------------------------------------------------------------ model and view
const canvas = /** @type {HTMLCanvasElement} */ (byId('game'));
const stage = new Stage(canvas);
const route = new Route(APUSENI_ROUTE);
const journey = new Journey(route);
const startIndex = Math.max(0, route.stations.findIndex(s => s.id === params.get('from')));
journey.placeAt(startIndex);

const state = new GameState();
const hiker = new ChildHiker();
const choice = new ChildChoice(CHILD_KEY, kind => hiker.setKind(kind), forcedChild);
hiker.setKind(choice.kind);
const world = new TrailView(stage, journey, { hiker, biomes: APUSENI_BIOMES, features: APUSENI_TRAIL });
const hud = new HikeHud(route, { month: 6 });
const missionHud = new MissionHud(state);
world.flags = state.flags;
world.snap();

// ------------------------------------------------------------ sound
const audio = new AudioEngine();
setupSoundButton(audio, /** @type {HTMLButtonElement} */ (byId('btnSound')));
audio.on('unlock', () => setTimeout(() => balanceSounds(audio), 1500));
document.addEventListener('click', e => {
  if (e.target instanceof Element && e.target.closest('button')) clickSound(audio);
});

const director = new HikeDirector(
  { stage, journey, world, state, hud: missionHud, panel: byId('missionPanel'), audio },
  APUSENI_MISSIONS,
  MISSION_TYPES,
);

state.on('change', (/** @type {string} */ what) => {
  if (what === 'flags') world.flags = state.flags;
});
journey.on('arrive', (/** @type {import('../../shared/js/journey/route.js').Station} */ station) => {
  hud.showStation(station.name);
});

// ------------------------------------------------------------ input and loop
const input = new PointerInput(stage);
input.on('down', (/** @type {import('../../shared/js/core/input.js').PointerInfo} */ p) => {
  // a tap on Bubu: she spins in the backpack, with her "wheee … boing"
  if (world.bubuAtStage(world.unzoom(p)) && world.train.spin()) playSound(audio, 'bubuSpin');
  director.pointerDown(p);
});
input.on('move', (/** @type {import('../../shared/js/core/input.js').PointerInfo} */ p) => director.pointerMove(p));
input.on('up', (/** @type {import('../../shared/js/core/input.js').PointerInfo} */ p) => director.pointerUp(p));

setupFullscreen(/** @type {HTMLButtonElement} */ (byId('btnFullscreen')));
setupExitButton(
  /** @type {HTMLButtonElement} */ (byId('btnExit')), byId('exitDialog'),
  /** @type {HTMLButtonElement} */ (byId('btnExitChapters')), /** @type {HTMLButtonElement} */ (byId('btnExitStay')), missionHud,
);
keepScreenAwake();

// Bubu is in the backpack in the portraits of the children too
loadBubu('../shared/assets/bubu.webp').then(() => choice.paintPortraits());

const loop = new GameLoop(dt => {
  // while the child reads a mission's instructions, the game waits
  const step = missionHud.paused ? 0 : dt * timeScale;
  director.update(step);
  journey.update(step);
  world.update(step);
}, () => {
  render();
  hud.update(journey);
  const cursor = director.wantsPointer ? 'pointer' : 'default';
  if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
});

function render() {
  const ctx = stage.ctx;
  stage.fillBars(ctx, '#1f5a3a');
  stage.applyTransform(ctx);
  ctx.save();
  ctx.beginPath();
  ctx.rect(stage.viewLeft, stage.viewTop, stage.viewRight - stage.viewLeft, stage.viewBottom - stage.viewTop);
  ctx.clip();
  world.draw(ctx);
  director.draw(ctx);
  ctx.restore();
}

// ------------------------------------------------------------ test mode
async function startTest() {
  director.on('complete', () => setTimeout(async () => {
    finaleSound(audio);
    await showOverlay(byId('finale'), byId('btnAgain'));
    location.href = location.pathname;
  }, 2500));
  if (params.has('at')) fastForward(Number(params.get('at')) || 0);
  else director.atStation(journey.station);
}

/**
 * Simulates `seconds` of play instantly (testing helper, see ?at).
 * @param {number} seconds
 */
function fastForward(seconds) {
  journey.depart();
  const step = 1 / 30;
  for (let t = 0; t < seconds; t += step) {
    director.update(step);
    journey.update(step);
    world.update(step);
  }
}

if (params.has('debug')) Object.assign(window, { hikeDebug: { stage, journey, world, state, director, audio, hiker } });

loop.start();
if (testMode) {
  startTest();
} else {
  const campaign = new Campaign({
    journey, director, world: /** @type {any} */ (world), state, hud, missionHud,
    store: new SaveStore(SAVE_KEY),
    book: new ChapterBook(route, APUSENI_CHAPTERS, APUSENI_MISSIONS),
    screens: new HikeScreens(audio),
    teacher: params.has('profesor'),
  });
  campaign.open();
}
