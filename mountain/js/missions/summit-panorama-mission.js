/**
 * @file Stop mission "Panorama finală" (Vârful Peleaga, 2509 m): the top of
 * the Retezat, at sunrise. The child looks around from the summit and
 * finds, one after another:
 *
 *   1. Lacul Bucura, down in its cirque: the biggest of the lakes below;
 *   2. Vârful Retezat, whose top looks cut off (hence its name), next to a
 *      pointed peak;
 *   3. far away on the horizon, the Parâng, Bubu's previous hike.
 *
 * Then the summit stamp goes into Bubu's carnet (a touch), and the
 * "Diploma de drumeț" appears, for the whole hike.
 *
 * Touching something else is a gentle mistake, with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { Bujor } from '../hiker/bujor.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 600;
/** The things to find in the view, and the wrong ones near them. */
const SIGHTS = {
  bucura: { x: 420, y: 452, rx: 125, ry: 40, label: 'Lacul Bucura' },
  lia: { x: 230, y: 478, rx: 50, ry: 22, label: '' },
  ana: { x: 640, y: 440, rx: 52, ry: 22, label: '' },
  retezat: { x: 210, y: 250, rx: 120, ry: 130, label: 'Vârful Retezat' },
  pointed: { x: 470, y: 290, rx: 90, ry: 100, label: '' },
  parang: { x: 840, y: 250, rx: 150, ry: 40, label: 'Munții Parâng' },
};
/** What to find, in order: the sight, what Bubu asks, the hints for the wrong ones. */
const STEPS = [
  { id: 'bucura', ask: 'Jos, în căldare, e Lacul Bucura, cel mai mare lac glaciar din România. Atinge-l!', hint: 'Acesta e un lac mai mic. Lacul Bucura e cel mai mare dintre ele.' },
  { id: 'retezat', ask: 'Vârful Retezat are vârful teșit, ca tăiat cu un cuțit: de aici îi vine numele. Unde e?', hint: 'Acesta are vârful ascuțit. Caută vârful care pare tăiat.' },
  { id: 'parang', ask: 'Departe, la orizont, se văd Munții Parâng, unde am fost în drumeția trecută. Unde sunt?', hint: 'Parângul e foarte departe: o creastă albăstruie, la marginea cerului.' },
];

export class SummitPanoramaMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** The sights to find, in a new order every time. */
    this.steps = shuffled(STEPS);
    this.sight = 0;
    /** @type {string[]} sights found */
    this.found = [];
    /** @type {'look' | 'stamp' | 'diploma'} */
    this.stage = 'look';
    this.stageT = 0;
    this.wrong = '';
    this.wrongT = 9;
    this.pressed = 0;
    this.dog = new Bujor();
  }

  begin() {
    this.ctx.hud.setCounter('🏔️', 0, STEPS.length + 1);
    this.say(this.steps[0].ask);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.stage === 'stamp') {
      if (Math.abs(p.x - W / 2) < 300 && Math.abs(p.y - H / 2) < 200) this.press();
      return;
    }
    if (this.stage !== 'look') return;
    const pad = this.px(8);
    // the smaller sights first (a lake inside a peak's box wins)
    const order = ['lia', 'ana', 'bucura', 'parang', 'pointed', 'retezat'];
    const hit = order.find(id => {
      const s = SIGHTS[/** @type {keyof typeof SIGHTS} */ (id)];
      return Math.abs(p.x - s.x) < s.rx + pad && Math.abs(p.y - s.y) < s.ry + pad;
    });
    if (!hit || this.found.includes(hit)) return;
    const step = this.steps[this.sight];
    if (hit !== step.id) {
      this.mistakes += 1;
      this.wrong = hit;
      this.wrongT = 0;
      this.oops();
      this.sayAgain(step.hint);
      return;
    }
    this.found.push(hit);
    this.sound('collect');
    this.sight += 1;
    this.ctx.hud.setCounter('🏔️', this.sight, STEPS.length + 1);
    if (this.sight < STEPS.length) {
      this.say(this.steps[this.sight].ask);
      return;
    }
    this.stage = 'stamp';
    this.stageT = 0;
    this.say('Ai văzut tot! Acum ștampila vârfului: atinge carnetul lui Bubu.');
  }

  /** @private The summit stamp goes into the carnet. */
  press() {
    if (this.pressed > 0) return;
    this.pressed = 0.001;
    this.sound('thud');
    this.ctx.hud.setCounter('🏔️', STEPS.length + 1, STEPS.length + 1);
  }

  /**
   * The whole view; on tall screens, once the carnet opens, a closer look
   * at it, so its writing is big enough.
   */
  layout() {
    super.layout();
    if (this.stage === 'look') return;
    const { stage, hud } = this.ctx;
    const m = 10 / stage.scale;
    const top = stage.toStage(0, Math.max(hud.controlsBottom, hud.cardBottom)).y + m;
    let bottom = stage.viewBottom - m;
    const node = this.bottomPanel;
    if (node?.isConnected && !node.classList.contains('is-leaving')) {
      const r = node.getBoundingClientRect();
      if (r.height) bottom = Math.min(bottom, stage.toStage(0, r.top).y - m);
    }
    const left = stage.viewLeft + m;
    const right = stage.viewRight - m;
    const box = { x0: W / 2 - 300, x1: W / 2 + 300, y0: H / 2 - 210, y1: H / 2 + 170 };
    const k = Math.min((right - left) / (box.x1 - box.x0), (bottom - top) / (box.y1 - box.y0));
    if (k < this.view.k * 1.1) return;
    this.view = { x: (left + right) / 2 - ((box.x0 + box.x1) / 2) * k, y: (top + bottom) / 2 - ((box.y0 + box.y1) / 2) * k, k };
  }

  /** @param {number} dt */
  step(dt) {
    this.stageT += dt;
    this.wrongT += dt;
    this.dog.update(dt, 0, 0);
    if (this.pressed > 0 && this.stage === 'stamp') {
      this.pressed += dt;
      if (this.pressed > 1.4) {
        this.stage = 'diploma';
        this.stageT = 0;
        this.sound('sparkle');
        this.dog.wag();
        this.ctx.world.train.react?.('joy');
        this.sayAgain('Bravo, drumețule! Ai urcat pe cel mai înalt vârf din Munții Retezat.');
        this.finishScene({
          doneText: 'Diploma de drumeț!',
          stars: starsForMistakes(this.mistakes, 2, 0),
          result: this.mistakes === 0 ? 'Ai recunoscut tot de pe vârf, fără nicio greșeală!' : 'Ai urcat pe Vârful Peleaga și ai primit diploma!',
          delay: 4.5,
        });
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const y = (/** @type {number} */ n) => v.y + n * v.k;
    const g = c.createLinearGradient(0, r.top, 0, y(330));
    g.addColorStop(0, '#6aa6e0');
    g.addColorStop(1, '#ffd6a0');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, y(330) - r.top);
    c.fillStyle = '#6f7d72';
    c.fillRect(r.left, y(330), r.right - r.left, r.bottom - y(330));
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the rising sun, over the Parâng
    c.fillStyle = '#ffe08a';
    fillCircle(c, 930, 200, 34);
    // the Parâng, far away: a pale blue crest on the horizon
    c.fillStyle = '#a8b8d8';
    c.beginPath();
    c.moveTo(640, 290);
    for (const [px, py] of [[700, 250], [760, 262], [820, 222], [880, 248], [940, 230], [1000, 262], [3000, 290]]) c.lineTo(px, py);
    c.lineTo(3000, 330);
    c.lineTo(640, 330);
    c.closePath();
    c.fill();
    // the near ridges of the Retezat
    c.fillStyle = '#7d8590';
    c.beginPath();
    c.moveTo(-3000, 400);
    c.lineTo(-3000, 300);
    c.lineTo(60, 330);
    // Vârful Retezat, its top cut off
    c.lineTo(170, 150);
    c.lineTo(250, 145);
    c.lineTo(340, 330);
    // the pointed peak
    c.lineTo(470, 190);
    c.lineTo(560, 330);
    c.lineTo(700, 320);
    c.lineTo(3000, 340);
    c.lineTo(3000, 400);
    c.closePath();
    c.fill();
    c.fillStyle = '#939aa4';
    c.beginPath();
    c.moveTo(170, 150);
    c.lineTo(250, 145);
    c.lineTo(220, 240);
    c.closePath();
    c.fill();
    // the cirque below, and its lakes
    c.fillStyle = '#5f7a5c';
    c.beginPath();
    c.moveTo(-3000, 400);
    c.quadraticCurveTo(450, 330, 3000, 400);
    c.lineTo(3000, 620);
    c.lineTo(-3000, 620);
    c.closePath();
    c.fill();
    for (const id of ['bucura', 'lia', 'ana']) {
      const s = SIGHTS[/** @type {'bucura' | 'lia' | 'ana'} */ (id)];
      const shake = this.wrong === id && this.wrongT < 0.45 ? Math.sin(this.wrongT * 40) * 5 : 0;
      c.fillStyle = '#3b78b0';
      c.beginPath();
      c.ellipse(s.x + shake, s.y, s.rx * 0.9, s.ry * 0.75, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.fillRect(s.x - s.rx * 0.4 + shake, s.y - 3, s.rx * 0.5, 4);
    }
    // the summit rock in front, its cross, Bubu with her hat and Bujor
    c.fillStyle = '#5a5e66';
    c.beginPath();
    c.moveTo(560, 620);
    c.lineTo(700, 520);
    c.lineTo(900, 500);
    c.lineTo(1100, 620);
    c.closePath();
    c.fill();
    c.fillStyle = '#4a3a2c';
    c.fillRect(905, 380, 10, 130);
    c.fillRect(880, 410, 60, 10);
    drawBubu(c, 790, 470, 100, 0);
    c.save();
    c.translate(790, 470);
    drawMountainHat(c, 100);
    c.restore();
    c.save();
    c.translate(680, 560);
    c.scale(-0.4, 0.4);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the names of what was found
    const fs = Math.max(20, this.px(12));
    c.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const id of this.found) {
      const s = SIGHTS[/** @type {keyof typeof SIGHTS} */ (id)];
      const ly = id === 'bucura' ? s.y + s.ry + fs * 0.4 : s.y - s.ry * (id === 'parang' ? 1.5 : 0.95);
      const w = c.measureText(s.label).width + fs;
      fillRoundRect(c, s.x - w / 2, ly - fs * 0.7, w, fs * 1.4, fs * 0.7, 'rgba(255,255,255,0.92)');
      c.fillStyle = '#1f3a24';
      c.fillText(s.label, s.x, ly + fs * 0.05);
    }
    if (this.stage === 'stamp' || this.stage === 'diploma') this.drawCard(c);
  }

  /** @private The carnet with the summit stamp, then the diploma. @param {CanvasRenderingContext2D} c */
  drawCard(c) {
    const diploma = this.stage === 'diploma';
    const w = 560;
    const h = 340;
    const x = W / 2 - w / 2;
    const y = H / 2 - h / 2 - 20;
    fillRoundRect(c, x - 6, y - 6, w + 12, h + 12, 22, diploma ? '#e2b33c' : '#2e6b3c');
    fillRoundRect(c, x, y, w, h, 18, '#fbf6e8');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const big = Math.max(34, this.px(17));
    const small = Math.max(22, this.px(11));
    c.fillStyle = '#2e6b3c';
    c.font = `800 ${big}px "Baloo 2", system-ui, sans-serif`;
    c.fillText(diploma ? 'Diplomă de drumeț' : 'Carnetul lui Bubu', W / 2, y + 44, w - 40);
    c.fillStyle = '#3b3b3b';
    c.font = `700 ${small}px "Baloo 2", system-ui, sans-serif`;
    if (diploma) {
      const lines = ['Bubu și Bujor au urcat', 'pe Vârful Peleaga, 2509 m,', 'cel mai înalt vârf din Munții Retezat.'];
      lines.forEach((l, i) => c.fillText(l, W / 2, y + 110 + i * small * 1.35, w - 40));
    }
    // the stamp: a ring with the peak and its name
    const sx = diploma ? x + w - 90 : W / 2;
    const sy = diploma ? y + h - 80 : y + 190;
    const sr = diploma ? 60 : 90;
    if (this.pressed > 0) {
      const a = Math.min(1, this.pressed * 3);
      c.save();
      c.globalAlpha = a;
      c.translate(sx, sy);
      c.rotate(-0.12);
      c.strokeStyle = '#2b5fb5';
      c.lineWidth = sr * 0.07;
      c.beginPath();
      c.arc(0, 0, sr, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#2b5fb5';
      c.beginPath();
      c.moveTo(-sr * 0.55, sr * 0.15);
      c.lineTo(-sr * 0.1, -sr * 0.45);
      c.lineTo(sr * 0.15, -sr * 0.15);
      c.lineTo(sr * 0.3, -sr * 0.3);
      c.lineTo(sr * 0.6, sr * 0.15);
      c.closePath();
      c.fill();
      c.font = `800 ${sr * 0.22}px "Baloo 2", system-ui, sans-serif`;
      c.fillText('PELEAGA', 0, sr * 0.42);
      c.fillText('2509 m', 0, sr * 0.68);
      c.restore();
    } else {
      // the empty place, waiting
      c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
      c.lineWidth = 6;
      c.setLineDash([14, 10]);
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
    if (diploma) {
      drawBubu(c, x + 90, y + h - 80, 90, 0);
    }
  }
}
