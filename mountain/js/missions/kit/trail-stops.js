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
import { fillRoundRect } from '../../../../shared/js/gfx/shapes.js';
import { drawGlassBox } from '../../../../shared/js/gfx/ui-style.js';
import { drawHintPill } from '../../gfx/hint-pill.js';
import { Particles, SPARKS } from '../../../../shared/js/gfx/particles.js';
import { Mission } from '../../../../shared/js/missions/mission.js';
import { TrainPace } from '../../../../shared/js/missions/pace.js';
import { PACE } from '../../world/trail-view.js';
import { shuffled } from './shuffle.js';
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
 *   (the mission's config may also hold `notBefore` and `at`, see start)
 * @property {{left: number, right: number, top: number, bottom: number} | null} [closeUp]
 *   the box around a thing (relative to its x and the ground under it) that
 *   must stay on screen on narrow screens (phones held upright): the thing
 *   then stands nearer the hiker; null: no such box. The camera never zooms
 *   in on it (zooming in and out at every stop was jarring).
 */

/** Screens narrower than this (stage units) keep the close-up box on screen. */
const NARROW = 1400;
/** The longest walk between two things of a mission (journey units). */
const MAX_SPACING = 2600;
/** The default box: the hiker and the thing. */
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
    /**
     * Buttons drawn under the HUD (answers to choose from), or null.
     * @type {{labels: string[], onPick: (i: number) => void, order?: number[], wrong?: number, wrongT?: number} | null}
     */
    this.choices = null;
    /** @type {Array<{x: number, y: number, w: number, h: number}>} where the buttons were drawn */
    this.choiceBoxes = [];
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
    // (never far apart: a long walk with nothing to do bores the child)
    const min = this.options.minSpacing ?? 1500;
    const spacing = clamp(room / Math.max(1, n - 1), min, Math.max(min, MAX_SPACING));
    // where the landscape matters (the karst, the plateau, a slope), the
    // mission's data may hold the things back to a part of the segment
    // (`notBefore`) or put each at its place (`at`), fractions of the segment
    const cfg = /** @type {{notBefore?: number, at?: number[]}} */ (this.config);
    let start = j.distance + first;
    if (cfg.notBefore) start = Math.max(start, seg.start + seg.length * cfg.notBefore);
    /** @type {number[]} */
    const ats = [];
    for (let i = 0; i < n; i++) {
      const want = cfg.at?.[i] !== undefined ? seg.start + seg.length * cfg.at[i] : start + i * spacing;
      ats.push(Math.max(want, i ? ats[i - 1] + min * 0.6 : j.distance + first));
    }
    this.spots = ats.map((at, i) => this.makeSpot({ index: i, at, state: 'coming', t: 0, data: {} }));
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

  /**
   * How far ahead of the hiker a thing stands when she stops by it: on
   * narrow screens nearer, so the box around it stays on screen.
   */
  get ahead() {
    const want = this.options.ahead ?? 300;
    const stage = this.ctx.stage;
    const box = this.options.closeUp === undefined ? CLOSE_UP : this.options.closeUp;
    if (!box || stage.viewRight - stage.viewLeft >= NARROW) return want;
    return Math.max(180, Math.min(want, stage.viewRight - this.ctx.world.anchorX - box.right - 10));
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
    if (this.choices && this.choices.wrongT !== undefined) this.choices.wrongT += dt;
    const cur = this.current;
    const j = this.ctx.journey;
    if (cur && this.pace) {
      const stopX = this.ctx.world.anchorX + this.ahead;
      const gap = (this.screenX(cur.at) - stopX) / PACE;
      this.pace.stopAt(gap);
      if (cur.state === 'coming' && gap < 4 && j.speed < 5) {
        cur.state = 'here';
        cur.t = 0;
        this.reach(cur);
      }
    } else this.pace?.cruise();
    this.tick(dt);
    const last = this.spots[this.spots.length - 1];
    if (this.phase !== 'finished' && (!cur && (!last || last.t > this.endDelay))) this.end();
    else if (this.phase === 'wrapping' && cur) {
      for (const s of this.spots) s.state = 'done';
      this.end();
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
    if (this.choices) {
      const i = this.choiceBoxes.findIndex(b => p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6);
      if (i >= 0) {
        this.choices.onPick(i);
        return;
      }
    }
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

  /**
   * What stands on the trail or behind it, drawn before the hiker, so she
   * walks in front of it (see HikeDirector.drawBehind).
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    this.eachSpot((s, x) => this.drawSpotBehind(c, s, x, this.groundY(x)));
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    this.eachSpot((s, x) => this.drawSpot(c, s, x, this.groundY(x)));
    this.particles.draw(c);
    if (this.lingering) return;
    this.drawOver(c);
    this.drawChoices(c);
  }

  /**
   * After the mission is over, what it put along the trail (the spring, the
   * flock...) stays where it is, and the hiker walks away from it, until it
   * is off the screen behind her (see HikeDirector): only its own life goes
   * on (the time of its animations), not the mission, nor its notes and
   * buttons.
   * @param {number} dt
   */
  linger(dt) {
    this.lingering = true;
    this.time += dt;
    this.particles.update(dt);
    for (const s of this.spots) s.t += dt;
  }

  /** Is everything the mission put along the trail off the screen (behind the hiker)? */
  get outOfSight() {
    const left = this.ctx.stage.viewLeft - 900;
    return this.spots.every(s => this.screenX(s.at) < left);
  }

  /**
   * Shows that an answer button was wrong (it shakes and flashes red).
   * @protected
   * @param {number} i
   */
  wrongChoice(i) {
    if (!this.choices) return;
    // (with the answers mixed by offer, the answer i stands somewhere else)
    this.choices.wrong = this.choices.order ? this.choices.order.indexOf(i) : i;
    this.choices.wrongT = 0;
  }

  /**
   * Offers answers to choose from, in a new order every time, so that a
   * child who plays again cannot learn where the right one stands. `onPick`
   * (and wrongChoice) still get the answer's index in `labels`.
   * @protected
   * @param {readonly string[]} labels
   * @param {(i: number) => void} onPick
   */
  offer(labels, onPick) {
    const order = shuffled(labels.map((_, i) => i));
    this.choices = { labels: order.map(k => labels[k]), onPick: i => onPick(order[i]), order };
  }

  /**
   * Calls `fn` for every thing near enough to the screen to be seen.
   * @private
   * @param {(spot: Spot, x: number) => void} fn
   */
  eachSpot(fn) {
    const stage = this.ctx.stage;
    for (const s of this.spots) {
      const x = this.screenX(s.at);
      if (x < stage.viewLeft - 400 || x > stage.viewRight + 400) continue;
      fn(s, x);
    }
  }

  /**
   * Draws the part of a thing in front of the hiker: what lies in the grass
   * below the trail (she walks behind it).
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {Spot} spot
   * @param {number} x
   * @param {number} y  the ground (the trail's middle) under it
   */
  drawSpot(c, spot, x, y) {}

  /**
   * Draws the part of a thing behind the hiker: what stands on the trail or
   * above it (she walks in front of it, her boots on the trail).
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {Spot} spot
   * @param {number} x
   * @param {number} y  the ground (the trail's middle) under it
   */
  drawSpotBehind(c, spot, x, y) {}

  /**
   * What is drawn over everything (notes, buttons).
   * @protected
   * @param {CanvasRenderingContext2D} c
   */
  drawOver(c) {}

  /**
   * A hint label (a yellow oval) just above a point, kept below the HUD.
   * @protected
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   * @param {string} text
   */
  note(c, x, y, text) {
    const stage = this.ctx.stage;
    const top = this.skyTop() + (this.choices ? 100 : 0) * stage.zoomedUi + 70 * stage.zoomedUi;
    const bob = Math.sin(this.time * 4) * 4;
    drawHintPill(c, stage, x, Math.max(top, y) + bob, text);
  }

  /**
   * The top of the free screen (below the HUD, the "?" and the counter), in
   * the units the missions draw in (through the camera's zoom).
   */
  skyTop() {
    const { stage, hud, world } = this.ctx;
    return world.unzoom({ x: 0, y: stage.toStage(0, Math.max(hud.controlsBottom, hud.cardBottom)).y }).y + 12 * stage.zoomedUi;
  }

  /**
   * Where a card of the mission (a map, a watch, a slope: a drawing of
   * `w` × `h` design units) stands while the hiker is stopped: right of
   * the thing on the trail, as big as fits under the HUD; on narrow
   * screens (phones held upright) across the screen, over the hiker's head
   * or in the grass under the trail, wherever it is bigger. Draw it with `c.translate(v.x, v.y); c.scale(v.k, v.k)`.
   * @protected
   * @param {number} w
   * @param {number} h
   * @returns {{x: number, y: number, k: number}}
   */
  cardView(w, h) {
    const { left, right } = this.visibleX();
    const stage = this.ctx.stage;
    const top = this.skyTop() + 6;
    const ax = this.ctx.world.anchorX;
    const ground = this.groundY(ax);
    const most = 1.3 * Math.max(1, this.ui * 0.8);
    const bottom = this.ctx.world.unzoom({ x: 0, y: stage.viewBottom }).y - 12;
    /** @param {number} l @param {number} r @param {number} t @param {number} b */
    const fit = (l, r, t, b) => {
      const k = Math.min(most, (r - l) / w, (b - t) / h);
      return { x: (l + r - w * k) / 2, y: t + Math.max(0, (b - t - h * k) / 2) * 0.5, k };
    };
    const head = 300 * Math.max(1, this.ui * 0.7);
    const options = [
      // right of the thing on the trail
      fit(ax + this.ahead * 0.4 + 40, right - 12, top, ground + 40),
      // across the screen, over the hiker's head
      fit(left + 12, right - 12, top, ground - head),
      // across the screen, in the grass under the trail (phones held upright have room there)
      fit(left + 12, right - 12, ground + 50, bottom),
    ];
    // (the first that is nearly as big as the biggest: beside the hiker is best)
    const best = Math.max(...options.map(o => o.k));
    const v = /** @type {{x: number, y: number, k: number}} */ (options.find(o => o.k >= best * 0.8));
    // (never under the answer buttons, drawn in a row under the HUD)
    const below = this.skyTop() + 72 * this.ui;
    return this.choices && v.y < below ? { ...v, y: below } : v;
  }

  /**
   * Design units of a card per CSS pixel on screen (for words that keep a
   * size on every screen).
   * @protected
   * @param {{k: number}} v
   */
  cardPx(v) {
    return 1 / (this.ctx.stage.scale * v.k);
  }

  /**
   * A point in a card's design units.
   * @protected
   * @param {{x: number, y: number}} p
   * @param {{x: number, y: number, k: number}} v
   */
  inCard(p, v) {
    return { x: (p.x - v.x) / v.k, y: (p.y - v.y) / v.k };
  }

  /**
   * The visible width, in the units the missions draw in.
   * @returns {{left: number, right: number}}
   */
  visibleX() {
    const { stage, world } = this.ctx;
    return { left: world.unzoom({ x: stage.viewLeft, y: 0 }).x, right: world.unzoom({ x: stage.viewRight, y: 0 }).x };
  }

  /**
   * Draws the answer buttons in a row under the HUD.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawChoices(c) {
    this.choiceBoxes = [];
    const ch = this.choices;
    if (!ch) return;
    const k = this.ctx.stage.zoomedUi;
    const { left, right } = this.visibleX();
    c.font = `800 ${24 * k}px "Baloo 2", system-ui, sans-serif`;
    const pad = 22 * k;
    const gap = 12 * k;
    const h = 60 * k;
    const widths = ch.labels.map(l => Math.max(h, c.measureText(l).width + 2 * pad));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
    // never wider than the screen
    const fit = Math.min(1, (right - left - 20 * k) / total);
    let x = (left + right) / 2 - (total * fit) / 2;
    // (the words shrink with the buttons)
    if (fit < 1) c.font = `800 ${24 * k * fit}px "Baloo 2", system-ui, sans-serif`;
    const y = this.skyTop();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    ch.labels.forEach((label, i) => {
      const w = widths[i] * fit;
      const shake = ch.wrong === i && (ch.wrongT ?? 9) < 0.45 ? Math.sin((ch.wrongT ?? 0) * 40) * 6 * k : 0;
      const box = { x: x + shake, y, w, h: h * fit };
      if (ch.wrong === i && (ch.wrongT ?? 9) < 1.2) fillRoundRect(c, box.x - 4 * k, box.y - 4 * k, box.w + 8 * k, box.h + 8 * k, 20 * k, '#e53935');
      drawGlassBox(c, box.x, box.y, box.w, box.h, { radius: 18 * k, active: true });
      c.fillStyle = '#ffffff';
      c.fillText(label, box.x + box.w / 2, box.y + box.h / 2 + 2 * k);
      this.choiceBoxes.push(box);
      x += w + gap * fit;
    });
  }

  dispose() {
    this.pace?.release();
    this.pace = null;
    this.ctx.hud.hideCounter();
  }
}
