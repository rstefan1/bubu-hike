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
    c.fillStyle = '#8fb46e';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
    c.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i++) c.fillRect(r.left + ((i * 211) % (r.right - r.left)), r.top + ((i * 137) % (r.bottom - r.top)), 6, 18);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the boot, seen from above: the sole's edge, the leather, the tongue
    c.fillStyle = '#3b2b20';
    c.beginPath();
    c.ellipse(BX, 360, 200, 270, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#8a5a34';
    c.beginPath();
    c.moveTo(BX - 170, 600);
    c.quadraticCurveTo(BX - 190, 240, BX - 120, 70);
    c.lineTo(BX + 120, 70);
    c.quadraticCurveTo(BX + 190, 240, BX + 170, 600);
    c.closePath();
    c.fill();
    fillRoundRect(c, BX - 55, 40, 110, 520, 40, '#a8743f');
    // the red collar at the top
    fillRoundRect(c, BX - 135, 50, 270, 46, 20, '#b23a2a');
    // the eyelets
    for (let row = 0; row < this.rows; row++) {
      for (let side = 0; side < 2; side++) {
        const e = this.eyelet(side, row);
        const wrong = this.wrong && this.wrong.side === side && this.wrong.row === row && this.wrong.t < 0.8;
        c.fillStyle = wrong ? '#e53935' : '#c8ccd0';
        fillCircle(c, e.x, e.y, 18);
        c.fillStyle = '#2b2f33';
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
      for (const [colour, width] of [['#a87f0a', 14], ['#f2c014', 9]]) {
        c.strokeStyle = /** @type {string} */ (colour);
        c.lineWidth = /** @type {number} */ (width);
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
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
    c.fillStyle = '#7f858b';
    c.beginPath();
    c.ellipse(170, 560, 120, 50, 0, Math.PI, 0);
    c.fill();
    drawBubu(c, 170, 470, 160, Math.sin(this.time * 1.5) * 0.05);
    c.save();
    c.translate(170, 470);
    drawMountainHat(c, 160);
    c.restore();
  }
}
