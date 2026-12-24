/**
 * @file Stop mission "De ce nu îngheață?" (Lacul Ochiul Beiului): the lake
 * is fed all the time by a karst spring (izbuc) that comes up from under
 * the ground, and its water stays between 4 and 8 °C the whole year.
 *
 *   1. Autumn: the child touches the air and the lake; Bubu's thermometer
 *      goes there and its column rises to the reading, which stays written
 *      on the place's sign.
 *   2. Winter comes over the same valley, with snow. The child measures
 *      again: the air is at 0 °C, where water freezes, but the lake shows
 *      the same 7 °C as in autumn.
 *   3. One question: where does the lake's warm water come from? From
 *      under the ground. The spring under the lake lights up.
 *
 * A wrong answer is a gentle mistake, with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawDriftingClouds, drawForest, drawMeadowLife, drawSky, drawSparkles, drawStone, fillProfile, waves } from '../gfx/scenery.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawSceneSnowfall } from '../gfx/winter-scenery.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { drawTallSpruce } from '../world/biomes/summer.js';
import { drawSnowySpruce } from '../world/biomes/winter.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 900;
const H = 620;
/** The lake: round like an eye, blue-green. */
const LAKE = { x: 560, y: 412, rx: 330, ry: 96 };
/** Where the spring comes up in it. */
const SPRING = { x: 560, y: 400 };
/** The places to measure: where the thermometer stands (its bulb), and the readings in autumn and in winter (°C). */
const PLACES = [
  { id: 'air', label: 'Aerul', x: 150, y: 330, temps: [14, 0] },
  { id: 'lake', label: 'Lacul', x: 560, y: 400, temps: [7, 7] },
];
/** The length of the thermometer and its highest mark. */
const TUBE = 150;
const MOST = 20;

export class SpringLakeMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** 0 autumn, 1 winter. */
    this.season = 0;
    /** How much of the winter shows (0..1). */
    this.winter = 0;
    /** The thermometer: where it is, where it goes, its column (°C), the place it measures. */
    this.thermo = { x: 340, y: 590, tx: 340, ty: 590, temp: 10, place: -1 };
    /** @type {Array<number | null>} the readings of this season */
    this.readings = PLACES.map(() => null);
    this.asked = false;
    /** @type {HTMLButtonElement[]} */
    this.buttons = [];
    /** When the right answer was given (the spring lights up), or -1. */
    this.solvedAt = -1;
  }

  begin() {
    this.say('E toamnă. Atinge aerul și lacul, ca să vezi câte grade au.');
    this.ctx.hud.setCounter('💧', 0, 4);
  }

  /** @override */
  guide() {
    if (this.asked) return null;
    if (this.thermo.place >= 0) return null;
    const i = this.readings.findIndex(r => r === null);
    if (i < 0) return null;
    const p = PLACES[i];
    return { id: `${this.season}-${i}`, x: p.x, y: p.y - 66, text: i ? 'Atinge lacul' : 'Atinge aerul', ring: { x: p.x, y: p.y, rx: 52 }, always: this.season === 0 && i === 0 };
  }

  /** @override */
  solution() {
    return this.asked ? { id: 'ask', nodes: [this.buttons[0]] } : null;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.asked || this.thermo.place >= 0) return;
    const inLake = ((p.x - LAKE.x) / LAKE.rx) ** 2 + ((p.y - LAKE.y) / LAKE.ry) ** 2 < 1;
    const i = inLake ? 1 : p.x < 320 && p.y < 460 ? 0 : -1;
    if (i < 0 || this.readings[i] !== null) return;
    this.thermo.tx = PLACES[i].x;
    this.thermo.ty = PLACES[i].y;
    this.thermo.place = i;
    this.sound('whoosh');
  }

  /** @param {number} dt */
  step(dt) {
    this.winter += Math.sign(this.season - this.winter) * Math.min(Math.abs(this.season - this.winter), dt * 0.7);
    const th = this.thermo;
    const k = Math.min(1, dt * 4);
    th.x += (th.tx - th.x) * k;
    th.y += (th.ty - th.y) * k;
    if (th.place < 0 || Math.hypot(th.tx - th.x, th.ty - th.y) > 4) return;
    // the column creeps to the reading
    const want = PLACES[th.place].temps[this.season];
    th.temp += Math.sign(want - th.temp) * Math.min(Math.abs(want - th.temp), dt * 8);
    if (Math.abs(th.temp - want) > 0.05) return;
    this.readings[th.place] = want;
    this.sound('ding');
    this.ctx.hud.setCounter('💧', this.season * 2 + this.readings.filter(r => r !== null).length, 4);
    const both = this.readings.every(r => r !== null);
    const at = th.place;
    th.place = -1;
    if (!both) {
      const other = at ? 'Acum atinge aerul.' : 'Acum atinge lacul.';
      this.sayAgain(this.season && !at ? `Aerul are 0 grade: apa îngheață! ${other}` : `${PLACES[at].label} are ${want} grade. ${other}`);
      return;
    }
    this.locked = true;
    if (this.season === 0) {
      this.sayAgain('Aerul are 14 grade, iar lacul are 7. Uite, vine iarna!');
      this.later(() => {
        this.season = 1;
        this.sound('whoosh');
        th.tx = 340;
        th.ty = 590;
      }, 2000);
      this.later(() => {
        this.readings = PLACES.map(() => null);
        this.locked = false;
        this.sayAgain('Acum e iarnă și ger. Măsoară din nou aerul și lacul!');
      }, 3700);
      return;
    }
    this.sayAgain('Tot 7 grade! Aerul s-a răcit, dar lacul nu.');
    this.later(() => this.ask(), 2400);
  }

  /** @private */
  ask() {
    this.asked = true;
    this.locked = false;
    this.buttons = [
      choiceButton('De sub pământ', { onPick: b => this.answer(true, b) }),
      choiceButton('Din zăpadă', { onPick: b => this.answer(false, b) }),
    ];
    this.say('Lacul e la fel de cald și iarna. De unde crezi că vine apa lui?', [choiceRow(this.buttons)]);
  }

  /** @private @param {boolean} right @param {HTMLButtonElement} b */
  answer(right, b) {
    if (this.locked) return;
    if (!right) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Zăpada e foarte rece și ar răci lacul. Privește cercurile din mijlocul apei!');
      return;
    }
    b.classList.add('is-right');
    this.solvedAt = this.time;
    this.sound('sparkle');
    this.sayAgain('Da! Apa iese de sub pământ, unde nu e niciodată ger.');
    this.finishScene({
      doneText: 'Acum știi de ce Ochiul Beiului nu îngheață!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai ghicit din prima!' : 'Ai aflat secretul lacului!',
      delay: 3,
    });
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    const base = c.globalAlpha;
    if (this.winter < 1) this.drawValley(c, L, R, box.top, bottom, t, false);
    if (this.winter > 0) {
      c.globalAlpha = base * this.winter;
      this.drawValley(c, L, R, box.top, bottom, t, true);
      c.globalAlpha = base;
    }
    this.drawWater(c, L, R, bottom, t);
    if (this.winter > 0) {
      c.globalAlpha = base * this.winter;
      drawSceneSnowfall(c, L, R, box.top, bottom, t, 70);
      c.globalAlpha = base;
    }
    drawBubu(c, 270, 566, 96, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(270, 566);
    drawMountainHat(c, 96);
    c.restore();
    this.drawThermometer(c);
    PLACES.forEach((pl, i) => this.drawSign(c, pl, this.readings[i]));
  }

  /** The gorge with its white cliffs, its woods and the bank, in autumn or under snow. @private */
  drawValley(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ top, /** @type {number} */ bottom, /** @type {number} */ t, /** @type {boolean} */ snow) {
    drawSky(c, L, R, top, 260, snow ? 'fog' : 'day');
    drawDriftingClouds(c, L, R, top, t, { count: snow ? 5 : 3, tone: snow ? '#eef2f8' : '#ffffff' });
    // far wooded slope
    const far = waves(150, [[34, 190, 0.2], [12, 70, 1.4]]);
    fillProfile(c, L, R, far, snow ? '#b9c7d6' : '#a08a55');
    const woods = snow ? ['#dfe8f1', '#cbd8e5', '#f1f6fb', '#aebfcf'] : ['#c8742a', '#d9a531', '#b4532a', '#e0b23c'];
    for (let row = 0; row < 3; row++) {
      for (let x = L, i = row; x < R; x += 24, i++) {
        const y = far(x) + 16 + row * 26;
        c.fillStyle = woods[(i * 7 + row) % 4];
        fillCircle(c, x + ((i * 13) % 10), y, 17);
        c.fillStyle = snow ? 'rgba(255,255,255,0.7)' : 'rgba(255,240,190,0.3)';
        fillCircle(c, x + ((i * 13) % 10) - 4, y - 6, 8);
      }
    }
    // the white limestone cliffs of the gorge, on both sides
    for (const [x, w, h, k] of [[L + 60, 300, 230, 1], [R - 120, 380, 260, 2]]) {
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, '#f3ede0');
      g.addColorStop(0.5, '#d9d0bd');
      g.addColorStop(1, '#a89f8b');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w / 2, 330);
      for (let i = 0; i <= 10; i++) c.lineTo(x - w / 2 + (w * i) / 10, 330 - h * Math.sin((Math.PI * (i + 0.6)) / 11.2) - ((i * 37 * k) % 34));
      c.lineTo(x + w / 2, 330);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(90,80,60,0.3)';
      c.lineWidth = 3;
      for (let i = 1; i < 7; i++) {
        c.beginPath();
        c.moveTo(x - w * 0.36 + i * w * 0.1, 330 - h * 0.76 + ((i * 29) % 50));
        c.lineTo(x - w * 0.38 + i * w * 0.105, 330 - h * 0.2);
        c.stroke();
      }
    }
    drawForest(c, L, R, waves(306, [[8, 90, 0]]), { h: 84, gap: 32, depth: snow ? 'far' : 'mid', band: snow ? '#8fa6b0' : '#3d6b42' });
    // the bank round the lake
    const g = c.createLinearGradient(0, 290, 0, bottom);
    for (const [at, col] of /** @type {Array<[number, string]>} */ (snow ? [[0, '#dbe6f1'], [0.4, '#f5f9fd'], [1, '#d3e0ee']] : [[0, '#a59a4c'], [0.4, '#b7a856'], [1, '#7f7d3c']])) g.addColorStop(at, col);
    fillProfile(c, L, R, waves(306, [[8, 90, 0]]), g, bottom);
    if (!snow) {
      drawMeadowLife(c, L, R, 330, bottom, t, { count: 50, flowers: 0, keep: (x, y) => ((x - LAKE.x) / (LAKE.rx + 40)) ** 2 + ((y - LAKE.y) / (LAKE.ry + 34)) ** 2 > 1 });
      for (let i = 0; i < 60; i++) {
        c.fillStyle = woods[i % 4];
        c.beginPath();
        c.ellipse(L + ((i * 0.618) % 1) * (R - L), 340 + ((i * 0.414) % 1) * (bottom - 350), 6, 3, i, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (snow) for (const [x, h] of [[L + 46, 380], [R - 60, 400]]) drawSnowySpruce(c, x, 432, h, 0.3);
    else for (const [x, h] of [[L + 46, 380], [R - 60, 400]]) drawTallSpruce(c, x, 432, h, 0.3);
    if (snow) {
      // the beech, bare, with snow on its boughs
      const x = 60;
      for (const [w, col, up] of /** @type {Array<[number, string, number]>} */ ([[16, '#8c877e', 0], [6, '#ffffff', 7]])) {
        c.strokeStyle = col;
        c.lineCap = 'round';
        for (const [x0, y0, x1, y1, f] of [[x, 470, x, 230, 1], [x, 330, x + 100, 262, 0.6], [x, 300, x - 80, 220, 0.6], [x, 250, x + 60, 160, 0.5], [x, 260, x - 40, 150, 0.5]]) {
          if (up && x0 === x1) continue;
          c.lineWidth = w * f;
          c.beginPath();
          c.moveTo(x0, y0 - up);
          c.lineTo(x1, y1 - up);
          c.stroke();
        }
      }
    } else {
      drawAutumnBeech(c, 60, 470, 380, 0.55);
    }
    drawSquirrel(c, 74, 494, 78, { t, facing: 1 });
    for (const [x, y, w, h] of [[LAKE.x - 300, 482, 70, 36], [LAKE.x - 236, 506, 50, 24], [LAKE.x + 250, 498, 78, 38]]) {
      drawStone(c, x, y, w, h, { tone: 'lime', moss: !snow });
      if (!snow) continue;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(x, y - h * 0.9, w * 0.4, h * 0.26, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The lake: turquoise at the rim, deep in the middle, the spring stirring it. It never freezes. @private */
  drawWater(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ bottom, /** @type {number} */ t) {
    c.fillStyle = '#8f8a6c';
    c.beginPath();
    c.ellipse(LAKE.x, LAKE.y + 6, LAKE.rx + 12, LAKE.ry + 12, 0, 0, Math.PI * 2);
    c.fill();
    const g = c.createRadialGradient(SPRING.x, SPRING.y, 8, LAKE.x, LAKE.y, LAKE.rx);
    g.addColorStop(0, '#0f5a6c');
    g.addColorStop(0.35, '#1d8595');
    g.addColorStop(0.75, '#3fb6b6');
    g.addColorStop(1, '#a4e8da');
    c.fillStyle = g;
    c.save();
    c.beginPath();
    c.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
    c.fill();
    c.clip();
    // the woods and the cliffs mirrored near the far bank
    for (let x = LAKE.x - LAKE.rx, i = 0; x < LAKE.x + LAKE.rx; x += 26, i++) {
      c.fillStyle = i % 3 ? 'rgba(14,66,58,0.28)' : 'rgba(240,236,214,0.25)';
      const w = Math.sin(t * 1.4 + i) * 3;
      c.beginPath();
      c.moveTo(x - 15, LAKE.y - LAKE.ry);
      c.quadraticCurveTo(x - 6 + w, LAKE.y - LAKE.ry + 34, x + w, LAKE.y - LAKE.ry + 58 + ((i * 17) % 22));
      c.quadraticCurveTo(x + 8 + w, LAKE.y - LAKE.ry + 34, x + 15, LAKE.y - LAKE.ry);
      c.fill();
    }
    c.restore();
    drawSparkles(c, LAKE.x, LAKE.y + 24, LAKE.rx * 0.7, 46, t, 16);
    // the spring: rings spreading where the water comes up
    const lit = this.solvedAt >= 0;
    for (let k = 0; k < 4; k++) {
      const f = (t * (lit ? 0.7 : 0.4) + k / 4) % 1;
      const r = 20 + f * (lit ? 190 : 110);
      c.strokeStyle = lit ? `rgba(255,226,120,${0.9 * (1 - f)})` : `rgba(255,255,255,${0.75 * (1 - f)})`;
      c.lineWidth = lit ? 6 : 3;
      c.beginPath();
      c.ellipse(SPRING.x, SPRING.y, r, r * 0.3, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (let k = 0; k < 9; k++) {
      const f = (t * 0.5 + k * 0.37) % 1;
      c.fillStyle = `rgba(255,255,255,${0.7 * (1 - f)})`;
      fillCircle(c, SPRING.x + Math.sin(k * 2.4 + t) * 34, SPRING.y + 24 - f * 34, 3 + (k % 3) * 1.5);
    }
    // in winter the warm water steams
    if (this.winter > 0) {
      for (let k = 0; k < 9; k++) {
        const f = (t * 0.16 + k / 9) % 1;
        c.fillStyle = `rgba(255,255,255,${0.32 * this.winter * Math.sin(f * Math.PI)})`;
        c.beginPath();
        c.ellipse(LAKE.x - 250 + k * 62 + Math.sin(t * 0.6 + k) * 16, LAKE.y - 20 - f * 110, 46 + f * 26, 14 + f * 12, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  /** A wooden sign over a place: its name, and its reading once measured. @private */
  drawSign(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof PLACES[number]} */ pl, /** @type {number | null} */ r) {
    if (r === null) return;
    this.font(c, 19);
    const text = `${pl.label}: ${r} °C`;
    const w = c.measureText(text).width + this.px(24);
    const h = this.px(34);
    const y = pl.y - TUBE - 34 - h;
    const x = Math.max(this.visible().left + w / 2 + this.px(8), pl.x);
    fillRoundRect(c, x - w / 2, y + this.px(3), w, h, this.px(6), 'rgba(40,25,8,0.35)');
    fillRoundRect(c, x - w / 2, y, w, h, this.px(6), '#8a5a30');
    fillRoundRect(c, x - w / 2 + this.px(3), y + this.px(3), w - this.px(6), h - this.px(6), this.px(4), r ? '#fff3d6' : '#dff0ff');
    c.fillStyle = r ? '#4a2b10' : '#1f4f86';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + h / 2 + this.px(1));
  }

  /** The thermometer on its wooden board, with marks from 0 to 20 °C; its bulb is where it measures. @private */
  drawThermometer(/** @type {CanvasRenderingContext2D} */ c) {
    const { x, y, temp } = this.thermo;
    const top = y - TUBE;
    fillRoundRect(c, x - 36, top - 18, 76, TUBE + 40, 14, 'rgba(40,25,8,0.3)');
    fillRoundRect(c, x - 38, top - 22, 76, TUBE + 40, 14, '#8a5a30');
    fillRoundRect(c, x - 33, top - 17, 66, TUBE + 30, 10, '#fff6e2');
    fillRoundRect(c, x - 19, top - 8, 14, TUBE, 7, '#dfe8ee');
    const span = TUBE - 26;
    const f = Math.max(0, Math.min(1, temp / MOST));
    c.fillStyle = '#e53935';
    c.fillRect(x - 17, y - 18 - f * span, 10, f * span + 14);
    fillCircle(c, x - 12, y - 6, 13);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    fillCircle(c, x - 16, y - 10, 3.5);
    c.fillStyle = '#4a3a28';
    c.font = '800 17px "Baloo 2", system-ui, sans-serif';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    for (const v of [0, 5, 10, 15, 20]) {
      const vy = y - 18 - (v / MOST) * span;
      c.fillRect(x - 3, vy - 1, v % 10 ? 5 : 9, 2.4);
      if (v % 10 === 0) c.fillText(String(v), x + 9, vy + 1);
    }
  }
}
