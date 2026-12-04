/**
 * @file Stop mission "Oglinda lacului" (Lacul Mândra): the lake is so
 * still that the mountain above it shows again in the water, upside down.
 * But the reflection has gaps: four of its points are missing, so the
 * mirrored mountain has deep notches. One gap at a time is marked in
 * yellow: in its column the dots are numbered, from the shore up to the
 * mountain's point (yellow) and from the shore down into the water; the
 * child touches the dot in the water with the same number, as far below
 * the shore as the point is above it, and the notch fills in.
 *
 * A dot at another depth is a gentle mistake: it flashes red and the gap
 * stays, with a hint to count the dots above.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawCrest, drawDriftingClouds, drawForest, drawHaze, drawSky, drawSparkles, drawStone, drawSun } from '../gfx/scenery.js';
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
    this.say('În apă, oglinda muntelui are goluri. La golul galben, numără punctele de la mal până la vârful galben, apoi atinge în apă punctul cu același număr.');
    this.ctx.hud.setCounter('🪞', 0, MISSING.length);
  }

  /** The gap to fill now (the first one left), or undefined. */
  get gap() {
    return MISSING.find(col => !this.placed.has(col));
  }

  /**
   * How high a point of the mountain (dir 1) or of its reflection (dir −1)
   * is: a gap not filled yet is a notch down to the shore.
   * @param {number} i @param {number} dir
   */
  h(i, dir) {
    return dir < 0 && MISSING.includes(i) && !this.placed.has(i) ? 0 : HEIGHTS[i];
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
      if (col !== this.gap || Math.abs(p.x - COL(col)) > r) continue;
      const row = Math.round((p.y - SHORE) / UNIT);
      if (row < 0 || row > 6 || Math.abs(p.y - (SHORE + row * UNIT)) > r) continue;
      if (row === HEIGHTS[col]) {
        this.placed.add(col);
        this.sound('sparkle');
        this.ctx.hud.setCounter('🪞', this.placed.size, MISSING.length);
        if (this.placed.size === MISSING.length) this.finish();
        else this.sayAgain('Exact! Acum golul următor, tot cu galben: numără și atinge punctul din apă.');
      } else {
        this.mistakes += 1;
        this.wrong = { col, row, t: 0 };
        this.oops();
        this.sayAgain(`Vârful galben e la punctul ${HEIGHTS[col]} deasupra malului. În apă, atinge tot punctul ${HEIGHTS[col]}, numărând în jos.`);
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
    c.fillStyle = '#9fcdef';
    c.fillRect(r.left, r.top, r.right - r.left, shore - r.top);
    c.fillStyle = '#245f8f';
    c.fillRect(r.left, shore, r.right - r.left, r.bottom - shore);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the sky and the far crests of the Parâng, behind the mountain
    drawSky(c, L, R, box.top, SHORE, 'day');
    drawSun(c, L + 120, Math.max(box.top + 80, 20), 30);
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 80 });
    drawCrest(c, L, R, SHORE - 20, 150, { seed: 9, snow: true, step: 170, lit: '#c6d2df', shade: '#a2b1c4' });
    drawHaze(c, L, R, SHORE - 160, SHORE);
    // the water: deep blue, lighter far away, under everything that is mirrored
    const water = c.createLinearGradient(0, SHORE, 0, Math.max(box.bottom, H));
    water.addColorStop(0, '#5d9fd0');
    water.addColorStop(0.3, '#2f74ab');
    water.addColorStop(1, '#174b78');
    c.fillStyle = water;
    c.fillRect(L, SHORE, R - L, Math.max(box.bottom, H) - SHORE + 20);
    // the far crests mirrored, faint
    c.save();
    c.beginPath();
    c.rect(L, SHORE, R - L, Math.max(box.bottom, H));
    c.clip();
    c.translate(0, SHORE * 2);
    c.scale(1, -1);
    c.globalAlpha = 0.12;
    drawCrest(c, L, R, SHORE - 20, 150, { seed: 9, snow: true, step: 170, lit: '#c6d2df', shade: '#a2b1c4' });
    c.restore();
    // forests on both shores, beyond the mountain, and their reflection
    for (const flip of [false, true]) {
      c.save();
      c.beginPath();
      if (flip) c.rect(L, SHORE, R - L, Math.max(box.bottom, H));
      else c.rect(L, box.top - 10, R - L, SHORE - box.top + 10);
      c.clip();
      if (flip) {
        c.translate(0, SHORE * 2);
        c.scale(1, -1);
        c.globalAlpha = 0.35;
      }
      drawForest(c, L, 0, () => SHORE + 2, { h: 70, depth: 'mid' });
      drawForest(c, W, R, () => SHORE + 2, { h: 70, depth: 'mid' });
      c.restore();
    }
    // the mountain: rock in the sun and in shade, snow on the high points
    this.paintMountain(c, 1, HEIGHTS.map((_, i) => i));
    // the reflection: the points known, then the dashed gaps
    c.save();
    c.globalAlpha = this.doneT >= 0 ? Math.min(0.9, 0.75 + this.doneT) : 0.75;
    this.paintMountain(c, -1, HEIGHTS.map((_, i) => i));
    c.restore();
    // the water's surface over the reflection: soft bands of light moving
    c.strokeStyle = 'rgba(255,255,255,0.18)';
    c.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const y = SHORE + 20 + i * 36;
      const x0 = ((i * 137 + t * (8 + i)) % (R - L + 300)) + L - 150;
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x0 + 90 + (i % 3) * 30, y);
      c.stroke();
    }
    drawSparkles(c, W / 2, SHORE + 200, (R - L) / 2, 140, t, 16);
    // the shore line: a strip of grass and pebbles, stones at the water
    c.fillStyle = '#6f9a4a';
    c.fillRect(L, SHORE - 5, R - L, 9);
    c.fillStyle = '#a8a08a';
    c.fillRect(L, SHORE + 3, R - L, 3);
    for (const [x, w] of [[-80, 50], [30, 24], [690, 30], [770, 56], [-200, 40], [880, 36]]) drawStone(c, x, SHORE + 4, w, w * 0.5, { tone: 'granite', moss: true });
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
    // the gap to fill now: a yellow band down its column, its dots numbered
    // from the shore up to the mountain's point and from the shore down
    const col = this.gap;
    if (col === undefined) return;
    const x = COL(col);
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 5);
    c.fillStyle = `rgba(255,214,90,${(0.16 + 0.1 * pulse).toFixed(3)})`;
    c.fillRect(x - 34, SHORE - HEIGHTS[col] * UNIT - 34, 68, (HEIGHTS[col] + 6) * UNIT + 60);
    c.strokeStyle = `rgba(255,207,63,${(0.6 + 0.4 * pulse).toFixed(3)})`;
    c.lineWidth = 4;
    c.strokeRect(x - 34, SHORE - HEIGHTS[col] * UNIT - 34, 68, (HEIGHTS[col] + 6) * UNIT + 60);
    const rad = Math.max(15, this.px(12));
    c.font = `800 ${Math.round(rad * 1.25)}px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let row = 1; row <= 6; row++) {
      // above: up to the point of the mountain (yellow)
      if (row <= HEIGHTS[col]) {
        const top = row === HEIGHTS[col];
        c.fillStyle = top ? '#ffcf3f' : 'rgba(255,255,255,0.92)';
        fillCircle(c, x, SHORE - row * UNIT, rad);
        c.fillStyle = '#1f3a24';
        c.fillText(String(row), x, SHORE - row * UNIT + rad * 0.08);
      }
      // below, in the water: the dots to touch
      const w = this.wrong && this.wrong.col === col && this.wrong.row === row && this.wrong.t < 0.8;
      c.fillStyle = w ? '#e53935' : '#ffffff';
      fillCircle(c, x, SHORE + row * UNIT, rad);
      c.fillStyle = w ? '#ffffff' : '#1f3a24';
      c.fillText(String(row), x, SHORE + row * UNIT + rad * 0.08);
    }
  }

  /**
   * The mountain (up) or its reflection (down) through the given points:
   * grey-green rock, every slope that faces the sun lighter, snow on the
   * highest points; the reflection a little bluer, as seen in water.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} dir 1 up, −1 down
   * @param {number[]} cols
   */
  paintMountain(c, dir, cols) {
    const g = c.createLinearGradient(0, SHORE - dir * 6 * UNIT, 0, SHORE);
    g.addColorStop(0, dir > 0 ? '#8e9a8a' : '#8fa79c');
    g.addColorStop(1, dir > 0 ? '#5f7458' : '#5c7d66');
    c.fillStyle = g;
    this.profile(c, dir, cols);
    c.fill();
    c.save();
    this.profile(c, dir, cols);
    c.clip();
    const pts = [[COL(0) - 90, SHORE], ...cols.map(i => [COL(i), SHORE - dir * this.h(i, dir) * UNIT]), [COL(HEIGHTS.length - 1) + 90, SHORE]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k];
      const [x1, y1] = pts[k + 1];
      const rising = dir > 0 ? y1 < y0 : y1 > y0;
      c.fillStyle = rising ? 'rgba(255,250,230,0.22)' : 'rgba(20,30,40,0.18)';
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.lineTo(x1, SHORE);
      c.lineTo(x0, SHORE);
      c.closePath();
      c.fill();
    }
    // a band of grass and dwarf pines at the foot
    c.fillStyle = dir > 0 ? 'rgba(90,140,60,0.75)' : 'rgba(70,120,90,0.5)';
    c.fillRect(COL(0) - 100, dir > 0 ? SHORE - 34 : SHORE, W, 34);
    c.restore();
    // snow on the highest points
    c.fillStyle = dir > 0 ? '#f6f9fc' : 'rgba(220,235,245,0.8)';
    for (const i of [2, 5]) {
      if (!cols.includes(i) || !this.h(i, dir)) continue;
      const x = COL(i);
      const y = SHORE - dir * this.h(i, dir) * UNIT;
      c.beginPath();
      c.moveTo(x - 26, y + dir * 24);
      c.lineTo(x - 12, y + dir * 16);
      c.lineTo(x, y);
      c.lineTo(x + 26, y + dir * 24);
      c.lineTo(x + 8, y + dir * 18);
      c.closePath();
      c.fill();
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
    for (const i of cols) c.lineTo(COL(i), SHORE - dir * this.h(i, dir) * UNIT);
    c.lineTo(COL(HEIGHTS.length - 1) + 90, SHORE);
    c.closePath();
  }
}
