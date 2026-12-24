/**
 * @file Stop mission "Rucsacul ușor" (Sasca Montană, the start of the
 * Cheile Nerei hike): Bubu packs for an October day in the gorge. On a
 * wooden table in front of the village lie eight things; her backpack
 * hangs from a spring scale, its needle on a dial with a green part and a
 * red part. A touch on a thing puts it in the backpack and the needle
 * moves.
 *
 * Four things are needed today (light for the tunnels, a rain jacket, a
 * warm layer, water) and together they keep the needle in the green. The
 * other four are heavy and useless on the trail (a cast-iron pan, a thick
 * encyclopedia, roller skates, a pumpkin): one of them sends the needle
 * into the red, Bubu sags under the weight, and the thing jumps back on
 * the table with a word on why it stays home (a gentle mistake). What is
 * needed today is written on the panel, so nothing is a guess.
 *
 * Tomiță the squirrel watches from the top of the scale's post: the first
 * time the child sees him.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { packLook } from '../gear/gear.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawDriftingClouds, drawHaze, drawMeadow, drawSky, drawSun, fillProfile, waves } from '../gfx/scenery.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 600;
const GROUND = 520;
/** The table: its top's front edge and its ends. */
const TABLE = { left: 40, right: 600, top: 372, front: 430 };
/** The blanket on the grass in front of the table, for the other row of things. */
const BLANKET = { left: 20, right: 660, top: 478, bottom: 590 };
/** The scale's post, the dial, the hook and the backpack under it. */
const SCALE = { x: 790, beam: 120, dial: 205, hook: 262 };
const PACK = { w: 150, h: 170 };
/** What the backpack may weigh (kg): the end of the dial's green part. */
const LIMIT = 2.2;
/** The dial's needle at 0 and at the most (radians from straight up). */
const SWEEP = 2.2;

/**
 * The things on the table: needed or not, their weight (kg), their name
 * and what Bubu says when they go in.
 * @type {Array<{id: string, need: boolean, kg: number, name: string, says: string}>}
 */
const THINGS = [
  { id: 'headlamp', need: true, kg: 0.1, name: 'Lanterna', says: 'Lanterna ne ajută în tunele.' },
  { id: 'jacket', need: true, kg: 0.4, name: 'Geaca', says: 'Geaca ne ține uscați la ploaie.' },
  { id: 'fleece', need: true, kg: 0.4, name: 'Bluza', says: 'Bluza ține de cald dimineața.' },
  { id: 'water', need: true, kg: 1.0, name: 'Apa', says: 'Pe drum bem des, câte puțin.' },
  { id: 'pan', need: false, kg: 2.0, name: 'Tigaia', says: 'Tigaia cântărește cât două sticle cu apă.' },
  { id: 'book', need: false, kg: 1.5, name: 'Cartea', says: 'O carte groasă se citește acasă.' },
  { id: 'skates', need: false, kg: 1.2, name: 'Rolele', says: 'Pe potecă mergem în bocanci, nu pe rotile.' },
  { id: 'pumpkin', need: false, kg: 3.0, name: 'Dovleacul', says: 'Dovleacul rămâne acasă, pentru plăcintă.' },
];
const NEEDED = THINGS.filter(t => t.need).length;

/** A filled circle of a colour. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r @param {string} colour */
function disc(c, x, y, r, colour) {
  c.fillStyle = colour;
  fillCircle(c, x, y, r);
}

/**
 * @typedef {object} Thing
 * @property {typeof THINGS[number]} def
 * @property {number} x       its place on the table (bottom middle)
 * @property {number} y
 * @property {'table' | 'flying' | 'in' | 'back'} at
 * @property {number} t       seconds since it last moved
 */

export class BackpackMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {Thing[]} */
    this.things = [];
    /** The needle (kg), easing towards the weight in the backpack. */
    this.needle = 0;
    /** Seconds since the backpack got too heavy (Bubu sags), or null. */
    this.heavyT = /** @type {number | null} */ (null);
    const look = packLook();
    this.pack = { main: look?.main || '#c0392b', shade: look?.shade || '#962d22' };
  }

  begin() {
    // two rows on the table, in a new order every time
    const order = shuffled(THINGS);
    this.things = order.map((def, i) => {
      const row = i < 4 ? 0 : 1;
      const col = i % 4;
      return {
        def,
        x: TABLE.left + 85 + col * 130 + (row ? 40 : 0),
        y: row ? BLANKET.bottom - 46 : TABLE.top + 6,
        at: /** @type {Thing['at']} */ ('table'),
        t: 0,
      };
    });
    this.say('Azi ne trebuie lumină, ceva de ploaie, ceva cald și apă.');
    this.counter();
  }

  /** @private */
  counter() {
    this.ctx.hud.setCounter('🎒', this.things.filter(t => t.def.need && t.at !== 'table').length, NEEDED);
  }

  /** The weight in the backpack now (kg). */
  get load() {
    return this.things.filter(t => t.at === 'in' || t.at === 'flying').reduce((s, t) => s + t.def.kg, 0);
  }

  /** @override */
  guide() {
    const id = `pack${this.things.filter(t => t.def.need && t.at === 'in').length}`;
    return this.heavyT !== null ? { id } : { id, x: (TABLE.left + TABLE.right) / 2, y: TABLE.top - 96, text: 'Atinge ce pui în rucsac' };
  }

  /** @override A thing needed, still on the table. */
  solution() {
    const how = this.guide();
    const th = this.things.find(t => t.def.need && t.at === 'table');
    if (!th || this.heavyT !== null) return how;
    return { id: how.id, x: th.x, y: th.y - 104, text: 'Asta ne trebuie', ring: { x: th.x, y: th.y - 40, rx: 62 } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.heavyT !== null) return;
    const hit = this.things.find(t => t.at === 'table' && Math.abs(p.x - t.x) < 58 + this.px(6) && p.y > t.y - 110 - this.px(6) && p.y < t.y + 16 + this.px(6));
    if (!hit) return;
    hit.at = 'flying';
    hit.t = 0;
    this.sound('whoosh');
  }

  /** @param {number} dt */
  step(dt) {
    for (const t of this.things) t.t += dt;
    for (const t of this.things) {
      if (t.at === 'flying' && t.t >= 0.55) this.landed(t);
      else if (t.at === 'back' && t.t >= 0.55) {
        t.at = 'table';
        t.t = 0;
      }
    }
    this.needle += (this.load - this.needle) * Math.min(1, dt * 5);
    if (this.heavyT !== null) {
      this.heavyT += dt;
      if (this.heavyT > 1.6) {
        // the useless thing jumps back on the table
        for (const t of this.things) if (t.at === 'in' && !t.def.need) {
          t.at = 'back';
          t.t = 0;
        }
        this.heavyT = null;
      }
    }
  }

  /**
   * A thing has fallen into the backpack.
   * @private
   * @param {Thing} t
   */
  landed(t) {
    t.at = 'in';
    t.t = 0;
    if (!t.def.need) {
      this.mistakes += 1;
      this.heavyT = 0;
      this.oops();
      this.sayAgain(`Prea greu! ${t.def.says}`);
      return;
    }
    this.sound('collect');
    this.counter();
    const left = this.things.filter(x => x.def.need && x.at === 'table').length;
    if (left) {
      this.sayAgain(`${t.def.says} Ce mai pui?`);
      return;
    }
    this.sayAgain('Rucsacul e gata, și ușor! Putem porni.');
    this.finishScene({
      doneText: 'Rucsacul lui Bubu e ușor și are tot ce trebuie!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai luat doar ce trebuie!' : 'Acum știi: în rucsac pui doar ce-ți trebuie!',
      delay: 1.6,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#a99f58';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    // the autumn sky and the wooded hills of the Nera valley
    drawSky(c, L, R, box.top, 250, 'morning');
    drawSun(c, R - 220, Math.max(box.top + 70, -20), 30);
    drawDriftingClouds(c, L, R, box.top, t, { count: 3, band: 60 });
    fillProfile(c, L, R, waves(190, [[60, 380, 0.4], [26, 170, 1.9]]), '#a8a3b5');
    drawHaze(c, L, R, 120, 250);
    this.hills(c, L, R);
    // the village: white houses with red tiled roofs, the church tower
    this.village(c);
    drawMeadow(c, L, R, x => 300 + 6 * Math.sin(x / 90), { colours: ['#bfb56a', '#aaa15a', '#8f8848'], bottom });
    // two beeches by the road, in their autumn colours
    drawAutumnBeech(c, -40, 330, 300, 0.1);
    drawAutumnBeech(c, 1010, 320, 280, 0.45);
    this.leaves(c, L, R, bottom);
    this.table(c);
    this.blanket(c);
    this.scale(c);
    // Bubu, by her backpack; she sags a little while it is too heavy
    const sag = this.heavyT !== null ? Math.min(1, this.heavyT * 4) * 0.12 : 0;
    const bx = 925;
    const by = GROUND - 78 + sag * 40;
    drawBubu(c, bx, by, 150, Math.sin(t * 1.4) * 0.04 - sag * 0.6, sag);
    c.save();
    c.translate(bx, by);
    drawMountainHat(c, 150);
    c.restore();
    // the things on the table and in flight
    for (const th of this.things) this.drawThingAt(c, th);
  }

  /** The hills behind the village, wooded in copper and yellow. @private @param {CanvasRenderingContext2D} c @param {number} L @param {number} R */
  hills(c, L, R) {
    const ridge = waves(238, [[34, 300, 0.7], [14, 120, 2.2]]);
    fillProfile(c, L, R, ridge, '#94803f');
    const tones = ['#c8742a', '#d9a531', '#b4532a', '#e0b23c', '#8f9a3a'];
    for (let row = 0; row < 3; row++) {
      for (let x = L + row * 13, i = 0; x < R; x += 22, i++) {
        const y = ridge(x) + 8 + row * 16;
        c.fillStyle = tones[(i * 7 + row * 3) % tones.length];
        c.beginPath();
        c.ellipse(x, y, 15, 12, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  /** The white houses of Sasca Montană and its church tower. @private @param {CanvasRenderingContext2D} c */
  village(c) {
    // the church: a white tower with a dark spire
    const tx = 690;
    c.fillStyle = '#f2ede2';
    c.fillRect(tx - 18, 186, 36, 104);
    c.fillStyle = '#4a4f57';
    c.beginPath();
    c.moveTo(tx - 22, 188);
    c.lineTo(tx, 128);
    c.lineTo(tx + 22, 188);
    c.closePath();
    c.fill();
    c.fillStyle = '#d9b44a';
    c.fillRect(tx - 1.5, 112, 3, 18);
    c.fillRect(tx - 7, 118, 14, 3);
    c.fillStyle = '#3a3a3a';
    c.beginPath();
    c.arc(tx, 214, 7, Math.PI, 0);
    c.fill();
    c.fillRect(tx - 7, 214, 14, 10);
    // the houses: gable to the street, a window or two
    for (const [x, w, h] of [[120, 120, 64], [280, 100, 58], [440, 130, 66], [580, 96, 56], [820, 120, 62]]) {
      const base = 298;
      c.fillStyle = '#f4efe4';
      c.fillRect(x - w / 2, base - h, w, h);
      c.fillStyle = 'rgba(0,0,0,0.08)';
      c.fillRect(x + w * 0.2, base - h, w * 0.3, h);
      c.fillStyle = '#b2452c';
      c.beginPath();
      c.moveTo(x - w / 2 - 8, base - h + 2);
      c.lineTo(x, base - h - w * 0.42);
      c.lineTo(x + w / 2 + 8, base - h + 2);
      c.closePath();
      c.fill();
      c.fillStyle = '#8f3320';
      c.beginPath();
      c.moveTo(x, base - h - w * 0.42);
      c.lineTo(x + w / 2 + 8, base - h + 2);
      c.lineTo(x + w * 0.1, base - h + 2);
      c.closePath();
      c.fill();
      for (const k of [-0.22, 0.22]) {
        fillRoundRect(c, x + k * w - 9, base - h * 0.62, 18, 22, 3, '#5a7894');
        c.fillStyle = '#e8e2d2';
        c.fillRect(x + k * w - 1, base - h * 0.62, 2, 22);
      }
    }
  }

  /** Fallen leaves on the grass, and a few drifting down. @private @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} bottom */
  leaves(c, L, R, bottom) {
    const tones = ['#c8641e', '#d99a22', '#a5481c', '#e2b43a'];
    for (let i = 0; i < 70; i++) {
      const x = L + ((i * 0.618034 * 997) % 1) * (R - L);
      const y = 310 + ((i * 0.414213 * 991) % 1) * (bottom - 310);
      c.fillStyle = tones[i % tones.length];
      c.beginPath();
      c.ellipse(x, y, 9, 4.5, i, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const period = 6 + i;
      const f = ((this.time + i * 2.3) % period) / period;
      const x = 80 + i * 210 + 40 * Math.sin(f * 18 + i);
      const y = 120 + f * 380;
      c.fillStyle = tones[i % tones.length];
      c.beginPath();
      c.ellipse(x, y, 10, 5, Math.sin(f * 18 + i), 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The wooden table. @private @param {CanvasRenderingContext2D} c */
  table(c) {
    const { left, right, top, front } = TABLE;
    c.fillStyle = 'rgba(40,30,10,0.25)';
    c.beginPath();
    c.ellipse((left + right) / 2, GROUND + 6, (right - left) / 2 + 20, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6d4423';
    for (const x of [left + 30, right - 46]) c.fillRect(x, front, 16, GROUND - front);
    c.fillStyle = '#5a361b';
    for (const x of [left + 70, right - 86]) c.fillRect(x, top + 20, 12, GROUND - top - 30);
    // the top, seen a little from above: boards
    const g = c.createLinearGradient(0, top - 30, 0, front);
    g.addColorStop(0, '#b5824c');
    g.addColorStop(1, '#93622f');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(left + 20, top - 34);
    c.lineTo(right - 20, top - 34);
    c.lineTo(right, front);
    c.lineTo(left, front);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(70,40,15,0.35)';
    c.lineWidth = 2;
    for (let k = 1; k < 4; k++) {
      const y = top - 34 + (k * (front - top + 34)) / 4;
      c.beginPath();
      c.moveTo(left + 20 - (k * 20) / 4, y);
      c.lineTo(right - 20 + (k * 20) / 4, y);
      c.stroke();
    }
    fillRoundRect(c, left, front, right - left, 16, 4, '#7a4b25');
  }

  /** A checked blanket spread on the grass. @private @param {CanvasRenderingContext2D} c */
  blanket(c) {
    const { left, right, top, bottom } = BLANKET;
    c.save();
    c.beginPath();
    c.moveTo(left + 30, top);
    c.lineTo(right - 30, top);
    c.lineTo(right, bottom);
    c.lineTo(left, bottom);
    c.closePath();
    c.fillStyle = '#efe4c8';
    c.fill();
    c.clip();
    c.fillStyle = 'rgba(178,69,44,0.55)';
    for (let x = left - 40; x < right + 40; x += 64) {
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x + 26, top);
      c.lineTo(x + 26 + (x - (left + right) / 2) * 0.12, bottom);
      c.lineTo(x + (x - (left + right) / 2) * 0.12, bottom);
      c.closePath();
      c.fill();
    }
    for (let y = top + 8; y < bottom; y += 34) c.fillRect(left - 40, y, right - left + 80, 12);
    c.restore();
  }

  /** The post with the spring scale, its dial and the backpack on its hook. @private @param {CanvasRenderingContext2D} c */
  scale(c) {
    const { x, beam, dial, hook } = SCALE;
    const t = this.time;
    // the post and its beam
    c.fillStyle = '#6d4423';
    c.fillRect(x + 110, beam - 10, 18, GROUND - beam + 10);
    c.fillStyle = '#7f5129';
    fillRoundRect(c, x - 40, beam - 16, 178, 18, 6, '#7f5129');
    // Tomiță on the beam, watching
    drawSquirrel(c, x - 10, beam - 16, 150, { t, facing: -1, nut: true });
    // the scale: a ring, its body, the dial
    c.strokeStyle = '#7a7f86';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x, beam);
    c.lineTo(x, dial - 48);
    c.stroke();
    fillRoundRect(c, x - 52, dial - 52, 104, 104, 26, '#c8ccd2');
    disc(c, x, dial, 44, '#fbfaf5');
    // the green and the red parts of the dial
    const a0 = -SWEEP;
    const aMax = SWEEP;
    const aLim = a0 + ((aMax - a0) * LIMIT) / 4;
    for (const [from, to, col] of [[a0, aLim, '#4caf50'], [aLim, aMax, '#e53935']]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = 9;
      c.beginPath();
      c.arc(x, dial, 34, /** @type {number} */ (from) - Math.PI / 2, /** @type {number} */ (to) - Math.PI / 2);
      c.stroke();
    }
    const kg = Math.min(4, this.needle);
    const wobble = this.heavyT !== null ? Math.sin(this.heavyT * 30) * 0.06 * Math.max(0, 1 - this.heavyT) : 0;
    const a = a0 + ((aMax - a0) * kg) / 4 + wobble;
    c.strokeStyle = '#26292e';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, dial);
    c.lineTo(x + Math.sin(a) * 36, dial - Math.cos(a) * 36);
    c.stroke();
    disc(c, x, dial, 5, '#26292e');
    // the hook, stretched down a little by the weight
    const drop = Math.min(30, this.needle * 7);
    c.strokeStyle = '#7a7f86';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x, dial + 52);
    c.lineTo(x, hook + drop);
    c.arc(x + 8, hook + drop, 8, Math.PI, Math.PI * 0.2, true);
    c.stroke();
    this.backpack(c, x, hook + drop + 6);
  }

  /** The backpack hanging from the hook, the things peeking out of it. @private @param {CanvasRenderingContext2D} c @param {number} x @param {number} top */
  backpack(c, x, top) {
    const { w, h } = PACK;
    const sway = Math.sin(this.time * 1.3) * 0.02 + (this.heavyT !== null ? Math.sin(this.heavyT * 18) * 0.05 * Math.max(0, 1 - this.heavyT) : 0);
    c.save();
    c.translate(x, top);
    c.rotate(sway);
    // the strap loop on the hook
    c.strokeStyle = this.pack.shade;
    c.lineWidth = 7;
    c.beginPath();
    c.arc(0, 10, 12, Math.PI, 0);
    c.stroke();
    // what is inside, sticking out of the top
    const inside = this.things.filter(t => t.at === 'in');
    inside.forEach((th, i) => {
      c.save();
      c.translate((i - (inside.length - 1) / 2) * 30, 12);
      c.scale(0.45, 0.45);
      this.drawThing(c, th.def.id, 0, 0);
      c.restore();
    });
    // the bag: body, lid, a front pocket
    fillRoundRect(c, -w / 2, 24, w, h, 30, this.pack.main);
    fillRoundRect(c, -w / 2 + 6, 20, w - 12, 46, 20, this.pack.shade);
    fillRoundRect(c, -w * 0.3, h * 0.45 + 24, w * 0.6, h * 0.42, 16, this.pack.shade);
    c.fillStyle = 'rgba(255,255,255,0.16)';
    fillRoundRect(c, -w / 2 + 12, 76, 16, h - 70, 8, 'rgba(255,255,255,0.16)');
    c.restore();
  }

  /**
   * A thing where it is now: on the table, flying into the backpack (an arc), or back.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Thing} th
   */
  drawThingAt(c, th) {
    if (th.at === 'in') return;
    let x = th.x;
    let y = th.y;
    let k = 1;
    if (th.at === 'flying' || th.at === 'back') {
      const f = Math.min(1, th.t / 0.55);
      const u = th.at === 'flying' ? f : 1 - f;
      const tx = SCALE.x;
      const ty = SCALE.hook + 70;
      x = th.x + (tx - th.x) * u;
      y = th.y + (ty - th.y) * u - Math.sin(u * Math.PI) * 140;
      k = 1 - u * 0.55;
    }
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    this.drawThing(c, th.def.id, 0, 0);
    c.restore();
    if (th.at === 'table') {
      // its name under it, on a small card
      this.font(c, 15, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const label = th.def.name;
      const lw = Math.min(128, c.measureText(label).width + this.px(14));
      fillRoundRect(c, x - lw / 2, y + 4, lw, this.px(24), this.px(8), 'rgba(255,250,235,0.92)');
      c.fillStyle = '#4a3a26';
      c.fillText(label, x, y + 4 + this.px(12), 124);
    }
  }

  /**
   * One thing, standing on (x, y), about 100 tall.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {string} id
   * @param {number} x
   * @param {number} y
   */
  drawThing(c, id, x, y) {
    switch (id) {
      case 'headlamp': {
        // the elastic band in a loop, the lamp in front
        c.strokeStyle = '#2b4f8f';
        c.lineWidth = 8;
        c.beginPath();
        c.ellipse(x, y - 30, 40, 22, 0, 0, Math.PI * 2);
        c.stroke();
        fillRoundRect(c, x - 22, y - 46, 44, 32, 9, '#f2c230');
        disc(c, x, y - 30, 11, '#fffbe0');
        disc(c, x, y - 30, 6, '#ffe680');
        break;
      }
      case 'jacket': {
        // a folded yellow rain jacket with its hood
        fillRoundRect(c, x - 42, y - 50, 84, 50, 10, '#f5c02c');
        c.fillStyle = '#d9a316';
        c.beginPath();
        c.moveTo(x - 30, y - 50);
        c.quadraticCurveTo(x, y - 82, x + 30, y - 50);
        c.closePath();
        c.fill();
        c.strokeStyle = '#b8870f';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y - 50);
        c.lineTo(x, y - 2);
        c.stroke();
        break;
      }
      case 'fleece': {
        // a folded warm fleece, green, with its zip
        fillRoundRect(c, x - 44, y - 46, 88, 46, 12, '#3f8f5a');
        fillRoundRect(c, x - 44, y - 46, 88, 14, 7, '#2f7347');
        c.strokeStyle = '#d8d8d8';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x - 6, y - 46);
        c.lineTo(x - 6, y - 4);
        c.stroke();
        break;
      }
      case 'water': {
        fillRoundRect(c, x - 18, y - 92, 36, 92, 12, 'rgba(225,240,250,0.9)');
        c.fillStyle = 'rgba(60,150,225,0.75)';
        c.fillRect(x - 15, y - 62, 30, 59);
        fillRoundRect(c, x - 10, y - 104, 20, 14, 4, '#2b6fd1');
        c.fillStyle = 'rgba(255,255,255,0.8)';
        c.fillRect(x - 10, y - 84, 4, 70);
        break;
      }
      case 'pan': {
        // a black cast-iron pan, handle to the right
        c.fillStyle = '#2b2b2e';
        c.beginPath();
        c.ellipse(x - 10, y - 16, 44, 16, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#45464b';
        c.beginPath();
        c.ellipse(x - 10, y - 20, 36, 11, 0, 0, Math.PI * 2);
        c.fill();
        c.save();
        c.translate(x + 30, y - 18);
        c.rotate(-0.18);
        fillRoundRect(c, 0, -6, 56, 12, 6, '#2b2b2e');
        c.restore();
        break;
      }
      case 'book': {
        // a thick encyclopedia, standing
        fillRoundRect(c, x - 30, y - 96, 60, 96, 6, '#7d2b2b');
        c.fillStyle = '#f3ead6';
        c.fillRect(x + 22, y - 92, 8, 88);
        c.fillStyle = '#d9b44a';
        c.fillRect(x - 24, y - 80, 40, 6);
        c.fillRect(x - 24, y - 24, 40, 6);
        c.fillRect(x - 16, y - 60, 24, 18);
        break;
      }
      case 'skates': {
        // a roller skate: the boot and its four wheels
        c.fillStyle = '#e04f8a';
        c.beginPath();
        c.moveTo(x - 40, y - 22);
        c.lineTo(x - 36, y - 80);
        c.quadraticCurveTo(x - 12, y - 88, x - 2, y - 62);
        c.lineTo(x + 30, y - 44);
        c.quadraticCurveTo(x + 46, y - 36, x + 44, y - 22);
        c.closePath();
        c.fill();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(x - 30, y - 70 + k * 12);
          c.lineTo(x - 10, y - 66 + k * 12);
          c.stroke();
        }
        c.fillStyle = '#9aa0a6';
        c.fillRect(x - 40, y - 24, 84, 8);
        for (const wx of [-30, -8, 14, 34]) disc(c, x + wx, y - 8, 8, '#4a4f57');
        break;
      }
      case 'pumpkin': {
        c.fillStyle = '#e07a1f';
        for (const [dx, r] of [[-22, 26], [22, 26], [0, 32]]) {
          c.beginPath();
          c.ellipse(x + dx, y - 34, r, 34, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.strokeStyle = '#b85c12';
        c.lineWidth = 3;
        for (const dx of [-14, 14]) {
          c.beginPath();
          c.ellipse(x + dx, y - 34, 10, 32, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.fillStyle = '#4f6b2a';
        fillRoundRect(c, x - 4, y - 78, 8, 14, 3, '#4f6b2a');
        break;
      }
    }
  }
}
