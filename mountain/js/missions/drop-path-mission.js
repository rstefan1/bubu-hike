/**
 * @file Stop mission "Drumul picăturii" (Poiana Ponor): where does the
 * water of the plateau go? A cut through the limestone shows the cloud,
 * the meadow with its brook, the ponor (the hole where the brook goes into
 * the ground), the cave under the plateau and the izbuc (the spring where
 * the water comes out again, down in the valley).
 *
 * Signs in the picture name the places from the start and say what they
 * are ("ponor: aici intră apa"). A raindrop falls from the cloud; the child
 * picks where it goes next, on the panel or by touching the place itself,
 * and the drop travels there. A step out of order is a gentle mistake,
 * with a word about why.
 *
 * Configuration (besides id/title/text): fact.
 */

import { TAU, clamp } from '../../../shared/js/core/math.js';
import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { drawBirds, drawDriftingClouds, drawForest, drawHaze, drawMeadowLife, drawSky, drawSoftCloud, drawSparkles, drawStone, drawSun, fillProfile, waves } from '../gfx/scenery.js';
import { drawSpruce } from '../world/biomes/summer.js';
import { HikeScene, shuffled } from './kit/hike-scene.js';

/** The design box of the scene. */
const W = 1000;
const H = 600;
/** Seconds the drop takes from one place to the next. */
const TRAVEL = 1.6;

/**
 * The steps of the drop's way, in order: where it goes in the picture, its
 * sign (its middle, the name and what the place is), what is said when a
 * step is picked too early and what is asked once the drop is there.
 */
const STEPS = [
  { id: 'rain', label: 'Ploaia', icon: '🌧️', x: 190, y: 120, sign: [0, 0], what: '', early: '', ask: 'Picătura a căzut în pârâu. Unde ajunge apoi?' },
  { id: 'ponor', label: 'Ponor', icon: '🕳️', x: 405, y: 250, sign: [430, 132], what: 'aici intră apa', early: 'Mai întâi, apa trebuie să intre în pământ. Caută gaura din pajiște!', ask: 'A intrat în pământ prin ponor. Și acum?' },
  { id: 'cave', label: 'Peșteră', icon: '🦇', x: 610, y: 420, sign: [390, 500], what: 'pe aici curge apa', early: 'Mai întâi, apa trece pe sub pământ. Pe unde curge?', ask: 'E întuneric în peșteră. Pe unde iese apa?' },
  { id: 'izbuc', label: 'Izbuc', icon: '💧', x: 860, y: 498, sign: [860, 556], what: 'aici iese apa', early: 'Apa nu poate ieși încă. Urmează drumul ei pe desen!', ask: '' },
];

export class DropPathMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Steps done so far (the drop is at the last one). */
    this.done = 0;
    /** The drop's travel to the newest step, 0..1. */
    this.travel = 1;
    /** @type {{x: number, y: number}} where the drop comes from */
    this.from = { x: STEPS[0].x, y: STEPS[0].y };
    /** @type {Map<string, HTMLButtonElement>} */
    this.buttons = new Map();
  }

  begin() {
    this.done = 1;
    const buttons = shuffled(STEPS.slice(1)).map(s => {
      const b = choiceButton(s.label, { icon: s.icon, onPick: () => this.pick(s) });
      this.buttons.set(s.id, b);
      return b;
    });
    this.say(STEPS[0].ask, [choiceRow(buttons)]);
    this.ctx.hud.setCounter('💧', 1, STEPS.length);
  }

  /** @override The drop itself asks where to go. */
  guide() {
    if (this.done >= STEPS.length || this.travel < 1) return null;
    const s = STEPS[this.done - 1];
    return { id: `s${this.done}`, x: s.x, y: s.y - 44, text: 'Unde ajung acum?' };
  }

  /** @override */
  solution() {
    if (this.done >= STEPS.length || this.travel < 1) return null;
    const s = STEPS[this.done];
    return { id: `s${this.done}`, ring: { x: s.x, y: s.y, rx: 52, ry: 40 }, nodes: [this.buttons.get(s.id)] };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(12);
    const s = STEPS.slice(this.done).find(q => Math.hypot(p.x - q.x, p.y - q.y) < 60 + m || (Math.abs(p.x - q.sign[0]) < 90 + m && Math.abs(p.y - q.sign[1]) < 30 + m));
    if (s) this.pick(s);
  }

  /**
   * @private
   * @param {typeof STEPS[number]} step
   */
  pick(step) {
    if (this.locked || this.travel < 1) return;
    const b = /** @type {HTMLButtonElement} */ (this.buttons.get(step.id));
    const want = STEPS[this.done];
    if (step !== want) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(want.early);
      return;
    }
    b.classList.add('is-used');
    b.disabled = true;
    const at = STEPS[this.done - 1];
    this.from = { x: at.x, y: at.y };
    this.done += 1;
    this.travel = 0;
    this.sound(step.id === 'izbuc' ? 'chime' : 'collect');
    this.ctx.hud.setCounter('💧', this.done, STEPS.length);
    if (this.done === STEPS.length) {
      this.sayAgain('Apa a ieșit la lumină, prin izbuc! Știi tot drumul ei.');
      this.finishScene({
        doneText: 'Picătura a ajuns la izbuc!',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Ai urmărit picătura fără nicio greșeală!' : 'Ai urmărit picătura până la izbuc!',
        delay: TRAVEL + 1,
      });
    } else this.sayAgain(step.ask);
  }

  /** @param {number} dt */
  step(dt) {
    this.travel = clamp(this.travel + dt / TRAVEL, 0, 1);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#d9cdb2';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the sky over the plateau, the far hills and their forests
    drawSky(c, L, R, box.top, 470, 'day');
    drawSun(c, 560, Math.max(box.top + 70, 40), 30);
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 60, size: 0.8 });
    fillProfile(c, L, R, waves(150, [[22, 180, 1], [10, 61, 0.3]]), '#a9c9da');
    drawHaze(c, L, R, 110, 214);
    fillProfile(c, L, R, waves(190, [[14, 140, 2], [6, 47, 1]]), '#7fae84');
    drawBirds(c, L, R, Math.max(box.top + 60, 30), t, 3);
    // the rock under the ground, cut open: layers of limestone, warmer the deeper
    const rock = c.createLinearGradient(0, 214, 0, Math.max(H + 100, box.bottom));
    rock.addColorStop(0, '#e6dcc4');
    rock.addColorStop(0.5, '#d4c6a6');
    rock.addColorStop(1, '#b8a682');
    c.fillStyle = rock;
    c.fillRect(L, 222, R - L, box.bottom - 200);
    for (let k = 0, y = 262; y < box.bottom + 60; y += 48, k++) {
      c.fillStyle = k % 2 ? 'rgba(160,140,100,0.16)' : 'rgba(255,250,235,0.18)';
      c.beginPath();
      c.moveTo(L, y);
      for (let x = L; x <= R; x += 40) c.lineTo(x, y + 6 * Math.sin(x / 90 + k));
      c.lineTo(R, y + 26);
      for (let x = R; x >= L; x -= 40) c.lineTo(x, y + 26 + 6 * Math.sin(x / 90 + k + 1));
      c.closePath();
      c.fill();
    }
    // cracks where the water seeps
    c.strokeStyle = 'rgba(110,90,60,0.35)';
    c.lineWidth = 2;
    for (const [x, y] of [[120, 260], [240, 300], [330, 380], [700, 280], [900, 540], [150, 470], [480, 520]]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 10, y + 26);
      c.lineTo(x + 2, y + 48);
      c.lineTo(x + 14, y + 70);
      c.stroke();
    }
    // fossil shells in the stone, as in real limestone
    c.strokeStyle = 'rgba(140,120,90,0.4)';
    c.lineWidth = 2;
    for (const [x, y] of [[90, 330], [270, 520], [640, 560], [960, 380], [520, 280]]) {
      c.beginPath();
      for (let a = 0; a < 9; a += 0.3) c.lineTo(x + Math.cos(a) * a * 1.4, y + Math.sin(a) * a * 1.4);
      c.stroke();
    }
    // the meadow on the plateau, with grass on its edge, and the valley lower down on the right
    const meadow = c.createLinearGradient(0, 206, 0, 236);
    meadow.addColorStop(0, '#9ed06a');
    meadow.addColorStop(1, '#5f9c3f');
    c.fillStyle = meadow;
    c.fillRect(L, 210, 385 - L, 24);
    c.fillRect(428, 210, 352, 24);
    // the valley, cut out of the rock: the sky down to it, far hills and a forest on its floor
    c.save();
    c.beginPath();
    c.moveTo(780, box.top - 10);
    c.lineTo(780, 214);
    c.lineTo(800, 300);
    c.lineTo(790, 400);
    c.lineTo(812, 470);
    c.lineTo(R, 470);
    c.lineTo(R, box.top - 10);
    c.closePath();
    c.clip();
    drawSky(c, 780, R, box.top, 470, 'day');
    drawSun(c, 560, Math.max(box.top + 70, 40), 30);
    fillProfile(c, 780, R, waves(150, [[22, 180, 1], [10, 61, 0.3]]), '#a9c9da');
    drawHaze(c, 780, R, 110, 390);
    fillProfile(c, 780, R, waves(380, [[16, 120, 1]]), '#9cc2d2');
    drawHaze(c, 780, R, 330, 460);
    drawForest(c, 780, R, waves(456, [[4, 60, 0]]), { h: 70, depth: 'mid' });
    c.restore();
    // the cliff's lit face
    c.fillStyle = 'rgba(255,250,235,0.35)';
    c.beginPath();
    c.moveTo(780, 214);
    c.lineTo(800, 300);
    c.lineTo(790, 400);
    c.lineTo(812, 470);
    c.lineTo(796, 470);
    c.lineTo(776, 400);
    c.lineTo(786, 300);
    c.lineTo(768, 214);
    c.closePath();
    c.fill();
    c.fillStyle = meadow;
    c.fillRect(812, 460, R - 812, 16);
    // spruces, stones and flowers on the plateau and in the valley
    for (const [x, y, h] of [[40, 216, 120], [92, 216, 95], [-40, 216, 140], [690, 216, 110], [740, 216, 84], [640, 216, 70], [930, 464, 100], [985, 464, 76]]) drawSpruce(c, x, y, h, 'near');
    for (const [x, w, h] of [[300, 40, 22], [470, 30, 16], [370, 26, 14]]) drawStone(c, x, 216, w, h, { tone: 'lime', moss: true });
    drawMeadowLife(c, L, 780, 208, 222, t, { count: 30, flowers: 2, keep: (x) => x < 380 || x > 440 });
    drawMeadowLife(c, 830, R, 462, 470, t, { count: 10, flowers: 2 });
    // the cave: a winding tunnel from the ponor down to the izbuc, dark inside
    const cave = c.createLinearGradient(400, 240, 800, 500);
    cave.addColorStop(0, '#3b3228');
    cave.addColorStop(1, '#55493b');
    c.fillStyle = cave;
    c.beginPath();
    c.moveTo(385, 236);
    c.bezierCurveTo(390, 340, 460, 400, 560, 430);
    c.bezierCurveTo(650, 460, 710, 420, 760, 470);
    c.bezierCurveTo(785, 495, 800, 505, 812, 510);
    c.lineTo(812, 462);
    c.bezierCurveTo(800, 440, 780, 410, 760, 390);
    c.bezierCurveTo(700, 330, 650, 350, 570, 330);
    c.bezierCurveTo(490, 305, 445, 285, 430, 236);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(30,22,15,0.6)';
    c.lineWidth = 4;
    c.stroke();
    // stalactites from the roof of the tunnel, stalagmites from its floor
    for (const [x, y, len] of [[520, 314, 26], [548, 322, 16], [585, 332, 30], [625, 340, 20], [705, 350, 26], [735, 368, 14]]) {
      const g = c.createLinearGradient(x - 6, 0, x + 6, 0);
      g.addColorStop(0, '#f4eee0');
      g.addColorStop(1, '#bfb398');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 7, y - 4);
      c.quadraticCurveTo(x - 2, y + len * 0.6, x, y + len);
      c.quadraticCurveTo(x + 2, y + len * 0.6, x + 7, y - 4);
      c.closePath();
      c.fill();
    }
    for (const [x, y, len] of [[505, 412, 16], [600, 440, 22], [690, 440, 14]]) {
      c.fillStyle = '#d8cdb3';
      c.beginPath();
      c.moveTo(x - 9, y + 4);
      c.quadraticCurveTo(x - 2, y - len * 0.6, x, y - len);
      c.quadraticCurveTo(x + 2, y - len * 0.6, x + 9, y + 4);
      c.closePath();
      c.fill();
    }
    // a bat asleep under the roof
    c.fillStyle = '#1a1410';
    c.beginPath();
    c.ellipse(660, 356, 7, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(653, 350);
    c.quadraticCurveTo(642, 360, 650, 372);
    c.lineTo(660, 362);
    c.lineTo(670, 372);
    c.quadraticCurveTo(678, 360, 667, 350);
    c.fill();
    // the ponor: the hole in the meadow, with stones round its mouth
    c.fillStyle = '#2a221a';
    c.beginPath();
    c.ellipse(407, 222, 28, 10, 0, 0, Math.PI * 2);
    c.fill();
    for (const [x, w] of [[376, 18], [440, 16], [392, 10], [428, 12]]) drawStone(c, x, 226, w, w * 0.6, { tone: 'lime' });
    // the brook on the meadow, flowing to the ponor: a band of water with sparkles
    c.lineCap = 'round';
    for (const [w, col] of [[13, '#2c74b6'], [8, '#5aaee6']]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (w);
      c.beginPath();
      c.moveTo(150, 222);
      c.quadraticCurveTo(280, 214, 392, 224);
      c.stroke();
    }
    drawSparkles(c, 270, 219, 110, 2, t, 6);
    // water in the cave once the drop has gone in, and the stream out of the izbuc
    if (this.done >= 3) {
      c.strokeStyle = 'rgba(80,160,225,0.85)';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(430, 360);
      c.bezierCurveTo(540, 420, 660, 430, 806, 490);
      c.stroke();
    }
    // the izbuc: a pool welling up at the foot of the cliff, then the stream down the valley
    c.fillStyle = '#3f93d6';
    c.beginPath();
    c.ellipse(842, 474, 34, 9, 0, 0, Math.PI * 2);
    c.fill();
    for (let k = 0; k < 3; k++) {
      const rr = ((t * 0.8 + k / 3) % 1) * 30;
      c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - rr / 30)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(838, 474, rr, rr * 0.28, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (const [w, col] of [[13, '#2c74b6'], [8, '#5aaee6']]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (w);
      c.beginPath();
      c.moveTo(860, 476);
      c.quadraticCurveTo(940, 468, R, 474);
      c.stroke();
    }
    drawSparkles(c, 940, 472, 60, 2, t + 1, 5);
    // the cloud and its rain
    drawSoftCloud(c, 190, 70, 1, '#e3e9f0');
    drawSoftCloud(c, 240, 58, 0.6, '#eef2f6');
    if (this.done <= 1 || this.travel < 1) {
      c.strokeStyle = 'rgba(61,143,214,0.6)';
      c.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const x = 130 + i * 17;
        const y = 110 + ((t * 160 + i * 37) % 90);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 4, y + 14);
        c.stroke();
      }
    }
    // the signs of the places, golden once the drop has been there
    for (let i = 1; i < STEPS.length; i++) this.drawSign(c, STEPS[i], i < this.done - 1 || (i === this.done - 1 && this.travel >= 1));
    // the drop
    const to = STEPS[this.done - 1];
    const k = this.travel * this.travel * (3 - 2 * this.travel);
    const x = this.from.x + (to.x - this.from.x) * k;
    const y = this.from.y + (to.y - this.from.y) * k - Math.sin(k * Math.PI) * 30;
    drawDrop(c, x, y + Math.sin(t * 3) * 3, 24);
  }

  /** A wooden sign: the place's name and what it is. @private */
  drawSign(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof STEPS[number]} */ s, /** @type {boolean} */ been) {
    const px = (/** @type {number} */ n) => this.px(n);
    this.font(c, 15, 700);
    const w = c.measureText(s.what).width + px(22);
    const h = px(46);
    const v = this.visible();
    const x = Math.min(s.sign[0], v.right - w / 2 - px(8));
    const y = s.sign[1];
    // a thread to the place it names
    c.strokeStyle = 'rgba(60,36,14,0.75)';
    c.lineWidth = px(2);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(s.x, s.y + (y < s.y ? -30 : -6));
    c.stroke();
    fillRoundRect(c, x - w / 2, y - h / 2 + px(3), w, h, px(6), 'rgba(40,25,8,0.35)');
    fillRoundRect(c, x - w / 2, y - h / 2, w, h, px(6), '#8a5a30');
    fillRoundRect(c, x - w / 2 + px(3), y - h / 2 + px(3), w - px(6), h - px(6), px(4), been ? '#ffe08a' : '#fff3d6');
    c.fillStyle = '#4a2b10';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    this.font(c, 18);
    c.fillText(s.label.toLowerCase(), x, y - px(8));
    this.font(c, 15, 700);
    c.fillText(s.what, x, y + px(11));
  }
}

/**
 * A raindrop with a face.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} r
 */
export function drawDrop(c, x, y, r) {
  c.fillStyle = '#2a8fe0';
  c.beginPath();
  c.moveTo(x, y - r * 1.9);
  c.quadraticCurveTo(x + r * 1.1, y - r * 0.5, x + r, y + r * 0.2);
  c.arc(x, y + r * 0.2, r, 0, Math.PI);
  c.quadraticCurveTo(x - r * 1.1, y - r * 0.5, x, y - r * 1.9);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.65)';
  fillCircle(c, x - r * 0.4, y - r * 0.4, r * 0.22);
  c.fillStyle = '#10305a';
  fillCircle(c, x - r * 0.3, y + r * 0.1, r * 0.11);
  fillCircle(c, x + r * 0.3, y + r * 0.1, r * 0.11);
  c.strokeStyle = '#10305a';
  c.lineWidth = r * 0.08;
  c.beginPath();
  c.arc(x, y + r * 0.3, r * 0.3, 0.2, Math.PI - 0.2);
  c.stroke();
}

/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
export function drawCloud(c, x, y, s) {
  c.fillStyle = '#f4f7fb';
  for (const [dx, dy, r] of [[-70, 10, 38], [-25, -12, 50], [30, -5, 46], [75, 12, 34], [0, 20, 40]]) {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    c.fill();
  }
}

/**
 * A small spruce for the scenes.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 * @param {number} h
 */
export function drawTinySpruce(c, x, y, h) {
  c.fillStyle = '#5d4027';
  c.fillRect(x - h * 0.04, y - h * 0.15, h * 0.08, h * 0.15);
  c.fillStyle = '#2f6b3a';
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * 0.2;
    const w = h * (0.14 + i * 0.07);
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x + w, top + h * 0.32);
    c.lineTo(x - w, top + h * 0.32);
    c.closePath();
    c.fill();
  }
}
