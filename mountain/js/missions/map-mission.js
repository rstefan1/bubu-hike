/**
 * @file Stop mission "Harta" (Cabana Padiș): before setting off, the map of
 * the Padiș plateau is spread on the hut's table, and the child traces the
 * way to Poiana Ponor along the paths of the forest, like a maze.
 *
 * It is the shared maze (shared/js/missions/maze-mission.js: the same
 * touches, swipes, drags and arrow keys, the same maze made anew every
 * time and fitted to the screen), drawn as a hiking map: a sheet of paper
 * on the wooden table, the forest (dark green) between the paths (light),
 * the hut where Bubu starts and the meadow of Poiana Ponor at the end.
 * Every square Bubu walks gets the blue dot of the trail's marking, so the
 * child sees the marked way grow behind her. The stars hidden in dead ends
 * are three springs on the map ("izvor").
 *
 * Configuration (besides id/title/text): hidden, doneText, fact.
 */

import { css } from '../../../shared/js/gfx/color.js';
import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { MazeMission } from '../../../shared/js/missions/maze-mission.js';

/** Open sides of a cell (the shared maze's bits). */
const N = 1;
const E = 2;
const S = 4;
const W = 8;
/**
 * Free room round the map, in stage units. On a screen held upright it is
 * wider than the shared maze's, so that the paths (and the hut at the
 * start, in the bottom-left corner) are not pressed against the edges of
 * the screen; on a wide screen it is the shared maze's own.
 */
const MARGIN = { upright: { side: 140, bottom: 120 }, wide: { side: 70, bottom: 50 } };

export class MapMission extends MazeMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {any} config
   */
  constructor(ctx, config) {
    super(ctx, config);
    /** @type {Set<number>} squares Bubu has walked: they carry the blue dot */
    this.walked = new Set();
  }

  start() {
    super.start();
    this.walked.add(this.at);
    this.ctx.hud.setCounter('💧', 0, this.stars.size);
  }

  /** @param {number} dt */
  update(dt) {
    const before = this.found;
    super.update(dt);
    this.walked.add(this.at);
    if (this.found !== before) this.ctx.hud.setCounter('💧', this.found, this.hiddenTotal);
  }

  /**
   * The free rectangle of the screen below a given top edge (the shared
   * maze's, with wider margins: see MARGIN).
   * @param {number} top
   */
  area(top) {
    const stage = this.ctx.stage;
    const m = stage.viewBottom - stage.viewTop > stage.viewRight - stage.viewLeft ? MARGIN.upright : MARGIN.wide;
    const left = stage.viewLeft + m.side;
    const bottom = stage.viewBottom - m.bottom;
    return { left, top, w: stage.viewRight - m.side - left, h: bottom - top };
  }

  /** Bubu is at Poiana Ponor: the way is traced. */
  reach() {
    this.reached = true;
    this.path = [];
    this.ctx.hud.hideAnnouncement();
    const ct = this.centre(this.goal);
    this.particles.burst(ct.x, ct.y, ['#1f5fbf', '#ffffff', '#ffd54f'], 40, 320);
    const { found, hiddenTotal } = this;
    this.showEnding({
      doneText: this.config.doneText,
      fact: this.config.fact,
      stars: found >= hiddenTotal ? 3 : found > 0 ? 2 : 1,
      result: found >= hiddenTotal
        ? 'Ai găsit drumul și toate izvoarele de pe hartă!'
        : `Ai găsit drumul și ${found} din ${hiddenTotal} izvoare.`,
    });
  }

  /** @param {CanvasRenderingContext2D} c */
  draw(c) {
    const stage = this.ctx.stage;
    c.save();
    c.globalAlpha = this.fade;
    // the hut's wooden table
    c.fillStyle = '#8a5a34';
    c.fillRect(stage.viewLeft, stage.viewTop, stage.viewRight - stage.viewLeft, stage.viewBottom - stage.viewTop);
    c.fillStyle = 'rgba(0,0,0,0.10)';
    for (let y = stage.viewTop + 40; y < stage.viewBottom; y += 90) c.fillRect(stage.viewLeft, y, stage.viewRight - stage.viewLeft, 5);
    this.drawFortress(c);
    if (!this.reached && !this.path.length) {
      c.fillStyle = 'rgba(31,95,191,0.35)';
      for (const i of this.reachable()) {
        const ct = this.centre(i);
        fillCircle(c, ct.x, ct.y, Math.max(4, this.cell * 0.08));
      }
    }
    this.drawStars(c);
    this.drawTree(c);
    this.drawBubu(c);
    this.particles.draw(c);
    c.restore();
  }

  /**
   * The map: paper, forest, paths, the hut and the blue dots walked so far.
   * @param {CanvasRenderingContext2D} c
   */
  drawFortress(c) {
    const { x0, y0, cell, cols, rows } = this;
    const w = cols * cell;
    const h = rows * cell;
    const m = cell * 0.35;
    // the sheet of paper, with a shadow on the table
    fillRoundRect(c, x0 - m + 8, y0 - m + 10, w + 2 * m, h + 2 * m, 10, 'rgba(0,0,0,0.25)');
    fillRoundRect(c, x0 - m, y0 - m, w + 2 * m, h + 2 * m, 10, '#f3ead2');
    // the forest everywhere, and the paths cut through it
    c.fillStyle = '#3f8a4f';
    c.fillRect(x0, y0, w, h);
    c.fillStyle = '#e9e0c4';
    const half = cell * 0.27;
    for (let i = 0; i < this.open.length; i++) {
      const ct = this.centre(i);
      c.fillRect(ct.x - half, ct.y - half, half * 2, half * 2);
      if (this.open[i] & E) c.fillRect(ct.x, ct.y - half, cell, half * 2);
      if (this.open[i] & S) c.fillRect(ct.x - half, ct.y, half * 2, cell);
    }
    // little trees printed on the forest
    c.fillStyle = '#2f6e3d';
    for (let i = 0; i < this.open.length; i++) {
      const x = x0 + (i % cols) * cell;
      const y = y0 + Math.floor(i / cols) * cell;
      if (!(this.open[i] & N) && i % 2 === 0) this.tinyTree(c, x + cell * 0.5, y + cell * 0.02);
      if (!(this.open[i] & W) && i % 3 === 0) this.tinyTree(c, x + cell * 0.02, y + cell * 0.55);
    }
    // the blue dots of the marking on the squares walked
    for (const i of this.walked) {
      const ct = this.centre(i);
      c.fillStyle = '#ffffff';
      c.fillRect(ct.x - cell * 0.11, ct.y - cell * 0.11, cell * 0.22, cell * 0.22);
      c.fillStyle = '#1f5fbf';
      fillCircle(c, ct.x, ct.y, cell * 0.075);
    }
    // the hut, where the way starts
    const start = this.centre(this.cols * (this.rows - 1));
    const hx = start.x - cell * 0.62;
    const hy = start.y + cell * 0.1;
    c.fillStyle = '#8d5a2b';
    c.fillRect(hx - cell * 0.16, hy - cell * 0.16, cell * 0.32, cell * 0.2);
    c.fillStyle = '#b23a2a';
    c.beginPath();
    c.moveTo(hx - cell * 0.22, hy - cell * 0.14);
    c.lineTo(hx, hy - cell * 0.34);
    c.lineTo(hx + cell * 0.22, hy - cell * 0.14);
    c.closePath();
    c.fill();
  }

  /**
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  tinyTree(c, x, y) {
    const s = this.cell * 0.1;
    c.beginPath();
    c.moveTo(x, y - s);
    c.lineTo(x + s * 0.8, y + s * 0.6);
    c.lineTo(x - s * 0.8, y + s * 0.6);
    c.closePath();
    c.fill();
  }

  /** The springs hidden in the dead ends. @param {CanvasRenderingContext2D} c */
  drawStars(c) {
    for (const i of this.stars) {
      const ct = this.centre(i);
      const tw = 0.9 + 0.1 * Math.sin(this.time * 4 + i);
      c.fillStyle = 'rgba(120,200,255,0.35)';
      fillCircle(c, ct.x, ct.y, this.cell * 0.36);
      // a drop of water
      const r = this.cell * 0.17 * tw;
      c.fillStyle = '#2a8fe0';
      c.beginPath();
      c.moveTo(ct.x, ct.y - r * 1.9);
      c.quadraticCurveTo(ct.x + r * 1.2, ct.y - r * 0.3, ct.x + r, ct.y + r * 0.3);
      c.arc(ct.x, ct.y + r * 0.3, r, 0, Math.PI);
      c.quadraticCurveTo(ct.x - r * 1.2, ct.y - r * 0.3, ct.x, ct.y - r * 1.9);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.7)';
      fillCircle(c, ct.x - r * 0.35, ct.y + r * 0.05, r * 0.25);
    }
  }

  /** Poiana Ponor: a round meadow with the trail's signpost. @param {CanvasRenderingContext2D} c */
  drawTree(c) {
    const ct = this.centre(this.goal);
    const r = this.cell * 0.42;
    if (this.reached) {
      c.fillStyle = 'rgba(255,230,140,0.6)';
      fillCircle(c, ct.x, ct.y, this.cell * 0.7);
    }
    c.fillStyle = '#a8d27a';
    fillCircle(c, ct.x, ct.y, r);
    c.fillStyle = '#6d4a2a';
    c.fillRect(ct.x - r * 0.06, ct.y - r * 0.7, r * 0.12, r * 1.1);
    fillRoundRect(c, ct.x - r * 0.05, ct.y - r * 0.78, r * 0.85, r * 0.36, r * 0.06, '#ffffff');
    c.fillStyle = '#1f5fbf';
    fillCircle(c, ct.x + r * 0.4, ct.y - r * 0.6, r * 0.11);
    c.strokeStyle = css([60, 40, 20], 0.5);
    c.lineWidth = 2;
    c.strokeRect(ct.x - r * 0.05, ct.y - r * 0.78, r * 0.85, r * 0.36);
  }
}
