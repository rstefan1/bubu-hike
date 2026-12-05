/**
 * @file Travel mission "Cât de înalt e fagul?" (Ochiul Beiului → Cascada
 * Beușnița, through the old beech forest): Bubu stops before a huge beech
 * and measures it the foresters' way, with a stick. On a card: the beech,
 * and Bubu holding a stick at arm's length. The nearer she stands, the
 * bigger the tree looks behind the stick. The child drags Bubu back and
 * forth (or touches where she should stand) until the stick covers the
 * tree exactly, from its root to its top. Then the stick is turned flat:
 * where its tip falls on the ground, the tree would reach if it fell; the
 * metre marks along the ground say how far that is, and the child picks
 * the height (12, 24 or 36 m).
 *
 * A wrong height is a gentle mistake; a hint says to count the marks.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

const CARD = { w: 640, h: 420 };
/** The card's ground line, the beech's foot on it, and how high it is drawn. */
const GROUND = 360;
const TREE_X = 540;
const TREE_H = 240;
/** The real height of the beech (m), and card units per metre. */
const METRES = 24;
const PER_M = TREE_H / METRES;
/** Where Bubu can stand (card x), and where the stick covers the tree. */
const NEAR = 120;
const FAR = 440;
/** The stick's length = arm's length, so the right place is the tree's height away from it. */
const RIGHT_X = TREE_X - TREE_H - 10;
/** How close counts as right (card units). */
const TOLERANCE = 14;

export class TreeHeightMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 260, minSpacing: 1500, closeUp: { left: -260, right: 260, top: -330, bottom: 150 } });
    this.icon = '📏';
    /** Bubu's place on the card. */
    this.bx = 200;
    /** @type {'place' | 'turn' | 'pick'} */
    this.part = 'place';
    this.partT = 0;
    this.dragging = false;
    /** @type {{x: number, y: number, k: number} | null} */
    this.view = null;
    this.steps = 0;
    this.endDelay = 1.2;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.steps ?? 0, 2);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.part = 'place';
    this.ctx.hud.announce('Ca pădurarii', 'Trage-o pe Bubu mai aproape sau mai departe, până când bățul acoperă fagul de la rădăcină până în vârf.', this.config.title, 4);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.view || this.part !== 'place') return false;
    const q = this.inCard(p, this.view);
    if (q.x < 0 || q.y < 0 || q.x > CARD.w || q.y > CARD.h) return false;
    this.dragging = true;
    this.moveTo(q.x);
    return true;
  }

  /** @param {import('../../../shared/js/core/input.js').PointerInfo} p */
  pointerMove(p) {
    if (!this.dragging || !this.view || this.part !== 'place') return;
    this.moveTo(this.inCard(p, this.view).x);
  }

  pointerUp() {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.part !== 'place') return;
    if (Math.abs(this.bx - RIGHT_X) <= TOLERANCE) {
      this.bx = RIGHT_X;
      this.part = 'turn';
      this.partT = 0;
      this.steps = 1;
      this.counter();
      this.sound('ding');
      this.ctx.hud.announce('Exact!', 'Bățul acoperă tot fagul. Acum Bubu întoarce bățul culcat: unde ajunge vârful lui, ar ajunge fagul dacă ar cădea.', this.config.title, 3.4);
    } else {
      this.ctx.hud.announce('Încă nu', this.bx < RIGHT_X ? 'Bățul acoperă mai mult decât fagul: Bubu e prea departe. Apropie-o.' : 'Fagul iese de sub băț: Bubu e prea aproape. Dă-o înapoi.', this.config.title, 2.8);
    }
  }

  /** @private @param {number} x */
  moveTo(x) {
    this.bx = Math.max(NEAR, Math.min(FAR, x));
  }

  /** @param {number} dt */
  tick(dt) {
    this.partT += dt;
    if (this.part === 'turn' && this.partT > 2.2) {
      this.part = 'pick';
      this.offer(['12 m', '24 m', '36 m'], i => this.pick(i));
    }
  }

  /** @private @param {number} i */
  pick(i) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    if (i !== 1) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Numără semnele', 'De la fag până la vârful bățului culcat: fiecare semn de pe jos e un metru, și la fiecare 4 metri e un semn mai mare.', this.config.title, 4);
      return;
    }
    this.choices = null;
    this.steps = 2;
    this.counter();
    this.ctx.hud.announce('24 de metri!', 'Fagul e cât un bloc de 8 etaje. Fagii bătrâni din Valea Beiului pot crește și mai înalți.', this.config.title, 3.4);
    this.later(() => this.done(s), 2000);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: 'Ai măsurat un fag fără să te urci în el!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    this.view = null;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(CARD.w, CARD.h);
    this.view = v;
    const per = this.cardPx(v);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, CARD.w, CARD.h, this.config.title, { paper: '#eef4e4' });
    // the ground, its metre marks from the tree's foot (once the stick is turned)
    c.fillStyle = '#8f9a5a';
    c.fillRect(14, GROUND, CARD.w - 28, CARD.h - GROUND - 14);
    drawAutumnBeech(c, TREE_X, GROUND, TREE_H, 0.3);
    if (this.part !== 'place') {
      c.fillStyle = '#3a2a18';
      for (let m = 0; m <= METRES + 4; m++) {
        const x = TREE_X - m * PER_M;
        if (x < 24) break;
        const big = m % 4 === 0;
        c.fillRect(x - 1, GROUND + 2, 2, big ? 16 : 8);
        if (big && m) {
          c.font = cardFont(Math.max(14, 11 * per), 800);
          c.textAlign = 'center';
          c.fillText(`${m}`, x, GROUND + 32);
        }
      }
    }
    // Bubu and her stick at arm's length (as long as her arm): what it hides
    // of the tree is the length between the two sight lines, from her eye
    // over the stick's ends; it hides `d` (her distance) of the tree
    const bubuS = 56;
    const eyeX = this.bx + 10;
    const eyeY = GROUND - bubuS * 0.72;
    drawBubu(c, this.bx, GROUND - bubuS / 2, bubuS, 0);
    const arm = 40;
    const d = TREE_X - eyeX;
    const fit = this.part !== 'place' || Math.abs(this.bx - RIGHT_X) <= TOLERANCE;
    const hides = Math.min(GROUND - 70, d);
    // the stick's ends, on the lines from the eye to the root and to the height it hides
    const at = (/** @type {number} */ ty) => eyeY + ((ty - eyeY) * arm) / d;
    const turn = this.part === 'place' ? 0 : Math.min(1, this.partT / 1.6);
    if (turn === 0) {
      c.strokeStyle = fit ? 'rgba(46,125,50,0.85)' : 'rgba(150,100,50,0.7)';
      c.setLineDash([6, 6]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(eyeX, eyeY);
      c.lineTo(TREE_X, GROUND);
      c.moveTo(eyeX, eyeY);
      c.lineTo(TREE_X, GROUND - hides);
      c.stroke();
      c.setLineDash([]);
      // what the stick hides, marked on the tree
      c.strokeStyle = fit ? '#2e7d32' : '#d32f2f';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(TREE_X + 40, GROUND);
      c.lineTo(TREE_X + 40, GROUND - hides);
      c.moveTo(TREE_X + 30, GROUND - hides);
      c.lineTo(TREE_X + 50, GROUND - hides);
      c.stroke();
    }
    c.strokeStyle = '#7a4f24';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    const sx = eyeX + arm;
    if (turn === 0) {
      c.moveTo(sx, at(GROUND));
      c.lineTo(sx, at(GROUND - hides));
      c.stroke();
    } else {
      // turned flat, it swings down; on the ground, the tree's length laid down
      const len = at(GROUND) - at(GROUND - TREE_H);
      const a = (turn * Math.PI) / 2;
      const base = at(GROUND);
      c.moveTo(sx, base);
      c.lineTo(sx - Math.sin(a) * len, base - Math.cos(a) * len);
      c.stroke();
      c.strokeStyle = 'rgba(211,47,47,0.85)';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(TREE_X, GROUND - 3);
      c.lineTo(TREE_X - TREE_H * turn, GROUND - 3);
      c.stroke();
    }
    if (this.part === 'place') {
      const msg = fit ? 'Bățul acoperă tot fagul!' : d < TREE_H ? 'Bățul acoperă doar o parte din fag' : 'Bățul acoperă mai mult decât fagul';
      drawCardText(c, msg, CARD.w / 2 - 60, 84, 420, per, { size: 22, minPx: 13, color: fit ? '#2e7d32' : '#6b4a2a' });
      // the hint under Bubu: drag her
      fillRoundRect(c, this.bx - 34, GROUND + 12, 68, 24, 10, 'rgba(255,207,63,0.9)');
      c.fillStyle = '#3a2a18';
      c.font = cardFont(Math.max(16, 12 * per), 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('‹  ›', this.bx, GROUND + 24);
    } else if (this.part === 'pick') {
      drawCardText(c, 'Cât de înalt e fagul? Numără metrii!', CARD.w / 2, 84, 560, per, { size: 22, minPx: 13 });
    }
    c.restore();
  }

  /**
   * The big beech by the trail (the one measured), its trunk wide.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    drawAutumnBeech(c, x + 60, y - 4, 900, 0.3);
  }
}
