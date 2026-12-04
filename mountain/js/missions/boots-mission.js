/**
 * @file Stop mission "Bocancii" (Vârful Parângul Mic): before the long
 * crest, Bubu ties her boots well. A big hiking boot, seen from above,
 * with two rows of eyelets; the lace already goes across the lowest pair.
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

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawStone, drawTuft } from '../gfx/scenery.js';
import { drawFlowerClump, toneOf } from '../world/biomes/summer.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The boot's middle, and the gap between the two rows of eyelets. */
const BX = 560;
const GAP = 150;
/** The lowest eyelets and the distance between two rows. */
const BOTTOM = 470;
const ROW = 72;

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
    this.say('Leagă bocancul încrucișat! Fiecare capăt al șiretului trece pe partea cealaltă, cu un rând mai sus. Atinge găurile care strălucesc.');
    this.ctx.hud.setCounter('🥾', 0, this.rows - 1);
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

  /** An eyelet's place. @param {number} side 0 left, 1 right @param {number} row */
  eyelet(side, row) {
    const narrow = row * 6;
    return { x: BX + (side ? GAP / 2 - narrow : -GAP / 2 + narrow), y: BOTTOM - row * ROW };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const want = this.nextRow;
    if (want === null) {
      // the bow: a touch on the ends of the lace, at the top
      const top = this.eyelet(0, this.rows - 1);
      if (Math.abs(p.x - BX) < GAP && Math.abs(p.y - (top.y - 40)) < 90 + this.px(10)) this.tie();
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
          if (this.nextRow === null) this.sayAgain('Am ajuns sus! Atinge capetele șiretului ca să faci fundă.');
          else if (this.laced(1 - side, row)) this.sayAgain('Bravo, un X! Acum rândul de mai sus.');
          else this.sayAgain('Acum celălalt capăt, în gaura de alături.');
        } else {
          this.mistakes += 1;
          this.wrong = { side, row, t: 0 };
          this.oops();
          this.sayAgain('Câte un rând, de jos în sus, fără să sari peste.');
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
    // the boot, seen from above, whole: the heel and the opening of the
    // shaft at the top, the laced instep in the middle, the wide round toe
    // at the bottom. First the pull loop at the back of the collar.
    fillRoundRect(c, BX - 18, -18, 36, 50, 10, '#2b2622');
    fillRoundRect(c, BX - 9, -10, 18, 22, 6, '#6e8a5a');
    // its shadow on the grass, and the rubber sole (wider than the upper) with lugs on its edge
    c.fillStyle = 'rgba(20,35,10,0.35)';
    bootOutline(c, 16, 14, 12);
    c.fill();
    c.fillStyle = '#2b2622';
    bootOutline(c, 16);
    c.fill();
    c.fillStyle = '#4a423b';
    c.save();
    bootOutline(c, 16);
    c.clip();
    for (let k = 0; k < 40; k++) {
      const u = k / 40;
      const y = 20 + u * 590;
      for (const side of [-1, 1]) {
        const x = BX + side * (halfWidthAt(y) + 9);
        fillRoundRect(c, x - 7, y - 5, 14, 10, 3, '#4a423b');
      }
    }
    c.restore();
    // the leather upper: brown, lit from the left
    const leather = c.createLinearGradient(BX - 180, 0, BX + 180, 0);
    leather.addColorStop(0, '#b27a46');
    leather.addColorStop(0.5, '#8f5a2f');
    leather.addColorStop(1, '#5e3a1c');
    c.fillStyle = leather;
    bootOutline(c, 0);
    c.fill();
    // the rubber toe cap round the front, with a lighter bumper ridge
    c.save();
    bootOutline(c, 0);
    c.clip();
    c.fillStyle = '#3a332d';
    c.beginPath();
    c.moveTo(BX - 200, 560);
    c.quadraticCurveTo(BX, 488, BX + 200, 560);
    c.lineTo(BX + 200, 640);
    c.lineTo(BX - 200, 640);
    c.closePath();
    c.fill();
    c.strokeStyle = '#5a5049';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(BX - 200, 574);
    c.quadraticCurveTo(BX, 506, BX + 200, 574);
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 2;
    for (let k = -4; k <= 4; k++) {
      c.beginPath();
      c.moveTo(BX + k * 30, 548 + Math.abs(k) * 6);
      c.lineTo(BX + k * 34, 600);
      c.stroke();
    }
    c.restore();
    // the stitched seams round the upper, and along the toe cap
    c.strokeStyle = 'rgba(255,230,190,0.55)';
    c.lineWidth = 2.5;
    c.setLineDash([7, 6]);
    bootOutline(c, -12, 0, 0, 520);
    c.stroke();
    c.beginPath();
    c.moveTo(BX - 168, 534);
    c.quadraticCurveTo(BX, 470, BX + 168, 534);
    c.stroke();
    c.setLineDash([]);
    // the opening of the shaft: a padded red collar round the dark inside
    c.fillStyle = '#b23a2a';
    c.beginPath();
    c.ellipse(BX, 92, 118, 62, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(80,15,10,0.45)';
    c.lineWidth = 2;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      c.beginPath();
      c.moveTo(BX + Math.cos(a) * 92, 92 + Math.sin(a) * 42);
      c.lineTo(BX + Math.cos(a) * 116, 92 + Math.sin(a) * 60);
      c.stroke();
    }
    c.fillStyle = '#d14a38';
    c.beginPath();
    c.ellipse(BX - 30, 50, 60, 10, -0.1, 0, Math.PI * 2);
    c.fill();
    const inside = c.createRadialGradient(BX, 100, 10, BX, 92, 92);
    inside.addColorStop(0, '#120d0a');
    inside.addColorStop(1, '#3a2a20');
    c.fillStyle = inside;
    c.beginPath();
    c.ellipse(BX, 92, 90, 40, 0, 0, Math.PI * 2);
    c.fill();
    // the padded tongue, coming up out of the opening, with its own seams
    const tongue = c.createLinearGradient(BX - 55, 0, BX + 55, 0);
    tongue.addColorStop(0, '#c48a52');
    tongue.addColorStop(1, '#94602f');
    fillRoundRect(c, BX - 55, 70, 110, 440, 40, /** @type {any} */ (tongue));
    c.strokeStyle = 'rgba(80,45,15,0.35)';
    c.lineWidth = 2;
    for (let y = 110; y < 500; y += 26) {
      c.beginPath();
      c.moveTo(BX - 44, y);
      c.quadraticCurveTo(BX, y + 6, BX + 44, y);
      c.stroke();
    }
    // the eyelets
    for (let row = 0; row < this.rows; row++) {
      for (let side = 0; side < 2; side++) {
        const e = this.eyelet(side, row);
        const wrong = this.wrong && this.wrong.side === side && this.wrong.row === row && this.wrong.t < 0.8;
        // a brass eyelet: a ring with a bright edge, dark inside
        c.fillStyle = 'rgba(40,20,5,0.35)';
        fillCircle(c, e.x + 2, e.y + 3, 19);
        c.fillStyle = wrong ? '#e53935' : '#c9a24a';
        fillCircle(c, e.x, e.y, 18);
        c.fillStyle = wrong ? '#ff8a80' : '#f2d78a';
        c.beginPath();
        c.arc(e.x, e.y, 15, Math.PI * 0.9, Math.PI * 1.6);
        c.arc(e.x, e.y, 11, Math.PI * 1.6, Math.PI * 0.9, true);
        c.fill();
        c.fillStyle = '#2b2018';
        fillCircle(c, e.x, e.y, 9);
        if (row === this.nextRow && !this.laced(side, row)) {
          // the empty eyelets of the next row glow: that is where the lace goes
          c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(e.x, e.y, 28, 0, Math.PI * 2);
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
      for (const [colour, width, dash] of [['#a87f0a', 14, 0], ['#f2c014', 9, 0], ['#ffe27a', 3, 1]]) {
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
    c.lineWidth = 12;
    if (this.tied) {
      const top = this.eyelet(0, this.rows - 1);
      const k = Math.min(1, this.tieT * 3);
      c.beginPath();
      c.ellipse(BX - 40 * k, top.y - 34, 40 * k, 20 * k, -0.3, 0, Math.PI * 2);
      c.ellipse(BX + 40 * k, top.y - 34, 40 * k, 20 * k, 0.3, 0, Math.PI * 2);
      c.stroke();
    } else {
      // the two loose ends, each hanging from the highest eyelet its half of the lace has reached
      // (one half starts on the left of the lowest pair, the other on the right, and they swap sides every row)
      for (const start of [0, 1]) {
        let top = { side: start, row: 0 };
        for (const q of this.path) if (q.row > top.row && q.side === (start + q.row) % 2) top = q;
        const e = this.eyelet(top.side, top.row);
        const out = top.side ? 1 : -1;
        c.beginPath();
        c.moveTo(e.x, e.y);
        c.quadraticCurveTo(e.x + out * 80, e.y + 30, e.x + out * 60, e.y + 110);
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
    if (Math.abs(x - BX) < 230 && y > 60 && y < 650) continue;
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
    if (Math.abs(x - BX) < 220 && y > 40 && y < 660) continue;
    if (Math.abs(x - 170) < 140 && Math.abs(y - 520) < 110) continue;
    const sway = Math.sin(t * 1.8 + k) * 2;
    if (k % 4 === 0) drawFlowerClump(c, x + sway, y, 18, toneOf(k));
    else drawTuft(c, x, y, 14, sway);
  }
}

/**
 * The half width of the boot's upper at a height: narrow at the heel,
 * widest across the toes.
 * @param {number} y
 */
function halfWidthAt(y) {
  // (the heel round, a slight waist under the ankle, the widest across the toes, then the round toe)
  if (y < 100) return 140 * Math.sqrt(Math.max(0, 1 - ((100 - y) / 86) ** 2));
  if (y < 250) return 140 - 10 * Math.sin(((y - 100) / 150) * Math.PI / 2);
  if (y < 470) return 130 + 50 * (1 - Math.cos(((y - 250) / 220) * Math.PI)) / 2;
  return 180 * Math.sqrt(Math.max(0, 1 - ((y - 470) / 136) ** 2));
}

/**
 * The outline of the boot's upper seen from above (a path, not filled),
 * grown by d all round, moved by (ox, oy); up to the height `to` only if
 * given (an open line for the seams).
 * @param {CanvasRenderingContext2D} c
 * @param {number} d
 * @param {number} [ox]
 * @param {number} [oy]
 * @param {number} [to]
 */
function bootOutline(c, d, ox = 0, oy = 0, to) {
  const top = 14 - d;
  const end = to ?? 606 + d;
  c.beginPath();
  const pts = [];
  // (the outline grown by d is the upper's, stretched to its own length, so its ends stay round)
  const stretch = 592 / (606 + d - top);
  for (let y = top; y <= end; y += 4) {
    const hw = halfWidthAt(14 + (y - top) * stretch);
    pts.push([y, hw > 0 ? hw + d * Math.min(1, hw / 60) : 0]);
  }
  if (to === undefined) pts.push([end, 0]);
  // the heel: a round end
  c.moveTo(BX + ox, top + oy);
  for (const [y, hw] of pts) c.lineTo(BX + ox + hw, y + oy);
  if (to !== undefined) c.moveTo(BX + ox - pts[pts.length - 1][1], end + oy);
  for (let k = pts.length - 1; k >= 0; k--) c.lineTo(BX + ox - pts[k][1], pts[k][0] + oy);
  if (to === undefined) c.closePath();
}
