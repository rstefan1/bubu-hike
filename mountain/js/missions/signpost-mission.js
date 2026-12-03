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

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawButterfly, drawLandscape, drawMeadow, drawMeadowLife, drawStone, fillProfile } from '../gfx/scenery.js';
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
    c.fillStyle = '#86b85a';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the saddle of Gruiu: the high crests on both sides, the meadow dipping between them
    drawLandscape(c, { L, R, top: box.top, horizon: 470, t, alpine: true, sun: [R - 140, Math.max(box.top + 90, -60)], forest: false, meadow: false, butterflies: false });
    const saddle = (/** @type {number} */ x) => 520 - 120 * Math.cos(((x - POST) / Math.max(600, R - L)) * Math.PI * 1.6) + 40;
    fillProfile(c, L, R, x => saddle(x) - 60, '#7aa860');
    drawMeadow(c, L, R, saddle, { colours: ['#a6d36f', '#86bd57', '#5e9a3f'], bottom: Math.max(box.bottom, H) });
    // dwarf pines and stones on the slopes
    for (const [x, s] of [[-120, 1], [60, 0.8], [640, 0.9], [820, 1.1], [-300, 1.2], [1000, 1]]) drawDwarfPine(c, x, saddle(x) + 30, s);
    for (const [x, w, h] of [[300, 60, 30], [470, 44, 22], [560, 30, 16], [120, 40, 20]]) drawStone(c, x, Math.max(600, saddle(x) + 40), w, h, { tone: 'granite', moss: true });
    drawMeadowLife(c, L, R, 580, Math.max(box.bottom, H), t, { count: 50, keep: (x, y) => Math.abs(x - POST) > 40 || y > 640 });
    drawButterfly(c, 560, 560, t, '#ffb300', 80);
    // the post: a squared beam of larch, its grain, a little roof on top, stones round its foot
    const wood = c.createLinearGradient(POST - 16, 0, POST + 16, 0);
    wood.addColorStop(0, '#9a7048');
    wood.addColorStop(0.45, '#7a5432');
    wood.addColorStop(1, '#4e331c');
    fillRoundRect(c, POST - 16, TOP - 30, 32, 600 - TOP + 34, 4, /** @type {any} */ (wood));
    c.strokeStyle = 'rgba(40,20,5,0.3)';
    c.lineWidth = 2;
    for (const dx of [-8, 2, 9]) {
      c.beginPath();
      c.moveTo(POST + dx, TOP - 20);
      for (let y = TOP; y < 600; y += 40) c.lineTo(POST + dx + 2 * Math.sin(y / 30 + dx), y);
      c.stroke();
    }
    c.fillStyle = '#5a3a22';
    c.beginPath();
    c.moveTo(POST - 30, TOP - 26);
    c.lineTo(POST, TOP - 52);
    c.lineTo(POST + 30, TOP - 26);
    c.closePath();
    c.fill();
    for (const [dx, w] of [[-34, 30], [30, 34], [-8, 26], [12, 22]]) drawStone(c, POST + dx, 606, w, w * 0.55, { tone: 'granite' });
    ARMS.forEach((a, i) => {
      const b = this.plate(i);
      const f = this.flashArm && this.flashArm.i === i && this.flashArm.t < 0.9 ? this.flashArm : null;
      const shake = f && !f.ok ? Math.sin(f.t * 40) * 5 * (1 - f.t / 0.9) : 0;
      const tip = 26;
      // the arrow-shaped plate, pointing its way: enamelled metal with a shadow on the post
      const plate = () => {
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
      };
      c.save();
      c.translate(5, 7);
      c.fillStyle = 'rgba(20,30,10,0.3)';
      plate();
      c.fill();
      c.restore();
      const face = c.createLinearGradient(0, b.y, 0, b.y + b.h);
      face.addColorStop(0, f ? (f.ok ? '#d9f7de' : '#ffe0dc') : '#ffffff');
      face.addColorStop(1, f ? (f.ok ? '#a8e4b3' : '#ffb8b0') : '#e9e4d6');
      c.fillStyle = face;
      c.strokeStyle = '#6a5a4a';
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
      // the two bolts holding it to the post
      c.fillStyle = '#8a8f94';
      const bx0 = a.left ? b.x + b.w - 10 : b.x + 10;
      for (const by0 of [b.y + 12, b.y + b.h - 12]) {
        c.beginPath();
        c.arc(bx0 + shake, by0, 4, 0, Math.PI * 2);
        c.fill();
      }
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

/**
 * A dwarf pine (jneapăn): a low, wide bush of dark needles, branches
 * crawling over the ground.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} s
 */
export function drawDwarfPine(c, x, y, s) {
  c.fillStyle = 'rgba(30,50,20,0.25)';
  c.beginPath();
  c.ellipse(x, y + 2, 80 * s, 12 * s, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5a3a22';
  c.fillRect(x - 40 * s, y - 10 * s, 80 * s, 6 * s);
  for (const [dx, dy, r, col] of [[-50, -18, 26, '#1f5530'], [-16, -30, 32, '#245f36'], [24, -24, 30, '#1f5530'], [56, -14, 22, '#245f36'], [-30, -40, 20, '#2f7343'], [10, -46, 22, '#2f7343'], [40, -34, 18, '#3a8550']]) {
    c.fillStyle = /** @type {string} */ (col);
    fillCircle(c, x + /** @type {number} */ (dx) * s, y + /** @type {number} */ (dy) * s, /** @type {number} */ (r) * s);
  }
  c.strokeStyle = 'rgba(150,210,140,0.35)';
  c.lineWidth = 2 * s;
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI * (0.15 + (k / 7) * 0.7);
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 30 * s, y - 20 * s + Math.sin(a) * 20 * s);
    c.lineTo(x + Math.cos(a) * 46 * s, y - 20 * s + Math.sin(a) * 30 * s);
    c.stroke();
  }
}
