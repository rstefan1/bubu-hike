/**
 * @file Stop mission "Bocancii" (Vârful Parângul Mic): before the long
 * crest, Bubu ties her boots well. A big hiking boot standing on its sole,
 * seen three-quarters from the front (the toe towards the lower left, the
 * shaft up, the laced front facing us), with two rows of eyelets up its
 * front, the far row a little smaller; the lace already goes across the
 * lowest pair.
 * The child laces it crosswise, as boots are really laced: both ends of
 * the lace go up, each one crossing to the other side one row higher, so
 * that they make an X between every two rows and go through every eyelet.
 * A touch on an eyelet of the next row takes the end from the other side
 * of the row below to it (the two eyelets of a row in any order). An
 * eyelet that skips a row is a gentle mistake (the lace would not hold the
 * foot evenly). At the top, a touch on the two ends ties the bow.
 *
 * The eyelets of the next row glow softly, so the child always sees where
 * the lace goes; the rule is never written as numbers on the eyelets.
 *
 * Configuration (besides id/title/text): rows, fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawStone, drawTuft } from '../gfx/scenery.js';
import { drawFlowerClump, toneOf } from '../world/biomes/summer.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The boot's middle (where the grass leaves room for it), and how far it is moved right of its drawing. */
const BX = 610;
const OX = 70;
/**
 * The line of the lacing up the boot's front: the middle of the lowest row
 * and of the highest one; across it, how far the near row and the far row
 * of eyelets stand from it (the far one foreshortened, round the curve of
 * the boot), and their sizes.
 */
const LACE_LOW = { x: 492 + OX, y: 424 };
const LACE_HIGH = { x: 604 + OX, y: 146 };
const NEAR = 64;
const FAR = 46;
const FAR_SIZE = 0.8;
/** Unit vectors: up the lacing, and across it towards the near side. */
const UP = unit(LACE_HIGH.x - LACE_LOW.x, LACE_HIGH.y - LACE_LOW.y);
const ACROSS = { x: UP.y, y: -UP.x };

export class BootsMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {rows: number}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.rows = config.rows ?? 5;
    /** @type {Array<{side: number, row: number}>} the eyelets the lace goes through (the lowest pair from the start) */
    this.path = [{ side: 0, row: 0 }, { side: 1, row: 0 }];
    /** @type {{side: number, row: number, t: number} | null} the last wrong eyelet */
    this.wrong = null;
    this.tied = false;
    this.tieT = 0;
  }

  begin() {
    this.say('Trece șiretul prin găurile care strălucesc.');
    this.ctx.hud.setCounter('🥾', 0, this.rows - 1);
  }

  /** @override The next empty eyelet, or the ends to tie at the top. */
  guide() {
    const row = this.nextRow;
    if (row === null) {
      const top = this.rowMiddle(this.rows - 1);
      return { id: 'bow', x: top.x, y: top.y - 40, text: 'Atinge și fă funda', ring: { x: top.x, y: top.y, rx: 80, ry: 60 }, always: true };
    }
    const e = this.eyelet(this.laced(0, row) ? 1 : 0, row);
    return { id: `row${row}`, x: e.x, y: e.y - 34, text: 'Atinge gaura' };
  }

  /** @override */
  solution() {
    const g = this.guide();
    return { ...g, ring: g.ring ?? { x: g.x, y: g.y + 34, rx: 36 } };
  }

  /** Has the lace gone through an eyelet? @param {number} side @param {number} row */
  laced(side, row) {
    return this.path.some(q => q.side === side && q.row === row);
  }

  /** The lowest row with an eyelet still empty, or null when all are laced. */
  get nextRow() {
    for (let row = 1; row < this.rows; row++) if (!this.laced(0, row) || !this.laced(1, row)) return row;
    return null;
  }

  /** How many rows are laced on both sides (above the lowest pair). */
  get rowsDone() {
    const next = this.nextRow;
    return (next ?? this.rows) - 1;
  }

  /** The middle of a row of eyelets, on the line of the lacing. @param {number} row */
  rowMiddle(row) {
    const u = row / Math.max(1, this.rows - 1);
    return { x: LACE_LOW.x + (LACE_HIGH.x - LACE_LOW.x) * u, y: LACE_LOW.y + (LACE_HIGH.y - LACE_LOW.y) * u };
  }

  /**
   * An eyelet's place and size.
   * @param {number} side 0 the near row (on the left), 1 the far row
   * @param {number} row
   */
  eyelet(side, row) {
    const m = this.rowMiddle(row);
    // (the rows close in a little towards the top, as the boot narrows round the ankle)
    const off = (side ? -FAR : NEAR) * (1 - row * 0.03);
    return { x: m.x + ACROSS.x * off, y: m.y + ACROSS.y * off, size: side ? FAR_SIZE : 1 };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const want = this.nextRow;
    if (want === null) {
      // the bow: a touch on the ends of the lace, at the top
      const top = this.rowMiddle(this.rows - 1);
      if (Math.hypot(p.x - top.x, p.y - top.y) < 130 + this.px(10)) this.tie();
      return;
    }
    const r = 30 + this.px(12);
    for (let row = 0; row < this.rows; row++) {
      for (let side = 0; side < 2; side++) {
        const e = this.eyelet(side, row);
        if (Math.hypot(p.x - e.x, p.y - e.y) > r) continue;
        if (this.laced(side, row)) return;
        if (row === want) {
          this.path.push({ side, row });
          this.sound('brush');
          this.ctx.hud.setCounter('🥾', this.rowsDone, this.rows - 1);
          if (this.nextRow === null) this.sayAgain('Am ajuns sus! Acum fă o fundă.');
          else if (this.laced(1 - side, row)) this.sayAgain('Bravo, un X! Acum rândul de mai sus.');
          else this.sayAgain('Acum și gaura de alături.');
        } else {
          this.mistakes += 1;
          this.wrong = { side, row, t: 0 };
          this.oops();
          this.sayAgain('Ai sărit un rând. Mergem pe rând, de jos în sus.');
        }
        return;
      }
    }
  }

  /** @private */
  tie() {
    if (this.tied) return;
    this.tied = true;
    this.tieT = 0;
    this.sound('collect');
    this.sayAgain('Bocancul e legat bine. Acum pot urca pe creastă!');
    this.finishScene({
      doneText: 'Bocancii sunt legați strâns!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai legat bocancul perfect, încrucișat!' : 'Ai legat bocancul pentru drum!',
      delay: 1.8,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.wrong) this.wrong.t += dt;
    this.tieT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#86b25e';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    drawGroundFromAbove(c, box, t);
    c.save();
    c.translate(OX, 0);
    drawBootBody(c);
    c.restore();
    // the padded tongue, along the lacing between the two rows, standing up out of the collar
    const lo = this.rowMiddle(0);
    const hi = this.rowMiddle(this.rows - 1);
    /** @param {{x: number, y: number}} m @param {number} along @param {number} across */
    const at = (m, along, across) => ({ x: m.x + UP.x * along + ACROSS.x * across, y: m.y + UP.y * along + ACROSS.y * across });
    const tongue = c.createLinearGradient(lo.x + ACROSS.x * 50, lo.y + ACROSS.y * 50, lo.x - ACROSS.x * 40, lo.y - ACROSS.y * 40);
    tongue.addColorStop(0, '#c99058');
    tongue.addColorStop(1, '#8c5a2c');
    c.fillStyle = tongue;
    c.beginPath();
    const tl = at(lo, -40, 46);
    const tr = at(lo, -40, -34);
    const th = at(hi, 70, 0);
    c.moveTo(tl.x, tl.y);
    c.lineTo(tr.x, tr.y);
    const hr = at(hi, 50, -38);
    const hl = at(hi, 50, 48);
    c.lineTo(hr.x, hr.y);
    c.quadraticCurveTo(th.x - ACROSS.x * 10 + UP.x * 20, th.y - ACROSS.y * 10 + UP.y * 20, hl.x, hl.y);
    c.closePath();
    c.fill();
    // its quilted padding
    c.strokeStyle = 'rgba(80,45,15,0.35)';
    c.lineWidth = 2;
    for (let k = 0; k < 12; k++) {
      const m = at(lo, -20 + k * 30, 6);
      const p0 = at(m, 0, 36);
      const p1 = at(m, 0, -30);
      c.beginPath();
      c.moveTo(p0.x, p0.y);
      c.quadraticCurveTo(m.x - UP.x * 6, m.y - UP.y * 6, p1.x, p1.y);
      c.stroke();
    }
    // the eyelets: brass rings set in the leather, the far row smaller
    for (let row = 0; row < this.rows; row++) {
      for (let side = 0; side < 2; side++) {
        const e = this.eyelet(side, row);
        const s = e.size;
        const wrong = this.wrong && this.wrong.side === side && this.wrong.row === row && this.wrong.t < 0.8;
        c.fillStyle = 'rgba(40,20,5,0.35)';
        fillCircle(c, e.x + 2, e.y + 3, 19 * s);
        c.fillStyle = wrong ? '#e53935' : '#c9a24a';
        fillCircle(c, e.x, e.y, 18 * s);
        c.fillStyle = wrong ? '#ff8a80' : '#f2d78a';
        c.beginPath();
        c.arc(e.x, e.y, 15 * s, Math.PI * 0.9, Math.PI * 1.6);
        c.arc(e.x, e.y, 11 * s, Math.PI * 1.6, Math.PI * 0.9, true);
        c.fill();
        c.fillStyle = '#2b2018';
        fillCircle(c, e.x, e.y, 9 * s);
        if (row === this.nextRow && !this.laced(side, row)) {
          // the empty eyelets of the next row glow: that is where the lace goes
          c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(e.x, e.y, 28 * s, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
    // the lace: across the lowest pair, then from every laced eyelet down to
    // the other side of the row below (so the two ends cross in an X)
    c.lineCap = 'round';
    c.lineJoin = 'round';
    /** @param {number} s0 @param {number} r0 @param {number} s1 @param {number} r1 */
    const piece = (s0, r0, s1, r1) => {
      const a = this.eyelet(s0, r0);
      const b = this.eyelet(s1, r1);
      for (const [colour, width, dash] of [['#a87f0a', 13, 0], ['#f2c014', 8, 0], ['#ffe27a', 3, 1]]) {
        c.strokeStyle = /** @type {string} */ (colour);
        c.lineWidth = /** @type {number} */ (width);
        // the braid of the lace: short light strokes along it
        c.setLineDash(dash ? [6, 6] : []);
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
      c.setLineDash([]);
    };
    piece(0, 0, 1, 0);
    for (const q of this.path) if (q.row > 0) piece(1 - q.side, q.row - 1, q.side, q.row);
    c.strokeStyle = '#f2c014';
    c.lineWidth = 11;
    if (this.tied) {
      // the bow, over the top of the lacing
      const k = Math.min(1, this.tieT * 3);
      const b = at(hi, 22, 10);
      c.beginPath();
      c.ellipse(b.x - 40 * k, b.y, 40 * k, 20 * k, -0.5, 0, Math.PI * 2);
      c.ellipse(b.x + 40 * k, b.y, 40 * k, 20 * k, 0.1, 0, Math.PI * 2);
      c.moveTo(b.x - 6, b.y + 6);
      c.quadraticCurveTo(b.x - 30 * k, b.y + 50 * k, b.x - 50 * k, b.y + 90 * k);
      c.moveTo(b.x + 6, b.y + 6);
      c.quadraticCurveTo(b.x + 20 * k, b.y + 50 * k, b.x + 10 * k, b.y + 95 * k);
      c.stroke();
    } else {
      // the two loose ends, each hanging from the highest eyelet its half of the lace has reached
      // (one half starts on the near side of the lowest pair, the other on the far side, and they swap every row)
      for (const start of [0, 1]) {
        let top = { side: start, row: 0 };
        for (const q of this.path) if (q.row > top.row && q.side === (start + q.row) % 2) top = q;
        const e = this.eyelet(top.side, top.row);
        const out = top.side ? -1 : 1;
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.quadraticCurveTo(e.x + ACROSS.x * out * 80, e.y + ACROSS.y * out * 80 + 20, e.x + ACROSS.x * out * 60, e.y + 110);
        c.stroke();
      }
    }
    // Bubu watches, sitting on a rock on the left
    drawStone(c, 170, 572, 250, 110, { tone: 'granite', moss: true });
    drawBubu(c, 170, 470, 160, Math.sin(this.time * 1.5) * 0.05);
    c.save();
    c.translate(170, 470);
    drawMountainHat(c, 160);
    c.restore();
  }
}

/**
 * The ground of the summit, seen from above: short alpine grass in two
 * greens, pebbles and flat stones, lichens, little flowers and tufts
 * stirring in the wind.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number, top: number, bottom: number}} box
 * @param {number} t
 */
function drawGroundFromAbove(c, box, t) {
  const L = box.left - 10;
  const R = box.right + 10;
  const T = box.top - 10;
  const B = box.bottom + 10;
  const g = c.createRadialGradient(BX, 320, 100, BX, 320, Math.max(R - L, B - T) * 0.7);
  g.addColorStop(0, '#9ccb6c');
  g.addColorStop(1, '#6a9c48');
  c.fillStyle = g;
  c.fillRect(L, T, R - L, B - T);
  // blades of grass seen from above: short strokes in two greens, all over
  c.lineCap = 'round';
  c.lineWidth = 2.5;
  for (let k = 0; k < 600; k++) {
    const x = L + ((k * 0.618034) % 1) * (R - L);
    const y = T + ((k * 0.414214) % 1) * (B - T);
    const a = k * 2.4;
    c.strokeStyle = k % 3 ? 'rgba(60,110,40,0.35)' : 'rgba(210,240,150,0.4)';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    c.stroke();
  }
  // pebbles and flat stones, with lichen
  for (let k = 0; k < 30; k++) {
    const x = L + ((k * 0.7548777) % 1) * (R - L);
    const y = T + ((k * 0.5698403) % 1) * (B - T);
    if (Math.abs(x - BX) < 300 && y > 20 && y < 650) continue;
    const r = 6 + (k % 5) * 5;
    c.fillStyle = 'rgba(30,40,20,0.3)';
    c.beginPath();
    c.ellipse(x + 3, y + 4, r * 1.3, r, k, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = k % 3 ? '#a9aba6' : '#c3c1b8';
    c.beginPath();
    c.ellipse(x, y, r * 1.3, r, k, 0, Math.PI * 2);
    c.fill();
    if (k % 4 === 0) {
      c.fillStyle = 'rgba(220,200,80,0.7)';
      fillCircle(c, x - r * 0.3, y - r * 0.2, r * 0.35);
    }
  }
  // tufts and flowers
  for (let k = 0; k < 70; k++) {
    const x = L + ((k * 0.381966 + 0.1) % 1) * (R - L);
    const y = T + 30 + ((k * 0.2360679) % 1) * (B - T);
    if (Math.abs(x - BX) < 290 && y > 20 && y < 660) continue;
    if (Math.abs(x - 170) < 140 && Math.abs(y - 520) < 110) continue;
    const sway = Math.sin(t * 1.8 + k) * 2;
    if (k % 4 === 0) drawFlowerClump(c, x + sway, y, 18, toneOf(k));
    else drawTuft(c, x, y, 14, sway);
  }
}

/**
 * A unit vector.
 * @param {number} x
 * @param {number} y
 */
function unit(x, y) {
  const l = Math.hypot(x, y);
  return { x: x / l, y: y / l };
}

/**
 * The outline of the leather upper (a path, not filled), in the boot's own
 * drawing (before it is moved right by OX): from the front of the collar
 * down the shin and the instep to the round toe, back along the sole to
 * the heel and up the back of the shaft.
 * @param {CanvasRenderingContext2D} c
 */
function upperPath(c) {
  c.beginPath();
  c.moveTo(498, 96);
  c.bezierCurveTo(486, 200, 476, 300, 438, 368);
  c.bezierCurveTo(398, 420, 322, 428, 284, 468);
  c.bezierCurveTo(252, 500, 262, 548, 302, 552);
  c.lineTo(762, 552);
  c.bezierCurveTo(796, 546, 794, 468, 764, 418);
  c.bezierCurveTo(740, 330, 738, 200, 730, 96);
  c.closePath();
}

/**
 * The boot without its tongue, eyelets and lace: the shadow on the grass,
 * the rubber sole with its light midsole and lugs, the leather upper with
 * its rubber rand and toe cap, the seams, the padded collar and the pull
 * loop at the back.
 * @param {CanvasRenderingContext2D} c
 */
function drawBootBody(c) {
  // its shadow on the grass
  c.fillStyle = 'rgba(20,35,10,0.35)';
  c.beginPath();
  c.ellipse(540, 596, 300, 30, 0, 0, Math.PI * 2);
  c.fill();
  // the sole: a light midsole, then the dark rubber with deep lugs along its edge
  /** @param {number} top @param {number} bottom */
  const slab = (top, bottom) => {
    c.beginPath();
    c.moveTo(296, top);
    c.lineTo(768, top);
    c.bezierCurveTo(800, top, 802, bottom, 770, bottom);
    c.lineTo(300, bottom);
    c.bezierCurveTo(250, bottom, 246, top, 296, top);
    c.closePath();
  };
  c.fillStyle = '#2b2622';
  slab(544, 596);
  c.fill();
  c.fillStyle = '#d8ccb2';
  slab(544, 562);
  c.fill();
  c.fillStyle = '#4a423b';
  for (let x = 286; x < 776; x += 28) c.fillRect(x, 578, 16, 16);
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.fillRect(290, 562, 480, 4);
  // the leather upper, lit from the left, darker round the far side
  const leather = c.createLinearGradient(280, 0, 790, 0);
  leather.addColorStop(0, '#b98250');
  leather.addColorStop(0.45, '#8f5a2f');
  leather.addColorStop(1, '#55341a');
  c.fillStyle = leather;
  upperPath(c);
  c.fill();
  c.save();
  upperPath(c);
  c.clip();
  // the light on the round of the shin and the toe
  c.fillStyle = 'rgba(255,225,180,0.16)';
  c.beginPath();
  c.ellipse(470, 260, 50, 170, 0.25, 0, Math.PI * 2);
  c.ellipse(320, 480, 60, 30, -0.4, 0, Math.PI * 2);
  c.fill();
  // the rubber rand round the bottom, and the toe cap round the front
  c.fillStyle = '#3a332d';
  c.fillRect(240, 524, 580, 40);
  c.beginPath();
  c.moveTo(240, 440);
  c.bezierCurveTo(330, 440, 380, 470, 400, 560);
  c.lineTo(240, 560);
  c.closePath();
  c.fill();
  c.strokeStyle = '#5a5049';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(250, 456);
  c.bezierCurveTo(330, 458, 370, 486, 386, 530);
  c.lineTo(800, 530);
  c.stroke();
  // a leather panel round the heel, and the ankle's padding
  c.fillStyle = 'rgba(40,20,5,0.22)';
  c.beginPath();
  c.moveTo(800, 300);
  c.bezierCurveTo(700, 330, 660, 430, 690, 530);
  c.lineTo(820, 530);
  c.closePath();
  c.fill();
  c.restore();
  // stitched seams: along the rand, round the toe cap and the heel panel
  c.strokeStyle = 'rgba(255,230,190,0.55)';
  c.lineWidth = 2.5;
  c.setLineDash([7, 6]);
  c.beginPath();
  c.moveTo(386, 518);
  c.lineTo(770, 518);
  c.moveTo(258, 444);
  c.bezierCurveTo(336, 446, 378, 474, 396, 518);
  c.moveTo(778, 312);
  c.bezierCurveTo(694, 340, 666, 430, 690, 518);
  c.stroke();
  c.setLineDash([]);
  // the opening of the shaft, seen a little from above: a padded red collar round the dark inside
  c.fillStyle = '#b23a2a';
  c.beginPath();
  c.ellipse(614, 92, 124, 40, -0.06, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#d14a38';
  c.beginPath();
  c.ellipse(590, 68, 70, 10, -0.08, 0, Math.PI * 2);
  c.fill();
  const inside = c.createRadialGradient(630, 98, 8, 620, 92, 100);
  inside.addColorStop(0, '#120d0a');
  inside.addColorStop(1, '#3a2a20');
  c.fillStyle = inside;
  c.beginPath();
  c.ellipse(622, 94, 96, 26, -0.06, 0, Math.PI * 2);
  c.fill();
  // the pull loop at the back of the collar
  c.strokeStyle = '#2b2622';
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(724, 104);
  c.quadraticCurveTo(760, 40, 736, 70);
  c.stroke();
}
