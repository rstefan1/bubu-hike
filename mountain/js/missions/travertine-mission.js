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

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawAutumnSlope, drawLimestoneWall } from '../gfx/gorge.js';
import { drawDriftingClouds, drawSky, drawSparkles, drawStone, fillProfile } from '../gfx/scenery.js';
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
    this.say('Pe mușchiul ud, apa lasă calcar, o piatră albă.');
    this.ctx.hud.setCounter('💧', 0, STEPS.length);
  }

  /** @override On a tall screen the empty sides are left out, so the fall is drawn larger. */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.W = this.tall ? 800 : W;
    super.layout();
    if (this.tall) this.view.x -= 90 * this.view.k;
  }

  /** @override The place where the moss goes, then the stamp. */
  guide() {
    if (this.part === 'stamp') return { id: 'stamp', x: STAMP.x, y: STAMP.y - 108, text: 'Pune ștampila', ring: { x: STAMP.x, y: STAMP.y - 42, rx: 64 }, always: true };
    if (this.part !== 'steps') return null;
    const s = STEPS[this.built];
    const id = `step${this.built}`;
    return this.growT !== null ? { id } : { id, x: s.x, y: s.y - 34, text: 'Pune mușchi aici', ring: { x: s.x, y: s.y, rx: s.w / 2 + 6, ry: 30 }, always: true };
  }

  /** @override */
  solution() {
    return this.guide();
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
      this.sayAgain('Mușchiul e ud. Acum trec anii…');
    } else this.sayAgain('Mușchiul crește doar unde curge apa.');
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
      this.sayAgain('O treaptă de piatră, în o sută de ani! Urmează alta.');
      return;
    }
    this.part = 'stamp';
    this.sayAgain('Trei trepte, în trei sute de ani! Acum punem ștampila.');
  }

  /** @private The stamp pressed into the carnet: the end. */
  press() {
    this.part = 'done';
    this.pressT = 0.01;
    this.sound('thud');
    const tomita = this.found > 0
      ? ` Pe veverițoiul Tomiță l-ai găsit de ${this.found} ori pe drum!`
      : ' Tomiță îți face cu coada.';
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
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 60 });
    // the old beech forest round the fall, in its autumn colours, the cliffs showing through
    drawAutumnSlope(c, L, R, x => 40 + 26 * Math.sin(x / 150) + 10 * Math.sin(x / 50), { rows: 5, size: 19, bottom });
    drawLimestoneWall(c, L, R, x => 176 + 18 * Math.sin(x / 90 + 2) + 8 * Math.sin(x / 31) - 96 * Math.exp(-(((x - 415) / 190) ** 2)), 420);
    drawAutumnSlope(c, L, R, x => 300 + 60 * Math.exp(-(((x - 415) / 210) ** 2)) + 12 * Math.sin(x / 60), { rows: 4, size: 22, bottom });
    drawFall(c, t);
    drawForestFloor(c, L, R, bottom, t);
    drawStream(c, R, t);
    STEPS.forEach((s, i) => this.drawStep(c, s, i));
    drawAutumnBeech(c, Math.min(R - 40, 1080), 400, 330, 0.1);
    drawAutumnBeech(c, Math.max(L + 30, -60), 470, 360, 0.4);
    // leaves falling over it all
    for (let k = 0; k < 14; k++) {
      const x = L + ((k * 0.618034) % 1) * (R - L) + 26 * Math.sin(t * 1.1 + k * 2);
      const y = box.top + ((t * (26 + (k % 4) * 7) + k * 91) % (bottom - box.top));
      c.fillStyle = ['#e0b23c', '#c8742a', '#b4532a'][k % 3];
      c.beginPath();
      c.ellipse(x, y, 6, 3 * Math.abs(Math.sin(t * 2 + k)) + 1, k + t, 0, Math.PI * 2);
      c.fill();
    }
    // the carnet and the stamp, once the steps are built
    if (this.part !== 'steps') this.drawStamp(c);
    // Bubu by the water, Tomiță on a stone
    drawBubu(c, 330, 540, 90, Math.sin(t * 1.4) * 0.04);
    c.save();
    c.translate(330, 540);
    drawMountainHat(c, 90);
    c.restore();
    const hide = this.part === 'done' ? Math.min(1, this.pressT / 1.5) : 0;
    drawSquirrel(c, (this.tall ? 850 : 900) - hide * 40, 560, 90, { t, facing: -1, nut: hide < 0.6, pose: hide > 0.2 && hide < 1 ? 'run' : 'sit', step: (t * 2) % 1 });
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

  /** A travertine step: not yet (only the water running), growing, or built. @private */
  drawStep(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof STEPS[number]} */ s, /** @type {number} */ i) {
    const growing = i === this.built && this.growT !== null;
    const grown = i < this.built ? 1 : growing ? Math.min(1, /** @type {number} */ (this.growT) / GROW) : 0;
    if (grown > 0) drawTerrace(c, s, grown, this.time);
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

/** A steady pseudo-random number in 0..1 for a place. @param {number} n */
const hash = n => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/** The shelves of the fall, from its lip down: their height, half width, how far off the middle and how tilted. */
const SHELVES = [[92, 70, -10, 4], [136, 104, 14, -8], [198, 112, -20, 9], [246, 146, 8, -6], [312, 156, -4, 5]];
const FALL_X = 415;
const FALL_FOOT = 388;

/**
 * The Beușnița fall, about 15 m: shelf under shelf of travertine, each
 * grown over with bright moss that hangs from its edge, and between them
 * the water falling in clear veils, down to the pool.
 * @param {CanvasRenderingContext2D} c @param {number} t
 */
function drawFall(c, t) {
  // the dark, wet rock behind the veils
  const rock = c.createLinearGradient(FALL_X - 170, 0, FALL_X + 170, 0);
  rock.addColorStop(0, '#8d8a62');
  rock.addColorStop(0.5, '#6f7348');
  rock.addColorStop(1, '#4b5334');
  c.fillStyle = rock;
  c.beginPath();
  c.moveTo(FALL_X - 60, SHELVES[0][0]);
  for (const [y, w, off] of SHELVES) c.lineTo(FALL_X + off + w * 0.9, y + 20);
  c.lineTo(FALL_X + 164, FALL_FOOT);
  c.lineTo(FALL_X - 164, FALL_FOOT);
  for (const [y, w, off] of [...SHELVES].reverse()) c.lineTo(FALL_X + off - w * 0.9, y + 20);
  c.closePath();
  c.fill();
  SHELVES.forEach(([y, w, off, tilt], i) => {
    const cx = FALL_X + off;
    const foot = (SHELVES[i + 1]?.[0] ?? FALL_FOOT - 6) + 8;
    // the veils: broad sheets with gaps of dark rock between them
    let x = cx - w * 0.9;
    for (let k = 0; x < cx + w * 0.8; k++) {
      const wide = 14 + hash(i * 13 + k) * 40;
      const veil = c.createLinearGradient(0, y + 14, 0, foot);
      veil.addColorStop(0, 'rgba(240,250,252,0.92)');
      veil.addColorStop(0.7, 'rgba(196,230,238,0.66)');
      veil.addColorStop(1, 'rgba(240,250,252,0.85)');
      c.fillStyle = veil;
      c.beginPath();
      c.moveTo(x + 2, y + 10);
      c.lineTo(x + wide - 2, y + 10);
      c.lineTo(x + wide + 2, foot);
      c.lineTo(x - 2, foot);
      c.closePath();
      c.fill();
      // the water moving down in it
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let j = 0; j < 1 + wide / 9; j++) {
        const u = (t * (0.9 + 0.3 * hash(k + j)) + hash(i * 5 + k * 3 + j)) % 1;
        const lx = x + 4 + ((j * 0.618 + hash(k)) % 1) * (wide - 8);
        const ly = y + 16 + u * (foot - y - 24);
        c.beginPath();
        c.moveTo(lx, ly);
        c.lineTo(lx, Math.min(foot, ly + 13));
        c.stroke();
      }
      x += wide + 4 + hash(i * 7 + k * 5) * 10;
    }
    // the shelf over them: cushions of moss, hanging in tongues and teeth of stone
    const n = 7 + i * 2;
    for (let k = 0; k <= n; k++) {
      const v = k / n;
      // here and there the moss is thin and the water runs free over the edge
      if (hash(k * 9 + i * 4) < 0.16) continue;
      const lx = cx + (v * 2 - 1) * w + (hash(k + i * 17) - 0.5) * 8;
      const r = (w / n) * (1.05 + hash(k + i * 3) * 0.75);
      const top = y + tilt * (v * 2 - 1) + 12 * (v * 2 - 1) ** 2 + hash(k * 3 + i) * 9;
      const drop = 12 + hash(k * 5 + i * 7) * 34;
      if (hash(k + i * 11) > 0.5) {
        c.fillStyle = '#efe5c4';
        c.beginPath();
        c.moveTo(lx - 6, top + drop - 8);
        c.lineTo(lx + 6, top + drop - 8);
        c.lineTo(lx, top + drop + 12);
        c.fill();
      }
      const dim = v > 0.72 ? 1 : 0;
      c.fillStyle = dim ? '#35592a' : '#467430';
      c.beginPath();
      c.moveTo(lx - r, top);
      c.quadraticCurveTo(lx - r * 0.7, top + drop, lx, top + drop);
      c.quadraticCurveTo(lx + r * 0.7, top + drop, lx + r, top);
      c.closePath();
      c.fill();
      c.fillStyle = dim ? '#5b8a38' : '#7db044';
      c.beginPath();
      c.ellipse(lx, top + 1, r, r * 0.5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = dim ? '#79a44a' : '#b3d767';
      c.beginPath();
      c.ellipse(lx - r * 0.25, top - r * 0.14, r * 0.55, r * 0.2, -0.1, 0, Math.PI * 2);
      c.fill();
    }
  });
  // at its sides, boulders and bushes hold it in the slope
  for (const [x, y, w, h] of [[FALL_X - 178, 398, 70, 54], [FALL_X - 150, 330, 50, 40], [FALL_X + 182, 400, 74, 60], [FALL_X + 156, 326, 48, 38]]) drawStone(c, x, y, w, h, { tone: 'lime', moss: true });
}

/** The line of the forest floor: high by the fall, going down to the right. @param {number} x */
const floorAt = x => 392 + 0.05 * Math.max(0, x - 560) + 5 * Math.sin(x / 48);

/**
 * The forest floor under the fall: earth and moss under a carpet of beech
 * leaves, boulders, ferns, and the turquoise pool with its rings and spray.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} bottom @param {number} t
 */
function drawForestFloor(c, L, R, bottom, t) {
  const ground = c.createLinearGradient(0, 392, 0, bottom);
  ground.addColorStop(0, '#8c9a4a');
  ground.addColorStop(0.35, '#7d7a38');
  ground.addColorStop(1, '#5d4c26');
  fillProfile(c, L, R, floorAt, ground, bottom);
  for (let k = 0; k < 420; k++) {
    const u = (k * 0.414214) % 1;
    const x = L + ((k * 0.618034) % 1) * (R - L);
    const y = floorAt(x) + 10 + u * (bottom - 400);
    c.fillStyle = ['#d9a531', '#c8742a', '#b4532a', '#e9c55c', '#8a5a26'][k % 5];
    c.beginPath();
    c.ellipse(x, y, 4 + u * 4, 2 + u * 2, k * 1.7, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, w, h] of [[232, 412, 70, 40], [604, 408, 54, 30], [-40, 520, 90, 50], [40, 590, 60, 30], [890, 480, 60, 34], [1040, 560, 110, 60]]) drawStone(c, x, y, w, h, { tone: 'lime', moss: true });
  for (const [x, y] of [[250, 440], [640, 420], [30, 500], [900, 500], [960, 590], [470, 596]]) drawFern(c, x, y, 26, Math.sin(t * 1.5 + x) * 0.06);
  // the pool
  c.fillStyle = '#6a6238';
  c.beginPath();
  c.ellipse(420, 390, 186, 30, 0, 0, Math.PI * 2);
  c.fill();
  const pool = c.createRadialGradient(420, 378, 10, 420, 390, 180);
  pool.addColorStop(0, '#c9f2ee');
  pool.addColorStop(0.45, '#5cc7c1');
  pool.addColorStop(1, '#2b938f');
  c.fillStyle = pool;
  c.beginPath();
  c.ellipse(420, 388, 176, 25, 0, 0, Math.PI * 2);
  c.fill();
  for (let k = 0; k < 4; k++) {
    const u = (t * 0.35 + k / 4) % 1;
    c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(420, 386, 60 + u * 110, 7 + u * 15, 0, 0, Math.PI * 2);
    c.stroke();
  }
  // the spray at the foot of the veils
  for (let k = 0; k < 14; k++) {
    const u = (t * 0.5 + hash(k)) % 1;
    c.fillStyle = `rgba(255,255,255,${0.34 * (1 - u)})`;
    fillCircle(c, 270 + k * 23 + 8 * Math.sin(t + k), 380 - u * 34, 9 + u * 13);
  }
}

/** A fern: a few arching fronds. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} s @param {number} sway */
function drawFern(c, x, y, s, sway) {
  c.lineCap = 'round';
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.5 + sway;
    c.strokeStyle = k % 2 ? '#4f7f2e' : '#6c9c3c';
    c.lineWidth = 3;
    const ex = x + Math.sin(a) * s * 1.5;
    const ey = y - Math.cos(a) * s * 0.9;
    const mx = x + Math.sin(a) * s * 0.7;
    const my = y - s;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(mx, my, ex, ey);
    c.stroke();
    c.lineWidth = 2;
    for (let j = 1; j < 6; j++) {
      const u = j / 6;
      const px = (1 - u) ** 2 * x + 2 * u * (1 - u) * mx + u * u * ex;
      const py = (1 - u) ** 2 * y + 2 * u * (1 - u) * my + u * u * ey;
      const l = (1 - u) * s * 0.34 + 2;
      c.beginPath();
      c.moveTo(px - l, py + 2);
      c.lineTo(px, py);
      c.lineTo(px + l, py + 2);
      c.stroke();
    }
  }
}

/** The stream's middle, from the pool down: x, y and its half width. */
const STREAM = [[468, 392, 30], [482, 408, 26], [540, 432, 22], [600, 456, 28], [668, 488, 22], [740, 526, 30], [830, 562, 28], [930, 584, 34]];

/**
 * The stream going down from the pool, over the places of the steps: a bed
 * of uneven width between stones, the water glinting as it runs.
 * @param {CanvasRenderingContext2D} c @param {number} R @param {number} t
 */
function drawStream(c, R, t) {
  const pts = [...STREAM, [Math.max(R, 1000) + 40, 612, 42]];
  /** a point of the stream (u from 0 to 1), its half width and its direction */
  const at = (/** @type {number} */ u) => {
    const s = Math.min(pts.length - 1.001, u * (pts.length - 1));
    const i = Math.floor(s);
    const f = s - i;
    const e = f * f * (3 - 2 * f);
    const [x0, y0, w0] = pts[i];
    const [x1, y1, w1] = pts[i + 1];
    return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * (f * 0.5 + e * 0.5), w: w0 + (w1 - w0) * e + 3 * Math.sin(u * 60), a: Math.atan2(y1 - y0, x1 - x0) };
  };
  const bed = (/** @type {number} */ grow, /** @type {number} */ dy) => {
    c.beginPath();
    // (seen aslant: the bed is as wide across as it is, but lower)
    for (let k = 0; k <= 60; k++) { const p = at(k / 60); c.lineTo(p.x + p.w * 0.35, p.y - (p.w + grow) * 0.62 + dy); }
    for (let k = 60; k >= 0; k--) { const p = at(k / 60); c.lineTo(p.x - p.w * 0.35, p.y + (p.w + grow) * 0.62 + dy); }
    c.closePath();
  };
  bed(12, 1);
  c.fillStyle = '#5c4d2a';
  c.fill();
  bed(5, 2);
  c.fillStyle = '#a89c74';
  c.fill();
  bed(0, 0);
  const water = c.createLinearGradient(0, 390, 0, 612);
  water.addColorStop(0, '#6fd0ca');
  water.addColorStop(0.5, '#45b0aa');
  water.addColorStop(1, '#2f9690');
  c.fillStyle = water;
  c.fill();
  c.save();
  c.clip();
  c.lineCap = 'round';
  for (let k = 0; k < 46; k++) {
    const u = (k * 0.618034 + t * 0.035 * (1 + (k % 3) * 0.3)) % 1;
    const p = at(u);
    const off = (((k * 0.414214) % 1) - 0.5) * p.w * 1.05;
    const l = 7 + (k % 4) * 4;
    c.strokeStyle = k % 3 ? `rgba(230,252,250,${0.75 * Math.abs(Math.sin(t * 1.6 + k))})` : 'rgba(20,95,95,0.28)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(p.x - Math.cos(p.a) * l, p.y + off - Math.sin(p.a) * l);
    c.quadraticCurveTo(p.x, p.y + off - 2.5, p.x + Math.cos(p.a) * l, p.y + off + Math.sin(p.a) * l);
    c.stroke();
  }
  c.restore();
  // the stones of its shores
  for (let k = 5; k < 26; k++) {
    const p = at(k / 26);
    const side = k % 2 ? 1 : -1;
    const w = 12 + hash(k) * 16;
    drawStone(c, p.x + side * 3, p.y + side * (p.w * 0.62 + 5) + (side > 0 ? 6 : 2), w, w * 0.6, { tone: 'lime', moss: k % 3 === 0 });
  }
}

/**
 * A step of travertine across the stream: a curved dam of cream stone, low
 * and uneven, with moss along its lip, a still turquoise basin behind it
 * and the water falling over in threads.
 * @param {CanvasRenderingContext2D} c @param {{x: number, y: number, w: number}} s @param {number} grown 0..1 @param {number} t
 */
function drawTerrace(c, s, grown, t) {
  const rx = s.w / 2 + 4;
  const h = 26 * grown;
  const lip = s.y - h + 4;
  /** a point of the basin's rim at an angle: uneven, as the lime grew */
  const rim = (/** @type {number} */ a) => {
    const r = 1 + 0.06 * Math.sin(a * 3 + s.x) + 0.05 * Math.sin(a * 7 + s.y);
    return { x: s.x + Math.cos(a) * rx * r, y: lip + Math.sin(a) * (Math.sin(a) > 0 ? 19 : 13) * r };
  };
  /** along the dam's front, from its left end (0) to its right (1) */
  const front = (/** @type {number} */ u) => rim(Math.PI * (1.04 - 1.08 * u));
  const deep = (/** @type {number} */ u) => h * (0.45 + 0.75 * Math.sin(Math.PI * u) ** 0.6) + 5 * Math.sin(u * 23 + s.x) * grown;
  // the foam where the water lands
  c.fillStyle = 'rgba(255,255,255,0.45)';
  for (let k = 1; k < 9; k++) {
    const p = front(k / 9);
    c.beginPath();
    c.ellipse(p.x, p.y + deep(k / 9) + 2, 15, 5 + Math.sin(t * 5 + k * 2), 0, 0, Math.PI * 2);
    c.fill();
  }
  // the front of the dam, in rounded folds
  const stone = c.createLinearGradient(s.x - rx, 0, s.x + rx, 0);
  stone.addColorStop(0, '#f8f1da');
  stone.addColorStop(0.55, '#e3d6b0');
  stone.addColorStop(1, '#a89970');
  c.fillStyle = stone;
  c.beginPath();
  for (let k = 0; k <= 30; k++) c.lineTo(front(k / 30).x, front(k / 30).y);
  for (let k = 30; k >= 0; k--) c.lineTo(front(k / 30).x, front(k / 30).y + deep(k / 30));
  c.closePath();
  c.fill();
  for (let k = 1; k < 18; k++) {
    const p = front(k / 18);
    const d = deep(k / 18);
    c.strokeStyle = k % 2 ? 'rgba(128,106,62,0.35)' : 'rgba(255,255,255,0.5)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(p.x, p.y + 3);
    c.quadraticCurveTo(p.x + 3 * Math.sin(k), p.y + d * 0.5, p.x, p.y + d);
    c.stroke();
  }
  // the basin behind it
  const basin = c.createLinearGradient(0, lip - 14, 0, lip + 20);
  basin.addColorStop(0, '#3aa7a1');
  basin.addColorStop(1, '#93e4de');
  c.fillStyle = basin;
  c.beginPath();
  for (let k = 0; k <= 40; k++) c.lineTo(rim((k / 40) * Math.PI * 2).x, rim((k / 40) * Math.PI * 2).y);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(248,241,218,0.9)';
  c.lineWidth = 4 * grown;
  c.stroke();
  drawSparkles(c, s.x, lip, rx * 0.7, 8, t, 6);
  // the threads of water over it, once it is high enough
  if (grown >= 0.35) {
    c.lineCap = 'round';
    for (let k = 1; k < 15; k++) {
      if (hash(k + s.w) < 0.35) continue;
      const p = front(k / 15);
      const d = deep(k / 15);
      c.strokeStyle = 'rgba(214,241,246,0.8)';
      c.lineWidth = 4 + hash(k) * 6;
      c.beginPath();
      c.moveTo(p.x, p.y - 2);
      c.lineTo(p.x, p.y + d);
      c.stroke();
      const u = (t * 1.4 + hash(k)) % 1;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(p.x, p.y + u * d * 0.8);
      c.lineTo(p.x, p.y + Math.min(d, u * d * 0.8 + 8));
      c.stroke();
    }
  }
  // the moss, in cushions along the lip
  for (let k = 0; k <= 13; k++) {
    if (hash(k * 3 + s.x) < 0.3) continue;
    const p = front(k / 13);
    const r = 6 + 6 * hash(k + s.x);
    c.fillStyle = '#4b7a2c';
    c.beginPath();
    c.ellipse(p.x, p.y + 3, r * 1.3, r * 0.8, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = k % 3 ? '#7fb246' : '#9ccb58';
    c.beginPath();
    c.ellipse(p.x - 1, p.y, r * 1.1, r * 0.55, 0, 0, Math.PI * 2);
    c.fill();
  }
}
