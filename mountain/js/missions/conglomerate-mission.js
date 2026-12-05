/**
 * @file Stop mission "Rețeta stâncii" (Stânca Panaghia, at dawn): the
 * towers of the top of Ceahlău are conglomerate: pebbles stuck together
 * like in a cake. The child makes the rock, the way the sea made it:
 *
 *   1. The recipe: five piles beside an old sea (pebbles, sand, lime mud,
 *      leaves, ice); the child taps the three that make the rock, and
 *      each falls to the sea floor. Leaves and ice are gentle mistakes
 *      (leaves rot away, ice melts).
 *   2. Time: three taps of "Trec milioane de ani": every time new layers
 *      settle on top and press the mix tighter (the lime becomes the glue
 *      that binds the pebbles). Nearly 100 million years in all.
 *   3. The mountain: the sea goes away, the earth pushes the rock up, rain
 *      and frost wear off the layers on top; the tower stands.
 *   4. The cut: the child taps the tower and sees it cut open: pebbles,
 *      sand and the glue between them, like the rock beside the trail.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { choiceButton, choiceRow } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

/**
 * The layouts: the sea (a cut through it, its floor at the bottom) and
 * the five piles (their middles).
 */
const WIDE = { w: 1000, h: 620, sea: { x: 60, y: 40, w: 600, h: 540 }, piles: [[820, 80], [820, 190], [820, 300], [820, 410], [820, 520]], pile: 96 };
const TALL = { w: 700, h: 1010, sea: { x: 50, y: 30, w: 600, h: 560 }, piles: [[115, 710], [350, 710], [585, 710], [232, 900], [468, 900]], pile: 160 };
/** The ingredients, in the order of the piles: their name, whether they make the rock, why not. */
const STUFF = [
  { id: 'leaves', name: 'Frunze', good: false, why: 'Frunzele putrezesc și dispar. Din ele nu rămâne piatră.' },
  { id: 'pebbles', name: 'Pietricele', good: true, why: '' },
  { id: 'ice', name: 'Gheață', good: false, why: 'Gheața se topește. În mare n-ar rămâne nimic din ea.' },
  { id: 'lime', name: 'Mâl de calcar', good: true, why: '' },
  { id: 'sand', name: 'Nisip', good: true, why: '' },
];
const YES = {
  pebbles: 'Pietricelele rotunjite de râuri ajung în mare și se așază pe fund.',
  sand: 'Nisipul umple locurile dintre pietricele.',
  lime: 'Mâlul de calcar e „lipiciul”: în timp se întărește și leagă totul.',
};
/** How many times time is pushed on, and what each push says. */
const PRESSES = [
  'Peste amestec se așază alte straturi, tot mai grele.',
  'Greutatea lor strânge pietricelele una lângă alta. Mâlul se întărește.',
  'Lipiciul de calcar s-a făcut piatră: pietricelele sunt prinse în el.',
];
/** The height of the mix before it is pressed, and of a layer settled on it. */
const MIX = 170;
const LAYER = 46;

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
    /** The wrong pile tapped last, and when. */
    this.wrong = -1;
    this.wrongAt = -9;
    this.presses = 0;
    /** When the last press was. */
    this.pressAt = -9;
    /** When the sea went away, and when the tower was cut. */
    this.riseAt = -1;
    this.cutAt = -1;
    /** The pebbles of the mix (in parts of it), the same every time. */
    this.pebbles = makePebbles(30, 7);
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
    this.say('Stâncile de pe Ceahlău s-au făcut demult, pe fundul unei mări. Ce punem în mare ca să iasă stânca? Atinge cele trei lucruri bune.');
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part === 'mix') {
      const s = this.lay.pile / 2 + this.px(6);
      const i = this.lay.piles.findIndex(([x, y]) => Math.abs(p.x - x) < s * 1.3 && Math.abs(p.y - y) < s);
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
      this.ctx.hud.setCounter('🪨', this.added.size, 3);
      if (this.added.size < 3) {
        this.sayAgain(YES[/** @type {'pebbles' | 'sand' | 'lime'} */ (st.id)]);
        return;
      }
      this.part = 'press';
      this.later(() => this.askPress(YES[/** @type {'pebbles' | 'sand' | 'lime'} */ (st.id)] + ' Acum lasă timpul să treacă.'), 1100);
      return;
    }
    if (this.part === 'cut' && this.cutAt < 0) {
      const t = this.tower();
      if (p.x > t.x - 40 && p.x < t.x + t.w + 40 && p.y > t.y - 40 && p.y < t.y + t.h + 20) this.cut();
    }
  }

  /** @private @param {string} text */
  askPress(text) {
    const b = choiceButton('Trec milioane de ani', { icon: '⬇', onPick: () => this.press() });
    b.classList.add('is-picked');
    this.say(text, [choiceRow([b])]);
  }

  /** @private */
  press() {
    if (this.part !== 'press' || this.time - this.pressAt < 1) return;
    this.presses += 1;
    this.pressAt = this.time;
    this.sound('stone');
    const millions = Math.round((this.presses / PRESSES.length) * 95);
    const said = `${PRESSES[this.presses - 1]} (au trecut ${this.presses === PRESSES.length ? 'aproape 100' : millions} de milioane de ani)`;
    if (this.presses < PRESSES.length) {
      this.askPress(said);
      return;
    }
    this.say(said);
    this.later(() => this.rise(), 2200);
  }

  /** @private The sea goes, the rock rises and is worn into a tower. */
  rise() {
    this.part = 'rise';
    this.riseAt = this.time;
    this.say('Marea s-a retras, iar pământul a împins stânca în sus. Ploaia, vântul și gerul au tocit straturile de deasupra. Uite turnul!');
    this.later(() => {
      this.part = 'cut';
      this.sayAgain('Atinge turnul, ca să vezi cum arată pe dinăuntru.');
    }, 4200);
  }

  /** @private */
  cut() {
    this.cutAt = this.time;
    this.part = 'end';
    this.sound('sparkle');
    this.say('Pietricele, nisip și lipici de calcar: exact ca Stânca Panaghia de lângă potecă! Asta e piatra numită conglomerat.');
    this.finishScene({
      doneText: 'Ai făcut o stâncă de conglomerat!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Rețeta stâncii, fără greșeală!' : 'Știi acum din ce e făcută Panaghia!',
      delay: 4,
    });
  }

  /**
   * Where the mix (the rock-to-be) is, as it is pressed: on the sea
   * floor, thinner with every press.
   * @private
   */
  mixBox() {
    const sea = this.lay.sea;
    const press = Math.min(this.presses, (this.time - this.pressAt) / 0.8 + this.presses - 1);
    const h = MIX * (1 - 0.13 * Math.max(0, press));
    return { x: sea.x, y: sea.y + sea.h - h, w: sea.w, h };
  }

  /** The tower the rock is worn into (its box). @private */
  tower() {
    const sea = this.lay.sea;
    const w = sea.w * 0.36;
    const h = sea.h * 0.62;
    return { x: sea.x + sea.w / 2 - w / 2, y: sea.y + sea.h - h, w, h };
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, '#f6c98d');
    g.addColorStop(0.5, '#cfa676');
    g.addColorStop(1, '#8a6a4a');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const sea = this.lay.sea;
    const rising = this.riseAt >= 0 ? Math.min(1, (t - this.riseAt) / 3.5) : 0;
    // the frame of the cut through the sea, and the water (draining as the sea goes)
    fillRoundRect(c, sea.x - 14, sea.y - 14, sea.w + 28, sea.h + 28, 18, '#5b3f26');
    c.save();
    c.beginPath();
    c.rect(sea.x, sea.y, sea.w, sea.h);
    c.clip();
    const sky = c.createLinearGradient(0, sea.y, 0, sea.y + sea.h);
    sky.addColorStop(0, '#9fd3f2');
    sky.addColorStop(1, '#e8f4ff');
    c.fillStyle = sky;
    c.fillRect(sea.x, sea.y, sea.w, sea.h);
    const level = sea.y + 70 + rising * sea.h;
    const water = c.createLinearGradient(0, level, 0, sea.y + sea.h);
    water.addColorStop(0, '#3f93c6');
    water.addColorStop(1, '#1d5784');
    c.fillStyle = water;
    c.beginPath();
    c.moveTo(sea.x, level);
    for (let x = 0; x <= sea.w; x += 20) c.lineTo(sea.x + x, level + Math.sin(x * 0.03 + t * 2) * 5);
    c.lineTo(sea.x + sea.w, sea.y + sea.h);
    c.lineTo(sea.x, sea.y + sea.h);
    c.closePath();
    c.fill();
    if (this.riseAt < 0) this.drawMix(c, t);
    else this.drawTower(c, t, rising);
    c.restore();
    if (this.part === 'mix') this.drawPiles(c, t);
    // the falling ingredients
    for (const [id, at] of this.added) {
      const u = (t - at) / 0.9;
      if (u >= 1) continue;
      const box = this.mixBox();
      for (let k = 0; k < 10; k++) {
        const x = box.x + 60 + ((k * 0.61803) % 1) * (box.w - 120);
        const y = sea.y + 40 + u * u * (box.y - sea.y - 20) - k * 9;
        c.fillStyle = id === 'pebbles' ? '#9a8f80' : id === 'sand' ? '#e6cf8f' : '#e9e4d6';
        fillCircle(c, x, y, id === 'pebbles' ? 9 : 4);
      }
    }
    // the cut: a round close-up of the inside of the tower, with words
    if (this.cutAt >= 0) this.drawCut(c, t);
  }

  /** The mix on the sea floor and the layers settled on it. @private */
  drawMix(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const box = this.mixBox();
    const has = (/** @type {string} */ id) => this.added.has(id) && t - (this.added.get(id) ?? 0) > 0.8;
    // the sea floor
    c.fillStyle = '#6d5a43';
    c.fillRect(box.x, box.y + box.h - 8, box.w, 8);
    if (has('lime')) {
      c.fillStyle = this.presses >= 3 ? '#c9bea4' : '#ddd5bf';
      c.fillRect(box.x, box.y, box.w, box.h - 8);
    }
    if (has('sand')) {
      c.fillStyle = '#d9bc78';
      for (let k = 0; k < 160; k++) fillCircle(c, box.x + ((k * 0.7548776) % 1) * box.w, box.y + ((k * 0.5698403) % 1) * (box.h - 10), 2.2);
    }
    if (has('pebbles')) drawPebbles(c, this.pebbles, box);
    // the layers settled on top, one per press
    const sh = this.presses ? Math.min(1, (t - this.pressAt) / 0.8) : 0;
    for (let i = 0; i < this.presses; i++) {
      const h = LAYER * (i === this.presses - 1 ? sh : 1);
      const y = box.y - (i + 1) * LAYER + (LAYER - h);
      c.fillStyle = ['#a88c68', '#93785a', '#b39b7a'][i];
      c.fillRect(box.x, y, box.w, h);
      c.fillStyle = 'rgba(0,0,0,0.12)';
      c.fillRect(box.x, y, box.w, 3);
    }
  }

  /** The rock coming up as a tower, the layers above worn off. @private */
  drawTower(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t, /** @type {number} */ u) {
    const sea = this.lay.sea;
    const tw = this.tower();
    // the ground, and the block pushed up and worn into the tower's shape
    c.fillStyle = '#7a9a4c';
    c.fillRect(sea.x, sea.y + sea.h - 16, sea.w, 16);
    const w = sea.w + (tw.w - sea.w) * u;
    const h = MIX * 0.61 + (tw.h - MIX * 0.61) * u;
    const x = sea.x + sea.w / 2 - w / 2;
    const y = sea.y + sea.h - 16 - h;
    c.save();
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + w * 0.4 * u);
    c.quadraticCurveTo(x + w / 2, y - w * 0.25 * u, x + w, y + w * 0.4 * u);
    c.lineTo(x + w, y + h);
    c.closePath();
    c.fillStyle = '#c9bea4';
    c.fill();
    c.clip();
    drawPebbles(c, this.pebbles, { x, y, w, h });
    c.fillStyle = 'rgba(60,40,20,0.12)';
    c.fillRect(x + w * 0.65, y, w * 0.35, h);
    c.restore();
    if (this.part === 'cut' && this.cutAt < 0) drawHintPill(c, this.ctx.stage, tw.x + tw.w / 2, tw.y - 20 + Math.sin(t * 4) * 4, 'Atinge turnul', { size: 1 / this.view.k });
  }

  /** The five piles, each in a box with its name. @private */
  drawPiles(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const s = this.lay.pile;
    this.lay.piles.forEach(([x, y], i) => {
      const st = STUFF[i];
      const taken = this.added.has(st.id);
      const shake = this.wrong === i && t - this.wrongAt < 0.45 ? Math.sin((t - this.wrongAt) * 40) * 6 : 0;
      c.save();
      c.translate(x + shake, y);
      c.globalAlpha *= taken ? 0.35 : 1;
      if (this.wrong === i && t - this.wrongAt < 1.2) fillRoundRect(c, -s * 0.68 - 4, -s / 2 - 4, s * 1.36 + 8, s + 8, 16, '#e53935');
      fillRoundRect(c, -s * 0.68, -s / 2, s * 1.36, s, 14, '#fff8e6');
      drawStuff(c, st.id, 0, s * 0.08, s * 0.5);
      this.font(c, 19);
      // (smaller when the name is wider than its box)
      const tw = c.measureText(st.name).width;
      if (tw > s * 1.26) this.font(c, (19 * s * 1.26) / tw);
      c.fillStyle = '#4a3420';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(st.name, 0, -s * 0.34);
      c.restore();
    });
    if (this.added.size === 0 && this.mistakes === 0) {
      // (over the sea, where it covers no pile)
      const sea = this.lay.sea;
      const where = this.lay === TALL ? 'de mai jos' : 'din dreapta';
      drawHintPill(c, this.ctx.stage, sea.x + sea.w / 2, sea.y + sea.h * 0.45 + Math.sin(t * 4) * 4, `Atinge ce pui în mare, ${where}`, { size: 1 / this.view.k });
    }
  }

  /** The close-up of the cut tower. @private */
  drawCut(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const sea = this.lay.sea;
    const u = Math.min(1, (t - this.cutAt) / 0.6);
    const r = Math.min(sea.w, sea.h) * 0.36 * u;
    const cx = sea.x + sea.w / 2;
    const cy = sea.y + sea.h * 0.42;
    c.save();
    c.fillStyle = '#5b3f26';
    fillCircle(c, cx, cy, r + 10);
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#cdbf9f';
    c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.fillStyle = '#d9bc78';
    for (let k = 0; k < 220; k++) fillCircle(c, cx - r + ((k * 0.7548776) % 1) * 2 * r, cy - r + ((k * 0.5698403) % 1) * 2 * r, 2.4);
    drawPebbles(c, makePebbles(30, 3), { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r }, 2.2);
    c.restore();
    if (u < 1) return;
    // the words, on little tags over the cut
    const tags = [
      { text: 'pietricele', x: cx - r * 0.3, y: cy - r * 0.55 },
      { text: 'nisip', x: cx + r * 0.35, y: cy + r * 0.05 },
      { text: 'lipici de calcar', x: cx - r * 0.1, y: cy + r * 0.6 },
    ];
    this.font(c, 22);
    c.textBaseline = 'middle';
    for (const g of tags) {
      const w = c.measureText(g.text).width + 24;
      const bx = Math.max(cx - r, Math.min(cx + r - w, g.x - w / 2));
      fillRoundRect(c, bx, g.y - 18, w, 36, 12, '#fff8e6');
      c.fillStyle = '#4a3420';
      c.textAlign = 'center';
      c.fillText(g.text, bx + w / 2, g.y + 1);
    }
  }
}

/**
 * Pebbles in parts of a box: x, y in 0..1, a size, a grey-brown colour,
 * a slant. Spread without overlapping much (a seeded walk).
 * @param {number} n
 * @param {number} seed
 */
function makePebbles(n, seed) {
  let a = seed * 9301 + 49297;
  const rnd = () => {
    a = (a * 9301 + 49297) % 233280;
    return a / 233280;
  };
  const tones = ['#8f857a', '#a39785', '#7b7268', '#b5a48a', '#6f665e', '#9c8a73'];
  return Array.from({ length: n }, (_, i) => ({ x: (i + rnd() * 0.8) / n, y: 0.12 + rnd() * 0.76, r: 0.7 + rnd() * 0.6, tone: tones[i % tones.length], a: rnd() * 3 }));
}

/**
 * Draws pebbles in a box: the box is wide and low (the mix on the sea
 * floor) or tall (the tower): they keep their size and fill it.
 * @param {CanvasRenderingContext2D} c
 * @param {ReturnType<typeof makePebbles>} list
 * @param {{x: number, y: number, w: number, h: number}} box
 * @param {number} [k] how big
 */
function drawPebbles(c, list, box, k = 1) {
  // (as many to a row and as many rows as keep them as dense as on the sea floor)
  const rows = Math.max(1, Math.round(box.h / (75 * k)));
  const many = Math.max(2, Math.round((list.length * box.w) / (600 * k)));
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < Math.min(list.length, many); i++) {
      const p = list[Math.round((i * list.length) / many) % list.length];
      const r = 13 * p.r * k;
      const x = box.x + ((i + 0.5 + (p.x * list.length) % 1 * 0.6 - 0.3 + row * 0.37) % many) / many * box.w;
      const y = box.y + ((p.y + row) / rows) * box.h;
      c.fillStyle = p.tone;
      c.beginPath();
      c.ellipse(x, y, r * 1.25, r, p.a, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath();
      c.ellipse(x - r * 0.35, y - r * 0.35, r * 0.45, r * 0.3, p.a, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/**
 * One pile of an ingredient, drawn in a box of size s.
 * @param {CanvasRenderingContext2D} c
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
function drawStuff(c, id, x, y, s) {
  if (id === 'pebbles') {
    drawPebbles(c, makePebbles(5, 2), { x: x - s * 0.8, y: y - s * 0.25, w: s * 1.6, h: s * 0.5 }, s / 46);
  } else if (id === 'sand') {
    c.fillStyle = '#e1c37f';
    c.beginPath();
    c.ellipse(x, y + s * 0.2, s * 0.8, s * 0.45, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#c9a862';
    for (let k = 0; k < 18; k++) fillCircle(c, x + (((k * 0.618) % 1) - 0.5) * s * 1.2, y + s * 0.1 - ((k * 0.754) % 1) * s * 0.3, 1.8);
  } else if (id === 'lime') {
    c.fillStyle = '#e9e4d6';
    c.beginPath();
    c.ellipse(x, y + s * 0.15, s * 0.8, s * 0.32, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#cfc8b4';
    c.beginPath();
    c.ellipse(x - s * 0.2, y + s * 0.1, s * 0.3, s * 0.1, 0, 0, Math.PI * 2);
    c.fill();
  } else if (id === 'leaves') {
    for (let k = 0; k < 4; k++) {
      c.save();
      c.translate(x + (k - 1.5) * s * 0.4, y + s * 0.1);
      c.rotate(k * 0.9 - 1.2);
      c.fillStyle = ['#c46a2b', '#e0a03a', '#9b4f22', '#d68a33'][k];
      c.beginPath();
      c.ellipse(0, 0, s * 0.32, s * 0.15, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  } else if (id === 'ice') {
    for (let k = 0; k < 3; k++) {
      const bx = x + (k - 1) * s * 0.55;
      c.fillStyle = 'rgba(190,230,255,0.9)';
      c.fillRect(bx - s * 0.22, y - s * 0.1 + (k % 2) * 6, s * 0.44, s * 0.4);
      c.fillStyle = 'rgba(255,255,255,0.8)';
      c.fillRect(bx - s * 0.16, y - s * 0.05 + (k % 2) * 6, s * 0.1, s * 0.25);
    }
  }
}
