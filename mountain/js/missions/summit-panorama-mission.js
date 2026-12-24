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
import { drawBirds, drawDriftingClouds, drawDwarfPine, drawHaze, drawSky, drawSoftCloud, drawSparkles, drawStone, drawSun, drawTuft, fillProfile } from '../gfx/scenery.js';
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
  { id: 'bucura', ask: 'Unde e Lacul Bucura? E cel mai mare lac din vale.', hint: 'Lacul Bucura e mai mare.' },
  { id: 'retezat', ask: 'Unde e Vârful Retezat? E drept sus, ca tăiat cu cuțitul.', hint: 'Vârful Retezat e drept sus, nu ascuțit.' },
  { id: 'parang', ask: 'Unde sunt Munții Parâng? Foarte departe, albaștri în ceață.', hint: 'Parângul e mult mai departe, la orizont.' },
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

  /** @override */
  guide() {
    if (this.stage === 'stamp' && this.pressed === 0) return { id: 'stamp', x: W / 2, y: H / 2 + 150, text: 'Atinge carnetul', always: true };
    if (this.stage !== 'look') return null;
    return { id: `sight${this.sight}`, x: W / 2, y: 130, text: 'Atinge locul în peisaj' };
  }

  /** @override The place itself. */
  solution() {
    if (this.stage !== 'look') return this.guide();
    const s = SIGHTS[/** @type {keyof typeof SIGHTS} */ (this.steps[this.sight].id)];
    return { id: `sight${this.sight}`, ring: { x: s.x, y: s.y, rx: s.rx, ry: s.ry } };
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
      this.sayAgain(`Nu acolo. ${step.hint}`);
      return;
    }
    this.wrong = '';
    this.found.push(hit);
    this.sound('collect');
    this.sight += 1;
    this.ctx.hud.setCounter('🏔️', this.sight, STEPS.length + 1);
    if (this.sight < STEPS.length) {
      this.sayAgain(`Da! ${this.steps[this.sight].ask}`);
      return;
    }
    this.stage = 'stamp';
    this.stageT = 0;
    this.say('Ai văzut tot! Acum punem ștampila vârfului.');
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
    // the Parâng, far away: two pale blue crests on the horizon, in the haze
    const far = [[600, 296], [660, 272], [700, 250], [726, 258], [760, 244], [820, 216], [848, 236], [880, 226], [912, 244], [940, 228], [1000, 258], [1060, 236], [1140, 262], [1240, 244], [R, 270]];
    drawMassif(c, far, 332, { seed: 3, base: '#a3b4d4', lit: '#c4cde2', rib: 'rgba(120,138,176,0.35)' });
    fillProfile(c, 560, R, x => 300 + 10 * Math.sin(x / 60) + 5 * Math.sin(x / 23), '#8fa6c2', 340);
    drawHaze(c, L, R, 210, 335, '255,236,214');
    // a sea of clouds lying in the valleys between
    for (let k = 0; k < 9; k++) {
      const x = ((k * 230 + t * 6) % (R - L + 400)) + L - 200;
      drawSoftCloud(c, x, 316 + (k % 3) * 7, 0.6 + (k % 3) * 0.12, '#fff8ee');
    }
    // the near ridges of the Retezat: one rocky crest that rises on the left to
    // Vârful Retezat (its top flat, as if cut off), dips to a saddle, climbs to a
    // pointed peak and falls away on the right, leaving the Parâng in sight
    const ridge = [[L - 20, 300], [L + 60 < 0 ? -60 : 0, 250], [20, 262], [80, 236], [125, 196], [168, 148], [252, 146], [292, 210], [335, 262], [385, 250], [425, 226], [470, 182], [515, 248], [570, 292], [640, 316], [720, 330], [820, 344], [R, 352]];
    drawMassif(c, ridge, 420, { seed: 7, base: '#6f7783', lit: '#c9bfae', rib: 'rgba(45,50,62,0.4)', snow: true });
    // the cirque below: its grassy floor stepping down, screes, streams and lakes
    drawCirque(c, L, R, Math.max(box.bottom, 620) + 10, t);
    for (const id of ['bucura', 'lia', 'ana']) {
      const sg = SIGHTS[/** @type {'bucura' | 'lia' | 'ana'} */ (id)];
      const shake = this.wrong === id && this.wrongT < 0.45 ? Math.sin(this.wrongT * 40) * 5 : 0;
      drawTarn(c, sg.x + shake, sg.y, sg.rx * 0.92, sg.ry * 0.78, t);
    }
    // the shadows of the clouds gliding over the cirque
    for (let k = 0; k < 3; k++) {
      const span = R - L + 500;
      const x = L - 250 + ((k * span) / 3 + t * 11) % span;
      c.fillStyle = 'rgba(20,45,40,0.1)';
      c.beginPath();
      c.ellipse(x, 440 + k * 34, 150, 20, 0, 0, Math.PI * 2);
      c.fill();
    }
    drawSummitRock(c, t);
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

/** A steady pseudo-random number in 0..1 for a place. @param {number} n */
const hash = n => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * A rocky massif along a ridge line, the morning sun on its right: every
 * peak throws a broken rib down to the foot, the faces to its right are
 * lit, those to its left in shade, with smaller ribs, gullies and snow.
 * @param {CanvasRenderingContext2D} c
 * @param {number[][]} ridge  its corners, from left to right
 * @param {number} foot
 * @param {{seed: number, base: string, lit: string, rib: string, snow?: boolean}} o
 */
function drawMassif(c, ridge, foot, o) {
  // the skyline, broken into small steps of rock
  /** @type {number[][]} */
  const line = [];
  for (let i = 0; i + 1 < ridge.length; i++) {
    const [x0, y0] = ridge[i];
    const [x1, y1] = ridge[i + 1];
    const n = Math.max(1, Math.min(14, Math.round((x1 - x0) / 13)));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      line.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + (k ? (hash(o.seed + i * 17 + k) - 0.5) * 9 : 0)]);
    }
  }
  line.push(ridge[ridge.length - 1]);
  const [xl] = line[0];
  const [xr] = line[line.length - 1];
  c.save();
  c.beginPath();
  c.moveTo(xl, foot);
  for (const [x, y] of line) c.lineTo(x, y);
  c.lineTo(xr, foot);
  c.closePath();
  c.fillStyle = o.base;
  c.fill();
  c.clip();
  const yAt = (/** @type {number} */ x) => {
    for (let i = 0; i + 1 < line.length; i++) if (x <= line[i + 1][0]) return line[i][1] + ((x - line[i][0]) / (line[i + 1][0] - line[i][0] || 1)) * (line[i + 1][1] - line[i][1]);
    return foot;
  };
  // the peaks and the saddles between them, from the corners
  const top = ridge.filter(([, y], i) => i > 0 && i + 1 < ridge.length && y <= ridge[i - 1][1] && y < ridge[i + 1][1]);
  top.forEach(([px, py], i) => {
    const next = top[i + 1];
    let vx = next ? px : xr;
    if (next) for (let x = px; x < next[0]; x += 6) if (yAt(x) > yAt(vx)) vx = x;
    // the rib under the peak, then the lit face to its right
    const rib = Array.from({ length: 8 }, (_, k) => {
      const u = k / 7;
      return [px + u * 26 + (k ? (hash(o.seed * 3 + i * 11 + k) - 0.5) * 22 : 0), py + (foot - py) * u];
    });
    const lit = c.createLinearGradient(0, py, 0, foot);
    lit.addColorStop(0, o.lit);
    lit.addColorStop(1, o.base);
    c.fillStyle = lit;
    c.beginPath();
    c.moveTo(px, py - 12);
    for (let x = px; x <= vx; x += 6) c.lineTo(x, yAt(x) - 12);
    c.lineTo(vx + 10, foot);
    for (const [x, y] of rib.reverse()) c.lineTo(x, y);
    c.closePath();
    c.fill();
  });
  // the smaller ribs and gullies, falling away from the skyline
  const height = Math.max(20, foot - Math.min(...line.map(p => p[1])));
  for (let x = xl + 10, k = 0; x < xr; x += height * 0.09 + 6, k++) {
    const y = yAt(x);
    const long = (foot - y) * (0.35 + 0.5 * hash(o.seed + k * 7));
    if (long < 10) continue;
    const lean = (hash(o.seed + k * 5) - 0.4) * long * 0.35;
    const w = 3 + hash(o.seed + k * 3) * height * 0.05;
    c.fillStyle = k % 2 ? o.rib : 'rgba(255,240,215,0.2)';
    c.beginPath();
    c.moveTo(x, y + 6);
    c.lineTo(x + lean * 0.5 + w, y + long * 0.45);
    c.lineTo(x + lean, y + long);
    c.lineTo(x + lean * 0.4 - w * 0.4, y + long * 0.5);
    c.closePath();
    c.fill();
  }
  if (o.snow) {
    // old snow left in the high gullies, on the shaded side
    c.fillStyle = 'rgba(244,248,252,0.92)';
    for (const [x, y, w, h] of [[150, 182, 9, 52], [186, 156, 12, 44], [214, 152, 8, 62], [262, 172, 7, 34], [452, 208, 8, 46], [478, 200, 6, 30], [96, 238, 7, 34], [404, 250, 6, 26]]) {
      c.beginPath();
      c.moveTo(x - w, y);
      c.lineTo(x + w * 0.8, y - 2);
      c.lineTo(x + w * 0.5, y + h * 0.4);
      c.lineTo(x - w * 0.2, y + h);
      c.lineTo(x - w * 0.6, y + h * 0.45);
      c.closePath();
      c.fill();
    }
  }
  c.restore();
}

/**
 * The cirque under the summit: green steps lit from the right, tongues of
 * scree from the ridge, boulders, dwarf pines and the streams that tie
 * the lakes together, with a few tents by Lacul Bucura.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} bottom @param {number} t
 */
function drawCirque(c, L, R, bottom, t) {
  const steps = [[372, '#7f9a72', 0], [404, '#7ba564', 2], [452, '#6b9a55', 4], [508, '#578748', 1]];
  for (const [y, colour, phase] of steps) {
    const at = (/** @type {number} */ x) => Number(y) + 12 * Math.sin(x / 150 + Number(phase)) + 5 * Math.sin(x / 47 + Number(phase));
    fillProfile(c, L, R, at, /** @type {string} */ (colour), bottom);
    // the edge of the step, catching the sun
    c.strokeStyle = 'rgba(225,232,150,0.45)';
    c.lineWidth = 3;
    c.beginPath();
    for (let x = L; x <= R; x += 16) c.lineTo(x, at(x) + 2);
    c.stroke();
    c.fillStyle = 'rgba(30,60,40,0.12)';
    c.beginPath();
    c.moveTo(L, at(L) + 8);
    for (let x = L; x <= R; x += 16) c.lineTo(x, at(x) + 8);
    for (let x = R; x >= L; x -= 16) c.lineTo(x, at(x) + 22 + 8 * Math.sin(x / 31));
    c.closePath();
    c.fill();
  }
  // the scree at the foot of the rocks
  for (let k = 0, x = L + 30; x < 680; x += 74, k++) {
    const w = 26 + ((k * 17) % 26);
    const scree = c.createLinearGradient(0, 350, 0, 420);
    scree.addColorStop(0, 'rgba(150,152,152,0.95)');
    scree.addColorStop(1, 'rgba(170,172,160,0)');
    c.fillStyle = scree;
    c.beginPath();
    c.moveTo(x, 344);
    c.lineTo(x + w, 418);
    c.lineTo(x - w, 420);
    c.closePath();
    c.fill();
  }
  // the streams between the lakes, glinting as they run
  for (const [wd, colour, dash] of [[6, '#4f94bf', 0], [2, 'rgba(235,248,255,0.85)', 1]]) {
    c.strokeStyle = /** @type {string} */ (colour);
    c.lineWidth = /** @type {number} */ (wd);
    c.lineCap = 'round';
    c.setLineDash(dash ? [7, 15] : []);
    c.lineDashOffset = -t * 16;
    c.beginPath();
    c.moveTo(600, 446);
    c.quadraticCurveTo(565, 434, 528, 450);
    c.moveTo(316, 462);
    c.quadraticCurveTo(298, 486, 272, 480);
    c.moveTo(196, 490);
    c.quadraticCurveTo(150, 540, 60, 556);
    c.quadraticCurveTo(-20, 570, L, 610);
    c.stroke();
    c.setLineDash([]);
  }
  for (const [x, y, s] of [[60, 446, 0.4], [128, 520, 0.6], [330, 540, 0.65], [470, 520, 0.5], [566, 486, 0.42], [40, 590, 0.8], [250, 600, 0.8], [-120, 500, 0.6], [1080, 520, 0.6], [-220, 600, 0.9]]) drawDwarfPine(c, x, y, s);
  for (let k = 0; k < 34; k++) {
    const u = (k * 0.414214) % 1;
    const y = 412 + u * 190;
    const w = 7 + u * 16 + (k % 3) * 3;
    const x = L + ((k * 0.618034) % 1) * (R - L);
    if (Object.values(SIGHTS).some(s => Math.abs(x - s.x) < s.rx + w && Math.abs(y - s.y) < s.ry + 8)) continue;
    drawStone(c, x, y, w, w * 0.5, { tone: 'granite' });
  }
  // the tents of the camp, tiny beside the lake
  for (const [x, y, colour] of [[352, 502, '#e2572f'], [374, 508, '#f2b83a'], [400, 505, '#2f7fc4']]) {
    c.fillStyle = 'rgba(20,40,20,0.25)';
    c.fillRect(Number(x) - 8, Number(y) - 1, 18, 3);
    c.fillStyle = /** @type {string} */ (colour);
    c.beginPath();
    c.moveTo(Number(x) - 8, Number(y));
    c.quadraticCurveTo(Number(x), Number(y) - 17, Number(x) + 8, Number(y));
    c.fill();
    c.fillStyle = 'rgba(40,20,20,0.55)';
    c.beginPath();
    c.moveTo(Number(x) - 2, Number(y));
    c.lineTo(Number(x), Number(y) - 7);
    c.lineTo(Number(x) + 2, Number(y));
    c.fill();
  }
}

/**
 * A tarn seen from above: an uneven shore of pale stones, the shallows
 * green, the deep blue, the morning light on its far side.
 * @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} rx @param {number} ry @param {number} t
 */
function drawTarn(c, x, y, rx, ry, t) {
  const shape = (/** @type {number} */ k) => {
    c.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = k * (1 + 0.07 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 5 + y));
      c.lineTo(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r);
    }
    c.closePath();
  };
  shape(1.1);
  c.fillStyle = '#c4bda6';
  c.fill();
  shape(1);
  const water = c.createLinearGradient(0, y - ry, 0, y + ry);
  water.addColorStop(0, '#f3d9b0');
  water.addColorStop(0.22, '#7fb4d2');
  water.addColorStop(0.6, '#2c6ea6');
  water.addColorStop(1, '#3f93a0');
  c.fillStyle = water;
  c.fill();
  c.strokeStyle = 'rgba(150,200,170,0.6)';
  c.lineWidth = 3;
  c.stroke();
  drawSparkles(c, x, y, rx * 0.8, ry * 0.6, t, Math.round(rx / 8));
}

/**
 * The summit in front: a heap of granite blocks, lit from the right, with
 * lichens and a few tufts in the wind, and the iron cross on top.
 * @param {CanvasRenderingContext2D} c @param {number} t
 */
function drawSummitRock(c, t) {
  c.fillStyle = 'rgba(20,30,20,0.3)';
  c.beginPath();
  c.ellipse(840, 614, 300, 26, 0, 0, Math.PI * 2);
  c.fill();
  /** each block: its outline, then whether it faces the sun */
  const blocks = [
    [[[540, 622], [600, 574], [668, 552], [700, 600], [690, 622]], '#6d737c'],
    [[[668, 552], [712, 520], [776, 512], [790, 566], [700, 600]], '#858b94'],
    [[[776, 512], [850, 500], [890, 506], [880, 570], [790, 566]], '#a29f9d'],
    [[[890, 506], [936, 502], [990, 540], [968, 584], [880, 570]], '#c0b4a4'],
    [[[990, 540], [1050, 570], [1130, 622], [980, 622], [968, 584]], '#a89f96'],
    [[[700, 600], [790, 566], [880, 570], [968, 584], [980, 622], [690, 622]], '#777c85'],
  ];
  for (const [pts, colour] of blocks) {
    c.fillStyle = /** @type {string} */ (colour);
    c.strokeStyle = 'rgba(40,44,52,0.55)';
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.beginPath();
    for (const [x, y] of /** @type {number[][]} */ (pts)) c.lineTo(x, y);
    c.closePath();
    c.fill();
    c.stroke();
  }
  // the edges that catch the light, the cracks, the lichens
  c.strokeStyle = 'rgba(255,236,205,0.75)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(606, 574);
  c.lineTo(670, 555);
  c.lineTo(714, 523);
  c.lineTo(778, 515);
  c.lineTo(850, 503);
  c.lineTo(934, 505);
  c.lineTo(988, 542);
  c.lineTo(1048, 572);
  c.stroke();
  c.strokeStyle = 'rgba(40,44,52,0.35)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(740, 520);
  c.lineTo(752, 548);
  c.lineTo(742, 580);
  c.moveTo(930, 510);
  c.lineTo(922, 544);
  c.lineTo(934, 574);
  c.moveTo(640, 566);
  c.lineTo(652, 594);
  c.stroke();
  for (let k = 0; k < 16; k++) {
    c.fillStyle = k % 3 ? 'rgba(206,190,80,0.65)' : 'rgba(225,230,215,0.6)';
    c.beginPath();
    c.ellipse(620 + ((k * 0.618034) % 1) * 400, 548 + ((k * 0.414214) % 1) * 60, 5 + (k % 3) * 2, 3 + (k % 2), 0, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, h] of [[596, 580, 16], [704, 526, 12], [986, 546, 14], [1060, 584, 18]]) drawTuft(c, x, y, h, 3 * Math.sin(t * 2.4 + x));
  // the cross: two iron bars bolted together, on a small cairn
  for (const [x, y, w, h] of [[888, 512, 26, 15], [932, 512, 26, 14], [910, 508, 24, 14]]) drawStone(c, x, y, w, h, { tone: 'granite' });
  const iron = c.createLinearGradient(903, 0, 917, 0);
  iron.addColorStop(0, '#2c2d31');
  iron.addColorStop(0.7, '#5b5d63');
  iron.addColorStop(1, '#e0b98a');
  c.fillStyle = iron;
  c.fillRect(904, 380, 12, 124);
  c.fillStyle = '#3a3b40';
  c.fillRect(878, 408, 64, 11);
  c.fillStyle = '#a98f72';
  c.fillRect(878, 408, 64, 2.5);
  c.fillStyle = '#c9ccd2';
  for (const [x, y] of [[907, 413], [913, 413]]) fillCircle(c, x, y, 1.6);
}
