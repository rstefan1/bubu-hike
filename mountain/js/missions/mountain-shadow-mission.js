/**
 * @file Stop mission "Umbra muntelui" (Vârful Toaca, 1904 m, at sunrise,
 * the end of the hike): when the sun comes up behind Ceahlău, the
 * mountain throws a huge shadow to the west, over the valleys, shaped
 * like a pyramid, and it shortens fast as the sun climbs.
 *
 * The view is from the top, looking west, the sun behind: the land goes
 * to the horizon (near things low on the screen, far things up by the
 * horizon) and the shadow lies on it like a dark triangle from under
 * Bubu's feet.
 *
 *   1. The sun: the child drags the sun up its track at the side, and the
 *      shadow's tip comes nearer: from the far mountains to the villages in
 *      the valley, then to the forest at the foot of the mountain. The sun
 *      waits at each place until the child has seen it (its tag lights up).
 *   2. The spring page: the signs of spring noted on the way (see
 *      spring-signs-friend.js) fill the page of the hiker's book; then the
 *      hike is over.
 *
 * Which villages lie under the shadow depends on the day of the year, so
 * none is named.
 *
 * Configuration (besides id/title/text): fact, storeKey (of the signs).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawBirds, drawHaze, drawStone, drawTuft } from '../gfx/scenery.js';
import { drawSpruce } from '../world/biomes/summer.js';
import { HikeScene } from './kit/hike-scene.js';
import { SPRING_SIGNS, drawSpringPage, loadSigns } from './spring-signs-friend.js';

const WIDE = { w: 1000, h: 620 };
const TALL = { w: 700, h: 980 };
/** The sun's height above the horizon (degrees): where it starts, the most it goes. */
const SUN_START = 0.6;
const SUN_MAX = 16;
/** The places the shadow's tip reaches, in order: how far down the land (0 the horizon, 1 Bubu's feet), what Bubu says there. */
const PLACES = [
  { name: 'munții de departe', at: 0.07, says: 'Umbra s-a scurtat până la munți! Trage soarele mai sus, până la sate.' },
  { name: 'satele din vale', at: 0.36, says: 'Acum umbra ajunge doar la sate. Mai sus cu soarele, până la pădure!' },
  { name: 'pădurea', at: 0.68, says: 'Gata! Cu cât urcă soarele, cu atât umbra e mai scurtă.' },
];
/** Seconds the sun waits at a place. */
const WAIT = 0.9;

export class MountainShadowMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: WIDE.w, height: WIDE.h });
    /** @type {'sun' | 'page'} */
    this.part = 'sun';
    this.sun = SUN_START;
    this.dragging = false;
    /** The place to reach next. */
    this.next = 0;
    /** When each place was reached. @type {number[]} */
    this.reachedAt = [];
    /** Seconds the sun still waits at the place just reached. */
    this.wait = 0;
    /** When the page was opened. */
    this.pageAt = -1;
    const key = /** @type {any} */ (this.config).storeKey ?? 'hike/trail-06/spring';
    this.found = loadSigns(key);
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    const lay = (bottom - top) / (right - left) > 1.05 ? TALL : WIDE;
    this.W = lay.w;
    this.H = lay.h;
    super.layout();
  }

  /** The horizon and the bottom of the land. @private */
  land() {
    return { top: this.H * 0.36, bottom: this.H };
  }

  /** The track the sun is dragged along (at the right). @private */
  track() {
    const x = this.W - 70;
    return { x, top: 80, bottom: this.H - 110 };
  }

  /** How far down the land the shadow's tip is, for the sun's height (0 at the horizon). @private */
  tip() {
    // the shadow is the mountain's height over tan(sun): the land seen in
    // perspective puts a thing at distance d at 1/d down from the horizon
    return Math.tan((this.sun * Math.PI) / 180) / Math.tan((SUN_MAX * Math.PI) / 180) - 0.04;
  }

  begin() {
    this.ctx.hud.setCounter('☀', 0, PLACES.length);
    this.say('Soarele răsare în spatele tău. Trage-l în sus și privește umbra!');
  }

  /** @override */
  guide() {
    if (this.part !== 'sun' || this.next >= PLACES.length || this.wait > 0) return null;
    const s = this.sunAt();
    return { id: `sun${this.next}`, x: s.x, y: s.y - 48, text: 'Trage soarele în sus', always: !this.dragging, ring: { x: s.x, y: s.y, rx: 44 } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.part !== 'sun') return;
    const tr = this.track();
    if (Math.abs(p.x - tr.x) < 70 + this.px(10) && p.y > tr.top - 60 && p.y < tr.bottom + 60) {
      this.dragging = true;
      this.drag(p);
    }
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.dragging || this.wait > 0 || this.next >= PLACES.length) return;
    const tr = this.track();
    const u = Math.min(1, Math.max(0, (tr.bottom - p.y) / (tr.bottom - tr.top)));
    const want = SUN_START + u * (SUN_MAX * 0.85 - SUN_START);
    // (up only, and no further than the next place)
    this.sun = Math.max(this.sun, Math.min(want, sunFor(PLACES[this.next].at)));
  }

  release() {
    this.dragging = false;
  }

  /** The sun's place on its track. @private */
  sunAt() {
    const tr = this.track();
    const u = (this.sun - SUN_START) / (SUN_MAX * 0.85 - SUN_START);
    return { x: tr.x, y: tr.bottom - u * (tr.bottom - tr.top) };
  }

  /** @param {number} dt */
  step(dt) {
    if (this.wait > 0) this.wait -= dt;
    if (this.part !== 'sun' || this.next >= PLACES.length) return;
    if (this.sun < sunFor(PLACES[this.next].at) - 0.02) return;
    this.reachedAt[this.next] = this.time;
    this.sound('collect');
    this.sayAgain(PLACES[this.next].says);
    this.next += 1;
    this.wait = WAIT;
    this.ctx.hud.setCounter('☀', this.next, PLACES.length);
    if (this.next < PLACES.length) return;
    this.dragging = false;
    this.later(() => this.openPage(), 3600);
  }

  /** @private The spring page of the hiker's book, then the end. */
  openPage() {
    this.part = 'page';
    this.pageAt = this.time;
    this.ctx.hud.hideCounter();
    const n = this.found.length;
    const all = SPRING_SIGNS.length;
    this.say(n === 0 ? 'Asta e pagina primăverii. Data viitoare, caută pe drum flori și fluturi pentru ea!' : `În carnet: ai găsit pe drum ${n} din ${all} semne ale primăverii!`);
    this.finishScene({
      doneText: 'Bubu a ajuns pe Vârful Toaca!',
      stars: 3,
      result: 'Ai văzut cum se scurtează umbra muntelui!',
      delay: Math.max(4, 1.5 + n * 0.3),
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    // the sky at dawn to the west: pale blue over the pink band at the horizon (the land is drawn with the scene)
    const g = c.createLinearGradient(0, r.top, 0, r.bottom);
    g.addColorStop(0, '#6f8fc8');
    g.addColorStop(0.45, '#c9b6d6');
    g.addColorStop(0.7, '#f2c4b0');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const { top, bottom } = this.land();
    const L = (/** @type {number} */ u) => top + u * (bottom - top);
    const W = this.W;
    const wl = box.left - 10;
    const wr = box.right + 10;
    const sky = c.createLinearGradient(0, box.top, 0, top);
    sky.addColorStop(0, '#6f8fc8');
    sky.addColorStop(0.55, '#c3b4d8');
    sky.addColorStop(0.85, '#f4c3b2');
    sky.addColorStop(1, '#fbdcb4');
    c.fillStyle = sky;
    c.fillRect(wl, box.top, wr - wl, top - box.top + 2);
    // thin clouds, pink underneath
    for (const [u, y, w] of [[0.12, 0.45, 190], [0.42, 0.3, 260], [0.7, 0.55, 210], [0.9, 0.22, 170]]) {
      const cx = wl + (wr - wl) * u + 14 * Math.sin(t * 0.1 + u * 9);
      const cy = box.top + (top - box.top) * y;
      for (const [dy, a, col] of /** @type {Array<[number, number, string]>} */ ([[5, 0.5, '#f7a99a'], [0, 0.75, '#fff0e6']])) {
        c.globalAlpha = a;
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(cx, cy + dy, w / 2, 7, 0, 0, Math.PI * 2);
        c.ellipse(cx + w * 0.2, cy + dy - 6, w * 0.26, 7, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    drawBirds(c, wl, wr, top - 90, t, 4);
    // the land in the morning light, layer by layer: far blue ridges, hills
    // with fields, the valley with its river and villages, the forest
    const fill = (/** @type {number} */ y, /** @type {string} */ a, /** @type {string} */ b, /** @type {number} */ h) => {
      const g = c.createLinearGradient(0, y - 30, 0, y + h);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      c.fillStyle = g;
    };
    fill(top, '#8f9fc9', '#b3bedb', 40);
    ridge(c, wl, wr, top + 6, 58, 0.011, 3);
    fill(L(0.07), '#7d93b8', '#a9bccf', 40);
    ridge(c, wl, wr, L(0.08), 44, 0.017, 1.4);
    drawHaze(c, wl, wr, top - 20, L(0.14), '252,226,200');
    fill(L(0.18), '#93ad8c', '#a9c08f', 70);
    ridge(c, wl, wr, L(0.19), 34, 0.013, 7);
    fill(L(0.28), '#93b574', '#a8c983', 90);
    ridge(c, wl, wr, L(0.29), 24, 0.019, 11);
    // strips of fields on the hills
    for (let k = 0; k < 15; k++) {
      const x = wl + ((k * 0.382) % 1) * (wr - wl);
      const y = L(0.27 + ((k * 0.29) % 1) * 0.17);
      const s = 0.5 + (y - top) / 260;
      c.fillStyle = ['#d8cf86', '#86b765', '#c2d385', '#b99a68'][k % 4];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 74 * s, y - 5 * s);
      c.lineTo(x + 92 * s, y + 8 * s);
      c.lineTo(x + 6 * s, y + 14 * s);
      c.closePath();
      c.fill();
    }
    // the river
    c.strokeStyle = '#bfe0ee';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(wl, L(0.43));
    for (let k = 1; k <= 10; k++) c.lineTo(wl + ((wr - wl) * k) / 10, L(0.43 + 0.022 * Math.sin(k * 1.9)));
    c.stroke();
    // the villages: white houses with red roofs, a church, trees between them
    for (let k = 0; k < 20; k++) {
      const x = wl + ((k * 0.618 + 0.03) % 1) * (wr - wl);
      const y = L(0.345 + ((k * 0.37) % 1) * 0.06);
      const s = 8 + (y - L(0.3)) * 0.1;
      c.fillStyle = '#5d8f4a';
      fillCircle(c, x + s * 1.9, y - s * 0.4, s * 0.75);
      c.fillStyle = '#fbf3e4';
      c.fillRect(x - s, y - s, 2 * s, s * 1.25);
      c.fillStyle = '#c4573d';
      c.beginPath();
      c.moveTo(x - s * 1.25, y - s);
      c.lineTo(x - s * 0.5, y - s * 1.9);
      c.lineTo(x + s * 0.5, y - s * 1.9);
      c.lineTo(x + s * 1.25, y - s);
      c.closePath();
      c.fill();
      c.fillStyle = '#6b86a0';
      c.fillRect(x - s * 0.25, y - s * 0.55, s * 0.5, s * 0.45);
      if (k % 9 === 4) {
        c.fillStyle = '#fbf3e4';
        c.fillRect(x + s * 1.1, y - s * 2.4, s * 0.8, s * 2.6);
        c.fillStyle = '#6d7480';
        c.beginPath();
        c.moveTo(x + s * 0.95, y - s * 2.4);
        c.lineTo(x + s * 1.5, y - s * 4);
        c.lineTo(x + s * 2.05, y - s * 2.4);
        c.fill();
      }
    }
    fill(L(0.52), '#7fae5c', '#5f9348', 100);
    ridge(c, wl, wr, L(0.53), 26, 0.01, 5);
    // the forest at the foot: rows of spruces, darker and taller as they come nearer
    [['far', 0.6, 46], ['mid', 0.69, 66], ['near', 0.79, 92]].forEach(([depth, u, h], row) => {
      const y = L(/** @type {number} */ (u));
      c.fillStyle = ['#3f7a4c', '#2f6339', '#26522f'][row];
      c.fillRect(wl, y - 6, wr - wl, Math.max(bottom, box.bottom) - y + 20);
      for (let x = wl - 20, k = 0; x < wr + 30; x += /** @type {number} */ (h) * 0.36, k++) {
        drawSpruce(c, x + ((k * 13) % 9), y + 6 + ((k * 7) % 8), /** @type {number} */ (h) * (0.8 + ((k * 37) % 40) / 100), /** @type {any} */ (depth));
      }
    });
    // the shadow of the mountain: soft at its edges, from under Bubu's feet to its tip
    const tipY = Math.max(top - 30, L(this.tip()));
    const base = W * 0.52;
    c.save();
    c.globalAlpha = this.fade * (this.part === 'page' ? Math.max(0.3, 1 - (t - this.pageAt)) : 1);
    for (const grow of [26, 12, 0]) {
      const g = c.createLinearGradient(0, tipY, 0, bottom);
      g.addColorStop(0, 'rgba(34,38,92,0.13)');
      g.addColorStop(0.3, 'rgba(34,38,92,0.2)');
      g.addColorStop(1, 'rgba(24,30,78,0.24)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(W / 2 - base - grow, bottom + 10);
      c.lineTo(W / 2 - 14 - grow * 0.4, tipY + 6 - grow * 0.4);
      c.quadraticCurveTo(W / 2, tipY - 6 - grow * 0.5, W / 2 + 14 + grow * 0.4, tipY + 6 - grow * 0.4);
      c.lineTo(W / 2 + base + grow, bottom + 10);
      c.closePath();
      c.fill();
    }
    c.restore();
    // the top of Ceahlău under Bubu's feet: pebbly rock, tufts of grass
    const rock = c.createLinearGradient(0, L(0.84), 0, bottom);
    rock.addColorStop(0, '#cbbfa4');
    rock.addColorStop(1, '#8f8570');
    c.fillStyle = rock;
    c.beginPath();
    c.moveTo(wl, Math.max(bottom, box.bottom) + 20);
    c.lineTo(wl, L(0.97));
    c.lineTo(W * 0.2, L(0.93));
    c.lineTo(W * 0.32, L(0.87));
    c.quadraticCurveTo(W / 2, L(0.845), W * 0.68, L(0.87));
    c.lineTo(W * 0.8, L(0.935));
    c.lineTo(wr, L(0.98));
    c.lineTo(wr, Math.max(bottom, box.bottom) + 20);
    c.closePath();
    c.fill();
    for (let k = 0; k < 40; k++) {
      c.fillStyle = k % 3 ? 'rgba(240,232,212,0.55)' : 'rgba(90,80,64,0.35)';
      fillCircle(c, W * (0.24 + ((k * 0.618) % 1) * 0.52), L(0.9 + ((k * 0.414) % 1) * 0.1), 3 + (k % 4) * 1.6);
    }
    for (const [u, y, h] of [[0.3, 0.9, 20], [0.36, 0.885, 24], [0.62, 0.88, 22], [0.7, 0.9, 20], [0.22, 0.95, 24], [0.79, 0.95, 24]]) drawTuft(c, W * u, L(y), h, Math.sin(t * 1.6 + u * 9) * 3);
    drawStone(c, W * 0.34, L(0.96), 60, 32, { moss: true });
    // the places to reach: tags at their height, lit once reached, the next one pulsing
    if (this.part === 'sun') {
      PLACES.forEach((pl, i) => {
        const y = L(pl.at);
        const done = i < this.next;
        const now = i === this.next;
        c.strokeStyle = done ? 'rgba(255,207,63,0.9)' : now ? `rgba(255,255,255,${0.6 + 0.3 * Math.sin(t * 4)})` : 'rgba(255,255,255,0.35)';
        c.lineWidth = 3;
        c.setLineDash([10, 8]);
        c.beginPath();
        c.moveTo(W / 2 - 150, y);
        c.lineTo(W / 2 + 110, y);
        c.stroke();
        c.setLineDash([]);
        this.font(c, 18);
        const w = c.measureText(pl.name).width + 22;
        const hgt = c.measureText('M').width * 1.9;
        // left of the line, or over its start when there is no room (phones held upright)
        const beside = W / 2 - 150 - w - 8 >= box.left + 8;
        const x = beside ? W / 2 - 150 - w - 8 : Math.max(box.left + 8, W / 2 - 150);
        const ty = beside ? y : y - hgt * 0.5 - 6;
        fillRoundRect(c, x, ty - hgt / 2, w, hgt, 12, done ? '#ffcf3f' : '#fff8e6');
        c.fillStyle = '#3d2a14';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(pl.name, x + w / 2, ty + 1);
      });
    }
    // Bubu on the top, looking at the view
    drawBubu(c, W / 2 + 30, L(0.95), 92, Math.sin(t * 1.5) * 0.03);
    c.save();
    c.translate(W / 2 + 30, L(0.95));
    drawMountainHat(c, 92);
    c.restore();
    if (this.part === 'sun') this.drawSunTrack(c, t);
    if (this.part === 'page') {
      // the page of the hiker's book, over the view
      const pw = Math.min(W - 60, 620);
      const ph = pw * 0.66;
      const shown = Math.floor((t - this.pageAt) / 0.3);
      drawSpringPage(c, (W - pw) / 2, Math.max(20, (this.H - ph) / 2 - 40), pw, ph, this.found, t, shown);
    }
  }

  /** The sun's track at the side, the sun on it. @private */
  drawSunTrack(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const tr = this.track();
    fillRoundRect(c, tr.x - 14, tr.top - 14, 28, tr.bottom - tr.top + 28, 14, 'rgba(255,255,255,0.45)');
    const s = this.sunAt();
    const glow = c.createRadialGradient(s.x, s.y, 4, s.x, s.y, 60);
    glow.addColorStop(0, 'rgba(255,214,120,0.9)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = glow;
    fillCircle(c, s.x, s.y, 60);
    c.fillStyle = '#ffcf3f';
    fillCircle(c, s.x, s.y, 30);
    c.fillStyle = '#fff2b0';
    fillCircle(c, s.x - 8, s.y - 8, 10);
  }
}

/** The sun's height that brings the shadow's tip to a place. @param {number} at */
function sunFor(at) {
  return (Math.atan((at + 0.04) * Math.tan((SUN_MAX * Math.PI) / 180)) * 180) / Math.PI;
}

/**
 * A soft line of hills across the view, filled down to the bottom.
 * @param {CanvasRenderingContext2D} c
 * @param {number} l
 * @param {number} r
 * @param {number} y
 * @param {number} amp
 * @param {number} freq
 * @param {number} seed
 */
function ridge(c, l, r, y, amp, freq, seed) {
  c.beginPath();
  c.moveTo(l, y + 2000);
  for (let x = l; x <= r + 20; x += 20) c.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x * freq + seed) * Math.sin(x * freq * 2.3 + seed * 2)));
  c.lineTo(r + 20, y + 2000);
  c.closePath();
  c.fill();
}
