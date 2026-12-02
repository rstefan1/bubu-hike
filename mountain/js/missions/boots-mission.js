/**
 * @file Stop mission "Bocancii" (Vârful Parângul Mic): before the long
 * crest, Bubu ties her boots well. A big hiking boot, seen from above,
 * with two rows of eyelets; the lace already goes across the lowest pair.
 * The child laces it crosswise: each touch takes the lace to an eyelet,
 * always on the other side and one row higher. An eyelet on the same side,
 * or one that skips a row, is a gentle mistake (the lace would not hold the
 * foot evenly). At the top, a touch on the two ends ties the bow.
 *
 * The rule is never written as numbers on the eyelets: the child sees it
 * from the first crossing and keeps it going.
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
    /** @type {Array<{side: number, row: number}>} the eyelets the lace goes through, in order */
    this.path = [{ side: 0, row: 0 }, { side: 1, row: 0 }];
    /** @type {{side: number, row: number, t: number} | null} the last wrong eyelet */
    this.wrong = null;
    this.tied = false;
    this.tieT = 0;
  }

  begin() {
    this.say('Leagă bocancul! Șiretul trece mereu pe partea cealaltă, cu un rând mai sus.');
    this.ctx.hud.setCounter('🥾', 0, this.rows - 1);
  }

  /** An eyelet's place. @param {number} side 0 left, 1 right @param {number} row */
  eyelet(side, row) {
    const narrow = row * 6;
    return { x: BX + (side ? GAP / 2 - narrow : -GAP / 2 + narrow), y: BOTTOM - row * ROW };
  }

  /** The next eyelet the lace should go to, or null at the top. */
  get wanted() {
    const last = this.path[this.path.length - 1];
    const row = this.path.length - 1;
    return row < this.rows ? { side: 1 - last.side, row } : null;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const want = this.wanted;
    if (!want) {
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
        if (this.path.some(q => q.side === side && q.row === row)) return;
        if (side === want.side && row === want.row) {
          this.path.push({ side, row });
          this.sound('brush');
          this.ctx.hud.setCounter('🥾', this.path.length - 2, this.rows - 1);
          if (!this.wanted) this.sayAgain('Am ajuns sus! Atinge capetele șiretului ca să faci fundă.');
        } else {
          this.mistakes += 1;
          this.wrong = { side, row, t: 0 };
          this.oops();
          this.sayAgain(side !== want.side ? 'Pe partea cealaltă! Așa șiretul se încrucișează.' : 'Câte un rând, de jos în sus, fără să sari peste.');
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
        const want = this.wanted;
        const wrong = this.wrong && this.wrong.side === side && this.wrong.row === row && this.wrong.t < 0.8;
        c.fillStyle = wrong ? '#e53935' : '#c8ccd0';
        fillCircle(c, e.x, e.y, 18);
        c.fillStyle = '#2b2f33';
        fillCircle(c, e.x, e.y, 9);
        if (want && row === 1 && this.path.length === 2) {
          // the first time, the next eyelet glows: the rule is then plain
          if (side === want.side) {
            c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
            c.lineWidth = 6;
            c.beginPath();
            c.arc(e.x, e.y, 28, 0, Math.PI * 2);
            c.stroke();
          }
        }
      }
    }
    // the lace, through the eyelets so far
    c.strokeStyle = '#f2c014';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    this.path.forEach((q, i) => {
      const e = this.eyelet(q.side, q.row);
      if (i) c.lineTo(e.x, e.y);
      else c.moveTo(e.x, e.y);
    });
    c.stroke();
    // the loose end, hanging from the last eyelet, and the bow at the end
    const last = this.path[this.path.length - 1];
    const e = this.eyelet(last.side, last.row);
    if (this.tied) {
      const top = this.eyelet(0, this.rows - 1);
      const k = Math.min(1, this.tieT * 3);
      c.beginPath();
      c.ellipse(BX - 40 * k, top.y - 34, 40 * k, 20 * k, -0.3, 0, Math.PI * 2);
      c.ellipse(BX + 40 * k, top.y - 34, 40 * k, 20 * k, 0.3, 0, Math.PI * 2);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(e.x, e.y);
      c.quadraticCurveTo(e.x + (last.side ? 80 : -80), e.y + 30, e.x + (last.side ? 60 : -60), e.y + 110);
      c.stroke();
      // the other end, from the first eyelet
      const f = this.eyelet(0, 0);
      c.beginPath();
      c.moveTo(f.x, f.y);
      c.quadraticCurveTo(f.x - 70, f.y + 40, f.x - 40, f.y + 120);
      c.stroke();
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
