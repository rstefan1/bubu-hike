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
import { drawBirds, drawCrest, drawDriftingClouds, drawHaze, drawLake, drawSky, drawSoftCloud, drawSun } from '../gfx/scenery.js';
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
  { id: 'retezat', ask: 'Aproape de noi, în stânga, e Vârful Retezat: un munte mare de piatră, cu vârful teșit, ca tăiat cu un cuțit. De aici îi vine numele. Atinge-l!', hint: 'Vârful Retezat e muntele mare de piatră din stânga, cu vârful drept, ca tăiat.' },
  { id: 'parang', ask: 'Foarte departe, în dreapta, sub soarele care răsare, se vede o creastă albăstruie, pierdută în ceață: Munții Parâng, unde am fost în drumeția trecută. Atinge-i!', hint: 'Parângul nu e aproape: e creasta albăstruie de departe, din dreapta, de sub soare.' },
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
      this.sayAgain(`${step.hint} Ți l-am arătat cu galben.`);
      return;
    }
    this.wrong = '';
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
    const { left, right, top, bottom } = this.freeArea();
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
    c.fillStyle = '#5f7a5c';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the morning sky, the sun rising over the Parâng, a few birds
    drawSky(c, L, R, box.top, 330, 'morning');
    drawSun(c, 930, 200, 34, '#ffe08a');
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 90, tone: '#fff6ea' });
    drawBirds(c, L, R, Math.max(box.top + 60, 60), t, 3);
    // the Parâng, far away: a pale blue crest on the horizon, in the haze
    c.fillStyle = '#a9b8d6';
    c.beginPath();
    c.moveTo(640, 290);
    for (const [px, py] of [[700, 250], [760, 262], [820, 222], [880, 248], [940, 230], [1000, 262], [1100, 240], [1200, 266], [R, 280]]) c.lineTo(px, py);
    c.lineTo(R, 330);
    c.lineTo(640, 330);
    c.closePath();
    c.fill();
    drawHaze(c, L, R, 200, 330, '255,236,214');
    // a sea of clouds lying in the valleys between
    for (let k = 0; k < 7; k++) {
      const x = ((k * 230 + t * 6) % (R - L + 400)) + L - 200;
      drawSoftCloud(c, x, 318 + (k % 2) * 8, 0.7, '#fff8ee');
    }
    // the near ridges of the Retezat: one rocky crest that rises on the left to
    // Vârful Retezat (its top flat, as if cut off), dips to a saddle, climbs to a
    // pointed peak and falls away on the right, leaving the Parâng in sight;
    // rock in the morning sun, snow in the gullies
    const ridge = [[L, 250], [20, 262], [80, 236], [125, 196], [170, 150], [250, 145], [292, 210], [335, 262], [385, 252], [425, 226], [470, 190], [515, 248], [570, 292], [640, 316], [720, 330], [820, 344], [R, 352]];
    const rock = c.createLinearGradient(0, 140, 0, 400);
    rock.addColorStop(0, '#9aa1ab');
    rock.addColorStop(1, '#6b737e');
    c.fillStyle = rock;
    c.beginPath();
    c.moveTo(L, 420);
    for (const [x, y] of ridge) c.lineTo(x, y);
    c.lineTo(R, 420);
    c.closePath();
    c.fill();
    // the faces lit by the sun (it rises on the right)
    c.fillStyle = 'rgba(255,225,180,0.35)';
    for (const pts of [[[250, 145], [292, 210], [335, 262], [300, 340], [240, 330], [225, 230]], [[470, 190], [515, 248], [570, 292], [540, 340], [500, 340], [480, 260]], [[170, 150], [250, 145], [220, 240]]]) {
      c.beginPath();
      pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    }
    c.strokeStyle = 'rgba(50,55,65,0.3)';
    c.lineWidth = 2.5;
    for (const [x0, y0, x1, y1] of [[200, 170, 170, 300], [230, 160, 250, 300], [470, 200, 440, 320], [110, 220, 90, 320], [380, 262, 370, 330], [600, 312, 630, 360]]) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    }
    c.fillStyle = '#f5f8fb';
    for (const [x, y, w] of [[205, 156, 26], [474, 196, 14], [150, 230, 12], [236, 200, 10]]) {
      c.beginPath();
      c.moveTo(x - w, y + w * 0.6);
      c.lineTo(x, y);
      c.lineTo(x + w, y + w * 0.7);
      c.lineTo(x, y + w * 1.6);
      c.closePath();
      c.fill();
    }
    // the cirque below: green, with stones, and its lakes shining
    const cirque = c.createLinearGradient(0, 360, 0, 620);
    cirque.addColorStop(0, '#7fa36a');
    cirque.addColorStop(1, '#4f7448');
    c.fillStyle = cirque;
    c.beginPath();
    c.moveTo(L, 400);
    c.quadraticCurveTo(450, 330, R, 400);
    c.lineTo(R, Math.max(box.bottom, 620) + 10);
    c.lineTo(L, Math.max(box.bottom, 620) + 10);
    c.closePath();
    c.fill();
    for (let k = 0; k < 40; k++) {
      const x = L + ((k * 0.618034) % 1) * (R - L);
      const y = 400 + ((k * 0.414214) % 1) * 200;
      c.fillStyle = k % 2 ? 'rgba(160,160,150,0.7)' : 'rgba(120,150,90,0.5)';
      c.beginPath();
      c.ellipse(x, y, 6 + (k % 4) * 3, 3 + (k % 3), 0, 0, Math.PI * 2);
      c.fill();
    }
    for (const id of ['bucura', 'lia', 'ana']) {
      const sg = SIGHTS[/** @type {'bucura' | 'lia' | 'ana'} */ (id)];
      const shake = this.wrong === id && this.wrongT < 0.45 ? Math.sin(this.wrongT * 40) * 5 : 0;
      drawLake(c, sg.x + shake, sg.y, sg.rx * 0.9, sg.ry * 0.75, t + sg.x);
    }
    // the summit rock in front: granite, its lichens, the iron cross
    c.fillStyle = 'rgba(20,30,20,0.3)';
    c.beginPath();
    c.ellipse(840, 610, 280, 30, 0, 0, Math.PI * 2);
    c.fill();
    const top = c.createLinearGradient(700, 500, 900, 620);
    top.addColorStop(0, '#8d929a');
    top.addColorStop(1, '#4a4e56');
    c.fillStyle = top;
    c.beginPath();
    c.moveTo(560, 620);
    c.lineTo(640, 560);
    c.lineTo(700, 520);
    c.lineTo(800, 506);
    c.lineTo(900, 500);
    c.lineTo(1000, 550);
    c.lineTo(1100, 620);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(220,200,90,0.6)';
    for (const [x, y] of [[700, 545], [860, 520], [960, 570], [760, 590]]) fillCircle(c, x, y, 7);
    c.fillStyle = '#3a3a3e';
    c.fillRect(905, 380, 10, 130);
    c.fillRect(880, 410, 60, 10);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(905, 380, 3, 130);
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
    // after a mistake, a yellow ring round what is to be found
    const want = this.stage === 'look' ? this.steps[this.sight] : null;
    if (want && this.mistakes > 0 && this.wrongT < 30 && this.wrong) {
      const s = SIGHTS[/** @type {keyof typeof SIGHTS} */ (want.id)];
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      c.strokeStyle = `rgba(255,214,90,${(0.6 + 0.4 * pulse).toFixed(3)})`;
      c.lineWidth = Math.max(6, this.px(4));
      c.beginPath();
      c.ellipse(s.x, s.y, s.rx + 8 * pulse, s.ry + 8 * pulse, 0, 0, Math.PI * 2);
      c.stroke();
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
