/**
 * @file Stop mission "Cine trăiește în apa curată?" (Podul Beiului, where
 * the Beu flows into the Nera): in the shallow water by the bank lie four
 * flat stones. A touch lifts one and shows what clings under it: the larva
 * of a mayfly (efemeră), the larva of a caddisfly in the little house it
 * builds of sand grains (trihopter), the larva of a stonefly (plecopter),
 * a small freshwater shrimp (gamarus). A second touch puts the stone back
 * gently, as it was: these little animals live there. Once all four are
 * seen and back, the child says how clean the water is: these animals
 * live only in very clean water, so it is very clean.
 *
 * Saying it is dirty is a gentle mistake, with the reason.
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
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
const WATER_TOP = 300;

/** The stones in the shallow water, and who lives under each. */
const STONES = [
  { x: 290, y: 430, w: 130, who: 'mayfly', name: 'Pui de efemeră', says: 'Un pui de insectă, cu trei codițe!' },
  { x: 480, y: 480, w: 150, who: 'caddis', name: 'Pui de trihopter', says: 'Un pui de insectă în căsuța lui de nisip!' },
  { x: 670, y: 420, w: 125, who: 'stonefly', name: 'Pui de plecopter', says: 'Un pui de insectă care se ține bine de piatră!' },
  { x: 850, y: 490, w: 140, who: 'shrimp', name: 'Gamarus', says: 'O rudă mică a creveților, cât o unghie!' },
];

export class CleanWaterMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Each stone: 'down' (not yet looked under), 'up', 'back' (seen and put back), with the time of its last move. */
    this.stones = STONES.map(() => ({ state: /** @type {'down' | 'up' | 'back'} */ ('down'), t: 9 }));
    this.asked = false;
    /** @type {HTMLButtonElement[]} clean, dirty */
    this.answers = [];
  }

  begin() {
    this.say('Hai să vedem cine stă sub pietre!');
    this.counter();
  }

  /** @private */
  counter() {
    this.ctx.hud.setCounter('🪨', this.stones.filter(s => s.state === 'back').length, STONES.length);
  }

  /** @override The stone to lift, or the one to put back; at last the question. */
  guide() {
    if (this.asked) return { id: 'ask', nodes: this.answers };
    const up = this.stones.findIndex(s => s.state === 'up');
    const i = up >= 0 ? up : this.stones.findIndex(s => s.state === 'down');
    if (i < 0) return null;
    const s = STONES[i];
    return { id: `stone${i}${up >= 0}`, x: s.x, y: s.y - (up >= 0 ? 92 : 44), text: up >= 0 ? 'Pune piatra la loc' : 'Ridică piatra', always: up >= 0 };
  }

  /** @override */
  solution() {
    return this.asked ? { id: 'ask', nodes: [this.answers[0]] } : this.guide();
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.asked) return;
    const i = STONES.findIndex(s => Math.abs(p.x - s.x) < s.w / 2 + this.px(8) && Math.abs(p.y - s.y) < 50 + this.px(8));
    if (i < 0) return;
    const st = this.stones[i];
    if (st.state === 'back') return;
    // one stone up at a time: the one up goes back first
    const up = this.stones.findIndex(s => s.state === 'up');
    if (up >= 0 && up !== i) {
      this.sayAgain('Mai întâi pune la loc piatra ridicată.');
      return;
    }
    st.t = 0;
    if (st.state === 'down') {
      st.state = 'up';
      this.sound('brush');
      this.sayAgain(STONES[i].says);
      return;
    }
    st.state = 'back';
    this.sound('tock');
    this.counter();
    if (this.stones.every(s => s.state === 'back')) this.ask();
    else this.sayAgain('Bine, a rămas la el acasă. Mai ridică o piatră!');
  }

  /** @param {number} dt */
  step(dt) {
    for (const st of this.stones) st.t += dt;
  }

  /** @private The question, once all four are seen. */
  ask() {
    this.asked = true;
    const clean = choiceButton('Foarte curată', { onPick: b => this.answer(true, b) });
    const dirty = choiceButton('Murdară', { onPick: b => this.answer(false, b) });
    this.answers = [clean, dirty];
    this.say('Aceste animale trăiesc doar în apă curată. Cum e apa aici?', [choiceRow([clean, dirty])]);
  }

  /** @private @param {boolean} clean @param {HTMLButtonElement} b */
  answer(clean, b) {
    if (this.locked) return;
    if (!clean) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('În apa murdară, ele nu pot trăi.');
      return;
    }
    b.classList.add('is-right');
    this.sayAgain('Da! Unde trăiesc ele, apa e foarte curată.');
    this.finishScene({
      doneText: 'Apa Beiului e foarte curată!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai citit apa după animalele ei!' : 'Acum știi cum arată animalele apei curate!',
      delay: 1.4,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#3aa6a0';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    drawSky(c, L, R, box.top, 200, 'day');
    drawDriftingClouds(c, L, R, box.top, t, { count: 3, band: 50 });
    // the wooded slopes of the valley, in autumn colours
    const hill = waves(170, [[30, 160, 0.6], [12, 60, 2]]);
    fillProfile(c, L, R, hill, '#8a7a3e');
    const tones = ['#c8742a', '#d9a531', '#b4532a', '#e0b23c', '#8f9a3a'];
    for (let row = 0; row < 4; row++) {
      for (let x = L + row * 11, i = 0; x < R; x += 24, i++) {
        c.fillStyle = tones[(i * 3 + row) % 5];
        c.beginPath();
        c.ellipse(x, hill(x) + 6 + row * 22, 16, 13, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // the far bank and the old stone bridge where the Beu meets the Nera
    c.fillStyle = '#9a8f72';
    c.fillRect(L, 262, R - L, 40);
    c.fillStyle = '#b8ab8c';
    c.beginPath();
    c.moveTo(560, 262);
    c.quadraticCurveTo(700, 150, 840, 262);
    c.lineTo(820, 262);
    c.quadraticCurveTo(700, 175, 580, 262);
    c.closePath();
    c.fill();
    c.fillRect(540, 196, 320, 16);
    // the shallow, clear water: you see the pebbles on the bottom
    const g = c.createLinearGradient(0, WATER_TOP, 0, bottom);
    g.addColorStop(0, '#6fd0c6');
    g.addColorStop(1, '#3aa6a0');
    c.fillStyle = g;
    c.fillRect(L, WATER_TOP, R - L, bottom - WATER_TOP);
    for (let i = 0; i < 90; i++) {
      const x = L + ((i * 0.618034 * 997) % 1) * (R - L);
      const y = WATER_TOP + 20 + ((i * 0.414213 * 991) % 1) * (bottom - WATER_TOP);
      c.fillStyle = ['#c9bfa5', '#a99f85', '#d8cfb6'][i % 3];
      c.beginPath();
      c.ellipse(x, y, 6 + (i % 4) * 2, 4 + (i % 3), 0, 0, Math.PI * 2);
      c.fill();
    }
    // ripples of the current
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 2;
    for (let k = 0; k < 10; k++) {
      const y = WATER_TOP + 30 + k * 30;
      const off = ((t * 40 + k * 70) % 200) - 100;
      c.beginPath();
      for (let x = L; x < R; x += 200) {
        c.moveTo(x + off, y);
        c.quadraticCurveTo(x + off + 30, y - 5, x + off + 60, y);
      }
      c.stroke();
    }
    drawSparkles(c, 500, 360, 400, 40, t, 14);
    // a beech on the near bank, Bubu on a dry stone, Tomiță on the beech's root
    drawAutumnBeech(c, L + 60, WATER_TOP + 10, 330, 0.35);
    drawSquirrel(c, L + 120, WATER_TOP + 8, 90, { t, nut: true });
    STONES.forEach((s, i) => this.drawStone(c, s, this.stones[i]));
    // Bubu on a big dry boulder near the bank, watching
    c.fillStyle = 'rgba(30,60,60,0.25)';
    c.beginPath();
    c.ellipse(90, 572, 90, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#a39a86';
    c.beginPath();
    c.moveTo(10, 572);
    c.quadraticCurveTo(14, 500, 90, 496);
    c.quadraticCurveTo(166, 500, 170, 572);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath();
    c.ellipse(70, 512, 40, 9, -0.1, 0, Math.PI * 2);
    c.fill();
    drawBubu(c, 92, 500 - 45, 90, Math.sin(t * 1.4) * 0.04);
    c.save();
    c.translate(92, 455);
    drawMountainHat(c, 90);
    c.restore();
  }

  /**
   * A flat stone in the water: down, lifted (tilted up, its underside and
   * its animal shown, the animal's name on a label), or put back.
   * @private
   */
  drawStone(/** @type {CanvasRenderingContext2D} */ c, /** @type {typeof STONES[number]} */ s, /** @type {{state: string, t: number}} */ st) {
    const lift = st.state === 'up' ? Math.min(1, st.t * 4) : st.state === 'back' ? Math.max(0, 1 - st.t * 4) : 0;
    // the bottom under the stone, with the animal, while lifted
    if (lift > 0) {
      c.fillStyle = 'rgba(150,140,110,0.6)';
      c.beginPath();
      c.ellipse(s.x, s.y + 6, s.w / 2, 18, 0, 0, Math.PI * 2);
      c.fill();
      this.drawAnimal(c, s.who, s.x, s.y + 4, lift);
    }
    c.save();
    c.translate(s.x - s.w / 2, s.y);
    c.rotate(-lift * 0.9);
    // the stone itself: flat, rounded, wet
    c.fillStyle = 'rgba(30,60,60,0.25)';
    c.beginPath();
    c.ellipse(s.w / 2 + 4, 10, s.w / 2, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = lift > 0.5 ? '#6f6656' : '#8d8471';
    c.beginPath();
    c.ellipse(s.w / 2, 0, s.w / 2, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.ellipse(s.w * 0.38, -8, s.w * 0.22, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // the stones not yet looked under glow a little
    if (st.state === 'down' && !this.asked) {
      c.strokeStyle = `rgba(255,207,63,${0.4 + 0.3 * Math.sin(this.time * 4 + s.x)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(s.x, s.y, s.w / 2 + 8, 28, 0, 0, Math.PI * 2);
      c.stroke();
    }
    if (st.state === 'up' && lift === 1) {
      const name = STONES.find(x => x === s)?.name ?? '';
      this.font(c, 15, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = c.measureText(name).width + this.px(16);
      fillRoundRect(c, s.x - w / 2, s.y + 34, w, this.px(26), this.px(9), 'rgba(255,250,235,0.95)');
      c.fillStyle = '#2b4a3a';
      c.fillText(name, s.x, s.y + 34 + this.px(13));
    }
  }

  /** The little animal under a stone, drawn big enough to see its parts. @private */
  drawAnimal(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ who, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a) {
    c.save();
    c.globalAlpha *= a;
    c.translate(x, y);
    c.scale(1.35, 1.35);
    const wig = Math.sin(this.time * 6) * 0.15;
    c.strokeStyle = '#3d2f1c';
    c.fillStyle = '#6b5a32';
    c.lineCap = 'round';
    if (who === 'mayfly' || who === 'stonefly') {
      // a flat body, six legs, two or three tails
      c.beginPath();
      c.ellipse(0, 0, 26, 8, wig * 0.3, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(26, 0, 6, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 1.6;
      c.beginPath();
      for (const lx of [-8, 2, 12]) {
        c.moveTo(lx, 0);
        c.lineTo(lx - 4, 12);
        c.moveTo(lx, 0);
        c.lineTo(lx - 4, -12);
      }
      const tails = who === 'mayfly' ? [-0.25, 0, 0.25] : [-0.2, 0.2];
      for (const k of tails) {
        c.moveTo(-26, 0);
        c.lineTo(-48, k * 40 + wig * 10);
      }
      // feelers
      c.moveTo(31, -3);
      c.lineTo(42, -10);
      c.moveTo(31, 3);
      c.lineTo(42, 10);
      c.stroke();
      if (who === 'mayfly') {
        // the gills along its sides
        c.fillStyle = 'rgba(220,200,150,0.8)';
        for (const gx of [-18, -10, -2]) {
          c.beginPath();
          c.ellipse(gx, -9, 4, 3, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
    } else if (who === 'caddis') {
      // its case of sand grains, its head and legs out at the front
      c.fillStyle = '#b8a77d';
      c.beginPath();
      c.ellipse(0, 0, 30, 10, wig * 0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#8e7f5a';
      for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.arc(-26 + (i % 8) * 7, (i < 8 ? -4 : 4), 2.4, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#4a3a1e';
      c.beginPath();
      c.arc(32, 0, 6, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 1.6;
      c.beginPath();
      for (const lx of [28, 33, 38]) {
        c.moveTo(lx, 3);
        c.lineTo(lx + 3, 13);
      }
      c.stroke();
    } else {
      // the shrimp: a curved body in rings, feelers, legs
      c.fillStyle = '#9a8a58';
      for (let i = 0; i < 7; i++) {
        const ang = -0.9 + i * 0.3;
        c.beginPath();
        c.ellipse(Math.cos(ang) * 22, Math.sin(ang) * 14, 7, 6, ang, 0, Math.PI * 2);
        c.fill();
      }
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(20, -14);
      c.lineTo(40, -26 + wig * 10);
      c.moveTo(18, -12);
      c.lineTo(36, -18);
      for (let i = 0; i < 6; i++) {
        const ang = -0.6 + i * 0.3;
        c.moveTo(Math.cos(ang) * 20, Math.sin(ang) * 12 + 4);
        c.lineTo(Math.cos(ang) * 20, Math.sin(ang) * 12 + 14);
      }
      c.stroke();
    }
    c.restore();
  }
}
