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
 *   1. The question: the sun rises in the east; where does the shadow
 *      fall? (to the west, away from the sun).
 *   2. The sun: the child drags the sun up its track at the side, and the
 *      shadow's tip comes nearer; it must touch, in turn, the far
 *      mountains, the villages in the valley and the forest at the foot
 *      of the mountain (each place's tag lights up when it is reached).
 *   3. The spring page: the signs of spring noted on the way (see
 *      spring-signs-friend.js) fill the page of the hiker's book; then the
 *      hike is over.
 *
 * Which villages lie under the shadow depends on the day of the year, so
 * none is named.
 *
 * Configuration (besides id/title/text): fact, storeKey (of the signs).
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawHintPill } from '../gfx/hint-pill.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { SPRING_SIGNS, drawSpringPage, loadSigns } from './spring-signs-friend.js';

const WIDE = { w: 1000, h: 620 };
const TALL = { w: 700, h: 980 };
/** The sun's height above the horizon (degrees): where it starts, the most it goes. */
const SUN_START = 0.6;
const SUN_MAX = 16;
/** The places the shadow's tip must touch, in order: name, how far down the land (0 the horizon, 1 Bubu's feet). */
const PLACES = [
  { name: 'munții din depărtare', at: 0.06 },
  { name: 'satele din vale', at: 0.36 },
  { name: 'pădurea de la poale', at: 0.7 },
];
/** How near the tip must be to a place (in parts of the land). */
const NEAR = 0.045;

export class MountainShadowMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: WIDE.w, height: WIDE.h });
    /** @type {'ask' | 'sun' | 'page' | 'end'} */
    this.part = 'ask';
    this.sun = SUN_START;
    this.dragging = false;
    /** The place to reach next. */
    this.next = 0;
    /** When each place was reached. @type {number[]} */
    this.reachedAt = [];
    /** How long the tip has stayed at the place to reach. */
    this.stay = 0;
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
    const west = choiceButton('Spre apus', { icon: '⬅', onPick: () => this.pick(true, west) });
    const east = choiceButton('Spre răsărit', { icon: '➡', onPick: () => this.pick(false, east) });
    this.say('Ești pe Vârful Toaca și privești spre apus. Soarele răsare în spatele tău, la răsărit. Încotro cade umbra muntelui?', [choiceRow([west, east])]);
  }

  /** @private @param {boolean} right @param {HTMLButtonElement} b */
  pick(right, b) {
    if (this.part !== 'ask') return;
    if (!right) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Umbra cade mereu în partea opusă soarelui. Soarele e la răsărit, deci umbra cade spre apus.');
      return;
    }
    this.part = 'sun';
    this.sound('sparkle');
    this.say(`Da! Uite umbra muntelui, ca o piramidă uriașă peste văi. Trage soarele încet în sus, până când vârful umbrei atinge ${PLACES[0].name}.`);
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
    if (!this.dragging) return;
    const tr = this.track();
    const u = Math.min(1, Math.max(0, (tr.bottom - p.y) / (tr.bottom - tr.top)));
    this.sun = SUN_START + u * (SUN_MAX * 0.85 - SUN_START);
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
    if (this.part !== 'sun' || this.next >= PLACES.length) return;
    const near = Math.abs(this.tip() - PLACES[this.next].at) < NEAR;
    this.stay = near ? this.stay + dt : 0;
    if (this.stay < 0.35) return;
    this.reachedAt[this.next] = this.time;
    this.next += 1;
    this.stay = 0;
    this.sound('collect');
    this.ctx.hud.setCounter('☀', this.next, PLACES.length);
    if (this.next < PLACES.length) {
      const said = this.next === 1 ? 'Bravo! Cu cât urcă soarele, cu atât umbra se scurtează.' : 'Așa! Umbra se strânge spre munte.';
      this.say(`${said} Acum ridică soarele până atinge ${PLACES[this.next].name}.`);
      return;
    }
    this.dragging = false;
    this.say('Soarele s-a ridicat, iar umbra s-a strâns sub munte. Ai ajuns pe vârf la răsărit!');
    this.later(() => this.openPage(), 2600);
  }

  /** @private The spring page of the hiker's book, then the end. */
  openPage() {
    this.part = 'page';
    this.pageAt = this.time;
    this.ctx.hud.hideCounter();
    const n = this.found.length;
    const all = SPRING_SIGNS.length;
    this.say(n === 0 ? 'Pagina primăverii din carnetul lui Bubu. Data viitoare, caută semnele primăverii pe drum!' : `Pagina primăverii din carnetul lui Bubu: ai găsit ${n} din ${all} semne ale primăverii!`);
    this.finishScene({
      doneText: 'Bubu a ajuns pe Vârful Toaca!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai prins umbra muntelui pas cu pas!' : 'Ai văzut cum se scurtează umbra muntelui!',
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
    // the land in the morning light: far blue ridges, the valley with its
    // villages, the forest at the foot of the mountain
    const W = this.W;
    const wl = box.left;
    const wr = box.right;
    const sky = c.createLinearGradient(0, box.top, 0, top);
    sky.addColorStop(0, '#6f8fc8');
    sky.addColorStop(0.6, '#c9b6d6');
    sky.addColorStop(1, '#f2c4b0');
    c.fillStyle = sky;
    c.fillRect(wl, box.top, wr - wl, top - box.top + 2);
    c.fillStyle = '#8fae6a';
    c.fillRect(wl, top, wr - wl, Math.max(bottom, box.bottom) - top + 10);
    c.fillStyle = '#8d9cc0';
    ridge(c, wl, wr, top, 26, 0.012, 3);
    c.fillStyle = '#a7b98f';
    ridge(c, wl, wr, L(0.16), 18, 0.02, 7);
    c.fillStyle = '#9ab578';
    ridge(c, wl, wr, L(0.3), 14, 0.016, 11);
    // the villages: little white houses with red roofs
    for (let k = 0; k < 14; k++) {
      const x = wl + ((k * 0.618) % 1) * (wr - wl);
      const y = L(0.34 + ((k * 0.37) % 1) * 0.06);
      const s = 6 + (y - L(0.3)) * 0.08;
      c.fillStyle = '#f4ede0';
      c.fillRect(x - s, y - s, 2 * s, s * 1.2);
      c.fillStyle = '#b5523a';
      c.beginPath();
      c.moveTo(x - s * 1.2, y - s);
      c.lineTo(x, y - s * 1.9);
      c.lineTo(x + s * 1.2, y - s);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#7fa55f';
    ridge(c, wl, wr, L(0.5), 20, 0.01, 5);
    // the forest at the foot: rows of spruces
    for (let row = 0; row < 3; row++) {
      const y = L(0.64 + row * 0.07);
      const s = 18 + row * 8;
      c.fillStyle = ['#3f6b3a', '#355f33', '#2c522b'][row];
      for (let x = wl - 20 + (row % 2) * s * 0.6; x < wr + 20; x += s * 1.1) {
        c.beginPath();
        c.moveTo(x - s * 0.5, y);
        c.lineTo(x, y - s * 1.6);
        c.lineTo(x + s * 0.5, y);
        c.closePath();
        c.fill();
      }
    }
    // the top of Ceahlău under Bubu's feet: grey rock and grass
    c.fillStyle = '#b5ab94';
    c.beginPath();
    c.moveTo(wl, bottom);
    c.lineTo(wl, L(0.9));
    c.quadraticCurveTo(W / 2, L(0.8), wr, L(0.92));
    c.lineTo(wr, bottom + 10);
    c.closePath();
    c.fill();
    // the shadow: a dark triangle from under the mountain to its tip (into the haze at sunrise)
    if (this.part !== 'ask') {
      const tipY = Math.max(top - 30, L(this.tip()));
      const base = W * 0.45;
      c.save();
      c.globalAlpha *= this.part === 'page' ? Math.max(0.3, 1 - (t - this.pageAt)) : 1;
      c.fillStyle = 'rgba(30,40,90,0.38)';
      c.beginPath();
      c.moveTo(W / 2 - base, bottom + 10);
      c.lineTo(W / 2 - 20, tipY);
      c.lineTo(W / 2 + base, bottom + 10);
      c.closePath();
      c.fill();
      c.restore();
    }
    // the places to reach: tags at their height, lit once reached, the next one pulsing
    if (this.part === 'sun' || this.part === 'end') {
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
    drawBubu(c, W / 2 + 40, bottom - 46, 92, Math.sin(t * 1.5) * 0.03);
    if (this.part === 'sun') this.drawSunTrack(c, t);
    if (this.part === 'page') {
      // the page of the hiker's book, over the view
      const pw = Math.min(W - 60, 620);
      const ph = pw * 0.66;
      const shown = Math.floor((t - this.pageAt) / 0.3);
      drawSpringPage(c, (W - pw) / 2, Math.max(20, (this.H - ph) / 2 - 40), pw, ph, this.found, t, shown);
    }
  }

  /** The sun's track at the side, the sun on it, and a hint. @private */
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
    this.font(c, 16);
    c.fillStyle = '#3d2a14';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('soarele', tr.x, tr.bottom + 42);
    if (this.next === 0 && this.sun === SUN_START) drawHintPill(c, this.ctx.stage, s.x - 40, s.y - 60 + Math.sin(t * 4) * 4, 'Trage soarele în sus', { size: 1 / this.view.k });
  }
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
