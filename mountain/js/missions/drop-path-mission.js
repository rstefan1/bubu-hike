/**
 * @file Stop mission "Drumul picăturii" (Poiana Ponor): where does the
 * water of the plateau go? A cut through the limestone shows the cloud,
 * the meadow with its brook, the ponor (the hole where the brook goes into
 * the ground), the cave under the plateau and the izbuc (the spring where
 * the water comes out again, down in the valley).
 *
 * A raindrop waits in the cloud. The panel holds the four steps of its way,
 * shuffled; the child picks them in order and the drop travels to each
 * place in the picture, which gets its name. A step out of order is a
 * gentle mistake, with a word about why.
 *
 * Configuration (besides id/title/text): fact.
 */

import { TAU, clamp } from '../../../shared/js/core/math.js';
import { fillCircle, roundRectPath } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene, shuffled } from './kit/hike-scene.js';

/** The design box of the scene. */
const W = 1000;
const H = 600;
/** Seconds the drop takes from one place to the next. */
const TRAVEL = 1.6;

/**
 * The steps of the drop's way, in order: where it goes in the picture,
 * the name written there, and what is said when a step is picked too early.
 */
const STEPS = [
  { id: 'rain', label: 'Ploaia', icon: '🌧️', x: 190, y: 120, name: 'ploaia', early: '' },
  { id: 'ponor', label: 'Ponorul', icon: '🕳️', x: 405, y: 250, name: 'ponorul', early: 'Mai întâi picătura trebuie să ajungă pe pământ, în pârâu.' },
  { id: 'cave', label: 'Peștera', icon: '🦇', x: 610, y: 420, name: 'peștera', early: 'În peșteră apa intră numai printr-o gaură în pământ: ponorul.' },
  { id: 'izbuc', label: 'Izbucul', icon: '💧', x: 860, y: 498, name: 'izbucul', early: 'Ca să iasă la izbuc, apa trece mai întâi pe sub pământ, prin peșteră.' },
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
  }

  begin() {
    this.done = 1;
    const buttons = shuffled(STEPS.slice(1)).map(s => choiceButton(s.label, { icon: s.icon, onPick: b => this.pick(s, b) }));
    this.say('Picătura a căzut din nor. Unde ajunge mai departe?', [choiceRow(buttons)]);
    this.ctx.hud.setCounter('💧', 1, STEPS.length);
  }

  /**
   * @private
   * @param {typeof STEPS[number]} step
   * @param {HTMLButtonElement} b
   */
  pick(step, b) {
    if (this.locked || this.travel < 1) return;
    const want = STEPS[this.done];
    if (step !== want) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(step.early || 'Nu încă. Gândește-te pe unde trece apa.');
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
      this.sayAgain('Apa a ieșit din nou la lumină, la izbuc!');
      this.finishScene({
        doneText: 'Ploaia → ponorul → peștera → izbucul',
        stars: starsForMistakes(this.mistakes, 2, 0),
        result: this.mistakes === 0 ? 'Ai urmărit picătura fără nicio greșeală!' : 'Ai urmărit picătura până la izbuc!',
        delay: TRAVEL + 1,
      });
    } else this.sayAgain(['', '', 'Picătura a intrat în pământ. Și acum?', 'E întuneric aici. Pe unde iese apa?'][this.done]);
  }

  /** @param {number} dt */
  step(dt) {
    this.travel = clamp(this.travel + dt / TRAVEL, 0, 1);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#9fd3f2';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
    const v = this.view;
    // the rock goes on beyond the picture, to the edges of the screen
    c.fillStyle = '#d9d2bf';
    const ground = v.y + 230 * v.k;
    c.fillRect(r.left, ground, r.right - r.left, r.bottom - ground);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    // the limestone, in layers
    c.fillStyle = '#d9d2bf';
    c.fillRect(-2000, 230, W + 4000, H + 2000);
    c.strokeStyle = 'rgba(120,105,80,0.25)';
    c.lineWidth = 3;
    for (let y = 280; y < H + 300; y += 55) {
      c.beginPath();
      c.moveTo(-2000, y);
      c.lineTo(W + 2000, y + 8);
      c.stroke();
    }
    // the meadow on the plateau, and the valley lower down on the right
    c.fillStyle = '#7fbf5a';
    c.fillRect(-2000, 214, 2000 + 385, 22);
    c.fillRect(428, 214, 352, 22);
    c.fillStyle = '#9fd3f2';
    c.fillRect(780, -2000, 2000, 2000 + 470);
    c.fillStyle = '#d9d2bf';
    c.beginPath();
    c.moveTo(780, 214);
    c.lineTo(800, 300);
    c.lineTo(790, 400);
    c.lineTo(812, 470);
    c.lineTo(W + 2000, 470);
    c.lineTo(W + 2000, H + 2000);
    c.lineTo(780, H + 2000);
    c.closePath();
    c.fill();
    c.fillStyle = '#7fbf5a';
    c.fillRect(812, 462, 2000, 14);
    // spruces on the plateau and in the valley
    for (const [x, y, h] of [[60, 216, 120], [110, 216, 90], [690, 216, 110], [740, 216, 80], [930, 464, 100]]) drawTinySpruce(c, x, y, h);
    // the cave: a winding tunnel from the ponor down to the izbuc
    c.fillStyle = '#4b4236';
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
    // stalactites
    c.fillStyle = '#e8e2d2';
    for (const [x, y] of [[520, 316], [565, 330], [615, 340], [705, 348]]) {
      c.beginPath();
      c.moveTo(x - 6, y);
      c.lineTo(x + 6, y);
      c.lineTo(x, y + 22);
      c.closePath();
      c.fill();
    }
    // the brook on the meadow, flowing to the ponor
    c.strokeStyle = '#3d8fd6';
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(160, 222);
    c.quadraticCurveTo(280, 214, 395, 226);
    c.stroke();
    // water in the cave once the drop has gone in, and the stream out of the izbuc
    if (this.done >= 3) {
      c.strokeStyle = 'rgba(61,143,214,0.8)';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(430, 360);
      c.bezierCurveTo(540, 420, 660, 430, 806, 490);
      c.stroke();
    }
    c.strokeStyle = '#3d8fd6';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(814, 486);
    c.quadraticCurveTo(900, 470, W + 60, 474);
    c.stroke();
    // the cloud and its rain
    drawCloud(c, 190, 70, 1);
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
    // the names of the places reached
    this.font(c, 17);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < this.done; i++) {
      const s = STEPS[i];
      if (i === this.done - 1 && this.travel < 1) continue;
      const lx = s.x + (s.id === 'izbuc' ? 30 : s.id === 'cave' ? 0 : 70);
      const ly = s.y + (s.id === 'cave' ? 70 : s.id === 'izbuc' ? 50 : s.id === 'rain' ? -60 : -40);
      label(c, this, lx, ly, `${i + 1}. ${s.name}`);
    }
    // the drop
    const to = STEPS[this.done - 1];
    const k = this.travel * this.travel * (3 - 2 * this.travel);
    const x = this.from.x + (to.x - this.from.x) * k;
    const y = this.from.y + (to.y - this.from.y) * k - Math.sin(k * Math.PI) * 30;
    drawDrop(c, x, y + Math.sin(t * 3) * 3, 22);
  }
}

/**
 * A white label with its text (the font is already set).
 * @param {CanvasRenderingContext2D} c
 * @param {HikeScene} scene
 * @param {number} x
 * @param {number} y
 * @param {string} text
 */
function label(c, scene, x, y, text) {
  const w = c.measureText(text).width + scene.px(18);
  const h = scene.px(28);
  c.fillStyle = 'rgba(255,255,255,0.92)';
  c.beginPath();
  roundRectPath(c, x - w / 2, y - h / 2, w, h, h / 2);
  c.fill();
  c.fillStyle = '#1b2440';
  c.fillText(text, x, y + scene.px(1));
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
