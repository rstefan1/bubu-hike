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
import { drawButterfly, drawCrest, drawDriftingClouds, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, drawSun, drawTuft } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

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
    // each food lies in a new place on the stone every time
    this.slots = shuffled(FOODS.map((_, i) => i));
    this.items = FOODS.map((f, i) => ({ ...home(this.slots[i]), packed: false, t: 9, back: 0 }));
    /** @type {{i: number, dx: number, dy: number, moved: boolean} | null} */
    this.held = null;
    this.packed = 0;
  }

  begin() {
    this.say('Ce luăm la drum? Mâncarea bună dă putere și nu se strică.');
    this.ctx.hud.setCounter('🎒', 0, 4);
  }

  /** @override */
  guide() {
    // (under the bag on a phone, where a label over it would cover the food)
    return { id: `food${this.packed}`, x: BAG.x, y: this.px(1) > 2 ? BAG.y + 170 + this.px(60) : BAG.y - 60, text: 'Trage mâncarea aici' };
  }

  /** @override A good thing still on the stone. */
  solution() {
    const i = FOODS.findIndex((f, k) => f.good && !this.items[k].packed);
    if (i < 0) return null;
    const h = home(this.slots[i]);
    return { id: `food${this.packed}`, x: h.x, y: h.y - 66, text: 'Pune asta în traistă', ring: { x: h.x, y: h.y, rx: 74, ry: 70 } };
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
        const h = home(this.slots[i]);
        it.x += (h.x - it.x) * Math.min(1, dt * 8);
        it.y += (h.y - it.y) * Math.min(1, dt * 8);
        it.back = Math.max(0, it.back - dt * 2);
      } else if (!it.packed && !(this.held && this.held.i === i)) {
        const h = home(this.slots[i]);
        if (Math.hypot(h.x - it.x, h.y - it.y) > 1) {
          it.x += (h.x - it.x) * Math.min(1, dt * 8);
          it.y += (h.y - it.y) * Math.min(1, dt * 8);
        }
      }
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#7cb153';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // the glacial cirque: rocky crests round a lake, a meadow with the sheep down to us
    drawSky(c, L, R, box.top, 60, 'day');
    drawSun(c, R - 160, Math.max(box.top + 70, -80), 32);
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 60 });
    drawCrest(c, L, R, 70, 230, { seed: 5, snow: true, step: 190 });
    drawHaze(c, L, R, -80, 60);
    drawCrest(c, L, R, 80, 120, { seed: 11, lit: '#a3b88f', shade: '#7f9a72', step: 150 });
    // the lake, with the crest mirrored in it and sparkles
    const lake = c.createLinearGradient(0, 50, 0, 120);
    lake.addColorStop(0, '#3e7fb8');
    lake.addColorStop(1, '#2a6496');
    c.fillStyle = lake;
    c.beginPath();
    c.moveTo(L, 62);
    for (let x = L; x <= R; x += 30) c.lineTo(x, 56 + 4 * Math.sin(x / 70));
    c.lineTo(R, 124);
    c.lineTo(L, 124);
    c.closePath();
    c.fill();
    // the crest's light mirrored at the far edge of the water
    const mirror = c.createLinearGradient(0, 58, 0, 96);
    mirror.addColorStop(0, 'rgba(190,210,225,0.55)');
    mirror.addColorStop(1, 'rgba(190,210,225,0)');
    c.fillStyle = mirror;
    c.fillRect(L, 58, R - L, 38);
    drawSparkles(c, (L + R) / 2, 90, (R - L) / 2, 22, t, 18);
    // the shore and the meadow
    drawMeadow(c, L, R, x => 118 + 5 * Math.sin(x / 90), { colours: ['#a8d474', '#86bd57', '#5e9a3f'], bottom: H });
    for (const [x, w, h] of [[-60, 70, 34], [120, 46, 22], [700, 60, 30], [980, 80, 40], [560, 34, 16]]) drawStone(c, x, 130, w, h, { tone: 'granite', moss: true });
    // the sheepfold far on the shore, and the sheep grazing
    drawSheepfold(c, 640, 120);
    for (const [x, y, s, dir] of [[480, 150, 0.7, 1], [540, 160, 0.8, -1], [760, 150, 0.65, 1], [70, 160, 0.75, -1], [-140, 150, 0.7, 1], [1060, 160, 0.8, -1]]) drawSheep(c, x, y, s, dir, t + x);
    drawMeadowLife(c, L, R, 150, H + 40, t, { count: 70, keep: (x, y) => ((x - 345) / 360) ** 2 + ((y - 350) / 230) ** 2 > 1 && Math.abs(x - BAG.x) > 120 });
    drawButterfly(c, 760, 560, t, '#ffb300', 70);
    // the flat stone the food lies on: grey granite, lit from above, with lichen and moss at its foot
    c.fillStyle = 'rgba(30,50,20,0.3)';
    c.beginPath();
    c.ellipse(360, 372, 345, 205, 0, 0, Math.PI * 2);
    c.fill();
    const side = c.createLinearGradient(0, 300, 0, 560);
    side.addColorStop(0, '#80868c');
    side.addColorStop(1, '#5e6469');
    c.fillStyle = side;
    c.beginPath();
    c.ellipse(345, 352, 340, 205, 0, 0, Math.PI * 2);
    c.fill();
    const top = c.createRadialGradient(260, 250, 30, 335, 335, 330);
    top.addColorStop(0, '#c9ced2');
    top.addColorStop(1, '#9aa1a7');
    c.fillStyle = top;
    c.beginPath();
    c.ellipse(335, 332, 315, 182, 0, 0, Math.PI * 2);
    c.fill();
    for (const [x, y, r, col] of [[110, 300, 16, 'rgba(210,190,90,0.55)'], [560, 260, 12, 'rgba(160,180,120,0.55)'], [600, 420, 20, 'rgba(210,190,90,0.45)'], [180, 450, 10, 'rgba(230,230,220,0.6)'], [430, 200, 9, 'rgba(160,180,120,0.5)']]) {
      c.fillStyle = /** @type {string} */ (col);
      c.beginPath();
      c.ellipse(/** @type {number} */ (x), /** @type {number} */ (y), /** @type {number} */ (r) * 1.5, /** @type {number} */ (r), 0.3, 0, Math.PI * 2);
      c.fill();
    }
    // tufts of grass growing at its foot
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * (0.1 + (k / 15) * 0.8);
      drawTuft(c, 345 + Math.cos(a) * 338, 360 + Math.sin(a) * 200, 16 + (k % 3) * 5, Math.sin(t * 1.8 + k) * 2);
    }
    // Bubu, sitting by her bag
    drawBubu(c, 870, 220, 140, Math.sin(this.time * 1.4) * 0.04);
    c.save();
    c.translate(870, 220);
    drawMountainHat(c, 140);
    c.restore();
    // the bag: a woven traistă, open, a little bigger each time
    drawTraista(c, BAG.x, BAG.y, this.packed / 4);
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
 * A food, drawn round its middle, about 110 units across. Each one is
 * drawn with the details a child knows it by (the walnut's wrinkled shell,
 * the layers of a sandwich, the waffle of a cone, the crimped ends of a
 * crisp bag, the layers of a cake slice), in flat colours with a light
 * outline so it stands out on the grey stone. Only paths and fills: no
 * gradients, so nothing is allocated while the scene is drawn.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
export function drawFood(c, id, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  (FOOD_PAINTERS[id] ?? drawWater)(c);
  c.restore();
}

/** Outline colour shared by all foods. */
const INK = 'rgba(60,40,30,0.55)';

/** @param {CanvasRenderingContext2D} c @param {number} w */
function outline(c, w = 3) {
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.stroke();
}

/**
 * A walnut seen from above: a wrinkled light-brown shell with its seam.
 * @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r @param {number} a
 */
function walnut(c, x, y, r, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.ellipse(0, 0, r, r * 0.86, 0, 0, Math.PI * 2);
  c.fillStyle = '#c08a4e';
  c.fill();
  outline(c, 2.5);
  c.strokeStyle = '#8a5a2c';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(0, -r * 0.86);
  c.lineTo(0, r * 0.86);
  for (const k of [-1, 1]) {
    c.moveTo(k * r * 0.3, -r * 0.55);
    c.quadraticCurveTo(k * r * 0.6, -r * 0.1, k * r * 0.3, r * 0.15);
    c.moveTo(k * r * 0.45, r * 0.3);
    c.quadraticCurveTo(k * r * 0.7, r * 0.45, k * r * 0.35, r * 0.65);
  }
  c.stroke();
  c.restore();
}

/** @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
const FOOD_PAINTERS = {
  /** a small wooden bowl full of walnuts, almonds and raisins */
  nuts(c) {
    // the heap above the rim
    walnut(c, -24, -14, 17, 0.3);
    walnut(c, 20, -18, 17, -0.4);
    walnut(c, -2, -30, 16, 0.1);
    // almonds: brown drops with a line
    for (const [ax, ay, a] of [[30, -2, 0.9], [-36, 0, -0.8], [4, -6, 0.2]]) {
      c.save();
      c.translate(ax, ay);
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, -12);
      c.quadraticCurveTo(9, 0, 0, 11);
      c.quadraticCurveTo(-9, 0, 0, -12);
      c.fillStyle = '#9b5b2e';
      c.fill();
      outline(c, 2);
      c.restore();
    }
    // raisins: small dark wrinkled ovals with a shine
    for (const [rx, ry] of [[-12, -4], [14, -6], [-30, -22], [36, -20], [8, -40], [-14, -38]]) {
      c.beginPath();
      c.ellipse(rx, ry, 7, 5.5, rx * 0.05, 0, Math.PI * 2);
      c.fillStyle = '#4a2340';
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      fillCircle(c, rx - 2, ry - 2, 2);
    }
    // the bowl
    c.beginPath();
    c.moveTo(-52, 0);
    c.lineTo(52, 0);
    c.quadraticCurveTo(48, 44, 0, 46);
    c.quadraticCurveTo(-48, 44, -52, 0);
    c.closePath();
    c.fillStyle = '#b5773f';
    c.fill();
    outline(c);
    c.strokeStyle = '#8f5a2c';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-44, 16);
    c.quadraticCurveTo(0, 24, 44, 16);
    c.moveTo(-34, 32);
    c.quadraticCurveTo(0, 38, 34, 32);
    c.stroke();
    fillRoundRect(c, -54, -4, 108, 8, 4, '#d29a5c');
  },

  /** a can of fizzy orange drink, opened, with bubbles coming out */
  soda(c) {
    c.beginPath();
    c.moveTo(-26, -42);
    c.lineTo(26, -42);
    c.lineTo(26, 44);
    c.quadraticCurveTo(0, 52, -26, 44);
    c.closePath();
    c.fillStyle = '#f07a1a';
    c.fill();
    outline(c);
    // an orange slice on the front
    c.beginPath();
    c.arc(0, 8, 15, 0, Math.PI * 2);
    c.fillStyle = '#fff4d6';
    c.fill();
    c.beginPath();
    c.arc(0, 8, 12, 0, Math.PI * 2);
    c.fillStyle = '#ffb02e';
    c.fill();
    c.strokeStyle = '#fff4d6';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.moveTo(0, 8);
      c.lineTo(Math.cos((i * Math.PI) / 3) * 12, 8 + Math.sin((i * Math.PI) / 3) * 12);
    }
    c.stroke();
    // a green band with bubbles at the top
    c.fillStyle = '#3c9a4a';
    c.fillRect(-26, -30, 52, 12);
    // silver top and bottom rims
    c.beginPath();
    c.ellipse(0, -44, 24, 7, 0, 0, Math.PI * 2);
    c.fillStyle = '#c9ccd0';
    c.fill();
    outline(c, 2.5);
    c.beginPath();
    c.ellipse(0, -44, 17, 4.5, 0, 0, Math.PI * 2);
    c.fillStyle = '#9fa4aa';
    c.fill();
    // the ring pull, up
    c.strokeStyle = '#7d838a';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(6, -50, 6, 4, -0.5, 0, Math.PI * 2);
    c.stroke();
    // a shine down the side
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(-19, -34, 6, 70);
    // the fizz
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [bx, by, r] of [[-2, -60, 4], [8, -70, 3], [-8, -74, 2.5], [2, -82, 2]]) fillCircle(c, bx, by, r);
  },

  /** a sandwich seen from the front: a slice of bread, cheese and lettuce peeking out */
  sandwich(c) {
    // the slice behind, a little lower and to the right
    breadSlice(c, 7, 7, 1, '#b97c3c', '#e9cd97');
    // a big corner of cheese with holes, sticking out at the bottom right
    c.beginPath();
    c.moveTo(14, 14);
    c.lineTo(66, 34);
    c.lineTo(40, 62);
    c.closePath();
    c.fillStyle = '#f7d046';
    c.fill();
    outline(c, 2);
    c.fillStyle = '#e0b52e';
    fillCircle(c, 50, 38, 4);
    fillCircle(c, 42, 50, 3);
    // the lettuce, frilly under the bottom edge and down the left side
    c.beginPath();
    c.moveTo(-44, 10);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo(-58, 10 + i * 10 + 5, -46, 10 + (i + 1) * 10);
    c.lineTo(-46, 52);
    for (let i = 0; i < 7; i++) c.quadraticCurveTo(-46 + i * 10 + 5, 62, -46 + (i + 1) * 10, 52);
    c.lineTo(24, 40);
    c.lineTo(-44, 40);
    c.closePath();
    c.fillStyle = '#5fb546';
    c.fill();
    outline(c, 2);
    // the slice in front
    breadSlice(c, 0, 0, 1, '#c98b47', '#f5e2b4');
  },

  /** an ice cream cone with two scoops, dripping */
  icecream(c) {
    // the waffle cone
    c.beginPath();
    c.moveTo(-26, -6);
    c.lineTo(26, -6);
    c.lineTo(0, 56);
    c.closePath();
    c.fillStyle = '#dda15e';
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = '#b07535';
    c.lineWidth = 2.5;
    c.beginPath();
    for (let k = -40; k <= 40; k += 11) {
      c.moveTo(k - 30, -6);
      c.lineTo(k + 30, 60);
      c.moveTo(k + 30, -6);
      c.lineTo(k - 30, 60);
    }
    c.stroke();
    c.restore();
    c.beginPath();
    c.moveTo(-26, -6);
    c.lineTo(26, -6);
    c.lineTo(0, 56);
    c.closePath();
    outline(c, 2.5);
    // strawberry scoop, with a rippled bottom edge, and a vanilla one on top
    /** @param {number} sy @param {string} col */
    const scoop = (sy, col) => {
      c.beginPath();
      c.moveTo(-28, sy + 6);
      c.bezierCurveTo(-32, sy - 30, 32, sy - 30, 28, sy + 6);
      for (let i = 0; i < 5; i++) c.quadraticCurveTo(28 - i * 11.2 - 5.6, sy + 13, 28 - (i + 1) * 11.2, sy + 6);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      outline(c, 2.5);
    };
    scoop(-12, '#f4a7c0');
    scoop(-38, '#fff1c9');
    // a drip down the cone, and a shine
    c.fillStyle = '#f4a7c0';
    fillRoundRect(c, 12, -6, 7, 18, 3.5, '#f4a7c0');
    fillCircle(c, 15.5, 13, 4.5);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    fillCircle(c, -10, -54, 4);
  },

  /** a bag of crisps: crimped ends, a big crisp on the front, two spilt */
  chips(c) {
    c.beginPath();
    c.moveTo(-36, -44);
    c.lineTo(36, -44);
    c.quadraticCurveTo(44, 0, 36, 44);
    c.lineTo(-36, 44);
    c.quadraticCurveTo(-44, 0, -36, -44);
    c.closePath();
    c.fillStyle = '#2f7fd1';
    c.fill();
    outline(c);
    // crimped (zig-zag) seals at both ends
    for (const ey of [-48, 40]) {
      c.beginPath();
      c.moveTo(-38, ey);
      for (let i = 0; i <= 10; i++) c.lineTo(-38 + i * 7.6, ey + (i % 2 ? 0 : 8));
      c.lineTo(38, ey + 8);
      c.lineTo(-38, ey + 8);
      c.closePath();
      c.fillStyle = '#c9ccd0';
      c.fill();
      outline(c, 2);
    }
    // a yellow window with a big crisp
    c.beginPath();
    c.ellipse(0, 4, 26, 22, 0, 0, Math.PI * 2);
    c.fillStyle = '#ffffff';
    c.fill();
    chip(c, 0, 4, 18, 0.4);
    // a shine
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.fillRect(-28, -34, 6, 64);
    // two crisps spilt beside the bag
    chip(c, 40, 46, 13, -0.6);
    chip(c, -44, 48, 11, 0.9);
  },

  /** a red apple: two lobes, a shine, a stem and a leaf */
  apple(c) {
    c.beginPath();
    c.moveTo(0, -24);
    c.bezierCurveTo(-18, -38, -48, -30, -46, 2);
    c.bezierCurveTo(-44, 30, -20, 46, 0, 38);
    c.bezierCurveTo(20, 46, 44, 30, 46, 2);
    c.bezierCurveTo(48, -30, 18, -38, 0, -24);
    c.closePath();
    c.fillStyle = '#d93a2f';
    c.fill();
    outline(c);
    // a darker side and a shine
    c.fillStyle = 'rgba(120,10,10,0.25)';
    c.beginPath();
    c.ellipse(24, 10, 14, 24, 0.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.ellipse(-24, -10, 7, 12, 0.5, 0, Math.PI * 2);
    c.fill();
    // stem and leaf
    c.strokeStyle = '#6b4a2e';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -22);
    c.quadraticCurveTo(0, -36, 6, -44);
    c.stroke();
    c.beginPath();
    c.moveTo(4, -36);
    c.quadraticCurveTo(18, -52, 32, -40);
    c.quadraticCurveTo(18, -28, 4, -36);
    c.fillStyle = '#4c9a3a';
    c.fill();
    outline(c, 2);
  },

  /** a slice of cream cake: sponge and cream layers, a cream swirl, a cherry */
  cake(c) {
    // the slice seen from the side and a little from above: a wedge
    const top = [[-52, -10], [44, -24], [56, -10], [-40, 4]];
    // side face with layers
    c.beginPath();
    c.moveTo(-52, -10);
    c.lineTo(-40, 4);
    c.lineTo(-40, 44);
    c.lineTo(-52, 30);
    c.closePath();
    c.fillStyle = '#c98a4b';
    c.fill();
    outline(c, 2.5);
    // front face
    c.beginPath();
    c.moveTo(-40, 4);
    c.lineTo(56, -10);
    c.lineTo(56, 30);
    c.lineTo(-40, 44);
    c.closePath();
    c.fillStyle = '#d99a5a';
    c.fill();
    outline(c, 2.5);
    // two cream layers across the front
    c.fillStyle = '#fff8ef';
    for (const ly of [14, 28]) {
      c.beginPath();
      c.moveTo(-40, ly);
      c.lineTo(56, ly - 14);
      c.lineTo(56, ly - 8);
      c.lineTo(-40, ly + 6);
      c.closePath();
      c.fill();
    }
    // the cream top
    c.beginPath();
    top.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = '#fff8ef';
    c.fill();
    outline(c, 2.5);
    // a whipped cream swirl and a cherry
    c.fillStyle = '#ffffff';
    for (const [wx, wy, r] of [[12, -20, 12], [12, -30, 9], [12, -38, 5.5]]) {
      c.beginPath();
      c.ellipse(wx, wy, r * 1.2, r * 0.75, 0, 0, Math.PI * 2);
      c.fill();
      outline(c, 2);
    }
    c.fillStyle = '#d7263d';
    fillCircle(c, 12, -48, 9);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    fillCircle(c, 9, -51, 2.5);
    c.strokeStyle = '#4c7a2a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(12, -56);
    c.quadraticCurveTo(16, -66, 24, -68);
    c.stroke();
  },
};

/**
 * A slice of bread seen from the front: the rounded loaf shape, a brown
 * crust round a light crumb with a few holes.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x @param {number} y @param {number} k  scale
 * @param {string} crust @param {string} crumb
 */
function breadSlice(c, x, y, k, crust, crumb) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  /** @param {number} m */
  const loaf = m => {
    c.beginPath();
    c.moveTo(-42 * m, 44 * m);
    c.lineTo(42 * m, 44 * m);
    c.lineTo(42 * m, -12 * m);
    c.bezierCurveTo(58 * m, -18 * m, 56 * m, -50 * m, 28 * m, -48 * m);
    c.bezierCurveTo(16 * m, -58 * m, -16 * m, -58 * m, -28 * m, -48 * m);
    c.bezierCurveTo(-56 * m, -50 * m, -58 * m, -18 * m, -42 * m, -12 * m);
    c.closePath();
  };
  loaf(1);
  c.fillStyle = crust;
  c.fill();
  outline(c, 2.5);
  c.save();
  c.translate(0, -2);
  loaf(0.84);
  c.restore();
  c.fillStyle = crumb;
  c.fill();
  c.fillStyle = 'rgba(190,140,80,0.35)';
  for (const [hx, hy, r] of [[-18, -20, 3], [10, -30, 2.5], [20, 4, 3], [-8, 18, 2.5], [-24, 6, 2]]) fillCircle(c, hx, hy, r);
  c.restore();
}

/**
 * One crisp: a wavy golden disc.
 * @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r @param {number} a
 */
function chip(c, x, y, r, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  for (let i = 0; i <= 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const rr = r * (i % 2 ? 0.9 : 1.05);
    if (i) c.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.8);
    else c.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.8);
  }
  c.closePath();
  c.fillStyle = '#f2c94c';
  c.fill();
  outline(c, 2);
  c.fillStyle = '#d99a2b';
  fillCircle(c, -r * 0.3, -r * 0.1, r * 0.16);
  fillCircle(c, r * 0.3, r * 0.2, r * 0.12);
  c.restore();
}

/** A bottle of water: blue cap, ridged neck, a label with waves, water inside. @param {CanvasRenderingContext2D} c */
function drawWater(c) {
  c.beginPath();
  c.moveTo(-10, -44);
  c.lineTo(10, -44);
  c.bezierCurveTo(12, -34, 24, -32, 24, -18);
  c.lineTo(24, 46);
  c.quadraticCurveTo(24, 52, 18, 52);
  c.lineTo(-18, 52);
  c.quadraticCurveTo(-24, 52, -24, 46);
  c.lineTo(-24, -18);
  c.bezierCurveTo(-24, -32, -12, -34, -10, -44);
  c.closePath();
  c.fillStyle = 'rgba(205,232,250,0.95)';
  c.fill();
  outline(c);
  // the water inside
  c.fillStyle = '#7cc0ee';
  c.beginPath();
  c.moveTo(-22, -6);
  c.quadraticCurveTo(0, -10, 22, -6);
  c.lineTo(22, 46);
  c.quadraticCurveTo(22, 50, 17, 50);
  c.lineTo(-17, 50);
  c.quadraticCurveTo(-22, 50, -22, 46);
  c.closePath();
  c.fill();
  // the label with a mountain and waves
  c.fillStyle = '#ffffff';
  c.fillRect(-24, 8, 48, 24);
  c.fillStyle = '#2f6f9f';
  c.beginPath();
  c.moveTo(-14, 26);
  c.lineTo(-4, 13);
  c.lineTo(2, 20);
  c.lineTo(8, 15);
  c.lineTo(16, 26);
  c.closePath();
  c.fill();
  c.strokeStyle = '#4aa3df';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-18, 29);
  c.quadraticCurveTo(-9, 26, 0, 29);
  c.quadraticCurveTo(9, 32, 18, 29);
  c.stroke();
  // the ridges of the body and a shine
  c.strokeStyle = 'rgba(60,110,150,0.35)';
  c.beginPath();
  c.moveTo(-24, -14);
  c.lineTo(24, -14);
  c.moveTo(-24, 40);
  c.lineTo(24, 40);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.6)';
  c.fillRect(-18, -20, 5, 60);
  // the cap with its ridges
  fillRoundRect(c, -13, -58, 26, 15, 3, '#2f6f9f');
  c.strokeStyle = '#1f4f75';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = -8; i <= 8; i += 4) {
    c.moveTo(i, -56);
    c.lineTo(i, -45);
  }
  c.stroke();
}

/**
 * A traistă: the woven bag of the shepherds, red with black and white
 * bands of little diamonds, its fringe at the bottom and its strap; open,
 * its mouth dark.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its mouth
 * @param {number} full  0…1
 */
function drawTraista(c, x, y, full) {
  const w = 180;
  const h = 170 + full * 10;
  c.fillStyle = 'rgba(30,40,20,0.3)';
  c.beginPath();
  c.ellipse(x + 8, y + h - 24, 100, 16, 0, 0, Math.PI * 2);
  c.fill();
  // the strap, behind
  c.strokeStyle = '#8f1d1d';
  c.lineWidth = 14;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 80, y - 20);
  c.quadraticCurveTo(x, y - 170, x + 80, y - 20);
  c.stroke();
  // the body, red wool
  c.save();
  c.beginPath();
  c.moveTo(x - w / 2, y - 26);
  c.lineTo(x + w / 2, y - 26);
  c.quadraticCurveTo(x + w / 2 + 8, y + h * 0.6, x + w / 2 - 10, y + h - 30);
  c.lineTo(x - w / 2 + 10, y + h - 30);
  c.quadraticCurveTo(x - w / 2 - 8, y + h * 0.6, x - w / 2, y - 26);
  c.closePath();
  const wool = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  wool.addColorStop(0, '#a3201f');
  wool.addColorStop(0.4, '#d23a2c');
  wool.addColorStop(1, '#8a1a18');
  c.fillStyle = wool;
  c.fill();
  c.clip();
  // the bands: black, with white diamonds
  for (const by of [y + 30, y + 92]) {
    c.fillStyle = '#1e1a1a';
    c.fillRect(x - w, by, w * 2, 26);
    c.fillStyle = '#f4ead2';
    for (let dx = -w / 2 + 6; dx < w / 2; dx += 22) {
      c.beginPath();
      c.moveTo(x + dx, by + 13);
      c.lineTo(x + dx + 8, by + 5);
      c.lineTo(x + dx + 16, by + 13);
      c.lineTo(x + dx + 8, by + 21);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#f2b81f';
    c.fillRect(x - w, by - 4, w * 2, 3);
    c.fillRect(x - w, by + 27, w * 2, 3);
  }
  // the weave, fine lines
  c.strokeStyle = 'rgba(0,0,0,0.08)';
  c.lineWidth = 2;
  for (let dx = -w / 2; dx < w / 2; dx += 8) {
    c.beginPath();
    c.moveTo(x + dx, y - 30);
    c.lineTo(x + dx, y + h);
    c.stroke();
  }
  c.restore();
  // the fringe
  c.strokeStyle = '#b02a22';
  c.lineWidth = 4;
  for (let dx = -w / 2 + 16; dx <= w / 2 - 16; dx += 10) {
    c.beginPath();
    c.moveTo(x + dx, y + h - 32);
    c.lineTo(x + dx + 2, y + h - 10);
    c.stroke();
  }
  // the open mouth
  c.fillStyle = '#4a1210';
  c.beginPath();
  c.ellipse(x, y - 26, 86, 24, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#1e1a1a';
  c.lineWidth = 6;
  c.stroke();
}

/**
 * A sheepfold: a low hut of stone and wood with a shingle roof, a fence
 * of poles beside it, and smoke from its chimney.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its foot
 */
function drawSheepfold(c, x, y) {
  c.fillStyle = '#8a6a48';
  c.fillRect(x - 40, y - 26, 80, 26);
  c.fillStyle = '#5a3a22';
  c.beginPath();
  c.moveTo(x - 50, y - 24);
  c.lineTo(x, y - 52);
  c.lineTo(x + 50, y - 24);
  c.closePath();
  c.fill();
  c.fillStyle = '#3a2412';
  c.fillRect(x - 8, y - 16, 12, 16);
  c.strokeStyle = '#7a5534';
  c.lineWidth = 3;
  c.beginPath();
  for (let k = 0; k < 6; k++) {
    c.moveTo(x + 50 + k * 14, y);
    c.lineTo(x + 50 + k * 14, y - 16);
  }
  c.moveTo(x + 48, y - 12);
  c.lineTo(x + 124, y - 12);
  c.stroke();
}

/**
 * A sheep grazing: a cloud of wool, a dark face going down to the grass
 * and up again, thin dark legs.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  its feet
 * @param {number} s
 * @param {number} dir  1 facing right, −1 left
 * @param {number} t
 */
function drawSheep(c, x, y, s, dir, t) {
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  c.fillStyle = 'rgba(30,50,20,0.25)';
  c.beginPath();
  c.ellipse(0, 0, 40, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#3a3030';
  for (const lx of [-22, -10, 12, 24]) c.fillRect(lx - 2.5, -22, 5, 22);
  c.fillStyle = '#d8d2c4';
  for (const [dx, dy, r] of [[-22, -34, 16], [-6, -40, 18], [12, -38, 17], [24, -30, 14], [0, -26, 18], [-18, -24, 14]]) fillCircle(c, dx, dy, r);
  c.fillStyle = '#f6f2e8';
  for (const [dx, dy, r] of [[-20, -38, 12], [-4, -44, 13], [12, -42, 12]]) fillCircle(c, dx, dy, r);
  const graze = (Math.sin(t * 0.7) + 1) / 2;
  const hx = 38;
  const hy = -32 + graze * 22;
  c.fillStyle = '#3a3030';
  c.beginPath();
  c.ellipse(hx, hy, 10, 14, 0.6 + graze * 0.6, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(hx - 8, hy - 10, 7, 3, -0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffffff';
  fillCircle(c, hx + 3, hy - 5, 2);
  c.restore();
}
