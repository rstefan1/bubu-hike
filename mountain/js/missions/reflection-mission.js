/**
 * @file Stop mission "Oglinda lacului" (Lacul Mândra): the lake is so
 * still that the mountain above it shows again in the water, upside down.
 * But the reflection has gaps: four of its points are missing. Over the
 * mountain and the water lies a faint grid of dots; the child completes
 * the reflection by touching, in each column with a gap, the dot as far
 * below the shore as the mountain's point is above it.
 *
 * A dot at another depth is a gentle mistake: it flashes red and the gap
 * stays, with a hint to count the dots above.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 720;
const H = 660;
/** The shore line, the grid's step and the columns' x. */
const SHORE = 330;
const UNIT = 48;
const COL = i => 90 + i * 90;
/** How high the mountain's points are, in grid steps. */
const HEIGHTS = [1, 3, 5, 2, 4, 6, 2];
/** The columns whose reflection is missing. */
const MISSING = [1, 2, 4, 5];

export class ReflectionMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {Set<number>} the missing columns already filled */
    this.placed = new Set();
    /** @type {{col: number, row: number, t: number} | null} */
    this.wrong = null;
    this.doneT = -1;
  }

  begin() {
    this.say('Completează oglinda: atinge punctul din apă la fel de jos cât e muntele de sus.');
    this.ctx.hud.setCounter('🪞', 0, MISSING.length);
  }

  /** A reflected point. @param {number} i */
  low(i) {
    return { x: COL(i), y: SHORE + HEIGHTS[i] * UNIT };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.doneT >= 0) return;
    const r = 26 + this.px(10);
    for (const col of MISSING) {
      if (this.placed.has(col) || Math.abs(p.x - COL(col)) > r) continue;
      const row = Math.round((p.y - SHORE) / UNIT);
      if (row < 0 || row > 6 || Math.abs(p.y - (SHORE + row * UNIT)) > r) continue;
      if (row === HEIGHTS[col]) {
        this.placed.add(col);
        this.sound('sparkle');
        this.ctx.hud.setCounter('🪞', this.placed.size, MISSING.length);
        if (this.placed.size === MISSING.length) this.finish();
        else this.sayAgain('Exact! Mai sunt goluri în oglindă.');
      } else {
        this.mistakes += 1;
        this.wrong = { col, row, t: 0 };
        this.oops();
        this.sayAgain(`Numără punctele de la mal până la vârf: sunt ${HEIGHTS[col]}. În apă, tot atâtea în jos.`);
      }
      return;
    }
  }

  /** @private */
  finish() {
    this.doneT = 0;
    this.sayAgain('Ce oglindă frumoasă! Lacul e liniștit ca sticla.');
    this.finishScene({
      doneText: 'Muntele se vede întreg în lac!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai completat oglinda fără greș!' : 'Ai completat oglinda lacului!',
      delay: 2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.wrong) this.wrong.t += dt;
    if (this.doneT >= 0) this.doneT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const shore = v.y + SHORE * v.k;
    const g = c.createLinearGradient(0, r.top, 0, shore);
    g.addColorStop(0, '#4f93d6');
    g.addColorStop(1, '#cfe6f5');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, shore - r.top);
    const w = c.createLinearGradient(0, shore, 0, r.bottom);
    w.addColorStop(0, '#2f6f9f');
    w.addColorStop(1, '#1d4d73');
    c.fillStyle = w;
    c.fillRect(r.left, shore, r.right - r.left, r.bottom - shore);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the mountain
    c.fillStyle = '#7d8a78';
    this.profile(c, 1, HEIGHTS.map((_, i) => i));
    c.fill();
    // a little snow on the highest points
    c.fillStyle = '#f4f7fa';
    for (const i of [2, 5]) {
      const x = COL(i);
      const y = SHORE - HEIGHTS[i] * UNIT;
      c.beginPath();
      c.moveTo(x - 24, y + 22);
      c.lineTo(x, y);
      c.lineTo(x + 24, y + 22);
      c.closePath();
      c.fill();
    }
    // the reflection: the points known, then the dashed gaps
    const known = HEIGHTS.map((_, i) => i).filter(i => !MISSING.includes(i) || this.placed.has(i));
    c.save();
    c.globalAlpha = this.doneT >= 0 ? Math.min(0.85, 0.55 + this.doneT) : 0.55;
    c.fillStyle = '#7d8a78';
    this.profile(c, -1, known);
    c.fill();
    c.restore();
    // the shore line
    c.fillStyle = '#5c7a4a';
    c.fillRect(-200, SHORE - 4, W + 400, 8);
    if (this.doneT >= 0) {
      // ripples of light on the finished reflection
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const y = SHORE + 40 + i * 50 + Math.sin(this.time * 2 + i) * 4;
        c.beginPath();
        c.moveTo(120 + i * 40, y);
        c.lineTo(300 + i * 60, y);
        c.stroke();
      }
      return;
    }
    // the grid of dots, faint, over the mountain and the water
    for (let i = 0; i < HEIGHTS.length; i++) {
      for (let row = 1; row <= 6; row++) {
        c.fillStyle = 'rgba(255,255,255,0.35)';
        fillCircle(c, COL(i), SHORE - row * UNIT, 4);
        fillCircle(c, COL(i), SHORE + row * UNIT, 4);
      }
    }
    // the columns with gaps: their dots bigger, to be touched
    for (const col of MISSING) {
      if (this.placed.has(col)) continue;
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.3 * Math.sin(this.time * 5)})`;
      c.lineWidth = 3;
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(COL(col), SHORE + 8);
      c.lineTo(COL(col), SHORE + 6 * UNIT);
      c.stroke();
      c.setLineDash([]);
      for (let row = 1; row <= 6; row++) {
        // the dots above, clearer here, to count the mountain's height
        c.fillStyle = 'rgba(255,255,255,0.8)';
        if (row <= HEIGHTS[col]) fillCircle(c, COL(col), SHORE - row * UNIT, 6);
        const w = this.wrong && this.wrong.col === col && this.wrong.row === row && this.wrong.t < 0.8;
        c.fillStyle = w ? '#e53935' : '#ffffff';
        fillCircle(c, COL(col), SHORE + row * UNIT, Math.max(9, this.px(5)));
      }
      // the mountain's point above, marked, so it can be counted
      c.fillStyle = '#ffcf3f';
      fillCircle(c, COL(col), SHORE - HEIGHTS[col] * UNIT, 8);
    }
  }

  /**
   * The outline of the mountain (up) or of its reflection (down) through
   * the given points, closed along the shore.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} dir 1 up, −1 down
   * @param {number[]} cols
   */
  profile(c, dir, cols) {
    c.beginPath();
    c.moveTo(COL(0) - 90, SHORE);
    for (const i of cols) c.lineTo(COL(i), SHORE - dir * HEIGHTS[i] * UNIT);
    c.lineTo(COL(HEIGHTS.length - 1) + 90, SHORE);
    c.closePath();
  }
}
