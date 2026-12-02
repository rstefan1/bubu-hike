/**
 * @file Base class of the hikes' travel missions: a few things along the
 * trail ahead (bushes, cable anchors, tracks in the mud, marked poles…),
 * and at each one the hiker stops by herself and waits until the child
 * has done what there is to do; then she walks on to the next.
 *
 * Nothing can be missed and nothing is a test of reflexes: the hiker
 * brakes so that the thing ends up in front of her (see TrainPace), and
 * the mission ends when all are done. A mission may let the child act on
 * a thing before the hiker has stopped (`early`): she then walks on
 * without stopping there.
 *
 * Positions: the things are placed in journey units (like the train's
 * world); the hike's view moves PACE as fast (see trail-view.js), so the
 * screen x of a thing is (at − distance) × PACE + the hiker's x. The
 * ground under a screen x follows the rise and fall of the trail.
 *
 * Subclasses make each thing (`makeSpot`), draw it (`drawSpot`), react to
 * touches (`tapSpot`), may start something when the hiker reaches it
 * (`reach`) and say how it went (`result`). Texts on the canvas use the
 * hint notes of the shared code (one size on screen on every device) and
 * {@link TrailStopsMission#ui}.
 */

import { clamp } from '../../../../shared/js/core/math.js';
import { drawTouchNote } from '../../../../shared/js/gfx/hints.js';
import { Particles, SPARKS } from '../../../../shared/js/gfx/particles.js';
import { Mission } from '../../../../shared/js/missions/mission.js';
import { TrainPace } from '../../../../shared/js/missions/pace.js';
import { PACE } from '../../world/trail-view.js';
import { TRAIL_Y } from '../../world/trail.js';

/** The hiker's walking pace between the things (journey units/s, as the train's). */
const WALK = 560;

/**
 * @typedef {object} Spot
 * @property {number} index
 * @property {number} at        journey position
 * @property {'coming' | 'here' | 'done'} state
 * @property {number} t         seconds since its state changed
 * @property {Record<string, any>} data  what the subclass keeps about it
 */

/**
 * @typedef {object} StopsOptions
 * @property {number} count          how many things
 * @property {number} [ahead=300]    where a thing stands when the hiker stops, ahead of her (stage units)
 * @property {boolean} [early=false] the child may act on a thing before the hiker stops there
 * @property {number} [minSpacing=1500] journey units between two things, at least
 * @property {{left: number, right: number, top: number, bottom: number} | null} [closeUp]
 *   on narrow screens (phones held upright), the camera moves in on this box
 *   around a thing while the hiker waits there (relative to the thing's x
 *   and the ground under it); null: never
 */

/** Screens narrower than this (stage units) get the close-up. */
const NARROW = 1400;
/** The default close-up: the hiker and the thing. */
const CLOSE_UP = { left: -270, right: 220, top: -330, bottom: 150 };

export class TrailStopsMission extends Mission {
  /**
   * @param {import('../../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../../shared/js/missions/mission.js').MissionConfig} config
   * @param {StopsOptions} o
   */
  constructor(ctx, config, o) {
    super(ctx, config);
    this.options = o;
    /** @type {Spot[]} */
    this.spots = [];
    this.time = 0;
    this.mistakes = 0;
    this.particles = new Particles();
    /** @type {TrainPace | null} */
    this.pace = null;
    /** Seconds the mission waits after the last thing before it ends. */
    this.endDelay = 1;
    /** The camera is moved in on a thing. */
    this.zoomed = false;
  }

  /** @param {{window?: {from: number, to: number}}} hints */
  start(hints = {}) {
    super.start(hints);
    const j = this.ctx.journey;
    const stage = this.ctx.stage;
    const seg = j.segment;
    const to = hints.window?.to ?? 0.9;
    // the first thing comes in from the right edge; the last one is reached well before the window closes
    const first = (stage.viewRight - this.ctx.world.anchorX + 150) / PACE;
    const room = Math.max(0, seg.start + seg.length * to - j.distance - first - 900);
    const n = this.options.count;
    const spacing = clamp(room / Math.max(1, n - 1), this.options.minSpacing ?? 1500, 4200);
    this.spots = Array.from({ length: n }, (_, i) => this.makeSpot({
      index: i, at: j.distance + first + i * spacing, state: 'coming', t: 0, data: {},
    }));
    this.pace = new TrainPace(j, { far: WALK, brake: 260 });
    this.counter();
  }

  /**
   * @protected
   * @param {Spot} spot
   * @returns {Spot}
   */
  makeSpot(spot) {
    return spot;
  }

  /** @protected Updates the counter of the HUD (override to change its icon). */
  counter() {
    this.ctx.hud.setCounter(this.icon ?? '⭐', this.spots.filter(s => s.state === 'done').length, this.spots.length);
  }

  /** Bigger touch targets and canvas texts on phones (see Stage#ui). */
  get ui() {
    return this.ctx.stage.zoomedUi;
  }

  /**
   * Screen x of a journey position.
   * @param {number} at
   */
  screenX(at) {
    return (at - this.ctx.journey.distance) * PACE + this.ctx.world.anchorX;
  }

  /**
   * The trail's y under a screen x (stage units, on screen).
   * @param {number} x
   */
  groundY(x) {
    const w = this.ctx.world;
    return TRAIL_Y + w.groundAt(x - w.anchorX) - w.cameraY;
  }

  /** The thing the hiker walks to now (the first not done). */
  get current() {
    return this.spots.find(s => s.state !== 'done') ?? null;
  }

  /**
   * Marks a thing done.
   * @protected
   * @param {Spot} spot
   * @param {boolean} [sparkle=true]
   */
  done(spot, sparkle = true) {
    if (spot.state === 'done') return;
    spot.state = 'done';
    spot.t = 0;
    const x = this.screenX(spot.at);
    if (sparkle) {
      this.particles.burst(x, this.groundY(x) - 80, SPARKS, 18, 200);
      this.sound('collect', x);
    }
    this.counter();
  }

  /** @param {number} dt */
  update(dt) {
    this.time += dt;
    this.particles.update(dt);
    for (const s of this.spots) s.t += dt;
    const cur = this.current;
    const j = this.ctx.journey;
    if (cur && this.pace) {
      const stopX = this.ctx.world.anchorX + (this.options.ahead ?? 300);
      const gap = (this.screenX(cur.at) - stopX) / PACE;
      this.pace.stopAt(gap);
      if (cur.state === 'coming' && gap < 4 && j.speed < 5) {
        cur.state = 'here';
        cur.t = 0;
        this.reach(cur);
      }
    } else this.pace?.cruise();
    this.frame(cur);
    this.tick(dt);
    const last = this.spots[this.spots.length - 1];
    if (this.phase !== 'finished' && (!cur && (!last || last.t > this.endDelay))) this.end();
    else if (this.phase === 'wrapping' && cur) {
      for (const s of this.spots) s.state = 'done';
      this.end();
    }
  }

  /**
   * Moves the camera in on the thing the hiker waits by, on narrow screens.
   * @private
   * @param {Spot | null} cur
   */
  frame(cur) {
    const stage = this.ctx.stage;
    const box = this.options.closeUp === undefined ? CLOSE_UP : this.options.closeUp;
    const want = !!box && !!cur && cur.state === 'here' && stage.viewRight - stage.viewLeft < NARROW;
    if (want && box && cur) {
      const x = this.screenX(cur.at);
      const y = this.groundY(x) + this.ctx.world.cameraY;
      this.zoomed = true;
      this.ctx.world.zoomOn({ left: x + box.left, right: x + box.right, top: y + box.top, bottom: y + box.bottom });
    } else if (this.zoomed) {
      this.zoomed = false;
      this.ctx.world.zoomOn(null);
    }
  }

  /**
   * @protected
   * @param {number} dt
   */
  tick(dt) {}

  /**
   * The hiker has stopped by a thing.
   * @protected
   * @param {Spot} spot
   */
  reach(spot) {}

  /** @private */
  end() {
    this.pace?.release();
    this.pace = null;
    this.ctx.hud.hideCounter();
    const r = this.result();
    this.complete(r.stars, r.text);
  }

  /**
   * How it went.
   * @protected
   * @returns {{stars: number, text: string}}
   */
  result() {
    return { stars: 3, text: 'Bravo!' };
  }

  /** @param {import('../../../../shared/js/core/input.js').PointerInfo} p */
  pointerDown(p) {
    if (this.phase !== 'running') return;
    if (this.tapAny(p)) return;
    for (const s of this.spots) {
      if (s.state === 'done') continue;
      if (s.state === 'coming' && !(this.options.early && s === this.current)) continue;
      const x = this.screenX(s.at);
      if (this.tapSpot(s, p, x, this.groundY(x))) return;
    }
  }

  /**
   * A touch anywhere, before the things get it (buttons of the mission).
   * @protected
   * @param {{x: number, y: number}} p
   * @returns {boolean} true if it was used
   */
  tapAny(p) {
    return false;
  }

  /**
   * A touch while a thing is active.
   * @protected
   * @param {Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x   the thing's screen x
   * @param {number} y   the ground under it
   * @returns {boolean} true if the touch was used
   */
  tapSpot(spot, p, x, y) {
    return false;
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    const stage = this.ctx.stage;
    for (const s of this.spots) {
      const x = this.screenX(s.at);
      if (x < stage.viewLeft - 400 || x > stage.viewRight + 400) continue;
      this.drawSpot(c, s, x, this.groundY(x));
    }
    this.particles.draw(c);
    this.drawOver(c);
  }

  /**
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {Spot} spot
   * @param {number} x
   * @param {number} y  the ground (the trail's middle) under it
   */
  drawSpot(c, spot, x, y) {}

  /**
   * What is drawn over everything (notes, buttons).
   * @protected
   * @param {CanvasRenderingContext2D} c
   */
  drawOver(c) {}

  /**
   * A hint note with its tip on a point, kept below the HUD.
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   * @param {string} text
   */
  note(c, x, y, text) {
    const { stage, hud } = this.ctx;
    const top = stage.toStage(0, hud.controlsBottom).y + 70 * stage.zoomedUi;
    const bob = Math.sin(this.time * 4) * 4;
    drawTouchNote(c, stage, x, Math.max(top, y) + bob, text);
  }

  dispose() {
    if (this.zoomed) this.ctx.world.zoomOn(null);
    this.pace?.release();
    this.pace = null;
    this.ctx.hud.hideCounter();
  }
}
