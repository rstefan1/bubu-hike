/**
 * @file Stop mission "De ce nu îngheață?" (Lacul Ochiul Beiului): the lake
 * is fed all the time by a karst spring (izbuc) that comes up from under
 * the ground on its far side, and its water stays between 4 and 8 °C the
 * whole year. Bubu has a thermometer: the child touches the three places
 * to measure (the air, the Beu brook flowing out, the lake by the spring),
 * the thermometer goes there and its column rises to the reading, which
 * stays written by the place. Then a question: in January the air has
 * −10 °C; what does the lake have then? The water from under the ground
 * keeps its warmth: about 6 °C, so the lake never freezes.
 *
 * A wrong answer is a gentle mistake, with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawDriftingClouds, drawSky, drawSparkles, fillProfile, waves } from '../gfx/scenery.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { drawSpruce } from '../world/biomes/summer.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** The lake: an eye, blue-green. */
const LAKE = { x: 470, y: 380, rx: 330, ry: 95 };
/** The spring, on the lake's far side, where the water comes up. */
const SPRING = { x: 520, y: 312 };

/** The places to measure: where the thermometer stands, its reading (°C, an October noon). */
const PLACES = [
  { id: 'air', label: 'Aerul', x: 120, y: 300, temp: 14 },
  { id: 'brook', label: 'Pârâul Beu', x: 870, y: 450, temp: 10 },
  { id: 'lake', label: 'Lacul, la izbuc', x: SPRING.x, y: SPRING.y + 10, temp: 7 },
];

export class SpringLakeMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** The thermometer: where it is, where it goes, its column (°C) and the place it measures. */
    this.thermo = { x: 330, y: 590, tx: 330, ty: 590, temp: 12, place: -1 };
    /** @type {Array<number | null>} the readings written by each place */
    this.readings = PLACES.map(() => null);
    this.asked = false;
  }

  begin() {
    this.say('Atinge fiecare loc unde vrei să măsori: aerul, pârâul, lacul. Termometrul merge acolo și arată câte grade sunt.');
    this.counter();
  }

  /** @private */
  counter() {
    this.ctx.hud.setCounter('💧', this.readings.filter(r => r !== null).length, PLACES.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.asked) return;
    const i = PLACES.findIndex(pl => Math.hypot(p.x - pl.x, p.y - pl.y) < 70 + this.px(8));
    if (i < 0 || this.readings[i] !== null) return;
    // (below its label, so the reading stays readable)
    this.thermo.tx = PLACES[i].x + 54;
    this.thermo.ty = PLACES[i].y + 104;
    this.thermo.place = i;
    this.sound('whoosh');
  }

  /** @param {number} dt */
  step(dt) {
    const th = this.thermo;
    const k = Math.min(1, dt * 4);
    th.x += (th.tx - th.x) * k;
    th.y += (th.ty - th.y) * k;
    if (th.place < 0) return;
    const pl = PLACES[th.place];
    if (Math.hypot(th.tx - th.x, th.ty - th.y) > 4) return;
    // the column creeps to the reading
    th.temp += Math.sign(pl.temp - th.temp) * Math.min(Math.abs(pl.temp - th.temp), dt * 6);
    if (Math.abs(th.temp - pl.temp) > 0.05) return;
    this.readings[th.place] = pl.temp;
    th.place = -1;
    this.sound('ding');
    this.counter();
    if (this.readings.some(r => r === null)) {
      this.sayAgain(`${pl.label}: ${pl.temp} °C. Unde mai măsori?`);
      return;
    }
    this.ask();
  }

  /** @private */
  ask() {
    this.asked = true;
    const opts = [
      choiceButton('−10 °C: îngheață', { onPick: b => this.answer(0, b) }),
      choiceButton('Tot cam 6 °C', { onPick: b => this.answer(1, b) }),
      choiceButton('20 °C', { onPick: b => this.answer(2, b) }),
    ];
    this.say('Lacul primește mereu apă de sub pământ, din izbuc. În ianuarie, aerul are −10 °C. Câte grade are atunci apa lacului, la izbuc?', [choiceRow(opts)]);
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  answer(i, b) {
    if (this.locked) return;
    if (i !== 1) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(i === 0
        ? 'Apa care vine de sub pământ nu se răcește ca aerul: sub pământ e la fel de cald iarna și vara. Mai încearcă!'
        : 'Așa de caldă nu e nici vara. Apa de sub pământ are aproape aceeași temperatură tot anul. Mai încearcă!');
      return;
    }
    b.classList.add('is-right');
    this.sayAgain('Da! Apa de sub pământ are între 4 și 8 °C tot anul. De aceea lacul nu îngheață niciodată.');
    this.finishScene({
      doneText: 'Acum știi de ce Ochiul Beiului nu îngheață!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai ghicit din prima!' : 'Ai aflat secretul lacului!',
      delay: 1.6,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#7f7a45';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    drawSky(c, L, R, box.top, 230, 'day');
    drawDriftingClouds(c, L, R, box.top, t, { count: 3, band: 50 });
    // the valley's slopes: firs and autumn beeches
    const hill = waves(200, [[40, 170, 0.2], [14, 70, 1.4]]);
    fillProfile(c, L, R, hill, '#6f6a3a');
    for (let x = L, i = 0; x < R; x += 22, i++) {
      if (i % 3 === 0) drawSpruce(c, x, hill(x) + 40, 70, 'mid');
      else {
        c.fillStyle = ['#c8742a', '#d9a531', '#b4532a', '#e0b23c'][i % 4];
        c.beginPath();
        c.ellipse(x, hill(x) + 22, 16, 16, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // the meadow round the lake
    c.fillStyle = '#a99f58';
    c.fillRect(L, 270, R - L, bottom - 270);
    // the lake: deep blue-green in the middle, turquoise at the edges, like an eye
    const g = c.createRadialGradient(LAKE.x, LAKE.y, 10, LAKE.x, LAKE.y, LAKE.rx);
    g.addColorStop(0, '#1f6f7a');
    g.addColorStop(0.55, '#2f9fa6');
    g.addColorStop(1, '#7fd9cf');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
    c.fill();
    // the firs mirrored in it
    c.save();
    c.beginPath();
    c.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
    c.clip();
    c.globalAlpha = 0.25;
    for (let x = LAKE.x - LAKE.rx; x < LAKE.x + LAKE.rx; x += 40) {
      c.fillStyle = '#1d4a3a';
      c.beginPath();
      c.moveTo(x - 14, LAKE.y - LAKE.ry + 4);
      c.lineTo(x, LAKE.y - LAKE.ry + 60);
      c.lineTo(x + 14, LAKE.y - LAKE.ry + 4);
      c.fill();
    }
    c.restore();
    drawSparkles(c, LAKE.x, LAKE.y + 20, LAKE.rx * 0.7, 40, t, 14);
    // the spring: rings spreading where the water comes up from below
    for (let k = 0; k < 3; k++) {
      const rr = ((t * 0.6 + k / 3) % 1) * 46;
      c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - rr / 46)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(SPRING.x, SPRING.y, rr, rr * 0.3, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // the Beu flowing out of the lake, to the right
    c.fillStyle = '#5fc0bb';
    c.beginPath();
    c.moveTo(LAKE.x + LAKE.rx - 30, LAKE.y + 20);
    c.quadraticCurveTo(870, 420, R, 470);
    c.lineTo(R, 520);
    c.quadraticCurveTo(860, 480, LAKE.x + LAKE.rx - 50, LAKE.y + 60);
    c.closePath();
    c.fill();
    // a beech on the left, its branch for the air reading; Tomiță on it
    drawAutumnBeech(c, L + 90, 470, 360, 0.55);
    c.strokeStyle = '#8c877e';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(L + 100, 300);
    c.lineTo(160, 290);
    c.stroke();
    drawSquirrel(c, 70, 288, 84, { t, facing: 1 });
    // the places to measure, ringed until measured, their readings written
    PLACES.forEach((pl, i) => {
      const r = this.readings[i];
      if (r === null && !this.asked) {
        c.strokeStyle = `rgba(255,207,63,${0.5 + 0.35 * Math.sin(t * 4 + i)})`;
        c.lineWidth = 4;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.arc(pl.x, pl.y, 46, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
      this.font(c, 15, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const text = r === null ? pl.label : `${pl.label}: ${r} °C`;
      const w = c.measureText(text).width + this.px(16);
      fillRoundRect(c, pl.x - w / 2, pl.y - 74 - this.px(26), w, this.px(26), this.px(9), r === null ? 'rgba(255,250,235,0.92)' : '#ffe08a');
      c.fillStyle = '#2b3a2a';
      c.fillText(text, pl.x, pl.y - 74 - this.px(13));
    });
    drawBubu(c, 250, 548, 84, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(250, 548);
    drawMountainHat(c, 84);
    c.restore();
    this.drawThermometer(c);
  }

  /** The thermometer: a glass tube with a red column, its scale from −10 to 20 °C. @private @param {CanvasRenderingContext2D} c */
  drawThermometer(c) {
    const { x, y, temp } = this.thermo;
    const top = y - 150;
    const bot = y - 20;
    fillRoundRect(c, x - 22, top - 14, 44, 160, 14, 'rgba(255,255,255,0.92)');
    c.strokeStyle = '#7a8a96';
    c.lineWidth = 2;
    c.strokeRect(x - 22, top - 14, 44, 160);
    fillRoundRect(c, x - 5, top, 10, bot - top, 5, '#e6eef3');
    const f = (Math.max(-10, Math.min(20, temp)) + 10) / 30;
    c.fillStyle = '#e53935';
    c.fillRect(x - 4, bot - f * (bot - top), 8, f * (bot - top));
    c.beginPath();
    c.arc(x, bot + 6, 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#4a5560';
    c.font = `700 11px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'left';
    for (const v of [-10, 0, 10, 20]) {
      const vy = bot - ((v + 10) / 30) * (bot - top);
      c.fillRect(x + 6, vy - 1, 6, 2);
      c.fillText(String(v), x + 12, vy);
    }
  }
}
