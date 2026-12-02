/**
 * @file Stop mission "Raza de soare" (Ghețarul Focul Viu): inside the ice
 * cave, a ray of sunlight comes in through the opening at the top. The
 * child turns four mirrors (each touch flips one between its two slants,
 * / and \) so the ray bounces from one to the next and reaches the block of
 * ice at the back: the ice then sparkles as if it burned, the "living
 * fire" the cave is named after.
 *
 * The ray is traced anew after every touch, so the child sees at once
 * where it goes. Stars count the touches beyond the four needed.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { Particles } from '../../../shared/js/gfx/particles.js';
import { HikeScene } from './kit/hike-scene.js';

const COLS = 6;
const ROWS = 4;
const CELL = 140;
const W = COLS * CELL + 170;
const H = ROWS * CELL + 60;
/** The grid's top-left corner in the design box. */
const GX = 135;
const GY = 30;
/** Directions: right, down, left, up. */
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
/** How a mirror turns a ray: '/' and '\', by the ray's direction. */
const SLASH = [3, 2, 1, 0];
const BACKSLASH = [1, 0, 3, 2];

/**
 * The mirrors: where they stand, the slant that sends the ray on, and the
 * slant they start with (always the other).
 */
const MIRRORS = [
  { col: 3, row: 0, good: '\\' },
  { col: 3, row: 2, good: '/' },
  { col: 1, row: 2, good: '/' },
  { col: 1, row: 3, good: '\\' },
];
/** The block of ice. */
const ICE = { col: 5, row: 3 };

export class SunbeamMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {string[]} the slant of every mirror now */
    this.slants = MIRRORS.map(m => (m.good === '/' ? '\\' : '/'));
    /** @type {number[]} the angle drawn, easing to the slant (radians) */
    this.angles = this.slants.map(s => (s === '/' ? -Math.PI / 4 : Math.PI / 4));
    this.taps = 0;
    /** @type {Array<{x: number, y: number}>} the ray's corners */
    this.ray = [];
    this.lit = false;
    this.litT = 0;
    this.particles = new Particles();
    this.trace();
  }

  begin() {
    this.say('Atinge oglinzile ca să le întorci. Du raza de soare până la gheață!');
  }

  /** The middle of a cell. @param {number} col @param {number} row */
  centre(col, row) {
    return { x: GX + col * CELL + CELL / 2, y: GY + row * CELL + CELL / 2 };
  }

  /** @private Follows the ray from the opening until it leaves the grid or reaches the ice. */
  trace() {
    let col = -1;
    let row = 0;
    let dir = 0;
    const start = this.centre(-1, 0);
    this.ray = [{ x: start.x - 40, y: start.y }];
    this.lit = false;
    for (let guard = 0; guard < 40; guard++) {
      col += DX[dir];
      row += DY[dir];
      if (col < 0 || row < 0 || col >= COLS || row >= ROWS) {
        const p = this.centre(col, row);
        this.ray.push({ x: p.x - (DX[dir] * CELL) / 2, y: p.y - (DY[dir] * CELL) / 2 });
        return;
      }
      if (col === ICE.col && row === ICE.row) {
        const p = this.centre(col, row);
        this.ray.push({ x: p.x - (DX[dir] * CELL) / 4, y: p.y - (DY[dir] * CELL) / 4 });
        this.lit = true;
        return;
      }
      const m = MIRRORS.findIndex(mm => mm.col === col && mm.row === row);
      if (m >= 0) {
        this.ray.push(this.centre(col, row));
        dir = (this.slants[m] === '/' ? SLASH : BACKSLASH)[dir];
      }
    }
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = MIRRORS.findIndex(mm => {
      const c = this.centre(mm.col, mm.row);
      return Math.abs(p.x - c.x) < CELL / 2 + this.px(4) && Math.abs(p.y - c.y) < CELL / 2 + this.px(4);
    });
    if (m < 0) return;
    this.slants[m] = this.slants[m] === '/' ? '\\' : '/';
    this.taps += 1;
    this.sound('tock');
    this.trace();
    if (this.lit) {
      this.litT = 0;
      this.sound('sparkle');
      const ice = this.centre(ICE.col, ICE.row);
      this.particles.burst(ice.x, ice.y, ['#ffffff', '#bfe8ff', '#ffd54f', '#ff8a65'], 40, 260);
      this.sayAgain('Gheața strălucește ca un foc viu!');
      const extra = this.taps - MIRRORS.length;
      this.finishScene({
        doneText: 'Raza de soare a aprins „focul viu”!',
        stars: extra <= 2 ? 3 : extra <= 8 ? 2 : 1,
        result: extra <= 2 ? 'Ai dus raza la gheață din câteva mișcări!' : 'Ai dus raza de soare până la gheață!',
        delay: 2.2,
      });
    }
  }

  /** @param {number} dt */
  step(dt) {
    this.particles.update(dt);
    this.litT += dt;
    this.slants.forEach((s, i) => {
      const want = s === '/' ? -Math.PI / 4 : Math.PI / 4;
      this.angles[i] += (want - this.angles[i]) * Math.min(1, dt * 14);
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, '#3a3a40');
    g.addColorStop(1, '#22252c');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the cave's walls: rough rock round the floor of the grid
    fillRoundRect(c, GX - 20, GY - 20, COLS * CELL + 40, ROWS * CELL + 40, 50, '#4a4a52');
    c.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < COLS * ROWS; i++) {
      const p = this.centre(i % COLS, Math.floor(i / COLS));
      fillCircle(c, p.x + ((i * 37) % 50) - 25, p.y + ((i * 53) % 50) - 25, 26);
    }
    // the opening with the sun, where the ray comes in
    const sun = this.centre(-1, 0);
    c.fillStyle = '#bfe3ff';
    c.beginPath();
    c.ellipse(sun.x + 10, sun.y, 50, 60, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffd54f';
    fillCircle(c, sun.x, sun.y, 26);
    // the block of ice, with icicles
    const ice = this.centre(ICE.col, ICE.row);
    const glowing = this.lit ? 0.5 + 0.5 * Math.sin(this.litT * 9) : 0;
    c.fillStyle = this.lit ? `rgb(${200 + 55 * glowing},${230 - 40 * glowing},255)` : '#bfe0f2';
    c.beginPath();
    c.moveTo(ice.x - 55, ice.y + 55);
    c.lineTo(ice.x - 48, ice.y - 30);
    c.lineTo(ice.x - 10, ice.y - 55);
    c.lineTo(ice.x + 40, ice.y - 40);
    c.lineTo(ice.x + 56, ice.y + 55);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath();
    c.moveTo(ice.x - 30, ice.y + 40);
    c.lineTo(ice.x - 26, ice.y - 20);
    c.lineTo(ice.x - 8, ice.y - 34);
    c.lineTo(ice.x - 12, ice.y + 40);
    c.closePath();
    c.fill();
    // the ray: a glow and a bright core
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const [w, col] of [[22, 'rgba(255,214,90,0.3)'], [8, '#fff2b0']]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (w);
      c.beginPath();
      this.ray.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.stroke();
    }
    // the mirrors on their little stands
    MIRRORS.forEach((m, i) => {
      const p = this.centre(m.col, m.row);
      c.fillStyle = 'rgba(255,255,255,0.08)';
      fillCircle(c, p.x, p.y, CELL * 0.44);
      c.fillStyle = '#6d4c33';
      c.fillRect(p.x - 6, p.y + 10, 12, 46);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(this.angles[i] + Math.PI / 2);
      fillRoundRect(c, -12, -54, 24, 108, 10, '#8a6a4a');
      fillRoundRect(c, -7, -48, 14, 96, 6, '#dfe9f2');
      c.fillStyle = 'rgba(255,255,255,0.8)';
      c.fillRect(-3, -40, 4, 30);
      c.restore();
    });
    this.particles.draw(c);
  }
}
