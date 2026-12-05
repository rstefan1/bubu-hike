/**
 * @file The autumn hike's secondary trail mission, "Unde e Tomiță?": Tomiță,
 * the red squirrel who walks with Bubu, keeps popping up along the trail
 * ahead (peeking from behind a trunk, on a log, a stone, a stump, a branch,
 * out of a heap of leaves), but only while the hiker walks with nothing
 * else to touch: never during a stop's scene, a briefing, or while the
 * hiker is stopped at a thing of a travel mission. One at a time. He is
 * anchored to the trail, so he slides back as Bubu walks on; a touch finds
 * him: he jumps, chatters, and the first times (and every few finds) tells
 * one short thing about squirrels. The finds are counted (the counter of
 * the travel missions is not touched: a small nut and a number by him) and
 * kept in localStorage, so the last stop can say how many times he was
 * found on the way. The count starts again when the hike sets off from its
 * first stop.
 *
 * The HikeDirector drives it (update, drawBehind, draw, pointerDown).
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { Particles, SPARKS } from '../../../shared/js/gfx/particles.js';
import { playSound } from '../../../shared/js/audio/effects.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { BUBU_SIZE } from '../hiker/bubu-hiker.js';
import { PACE } from '../world/trail-view.js';
import { TRAIL_Y } from '../world/trail.js';

/** Seconds of walking with nothing to do before he shows up. */
const IDLE = 0.5;
/** Seconds between two of his appearances (after one is gone). */
const GAP = 0.8;
/** Stage units he stands from the right edge of the screen when he appears. */
const FROM_EDGE = 150;
/** The nearest to the hiker he may appear (stage units, to her right). */
const NEAREST = 320;
/** His size: as big as Bubu on the trail (BUBU_SIZE). */
const SIZE = BUBU_SIZE;

/**
 * His hiding places, in turn: the prop he is drawn with, his pose on it,
 * the thing he says when found (one of twelve, never the same twice in a row).
 */
const POSES = [
  { prop: 'trunk', fact: 'Veverițele ascund alune în multe locuri, ca să aibă iarna.' },
  { prop: 'log', fact: 'Coada stufoasă îl ajută pe Tomiță să-și țină echilibrul.' },
  { prop: 'stone', fact: 'Toamna și iarna, veverițele au smocuri de păr pe urechi.' },
  { prop: 'trunkDown', fact: 'Coboară din copac cu capul în jos: își întoarce labele din spate.' },
  { prop: 'leaves', fact: 'Veverițele nu dorm toată iarna: ies după mâncare în zilele mai blânde.' },
  { prop: 'branch', fact: 'Sar din copac în copac, chiar și câțiva metri.' },
  { prop: 'stump', fact: 'Din semințele uitate de veverițe cresc copaci noi.' },
  { prop: 'log', fact: 'Uneori pun ciuperci la uscat pe crengi, pentru iarnă.' },
  { prop: 'trunk', fact: 'Cuibul veveriței e o minge de crenguțe, mușchi și frunze, sus în copac.' },
  { prop: 'stone', fact: 'Când e supărată, veverița țâțâie și bate din lăbuțe.' },
  { prop: 'branch', fact: 'Veverița e ocrotită: o privim, nu o prindem și nu o hrănim.' },
  { prop: 'stump', fact: 'Mănâncă alune, jir, ghinde, semințe din conuri și ciuperci.' },
];
/** He tells his thing on the first finds, then every third. */
const tells = (/** @type {number} */ n) => n <= 3 || n % 3 === 0;

/**
 * @typedef {object} Peek
 * @property {number} at       journey position
 * @property {number} pose     index in POSES
 * @property {'peek' | 'found' | 'gone'} state   gone: he ran off unfound (the hiker stopped for a mission)
 * @property {number} t        seconds since its state changed
 */

export class SquirrelFriend {
  /**
   * @param {any} ctx   the director's context (stage, journey, world, hud, audio)
   * @param {{storeKey: string}} o
   */
  constructor(ctx, o) {
    this.ctx = ctx;
    this.storeKey = o.storeKey;
    /** @type {Peek | null} */
    this.peek = null;
    this.idleT = 0;
    this.gapT = GAP;
    this.next = 0;
    this.time = 0;
    this.particles = new Particles();
    /** @type {number[]} the poses he was found in, one per find, this hike */
    this.found = this.load();
    /** Is the hiker walking with nothing else to touch (see update)? */
    this.idle = false;
    /** Has the hike set off from its first stop since the count was last cleared? */
    this.wasAtStart = false;
  }

  /** @private */
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(this.storeKey) || '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }

  /** @private */
  save() {
    try {
      localStorage.setItem(this.storeKey, JSON.stringify(this.found));
    } catch {
      // (private browsing: the count lives only in this visit)
    }
  }

  /** Screen x of a journey position. @private @param {number} at */
  screenX(at) {
    return (at - this.ctx.journey.distance) * PACE + this.ctx.world.anchorX;
  }

  /** The trail's y under a screen x. @private @param {number} x */
  groundY(x) {
    const w = this.ctx.world;
    return TRAIL_Y + w.groundAt(x - w.anchorX) - w.cameraY;
  }

  /** Clears everything (a chapter starts again). */
  reset() {
    this.peek = null;
    this.idleT = 0;
  }

  /**
   * @param {number} dt
   * @param {{idle: boolean, roomTo: number}} o
   *   idle: the hiker walks with nothing else to touch; roomTo: the screen x
   *   of the next thing of a travel mission ahead (he appears before it), or Infinity
   */
  update(dt, o) {
    this.time += dt;
    this.idle = o.idle;
    this.particles.update(dt);
    const j = this.ctx.journey;
    // the count starts again when the hike sets off from its first stop
    if (j.state !== 'running' && j.station?.index === 0) this.wasAtStart = true;
    if (j.state === 'running' && this.wasAtStart) {
      this.wasAtStart = false;
      this.found = [];
      this.save();
    }
    const p = this.peek;
    if (p) {
      p.t += dt;
      const x = this.screenX(p.at);
      // (when the hiker stops for something else, he runs off: never in the way of a mission)
      if (p.state === 'peek' && !o.idle && p.t > 0.3) {
        p.state = 'gone';
        p.t = 0;
      }
      if ((p.state !== 'peek' && p.t > 1.4) || x < this.ctx.stage.viewLeft - 200) {
        this.peek = null;
        this.gapT = 0;
      }
      return;
    }
    this.gapT += dt;
    this.idleT = o.idle ? this.idleT + dt : 0;
    if (this.idleT < IDLE || this.gapT < GAP) return;
    const stage = this.ctx.stage;
    const ax = this.ctx.world.anchorX;
    // (well before the next thing of a mission: the hiker passes him before she stops there)
    const x = Math.min(stage.viewRight - FROM_EDGE, o.roomTo - 480);
    if (x < ax + NEAREST) return;
    const pose = this.next % POSES.length;
    this.next += 1;
    this.peek = { at: j.distance + (x - ax) / PACE, pose, state: 'peek', t: 0 };
  }

  /**
   * A touch: is it on him?
   * @param {{x: number, y: number}} p   in the missions' units (unzoomed)
   * @returns {boolean} true if it found him
   */
  pointerDown(p) {
    const k = this.peek;
    if (!k || k.state !== 'peek') return false;
    const { x, y } = this.where(k);
    const m = 30 * this.ctx.stage.zoomedUi;
    if (Math.abs(p.x - x) > 90 + m || p.y < y - SIZE * 1.2 - m || p.y > y + 20 + m) return false;
    k.state = 'found';
    k.t = 0;
    this.found.push(k.pose);
    this.save();
    this.particles.burst(x, y - SIZE * 0.5, SPARKS, 14, 180);
    playSound(this.ctx.audio, 'chirp');
    const n = this.found.length;
    if (tells(n)) this.ctx.hud.announce(`L-ai găsit pe Tomiță! (${n})`, POSES[k.pose].fact, 'Unde e Tomiță?', 3);
    return true;
  }

  /**
   * Where he is drawn (his feet), on his prop, the prop's foot on the slope
   * above the trail.
   * @private
   * @param {Peek} k
   */
  where(k) {
    const x = this.screenX(k.at);
    const g = this.groundY(x) - 30;
    const prop = POSES[k.pose].prop;
    const up = { trunk: 120, trunkDown: 220, log: 34, stone: 40, stump: 48, branch: 210, leaves: 4 }[prop] ?? 0;
    return { x, y: g - up, ground: g, prop };
  }

  /**
   * His prop and himself, behind the hiker (on the slope above the trail).
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    const k = this.peek;
    if (!k) return;
    const { x, y, ground, prop } = this.where(k);
    const t = this.time;
    // he slides out of hiding when he appears, and away when found
    const out = Math.min(1, k.t * 3);
    const away = k.state !== 'peek' ? Math.min(1, k.t / 1.2) : 0;
    this.drawProp(c, prop, x, ground, 'back');
    const hop = k.state === 'found' ? -Math.sin(Math.min(1, k.t * 2) * Math.PI) * 40 : 0;
    c.save();
    c.globalAlpha *= 1 - away;
    if (prop === 'leaves') {
      // (he comes up out of the heap: nothing of him below the ground)
      c.beginPath();
      c.rect(x - 400, ground - 1000, 800, 994);
      c.clip();
    }
    const peekDx = prop === 'trunk' ? out * 70 : 0;
    const sink = prop === 'leaves' ? (1 - out) * 120 : 0;
    const pose = prop === 'trunkDown' ? 'cling' : (k.state === 'found' && k.t > 0.4) || k.state === 'gone' ? 'run' : 'sit';
    drawSquirrel(c, x + peekDx + away * 160, y + hop + sink, SIZE, { t, pose, facing: prop === 'trunkDown' ? 1 : -1, nut: k.state === 'peek', step: (t * 3) % 1 });
    c.restore();
    this.drawProp(c, prop, x, ground, 'front');
  }

  /**
   * The finds, the sparkles and, the first times, the hint over him.
   * @param {CanvasRenderingContext2D} c
   */
  draw(c) {
    this.particles.draw(c);
    const k = this.peek;
    if (!k) return;
    const { x, y } = this.where(k);
    const ui = this.ctx.stage.zoomedUi;
    if (k.state === 'peek' && this.found.length < 2 && this.idle) {
      drawHintPill(c, this.ctx.stage, x, y - SIZE * 1.3 + Math.sin(this.time * 4) * 4, 'Atinge-l pe Tomiță!');
    }
    if (k.state === 'found') {
      // a nut and the number of finds, floating up
      const a = Math.max(0, 1 - k.t / 1.4);
      const fy = y - SIZE * 1.4 - k.t * 40;
      c.save();
      c.globalAlpha *= a;
      c.font = `800 ${26 * ui}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const text = `${this.found.length}`;
      const w = c.measureText(text).width + 52 * ui;
      fillRoundRect(c, x - w / 2, fy - 20 * ui, w, 40 * ui, 18 * ui, 'rgba(255,250,235,0.95)');
      c.fillStyle = '#9a5a1e';
      c.beginPath();
      c.ellipse(x - w / 2 + 20 * ui, fy, 9 * ui, 11 * ui, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#5a3a1a';
      c.fillText(text, x + 10 * ui, fy + 2 * ui);
      c.restore();
    }
  }

  /**
   * A hiding place: what is behind him ('back') or hides part of him ('front').
   * @private
   */
  drawProp(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ prop, /** @type {number} */ x, /** @type {number} */ g, /** @type {'back' | 'front'} */ layer) {
    const bark = '#8c877e';
    if ((prop === 'trunk' || prop === 'trunkDown') && layer === (prop === 'trunk' ? 'front' : 'back')) {
      // a beech trunk, smooth and grey; its crown above the screen's reach
      c.fillStyle = bark;
      c.fillRect(x - 46, g - 500, 92, 504);
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.fillRect(x - 32, g - 500, 18, 504);
    } else if (prop === 'branch' && layer === 'back') {
      c.fillStyle = bark;
      c.fillRect(x + 50, g - 420, 40, 424);
      c.strokeStyle = bark;
      c.lineWidth = 12;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + 60, g - 230);
      c.lineTo(x - 50, g - 206);
      c.stroke();
      c.fillStyle = '#d99a22';
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(x - 40 + i * 16, g - 220 - (i % 2) * 8, 9, 5, i, 0, Math.PI * 2);
        c.fill();
      }
    } else if (prop === 'log' && layer === 'back') {
      fillRoundRect(c, x - 80, g - 36, 160, 36, 18, '#7a5a3a');
      c.fillStyle = '#c9a77a';
      c.beginPath();
      c.ellipse(x + 78, g - 18, 10, 17, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#6f9a3a';
      c.beginPath();
      c.ellipse(x - 40, g - 36, 22, 6, 0, 0, Math.PI * 2);
      c.fill();
    } else if (prop === 'stone' && layer === 'back') {
      c.fillStyle = '#a8a094';
      c.beginPath();
      c.moveTo(x - 60, g);
      c.quadraticCurveTo(x - 56, g - 46, x, g - 44);
      c.quadraticCurveTo(x + 56, g - 46, x + 62, g);
      c.closePath();
      c.fill();
      c.fillStyle = '#5f8f3a';
      c.beginPath();
      c.ellipse(x - 20, g - 40, 20, 6, 0, 0, Math.PI * 2);
      c.fill();
    } else if (prop === 'stump' && layer === 'back') {
      c.fillStyle = '#7a5a3a';
      c.fillRect(x - 34, g - 50, 68, 52);
      c.fillStyle = '#c9a77a';
      c.beginPath();
      c.ellipse(x, g - 50, 34, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#a5845a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(x, g - 50, 20, 5, 0, 0, Math.PI * 2);
      c.stroke();
    } else if (prop === 'leaves' && layer === 'front') {
      const tones = ['#c8641e', '#d99a22', '#a5481c', '#e2b43a', '#8f5a2a'];
      for (let i = 0; i < 16; i++) {
        c.fillStyle = tones[i % 5];
        c.beginPath();
        c.ellipse(x - 60 + (i % 8) * 17, g - 8 - Math.floor(i / 8) * 12 - (i % 3) * 4, 18, 8, (i - 7) * 0.25, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
}
