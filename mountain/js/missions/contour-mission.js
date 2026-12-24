/**
 * @file Stop mission "Macheta muntelui" (Durău, at the start of the spring
 * hike): in the park's visitor centre a model of the mountain, built of
 * sheets of cardboard, lies on a table. The edge of every sheet is a line,
 * like those on hiking maps (curbe de nivel). Under it stands the same
 * mountain seen from the side, so the child sees what the lines mean:
 * where they are crowded the climb is steep, where they are far apart it is
 * gentle. A thread goes from each marked place of the model down to the
 * same place of the side view.
 *
 *   1. Two places: where is the climb steeper? (the lines crowd there);
 *   2. two more: where is it almost flat, good for a rest?
 *
 * Bubu then walks to the right place on the side view. A wrong choice is a
 * gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 680;
/** On a phone held upright only the model is shown, moved left. */
const TALL = { w: 800, dx: -100 };
/** The board the model is glued on. */
const BOARD = { x: 125, y: 70, w: 750, h: 300 };
/** The sheets: where each begins on the left and ends on the right, from the lowest up. */
const LEFT = [160, 226, 290, 350, 500, 556, 612, 664];
const RIGHT = [862, 846, 830, 814, 799, 785, 771, 757];
const MIDDLE = 226;
/** The side view: its ground and the height of a sheet. */
const SIDE = { ground: 640, step: 25 };
/** The colours of the sheets, from the valley up. */
const SHEETS = ['#a7d388', '#94c777', '#b4cf74', '#cfd083', '#dcc284', '#d0a673', '#bb8a60', '#e4ded2'];

/** The questions: the two places (x on the model), the right one, the words. */
const QUESTIONS = [
  {
    places: [{ name: 'A', x: 258 }, { name: 'B', x: 822 }], right: 1,
    ask: 'Liniile arată cum urcă muntele. Unde urci mai greu, la A sau la B?',
    hint: 'Aici liniile sunt rare și urci ușor. Caută locul cu linii înghesuite.',
    yes: 'Da! La B liniile sunt înghesuite: urcușul e aproape ca un perete.',
  },
  {
    places: [{ name: 'C', x: 638 }, { name: 'D', x: 425 }], right: 1,
    ask: 'Bubu vrea un popas pe loc drept. Unde se oprește, la C sau la D?',
    hint: 'Aici liniile sunt dese, deci urci. Caută locul unde liniile sunt departe una de alta.',
    yes: 'Exact! La D liniile sunt departe una de alta: e aproape drept.',
  },
];

/** The height of the mountain (in sheets) at a place across it. @param {number} x */
function heightAt(x) {
  const n = LEFT.length - 1;
  if (x <= LEFT[0] || x >= RIGHT[0]) return 0;
  if (x < LEFT[n]) {
    const k = LEFT.findIndex(v => v > x) - 1;
    return k + (x - LEFT[k]) / (LEFT[k + 1] - LEFT[k]);
  }
  if (x <= RIGHT[n]) return n + 0.5 * Math.sin(((x - LEFT[n]) / (RIGHT[n] - LEFT[n])) * Math.PI);
  const k = RIGHT.findIndex(v => v < x) - 1;
  return k + (RIGHT[k] - x) / (RIGHT[k] - RIGHT[k + 1]);
}
const sideY = (/** @type {number} */ x) => SIDE.ground - heightAt(x) * SIDE.step;

export class ContourMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.q = 0;
    /** Bubu on the side view: where she is and where she goes. */
    this.x = 190;
    this.to = 190;
    /** Seconds since the last right answer, or -1. */
    this.rightT = -1;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 0.95;
    this.W = this.tall ? TALL.w : W;
    super.layout();
  }

  /** How far the scene is moved. */
  get dx() {
    return this.tall ? TALL.dx : 0;
  }

  begin() {
    this.ctx.hud.setCounter('⛰', 0, QUESTIONS.length);
    this.say(QUESTIONS[0].ask);
  }

  /** @override */
  guide() {
    const q = QUESTIONS[this.q];
    if (!q) return null;
    const [a, b] = q.places;
    return { id: `q${this.q}`, x: (a.x + b.x) / 2 + this.dx, y: MIDDLE - 40, text: `Atinge ${a.name} sau ${b.name}` };
  }

  /** @override */
  solution() {
    const q = QUESTIONS[this.q];
    if (!q) return null;
    const p = q.places[q.right];
    return { x: p.x + this.dx, y: MIDDLE - 44, text: this.q ? 'Linii rare' : 'Linii dese', ring: { x: p.x + this.dx, y: MIDDLE, rx: 44 } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const q = QUESTIONS[this.q];
    if (!q) return;
    const x = p.x - this.dx;
    const m = 46 + this.px(10);
    const i = q.places.findIndex(pl => Math.abs(x - pl.x) < m && (Math.abs(p.y - MIDDLE) < m || Math.abs(p.y - sideY(pl.x)) < m));
    if (i < 0) return;
    if (i !== q.right) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(q.hint);
      return;
    }
    this.sound('success');
    this.to = q.places[i].x;
    this.rightT = 0;
    this.locked = true;
    this.sayAgain(q.yes);
    this.ctx.hud.setCounter('⛰', this.q + 1, QUESTIONS.length);
    this.later(() => {
      this.rightT = -1;
      this.q += 1;
      if (this.q < QUESTIONS.length) {
        this.locked = false;
        this.sayAgain(QUESTIONS[this.q].ask);
        return;
      }
      this.sayAgain('Știi să citești muntele! Pe drum, caută florile și fluturii primăverii.');
      this.finishScene({
        doneText: 'Ai citit macheta muntelui!',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Citești liniile ca un drumeț adevărat!' : 'Acum știi: linii dese, urcuș greu!',
        delay: 3.4,
      });
    }, 3400);
  }

  /** @param {number} dt */
  step(dt) {
    if (this.rightT >= 0) this.rightT += dt;
    const go = this.to - this.x;
    this.x += Math.sign(go) * Math.min(Math.abs(go), dt * 300);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#6f4425';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const v = this.visible();
    const L = v.left - this.dx - 10;
    const R = v.right - this.dx + 10;
    c.save();
    c.translate(this.dx, 0);
    this.drawTable(c, L, R, v.top - 10, v.bottom + 10);
    this.drawModel(c);
    this.drawSide(c);
    if (this.q < QUESTIONS.length) this.drawPlaces(c);
    this.drawWalker(c);
    c.restore();
  }

  /** The table top seen from above: planks, the light of a window, things left on it. @private */
  drawTable(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ top, /** @type {number} */ bottom) {
    const g = c.createLinearGradient(L, top, R, bottom);
    g.addColorStop(0, '#c98f56');
    g.addColorStop(0.5, '#b27843');
    g.addColorStop(1, '#8d5a30');
    c.fillStyle = g;
    c.fillRect(L, top, R - L, bottom - top);
    c.strokeStyle = 'rgba(70,38,14,0.35)';
    c.lineWidth = 3;
    c.beginPath();
    for (let y = -260, i = 0; y < bottom; y += 118, i++) {
      c.moveTo(L, y);
      c.lineTo(R, y);
      for (let x = L + ((i * 271) % 430); x < R; x += 430) {
        c.moveTo(x, y);
        c.lineTo(x, y + 118);
      }
    }
    c.stroke();
    c.strokeStyle = 'rgba(90,50,20,0.16)';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < 26; i++) {
      const x = L + ((i * 0.618) % 1) * (R - L);
      const y = -240 + i * 41;
      c.moveTo(x, y);
      c.bezierCurveTo(x + 60, y - 7, x + 120, y + 8, x + 210, y);
    }
    c.stroke();
    // the light of the window, across the table
    c.fillStyle = 'rgba(255,240,200,0.16)';
    for (const x of [L + 40, L + 330]) {
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x + 210, top);
      c.lineTo(x + 520, bottom);
      c.lineTo(x + 310, bottom);
      c.closePath();
      c.fill();
    }
  }

  /** The model from above: sheet on sheet, each with its cut edge and its shadow. @private */
  drawModel(/** @type {CanvasRenderingContext2D} */ c) {
    const { x, y, w, h } = BOARD;
    fillRoundRect(c, x - 14, y - 6, w + 40, h + 34, 18, 'rgba(50,25,8,0.35)');
    fillRoundRect(c, x - 18, y - 18, w + 36, h + 36, 16, '#7a4a26');
    fillRoundRect(c, x - 12, y - 14, w + 24, h + 26, 12, '#9c6436');
    fillRoundRect(c, x, y, w, h, 6, '#d5e8bd');
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    // the valley: a brook and small woods round the mountain
    c.strokeStyle = '#6db4d8';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 10, y + 210);
    c.quadraticCurveTo(x + 40, y + 260, x + 130, y + h - 22);
    c.quadraticCurveTo(x + 210, y + h, x + 260, y + h + 20);
    c.stroke();
    const sheet = (/** @type {number} */ k, /** @type {number} */ grow = 0) => {
      const rx = (RIGHT[k] - LEFT[k]) / 2 + grow;
      const ry = 134 - k * 14.5 + grow * 0.7;
      const cx = (LEFT[k] + RIGHT[k]) / 2;
      c.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        // (the outline wanders like a real mountain's, but not at its two ends, which match the side view)
        const wob = 1 + 0.06 * Math.sin(a) * Math.sin(a * 3 + k * 0.35) + 0.03 * Math.sin(a) * Math.sin(a * 7 + 1);
        const px = cx + Math.cos(a) * rx * (1 + (wob - 1) * 0.4);
        const py = MIDDLE + Math.sin(a) * ry * wob;
        if (i) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.closePath();
    };
    for (let k = 0; k < SHEETS.length; k++) {
      c.save();
      c.translate(4, 9);
      sheet(k, 2);
      c.fillStyle = 'rgba(50,40,10,0.22)';
      c.fill();
      c.restore();
      c.save();
      c.translate(0, 4);
      sheet(k);
      c.fillStyle = '#8c6236';
      c.fill();
      c.restore();
      sheet(k);
      c.fillStyle = SHEETS[k];
      c.fill();
      c.strokeStyle = '#6d4a24';
      c.lineWidth = 2.6;
      c.stroke();
    }
    // woods on the low sheets, snow left near the top
    for (const [tx, ty, s] of [[205, 170, 12], [222, 292, 13], [262, 300, 11], [330, 118, 11], [352, 336, 13], [384, 330, 11], [470, 344, 12], [560, 110, 11], [640, 338, 12], [150, 120, 12], [172, 106, 11], [840, 345, 13], [812, 356, 11]]) {
      c.fillStyle = 'rgba(40,60,20,0.25)';
      fillCircle(c, tx + 3, ty + 4, s);
      c.fillStyle = '#2f7a45';
      fillCircle(c, tx, ty, s);
      c.fillStyle = '#4a9a5a';
      fillCircle(c, tx - 3, ty - 3, s * 0.55);
    }
    c.restore();
    this.tag(c, 700, 156, 'Vârf');
  }

  /** The same mountain, seen from the side, cut from the same sheets. @private */
  drawSide(/** @type {CanvasRenderingContext2D} */ c) {
    const { ground, step } = SIDE;
    const n = SHEETS.length;
    fillRoundRect(c, 116, ground - n * step - 44, 786, n * step + 78, 14, 'rgba(50,25,8,0.3)');
    fillRoundRect(c, 110, ground - n * step - 52, 780, n * step + 78, 14, '#fff8e6');
    c.save();
    c.beginPath();
    c.rect(118, ground - n * step - 46, 764, n * step + 66);
    c.clip();
    const sky = c.createLinearGradient(0, ground - n * step - 40, 0, ground);
    sky.addColorStop(0, '#cfe8f8');
    sky.addColorStop(1, '#fdf6e0');
    c.fillStyle = sky;
    c.fillRect(118, ground - n * step - 46, 764, n * step + 66);
    const outline = () => {
      c.beginPath();
      c.moveTo(118, ground + 30);
      c.lineTo(118, ground);
      for (let x = LEFT[0]; x <= RIGHT[0]; x += 4) c.lineTo(x, sideY(x));
      c.lineTo(882, ground);
      c.lineTo(882, ground + 30);
      c.closePath();
    };
    c.save();
    outline();
    c.clip();
    for (let k = 0; k < n; k++) {
      c.fillStyle = SHEETS[k];
      c.fillRect(110, ground - (k + 1) * step, 790, step + 1);
      c.fillStyle = 'rgba(109,74,36,0.55)';
      c.fillRect(110, ground - k * step - 1, 790, 2.4);
    }
    c.fillStyle = '#a7d388';
    c.fillRect(110, ground, 790, 40);
    c.restore();
    outline();
    c.strokeStyle = '#6d4a24';
    c.lineWidth = 5;
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
    this.tag(c, 210, ground - n * step - 22, 'Văzut din lateral');
  }

  /** The marked places, on the model and on the side view, with a thread between them. @private */
  drawPlaces(/** @type {CanvasRenderingContext2D} */ c) {
    const q = QUESTIONS[this.q];
    q.places.forEach((pl, i) => {
      const y = sideY(pl.x);
      const good = this.rightT >= 0 && i === q.right;
      if (this.rightT >= 0 && !good) return;
      c.strokeStyle = good ? '#2e9d57' : '#1f5fbf';
      c.lineWidth = 4;
      c.setLineDash([9, 8]);
      c.beginPath();
      c.moveTo(pl.x, MIDDLE);
      c.lineTo(pl.x, y);
      c.stroke();
      c.setLineDash([]);
      const r = Math.max(24, this.px(16)) + (good ? 5 * Math.abs(Math.sin(this.rightT * 4)) : 0);
      for (const [py, size] of [[MIDDLE, r], [y, r * 0.5]]) {
        c.fillStyle = good ? '#2e9d57' : '#1f5fbf';
        fillCircle(c, pl.x, py, size + 4);
        c.fillStyle = '#ffffff';
        fillCircle(c, pl.x, py, size);
      }
      this.font(c, 21);
      c.fillStyle = good ? '#1f7a40' : '#1f5fbf';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pl.name, pl.x, MIDDLE + this.px(1));
    });
  }

  /** Bubu walking over the side view, leaning with the slope. @private */
  drawWalker(/** @type {CanvasRenderingContext2D} */ c) {
    const s = 58;
    const slope = Math.atan2(sideY(this.x + 6) - sideY(this.x - 6), 12);
    const walking = Math.abs(this.to - this.x) > 1;
    c.save();
    c.translate(this.x, sideY(this.x) + 3 - (walking ? Math.abs(Math.sin(this.time * 11)) * 5 : 0));
    c.rotate(Math.max(-0.5, Math.min(0.5, slope)));
    drawBubu(c, 0, 0, s, walking ? 0 : Math.sin(this.time * 1.4) * 0.04);
    drawMountainHat(c, s);
    c.restore();
  }

  /** A name on a light label. @private */
  tag(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ text) {
    this.font(c, 15);
    const w = c.measureText(text).width + this.px(16);
    x = Math.max(x, 122 + w / 2);
    fillRoundRect(c, x - w / 2, y - this.px(12), w, this.px(24), this.px(8), 'rgba(255,250,235,0.95)');
    c.fillStyle = '#5a3216';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + this.px(1));
  }
}
