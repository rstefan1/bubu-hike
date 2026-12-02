/**
 * @file Stop mission "Pauza de prânz" (Lacul Zănoaga Stânei): by the lake
 * Bubu stops for lunch, and for the long way down she needs food that
 * gives strength and keeps well in a backpack. On a flat stone lie eight
 * things; the child drags into Bubu's lunch bag the four that are right
 * for the mountain (nuts and raisins, a sandwich, an apple, water). The
 * other four (a fizzy drink, crisps, an ice cream, a cream cake) stay out:
 * dragged to the bag, they jump back with the reason. A touch works too.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** The bag's mouth. */
const BAG = { x: 840, y: 400 };

/**
 * @typedef {object} Food
 * @property {string} id
 * @property {boolean} good
 * @property {string} says  what Bubu says when it goes in, or why it stays out
 */
/** @type {Food[]} */
const FOODS = [
  { id: 'nuts', good: true, says: 'Nucile și stafidele dau multă putere și nu se strică.' },
  { id: 'soda', good: false, says: 'Sucul acidulat e plin de zahăr și nu potolește setea.' },
  { id: 'sandwich', good: true, says: 'Un sandviș cu brânză te ține sătul până la cabană.' },
  { id: 'icecream', good: false, says: 'Înghețata se topește în rucsac până la prânz!' },
  { id: 'chips', good: false, says: 'Chipsurile sunt sărate și îți fac și mai sete.' },
  { id: 'apple', good: true, says: 'Mărul e dulce, zemos și nu se strică pe drum.' },
  { id: 'cake', good: false, says: 'Prăjitura cu frișcă se strică la căldură.' },
  { id: 'water', good: true, says: 'Apa e cea mai importantă: bem des, câte puțin.' },
];
/** Where each food lies on the stone. @param {number} i */
const home = i => ({ x: 120 + (i % 4) * 150, y: i < 4 ? 250 : 430 });

export class LunchMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** where each food is now, and whether it is in the bag */
    this.items = FOODS.map((f, i) => ({ ...home(i), packed: false, t: 9, back: 0 }));
    /** @type {{i: number, dx: number, dy: number, moved: boolean} | null} */
    this.held = null;
    this.packed = 0;
  }

  begin() {
    this.say('Trage în traistă mâncarea bună pentru munte. Ce nu e bun, lasă pe piatră.');
    this.ctx.hud.setCounter('🎒', 0, 4);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const r = 64 + this.px(8);
    const i = this.items.findIndex(it => !it.packed && Math.abs(p.x - it.x) < r && Math.abs(p.y - it.y) < r);
    if (i < 0) return;
    this.held = { i, dx: p.x - this.items[i].x, dy: p.y - this.items[i].y, moved: false };
    this.sound('tock');
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.held) return;
    const it = this.items[this.held.i];
    it.x = p.x - this.held.dx;
    it.y = p.y - this.held.dy;
    this.held.moved = true;
  }

  /** @param {{x: number, y: number}} p */
  release(p) {
    if (!this.held) return;
    const i = this.held.i;
    const it = this.items[i];
    const moved = this.held.moved;
    this.held = null;
    const atBag = Math.hypot(it.x - BAG.x, it.y - BAG.y) < 150;
    // a touch without a drag means "into the bag"
    if (!atBag && moved) return;
    const f = FOODS[i];
    if (f.good) {
      it.packed = true;
      it.t = 0;
      this.packed += 1;
      this.sound('collect');
      this.ctx.hud.setCounter('🎒', this.packed, 4);
      if (this.packed < 4) this.sayAgain(f.says);
      else this.finish(f.says);
    } else {
      this.mistakes += 1;
      it.back = 1;
      this.oops();
      this.sayAgain(f.says);
    }
  }

  /** @private @param {string} last */
  finish(last) {
    this.sayAgain(`${last} Traista e gata, poftă bună!`);
    this.finishScene({
      doneText: 'Bubu are mâncare bună pentru drum!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai ales numai mâncare bună pentru munte!' : 'Bubu are tot ce-i trebuie pentru drum!',
      delay: 2.2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.items.forEach((it, i) => {
      it.t += dt;
      if (it.back > 0) {
        // a wrong food jumps back to its place on the stone
        const h = home(i);
        it.x += (h.x - it.x) * Math.min(1, dt * 8);
        it.y += (h.y - it.y) * Math.min(1, dt * 8);
        it.back = Math.max(0, it.back - dt * 2);
      } else if (!it.packed && !(this.held && this.held.i === i)) {
        const h = home(i);
        if (Math.hypot(h.x - it.x, h.y - it.y) > 1) {
          it.x += (h.x - it.x) * Math.min(1, dt * 8);
          it.y += (h.y - it.y) * Math.min(1, dt * 8);
        }
      }
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const shore = v.y + 120 * v.k;
    const lake = shore - 70 * v.k;
    const g = c.createLinearGradient(0, r.top, 0, lake);
    g.addColorStop(0, '#5aa0de');
    g.addColorStop(1, '#d6ecf7');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, lake - r.top);
    // the rocky crest round the lake
    c.fillStyle = '#8a9097';
    c.beginPath();
    c.moveTo(r.left, lake);
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const x = r.left + ((r.right - r.left) * i) / n;
      c.lineTo(x, lake - (i % 2 ? 150 : 80) * v.k);
    }
    c.lineTo(r.right, lake);
    c.closePath();
    c.fill();
    c.fillStyle = '#2f6f9f';
    c.fillRect(r.left, lake, r.right - r.left, shore - lake);
    c.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 8; i++) c.fillRect(r.left + ((r.right - r.left) * i) / 8 + 20, lake + (20 + (i % 3) * 14) * v.k, 60 * v.k, 3 * v.k);
    c.fillStyle = '#86a86a';
    c.fillRect(r.left, shore, r.right - r.left, r.bottom - shore);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the flat stone the food lies on
    c.fillStyle = '#8d949b';
    c.beginPath();
    c.ellipse(345, 350, 340, 210, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#a3a9ae';
    c.beginPath();
    c.ellipse(335, 335, 315, 185, 0, 0, Math.PI * 2);
    c.fill();
    // Bubu, sitting by her bag
    drawBubu(c, 870, 220, 140, Math.sin(this.time * 1.4) * 0.04);
    c.save();
    c.translate(870, 220);
    drawMountainHat(c, 140);
    c.restore();
    // the bag: open, a little bigger each time
    const full = this.packed / 4;
    fillRoundRect(c, BAG.x - 90, BAG.y - 30, 180, 170 + full * 10, 40, '#a0522d');
    c.fillStyle = '#5e2f17';
    c.beginPath();
    c.ellipse(BAG.x, BAG.y - 26, 86, 26, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#d9b382';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(BAG.x - 60, BAG.y + 40);
    c.lineTo(BAG.x + 60, BAG.y + 40);
    c.stroke();
    // the foods packed peek out of the bag
    this.items.forEach((it, i) => {
      if (!it.packed) return;
      const k = Math.min(1, it.t * 4);
      drawFood(c, FOODS[i].id, BAG.x - 50 + (this.items.slice(0, i).filter(q => q.packed).length) * 34, BAG.y - 40 - 20 * (1 - k), 0.55);
    });
    // the foods on the stone (the one held, last, on top)
    this.items.forEach((it, i) => {
      if (it.packed || (this.held && this.held.i === i)) return;
      const shake = it.back > 0.5 ? Math.sin(it.back * 40) * 6 : 0;
      drawFood(c, FOODS[i].id, it.x + shake, it.y, 1.25);
    });
    if (this.held) {
      const it = this.items[this.held.i];
      drawFood(c, FOODS[this.held.i].id, it.x, it.y, 1.4);
    }
  }
}

/**
 * A food, drawn round its middle, about 110 units across.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
function drawFood(c, id, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (id === 'nuts') {
    // a little cloth bag of walnuts and raisins
    fillRoundRect(c, -40, -20, 80, 60, 18, '#e7d3a8');
    c.fillStyle = '#8a5a2c';
    for (const [nx, ny] of [[-20, -26], [4, -32], [24, -24], [-6, -16]]) fillCircle(c, nx, ny, 13);
    c.fillStyle = '#4a2a3a';
    for (const [nx, ny] of [[12, -14], [-28, -12], [30, -10]]) fillCircle(c, nx, ny, 6);
  } else if (id === 'soda') {
    fillRoundRect(c, -24, -50, 48, 100, 10, '#d1342f');
    c.fillStyle = '#c9ccd0';
    c.fillRect(-24, -50, 48, 8);
    c.fillRect(-24, 42, 48, 8);
    c.fillStyle = 'rgba(255,255,255,0.7)';
    for (const [bx, by] of [[-8, -14], [6, 4], [-4, 20], [8, -26]]) fillCircle(c, bx, by, 5);
  } else if (id === 'sandwich') {
    c.fillStyle = '#e2b36b';
    c.beginPath();
    c.moveTo(-50, 30);
    c.lineTo(50, 30);
    c.lineTo(0, -40);
    c.closePath();
    c.fill();
    c.fillStyle = '#f6e27a';
    c.fillRect(-40, 14, 80, 8);
    c.fillStyle = '#6fbf4a';
    c.fillRect(-44, 22, 88, 6);
  } else if (id === 'icecream') {
    c.fillStyle = '#d9a35c';
    c.beginPath();
    c.moveTo(-22, -6);
    c.lineTo(22, -6);
    c.lineTo(0, 50);
    c.closePath();
    c.fill();
    c.fillStyle = '#f7c6d9';
    fillCircle(c, 0, -20, 24);
    c.fillStyle = '#fff3c4';
    fillCircle(c, -6, -40, 18);
    // it drips
    c.fillStyle = '#f7c6d9';
    fillCircle(c, 16, 0, 6);
  } else if (id === 'chips') {
    c.fillStyle = '#f2c230';
    c.beginPath();
    c.moveTo(-36, -50);
    c.lineTo(36, -50);
    c.lineTo(32, 50);
    c.lineTo(-32, 50);
    c.closePath();
    c.fill();
    c.fillStyle = '#e8a33c';
    c.beginPath();
    c.ellipse(0, 4, 20, 14, 0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#c0392b';
    c.fillRect(-36, -50, 72, 12);
  } else if (id === 'apple') {
    c.fillStyle = '#d93a2f';
    fillCircle(c, -12, 4, 30);
    fillCircle(c, 12, 4, 30);
    c.strokeStyle = '#6b4a2e';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -22);
    c.lineTo(4, -40);
    c.stroke();
    c.fillStyle = '#4c9a3a';
    c.beginPath();
    c.ellipse(16, -36, 12, 6, -0.4, 0, Math.PI * 2);
    c.fill();
  } else if (id === 'cake') {
    fillRoundRect(c, -46, -10, 92, 44, 8, '#c98a4b');
    fillRoundRect(c, -46, -30, 92, 22, 10, '#fff8ef');
    c.fillStyle = '#d7263d';
    fillCircle(c, 0, -38, 10);
  } else {
    // a water bottle
    fillRoundRect(c, -22, -40, 44, 92, 12, 'rgba(160,210,245,0.9)');
    fillRoundRect(c, -12, -54, 24, 16, 4, '#2f6f9f');
    c.fillStyle = 'rgba(56,140,220,0.6)';
    c.fillRect(-18, -6, 36, 52);
  }
  c.restore();
}
