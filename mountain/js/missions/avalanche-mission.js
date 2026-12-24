/**
 * @file Stop mission "Unde nu mergem: avalanșa" (Platoul Bucegilor): three
 * snowy slopes lead on from the plateau, and a rescuer shows what the snow
 * of each may do. The child touches them one by one:
 *
 *   - the steep one: the snow slides off it, an avalanche;
 *   - the gentle one under a lip of wind-blown snow ("streașină de zăpadă",
 *     a cornice): the lip breaks and falls on it;
 *   - the gentle one with nothing above: the snow stays.
 *
 * Each keeps a sign with what was seen there. Then the child touches the
 * slope that is safe to climb. A dangerous one is a gentle mistake: its
 * snow comes down again, with the reason. There are no degrees to read: the
 * slopes are drawn at true angles (38°, 17°, 16°), steep or gentle at a
 * glance, and the 30–45 degrees of the avalanches are told in the fact.
 *
 * Configuration (besides id/title/text): fact.
 */

import { clamp } from '../../../shared/js/core/math.js';
import { drawFir, fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawHiker } from '../gfx/people.js';
import { drawBreath, drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 640;
/** The ground under the slopes. */
const GROUND = 470;
/** Seconds the snow takes to come down, and until it lies on the slope again. */
const FALL = 1.5;
const AGAIN = 3.2;

/**
 * The slopes, from their foot (x) rising to the right over `len`.
 * @typedef {{x: number, len: number, deg: number, lip?: boolean, sign: string, says: string, no: string}} Slope
 * @type {Slope[]}
 */
const SLOPES = [
  { x: 0, len: 300, deg: 38, sign: 'alunecă', says: 'E abruptă: zăpada alunecă la vale. Asta e o avalanșă!', no: 'Aici zăpada alunecă. Caută panta pe care zăpada stă!' },
  { x: 390, len: 205, deg: 17, lip: true, sign: 'cade de sus', says: 'Vântul a făcut sus o streașină de zăpadă. Se rupe și cade!', no: 'Aici cade zăpadă de sus. Caută panta pe care zăpada stă!' },
  { x: 690, len: 265, deg: 16, sign: 'stă', says: 'E lină, adică urcă ușor: zăpada stă pe loc.', no: '' },
];
/** The safe one. */
const SAFE = 2;
/**
 * On a phone held upright the slopes stand one below the other, each on its
 * own step of snow, so they stay big: how far each is moved.
 */
const TALL = { w: 640, h: 770, at: [[40, -215], [-215, 75], [-650, 215]] };
/** The height of the wall that carries the lip of snow. */
const WALL = 190;

/** @param {Slope} s */
const topOf = s => ({ x: s.x + s.len, y: GROUND - Math.tan((s.deg * Math.PI) / 180) * s.len });

export class AvalancheMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Seconds since the snow of each slope was last tried, or -1. */
    this.tried = SLOPES.map(() => -1);
    /** @type {Set<number>} the slopes seen so far */
    this.seen = new Set();
    /** @type {'try' | 'choose' | 'done'} */
    this.part = 'try';
    /** How far Bubu has climbed the safe slope (0..1). */
    this.climb = 0;
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 0.9;
    this.W = this.tall ? TALL.w : W;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** How far a slope is moved from its place in the wide scene. @private @param {number} i */
  move(i) {
    const [x, y] = this.tall ? TALL.at[i] : [0, 0];
    return { x, y };
  }

  begin() {
    this.ctx.hud.setCounter('❄️', 0, SLOPES.length);
    this.say('Atinge o pantă, ca să vezi ce face zăpada.');
  }

  /** @override */
  guide() {
    if (this.part === 'choose') return { id: 'choose', x: this.W / 2, y: this.tall ? 60 : 210, text: 'Atinge panta sigură' };
    const i = SLOPES.findIndex((_, k) => !this.seen.has(k));
    if (i < 0) return null;
    const o = this.move(i);
    return { x: SLOPES[i].x + SLOPES[i].len * 0.55 + o.x, y: GROUND + 24 + o.y, text: 'Atinge panta', always: true, id: `try${i}` };
  }

  /** @override */
  solution() {
    if (this.part !== 'choose') return null;
    const s = SLOPES[SAFE];
    const top = topOf(s);
    const o = this.move(SAFE);
    return { x: s.x + s.len / 2 + o.x, y: top.y - 30 + o.y, text: 'Aici zăpada stă', ring: { x: s.x + s.len / 2 + 10 + o.x, y: (GROUND + top.y) / 2 + 10 + o.y, rx: s.len * 0.62, ry: 74 } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.px(12);
    const i = SLOPES.findIndex((s, k) => {
      const o = this.move(k);
      const x = p.x - o.x;
      const y = p.y - o.y;
      return x > s.x - 20 - m && x < s.x + s.len + 60 + m && y < GROUND + (this.tall ? 24 : 60) && y > topOf(s).y - (s.lip ? WALL : 40) - (this.tall ? 0 : m);
    });
    if (i < 0) return;
    if (this.part === 'choose') this.choose(i);
    else if (this.part === 'try') this.try(i);
  }

  /** @private The snow of a slope shows what it does. @param {number} i */
  slide(i) {
    this.tried[i] = 0;
    this.sound(i === SAFE ? 'snowPlop' : 'whoosh');
  }

  /** @private @param {number} i */
  try(i) {
    if (this.seen.has(i)) return;
    this.seen.add(i);
    this.slide(i);
    this.ctx.hud.setCounter('❄️', this.seen.size, SLOPES.length);
    this.sayAgain(SLOPES[i].says);
    if (this.seen.size < SLOPES.length) return;
    this.locked = true;
    this.later(() => {
      this.locked = false;
      this.part = 'choose';
      this.sayAgain('Pe unde urcăm în siguranță? Atinge panta.');
    }, 4200);
  }

  /** @private @param {number} i */
  choose(i) {
    this.slide(i);
    if (i !== SAFE) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(SLOPES[i].no);
      return;
    }
    this.part = 'done';
    this.sound('success');
    this.sayAgain('Da! Panta lină, fără nimic atârnat deasupra. Pe aici urcăm!');
    this.finishScene({
      doneText: 'Ai ales drumul sigur!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai citit pantele ca un salvamontist!' : 'Acum știi pe unde nu mergem iarna!',
      delay: 3,
    });
  }

  /** @param {number} dt */
  step(dt) {
    for (let i = 0; i < SLOPES.length; i++) if (this.tried[i] >= 0) this.tried[i] += dt;
    if (this.part === 'done') this.climb = Math.min(1, this.climb + dt / 2.6);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#eef3fa';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    const tall = this.tall;
    drawWinterLandscape(c, { L, R, top: box.top, horizon: tall ? 40 : 330, t, sun: [L + 150, box.top + 110], bottom });
    // the snow in front, a little lower towards us, with the drifts' blue shade
    const snow = (/** @type {number} */ y) => {
      const g = c.createLinearGradient(0, y - 40, 0, bottom);
      g.addColorStop(0, '#fbfdff');
      g.addColorStop(1, '#d9e4f2');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(L, bottom);
      for (let x = L; x <= R + 20; x += 20) c.lineTo(x, y + 5 * Math.sin(x / 90) + 3);
      c.lineTo(R, bottom);
      c.closePath();
      c.fill();
    };
    const drifts = (/** @type {number[][]} */ list) => {
      c.fillStyle = 'rgba(160,184,216,0.28)';
      for (const [x, y, rx] of list) {
        c.beginPath();
        c.ellipse(x, y, rx, 13, 0, 0, Math.PI);
        c.fill();
      }
    };
    /** One slope, its heap and its sign, where they stand. @param {(s: Slope, i: number) => void} draw @param {number} i */
    const put = (draw, i) => {
      const o = this.move(i);
      c.save();
      c.translate(o.x, o.y);
      draw(SLOPES[i], i);
      c.restore();
    };
    const heap = (/** @type {Slope} */ s, /** @type {number} */ i) => this.drawHeap(c, s, i);
    const sign = (/** @type {Slope} */ s, /** @type {number} */ i) => { if (this.seen.has(i)) this.drawSign(c, s, i); };
    if (tall) {
      for (const i of [0, 1, 2]) {
        put((s, k) => this.drawSlope(c, s, k), i);
        snow(GROUND + this.move(i).y);
        put(heap, i);
      }
      drifts([[430, 300, 150], [120, 570, 130], [300, 745, 190]]);
    } else {
      for (const i of [1, 0, 2]) this.drawSlope(c, SLOPES[i], i);
      snow(GROUND);
      drifts([[190, 560, 190], [560, 532, 150], [840, 590, 210], [420, 625, 240]]);
      SLOPES.forEach(heap);
      for (const [x, y, h] of [[L + 40, 600, 150], [L + 105, 632, 118], [R - 50, 610, 160]]) drawFir(c, x, y, h, { color: '#2d5a48', shade: '#224738', snowy: true });
    }
    // the rescuer who shows the slopes, and Bubu
    const [hx, hy, hh] = tall ? [560, 752, 104] : [345, 606, 124];
    drawHiker(c, hx, hy, hh, { jacket: '#d32f2f', trousers: '#26303a', hair: '#3a2a1c', head: 'beanie', pack: '#f9a825' }, { facing: tall ? -1 : 1, wave: this.part === 'choose' ? 0.6 + 0.4 * Math.sin(t * 5) : 0 });
    this.drawBubu(c, t);
    for (const i of [0, 1, 2]) put(sign, i);
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 22);
  }

  /** @private @param {CanvasRenderingContext2D} c @param {number} t */
  drawBubu(c, t) {
    const s = SLOPES[SAFE];
    const top = topOf(s);
    const k = this.climb;
    const o = this.move(SAFE);
    let x = this.tall ? 490 : 430;
    let y = this.tall ? 758 : 612;
    if (k > 0) {
      const a = clamp(k / 0.45, 0, 1);
      const b = clamp((k - 0.45) / 0.55, 0, 1);
      x += (s.x + o.x - x) * a + s.len * 0.8 * b;
      y += (GROUND + o.y + 6 - y) * a + (top.y - GROUND) * 0.8 * b - Math.abs(Math.sin(k * 26)) * 6 * (k < 1 ? 1 : 0);
    }
    const size = 62 - 14 * k;
    c.fillStyle = 'rgba(90,115,155,0.3)';
    c.beginPath();
    c.ellipse(x, y + 1, size * 0.5, size * 0.1, 0, 0, Math.PI * 2);
    c.fill();
    drawBubu(c, x, y, size, Math.sin(t * 1.3) * 0.04);
    c.save();
    c.translate(x, y);
    drawWinterHat(c, size);
    c.restore();
    drawBreath(c, x + size * 0.4, y - size * 0.35, 9, t);
  }

  /** How far the snow of a slope has come down (0 lying, 1 at the foot). @private @param {number} i */
  fallen(i) {
    const t = this.tried[i];
    if (t < 0 || i === SAFE || t > AGAIN) return 0;
    const f = clamp((t - 0.15) / FALL, 0, 1);
    return f * f * (3 - 2 * f);
  }

  /** A slope and the mountain it belongs to. @private */
  drawSlope(/** @type {CanvasRenderingContext2D} */ c, /** @type {Slope} */ s, /** @type {number} */ i) {
    const top = topOf(s);
    const down = this.fallen(i);
    const high = s.lip ? top.y - WALL : top.y;
    // the far side of the mountain: snow in blue shadow, rock ribs through it
    /** @type {Array<[number, number]>} the skyline, from the top of the slope to the ground on the right */
    const line = s.lip
      ? [[-20, 4], [-10, -WALL * 0.4], [-2, -WALL * 0.62], [6, -WALL + 24], [40, -WALL + 8], [86, -WALL + 16], [120, -WALL + 52], [168, -WALL + 92], [206, -40], [262, GROUND - top.y + 8]]
      : i === SAFE
        ? [[-30, 10], [0, 0], [40, 6], [110, 34], [220, GROUND - top.y + 8]]
        : [[-24, 18], [0, 0], [22, 26], [38, 62], [66, 104], [84, 160], [122, 206], [150, GROUND - top.y + 8]];
    const shade = c.createLinearGradient(top.x, high, top.x + 90, GROUND);
    shade.addColorStop(0, s.lip ? '#8f9bae' : '#a9bad3');
    shade.addColorStop(1, '#cfdbeb');
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(top.x - 60, GROUND + 8);
    for (const [dx, dy] of line) c.lineTo(top.x + dx, top.y + dy);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    if (i !== SAFE) {
      const h = GROUND - high;
      for (const [dx, y0, w, len, col] of /** @type {Array<[number, number, number, number, string]>} */ (s.lip
        ? [[4, 0.12, 34, 0.5, '#6b7688'], [40, 0.1, 30, 0.62, '#76819380'], [74, 0.16, 26, 0.5, '#66718380'], [112, 0.36, 30, 0.42, '#76819399'], [160, 0.55, 26, 0.4, '#6b768880']]
        : [[14, 0.08, 20, 0.34, '#7c8798'], [40, 0.3, 24, 0.36, '#6b7688cc'], [70, 0.5, 22, 0.36, '#768193aa'], [104, 0.78, 22, 0.3, '#6b768899']])) {
        const x = top.x + dx;
        const y = high + h * y0;
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w * 0.7, y + h * len * 0.22);
        c.lineTo(x + w * 0.55, y + h * len * 0.5);
        c.lineTo(x + w * 1.1, y + h * len * 0.8);
        c.lineTo(x + w * 0.5, y + h * len);
        c.lineTo(x + w * 0.1, y + h * len * 0.72);
        c.lineTo(x - w * 0.25, y + h * len * 0.4);
        c.closePath();
        c.fill();
      }
      // ledges with snow
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = 4;
      c.lineCap = 'round';
      for (const [dx, k, w] of s.lip ? [[2, 0.34, 26], [44, 0.42, 30], [10, 0.58, 30], [84, 0.5, 24], [120, 0.66, 28]] : [[20, 0.3, 18], [48, 0.52, 20], [80, 0.74, 22]]) {
        c.beginPath();
        c.moveTo(top.x + dx, high + h * k);
        c.quadraticCurveTo(top.x + dx + w / 2, high + h * k - 4, top.x + dx + w, high + h * k + 5);
        c.stroke();
      }
    }
    c.restore();
    // the slope itself: firm snow, in light from the left
    const g = c.createLinearGradient(s.x, 0, top.x + 20, 0);
    g.addColorStop(0, '#f1f6fd');
    g.addColorStop(1, '#dbe6f4');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(s.x - 46, GROUND + 8);
    c.quadraticCurveTo(s.x + 4, GROUND + 2, s.x + s.len * 0.15, GROUND - (GROUND - top.y) * 0.15);
    c.lineTo(top.x - 12, top.y + 9);
    c.quadraticCurveTo(top.x, top.y - 2, top.x + (i === SAFE ? 26 : 8), top.y + 6);
    // (its edge towards the shaded side wanders down, no straight cut)
    for (const [k, dx] of [[0.25, 2], [0.4, 16], [0.6, 4], [0.8, 22], [1, 8]]) c.lineTo(top.x + dx + (i === SAFE ? 34 : 0), top.y + (GROUND + 8 - top.y) * k);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(140,166,203,0.35)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const [u, a, b] of [[0.42, 0.3, 0.62], [0.62, 0.3, 0.58], [0.8, 0.36, 0.7], [0.94, 0.3, 0.55]]) {
      const x = s.x + s.len * u;
      const y = GROUND - (GROUND - top.y) * u;
      c.beginPath();
      c.moveTo(x, y + (GROUND - y) * a);
      c.quadraticCurveTo(x + 7, y + (GROUND - y) * (a + b) / 2, x - 5, y + (GROUND - y) * b);
      c.stroke();
    }
    // the fresh snow on it: it stays, or slides to the foot
    this.drawFresh(c, s, i === 0 ? down : 0);
    if (s.lip) this.drawLip(c, top, down);
    // firs on the gentle slope, where the snow has long been still
    if (i === SAFE) {
      for (const [u, dy, h] of [[1.12, 26, 74], [0.98, 16, 92], [0.8, 26, 66], [1.3, 44, 60]]) {
        const y = u < 1 ? GROUND - (GROUND - top.y) * u : top.y + (u - 1) * 60;
        drawFir(c, s.x + s.len * u, y + dy, h, { color: '#2d5a48', shade: '#224738', snowy: true });
      }
    }
    if (down > 0 && down < 1) this.drawPowder(c, s, down, !!s.lip);
  }

  /** The thick fresh snow of a slope, moved `down` its length. @private */
  drawFresh(/** @type {CanvasRenderingContext2D} */ c, /** @type {Slope} */ s, /** @type {number} */ down) {
    if (down >= 1) return;
    const top = topOf(s);
    const a = (s.deg * Math.PI) / 180;
    const long = Math.hypot(s.len, GROUND - top.y);
    c.save();
    c.translate(s.x, GROUND);
    c.rotate(-a);
    // (sliding, it breaks into slabs that tumble and spread)
    const slabs = down > 0 ? 5 : 1;
    const from = long * (0.13 - 0.1 * down);
    const span = long * 0.86;
    for (let k = 0; k < slabs; k++) {
      const x = Math.max(4, from + (span / slabs) * k - down * long * (0.35 + 0.6 * (k / slabs)));
      const w = (span / slabs) * (1 - down * 0.35) - (slabs > 1 ? 4 : 0);
      const h = 13 + down * 14 * (1 + Math.sin(k * 2.1) * 0.4);
      const hop = down * (1 - down) * 18 * Math.abs(Math.sin(k * 1.7 + down * 14));
      c.fillStyle = 'rgba(120,148,190,0.35)';
      c.beginPath();
      c.ellipse(x + w / 2, 4, w / 2, 7, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(x, 6 - hop);
      c.quadraticCurveTo(x - 4, -h - hop, x + Math.min(24, w * 0.3), -h - hop);
      c.quadraticCurveTo(x + w * 0.45, -h * 1.35 - hop, x + w * 0.7, -h - hop);
      c.quadraticCurveTo(x + w, -h * 0.9 - hop, x + w, 5 - hop);
      // the ragged lower edge
      for (let q = 5; q > 0; q--) c.quadraticCurveTo(x + (w * (q - 0.5)) / 5, 13 - hop - (q % 2) * 6, x + (w * (q - 1)) / 5, 6 - hop + (q % 2) * 3);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  /** The lip of snow that hangs over the slope from the wall behind it. @private */
  drawLip(/** @type {CanvasRenderingContext2D} */ c, /** @type {{x: number, y: number}} */ top, /** @type {number} */ down) {
    const y = top.y - WALL + 20;
    // the snow on top of the wall
    c.fillStyle = '#fbfdff';
    c.beginPath();
    c.moveTo(top.x - 2, y + 14);
    c.quadraticCurveTo(top.x + 30, y - 26, top.x + 92, y - 6);
    c.quadraticCurveTo(top.x + 130, y + 14, top.x + 172, y + 74);
    c.quadraticCurveTo(top.x + 120, y + 50, top.x + 96, y + 26);
    c.quadraticCurveTo(top.x + 60, y + 34, top.x + 34, y + 14);
    c.closePath();
    c.fill();
    if (down >= 0.98) return;
    c.save();
    c.translate(top.x + 12 - down * 90, y + down * (WALL + 6));
    c.rotate(-down * 0.9);
    c.globalAlpha *= 1 - down * 0.35;
    const g = c.createLinearGradient(0, -24, 0, 34);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#e3ecf8');
    g.addColorStop(1, '#a9bfdd');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(24, -16);
    c.quadraticCurveTo(-46, -34, -92, 6);
    c.quadraticCurveTo(-104, 24, -88, 32);
    c.quadraticCurveTo(-60, 12, -34, 20);
    c.quadraticCurveTo(-14, 30, 0, 44);
    c.closePath();
    c.fill();
    // icicles under it
    if (down === 0) {
      c.fillStyle = '#cfe2f6';
      for (const [x, y0, h] of [[-78, 24, 16], [-62, 16, 22], [-46, 15, 15], [-30, 19, 20]]) {
        c.beginPath();
        c.moveTo(x - 4, y0);
        c.lineTo(x + 4, y0);
        c.lineTo(x, y0 + h);
        c.closePath();
        c.fill();
      }
    }
    c.restore();
  }

  /** The cloud of powder over the moving snow. @private */
  drawPowder(/** @type {CanvasRenderingContext2D} */ c, /** @type {Slope} */ s, /** @type {number} */ down, /** @type {boolean} */ lip) {
    const top = topOf(s);
    const u = 0.95 - down * 0.95;
    const x = s.x + s.len * u;
    const y = GROUND - (GROUND - top.y) * u - (lip ? WALL * (1 - down) * 0.8 : 0);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4 + down * 5;
      const r = (12 + (k % 4) * 8) * (0.4 + down);
      c.fillStyle = `rgba(255,255,255,${0.75 * Math.sin(down * Math.PI)})`;
      fillCircle(c, x + Math.cos(a) * 36 * (0.4 + down) - 6, y - 14 + Math.sin(a) * 20, r);
    }
  }

  /** What came down, piled at the foot of its slope. @private */
  drawHeap(/** @type {CanvasRenderingContext2D} */ c, /** @type {Slope} */ s, /** @type {number} */ i) {
    const down = this.fallen(i);
    if (down < 0.75) return;
    const k = (down - 0.75) * 4;
    const x = s.x + s.len * 0.12;
    for (const [dx, r, col] of /** @type {Array<[number, number, string]>} */ ([[-46, 20, '#d5e0ef'], [34, 24, '#d5e0ef'], [-8, 30, '#eef4fc'], [70, 15, '#c8d6ea'], [-26, 24, '#ffffff'], [18, 26, '#ffffff'], [52, 17, '#f4f8fe']])) {
      c.fillStyle = col;
      fillCircle(c, x + dx, GROUND + 14 - r * 0.4 * k, r * k);
    }
  }

  /** The sign at a slope's foot: what its snow did. @private */
  drawSign(/** @type {CanvasRenderingContext2D} */ c, /** @type {Slope} */ s, /** @type {number} */ i) {
    const good = i === SAFE;
    const x = s.x + s.len * 0.56;
    const y = GROUND + (this.tall ? 24 : 52);
    this.font(c, 18, 800);
    const w = c.measureText(s.sign).width + this.px(48);
    const h = this.px(34);
    c.fillStyle = '#6d4423';
    c.fillRect(x - 4, y, 8, h / 2 + 26);
    fillRoundRect(c, x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8, 9, '#8a4b25');
    fillRoundRect(c, x - w / 2, y - h / 2, w, h, 6, '#fff8e6');
    const cx = x - w / 2 + this.px(19);
    const r = this.px(10);
    c.fillStyle = good ? '#2e9d57' : '#d32f2f';
    fillCircle(c, cx, y, r);
    c.strokeStyle = '#ffffff';
    c.lineWidth = r * 0.32;
    c.lineCap = 'round';
    c.beginPath();
    if (good) {
      c.moveTo(cx - r * 0.45, y + r * 0.02);
      c.lineTo(cx - r * 0.1, y + r * 0.4);
      c.lineTo(cx + r * 0.5, y - r * 0.38);
    } else {
      c.moveTo(cx - r * 0.4, y - r * 0.4);
      c.lineTo(cx + r * 0.4, y + r * 0.4);
      c.moveTo(cx + r * 0.4, y - r * 0.4);
      c.lineTo(cx - r * 0.4, y + r * 0.4);
    }
    c.stroke();
    c.fillStyle = '#3b2a18';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(s.sign, cx + r + this.px(7), y + this.px(1));
  }
}
