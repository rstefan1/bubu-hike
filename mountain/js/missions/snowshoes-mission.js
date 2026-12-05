/**
 * @file Travel mission "Rachetele" (Sfinxul → the plateau): past the Sphinx
 * the snow lies deep and soft, and a boot sinks in it to the knee. Bubu
 * stops and puts on her snowshoes (rachete de zăpadă). On the card, a
 * snowshoe seen from above and Bubu's boot beside it; the child straps it
 * on in three steps, in order, each glowing in turn:
 *
 *   1. the boot onto the snowshoe (its toe over the hinge);
 *   2. the strap over the toes;
 *   3. the strap round the heel.
 *
 * A step out of order is a gentle mistake ("first the boot", "the toes
 * first, then the heel"). Then the card shows the snow cut open: a boot's
 * print, deep, beside a snowshoe's, shallow; and asks why the snowshoe
 * does not sink (it spreads the weight over a bigger surface).
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { cardFont, drawCard, drawCardText } from './kit/card.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The card (design units). */
const W = 640;
const H = 536;
/** The snowshoe seen from above: its middle and half sizes. */
const SHOE = { x: 220, y: 262, rx: 84, ry: 160 };
/** Where the boot waits, beside the snowshoe. */
const BOOT_AT = { x: 470, y: 262 };
/** The two straps, across the snowshoe. */
const TOE = { y: 214 };
const HEEL = { y: 312 };
/** The steps, in order: what to touch, what Bubu says if another is touched first. */
const STEPS = ['boot', 'toe', 'heel'];
/** The answers to "why does it not sink?", the right one first in this list. */
const WHY = [
  'E mai mare',
  'E mai ușoară',
  'Zăpada e mai tare',
];

export class SnowshoesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 260, closeUp: null });
    this.icon = '🥾';
    /** How many steps are done. */
    this.stepNo = 0;
    /** Seconds since the last step (the boot slides, a strap tightens). */
    this.stepT = 0;
    /** @type {'strap' | 'why' | 'done'} */
    this.part = 'strap';
    this.endDelay = 1.4;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, Math.min(this.stepNo, STEPS.length), STEPS.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.sound('snowStep');
    this.ctx.hud.announce('Zăpadă mare!', 'Aici zăpada e adâncă și moale. Bubu își pune rachetele, ca să nu se afunde.', this.config.title, 4.5);
  }

  /** @param {{x: number, y: number}} p */
  tapAny(p) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.part !== 'strap') return false;
    const q = this.inCard(p, this.cardView(W, H));
    /** @type {string | null} */
    let hit = null;
    if (this.stepNo === 0 && Math.abs(q.x - BOOT_AT.x) < 90 && Math.abs(q.y - BOOT_AT.y) < 150) hit = 'boot';
    else if (Math.abs(q.x - SHOE.x) < SHOE.rx + 40) {
      if (Math.abs(q.y - TOE.y) < 40) hit = 'toe';
      else if (Math.abs(q.y - HEEL.y) < 40) hit = 'heel';
    }
    if (!hit) return false;
    this.place(s, hit);
    return true;
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {string} hit */
  place(spot, hit) {
    const want = STEPS[this.stepNo];
    if (hit !== want) {
      this.mistakes += 1;
      this.oops();
      const text = want === 'boot'
        ? 'Mai întâi pune bocancul pe rachetă, apoi strângi curelele.'
        : want === 'toe'
          ? 'Întâi cureaua din față, peste degete: ea ține bocancul pe rachetă.'
          : 'Acum cureaua de la călcâi, ca să nu iasă piciorul din rachetă.';
      this.ctx.hud.announce('Nu încă', text, this.config.title, 4);
      return;
    }
    this.stepNo += 1;
    this.stepT = 0;
    this.sound(hit === 'boot' ? 'thud' : 'click');
    this.counter();
    if (this.stepNo < STEPS.length) return;
    this.later(() => {
      if (spot.state !== 'here') return;
      this.part = 'why';
      this.ctx.hud.announce('Gata, rachetele!', 'Uite urmele în zăpadă. De ce nu se afundă racheta: pentru că e mai mare, mai ușoară, sau zăpada e mai tare?', this.config.title, 4);
      this.offer(WHY, i => this.answer(spot, i));
    }, 900);
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here' || this.part !== 'why') return;
    if (i !== 0) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Mai gândește-te', i === 1
        ? 'Bubu cântărește la fel cu sau fără rachete. Uită-te cât de mare e racheta față de talpă.'
        : 'E aceeași zăpadă moale. Diferența e cât de mare e locul pe care calci.', this.config.title, 4.5);
      return;
    }
    this.choices = null;
    this.part = 'done';
    this.sound('success');
    this.ctx.hud.announce('Corect!', 'Racheta e mare: greutatea lui Bubu se împarte pe tot locul ei, așa că apasă mai puțin zăpada.', this.config.title, 3.5);
    this.ctx.world.train.react('joy');
    this.later(() => this.done(spot), 2200);
  }

  /** @param {number} dt */
  tick(dt) {
    this.stepT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai pus rachetele ca un drumeț de iarnă!' : 'Bubu merge pe zăpadă fără să se afunde!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const v = this.cardView(W, H);
    c.save();
    c.translate(v.x, v.y);
    c.scale(v.k, v.k);
    drawCard(c, W, H, 'Rachetele lui Bubu');
    if (this.part === 'strap') this.drawStrapping(c);
    else this.drawPrints(c);
    const text = this.part !== 'strap'
      ? 'Bocancul se afundă adânc. Racheta rămâne aproape de suprafață.'
      : ['Atinge bocancul, ca să-l pui pe rachetă.', 'Strânge cureaua din față, peste degete.', 'Strânge cureaua de la călcâi.', 'Gata!'][this.stepNo];
    drawCardText(c, text, W / 2, H - 46, W - 40, this.cardPx(v));
    if (this.part === 'strap' && this.stepNo < STEPS.length) {
      const at = this.stepNo === 0 ? { x: BOOT_AT.x, y: BOOT_AT.y - 150 } : { x: SHOE.x + 160, y: this.stepNo === 1 ? TOE.y : HEEL.y };
      const label = this.stepNo === 0 ? 'Atinge bocancul' : 'Atinge cureaua';
      drawHintPill(c, this.ctx.stage, at.x, at.y + Math.sin(this.time * 4) * 4, label, { size: 1 / v.k });
    }
    c.restore();
  }

  /** The snowshoe from above, the boot and the straps. @private @param {CanvasRenderingContext2D} c */
  drawStrapping(c) {
    const { x, y, rx, ry } = SHOE;
    // the snowshoe: an oval frame, the deck stretched over it, the claws under the hinge
    c.fillStyle = '#d7e3ee';
    c.fillRect(30, 70, W - 60, H - 176);
    c.fillStyle = '#2f6fb0';
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#4a8fd0';
    c.beginPath();
    c.ellipse(x, y, rx - 12, ry - 12, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.25)';
    c.lineWidth = 3;
    c.beginPath();
    for (let k = -3; k <= 3; k++) {
      c.moveTo(x + k * 22, y - ry + 30);
      c.lineTo(x + k * 22, y + ry - 30);
    }
    c.stroke();
    c.fillStyle = '#9aa3ad';
    c.fillRect(x - 50, TOE.y - 26, 100, 10);
    // the boot: beside the snowshoe, then sliding onto it
    const slide = this.stepNo === 0 ? 0 : Math.min(1, this.stepT / 0.5);
    const bx = this.stepNo === 0 ? BOOT_AT.x : BOOT_AT.x + (x - BOOT_AT.x) * slide;
    const by = BOOT_AT.y + 8;
    if (this.stepNo === 0) this.glowBox(c, bx - 62, by - 124, 124, 248);
    c.save();
    c.translate(bx, by);
    c.scale(0.86, 0.86);
    drawBootFromAbove(c, 0, 0);
    c.restore();
    // the straps: loose (open, hanging to the side) or tight across the boot
    for (const [i, sy] of [[1, TOE.y], [2, HEEL.y]]) {
      const now = this.stepNo === i;
      if (now) this.glowBox(c, x - rx - 10, sy - 24, rx * 2 + 20, 48);
      if (this.stepNo > i) {
        fillRoundRect(c, x - rx + 6, sy - 12, rx * 2 - 12, 24, 8, '#2b2b2b');
        fillRoundRect(c, x + rx - 30, sy - 14, 22, 28, 5, '#c9ced4');
      } else {
        fillRoundRect(c, x - rx + 6, sy - 12, 40, 24, 8, '#2b2b2b');
        fillRoundRect(c, x + rx - 46, sy - 12, 40, 24, 8, '#2b2b2b');
      }
    }
  }

  /** A soft glow round what is to be touched next. @private */
  glowBox(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) {
    c.strokeStyle = `rgba(255,207,63,${0.55 + 0.35 * Math.sin(this.time * 5)})`;
    c.lineWidth = 6;
    c.beginPath();
    c.roundRect(x, y, w, h, 16);
    c.stroke();
  }

  /** The snow cut open: the boot's deep print, the snowshoe's shallow one. @private @param {CanvasRenderingContext2D} c */
  drawPrints(c) {
    const top = 170;
    const bottom = H - 106;
    c.fillStyle = '#cfe2f5';
    c.fillRect(30, 70, W - 60, top - 70);
    // the snow, layered, cut open
    c.fillStyle = '#f4f8fd';
    c.fillRect(30, top, W - 60, bottom - top);
    c.strokeStyle = 'rgba(160,185,215,0.5)';
    c.lineWidth = 2;
    c.beginPath();
    for (let yy = top + 40; yy < bottom; yy += 44) {
      c.moveTo(30, yy);
      c.lineTo(W - 30, yy);
    }
    c.stroke();
    const sink = Math.min(1, this.stepT / 0.8);
    // left: the boot, sunk deep
    const bx = 180;
    const deep = 170 * sink;
    c.fillStyle = '#dbe6f2';
    c.fillRect(bx - 34, top, 68, deep);
    drawBootSide(c, bx, top + deep);
    c.fillStyle = '#5b4a3a';
    c.fillRect(bx - 16, 118, 32, top + deep - 158);
    // right: the snowshoe, barely in
    const sx = 450;
    const shallow = 30 * sink;
    c.fillStyle = '#dbe6f2';
    c.fillRect(sx - 120, top, 240, shallow);
    fillRoundRect(c, sx - 120, top + shallow - 8, 240, 12, 6, '#2f6fb0');
    drawBootSide(c, sx, top + shallow - 8);
    c.fillStyle = '#5b4a3a';
    c.fillRect(sx - 16, 118, 32, top + shallow - 166);
    // the depths written beside them
    c.font = cardFont(22);
    c.fillStyle = '#2f4a5a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Fără rachete', bx, 98);
    c.fillText('Cu rachete', sx, 98);
    if (sink >= 1) {
      c.fillStyle = '#c62828';
      c.fillText('adânc', bx + 74, top + deep / 2);
      c.fillText('puțin', sx, top + shallow + 34);
    }
  }
}

/**
 * A hiking boot seen from above, the toe up.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawBootFromAbove(c, x, y) {
  c.fillStyle = '#6b4226';
  c.beginPath();
  c.moveTo(x, y - 120);
  c.bezierCurveTo(x + 48, y - 120, x + 52, y - 40, x + 44, y + 20);
  c.bezierCurveTo(x + 40, y + 90, x + 34, y + 120, x, y + 122);
  c.bezierCurveTo(x - 34, y + 120, x - 40, y + 90, x - 44, y + 20);
  c.bezierCurveTo(x - 52, y - 40, x - 48, y - 120, x, y - 120);
  c.fill();
  // the laces and the top of the shaft
  c.fillStyle = '#4a2c18';
  c.beginPath();
  c.ellipse(x, y + 60, 30, 40, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#e8c070';
  c.lineWidth = 3;
  c.beginPath();
  for (let k = 0; k < 5; k++) {
    c.moveTo(x - 14, y - 50 + k * 16);
    c.lineTo(x + 14, y - 42 + k * 16);
  }
  c.stroke();
}

/**
 * A boot seen from the side, its sole at `y`, the toe to the left.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 */
function drawBootSide(c, x, y) {
  fillRoundRect(c, x - 40, y - 12, 74, 12, 4, '#2b2b2b');
  c.fillStyle = '#6b4226';
  c.beginPath();
  c.moveTo(x - 38, y - 12);
  c.quadraticCurveTo(x - 40, y - 36, x - 14, y - 40);
  c.lineTo(x - 16, y - 80);
  c.lineTo(x + 18, y - 80);
  c.lineTo(x + 32, y - 12);
  c.closePath();
  c.fill();
}
