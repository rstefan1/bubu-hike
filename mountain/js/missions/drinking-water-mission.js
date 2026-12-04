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
import { Bujor } from '../hiker/bujor.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { drawCrest, drawDriftingClouds, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, drawSun } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 900;
const H = 560;
const GROUND = 470;
/** The pump: its body, how far the handle travels. */
const PUMP = { x: 470, top: 230, h: 160 };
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
  }

  begin() {
    const opts = shuffled([
      choiceButton('Bem direct din lac', { onPick: b => this.choose(0, b) }),
      choiceButton('Filtrăm apa', { onPick: b => this.choose(1, b) }),
      choiceButton('O fierbem', { onPick: b => this.choose(2, b) }),
    ]);
    this.say('Apa lacului e limpede și rece. Cum o bem?', [choiceRow(opts)]);
    this.ctx.hud.setCounter('💧', 0, PUSHES.length);
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  choose(i, b) {
    if (this.locked || this.stage !== 'choose') return;
    if (i === 0) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Chiar și apa limpede poate avea în ea lucruri mici, pe care nu le vezi, care te îmbolnăvesc. Altfel?');
      return;
    }
    b.classList.add('is-right');
    this.stage = 'pump';
    this.sound('collect');
    const lead = i === 2 ? 'Fierberea e bună, dar durează: o păstrăm pentru ceaiul de la cort. Acum folosim filtrul.' : 'Da! Filtrul oprește tot ce e rău în apă.';
    this.say(`${lead} Apasă mânerul pompei, în jos și în sus, ca să umpli sticla lui Bubu.`);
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
      this.sayAgain('Sticla e plină! Acum și bolul lui Bujor.');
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
    // Lacul Ana under the crests of the Retezat
    drawSky(c, L, R, box.top, 210, 'day');
    drawSun(c, L + 160, Math.max(box.top + 70, -40), 30);
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 70 });
    drawCrest(c, L, R, 220, 220, { seed: 51, snow: true, step: 180 });
    drawHaze(c, L, R, 60, 220);
    drawCrest(c, L, R, 226, 90, { seed: 53, lit: '#9fb88c', shade: '#7b9a6e', step: 140 });
    // the water: the crests mirrored, deep blue, sparkles
    const lake = c.createLinearGradient(0, 210, 0, 334);
    lake.addColorStop(0, '#7aa6c6');
    lake.addColorStop(0.3, '#3f82b8');
    lake.addColorStop(1, '#2a6496');
    c.fillStyle = lake;
    c.fillRect(L, 212, R - L, 124);
    c.save();
    c.beginPath();
    c.rect(L, 214, R - L, 120);
    c.clip();
    c.translate(0, 440);
    c.scale(1, -1);
    c.globalAlpha = 0.22;
    drawCrest(c, L, R, 226, 90, { seed: 53, lit: '#9fb88c', shade: '#7b9a6e', step: 140 });
    c.restore();
    drawSparkles(c, (L + R) / 2, 274, (R - L) / 2, 50, t, 20);
    // the shore and the meadow, stones and flowers
    drawMeadow(c, L, R, x => 330 + 4 * Math.sin(x / 70), { colours: ['#a6d36f', '#86bd57', '#5e9a3f'], bottom: Math.max(box.bottom, H) });
    c.fillStyle = '#b3ab96';
    c.beginPath();
    c.moveTo(L, 334);
    for (let x = L; x <= R; x += 40) c.lineTo(x, 332 + 3 * Math.sin(x / 50));
    c.lineTo(R, 342);
    c.lineTo(L, 342);
    c.closePath();
    c.fill();
    for (const [x, w, h] of [[-60, 60, 28], [60, 36, 16], [300, 30, 14], [760, 50, 24], [960, 70, 34], [-220, 44, 20]]) drawStone(c, x, 346, w, h, { tone: 'granite', moss: true });
    drawMeadowLife(c, L, R, 360, Math.max(box.bottom, H), t, { count: 50, keep: x => x < 60 || x > 900 || (x > 230 && x < 330) });
    // the hose from the lake to the pump, and from the pump down to the vessel
    const vx = PUMP.x + 150;
    c.lineCap = 'round';
    for (const [col, wd] of [['#2a5f96', 10], ['#5aa0de', 6], ['rgba(255,255,255,0.5)', 2]]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (wd);
      c.beginPath();
      c.moveTo(PUMP.x - 20, PUMP.top + PUMP.h - 10);
      c.quadraticCurveTo(PUMP.x - 120, 330, PUMP.x - 200, 260);
      c.moveTo(PUMP.x + 26, PUMP.top + 30);
      c.quadraticCurveTo(vx, PUMP.top + 10, vx, GROUND - 120);
      c.stroke();
    }
    // the end of the hose in the lake, with its float and ripples
    c.fillStyle = '#f2c230';
    fillCircle(c, PUMP.x - 200, 258, 8);
    for (let k = 0; k < 2; k++) {
      const rr = ((t * 0.7 + k / 2) % 1) * 30;
      c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - rr / 30)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(PUMP.x - 200, 262, rr, rr * 0.3, 0, 0, Math.PI * 2);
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
      c.strokeRect(PUMP.x - 78, hy - 26, 156, 42);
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
    // the bottle (first) and Bujor's bowl (then)
    const bottleFull = this.vessel > 0 ? 1 : this.vessel === 0 ? this.pushes / PUSHES[0] : 0;
    const bowlFull = this.vessel > 1 ? 1 : this.vessel === 1 ? this.pushes / PUSHES[1] : 0;
    const bottleX = this.vessel === 0 ? vx : vx - 110;
    fillRoundRect(c, bottleX - 26, GROUND - 120, 52, 120, 12, 'rgba(255,255,255,0.6)');
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.fillRect(bottleX - 18, GROUND - 110, 5, 90);
    c.fillStyle = 'rgba(56,140,220,0.8)';
    c.fillRect(bottleX - 22, GROUND - 4 - 112 * bottleFull, 44, 112 * bottleFull);
    fillRoundRect(c, bottleX - 12, GROUND - 136, 24, 16, 4, '#2b6fd1');
    const bowlX = this.vessel >= 1 ? vx : vx + 100;
    c.fillStyle = '#b5652c';
    c.beginPath();
    c.moveTo(bowlX - 50, GROUND - 34);
    c.lineTo(bowlX + 50, GROUND - 34);
    c.lineTo(bowlX + 38, GROUND);
    c.lineTo(bowlX - 38, GROUND);
    c.closePath();
    c.fill();
    if (bowlFull > 0) {
      c.fillStyle = 'rgba(56,140,220,0.85)';
      c.beginPath();
      c.ellipse(bowlX, GROUND - 34, 46 * bowlFull, 8 * bowlFull, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Bubu and Bujor on the shore, true to each other as on the trail
    // (Bujor at full size by Bubu at 150): the dog much bigger than the plush
    drawBubu(c, 150, GROUND - 70, 140, 0);
    c.save();
    c.translate(660, GROUND + 4);
    c.scale(-140 / 150, 140 / 150);
    this.dog.draw(c, 0, 0);
    c.restore();
  }
}
