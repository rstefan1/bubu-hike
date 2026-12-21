/**
 * @file Starts a hike: wires the shared engine (journey, missions,
 * chapters, saving, HUD) to the hike's world (the trail view, its
 * landscapes, whoever carries Bubu) and to the hike's content, starts the
 * render loop and hands over to the campaign (introduction, menu,
 * chapters, saving). Every hike's main.js calls {@link startHike} with its
 * data.
 *
 * The teacher can open every chapter with ?profesor.
 *
 * Testing helpers (URL parameters; they bypass the menu and do not save):
 *   ?from=<stop id>      start stopped at that stop
 *   ?speed=<factor>      walk faster (e.g. ?speed=4)
 *   ?skip                skip the introduction
 *   ?at=<seconds>        skip the introduction and fast-forward the hike
 *   ?debug               expose the game objects as window.hikeDebug
 */

import { PointerInput } from '../../../shared/js/core/input.js';
import { GameLoop } from '../../../shared/js/core/loop.js';
import { clamp } from '../../../shared/js/core/math.js';
import { Stage } from '../../../shared/js/core/stage.js';
import { Campaign } from '../../../shared/js/game/campaign.js';
import { ChapterBook } from '../../../shared/js/game/chapters.js';
import { SaveStore } from '../../../shared/js/game/save.js';
import { GameState } from '../../../shared/js/game/state.js';
import { Journey } from '../../../shared/js/journey/journey.js';
import { Route } from '../../../shared/js/journey/route.js';
import { loadBubu } from '../../../shared/js/train/bubu.js';
import { MissionHud } from '../../../shared/js/ui/mission-hud.js';
import { AudioEngine, setupSoundButton } from '../../../shared/js/audio/audio.js';
import { SceneMission } from '../../../shared/js/missions/scene-mission.js';
import { balanceSounds, clickSound, finaleSound, playSound } from '../../../shared/js/audio/effects.js';
import { setupExitButton, setupFullscreen, showOverlay } from '../../../shared/js/ui/screens.js';
import { keepScreenAwake } from '../../../shared/js/ui/wake-lock.js';
import { HikeDirector } from '../missions/hike-director.js';
import { HikeHud } from '../ui/hike-hud.js';
import { HikeScreens } from '../ui/hike-screens.js';
import { TrailView } from '../world/trail-view.js';
import { iconizeTree } from '../../../shared/js/ui/icons.js';


/**
 * How quickly the hiker gets going and stops (world units per second²):
 * from standing to walking pace in about half a second.
 */
const WALK_ACCELERATION = 1000;

/**
 * @typedef {object} HikeSetup
 * @property {import('../../../shared/js/journey/route.js').RouteData} route
 * @property {import('../world/trail-features.js').TrailFeaturesData} trail   signs, places, altitudes
 * @property {import('../../../shared/js/game/chapters.js').ChapterData[]} chapters
 * @property {import('../../../shared/js/missions/director.js').MissionPlan} missions
 * @property {Record<string, any>} missionTypes
 * @property {Readonly<Record<string, import('../../../shared/js/world/biomes/index.js').Biome>>} biomes
 * @property {import('../world/trail-view.js').Hiker} hiker   whoever carries Bubu
 * @property {string} saveKey   localStorage key, e.g. "hike/trail-01"
 * @property {() => void} [onStationDone] Return to the host after one stop.
 * @property {number} month     0-based month of the hike (for the HUD)
 * @property {import('../world/trail-view.js').SeasonLook} [look]  the season's colours (summer by default)
 * @property {(ctx: any) => import('../missions/squirrel-friend.js').SquirrelFriend} [secondary]
 *   the hike's secondary trail mission (fills the walks with nothing to touch)
 */

/**
 * @param {HikeSetup} setup
 * @returns {{bubuLoaded: Promise<unknown>, audio: AudioEngine, missionHud: MissionHud}}
 */
export function startHike(setup) {
  // the emoji written in the page (buttons, titles), drawn the same on every system
  iconizeTree();
  const params = new URLSearchParams(location.search);
  const timeScale = clamp(Number(params.get('speed')) || 1, 0.25, 20);
  /** Testing: start straight on the trail, without the menu and without saving. */
  const testMode = ['from', 'at', 'skip'].some(p => params.has(p));
  const byId = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

  // ---------------------------------------------------------- model and view
  const canvas = /** @type {HTMLCanvasElement} */ (byId('game'));
  const stage = new Stage(canvas);
  // someone on foot gets going and stops in a step or two, not like a train
  const route = new Route({ acceleration: WALK_ACCELERATION, ...setup.route });
  const journey = new Journey(route);
  journey.placeAt(Math.max(0, route.stations.findIndex(s => s.id === params.get('from'))));

  const state = new GameState();
  const world = new TrailView(stage, journey, { hiker: setup.hiker, biomes: setup.biomes, features: setup.trail, look: setup.look });
  const hud = setup.onStationDone ? null : new HikeHud(route, { month: setup.month }, () => world.profile.altitudeAt(world.distance));
  const missionHud = new MissionHud(state);
  world.flags = state.flags;
  world.snap();

  // ---------------------------------------------------------- sound
  const audio = new AudioEngine();
  if (!setup.onStationDone) setupSoundButton(audio, /** @type {HTMLButtonElement} */ (byId('btnSound')));
  audio.on('unlock', () => setTimeout(() => balanceSounds(audio), 1500));
  document.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('button')) clickSound(audio);
  });

  const director = new HikeDirector(
    { stage, journey, world, state, hud: missionHud, panel: byId('missionPanel'), audio },
    setup.missions,
    setup.missionTypes,
  );

  if (setup.secondary) director.secondary = setup.secondary(director.ctx);
  world.drawBehindHiker = c => director.drawBehind(c);

  state.on('change', (/** @type {string} */ what) => {
    if (what === 'flags') world.flags = state.flags;
  });
  journey.on('arrive', (/** @type {import('../../../shared/js/journey/route.js').Station} */ station) => {
    hud?.showStation(station.name);
  });

  // ---------------------------------------------------------- input and loop
  const input = new PointerInput(stage);
  input.on('down', (/** @type {import('../../../shared/js/core/input.js').PointerInfo} */ p) => {
    world.train.lookAt(p.x - world.anchorX);
    // a tap on Bubu: she spins, with her "wheee … boing"; not while a
    // stop's scene covers the trail (Bubu is hidden behind it, and a tap
    // there belongs to the scene)
    const covered = [...director.active, ...director.closing].some(m => m instanceof SceneMission);
    if (!covered && world.bubuAtStage(world.unzoom(p)) && world.train.spin()) playSound(audio, 'bubuSpin');
    director.pointerDown(p);
  });
  input.on('move', (/** @type {import('../../../shared/js/core/input.js').PointerInfo} */ p) => director.pointerMove(p));
  input.on('up', (/** @type {import('../../../shared/js/core/input.js').PointerInfo} */ p) => director.pointerUp(p));

  if (!setup.onStationDone) {
    setupFullscreen(/** @type {HTMLButtonElement} */ (byId('btnFullscreen')));
    setupExitButton(
      /** @type {HTMLButtonElement} */ (byId('btnExit')), byId('exitDialog'),
      /** @type {HTMLButtonElement} */ (byId('btnExitChapters')), /** @type {HTMLButtonElement} */ (byId('btnExitStay')), missionHud,
    );
  }
  keepScreenAwake();
  const bubuLoaded = loadBubu('../shared/assets/bubu.webp');

  /** @param {boolean} missions  whether to draw the missions over the world */
  const paint = missions => {
    const ctx = stage.ctx;
    stage.fillBars(ctx, '#1f5a3a');
    stage.applyTransform(ctx);
    ctx.save();
    ctx.beginPath();
    ctx.rect(stage.viewLeft, stage.viewTop, stage.viewRight - stage.viewLeft, stage.viewBottom - stage.viewTop);
    ctx.clip();
    if (setup.onStationDone) {
      // The stop scenes fade in from a plain background, without a second hike.
      ctx.fillStyle = '#1f5a3a';
      ctx.fillRect(stage.viewLeft, stage.viewTop, stage.viewRight - stage.viewLeft, stage.viewBottom - stage.viewTop);
    } else world.draw(ctx);
    if (missions) director.draw(ctx);
    ctx.restore();
  };
  let drawFailed = false;
  const render = () => {
    try {
      paint(true);
    } catch (err) {
      // A mission that breaks while drawing would leave its transparency and
      // clipping on the canvas, and every later frame would inherit them (the
      // world flickering, the next missions half see-through): wipe the
      // canvas's state and draw this frame without the missions.
      if (!drawFailed) console.error(err);
      drawFailed = true;
      const ctx = /** @type {any} */ (stage.ctx);
      if (typeof ctx.reset === 'function') ctx.reset();
      else {
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      paint(false);
    }
  };

  const loop = new GameLoop(dt => {
    // while the child reads a mission's instructions, the game waits
    const step = missionHud.paused ? 0 : dt * timeScale;
    director.update(step);
    journey.update(step);
    world.update(step);
  }, () => {
    render();
    hud?.update(journey);
    const cursor = director.wantsPointer ? 'pointer' : 'default';
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  });

  if (params.has('debug')) Object.assign(window, { hikeDebug: { stage, journey, world, state, director, audio } });

  loop.start();
  if (setup.onStationDone) {
    director.on('stationResultClosed', setup.onStationDone);
    director.atStation(journey.station, { wait: 0 });
  } else if (testMode) {
    director.on('complete', () => setTimeout(async () => {
      finaleSound(audio);
      await showOverlay(byId('finale'), byId('btnAgain'));
      location.href = location.pathname;
    }, 2500));
    if (params.has('at')) {
      // simulates the seconds of play instantly
      journey.depart();
      const seconds = Number(params.get('at')) || 0;
      const step = 1 / 30;
      for (let t = 0; t < seconds; t += step) {
        director.update(step);
        journey.update(step);
        world.update(step);
      }
    } else director.atStation(journey.station);
  } else {
    const campaign = new Campaign({
      journey, director, world: /** @type {any} */ (world), state, hud, missionHud,
      store: new SaveStore(setup.saveKey),
      book: new ChapterBook(route, setup.chapters, setup.missions),
      screens: new HikeScreens(audio),
      teacher: params.has('profesor'),
    });
    campaign.open();
  }
  return { bubuLoaded, audio, missionHud };
}
