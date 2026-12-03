/**
 * @file Stop mission "Indicatorul de la șa" (Șaua Gruiu): at the saddle
 * the trails part, and a wooden post holds five arrows: where each trail
 * goes, its marking and how long it takes. Bubu asks four questions, one
 * after another, and the child answers each by touching an arrow: the way
 * back to the summit, the shortest trail, the longest one, and at last the
 * way down to Lacul Mândra, which Bubu then takes.
 *
 * A wrong arrow is a gentle mistake, with a hint on what to read on it.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 760;
const H = 640;
const POST = 380;
/** The plates: their side, what is written, the marking, the time in minutes. */
const ARMS = [
  { left: true, name: 'Vf. Parângu Mare', mark: 'band', time: '1 h 15 min', minutes: 75 },
  { left: false, name: 'Lacul Mândra', mark: 'dot', time: '45 min', minutes: 45 },
  { left: true, name: 'Petroșani', mark: 'band', time: '7 h', minutes: 420 },
  { left: false, name: 'Vf. Gruiu', mark: 'triangle', time: '20 min', minutes: 20 },
  { left: false, name: 'Cab. Groapa Seacă', mark: 'dot', time: '3 h 30 min', minutes: 210 },
];
const PLATE_W = 330;
const PLATE_H = 78;
const TOP = 70;
const STEP = 92;
/** The questions: what Bubu asks, the right arrow, a hint after a wrong one. */
const QUESTIONS = [
  { ask: 'Dacă am vrea înapoi pe vârful Parângu Mare, ce săgeată am urma?', right: 0, hint: 'Citește numele scrise pe săgeți.' },
  { ask: 'Care drum e cel mai scurt?', right: 3, hint: 'Uită-te la timpul scris pe fiecare săgeată.' },
  { ask: 'Și care drum e cel mai lung?', right: 2, hint: 'Caută săgeata cu cele mai multe ore.' },
  { ask: 'Bubu merge la Lacul Mândra. Care săgeată ne duce acolo?', right: 1, hint: 'Caută numele lacului pe săgeți.' },
];

export class SignpostMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.q = 0;
    /** @type {{i: number, t: number} | null} */
    this.flashArm = null;
    this.walkT = -1;
    /** Which height on the post each arrow has: a new order every time. */
    this.slots = shuffled(ARMS.map((_, i) => i));
  }

  begin() {
    this.say(QUESTIONS[0].ask);
    this.ctx.hud.setCounter('🪧', 0, QUESTIONS.length);
  }

  /** A plate's box. @param {number} i */
  plate(i) {
    const a = ARMS[i];
    return { x: a.left ? POST - 14 - PLATE_W : POST + 14, y: TOP + this.slots[i] * STEP, w: PLATE_W, h: PLATE_H };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.q >= QUESTIONS.length) return;
    const m = this.px(4);
    const i = ARMS.findIndex((a, k) => {
      const b = this.plate(k);
      return p.x > b.x - m && p.x < b.x + b.w + m && p.y > b.y - m && p.y < b.y + b.h + m;
    });
    if (i < 0) return;
    const q = QUESTIONS[this.q];
    this.flashArm = { i, t: 0, ok: i === q.right };
    if (i !== q.right) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(`Nu e aceea. ${q.hint}`);
      return;
    }
    this.sound('collect');
    this.q += 1;
    this.ctx.hud.setCounter('🪧', this.q, QUESTIONS.length);
    if (this.q < QUESTIONS.length) {
      this.sayAgain(`Da! ${QUESTIONS[this.q].ask}`);
      return;
    }
    this.walkT = 0;
    this.sayAgain('Spre Lacul Mândra, pe punctul roșu. La drum!');
    this.finishScene({
      doneText: 'Bubu a citit indicatorul!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai citit fiecare săgeată fără greș!' : 'Ai găsit drumul spre Lacul Mândra!',
      delay: 2.2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    if (this.flashArm) this.flashArm.t += dt;
    if (this.walkT >= 0) this.walkT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const ground = v.y + 600 * v.k;
    const g = c.createLinearGradient(0, r.top, 0, ground);
    g.addColorStop(0, '#5aa0de');
    g.addColorStop(1, '#d6ecf7');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, ground - r.top);
    // the grassy saddle between two slopes
    c.fillStyle = '#86a86a';
    c.beginPath();
    c.moveTo(r.left, ground - 160 * v.k);
    c.quadraticCurveTo((r.left + r.right) / 2, ground + 40 * v.k, r.right, ground - 200 * v.k);
    c.lineTo(r.right, r.bottom);
    c.lineTo(r.left, r.bottom);
    c.closePath();
    c.fill();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the post
    fillRoundRect(c, POST - 14, TOP - 30, 28, 600 - TOP + 30, 6, '#7a5a3a');
    ARMS.forEach((a, i) => {
      const b = this.plate(i);
      const f = this.flashArm && this.flashArm.i === i && this.flashArm.t < 0.9 ? this.flashArm : null;
      const shake = f && !f.ok ? Math.sin(f.t * 40) * 5 * (1 - f.t / 0.9) : 0;
      const tip = 26;
      // the arrow-shaped plate, pointing its way
      c.fillStyle = f ? (f.ok ? '#c8f0cf' : '#ffd0cc') : '#fbf7ec';
      c.strokeStyle = '#5a4a3a';
      c.lineWidth = 3;
      c.beginPath();
      if (a.left) {
        c.moveTo(b.x + shake, b.y + b.h / 2);
        c.lineTo(b.x + tip + shake, b.y);
        c.lineTo(b.x + b.w + shake, b.y);
        c.lineTo(b.x + b.w + shake, b.y + b.h);
        c.lineTo(b.x + tip + shake, b.y + b.h);
      } else {
        c.moveTo(b.x + shake, b.y);
        c.lineTo(b.x + b.w - tip + shake, b.y);
        c.lineTo(b.x + b.w + shake, b.y + b.h / 2);
        c.lineTo(b.x + b.w - tip + shake, b.y + b.h);
        c.lineTo(b.x + shake, b.y + b.h);
      }
      c.closePath();
      c.fill();
      c.stroke();
      // the marking, the name and the time
      const mx = a.left ? b.x + b.w - 40 : b.x + 40;
      drawMark(c, mx + shake, b.y + b.h / 2, a.mark);
      const tx = a.left ? b.x + tip + 8 : b.x + 76;
      c.fillStyle = '#1f1f1f';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      // as big as the plate allows, never under 13 px on screen
      c.font = `800 ${Math.max(27, this.px(13))}px "Baloo 2", system-ui, sans-serif`;
      c.fillText(a.name, tx + shake, b.y + b.h * 0.33, b.w - tip - 84);
      c.font = `600 ${Math.max(23, this.px(12))}px "Baloo 2", system-ui, sans-serif`;
      c.fillStyle = '#4a4a4a';
      c.fillText(a.time, tx + shake, b.y + b.h * 0.72);
    });
    // Bubu at the foot of the post, setting off down to the right at the end
    const go = Math.max(0, this.walkT);
    const bx = 200 + go * 160;
    const by = 600 - Math.abs(Math.sin(go * 9)) * (go > 0 ? 12 : 0);
    drawBubu(c, bx, by - 60, 120, 0);
    c.save();
    c.translate(bx, by - 60);
    drawMountainHat(c, 120);
    c.restore();
  }
}

/**
 * A trail marking: a white square with a red band, dot or triangle.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {string} mark
 */
function drawMark(c, x, y, mark) {
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#9a9a9a';
  c.lineWidth = 2;
  c.fillRect(x - 24, y - 24, 48, 48);
  c.strokeRect(x - 24, y - 24, 48, 48);
  c.fillStyle = '#d32f2f';
  if (mark === 'band') c.fillRect(x - 24, y - 8, 48, 16);
  else if (mark === 'dot') {
    c.beginPath();
    c.arc(x, y, 13, 0, Math.PI * 2);
    c.fill();
  } else {
    c.beginPath();
    c.moveTo(x, y - 14);
    c.lineTo(x + 15, y + 12);
    c.lineTo(x - 15, y + 12);
    c.closePath();
    c.fill();
  }
}
