/**
 * @file Stop mission "Treptele de travertin" (Cascada Beușnița, the end of
 * the Cheile Nerei hike): the water of the Beușnița carries much dissolved
 * limestone. Where it runs over wet moss, the lime settles on the moss and
 * hardens, year after year, into travertine: so the waterfall builds its
 * own steps. The child builds three: a touch on the ringed place at the
 * edge of the water grows moss there, then the years pass (a hundred at a
 * time, the counter shows them) and the lime grows over it into a step,
 * the water spreading over its lip like a curtain. Then the hike's stamp:
 * a touch presses it into Bubu's carnet, and Tomiță, who came all the way,
 * hides his last hazelnut and says goodbye (how many times the child found
 * him on the way is told, from the trail's secondary mission).
 *
 * Nothing can be wrong here: a touch beside the ringed place only gets a
 * word on where the water runs.
 *
 * Configuration (besides id/title/text): fact, album (the localStorage key
 * where the secondary mission keeps how many times Tomiță was found).
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawSky, fillProfile, waves } from '../gfx/scenery.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** The steps to build, from the pool down: the edge where moss grows, the lip's width. */
const STEPS = [
  { x: 470, y: 380, w: 170 },
  { x: 600, y: 450, w: 190 },
  { x: 740, y: 520, w: 210 },
];
/** Seconds a step takes to grow, once its moss is there. */
const GROW = 2.2;
/** The stamp, and the carnet it is pressed into. */
const STAMP = { x: 170, y: 470 };
const CARNET = { x: 110, y: 300, w: 200, h: 130 };

export class TravertineMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.built = 0;
    /** Seconds since the moss of the step being built grew, or null. */
    this.growT = /** @type {number | null} */ (null);
    this.years = 0;
    /** @type {'steps' | 'stamp' | 'done'} */
    this.part = 'steps';
    this.pressT = 0;
    this.found = 0;
  }

  begin() {
    const key = /** @type {any} */ (this.config).album;
    try {
      const raw = key ? localStorage.getItem(key) : null;
      this.found = raw ? JSON.parse(raw).length || 0 : 0;
    } catch {
      this.found = 0;
    }
    this.say('Apa Beușniței are în ea calcar topit. Atinge locul încercuit, unde curge apa: acolo crește mușchi. Pe mușchiul ud, calcarul se depune an de an.');
    this.ctx.hud.setCounter('💧', 0, STEPS.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part === 'stamp') {
      if (Math.hypot(p.x - STAMP.x, p.y - (STAMP.y - 30)) < 70 + this.px(8)) this.press();
      return;
    }
    if (this.part !== 'steps' || this.growT !== null) return;
    const s = STEPS[this.built];
    if (Math.abs(p.x - s.x) < s.w / 2 + this.px(8) && Math.abs(p.y - s.y) < 46 + this.px(8)) {
      this.growT = 0;
      this.sound('brush');
      this.sayAgain('A crescut mușchi! Apa curge peste el și lasă calcar…');
    } else this.sayAgain('Mușchiul crește doar unde curge apa: în locul încercuit.');
  }

  /** @param {number} dt */
  step(dt) {
    if (this.part === 'done') {
      this.pressT += dt;
      return;
    }
    if (this.part === 'stamp') {
      if (this.pressT > 0) this.pressT += dt;
      return;
    }
    if (this.growT === null) return;
    this.growT += dt;
    this.years = Math.round((this.built + Math.min(1, this.growT / GROW)) * 100);
    if (this.growT < GROW) return;
    this.built += 1;
    this.growT = null;
    this.sound('collect');
    this.ctx.hud.setCounter('💧', this.built, STEPS.length);
    if (this.built < STEPS.length) {
      this.sayAgain(`O treaptă nouă de travertin, după o sută de ani! Apa curge acum mai jos: atinge noul loc încercuit.`);
      return;
    }
    this.part = 'stamp';
    this.sayAgain('Trei trepte, în trei sute de ani! Acum ștampila: atinge-o ca s-o pui în carnetul lui Bubu.');
  }

  /** @private The stamp pressed into the carnet: the end. */
  press() {
    this.part = 'done';
    this.pressT = 0.01;
    this.sound('thud');
    const tomita = this.found > 0
      ? ` Tomiță își ascunde ultima alună și îți face cu coada: l-ai găsit de ${this.found} ori pe drum!`
      : ' Tomiță își ascunde ultima alună și îți face cu coada.';
    this.sayAgain(`Ștampila Cascadei Beușnița e în carnet!${tomita}`);
    this.finishScene({
      doneText: 'Bubu a ajuns la Cascada Beușnița!',
      stars: 3,
      result: 'Ai văzut cum își construiește cascada treptele.',
      delay: 3,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#6f6a3a';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    drawSky(c, L, R, box.top, 160, 'day');
    // old beech forest behind, in its autumn colours
    const hill = waves(120, [[24, 120, 0.4], [10, 50, 2.1]]);
    fillProfile(c, L, R, hill, '#7a6a36');
    for (let row = 0; row < 4; row++) {
      for (let x = L + row * 9, i = 0; x < R; x += 22, i++) {
        c.fillStyle = ['#c8742a', '#d9a531', '#b4532a', '#e0b23c', '#8f9a3a'][(i * 3 + row) % 5];
        c.beginPath();
        c.ellipse(x, hill(x) + row * 24, 16, 14, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // the rock of the main fall, and the fall itself (about 15 m)
    c.fillStyle = '#d8cfb4';
    c.beginPath();
    c.moveTo(250, 380);
    c.lineTo(290, 110);
    c.lineTo(520, 96);
    c.lineTo(560, 380);
    c.closePath();
    c.fill();
    c.fillStyle = '#c4b998';
    c.beginPath();
    c.moveTo(470, 100);
    c.lineTo(520, 96);
    c.lineTo(560, 380);
    c.lineTo(500, 380);
    c.closePath();
    c.fill();
    this.curtain(c, 360, 100, 90, 270);
    // the pool under the fall
    c.fillStyle = '#4fb8b2';
    c.beginPath();
    c.ellipse(420, 382, 170, 26, 0, 0, Math.PI * 2);
    c.fill();
    // the meadow and the stream bed going down to the right
    c.fillStyle = '#9f9752';
    c.fillRect(L, 400, R - L, bottom - 400);
    // the stream running down from the pool, over the places of the steps
    c.strokeStyle = 'rgba(95,192,187,0.9)';
    c.lineWidth = 26;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(440, 390);
    for (const st of STEPS) c.lineTo(st.x, st.y + 6);
    c.lineTo(R, 590);
    c.stroke();
    STEPS.forEach((s, i) => this.drawStep(c, s, i));
    drawAutumnBeech(c, R - 40, 380, 300, 0.1);
    // the carnet and the stamp, once the steps are built
    if (this.part !== 'steps') this.drawStamp(c);
    // Bubu by the water, Tomiță on a stone
    drawBubu(c, 330, 540, 90, Math.sin(t * 1.4) * 0.04);
    c.save();
    c.translate(330, 540);
    drawMountainHat(c, 90);
    c.restore();
    const hide = this.part === 'done' ? Math.min(1, this.pressT / 1.5) : 0;
    drawSquirrel(c, 900 - hide * 40, 560, 90, { t, facing: -1, nut: hide < 0.6, pose: hide > 0.2 && hide < 1 ? 'run' : 'sit', step: (t * 2) % 1 });
    // the years passed, while a step grows
    if (this.growT !== null || this.years) {
      this.font(c, 18, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const text = `${this.years} de ani`;
      const w = c.measureText(text).width + this.px(20);
      fillRoundRect(c, 660 - w / 2, 230, w, this.px(32), this.px(10), 'rgba(255,250,235,0.95)');
      c.fillStyle = '#5a4a2a';
      c.fillText(text, 660, 230 + this.px(16));
    }
  }

  /** A curtain of falling water. @private */
  curtain(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(225,245,250,0.95)');
    g.addColorStop(1, 'rgba(190,230,240,0.8)');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.8)';
    c.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const lx = x + 8 + k * (w - 16) / 5;
      const off = (this.time * 160 + k * 37) % h;
      c.beginPath();
      c.moveTo(lx, y + off);
      c.lineTo(lx, Math.min(y + h, y + off + 30));
      c.stroke();
    }
  }

  /** A travertine step: not yet (only the water running), growing, or built. @private */
  drawStep(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof STEPS[number]} */ s, /** @type {number} */ i) {
    const grown = i < this.built ? 1 : i === this.built && this.growT !== null ? Math.min(1, this.growT / GROW) : 0;
    const left = s.x - s.w / 2;
    // the water running down over this place
    c.fillStyle = 'rgba(95,192,187,0.85)';
    c.beginPath();
    c.ellipse(s.x, s.y + 6, s.w / 2 + 10, 14, 0, 0, Math.PI * 2);
    c.fill();
    if (grown > 0) {
      // the lime ledge rising, cream and porous
      const hgt = 40 * grown;
      fillRoundRect(c, left, s.y - hgt + 8, s.w, hgt + 6, 14, '#e8dfc4');
      c.fillStyle = 'rgba(160,140,100,0.35)';
      for (let k = 0; k < 10; k++) {
        c.beginPath();
        c.arc(left + 12 + k * (s.w - 24) / 9, s.y - hgt * 0.4 + 8 + (k % 2) * 6, 3, 0, Math.PI * 2);
        c.fill();
      }
      // the moss along its edge
      c.fillStyle = '#5f8f3a';
      c.beginPath();
      for (let k = 0; k <= 12; k++) c.arc(left + (k * s.w) / 12, s.y - hgt + 8, 7, 0, Math.PI * 2);
      c.fill();
      // the water spreading over its lip like a curtain
      if (grown > 0.6) this.curtain(c, left + 10, s.y + 10, s.w - 20, 30);
    } else if (i === this.built && this.part === 'steps') {
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.35 * Math.sin(this.time * 5)})`;
      c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.ellipse(s.x, s.y, s.w / 2 + 6, 30, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
  }

  /** The hike's stamp and Bubu's carnet. @private @param {CanvasRenderingContext2D} c */
  drawStamp(c) {
    // the carnet, open
    fillRoundRect(c, CARNET.x + 4, CARNET.y + 6, CARNET.w, CARNET.h, 10, 'rgba(0,0,0,0.2)');
    fillRoundRect(c, CARNET.x, CARNET.y, CARNET.w, CARNET.h, 10, '#2f6e4f');
    fillRoundRect(c, CARNET.x + 8, CARNET.y + 8, CARNET.w - 16, CARNET.h - 16, 6, '#fbf3df');
    c.strokeStyle = '#d8c9a4';
    c.beginPath();
    c.moveTo(CARNET.x + CARNET.w / 2, CARNET.y + 8);
    c.lineTo(CARNET.x + CARNET.w / 2, CARNET.y + CARNET.h - 8);
    c.stroke();
    const pressed = this.part === 'done' && this.pressT > 0.25;
    if (pressed) this.stampMark(c, CARNET.x + CARNET.w * 0.73, CARNET.y + CARNET.h / 2, 1);
    // the stamp: a wooden handle, a rubber foot; it comes down on the carnet
    const f = this.part === 'done' ? Math.min(1, this.pressT * 4) : 0;
    const back = this.part === 'done' && this.pressT > 0.5 ? Math.min(1, (this.pressT - 0.5) * 3) : 0;
    const k = f - back;
    const sx = STAMP.x + (CARNET.x + CARNET.w * 0.73 - STAMP.x) * k;
    const sy = STAMP.y + (CARNET.y + CARNET.h / 2 + 10 - STAMP.y) * k;
    fillRoundRect(c, sx - 34, sy - 22, 68, 20, 6, '#7a2f2f');
    fillRoundRect(c, sx - 14, sy - 76, 28, 56, 12, '#a8743f');
    c.fillStyle = '#c99a5c';
    c.beginPath();
    c.arc(sx, sy - 80, 18, 0, Math.PI * 2);
    c.fill();
    if (this.part === 'stamp') {
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(this.time * 5)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(sx, sy - 40, 66, 0, Math.PI * 2);
      c.stroke();
    }
  }

  /** The mark of the stamp: a ring, the waterfall, the name. @private */
  stampMark(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a) {
    c.save();
    c.globalAlpha *= a;
    c.translate(x, y);
    c.rotate(-0.12);
    c.strokeStyle = '#2b5fa8';
    c.fillStyle = '#2b5fa8';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 42, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 34, 0, Math.PI * 2);
    c.stroke();
    // the waterfall over its steps
    c.fillRect(-6, -22, 12, 22);
    c.fillRect(-14, 0, 28, 4);
    c.fillRect(-20, 8, 40, 4);
    c.font = `800 9px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'center';
    c.fillText('BEUȘNIȚA', 0, 25);
    c.restore();
  }
}
