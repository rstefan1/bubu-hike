/**
 * @file Stop mission "Rețeta stâncii" (Stânca Panaghia, at dawn): the
 * towers of the top of Ceahlău are conglomerate: pebbles stuck together
 * like the raisins in a cake. The child makes the rock, the way the sea
 * made it:
 *
 *   1. The recipe: five crates on a wooden pier over an old sea (pebbles,
 *      sand, lime mud, leaves, ice); the child taps the three that make the
 *      rock, and each falls to the sea floor. Leaves and ice are gentle
 *      mistakes (leaves rot away, ice melts).
 *   2. Time: three taps of "Trec milioane de ani": every time a new layer
 *      settles on top and presses the mix tighter (the lime becomes the glue
 *      that binds the pebbles). Nearly 100 million years in all.
 *   3. The mountain: the sea goes away, the earth pushes the rock up, rain
 *      and frost wear it down to a tower, at dawn, over the Ceahlău.
 *   4. The cut: the child taps the tower and sees it from very near:
 *      pebbles, sand and the glue between them.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawBirds, drawDwarfPine, drawForest, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, drawSun, fillProfile, waves } from '../gfx/scenery.js';
import { choiceButton, choiceRow } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

/**
 * The layouts: the pier's deck, the surface of the sea, its floor, the
 * crates (the middle of each and their size) and Bubu on the pier.
 */
const WIDE = { w: 1000, h: 620, deck: 170, level: 220, floor: 575, crates: [90, 260, 430, 600, 770], size: 136, bubu: { x: 920, s: 96 } };
const TALL = { w: 700, h: 960, deck: 250, level: 310, floor: 880, crates: [76, 213, 350, 487, 624], size: 130, bubu: { x: 350, s: 0 } };
/** The things in the crates, in their order: the name (a line each), whether they make the rock, why not. */
const STUFF = [
  { id: 'leaves', name: ['Frunze'], good: false, why: 'Frunzele putrezesc în apă. Alege altceva!' },
  { id: 'pebbles', name: ['Pietricele'], good: true, why: '' },
  { id: 'ice', name: ['Gheață'], good: false, why: 'Gheața se topește în apă. Alege altceva!' },
  { id: 'lime', name: ['Mâl', 'de calcar'], good: true, why: '' },
  { id: 'sand', name: ['Nisip'], good: true, why: '' },
];
const YES = {
  pebbles: 'Pietricelele au ajuns pe fund!',
  sand: 'Nisipul umple golurile!',
  lime: 'Mâlul de calcar e lipiciul!',
};
/** What each push of time does. */
const PRESSES = [
  'S-a așezat un strat greu. El apasă pietricelele.',
  'Încă un strat! Lipiciul se întărește.',
  'Lipiciul s-a făcut piatră și ține totul!',
];
/** The years on the sign after each push. */
const YEARS = ['30 de milioane de ani', '60 de milioane de ani', 'aproape 100 de milioane de ani'];
/** How thick the mix is before it is pressed, and a layer settled on it. */
const MIX = 120;
const LAYER = 42;
/** Seconds the things take to fall to the floor. */
const FALL = 1;
/** The tower: its half width at the foot, its height; its sides from the foot up (left, right: parts of the half width). */
const TOWER = { r: 135, h: 350 };
/** @type {Array<[number, number, number]>} */
const SIDES = [
  [0, 1.08, 1.12], [0.08, 0.98, 1], [0.17, 0.9, 0.93], [0.2, 0.98, 0.97], [0.33, 0.93, 0.98], [0.37, 0.8, 0.9],
  [0.5, 0.82, 0.8], [0.54, 0.9, 0.84], [0.66, 0.84, 0.86], [0.7, 0.7, 0.76], [0.82, 0.68, 0.62], [0.9, 0.55, 0.54], [0.96, 0.36, 0.34], [1, 0.12, 0.08],
];

/** A number 0..1, always the same for the same n. @param {number} n */
const hash = n => Math.abs((Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1);
/** Eased 0..1. @param {number} u */
const ease = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };

export class ConglomerateMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: WIDE.w, height: WIDE.h });
    this.lay = WIDE;
    /** @type {'mix' | 'press' | 'rise' | 'cut' | 'end'} */
    this.part = 'mix';
    /** The ingredients in the sea, and when each fell. @type {Map<string, number>} */
    this.added = new Map();
    /** The wrong crate tapped last, and when. */
    this.wrong = -1;
    this.wrongAt = -9;
    this.presses = 0;
    /** When the last press was, and when the pier went. */
    this.pressAt = -9;
    this.pierGoneAt = -1;
    /** When the sea went away, and when the tower was cut. */
    this.riseAt = -1;
    this.cutAt = -1;
    /** The button that lets time go by. @type {HTMLElement | null} */
    this.button = null;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.lay = (bottom - top) / (right - left) > 1.05 ? TALL : WIDE;
    this.W = this.lay.w;
    this.H = this.lay.h;
    super.layout();
  }

  begin() {
    this.ctx.hud.setCounter('🪨', 0, 3);
    this.say('Alege trei lucruri care nu putrezesc și nu se topesc.');
  }

  /** The middle of a crate's front. @private @param {number} i */
  crate(i) {
    return { x: this.lay.crates[i], y: this.lay.deck - this.lay.size / 2 };
  }

  /** @override */
  guide() {
    if (this.part === 'mix') {
      const { x, y } = this.crate(2);
      return { id: `mix${this.added.size}`, x, y: y - this.lay.size / 2 - 26, text: 'Atinge o ladă' };
    }
    if (this.part === 'press') return { id: `press${this.presses}`, nodes: [this.button], always: true };
    if (this.part === 'cut') {
      const { x, y, h } = this.tower();
      return { id: 'cut', x, y: y - 12, text: 'Atinge stânca', ring: { x, y: y + h / 2, rx: TOWER.r * 1.25, ry: h * 0.56 }, always: true };
    }
    return null;
  }

  /** @override */
  solution() {
    if (this.part !== 'mix') return null;
    const i = STUFF.findIndex(s => s.good && !this.added.has(s.id));
    if (i < 0) return null;
    const { x, y } = this.crate(i);
    const r = this.lay.size * 0.62;
    return { id: `mix${this.added.size}`, x, y: y - r - 8, text: 'Asta e bună', ring: { x, y, rx: r } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part === 'mix') {
      const s = this.lay.size / 2 + this.px(5);
      const i = STUFF.findIndex((_, k) => Math.abs(p.x - this.crate(k).x) < s && Math.abs(p.y - this.crate(k).y) < s + 14);
      if (i < 0) return;
      const st = STUFF[i];
      if (this.added.has(st.id)) return;
      if (!st.good) {
        this.mistakes += 1;
        this.oops();
        this.wrong = i;
        this.wrongAt = this.time;
        this.sayAgain(st.why);
        return;
      }
      this.added.set(st.id, this.time);
      this.sound('stone');
      const n = this.added.size;
      this.ctx.hud.setCounter('🪨', n, 3);
      const yes = YES[/** @type {'pebbles' | 'sand' | 'lime'} */ (st.id)];
      if (n < 3) {
        this.sayAgain(`${yes} ${n === 1 ? 'Încă două.' : 'Încă unul.'}`);
        return;
      }
      this.sayAgain(yes);
      this.later(() => {
        this.part = 'press';
        this.pierGoneAt = this.time;
        this.askPress('Avem tot! Acum lasă timpul să treacă.');
      }, 1500);
      return;
    }
    if (this.part === 'cut' && this.cutAt < 0) {
      const t = this.tower();
      if (Math.abs(p.x - t.x) < TOWER.r * 1.3 && p.y > t.y - 40 && p.y < t.y + t.h + 20) this.cut();
    }
  }

  /** @private @param {string} text */
  askPress(text) {
    this.button = choiceButton('Trec milioane de ani', { icon: '⬇', onPick: () => this.press() });
    this.say(text, [choiceRow([this.button])]);
  }

  /** @private */
  press() {
    if (this.part !== 'press' || this.presses >= PRESSES.length || this.time - this.pressAt < 1) return;
    this.presses += 1;
    this.pressAt = this.time;
    this.sound('stone');
    const said = PRESSES[this.presses - 1];
    if (this.presses < PRESSES.length) {
      this.askPress(said);
      return;
    }
    this.say(said);
    this.later(() => this.rise(), 2600);
  }

  /** @private The sea goes, the rock rises and is worn into a tower. */
  rise() {
    this.part = 'rise';
    this.riseAt = this.time;
    this.say('Marea pleacă, iar stânca se ridică! Ploaia și vântul o sculptează.');
    this.later(() => {
      this.part = 'cut';
      this.sayAgain('Atinge stânca, s-o vezi de aproape.');
    }, 4600);
  }

  /** @private */
  cut() {
    this.cutAt = this.time;
    this.part = 'end';
    this.sound('sparkle');
    this.say('Pietricele, nisip și lipici: exact ca Stânca Panaghia!');
    this.finishScene({
      doneText: 'Ai făcut o stâncă!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Rețeta stâncii, fără greșeală!' : 'Știi acum din ce e făcută Panaghia!',
      delay: 4,
    });
  }

  /** How far the pushes of time have gone, eased: 0..3. @private */
  get pressed() {
    return this.presses ? this.presses - 1 + ease((this.time - this.pressAt) / 0.9) : 0;
  }

  /** Where the tower stands: the middle of its foot is x, its top y. @private */
  tower() {
    return { x: this.lay.w / 2, y: this.lay.floor + 10 - TOWER.h, h: TOWER.h };
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#174a70';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, this.lay.h) + 10;
    const u = this.riseAt >= 0 ? ease((t - this.riseAt) / 4) : 0;
    this.drawShore(c, L, R, box.top, bottom, t, u);
    if (u > 0) this.drawTower(c, L, R, u, t);
    if (u < 1) {
      // (what is left of the sea goes down past its floor)
      const level = this.lay.level + u * (bottom - this.lay.level + 30);
      this.drawSea(c, L, R, level, bottom, t, u);
      if (u === 0) this.drawFloor(c, L, R, bottom, t);
    }
    const pier = this.pierGoneAt < 0 ? 1 : 1 - ease((t - this.pierGoneAt) / 1.2);
    if (pier > 0) {
      c.save();
      c.globalAlpha *= pier;
      this.drawPier(c, L, R, t);
      c.restore();
    }
    this.drawFalling(c, t);
    if (this.presses > 0 && u < 0.3) this.drawYears(c, 1 - u / 0.3);
    if (this.cutAt >= 0) this.drawCut(c, t);
  }

  /** What is over the water: the sky at dawn, far islands; later the mountains and the meadow. @private */
  drawShore(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ top, /** @type {number} */ bottom, /** @type {number} */ t, /** @type {number} */ u) {
    const { level, floor } = this.lay;
    drawSky(c, L, R, top, u > 0 ? floor - 60 : level, 'morning');
    drawSun(c, L + (R - L) * 0.16, u > 0 ? floor - 300 + (1 - u) * 60 : level - 40, 30, '#fff0c0');
    if (u <= 0) {
      fillProfile(c, L, R, waves(level - 16, [[13, 90, 1], [7, 37, 2]]), '#a9b7cf', level + 20);
      return;
    }
    drawBirds(c, L, R, floor - 380, t);
    const far = waves(floor - 150, [[34, 130, 1], [14, 47, 3]]);
    const edge = waves(floor - 24, [[6, 80, 0]]);
    fillProfile(c, L, R, x => far(x + 300) - 50, '#b5b3cf', bottom);
    fillProfile(c, L, R, far, '#8f9cbb', bottom);
    drawHaze(c, L, R, floor - 170, floor - 70, '250,226,200');
    drawForest(c, L, R, edge, { h: 64, gap: 24, depth: 'far' });
    drawMeadow(c, L, R, edge, { bottom });
    drawMeadowLife(c, L, R, floor + 14, bottom, t, { count: 26, keep: x => Math.abs(x - this.lay.w / 2) > 190 });
  }

  /** The water: its light from above, the animals of that time, its waves. @private */
  drawSea(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ level, /** @type {number} */ bottom, /** @type {number} */ t, /** @type {number} */ u) {
    const wave = (/** @type {number} */ x) => level + 5 * Math.sin(x / 40 + t * 1.6) + 3 * Math.sin(x / 17 - t * 2.1);
    const water = c.createLinearGradient(0, level, 0, Math.max(level + 60, this.lay.floor));
    water.addColorStop(0, '#6cc7dc');
    water.addColorStop(0.3, '#3a97bf');
    water.addColorStop(1, '#1d5a88');
    c.save();
    c.globalAlpha *= u > 0 ? 0.85 : 1;
    c.beginPath();
    c.moveTo(L, bottom);
    for (let x = L; x <= R + 12; x += 12) c.lineTo(x, wave(x));
    c.lineTo(R, bottom);
    c.closePath();
    c.fillStyle = water;
    c.fill();
    c.restore();
    c.strokeStyle = 'rgba(240,252,255,0.85)';
    c.lineWidth = 4;
    c.beginPath();
    for (let x = L; x <= R + 12; x += 12) c.lineTo(x, wave(x));
    c.stroke();
    if (u > 0) return;
    // the shafts of light coming down through it
    const depth = this.lay.floor - level;
    for (let k = 0; k < 7; k++) {
      const x = L + ((k * 0.618034 + 0.1) % 1) * (R - L);
      const w = 26 + hash(k) * 50;
      const ray = c.createLinearGradient(0, level, 0, level + depth);
      ray.addColorStop(0, `rgba(225,250,255,${0.2 + 0.1 * Math.sin(t * 0.7 + k * 2)})`);
      ray.addColorStop(1, 'rgba(225,250,255,0)');
      c.fillStyle = ray;
      c.beginPath();
      c.moveTo(x, level + 8);
      c.lineTo(x + w, level + 8);
      c.lineTo(x + w * 1.9 + 90, level + depth);
      c.lineTo(x + 60, level + depth);
      c.closePath();
      c.fill();
    }
    // small fish in a shoal, and ammonites, which lived in that sea
    for (let k = 0; k < 9; k++) {
      const x = R + 60 - ((t * 26 + (k % 3) * 34 + k * 21) % (R - L + 260));
      const y = level + depth * 0.32 + (k % 4) * 17 + 5 * Math.sin(t * 2 + k);
      c.fillStyle = k % 2 ? '#cfeaf0' : '#a8d3e0';
      c.beginPath();
      c.ellipse(x, y, 11, 4.5, 0, 0, Math.PI * 2);
      c.moveTo(x + 9, y);
      c.lineTo(x + 19, y - 6);
      c.lineTo(x + 17, y + 6 + Math.sin(t * 9 + k));
      c.closePath();
      c.fill();
      c.fillStyle = '#17405f';
      fillCircle(c, x - 6, y - 1, 1.4);
    }
    drawAmmonite(c, L + ((t * 9 + 180) % (R - L + 160)) - 80, level + depth * 0.52 + 9 * Math.sin(t * 0.8), 26, t);
    drawAmmonite(c, L + ((t * 7 + (R - L) * 0.75) % (R - L + 160)) - 80, level + depth * 0.22 + 7 * Math.sin(t * 0.9 + 2), 17, t + 3);
    // bubbles
    c.strokeStyle = 'rgba(235,252,255,0.6)';
    c.lineWidth = 1.6;
    for (let k = 0; k < 12; k++) {
      const v = (t * (0.07 + 0.05 * hash(k)) + hash(k + 20)) % 1;
      const x = L + hash(k + 50) * (R - L) + 6 * Math.sin(t * 2 + k);
      c.beginPath();
      c.arc(x, level + depth * (1 - v * 0.95), 2 + hash(k + 7) * 4, 0, Math.PI * 2);
      c.stroke();
    }
  }

  /** The sea floor cut open: the old rock, the mix on it, the layers settled on the mix. @private */
  drawFloor(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ bottom, /** @type {number} */ t) {
    const { floor } = this.lay;
    const landed = (/** @type {string} */ id) => ease((t - (this.added.get(id) ?? Infinity) - FALL * 0.7) / 0.6);
    const lime = landed('lime');
    const sand = landed('sand');
    const pebbles = landed('pebbles');
    const p = this.pressed;
    const thick = (MIX * (lime + sand + pebbles) / 3) * (1 - 0.1 * p);
    const top = floor - thick;
    const lie = (/** @type {number} */ x) => 5 * Math.sin(x / 70) + 3 * Math.sin(x / 23 + 1);
    const band = (/** @type {number} */ y0, /** @type {number} */ y1, /** @type {string} */ colour, wavy = lie) => {
      c.beginPath();
      for (let x = L; x <= R + 14; x += 14) c.lineTo(x, y0 + wavy(x));
      c.lineTo(R + 14, y1);
      c.lineTo(L, y1);
      c.closePath();
      c.fillStyle = colour;
      c.fill();
    };
    // the old rock underneath
    band(floor, bottom, '#57493d');
    for (let k = 0; k < 4; k++) band(floor + 16 + k * 26, bottom, k % 2 ? '#4d4036' : '#443930', x => lie(x * 1.3 + k * 90));
    if (thick > 1) {
      c.save();
      band(top, floor + 6, lime > 0.5 ? mix('#e2dac4', '#b9ac90', p / 3) : sand > 0.5 ? '#dcc083' : '#7d6a53');
      c.clip();
      if (sand > 0) drawGrains(c, L, R, top - 6, floor + 8, sand);
      if (pebbles > 0) drawPebbles(c, L, R, top - 6, floor + 6, top, 1 - 0.12 * p, pebbles);
      c.restore();
    }
    // the layers on top, one for every push of time, each with its own look
    for (let i = 0; i < this.presses; i++) {
      const own = Math.min(1, p - i);
      if (own <= 0) continue;
      const y1 = top - i * LAYER;
      const y0 = y1 - LAYER * own;
      c.save();
      band(y0, y1 + 9, ['#a58a66', '#8a7258', '#bda47c'][i]);
      c.clip();
      for (let k = 1; k < 4; k++) band(y0 + k * 11, y1 + 9, k % 2 ? 'rgba(60,40,20,0.1)' : 'rgba(255,240,210,0.1)', x => lie(x + k * 60 + i * 200));
      // shells and stones caught in it
      for (let k = 0; k < 14; k++) {
        const x = L + ((k * 0.618034 + i * 0.27) % 1) * (R - L);
        const y = y0 + 16 + hash(k + i * 9) * (LAYER - 26) + lie(x);
        if (i === 1) drawShell(c, x, y, 8 + hash(k) * 4);
        else {
          c.fillStyle = i ? 'rgba(110,86,52,0.4)' : 'rgba(70,52,34,0.35)';
          c.beginPath();
          c.ellipse(x, y, 13 + hash(k) * 12, 3.5, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();
    }
    // water plants and a few stones on the floor, until layers cover them
    if (this.presses > 0) return;
    for (let k = 0; k < 9; k++) {
      const x = L + ((k * 0.618034 + 0.06) % 1) * (R - L);
      const y = top + lie(x) + 4;
      if (k % 3 === 0) {
        drawStone(c, x, y + 6, 40 + hash(k) * 26, 26, { tone: 'grey' });
        continue;
      }
      c.lineCap = 'round';
      for (let j = 0; j < 4; j++) {
        const h = 34 + hash(k * 4 + j) * 40;
        const bend = 9 * Math.sin(t * 1.1 + k + j * 0.6);
        c.strokeStyle = j % 2 ? '#3f9a6d' : '#2d7a5c';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(x + j * 7, y + 2);
        c.quadraticCurveTo(x + j * 9 - bend, y - h * 0.5, x + j * 8 + bend, y - h);
        c.stroke();
      }
    }
  }

  /** The pier, the five crates on it, Bubu at its end. @private */
  drawPier(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ t) {
    const { deck, level, size, bubu, w } = this.lay;
    // its posts, going down into the water
    for (let x = L + 40; x < R; x += 210) {
      const post = c.createLinearGradient(x, 0, x + 22, 0);
      post.addColorStop(0, '#a87a4c');
      post.addColorStop(1, '#6b4a2c');
      c.fillStyle = post;
      c.fillRect(x, deck, 22, level - deck + 14);
      c.fillStyle = 'rgba(74,58,44,0.4)';
      c.fillRect(x, level + 14, 22, 64);
      c.strokeStyle = 'rgba(240,252,255,0.8)';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(x + 11, level + 10, 20 + 3 * Math.sin(t * 2 + x), 5, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#c9975e';
    c.fillRect(L, deck - 6, R - L, 12);
    c.fillStyle = '#8f6238';
    c.fillRect(L, deck + 6, R - L, 14);
    c.fillStyle = 'rgba(70,42,20,0.5)';
    for (let x = L; x < R; x += 46) c.fillRect(x + hash(Math.round(x)) * 8, deck - 6, 2.5, 26);
    if (bubu.s) drawBubu(c, Math.min(bubu.x, w - 40), deck - 6 - bubu.s * 0.42, bubu.s, 0.04 * Math.sin(t * 1.6));
    STUFF.forEach((st, i) => {
      const { x, y } = this.crate(i);
      const at = this.added.get(st.id);
      const shake = this.wrong === i && t - this.wrongAt < 0.45 ? Math.sin((t - this.wrongAt) * 40) * 6 : 0;
      const s = size;
      c.save();
      c.translate(x + shake, y - 6);
      // what is in it, heaped over its edge (gone once it was tipped into the sea)
      if (at === undefined) drawStuff(c, st.id, 0, -s * 0.04, s * 0.42);
      // the crate: three boards between two uprights
      const top = -s * 0.04;
      c.fillStyle = 'rgba(50,30,14,0.25)';
      c.fillRect(-s / 2 + 5, s / 2 - 3, s, 6);
      fillRoundRect(c, -s / 2, top, s, s / 2 - top, 5, at === undefined ? '#b98550' : '#94724f');
      c.fillStyle = 'rgba(255,230,190,0.22)';
      c.fillRect(-s / 2 + 3, top + 3, s - 6, 4);
      c.strokeStyle = this.wrong === i && t - this.wrongAt < 1.2 ? '#e53935' : '#6b4526';
      c.lineWidth = this.wrong === i && t - this.wrongAt < 1.2 ? 6 : 2.5;
      c.strokeRect(-s / 2, top, s, s / 2 - top);
      // its name, on a paper label
      const h = this.px(19);
      this.font(c, 17);
      let wide = Math.max(...st.name.map(n => c.measureText(n).width));
      let fit = 1;
      if (wide > s - 10) {
        fit = (s - 10) / wide;
        this.font(c, 17 * fit);
        wide = s - 10;
      }
      const lh = h * fit;
      const mid = (top + s / 2) / 2;
      fillRoundRect(c, -wide / 2 - 5, mid - (lh * st.name.length) / 2 - 2, wide + 10, lh * st.name.length + 4, 5, at === undefined ? '#fff8e6' : '#d8ccb4');
      c.fillStyle = '#4a3420';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      st.name.forEach((n, k) => c.fillText(n, 0, mid + lh * (k - (st.name.length - 1) / 2) + 1));
      c.restore();
    });
  }

  /** What was tipped from a crate, falling through the water. @private */
  drawFalling(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const { deck, floor, w } = this.lay;
    for (const [id, at] of this.added) {
      const i = STUFF.findIndex(s => s.id === id);
      const u = (t - at) / FALL;
      if (u >= 1.35) continue;
      for (let k = 0; k < 34; k++) {
        const v = Math.min(1, u * 1.25 - hash(k + 3) * 0.35);
        if (v <= 0 || v >= 1) continue;
        const x0 = this.lay.crates[i] + (hash(k) - 0.5) * 60;
        const x = x0 + (w * hash(k * 3 + 1) - x0) * v * 0.9;
        const y = deck + (floor - 40 - deck) * v * v + 6 * Math.sin(v * 9 + k);
        if (id === 'pebbles') drawPebble(c, x, y, 7 + hash(k) * 7, k);
        else {
          c.fillStyle = id === 'sand' ? '#efd592' : `rgba(240,235,220,${0.5 * (1 - v * 0.5)})`;
          fillCircle(c, x, y, id === 'sand' ? 3 : 10 + 14 * v);
        }
      }
    }
  }

  /** How many years have gone by, on a wooden sign over the water. @private */
  drawYears(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ alpha) {
    const x = this.lay.w / 2;
    const y = this.lay.level - this.px(46);
    const text = YEARS[this.presses - 1];
    c.save();
    c.globalAlpha *= alpha;
    this.font(c, 20);
    const full = c.measureText(text).width + this.px(30);
    const w = Math.min(full, this.lay.w - 30);
    if (w < full) this.font(c, (20 * (w - this.px(24))) / (full - this.px(30)));
    const h = this.px(40);
    fillRoundRect(c, x - w / 2, y - h / 2, w, h, this.px(6), '#8a5a30');
    fillRoundRect(c, x - w / 2 + this.px(4), y - h / 2 + this.px(4), w - this.px(8), h - this.px(8), this.px(4), '#fff6df');
    c.fillStyle = '#4a3420';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + 1);
    c.restore();
  }

  /** The rock coming up out of the ground and worn into a tower. @private */
  drawTower(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ u, /** @type {number} */ t) {
    const { floor } = this.lay;
    const { x, h } = this.tower();
    const ground = floor + 10;
    // (first it rises as a wide block, then its sides are worn away)
    const up = ease(u * 1.5);
    const worn = ease((u - 0.3) / 0.7);
    const high = MIX * 0.7 + (h - MIX * 0.7) * up;
    const wide = Math.min((R - L) / 2, 460);
    const side = (/** @type {number} */ v, /** @type {number} */ part, /** @type {number} */ k) => {
      const rough = 1 + 0.03 * Math.sin(v * 41 + k * 5);
      return (wide + (TOWER.r * part - wide) * worn) * (worn > 0 ? rough : 1);
    };
    const path = () => {
      c.beginPath();
      SIDES.forEach(([v, l], k) => c.lineTo(x - side(v, l, k), ground - high * v));
      [...SIDES].reverse().forEach(([v, , r], k) => c.lineTo(x + side(v, r, k + 3), ground - high * v));
      c.closePath();
    };
    // its shadow, away from the low sun
    const shade = c.createLinearGradient(x, 0, x + 420, 0);
    shade.addColorStop(0, 'rgba(40,60,40,0.42)');
    shade.addColorStop(1, 'rgba(40,60,40,0)');
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(x - 90, ground - 4);
    c.lineTo(x + 420, ground - 6);
    c.lineTo(x + 420, ground + 34);
    c.lineTo(x - 40, ground + 24);
    c.fill();
    c.save();
    path();
    c.fillStyle = '#b3a68b';
    c.fill();
    c.clip();
    const left = x - side(0, 1.12, 0) - 6;
    const right = x + side(0, 1.12, 0) + 6;
    const top = ground - high;
    drawGrains(c, left, right, top, ground, 0.6);
    drawPebbles(c, left, right, top, ground, top, 0.66, 1);
    // its shape: lit on the left, dark on the right, hollows under the ledges
    const body = c.createLinearGradient(x - side(0.4, 0.95, 0), 0, x + side(0.4, 0.95, 0), 0);
    body.addColorStop(0, 'rgba(255,226,170,0.42)');
    body.addColorStop(0.4, 'rgba(255,226,170,0.02)');
    body.addColorStop(0.6, 'rgba(58,48,62,0.12)');
    body.addColorStop(1, 'rgba(50,42,60,0.62)');
    c.fillStyle = body;
    c.fillRect(left, top, right - left, high);
    for (const [v, deep] of [[0.19, 24], [0.355, 34], [0.52, 26], [0.685, 32], [0.86, 18]]) {
      const y = ground - high * v;
      const hollow = c.createLinearGradient(0, y, 0, y + deep);
      hollow.addColorStop(0, 'rgba(46,38,44,0.55)');
      hollow.addColorStop(1, 'rgba(46,38,44,0)');
      c.fillStyle = hollow;
      c.beginPath();
      c.moveTo(left, y + 6);
      for (let q = left; q <= right; q += 12) c.lineTo(q, y + 5 * Math.sin(q / 27 + v * 30) + 3 * Math.sin(q / 9));
      c.lineTo(right, y + deep);
      c.lineTo(left, y + deep);
      c.closePath();
      c.fill();
    }
    // long cracks from the frost
    c.strokeStyle = 'rgba(50,40,44,0.5)';
    c.lineWidth = 3;
    c.lineJoin = 'round';
    for (const [dx, a, b] of [[-0.3, 0.95, 0.56], [0.26, 0.82, 0.4], [-0.05, 0.42, 0.08]]) {
      c.beginPath();
      for (let k = 0; k <= 7; k++) c.lineTo(x + dx * TOWER.r + (hash(k + dx * 50) - 0.5) * 22, ground - high * (a + ((b - a) * k) / 7));
      c.stroke();
    }
    c.restore();
    // grass and small bushes on its ledges and round its foot
    c.save();
    c.globalAlpha *= worn;
    for (const [v, dx, s] of [[0.355, -0.72, 26], [0.52, 0.66, 22], [0.685, -0.62, 20], [0.2, 0.8, 24]]) {
      c.fillStyle = '#5d8a3c';
      c.beginPath();
      c.ellipse(x + dx * TOWER.r, ground - high * v, s, 7, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = '#86b354';
      c.beginPath();
      c.ellipse(x + dx * TOWER.r - 4, ground - high * v - 2, s * 0.7, 5, 0, Math.PI, 0);
      c.fill();
    }
    drawDwarfPine(c, x - TOWER.r * 1.35, ground + 16, 0.8);
    drawDwarfPine(c, x + TOWER.r * 1.5, ground + 20, 0.65);
    drawStone(c, x - TOWER.r * 0.8, ground + 20, 46, 28, { tone: 'grey' });
    drawStone(c, x + TOWER.r * 0.9, ground + 24, 60, 34, { tone: 'grey', moss: true });
    c.restore();
    // the dust and the rain that wear it away
    if (u < 1) {
      c.strokeStyle = `rgba(220,236,250,${0.6 * Math.sin(Math.PI * u)})`;
      c.lineWidth = 2;
      c.beginPath();
      for (let k = 0; k < 60; k++) {
        const v = (t * 1.6 + hash(k)) % 1;
        const rx = L + hash(k + 70) * (R - L);
        c.moveTo(rx - v * 40, top - 160 + v * (high + 160));
        c.lineTo(rx - v * 40 - 5, top - 160 + v * (high + 160) + 20);
      }
      c.stroke();
    } else drawSparkles(c, x, ground - high * 0.6, TOWER.r * 0.5, high * 0.3, t, 5);
  }

  /** The rock from very near, in a magnifying glass, with a word for each thing. @private */
  drawCut(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const u = ease((t - this.cutAt) / 0.6);
    const { x: cx, y, h } = this.tower();
    const cy = y + h * 0.48;
    const r = Math.min(this.lay.w * 0.36, 205) * u;
    if (r < 2) return;
    c.save();
    c.lineCap = 'round';
    c.strokeStyle = '#6b4526';
    c.lineWidth = 34 * u;
    c.beginPath();
    c.moveTo(cx + r * 0.78, cy + r * 0.78);
    c.lineTo(cx + r * 1.25, cy + r * 1.25);
    c.stroke();
    c.fillStyle = '#d9b05a';
    fillCircle(c, cx, cy, r + 14);
    c.fillStyle = '#8a6426';
    fillCircle(c, cx, cy, r + 4);
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#d5c9ac';
    c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.translate(cx, cy);
    c.scale(2.7, 2.7);
    const q = r / 2.7;
    drawGrains(c, -q, q, -q, q, 1);
    drawPebbles(c, -q, q, -q, q, -q, 1, 1);
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(cx, cy, r * 0.88, Math.PI * 1.08, Math.PI * 1.36);
    c.stroke();
    if (u < 1) return;
    this.font(c, 20);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const [text, dx, dy] of /** @type {Array<[string, number, number]>} */ ([['pietricele', -0.2, -0.52], ['nisip', 0.3, 0.02], ['lipici de calcar', -0.05, 0.54]])) {
      const w = c.measureText(text).width + this.px(20);
      const hh = this.px(32);
      fillRoundRect(c, cx + dx * r - w / 2, cy + dy * r - hh / 2, w, hh, this.px(9), '#fff8e6');
      c.fillStyle = '#4a3420';
      c.fillText(text, cx + dx * r, cy + dy * r + 1);
    }
  }
}

/** A colour between two others. @param {string} a @param {string} b @param {number} k */
function mix(a, b, k) {
  const part = (/** @type {string} */ s, /** @type {number} */ i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  const u = Math.max(0, Math.min(1, k));
  return `rgb(${[0, 1, 2].map(i => Math.round(part(a, i) + (part(b, i) - part(a, i)) * u)).join(',')})`;
}

const PEBBLE_TONES = [['#8f857a', '#b9b0a4', '#5e564e'], ['#a99a82', '#d0c3aa', '#74674f'], ['#756f6c', '#a19b97', '#4a4543'], ['#b98f6c', '#dab694', '#81603f'], ['#9aa0a0', '#c6cccb', '#656b6c'], ['#d9d2c4', '#f4efe5', '#a39a88']];

/**
 * One river pebble, round and smooth, lit from the upper left.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {number} n  which one: its colour, its slant
 */
function drawPebble(c, x, y, r, n) {
  const [body, light, dark] = PEBBLE_TONES[Math.floor(hash(n * 3 + 1) * PEBBLE_TONES.length)];
  const a = hash(n + 11) * 1.4 - 0.7;
  const flat = 0.66 + hash(n + 5) * 0.24;
  c.fillStyle = dark;
  c.beginPath();
  c.ellipse(x + r * 0.08, y + r * 0.12, r * 1.05, r * flat * 1.05, a, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(x, y, r, r * flat, a, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.26, a, 0, Math.PI * 2);
  c.fill();
}

/**
 * Pebbles filling a box, the same ones always in the same places (counted
 * from `anchor`, the top of the rock), so that a rock worn away on its
 * sides keeps the ones inside it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} bottom
 * @param {number} anchor
 * @param {number} squeeze  how near the rows are: 1 as they fell
 * @param {number} share    how many of them, 0..1
 */
function drawPebbles(c, L, R, top, bottom, anchor, squeeze, share) {
  const wide = 30;
  const high = 24 * squeeze;
  for (let row = Math.floor((top - anchor) / high) - 1; anchor + row * high < bottom + high; row++) {
    for (let col = Math.floor(L / wide) - 1; col * wide < R + wide; col++) {
      const n = row * 57 + col * 13;
      if (hash(n + 2) > share * 0.92) continue;
      const x = (col + (row % 2 ? 0.5 : 0) + (hash(n) - 0.5) * 0.5) * wide;
      const y = anchor + (row + 0.5 + (hash(n + 9) - 0.5) * 0.4) * high;
      drawPebble(c, x, y, 6 + 9 * hash(n + 4) ** 1.6, n);
    }
  }
}

/**
 * Grains of sand scattered over a box.
 * @param {CanvasRenderingContext2D} c
 * @param {number} L
 * @param {number} R
 * @param {number} top
 * @param {number} bottom
 * @param {number} share  how many, 0..1
 */
function drawGrains(c, L, R, top, bottom, share) {
  const many = Math.min(900, Math.round(((R - L) * (bottom - top)) / 130)) * share;
  for (const [colour, from] of /** @type {Array<[string, number]>} */ ([['#c79f56', 0], ['#f0d798', 0.37]])) {
    c.fillStyle = colour;
    c.beginPath();
    for (let k = 0; k < many / 2; k++) {
      const x = L + ((k * 0.7548776 + from) % 1) * (R - L);
      const y = top + ((k * 0.5698403 + from) % 1) * (bottom - top);
      c.rect(x, y, 2.6, 2.2);
    }
    c.fill();
  }
}

/** A small shell in the rock: a fan with its ribs. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} s */
function drawShell(c, x, y, s) {
  c.fillStyle = '#e6d9bd';
  c.beginPath();
  c.arc(x, y, s, Math.PI * 1.02, Math.PI * 1.98);
  c.lineTo(x, y + s * 0.5);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(110,84,52,0.6)';
  c.lineWidth = 1.3;
  c.beginPath();
  for (let k = -2; k <= 2; k++) {
    c.moveTo(x, y + s * 0.45);
    c.lineTo(x + Math.sin(k * 0.55) * s * 0.95, y - Math.cos(k * 0.55) * s * 0.95);
  }
  c.stroke();
}

/** An ammonite, a sea animal in a coiled shell, swimming to the right, its arms behind. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} s @param {number} t */
function drawAmmonite(c, x, y, s, t) {
  c.lineCap = 'round';
  c.strokeStyle = '#d98f6a';
  c.lineWidth = s * 0.13;
  for (let k = 0; k < 5; k++) {
    c.beginPath();
    c.moveTo(x - s * 0.8, y + s * 0.5);
    c.quadraticCurveTo(x - s * 1.4, y + s * (0.3 + k * 0.17), x - s * 1.9, y + s * (0.2 + k * 0.2) + 3 * Math.sin(t * 3 + k));
    c.stroke();
  }
  c.fillStyle = '#e3a27c';
  c.beginPath();
  c.ellipse(x - s * 0.75, y + s * 0.5, s * 0.42, s * 0.34, 0.4, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1d2f3f';
  fillCircle(c, x - s * 0.85, y + s * 0.42, s * 0.08);
  c.fillStyle = '#c99b62';
  fillCircle(c, x, y, s);
  c.strokeStyle = 'rgba(104,66,34,0.75)';
  c.lineWidth = s * 0.09;
  c.beginPath();
  for (let a = 0; a < Math.PI * 5; a += 0.25) c.lineTo(x + Math.cos(a + 2.4) * s * (a / (Math.PI * 5)), y + Math.sin(a + 2.4) * s * (a / (Math.PI * 5)));
  c.stroke();
  c.lineWidth = s * 0.05;
  c.beginPath();
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 9) {
    c.moveTo(x + Math.cos(a) * s * 0.68, y + Math.sin(a) * s * 0.68);
    c.lineTo(x + Math.cos(a) * s * 0.96, y + Math.sin(a) * s * 0.96);
  }
  c.stroke();
}

/**
 * A heap of one of the things, rising over the edge of its crate.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} x
 * @param {number} y   the crate's edge
 * @param {number} s   half the heap's width
 */
function drawStuff(c, id, x, y, s) {
  if (id === 'pebbles') {
    for (const [dx, dy, r] of [[-0.75, 0, 0.26], [-0.3, 0.02, 0.3], [0.2, 0, 0.28], [0.7, 0, 0.27], [-0.5, -0.32, 0.27], [0, -0.36, 0.3], [0.48, -0.32, 0.26], [-0.2, -0.68, 0.25], [0.24, -0.66, 0.24]]) drawPebble(c, x + dx * s, y + dy * s, r * s, Math.round(dx * 40 + dy * 90));
    return;
  }
  if (id === 'leaves') {
    for (let k = 0; k < 9; k++) {
      c.save();
      c.translate(x + (((k * 0.618) % 1) - 0.5) * s * 1.5, y - s * 0.1 - (k % 3) * s * 0.24);
      c.rotate(k * 1.3);
      c.fillStyle = ['#c4602a', '#e0a03a', '#9b4f22', '#8d9b3c'][k % 4];
      c.beginPath();
      c.moveTo(-s * 0.36, 0);
      c.quadraticCurveTo(0, -s * 0.34, s * 0.36, 0);
      c.quadraticCurveTo(0, s * 0.34, -s * 0.36, 0);
      c.fill();
      c.strokeStyle = 'rgba(70,34,12,0.6)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-s * 0.46, 0);
      c.lineTo(s * 0.3, 0);
      c.stroke();
      c.restore();
    }
    return;
  }
  if (id === 'ice') {
    for (const [dx, dy, q, a] of [[-0.55, -0.12, 0.5, -0.1], [0.5, -0.12, 0.52, 0.12], [-0.02, -0.34, 0.56, 0.3]]) {
      c.save();
      c.translate(x + dx * s, y + dy * s);
      c.rotate(a);
      const w = q * s;
      const g = c.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
      g.addColorStop(0, '#f2fbff');
      g.addColorStop(1, '#8fc9ea');
      fillRoundRect(c, -w * 0.62, -w * 0.62, w * 1.24, w * 1.24, w * 0.14, g);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fillRect(-w * 0.42, -w * 0.44, w * 0.18, w * 0.6);
      c.restore();
    }
    return;
  }
  // sand or lime mud: a heap, smooth or runny
  const [body, light, dark] = id === 'sand' ? ['#e2c37d', '#f4dfa8', '#bf9a53'] : ['#e8e2d2', '#fbf8ef', '#bdb49e'];
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(x - s * 1.05, y + 4);
  if (id === 'sand') c.quadraticCurveTo(x - s * 0.3, y - s * 1.1, x, y - s * 0.72);
  else c.bezierCurveTo(x - s * 1.1, y - s * 0.6, x - s * 0.5, y - s * 0.5, x, y - s * 0.6);
  if (id === 'sand') c.quadraticCurveTo(x + s * 0.4, y - s * 0.9, x + s * 1.05, y + 4);
  else c.bezierCurveTo(x + s * 0.6, y - s * 0.66, x + s * 1.1, y - s * 0.4, x + s * 1.05, y + 4);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x - s * 0.3, y - s * 0.42, s * 0.34, s * 0.12, -0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = dark;
  if (id === 'sand') for (let k = 0; k < 16; k++) fillCircle(c, x + (((k * 0.618) % 1) - 0.4) * s * 1.3, y - ((k * 0.754) % 1) * s * 0.4, 1.8);
  else for (const [dx, dy, r] of [[0.42, -0.34, 0.12], [0.62, -0.16, 0.08], [0.1, -0.2, 0.1]]) {
    c.beginPath();
    c.ellipse(x + dx * s, y + dy * s, r * s * 1.6, r * s * 0.7, 0, 0, Math.PI * 2);
    c.fill();
  }
}
