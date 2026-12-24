/**
 * @file Stop mission "Harta" (Cabana Padiș): before setting off, the map of
 * the Padiș plateau is spread on the hut's table, and the child traces the
 * way to Poiana Ponor along the paths of the forest, like a maze.
 *
 * It is the shared maze (shared/js/missions/maze-mission.js: the same
 * touches, swipes, drags, WASD and arrow keys, the same maze made anew every
 * time and fitted to the screen), drawn as a hiking map: a sheet of paper
 * on the wooden table, the forest (dark green) between the paths (light),
 * the hut where Bubu starts and the meadow of Poiana Ponor at the end.
 * Every square Bubu walks gets the blue dot of the trail's marking, so the
 * child sees the marked way grow behind her. The stars hidden in dead ends
 * are three springs on the map ("izvor").
 *
 * A label over the start says how to walk; when nothing was touched for a
 * while, the next square towards the nearest spring (or, once all are
 * found, towards the meadow) lights up.
 *
 * Configuration (besides id/title/text): hidden, doneText, fact.
 */

import { css } from '../../../shared/js/gfx/color.js';
import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawHintPill } from '../gfx/hint-pill.js';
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

/** Seconds without a step after which the next square lights up. */
const IDLE = 9;

export class MapMission extends MazeMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {any} config
   */
  constructor(ctx, config) {
    super(ctx, config);
    /** @type {Set<number>} squares Bubu has walked: they carry the blue dot */
    this.walked = new Set();
    /** Seconds since Bubu's last step, and whether she has taken one yet. */
    this.idle = 0;
    this.moved = false;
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
    this.idle += dt;
    if (this.path.length) {
      this.idle = 0;
      this.moved = true;
    }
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
    top = Math.max(top, stage.toStage(0, this.ctx.hud.hudBottom + 12).y);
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
    // the hut's wooden table, and what lies on it round the map
    drawTable(c, stage.viewLeft, stage.viewTop, stage.viewRight, stage.viewBottom);
    this.drawTableThings(c);
    this.drawFortress(c);
    if (!this.reached && !this.path.length) {
      c.fillStyle = 'rgba(31,95,191,0.75)';
      for (const i of this.reachable()) {
        const ct = this.centre(i);
        fillCircle(c, ct.x, ct.y, Math.max(4, this.cell * 0.08));
      }
    }
    this.drawStars(c);
    this.drawTree(c);
    this.drawBubu(c);
    this.drawHelp(c);
    this.particles.draw(c);
    c.restore();
  }

  /** The next square towards the nearest spring left, or towards the meadow. */
  nextSquare() {
    const springs = this.stars instanceof Set ? this.stars : new Set();
    const wanted = springs.size ? springs : new Set([this.goal]);
    const from = new Map([[this.at, this.at]]);
    const queue = [this.at];
    for (const cell of queue) {
      if (wanted.has(cell)) {
        let step = cell;
        while (from.get(step) !== this.at) step = /** @type {number} */ (from.get(step));
        return step;
      }
      for (const [bit, move] of [[N, -this.cols], [E, 1], [S, this.cols], [W, -1]]) {
        if (!(this.open[cell] & bit) || from.has(cell + move)) continue;
        from.set(cell + move, cell);
        queue.push(cell + move);
      }
    }
    return this.at;
  }

  /** @private The label over Bubu at the start, and the lit square after a pause. @param {CanvasRenderingContext2D} c */
  drawHelp(c) {
    if (this.reached || this.path.length || (this.moved && this.idle < IDLE)) return;
    const bob = Math.sin(this.time * 4) * 4;
    if (!this.moved && this.idle < IDLE) {
      const at = this.centre(this.at);
      drawHintPill(c, this.ctx.stage, at.x, at.y - this.cell * 0.4 + bob, 'Atinge un punct albastru');
      return;
    }
    const next = this.centre(this.nextSquare());
    c.strokeStyle = '#ffcf3f';
    c.lineWidth = Math.max(4, this.cell * 0.07);
    c.beginPath();
    c.arc(next.x, next.y, this.cell * 0.28 + bob * 0.5, 0, Math.PI * 2);
    c.stroke();
    drawHintPill(c, this.ctx.stage, next.x, next.y - this.cell * 0.4 + bob, 'Mergi pe aici');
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
    // the sheet of paper, old and a little stained, with a shadow on the table
    fillRoundRect(c, x0 - m + 10, y0 - m + 14, w + 2 * m, h + 2 * m, 10, 'rgba(30,15,5,0.35)');
    const paper = c.createRadialGradient(x0 + w / 2, y0 + h / 2, Math.min(w, h) * 0.2, x0 + w / 2, y0 + h / 2, Math.max(w, h) * 0.75);
    paper.addColorStop(0, '#f8f0da');
    paper.addColorStop(1, '#e2cfa4');
    fillRoundRect(c, x0 - m, y0 - m, w + 2 * m, h + 2 * m, 10, /** @type {any} */ (paper));
    c.strokeStyle = 'rgba(120,80,30,0.35)';
    c.lineWidth = 2;
    c.strokeRect(x0 - m * 0.55, y0 - m * 0.55, w + m * 1.1, h + m * 1.1);
    // the forest everywhere: a deep green, with the round crowns of the trees printed on it
    const forest = c.createLinearGradient(x0, y0, x0 + w, y0 + h);
    forest.addColorStop(0, '#4d9a58');
    forest.addColorStop(1, '#2f7a45');
    c.fillStyle = forest;
    c.fillRect(x0, y0, w, h);
    for (let k = 0; k < cols * rows * 3; k++) {
      const tx = x0 + ((k * 0.618034) % 1) * w;
      const ty = y0 + ((k * 0.414214) % 1) * h;
      c.fillStyle = k % 2 ? 'rgba(20,70,35,0.35)' : 'rgba(150,210,120,0.25)';
      fillCircle(c, tx, ty, cell * (0.08 + (k % 3) * 0.03));
    }
    // the paths cut through it: sandy, with a darker edge
    const half = cell * 0.27;
    for (const [grow, col] of [[cell * 0.05, '#b89a62'], [0, '#eadcb4']]) {
      c.fillStyle = col;
      const hh = half + grow;
      for (let i = 0; i < this.open.length; i++) {
        const ct = this.centre(i);
        c.fillRect(ct.x - hh, ct.y - hh, hh * 2, hh * 2);
        if (this.open[i] & E) c.fillRect(ct.x, ct.y - hh, cell, hh * 2);
        if (this.open[i] & S) c.fillRect(ct.x - hh, ct.y, hh * 2, cell);
      }
    }
    // little spruces printed on the forest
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
    // the hut, where the way starts: log walls, a red roof, a window and a chimney
    const start = this.centre(this.cols * (this.rows - 1));
    const hx = start.x - cell * 0.62;
    const hy = start.y + cell * 0.1;
    c.fillStyle = 'rgba(0,0,0,0.2)';
    c.beginPath();
    c.ellipse(hx + cell * 0.04, hy + cell * 0.05, cell * 0.24, cell * 0.06, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#8d5a2b';
    c.fillRect(hx - cell * 0.18, hy - cell * 0.18, cell * 0.36, cell * 0.22);
    c.strokeStyle = '#6a3f1c';
    c.lineWidth = Math.max(1, cell * 0.015);
    for (let k = 1; k < 4; k++) {
      c.beginPath();
      c.moveTo(hx - cell * 0.18, hy - cell * 0.18 + k * cell * 0.055);
      c.lineTo(hx + cell * 0.18, hy - cell * 0.18 + k * cell * 0.055);
      c.stroke();
    }
    c.fillStyle = '#ffe9a8';
    c.fillRect(hx + cell * 0.04, hy - cell * 0.13, cell * 0.08, cell * 0.08);
    c.fillStyle = '#5a3720';
    c.fillRect(hx - cell * 0.11, hy - cell * 0.1, cell * 0.08, cell * 0.14);
    c.fillStyle = '#6b5a4a';
    c.fillRect(hx + cell * 0.08, hy - cell * 0.4, cell * 0.06, cell * 0.14);
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.moveTo(hx - cell * 0.26, hy - cell * 0.16);
    c.lineTo(hx, hy - cell * 0.38);
    c.lineTo(hx + cell * 0.26, hy - cell * 0.16);
    c.closePath();
    c.fill();
    c.fillStyle = '#e0584a';
    c.beginPath();
    c.moveTo(hx - cell * 0.26, hy - cell * 0.16);
    c.lineTo(hx, hy - cell * 0.38);
    c.lineTo(hx - cell * 0.02, hy - cell * 0.16);
    c.closePath();
    c.fill();
    // smoke from the chimney
    for (let k = 0; k < 3; k++) {
      const u = (this.time * 0.4 + k / 3) % 1;
      c.fillStyle = `rgba(240,240,240,${0.6 * (1 - u)})`;
      fillCircle(c, hx + cell * 0.11 + u * cell * 0.15, hy - cell * 0.42 - u * cell * 0.3, cell * (0.03 + u * 0.05));
    }
  }

  /**
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  tinyTree(c, x, y) {
    const s = this.cell * 0.12;
    c.fillStyle = 'rgba(0,0,0,0.2)';
    c.beginPath();
    c.ellipse(x + s * 0.3, y + s * 0.7, s * 0.7, s * 0.2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1f5a30';
    c.beginPath();
    c.moveTo(x, y - s * 1.1);
    c.lineTo(x + s * 0.8, y + s * 0.6);
    c.lineTo(x - s * 0.8, y + s * 0.6);
    c.closePath();
    c.fill();
    c.fillStyle = '#3f8a4a';
    c.beginPath();
    c.moveTo(x, y - s * 1.1);
    c.lineTo(x - s * 0.8, y + s * 0.6);
    c.lineTo(x - s * 0.05, y + s * 0.6);
    c.closePath();
    c.fill();
  }

  /**
   * What lies on the table round the map: a compass, a mug of tea that
   * steams, a pencil, and the title of the map on its sheet.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawTableThings(c) {
    const { x0, y0, cell, cols, rows } = this;
    const w = cols * cell;
    const h = rows * cell;
    const m = cell * 0.35;
    const stage = this.ctx.stage;
    const t = this.time;
    const unit = Math.min(cell, 90);
    const side = Math.min(x0 - m - stage.viewLeft, stage.viewRight - (x0 + w + m));
    if (side > unit * 1.4) {
      // room on the sides (a wide screen): the mug and the compass on the right, the pencil on the left
      const rx = x0 + w + m + side / 2;
      drawMug(c, rx, y0 + unit * 0.6, unit * 0.55, t);
      drawCompass(c, rx, y0 + h - unit * 0.3, unit * 0.5, t);
      drawPencil(c, x0 - m - side / 2, y0 + h * 0.4, unit * 1.6);
    } else {
      // a screen held upright: the mug and the pencil above the map, the compass below
      const above = y0 - m - unit * 0.75;
      drawMug(c, x0 + w * 0.82, above, unit * 0.5, t);
      c.save();
      c.translate(x0 + w * 0.3, above);
      c.rotate(-1.25 + Math.PI / 2 - 0.2);
      drawPencil(c, 0, 0, unit * 1.8);
      c.restore();
      drawCompass(c, x0 + w * 0.8, y0 + h + m + unit * 0.65, unit * 0.45, t);
    }
  }

  /**
   * The springs hidden in the dead ends. (Once the mission is complete, the
   * shared Mission keeps its earned stars, a number, in this.stars: the
   * springs left unfound are then no longer drawn.)
   * @param {CanvasRenderingContext2D} c
   */
  drawStars(c) {
    if (!(this.stars instanceof Set)) return;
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

/**
 * The hut's table: wide planks of warm wood, their grain and knots, the
 * gaps between them.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} T
 * @param {number} R
 * @param {number} B
 */
function drawTable(c, L, T, R, B) {
  const plank = 110;
  for (let y = T - ((T % plank) + plank) % plank, k = 0; y < B; y += plank, k++) {
    const g = c.createLinearGradient(0, y, 0, y + plank);
    const base = ['#9a6538', '#8c5a30', '#a36d3e'][((k % 3) + 3) % 3];
    g.addColorStop(0, base);
    g.addColorStop(1, '#7a4a26');
    c.fillStyle = g;
    c.fillRect(L, y, R - L, plank);
    // the grain: long wavy lines
    c.strokeStyle = 'rgba(70,40,15,0.22)';
    c.lineWidth = 2;
    for (let j = 1; j < 5; j++) {
      c.beginPath();
      for (let x = L; x <= R; x += 30) c.lineTo(x, y + j * 22 + 4 * Math.sin(x / 80 + k * 3 + j));
      c.stroke();
    }
    // a knot or two
    for (let j = 0; j < 2; j++) {
      const kx = L + (((k * 0.37 + j * 0.53) % 1) * (R - L));
      c.fillStyle = 'rgba(70,40,15,0.35)';
      c.beginPath();
      c.ellipse(kx, y + plank * 0.5, 18, 8, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(70,40,15,0.25)';
      c.beginPath();
      c.ellipse(kx, y + plank * 0.5, 30, 14, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = 'rgba(30,15,5,0.45)';
    c.fillRect(L, y + plank - 4, R - L, 4);
    c.fillStyle = 'rgba(255,220,170,0.15)';
    c.fillRect(L, y, R - L, 3);
  }
}

/**
 * A mug of tea, seen from above a little, with steam curling up.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {number} t
 */
function drawMug(c, x, y, r, t) {
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath();
  c.ellipse(x + r * 0.15, y + r * 0.2, r * 1.05, r * 1.05, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#2f6fb0';
  c.lineWidth = r * 0.22;
  c.beginPath();
  c.arc(x + r * 1.05, y, r * 0.38, -1.2, 1.2);
  c.stroke();
  c.fillStyle = '#2f6fb0';
  fillCircle(c, x, y, r);
  c.fillStyle = '#ffffff';
  for (let a = 0; a < Math.PI * 2; a += 0.7) fillCircle(c, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * 0.07);
  const tea = c.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r * 0.8);
  tea.addColorStop(0, '#c88a3a');
  tea.addColorStop(1, '#7a4a18');
  c.fillStyle = tea;
  fillCircle(c, x, y, r * 0.74);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath();
  c.ellipse(x - r * 0.25, y - r * 0.25, r * 0.22, r * 0.1, -0.6, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = r * 0.08;
  c.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.35 + k / 3) % 1;
    // save/restore, not *= then /=: the division can round to just above 1,
    // which the canvas ignores, leaving everything drawn after (the map) faded
    c.save();
    c.globalAlpha *= 1 - u;
    c.beginPath();
    const sx = x + (k - 1) * r * 0.3;
    const sy = y - u * r * 1.8;
    c.moveTo(sx, sy);
    c.quadraticCurveTo(sx + r * 0.3 * Math.sin(t * 2 + k), sy - r * 0.4, sx, sy - r * 0.8);
    c.stroke();
    c.restore();
  }
}

/**
 * A hiker's compass: a round brass case, the rose of the winds and the red
 * needle, trembling a little towards the north.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {number} t
 */
function drawCompass(c, x, y, r, t) {
  c.fillStyle = 'rgba(0,0,0,0.3)';
  fillCircle(c, x + r * 0.12, y + r * 0.16, r * 1.05);
  const brass = c.createLinearGradient(x - r, y - r, x + r, y + r);
  brass.addColorStop(0, '#f2d27a');
  brass.addColorStop(1, '#a87a22');
  c.fillStyle = brass;
  fillCircle(c, x, y, r);
  c.fillStyle = '#fbf6e8';
  fillCircle(c, x, y, r * 0.8);
  c.strokeStyle = '#7a5a2a';
  c.lineWidth = Math.max(1, r * 0.04);
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const l = k % 4 === 0 ? 0.18 : 0.09;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
    c.lineTo(x + Math.cos(a) * r * (0.78 - l), y + Math.sin(a) * r * (0.78 - l));
    c.stroke();
  }
  c.fillStyle = '#7a5a2a';
  c.font = `800 ${Math.round(r * 0.3)}px "Baloo 2", system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('N', x, y - r * 0.5);
  const a = -Math.PI / 2 + Math.sin(t * 1.3) * 0.08;
  c.save();
  c.translate(x, y);
  c.rotate(a + Math.PI / 2);
  c.fillStyle = '#d93a2f';
  c.beginPath();
  c.moveTo(0, -r * 0.62);
  c.lineTo(r * 0.12, 0);
  c.lineTo(-r * 0.12, 0);
  c.closePath();
  c.fill();
  c.fillStyle = '#3a4048';
  c.beginPath();
  c.moveTo(0, r * 0.62);
  c.lineTo(r * 0.12, 0);
  c.lineTo(-r * 0.12, 0);
  c.closePath();
  c.fill();
  c.restore();
  c.fillStyle = '#c9a24a';
  fillCircle(c, x, y, r * 0.08);
}

/**
 * A yellow pencil lying aslant.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} len
 */
function drawPencil(c, x, y, len) {
  c.save();
  c.translate(x, y);
  c.rotate(1.25);
  const w = len * 0.09;
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.fillRect(-len / 2 + 4, -w / 2 + 6, len, w);
  c.fillStyle = '#f2b81f';
  c.fillRect(-len / 2, -w / 2, len * 0.82, w);
  c.fillStyle = '#ffd75a';
  c.fillRect(-len / 2, -w / 2, len * 0.82, w * 0.35);
  c.fillStyle = '#e8a0a0';
  c.fillRect(-len / 2 - w * 0.6, -w / 2, w * 0.6, w);
  c.fillStyle = '#b0b6bc';
  c.fillRect(-len / 2, -w / 2, w * 0.4, w);
  c.fillStyle = '#e9c99a';
  c.beginPath();
  c.moveTo(len * 0.32, -w / 2);
  c.lineTo(len / 2, 0);
  c.lineTo(len * 0.32, w / 2);
  c.closePath();
  c.fill();
  c.fillStyle = '#333';
  c.beginPath();
  c.moveTo(len * 0.45, -w * 0.15);
  c.lineTo(len / 2, 0);
  c.lineTo(len * 0.45, w * 0.15);
  c.closePath();
  c.fill();
  c.restore();
}
