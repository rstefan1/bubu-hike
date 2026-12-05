/**
 * @file Travel mission "Termometrul care coboară" (Bușteni → Babele, in the
 * cable car): the whole ride is a scene inside the cabin, which covers the
 * trail while it climbs (the hiker walks on behind it, unseen, and comes
 * out of it by the upper station, on the plateau).
 *
 * Out of the big window the walls of Caraiman slide down as the cabin
 * rises over the snowy spruces; inside, an altimeter counts the metres,
 * a thermometer hangs by the window and a small board waits for a graph.
 * At 1000, 1500 and 2000 m the cabin slows to a stop until the child
 * touches the thermometer: its reading goes on the graph as a point (the
 * higher, the colder: about 3 degrees less every 500 metres). Then, before
 * Babele, the cabin waits once more: the child slides the big thermometer
 * to what they think it will show up at Babele (2200 m) and says it is
 * their guess. The cabin arrives, the real reading comes, about −5 °C.
 *
 * Nothing is timed: the cabin always waits for the child. A guess far off
 * is a gentle mistake, with a hint to follow the line on the graph.
 *
 * While the scene is on, the mission holds the hiker at `hold` (a share of
 * the segment) and gives her back when it is over.
 *
 * Configuration (besides id/title/text): fact, hold.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrainPace } from '../../../shared/js/missions/pace.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { drawHiker } from '../gfx/people.js';
import { drawSceneSnowfall, drawSnowyForestBand, SNOW_LIGHT } from '../gfx/winter-scenery.js';
import { drawSky, drawSun } from '../gfx/scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { choiceButton, choiceRow } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The cabin's window (the landscape is seen through it). */
const WIN = { x: 30, y: 70, w: 580, h: 330 };
/** The board with the graph: its plot area. */
const PLOT = { x: 700, y: 110, w: 250, h: 230 };
/** The graph's ranges: altitude (m) up, temperature (°C) across. */
const ALT = [900, 2300];
const TEMP = [-8, 4];
/** Where the cabin stops so the child reads the thermometer, and what it shows. */
const MARKS = [
  { alt: 1000, temp: 2 },
  { alt: 1500, temp: -1 },
  { alt: 2000, temp: -4 },
];
/** Babele: the cabin's end, and the real reading there. */
const TOP = { alt: 2200, temp: -5 };
/** The cabin waits here for the child's guess. */
const GUESS_AT = 2120;
/** The thermometer by the window (touched to read it). */
const THERMO = { x: 560, y: 250 };
/** The big thermometer for the guess: its scale, left (−10) to right (+5). */
const GUESS = { x: 650, y: 470, w: 320, min: -10, max: 5 };
/** Metres a second the cabin climbs. */
const CLIMB = 140;

/** A temperature as written on the screen, with its sign: "+2 °C", "−4 °C". @param {number} v */
const deg = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} °C`;

/** A point of the graph, in the scene's units. @param {number} alt @param {number} temp */
const plot = (alt, temp) => ({
  x: PLOT.x + ((temp - TEMP[0]) / (TEMP[1] - TEMP[0])) * PLOT.w,
  y: PLOT.y + PLOT.h - ((alt - ALT[0]) / (ALT[1] - ALT[0])) * PLOT.h,
});

export class CableCarMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.alt = 950;
    /** How many readings are on the graph. */
    this.read = 0;
    /** @type {'climb' | 'read' | 'guess' | 'arrive' | 'done'} */
    this.part = 'climb';
    /** The guess on the big thermometer (°C), and whether it is being dragged. */
    this.guess = 0;
    this.dragging = false;
    /** The cabin's swing (it rocks a little when it stops). */
    this.swing = 0;
    /** @type {TrainPace | null} */
    this.pace = null;
  }

  /** @param {{window?: any}} [hints] */
  start(hints) {
    super.start();
    this.pace = new TrainPace(this.ctx.journey, { far: 560, brake: 260 });
  }

  begin() {
    this.say('Telecabina pornește! Cu cât urcăm mai sus, cu atât e mai frig. La fiecare oprire, atinge termometrul de la geam: punem ce arată pe grafic.');
    this.ctx.hud.setCounter('🚡', 0, MARKS.length + 1);
  }

  /** The next height where the cabin waits. @private */
  get nextStop() {
    if (this.read < MARKS.length) return MARKS[this.read].alt;
    if (this.part === 'arrive' || this.part === 'done') return TOP.alt;
    return GUESS_AT;
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(12);
    if (this.part === 'read' && Math.abs(p.x - THERMO.x) < 46 + m && Math.abs(p.y - THERMO.y) < 110 + m) {
      this.read += 1;
      this.part = 'climb';
      this.sound('ding');
      this.ctx.hud.setCounter('🚡', this.read, MARKS.length + 1);
      const mk = MARKS[this.read - 1];
      if (this.read < MARKS.length) this.sayAgain(`La ${mk.alt} de metri sunt ${deg(mk.temp)}. Punctul e pe grafic. Urcăm mai departe!`);
      else this.sayAgain(`La ${mk.alt} de metri, ${deg(mk.temp)}. Uită-te la puncte: la fiecare 500 de metri mai sus, e cu 3 grade mai frig.`);
      return;
    }
    if (this.part === 'guess' && p.y > GUESS.y - 50 - m && p.y < GUESS.y + 50 + m && p.x > GUESS.x - 30 && p.x < GUESS.x + GUESS.w + 30) {
      this.dragging = true;
      this.setGuess(p.x);
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (this.dragging) this.setGuess(p.x);
  }

  release() {
    this.dragging = false;
  }

  /** @private @param {number} x */
  setGuess(x) {
    const f = Math.max(0, Math.min(1, (x - GUESS.x) / GUESS.w));
    const g = Math.round(GUESS.min + f * (GUESS.max - GUESS.min));
    if (g !== this.guess) this.sound('tock');
    this.guess = g;
  }

  /** @private The child says the guess. */
  submit() {
    if (this.part !== 'guess' || this.locked) return;
    if (Math.abs(this.guess - TOP.temp) > 1) {
      this.mistakes += 1;
      this.oops();
      this.say(this.guess > TOP.temp
        ? 'Prea cald! Sus e mai frig decât la 2000 de metri, unde erau −4 °C. Urmează linia punctelor în sus pe grafic.'
        : 'Prea frig! Babele sunt doar cu 200 de metri mai sus decât ultimul punct. Urmează linia punctelor pe grafic.', [this.guessButton()]);
      return;
    }
    this.part = 'arrive';
    this.sound('collect');
    this.say(this.guess === TOP.temp ? 'Să vedem dacă ai ghicit… Ajungem la Babele!' : 'Foarte aproape! Să vedem… Ajungem la Babele!');
  }

  /** @private */
  guessButton() {
    return choiceRow([choiceButton('Asta cred că arată sus', { onPick: () => this.submit() })]);
  }

  /** @param {number} dt */
  step(dt) {
    // the hiker waits (unseen) at her place on the plateau until the ride is over
    const j = this.ctx.journey;
    if (this.pace && j.state === 'running') {
      const seg = j.segment;
      const hold = /** @type {any} */ (this.config).hold ?? 0.7;
      this.pace.stopAt(seg.start + seg.length * hold - j.distance);
    }
    this.swing *= Math.max(0, 1 - dt * 1.5);
    if (this.part !== 'climb' && this.part !== 'arrive') return;
    const stop = this.nextStop;
    const before = this.alt;
    this.alt = Math.min(stop, this.alt + CLIMB * dt * Math.min(1, 0.25 + (stop - this.alt) / 120));
    if (this.alt < stop - 0.5) return;
    this.alt = stop;
    if (before < stop) this.swing = 1;
    if (this.part === 'arrive') {
      this.part = 'done';
      this.ctx.hud.setCounter('🚡', MARKS.length + 1, MARKS.length + 1);
      this.sound('ding');
      this.say(`Babele, ${TOP.alt} de metri: ${deg(TOP.temp)}! Cu 7 grade mai frig decât jos, în Bușteni.`);
      this.finishScene({
        doneText: 'Bubu a urcat cu telecabina la Babele!',
        stars: starsForMistakes(this.mistakes, 1, 0),
        result: this.mistakes === 0 ? 'Ai citit graficul ca un meteorolog!' : 'Ai aflat cât de frig e sus!',
        delay: 2.6,
      });
    } else if (this.read < MARKS.length) {
      this.part = 'read';
      this.sound('tock');
    } else {
      this.part = 'guess';
      this.say('Mai avem puțin până la Babele, la 2200 de metri. Cât crezi că va arăta termometrul acolo? Trage de termometrul mare, apoi apasă butonul.', [this.guessButton()]);
    }
  }

  dispose() {
    this.pace?.release();
    this.pace = null;
    super.dispose();
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#5e6b78';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    // the cabin's inside: grey walls round the scene
    c.fillStyle = '#6b7784';
    c.fillRect(box.left - 10, box.top - 10, box.right - box.left + 20, box.bottom - box.top + 20);
    c.save();
    c.translate(Math.sin(t * 2.2) * 3 * this.swing, 0);
    this.drawWindow(c, t);
    c.restore();
    this.drawCabin(c, t);
    this.drawBoard(c);
    this.drawGuess(c);
    if (this.part === 'read') {
      drawHintPill(c, this.ctx.stage, THERMO.x, THERMO.y - 120 + Math.sin(t * 4) * 5, 'Atinge termometrul', { size: 1 / this.view.k });
    }
    if (this.part === 'guess' && !this.dragging && this.guess === 0 && this.mistakes === 0) {
      drawHintPill(c, this.ctx.stage, GUESS.x + GUESS.w / 2, GUESS.y - 44 + Math.sin(t * 4) * 5, 'Trage de termometru', { size: 1 / this.view.k });
    }
  }

  /** What is seen through the window, moving down as the cabin climbs. @private */
  drawWindow(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const { x, y, w, h } = WIN;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    const up = (this.alt - 950) * 0.28;
    drawSky(c, x, x + w, y, y + h, 'day');
    drawSun(c, x + 90, y + 60, 28, '#fff8dc');
    // the walls of Caraiman, slowly sinking as we rise; the edge of the plateau above
    const wallTop = y + 40 + up * 0.25;
    c.fillStyle = '#9aa4b3';
    c.beginPath();
    c.moveTo(x + w * 0.3, y + h + 400);
    c.lineTo(x + w * 0.38, wallTop + 30);
    c.lineTo(x + w * 0.55, wallTop);
    c.lineTo(x + w * 0.8, wallTop + 12);
    c.lineTo(x + w + 20, wallTop + 4);
    c.lineTo(x + w + 20, y + h + 400);
    c.closePath();
    c.fill();
    c.fillStyle = SNOW_LIGHT;
    for (let i = 0; i < 6; i++) {
      const gx = x + w * (0.42 + i * 0.1);
      c.beginPath();
      c.moveTo(gx - 8, wallTop + 14);
      c.lineTo(gx + 8, wallTop + 14);
      c.lineTo(gx + 26, y + h + 300);
      c.lineTo(gx - 22, y + h + 300);
      c.closePath();
      c.fill();
    }
    c.fillRect(x + w * 0.37, wallTop - 6, w * 0.7, 12);
    // the Heroes' Cross on the edge
    c.strokeStyle = '#59606b';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + w * 0.62, wallTop + 2);
    c.lineTo(x + w * 0.62, wallTop - 30);
    c.moveTo(x + w * 0.62 - 9, wallTop - 20);
    c.lineTo(x + w * 0.62 + 9, wallTop - 20);
    c.stroke();
    // the forest below, falling away under the cabin
    const forestY = y + h - 60 + up;
    drawSnowyForestBand(c, x - 10, x + w + 10, forestY, 70);
    drawSnowyForestBand(c, x - 30, x + w + 10, forestY + 50, 90);
    c.fillStyle = '#eef3fa';
    c.fillRect(x, forestY + 60, w, 2000);
    // the cable going up across the window, a pylon passing by at 1600 m
    c.strokeStyle = '#3b3f45';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 10, y + h * 0.75);
    c.lineTo(x + w + 10, y + h * 0.05);
    c.stroke();
    const py = y + h + 200 - (this.alt - 1350) * 1.4;
    if (py > y - 300 && py < y + h + 300) {
      c.fillStyle = '#7d848c';
      c.fillRect(x + w * 0.2 - 10, py, 20, 400);
      c.fillRect(x + w * 0.2 - 50, py - 10, 100, 14);
    }
    // the other cabin, coming down
    const oy = y + h * 0.4 + ((this.alt - 950) * 0.6) % (h + 200) - 100;
    fillRoundRect(c, x + w * 0.72, oy, 54, 40, 7, '#d8392b');
    c.fillStyle = '#bfe0f5';
    c.fillRect(x + w * 0.72 + 6, oy + 6, 42, 16);
    drawSceneSnowfall(c, x, x + w, y, y + h, t, 24);
    c.restore();
    // the frame of the window
    c.strokeStyle = '#3e4650';
    c.lineWidth = 12;
    c.strokeRect(x, y, w, h);
  }

  /** The cabin's inside: the bench, Bubu, two hikers, the altimeter and the thermometer. @private */
  drawCabin(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    // the floor and the bench under the window
    c.fillStyle = '#4b545e';
    c.fillRect(0, 420, 640, 220);
    fillRoundRect(c, 20, 470, 600, 30, 8, '#8a5a3c');
    // two hikers standing, holding the bar
    c.strokeStyle = '#c7ccd2';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(300, 40);
    c.lineTo(620, 40);
    c.stroke();
    drawHiker(c, 420, 600, 260, { jacket: '#2f5a99', trousers: '#2b2f36', hair: '#5a3a24', head: 'beanie', pack: '#3aa86b' }, { facing: -1 });
    drawHiker(c, 520, 600, 240, { jacket: '#f08a2c', trousers: '#3b3f45', hair: '#e0b04c', head: 'beanie' }, { facing: -1 });
    // Bubu on the bench, by the window, in her hat and her red jacket
    const bx = 170;
    const by = 420;
    drawBubu(c, bx, by, 150, Math.sin(t * 1.4) * 0.03);
    c.save();
    c.translate(bx, by);
    drawWinterHat(c, 150);
    c.restore();
    // the altimeter over the door
    fillRoundRect(c, 250, 8, 170, 50, 10, '#1d2430');
    this.font(c, 22, 800);
    c.fillStyle = '#7CFFB2';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(`${Math.round(this.alt)} m`, 335, 34);
    // the thermometer by the window
    const lit = this.part === 'read';
    if (lit) {
      c.strokeStyle = `rgba(255,207,63,${0.55 + 0.35 * Math.sin(t * 5)})`;
      c.lineWidth = 5;
      c.beginPath();
      c.arc(THERMO.x, THERMO.y, 70, 0, Math.PI * 2);
      c.stroke();
    }
    const shown = this.read === 0 && this.part !== 'read' ? 3 : (this.part === 'read' ? MARKS[this.read] : MARKS[this.read - 1] ?? MARKS[0]).temp;
    const temp = this.part === 'done' ? TOP.temp : shown;
    drawThermometer(c, THERMO.x, THERMO.y, 150, temp, this.part === 'read' ? null : temp);
  }

  /** The board with the graph. @private @param {CanvasRenderingContext2D} c */
  drawBoard(c) {
    fillRoundRect(c, PLOT.x - 70, PLOT.y - 60, PLOT.w + 100, PLOT.h + 110, 14, '#fbf4e2');
    this.font(c, 14, 800);
    c.fillStyle = '#2b3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Cât de frig e, cât de sus', PLOT.x + PLOT.w / 2 - 20, PLOT.y - 38);
    // the axes and their marks
    c.strokeStyle = '#6b6457';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(PLOT.x, PLOT.y - 6);
    c.lineTo(PLOT.x, PLOT.y + PLOT.h);
    c.lineTo(PLOT.x + PLOT.w + 6, PLOT.y + PLOT.h);
    c.stroke();
    this.font(c, 11, 800);
    c.fillStyle = '#6b6457';
    c.textAlign = 'right';
    for (const a of [1000, 1500, 2000, 2200]) {
      const p = plot(a, TEMP[0]);
      c.fillText(`${a} m`, PLOT.x - 6, p.y);
      c.strokeStyle = a === 2200 ? 'rgba(211,47,47,0.5)' : 'rgba(107,100,87,0.25)';
      c.beginPath();
      c.moveTo(PLOT.x, p.y);
      c.lineTo(PLOT.x + PLOT.w, p.y);
      c.stroke();
    }
    c.textAlign = 'center';
    for (const v of [-8, -4, 0, 4]) {
      const p = plot(ALT[0], v);
      c.fillText(`${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}°`, p.x, PLOT.y + PLOT.h + 14);
    }
    // the readings, joined by a line
    const pts = MARKS.slice(0, this.read).map(m => plot(m.alt, m.temp));
    if (pts.length > 1) {
      c.strokeStyle = '#2f5a99';
      c.lineWidth = 3;
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.stroke();
    }
    if (this.read === MARKS.length) {
      // the line goes on, dotted, towards the top
      const a = pts[pts.length - 1];
      const b = plot(2300, -6);
      c.setLineDash([6, 6]);
      c.strokeStyle = 'rgba(47,90,153,0.6)';
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
      c.setLineDash([]);
    }
    for (const p of pts) {
      c.fillStyle = '#2f5a99';
      c.beginPath();
      c.arc(p.x, p.y, 7, 0, Math.PI * 2);
      c.fill();
    }
    if (this.part === 'guess' || this.part === 'arrive' || this.part === 'done') {
      const g = plot(TOP.alt, this.part === 'done' ? TOP.temp : this.guess);
      c.fillStyle = this.part === 'done' ? '#2e7d32' : '#e53935';
      c.beginPath();
      c.arc(g.x, g.y, 8, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The big thermometer for the guess, lying across. @private @param {CanvasRenderingContext2D} c */
  drawGuess(c) {
    if (this.part !== 'guess' && this.part !== 'arrive' && this.part !== 'done') return;
    const { x, y, w, min, max } = GUESS;
    fillRoundRect(c, x - 40, y - 64, w + 80, 132, 16, '#fbf4e2');
    this.font(c, 14, 800);
    c.fillStyle = '#2b3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Cât va fi la Babele?', x + w / 2, y - 44);
    fillRoundRect(c, x, y - 9, w, 18, 9, '#e6eef3');
    const f = (this.guess - min) / (max - min);
    c.fillStyle = '#e53935';
    c.beginPath();
    c.arc(x - 6, y, 16, 0, Math.PI * 2);
    c.fill();
    c.fillRect(x, y - 6, f * w, 12);
    this.font(c, 11, 800);
    c.fillStyle = '#4a5560';
    for (let v = min; v <= max; v += 5) {
      const vx = x + ((v - min) / (max - min)) * w;
      c.fillRect(vx - 1, y + 12, 2, 8);
      c.fillText(`${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`, vx, y + 30);
    }
    // the handle, and the guess written over it
    const hx = x + f * w;
    c.fillStyle = '#ffcf3f';
    c.beginPath();
    c.arc(hx, y, 15, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#8a6a10';
    c.lineWidth = 2;
    c.stroke();
    this.font(c, 16, 800);
    c.fillStyle = '#c62828';
    c.fillText(deg(this.guess), hx, y - 24);
  }
}

/**
 * A thermometer standing up: a glass tube, the red column, its scale from
 * −10 to +10 °C, the reading written under it (or "?" while it is to be read).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y   its middle
 * @param {number} h
 * @param {number} temp
 * @param {number | null} reading
 */
function drawThermometer(c, x, y, h, temp, reading) {
  const top = y - h / 2;
  const bot = y + h / 2 - 22;
  fillRoundRect(c, x - 24, top - 14, 48, h + 40, 14, 'rgba(255,255,255,0.95)');
  fillRoundRect(c, x - 5, top, 10, bot - top, 5, '#e6eef3');
  const f = (Math.max(-10, Math.min(10, temp)) + 10) / 20;
  c.fillStyle = '#e53935';
  c.fillRect(x - 4, bot - f * (bot - top), 8, f * (bot - top));
  c.beginPath();
  c.arc(x, bot + 6, 10, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#4a5560';
  c.font = '700 11px "Baloo 2", system-ui, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  for (const v of [-10, 0, 10]) c.fillText(v < 0 ? `−${-v}` : String(v), x + 8, bot - ((v + 10) / 20) * (bot - top));
  c.font = '800 15px "Baloo 2", system-ui, sans-serif';
  c.textAlign = 'center';
  c.fillStyle = '#1b2440';
  c.fillText(reading === null ? '?' : `${reading > 0 ? '+' : reading < 0 ? '−' : ''}${Math.abs(reading)}°`, x, y + h / 2 + 14);
}
