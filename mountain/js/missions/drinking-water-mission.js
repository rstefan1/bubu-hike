/**
 * @file Stop mission "Apa de băut" (Lacul Ana): Bubu's bottle is empty and
 * the lake is right there, clear and cold. But even clear water from a
 * lake can carry tiny things that make you ill, so it is never drunk
 * straight: Bubu filters it. First the child chooses what to do (drink it
 * as it is, filter it, boil it); then works the hand pump of the filter:
 * every push of its handle, down and up (a drag, or a touch), sends clean
 * water into Bubu's bottle, then into Bujor's bowl.
 *
 * Choosing to drink straight from the lake is a gentle mistake. Boiling is
 * right too, but slow: Bubu keeps it for the evening's tea at the tent.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { Bujor } from '../hiker/bujor.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { drawBirds, drawCrest, drawDriftingClouds, drawDwarfPine, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, drawSun } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 900;
const H = 560;
const GROUND = 470;
/** The pump: its body, how far the handle travels. */
const PUMP = { x: 330, top: 272, h: 160 };
const STROKE = 90;
/** Pushes to fill each vessel. */
const PUSHES = [4, 3];

export class DrinkingWaterMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {'choose' | 'pump' | 'over'} */
    this.stage = 'choose';
    /** the handle: 0 up … 1 down */
    this.handle = 0;
    /** @type {number | null} where a drag of the handle started (y), and the handle then */
    this.dragFrom = null;
    this.handleFrom = 0;
    this.wentDown = false;
    this.vessel = 0;
    this.pushes = 0;
    this.drops = 0;
    this.dog = new Bujor();
    /** @type {HTMLButtonElement[]} drink, filter, boil */
    this.options = [];
  }

  begin() {
    this.options = ['O bem direct', 'O filtrăm', 'O fierbem'].map((s, i) => choiceButton(s, { onPick: b => this.choose(i, b) }));
    this.say('Apa lacului pare curată. Cum o bem?', [choiceRow(shuffled(this.options))]);
    this.ctx.hud.setCounter('💧', 0, PUSHES.length);
  }

  /** @override */
  guide() {
    if (this.stage === 'choose') return { id: 'choose', nodes: this.options };
    if (this.stage === 'over') return null;
    const y = this.handleY();
    return { id: `pump${this.vessel}`, x: PUMP.x, y: y - 26, text: 'Trage mânerul în jos', ring: { x: PUMP.x, y: y - 5, rx: 92, ry: 32 }, always: this.pushes === 0 };
  }

  /** @override */
  solution() {
    return this.stage === 'choose' ? { id: 'choose', nodes: [this.options[1]] } : this.guide();
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  choose(i, b) {
    if (this.locked || this.stage !== 'choose') return;
    if (i === 0) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Nu așa! În apă pot fi microbi, prea mici ca să-i vezi.');
      return;
    }
    b.classList.add('is-right');
    this.stage = 'pump';
    this.sound('collect');
    this.say(i === 2 ? 'Bun, dar durează. Acum folosim filtrul: apasă pompa!' : 'Da! Filtrul oprește microbii. Apasă pompa!');
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.stage !== 'pump') return;
    const hy = this.handleY();
    if (Math.abs(p.x - PUMP.x) > 110 + this.px(10) || p.y < hy - 80 - this.px(10) || p.y > PUMP.top + PUMP.h) return;
    this.dragFrom = p.y;
    this.handleFrom = this.handle;
    this.wentDown = false;
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (this.dragFrom === null) return;
    this.handle = Math.max(0, Math.min(1, this.handleFrom + (p.y - this.dragFrom) / STROKE));
    if (this.handle > 0.85 && !this.wentDown) {
      this.wentDown = true;
      this.push();
    }
  }

  release() {
    if (this.dragFrom === null) return;
    // a touch without a push is a whole push too
    if (!this.wentDown) this.push();
    this.dragFrom = null;
  }

  /** @private One push of the pump: water into the vessel. */
  push() {
    if (this.stage !== 'pump') return;
    this.pushes += 1;
    this.drops = 1;
    this.sound('brush');
    if (this.pushes < PUSHES[this.vessel]) return;
    this.sound('cup');
    this.vessel += 1;
    this.pushes = 0;
    this.ctx.hud.setCounter('💧', this.vessel, PUSHES.length);
    if (this.vessel < PUSHES.length) {
      this.sayAgain('Sticla e plină! Acum bolul lui Bujor.');
      return;
    }
    this.stage = 'over';
    this.dog.wag();
    this.sayAgain('Apă curată pentru amândoi. Noroc!');
    this.finishScene({
      doneText: 'Bubu și Bujor au apă curată!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai știut că apa din lac se filtrează!' : 'Acum știi: apa din lac nu se bea direct!',
      delay: 1.8,
    });
  }

  /** The handle's height now. */
  handleY() {
    return PUMP.top - 40 + this.handle * STROKE * 0.6;
  }

  /** @param {number} dt */
  step(dt) {
    this.dog.update(dt, 0, 0);
    this.drops = Math.max(0, this.drops - dt * 1.5);
    if (this.dragFrom === null) this.handle = Math.max(0, this.handle - dt * 3);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#7fb153';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // Lacul Ana in its cirque: the far crests in the haze, the near one green at the foot
    drawSky(c, L, R, box.top, 210, 'day');
    drawSun(c, L + 160, Math.max(box.top + 70, -40), 30);
    drawDriftingClouds(c, L, R, box.top, t, { count: 5, band: 70 });
    drawBirds(c, L, R, Math.max(box.top + 90, 20), t, 2);
    drawCrest(c, L, R, 214, 230, { seed: 51, snow: true, step: 190, lit: '#c3cede', shade: '#9fadc3' });
    drawHaze(c, L, R, 20, 214);
    drawCrest(c, L, R, 222, 120, { seed: 57, snow: true, step: 150, lit: '#a7aeb4', shade: '#7c858f' });
    drawHaze(c, L, R, 120, 226, '225,238,228');
    drawFarShore(c, L, R);
    drawWater(c, L, R, t);
    // the near shore: wet gravel, then the meadow with its granite boulders
    drawMeadow(c, L, R, x => 336 + 5 * Math.sin(x / 70), { colours: ['#a6d36f', '#86bd57', '#5e9a3f'], bottom: Math.max(box.bottom, H) });
    drawGravel(c, L, R, t);
    for (const [x, y, w, h] of [[-70, 362, 90, 44], [40, 352, 40, 18], [560, 350, 34, 15], [830, 358, 72, 36], [1000, 374, 110, 56], [-250, 376, 80, 40]]) drawStone(c, x, y, w, h, { tone: 'granite', moss: true });
    drawDwarfPine(c, -170, 392, 0.9);
    drawDwarfPine(c, 930, 398, 1);
    drawMeadowLife(c, L, R, 372, Math.max(box.bottom, H), t, { count: 60, keep: (x, y) => x < 40 || x > 900 || y > GROUND + 40 });
    drawSlab(c);
    // the hose from the lake to the pump, and from the pump down to the vessel
    const vx = PUMP.x + 128;
    c.lineCap = 'round';
    for (const [col, wd] of [['#2a5f96', 10], ['#5aa0de', 6], ['rgba(255,255,255,0.5)', 2]]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (wd);
      c.beginPath();
      c.moveTo(PUMP.x - 20, PUMP.top + PUMP.h - 10);
      c.bezierCurveTo(PUMP.x - 70, PUMP.top + PUMP.h + 26, PUMP.x - 92, 330, PUMP.x - 130, 284);
      c.moveTo(PUMP.x + 26, PUMP.top + 30);
      c.quadraticCurveTo(vx, PUMP.top + 10, vx, GROUND - 120);
      c.stroke();
    }
    // the end of the hose in the lake, with its float and ripples
    c.fillStyle = '#f2c230';
    fillCircle(c, PUMP.x - 130, 282 + Math.sin(t * 2) * 2, 9);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    fillCircle(c, PUMP.x - 133, 279 + Math.sin(t * 2) * 2, 3);
    for (let k = 0; k < 2; k++) {
      const rr = ((t * 0.7 + k / 2) % 1) * 30;
      c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - rr / 30)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(PUMP.x - 130, 288, rr, rr * 0.3, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // the pump: its body, the rod and the handle
    c.fillStyle = 'rgba(20,40,20,0.3)';
    c.beginPath();
    c.ellipse(PUMP.x + 8, PUMP.top + PUMP.h + 2, 46, 8, 0, 0, Math.PI * 2);
    c.fill();
    const body = c.createLinearGradient(PUMP.x - 26, 0, PUMP.x + 26, 0);
    body.addColorStop(0, '#5fcf86');
    body.addColorStop(0.45, '#2e9d57');
    body.addColorStop(1, '#1d6b3a');
    fillRoundRect(c, PUMP.x - 26, PUMP.top, 52, PUMP.h, 14, /** @type {any} */ (body));
    // the window on the filter, the water inside it clear
    fillRoundRect(c, PUMP.x - 18, PUMP.top + 30, 36, 60, 8, '#dfe8ef');
    c.fillStyle = 'rgba(90,170,230,0.6)';
    c.fillRect(PUMP.x - 14, PUMP.top + 60, 28, 26);
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.fillRect(PUMP.x - 12, PUMP.top + 34, 4, 50);
    fillRoundRect(c, PUMP.x - 30, PUMP.top + PUMP.h - 20, 60, 20, 6, '#1d6b3a');
    const hy = this.handleY();
    c.fillStyle = '#9aa0a6';
    c.fillRect(PUMP.x - 5, hy, 10, PUMP.top - hy + 10);
    fillRoundRect(c, PUMP.x - 70, hy - 18, 140, 26, 12, '#d1342f');
    if (this.stage === 'pump') {
      c.strokeStyle = `rgba(255,207,63,${0.55 + 0.45 * Math.sin(this.time * 6)})`;
      c.lineWidth = 5;
      // an arrow: push down
      c.beginPath();
      c.moveTo(PUMP.x + 100, hy - 20);
      c.lineTo(PUMP.x + 100, hy + 40);
      c.moveTo(PUMP.x + 88, hy + 28);
      c.lineTo(PUMP.x + 100, hy + 40);
      c.lineTo(PUMP.x + 112, hy + 28);
      c.stroke();
    }
    // the water drops falling into the vessel
    if (this.drops > 0) {
      c.fillStyle = `rgba(120,190,240,${this.drops})`;
      for (let i = 0; i < 3; i++) fillCircle(c, vx, GROUND - 110 + ((1 - this.drops) * 60 + i * 18) % 60, 6);
    }
    // the bottle (first, then by Bubu, full) and Bujor's bowl (then)
    const bottleFull = this.vessel > 0 ? 1 : this.pushes / PUSHES[0];
    const bowlFull = this.vessel > 1 ? 1 : this.vessel === 1 ? this.pushes / PUSHES[1] : 0;
    drawBottle(c, this.vessel === 0 ? vx : 228, GROUND, bottleFull, t);
    drawBowl(c, this.vessel >= 1 ? vx : vx + 92, GROUND, bowlFull, t);
    // Bubu and Bujor on the shore, true to each other as on the trail
    // (Bujor at full size by Bubu at 150): the dog much bigger than the plush
    c.fillStyle = 'rgba(20,40,10,0.28)';
    c.beginPath();
    c.ellipse(110, GROUND + 2, 62, 10, 0, 0, Math.PI * 2);
    c.fill();
    drawBubu(c, 110, GROUND - 70, 140, Math.sin(t * 1.5) * 0.03);
    c.save();
    c.translate(110, GROUND - 70);
    drawMountainHat(c, 140);
    c.restore();
    c.save();
    c.translate(672, GROUND + 14);
    c.scale(-140 / 150, 140 / 150);
    this.dog.draw(c, 0, 0);
    c.restore();
  }
}

/**
 * The far shore: a scree falling from the crest into the lake, grass
 * between its tongues, dwarf pines and boulders along the water.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R
 */
function drawFarShore(c, L, R) {
  const grass = c.createLinearGradient(0, 176, 0, 226);
  grass.addColorStop(0, '#8fae78');
  grass.addColorStop(1, '#6f9a55');
  c.fillStyle = grass;
  c.beginPath();
  c.moveTo(L, 226);
  for (let x = L; x <= R; x += 24) c.lineTo(x, 194 + 10 * Math.sin(x / 130) + 5 * Math.sin(x / 37));
  c.lineTo(R, 226);
  c.closePath();
  c.fill();
  for (let k = 0, x = L + 60; x < R; x += 210, k++) {
    const w = 60 + ((k * 37) % 50);
    const scree = c.createLinearGradient(x, 150, x + w, 226);
    scree.addColorStop(0, '#b9bdbf');
    scree.addColorStop(1, '#8f9698');
    c.fillStyle = scree;
    c.beginPath();
    c.moveTo(x - 6, 158);
    c.lineTo(x + 8, 154);
    c.lineTo(x + w, 226);
    c.lineTo(x - w * 0.7, 226);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 9; i++) fillCircle(c, x - w * 0.4 + ((i * 0.618) % 1) * w, 190 + ((i * 0.414) % 1) * 32, 2);
  }
  for (let k = 0, x = L + 150; x < R; x += 118, k++) drawDwarfPine(c, x + ((k * 53) % 40), 224, 0.3 + ((k * 29) % 20) / 100);
  for (let k = 0, x = L + 20; x < R; x += 46, k++) drawStone(c, x + ((k * 31) % 22), 228, 12 + ((k * 7) % 14), 6 + ((k * 5) % 6), { tone: 'granite' });
}

/**
 * The lake: the sky's light far out, the slope's green mirrored under the
 * far shore, darker towards us, the bottom showing through at the edge,
 * and the breeze crossing it in slow bands.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} t
 */
function drawWater(c, L, R, t) {
  const lake = c.createLinearGradient(0, 226, 0, 346);
  lake.addColorStop(0, '#6f9f97');
  lake.addColorStop(0.18, '#5c9bbd');
  lake.addColorStop(0.6, '#2f77ad');
  lake.addColorStop(0.86, '#3f8f9f');
  lake.addColorStop(1, '#9db98c');
  c.fillStyle = lake;
  c.fillRect(L, 226, R - L, 122);
  c.save();
  c.beginPath();
  c.rect(L, 226, R - L, 116);
  c.clip();
  // the crest mirrored, broken by the ripples
  c.save();
  c.translate(0, 452);
  c.scale(1, -1);
  c.globalAlpha *= 0.2;
  drawCrest(c, L, R, 222, 120, { seed: 57, snow: true, step: 150, lit: '#a7aeb4', shade: '#7c858f' });
  c.restore();
  for (let k = 0; k < 9; k++) {
    const y = 236 + k * 11;
    const w = 120 + ((k * 71) % 160);
    const span = R - L + w * 2;
    const x = L - w + (((k * 0.37 * span + t * (9 + (k % 3) * 5)) % span) + span) % span;
    c.fillStyle = k % 2 ? 'rgba(255,255,255,0.13)' : 'rgba(15,60,100,0.12)';
    c.beginPath();
    c.ellipse(x, y, w, 1.5 + k * 0.35, 0, 0, Math.PI * 2);
    c.fill();
  }
  drawSparkles(c, (L + R) / 2, 270, (R - L) / 2, 36, t, 26);
  c.restore();
}

/**
 * The gravel at the water's edge, wet and darker where the small waves come.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} t
 */
function drawGravel(c, L, R, t) {
  const edge = (/** @type {number} */ x) => 334 + 5 * Math.sin(x / 70) + 2 * Math.sin(x / 23);
  const wash = 3 + 2 * Math.sin(t * 1.3);
  for (const [from, to, colour] of [[-2, 16, '#b9b09a'], [-2, 5 + wash, '#8f8a78'], [-4, wash - 1, 'rgba(220,240,245,0.75)']]) {
    c.fillStyle = /** @type {string} */ (colour);
    c.beginPath();
    c.moveTo(L, edge(L) + Number(from));
    for (let x = L; x <= R; x += 20) c.lineTo(x, edge(x) + Number(from));
    for (let x = R; x >= L; x -= 20) c.lineTo(x, edge(x) + Number(to) + (from === -2 ? 2 * Math.sin(x / 11) : 0));
    c.closePath();
    c.fill();
  }
  for (let k = 0; k < 90; k++) {
    const x = L + ((k * 0.618034) % 1) * (R - L);
    c.fillStyle = ['#d3ccb9', '#9b9584', '#7d7a70'][k % 3];
    c.beginPath();
    c.ellipse(x, edge(x) + 6 + ((k * 0.414214) % 1) * 9, 3 + (k % 4), 2 + (k % 2), 0, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * The flat granite slab the pump, the bottle and the bowl stand on.
 * @param {CanvasRenderingContext2D} c
 */
function drawSlab(c) {
  const y = GROUND;
  c.fillStyle = 'rgba(20,40,10,0.28)';
  c.beginPath();
  c.ellipse(400, y + 34, 260, 20, 0, 0, Math.PI * 2);
  c.fill();
  const front = c.createLinearGradient(0, y + 4, 0, y + 36);
  front.addColorStop(0, '#8b9096');
  front.addColorStop(1, '#5b6067');
  c.fillStyle = front;
  c.beginPath();
  c.moveTo(168, y - 2);
  c.lineTo(640, y + 2);
  c.lineTo(618, y + 26);
  c.lineTo(430, y + 36);
  c.lineTo(220, y + 28);
  c.closePath();
  c.fill();
  const top = c.createLinearGradient(170, 0, 640, 0);
  top.addColorStop(0, '#d9dcdd');
  top.addColorStop(1, '#aeb3b8');
  c.fillStyle = top;
  c.beginPath();
  c.moveTo(168, y - 2);
  c.lineTo(214, y - 26);
  c.lineTo(420, y - 34);
  c.lineTo(600, y - 24);
  c.lineTo(640, y + 2);
  c.lineTo(520, y + 12);
  c.lineTo(300, y + 14);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(70,75,82,0.4)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(250, y - 28);
  c.lineTo(276, y - 8);
  c.lineTo(262, y + 13);
  c.lineTo(270, y + 30);
  c.moveTo(560, y - 26);
  c.lineTo(544, y - 4);
  c.lineTo(556, y + 10);
  c.stroke();
  for (let k = 0; k < 46; k++) {
    c.fillStyle = k % 5 === 0 ? 'rgba(205,190,70,0.7)' : k % 2 ? 'rgba(70,75,82,0.35)' : 'rgba(255,255,255,0.5)';
    fillCircle(c, 220 + ((k * 0.618034) % 1) * 370, y - 24 + ((k * 0.414214) % 1) * 32, k % 5 === 0 ? 4 : 1.6);
  }
}

/**
 * Bubu's clear bottle, the water rising in it.
 * @param {CanvasRenderingContext2D} c @param {number} x @param {number} foot @param {number} full 0..1 @param {number} t
 */
function drawBottle(c, x, foot, full, t) {
  const shape = () => {
    c.beginPath();
    c.moveTo(x - 25, foot - 6);
    c.quadraticCurveTo(x - 25, foot, x - 18, foot);
    c.lineTo(x + 18, foot);
    c.quadraticCurveTo(x + 25, foot, x + 25, foot - 6);
    c.lineTo(x + 25, foot - 84);
    c.quadraticCurveTo(x + 25, foot - 102, x + 12, foot - 108);
    c.lineTo(x + 12, foot - 122);
    c.lineTo(x - 12, foot - 122);
    c.lineTo(x - 12, foot - 108);
    c.quadraticCurveTo(x - 25, foot - 102, x - 25, foot - 84);
    c.closePath();
  };
  c.fillStyle = 'rgba(30,40,50,0.25)';
  c.beginPath();
  c.ellipse(x + 6, foot + 1, 34, 6, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  shape();
  c.fillStyle = 'rgba(235,246,252,0.7)';
  c.fill();
  c.clip();
  if (full > 0) {
    const y = foot - 100 * full;
    const water = c.createLinearGradient(x - 25, 0, x + 25, 0);
    water.addColorStop(0, 'rgba(110,190,240,0.95)');
    water.addColorStop(1, 'rgba(40,120,200,0.95)');
    c.fillStyle = water;
    c.fillRect(x - 26, y, 52, foot - y);
    c.fillStyle = 'rgba(220,243,255,0.9)';
    c.beginPath();
    c.ellipse(x, y, 25, 3 + Math.sin(t * 5), 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.fillRect(x - 18, foot - 90, 5, 74);
  c.restore();
  shape();
  c.strokeStyle = '#5d86a5';
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = 'rgba(93,134,165,0.55)';
  c.lineWidth = 2;
  for (const y of [28, 50, 72]) {
    c.beginPath();
    c.moveTo(x + 10, foot - y);
    c.lineTo(x + 22, foot - y);
    c.stroke();
  }
  if (full >= 1) fillRoundRect(c, x - 15, foot - 134, 30, 16, 4, '#d1342f');
}

/**
 * Bujor's folding bowl: a red one, its inside darker, the water in it.
 * @param {CanvasRenderingContext2D} c @param {number} x @param {number} foot @param {number} full 0..1 @param {number} t
 */
function drawBowl(c, x, foot, full, t) {
  c.fillStyle = 'rgba(30,40,50,0.25)';
  c.beginPath();
  c.ellipse(x + 5, foot + 1, 50, 7, 0, 0, Math.PI * 2);
  c.fill();
  const side = c.createLinearGradient(x - 46, 0, x + 46, 0);
  side.addColorStop(0, '#e8803a');
  side.addColorStop(1, '#a8481a');
  c.fillStyle = side;
  c.beginPath();
  c.moveTo(x - 46, foot - 32);
  c.lineTo(x + 46, foot - 32);
  c.quadraticCurveTo(x + 42, foot, x + 32, foot);
  c.lineTo(x - 32, foot);
  c.quadraticCurveTo(x - 42, foot, x - 46, foot - 32);
  c.fill();
  c.fillStyle = '#6e2f12';
  c.beginPath();
  c.ellipse(x, foot - 32, 46, 9, 0, 0, Math.PI * 2);
  c.fill();
  if (full > 0) {
    c.fillStyle = '#5cb0e6';
    c.beginPath();
    c.ellipse(x, foot - 26 - 5 * full, 30 + 13 * full, 4 + 3 * full, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath();
    c.ellipse(x - 10 + 4 * Math.sin(t * 2), foot - 28 - 5 * full, 10, 1.6, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = '#f3a06a';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(x, foot - 32, 46, 9, 0, 0, Math.PI * 2);
  c.stroke();
}
