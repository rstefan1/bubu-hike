/**
 * @file Stop mission "Fața din piatră" (Sfinxul, 2216 m): the Sphinx of the
 * Bucegi is a rock about 8 metres tall, carved by the wind like Babele. From
 * most places it is just a big lumpy rock; only from one side does its
 * outline look like a human head seen from the side: forehead, nose, lips,
 * chin. The child walks Bubu around it (dragging across the scene, or with
 * the two buttons) and watches the outline change, with a small map seen
 * from above showing where Bubu is; when the face appears, Bubu notices it,
 * and the child takes the photo. A photo of a plain rock is a gentle
 * mistake ("it does not look like a face from here yet: walk on").
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { drawStone } from '../gfx/scenery.js';
import { drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { drawMushroomRock } from '../world/biomes/winter.js';
import { choiceButton } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The rock: the middle of its foot, its half width and its height. */
const ROCK = { x: 470, y: 480, w: 200, h: 310 };
/** Where around the rock (0..1, a full circle) the face shows, and where Bubu starts. */
const FACE_AT = 0.6;
const START_AT = 0.15;
/** How near the face spot the photo must be taken (a share of the circle). */
const NEAR = 0.05;
/** How far one press of a button walks Bubu round (a share of the circle). */
const STEP = 0.05;
/** The small map seen from above: its middle and radius. */
const MAP = { x: 870, y: 130, r: 66 };
/** The map in the tall layout: up in the sky, within the narrow width. */
const MAP_TALL = { x: 680, y: -90, r: 66 };
/**
 * The outline of the rock, from the ground at the front round to the ground
 * at the back (u: across, −1..1, the face looks left; v: up, 0..1): as a
 * face in profile, and as the plain lumpy rock seen from elsewhere.
 */
const FACE = [
  [-0.55, 0], [-0.48, 0.12], [-0.7, 0.2], [-0.56, 0.29], [-0.74, 0.35], [-0.58, 0.42], [-1.0, 0.5],
  [-0.56, 0.61], [-0.72, 0.69], [-0.58, 0.79], [-0.4, 0.92], [-0.1, 1], [0.3, 0.97], [0.55, 0.85],
  [0.66, 0.6], [0.6, 0.35], [0.7, 0.1], [0.75, 0],
];
const LUMP = [
  [-0.72, 0], [-0.74, 0.12], [-0.7, 0.22], [-0.69, 0.3], [-0.67, 0.36], [-0.65, 0.42], [-0.63, 0.5],
  [-0.6, 0.6], [-0.56, 0.68], [-0.5, 0.78], [-0.38, 0.9], [-0.1, 0.98], [0.25, 0.96], [0.5, 0.86],
  [0.62, 0.62], [0.66, 0.36], [0.72, 0.12], [0.78, 0],
];
/** The rock's surface: how many flat faces round it and up it. */
const SIDES = 22;
const RINGS = 14;
/** The tall layout (a phone held upright): drawn bigger and lower. */
const TALL = { h: 1180, k: 1.3, x0: 90, dy: 280 };

/** The shortest way between two places on the circle. @param {number} a @param {number} b */
const around = (a, b) => {
  const d = (((a - b) % 1) + 1.5) % 1 - 0.5;
  return Math.abs(d);
};

/** A number 0..1, always the same for the same n. @param {number} n */
const hash = n => Math.abs((Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1);

export class SphinxMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Where Bubu is round the rock, and where she is walking to. */
    this.at = START_AT;
    this.to = START_AT;
    /** How far she has walked (for her steps), and whether the child has moved her yet. */
    this.walked = 0;
    this.moved = false;
    /** Has Bubu seen the face yet? */
    this.seen = false;
    this.flash = 0;
    /** Seconds since the photo (Infinity: not taken). */
    this.photoT = Infinity;
    /** @type {{x: number} | null} */
    this.last = null;
    /** The buttons: round to the left, to the right, the photo. @type {HTMLElement[]} */
    this.buttons = [];
  }

  /** @override */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** @override @param {number} n */
  px(n) {
    return super.px(n) / (this.tall ? TALL.k : 1);
  }

  /** How much the rock looks like a face now, 0..1. */
  get faceness() {
    const f = Math.max(0, 1 - around(this.at, FACE_AT) / 0.14);
    return f * f * (3 - 2 * f);
  }

  begin() {
    this.buttons = [
      choiceButton('La stânga', { icon: '⬅', onPick: () => this.walk(-1) }),
      choiceButton('La dreapta', { icon: '➡', onPick: () => this.walk(1) }),
      choiceButton('Fotografiază', { icon: '📸', onPick: () => this.shoot() }),
    ];
    this.say('Mergi în jurul stâncii. Vezi o față?', [el('div', { class: 'hike-choices' }, this.buttons)]);
  }

  /** Is the face seen well from here? @private */
  get facing() {
    return around(this.at, FACE_AT) <= NEAR;
  }

  /** @override */
  guide() {
    if (this.photoT < 3) return { id: 'walk' };
    if (this.facing) return { id: 'photo', nodes: [this.buttons[2]], always: true };
    // (in the scene's units, moved and scaled on a tall screen)
    const g = this.tall ? TALL : { k: 1, x0: 0, dy: 0 };
    return { id: 'walk', x: (ROCK.x - g.x0) * g.k, y: (ROCK.y - ROCK.h - 24) * g.k + g.dy, text: 'Trage stânca într-o parte', nodes: this.buttons.slice(0, 2) };
  }

  /** @override The shorter way round to the face. */
  solution() {
    if (this.facing) return null;
    const d = (((FACE_AT - this.at) % 1) + 1.5) % 1 - 0.5;
    return { id: 'walk', nodes: [this.buttons[d > 0 ? 1 : 0]] };
  }

  /** @private @param {number} d */
  walk(d) {
    if (this.locked || this.photoT < 3) return;
    this.to += d * STEP;
    this.moved = true;
    this.sound('snowStep');
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.locked) return;
    this.last = { x: p.x };
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.last || this.locked || this.photoT < 3) return;
    const dx = p.x - this.last.x;
    this.last = { x: p.x };
    // dragging the scene to the left walks Bubu round to the right, as if turning the rock
    this.to -= dx / 1500;
    if (Math.abs(dx) > 0.5) this.moved = true;
  }

  release() {
    this.last = null;
  }

  /** @private */
  shoot() {
    if (this.locked || this.photoT < 3) return;
    this.flash = 1;
    this.photoT = 0;
    this.sound('shutter');
    if (!this.facing) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain(this.faceness > 0.3
        ? 'Aproape! Mai fă un pas.'
        : 'De aici e doar o stâncă. Mai mergi!');
      return;
    }
    this.to = this.at = FACE_AT;
    this.sayAgain('Ce poză! El e Sfinxul din Bucegi.');
    this.finishScene({
      doneText: 'Ai fotografiat fața Sfinxului!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai găsit fața din prima!' : 'Ai găsit fața din piatră!',
      delay: 2.6,
    });
  }

  /** @param {number} dt */
  step(dt) {
    const before = this.at;
    this.at += (this.to - this.at) * Math.min(1, dt * 6);
    this.walked += Math.abs(this.at - before);
    if (this.walked > 0.01) this.moved = true;
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.photoT += dt;
    if (!this.seen && around(this.at, FACE_AT) < NEAR * 0.7) {
      this.seen = true;
      this.sound('sparkle');
      this.sayAgain('Uite: fruntea, nasul, bărbia! Fă poza!');
    }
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
    const bottom = Math.max(box.bottom, this.H) + 10;
    const g = this.tall ? TALL : { k: 1, x0: 0, dy: 0 };
    // the mountains behind turn as Bubu walks round the rock
    const turn = this.at * 2600;
    c.save();
    c.translate(-turn, 0);
    drawWinterLandscape(c, { L: L + turn, R: R + turn, top: box.top, horizon: 330 * g.k + g.dy, t, sun: null, forest: false, clouds: 0, bottom });
    c.restore();
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 16);
    c.save();
    c.translate(-g.x0 * g.k, g.dy);
    c.scale(g.k, g.k);
    // other carved rocks further off, passing as she walks
    for (const [k, dist] of [[0, 0.3], [1, 0.75], [2, 0.98]]) {
      const x = ((((dist - this.at) % 1) + 1) % 1) * 1800 - 400;
      drawMushroomRock(c, x, 352 + k * 5, 52 + k * 14, k ? 4 : -3);
    }
    this.drawRock(c, t);
    this.drawWind(c, t);
    // Bubu, looking at the rock, stepping as she walks
    const bob = Math.abs(Math.sin(this.walked * 90)) * 6;
    drawBubu(c, 165, 565 - bob, 96, Math.sin(this.walked * 90) * 0.06);
    c.save();
    c.translate(165, 565 - bob);
    drawWinterHat(c, 96);
    c.restore();
    this.drawMap(c);
    this.drawPhoto(c);
    c.restore();
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(L, box.top - 10, R - L, bottom - box.top + 20);
    }
  }

  /** The outline of the rock now, in the scene's units. @private */
  outline() {
    const f = this.faceness;
    const a = this.at * Math.PI * 2;
    // seen from elsewhere, the rock is wider or narrower, and its lumps move
    const sx = ROCK.w * (0.86 + 0.14 * Math.cos(a * 2)) ;
    return FACE.map(([fu, fv], i) => {
      const [lu, lv] = LUMP[i];
      const wob = (1 - f) * 0.05 * Math.sin(a * 3 + i * 1.7);
      const u = lu + (fu - lu) * f + wob;
      const v = lv + (fv - lv) * f;
      return [ROCK.x + u * sx, ROCK.y - v * ROCK.h];
    });
  }

  /** The outline, as the many short lines it is drawn with. @private @returns {Array<[number, number]>} */
  edge() {
    const pts = this.outline();
    /** @type {Array<[number, number]>} */
    const out = [[pts[0][0], pts[0][1]]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = out[out.length - 1];
      const [cx, cy] = pts[i];
      const ex = i === pts.length - 2 ? pts[i + 1][0] : (cx + pts[i + 1][0]) / 2;
      const ey = i === pts.length - 2 ? pts[i + 1][1] : (cy + pts[i + 1][1]) / 2;
      for (let k = 1; k <= 7; k++) {
        const u = k / 7;
        const v = 1 - u;
        // (a little rough, as stone is)
        const rough = k < 7 ? (hash(i * 9 + k) - 0.5) * 5 : 0;
        out.push([v * v * x0 + 2 * v * u * cx + u * u * ex + rough, v * v * y0 + 2 * v * u * cy + u * u * ey]);
      }
    }
    return out;
  }

  /** The Sphinx on the snow: its long shadow, the rock, the drift at its foot. @private */
  drawRock(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    const shade = c.createLinearGradient(ROCK.x, 0, ROCK.x + ROCK.w * 2.5, 0);
    shade.addColorStop(0, 'rgba(104,128,168,0.5)');
    shade.addColorStop(1, 'rgba(104,128,168,0)');
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(ROCK.x - ROCK.w * 0.6, ROCK.y - 4);
    c.quadraticCurveTo(ROCK.x + ROCK.w * 1.2, ROCK.y - 26, ROCK.x + ROCK.w * 2.5, ROCK.y + 2);
    c.quadraticCurveTo(ROCK.x + ROCK.w * 1.6, ROCK.y + 46, ROCK.x - ROCK.w * 0.3, ROCK.y + 26);
    c.fill();
    this.drawBody(c);
    // once seen, a soft glow along the profile
    if (this.seen) {
      const e = this.edge();
      c.strokeStyle = `rgba(255,207,63,${0.75 * this.faceness * (0.6 + 0.4 * Math.sin(t * 3))})`;
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      for (const [x, y] of e.slice(8, 70)) c.lineTo(x - 3, y);
      c.stroke();
    }
    // the snow blown against its foot, and stones fallen from it
    c.fillStyle = '#c6d3e6';
    c.beginPath();
    c.ellipse(ROCK.x + 14, ROCK.y + 12, ROCK.w * 1.02, 24, 0, Math.PI, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f7faff';
    c.beginPath();
    c.moveTo(ROCK.x - ROCK.w * 1.15, ROCK.y + 14);
    c.bezierCurveTo(ROCK.x - ROCK.w * 0.8, ROCK.y - 24, ROCK.x - ROCK.w * 0.4, ROCK.y - 12, ROCK.x - 20, ROCK.y - 4);
    c.bezierCurveTo(ROCK.x + ROCK.w * 0.4, ROCK.y + 6, ROCK.x + ROCK.w * 0.7, ROCK.y - 12, ROCK.x + ROCK.w * 1.1, ROCK.y + 14);
    c.closePath();
    c.fill();
    for (const [dx, dy, w] of [[-236, 22, 40], [-196, 34, 24], [212, 26, 46], [262, 34, 22]]) {
      drawStone(c, ROCK.x + dx, ROCK.y + dy, w, w * 0.6, { tone: 'grey' });
      c.fillStyle = '#f7faff';
      c.beginPath();
      c.ellipse(ROCK.x + dx, ROCK.y + dy - w * 0.52, w * 0.36, w * 0.13, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  /**
   * The rock itself: many flat faces round it, turning with the walk, the
   * light always from the left; the beds it was laid down in, snow on its
   * ledges and top; from the right place, the hollows of a face.
   * @private @param {CanvasRenderingContext2D} c
   */
  drawBody(c) {
    const e = this.edge();
    /** the rock's left and right side at a height */
    const sides = (/** @type {number} */ y) => {
      let a = Infinity;
      let b = -Infinity;
      for (let i = 1; i < e.length; i++) {
        const [x0, y0] = e[i - 1];
        const [x1, y1] = e[i];
        if ((y0 - y) * (y1 - y) > 0 || y0 === y1) continue;
        const x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
        a = Math.min(a, x);
        b = Math.max(b, x);
      }
      return a < b ? [a, b] : [ROCK.x - 40, ROCK.x + 40];
    };
    c.save();
    c.beginPath();
    for (const [x, y] of e) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = '#7d7468';
    c.fill();
    c.clip();
    const turn = this.at * Math.PI * 2;
    const high = ROCK.h * 1.02;
    const rows = Array.from({ length: RINGS + 1 }, (_, i) => {
      const y = ROCK.y - (high * i) / RINGS;
      return { y, s: sides(Math.min(ROCK.y - 1, Math.max(ROCK.y - ROCK.h * 0.95, y))) };
    });
    /** a corner of the rock's faces: the j-th round it, the i-th up it; its angle as seen from here */
    const corner = (/** @type {number} */ i, /** @type {number} */ j) => {
      const n = ((j % SIDES) + SIDES) % SIDES;
      const a = ((n + (hash(n * 7 + i * 31) - 0.5) * 0.8) / SIDES) * Math.PI * 2 - turn;
      const front = Math.atan2(Math.sin(a), Math.cos(a));
      const [l, r] = rows[i].s;
      const y = rows[i].y + (hash(n * 13 + i * 5) - 0.5) * 9;
      const q = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, front));
      return { x: (l + r) / 2 + Math.sin(q) * ((r - l) / 2 + 6), y, front };
    };
    c.lineJoin = 'round';
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < SIDES; j++) {
        const p = [corner(i, j), corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j)];
        if (p.every(q => Math.abs(q.front) > Math.PI / 2)) continue;
        if (Math.max(...p.map(q => q.front)) - Math.min(...p.map(q => q.front)) > Math.PI) continue;
        const a = (p[0].front + p[1].front) / 2;
        const light = 0.44 + 0.34 * Math.cos(a + 0.9) + (hash(i * 17 + j * 3) - 0.5) * 0.3 + (hash(i + 40) - 0.5) * 0.16 + i * 0.008;
        const k = Math.max(0, Math.min(1, light));
        c.fillStyle = c.strokeStyle = `rgb(${Math.round(78 + 122 * k)},${Math.round(72 + 112 * k)},${Math.round(70 + 92 * k)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        for (const q of p) c.lineTo(q.x, q.y);
        c.closePath();
        c.fill();
        c.stroke();
      }
    }
    // the beds of the rock: a dark groove, a lit lip under it, here and there snow
    for (const i of [3, 6, 8, 11]) {
      const y = rows[i].y;
      const [l, r] = rows[i].s;
      const line = (/** @type {number} */ x) => y + 4 * Math.sin(x / 34 + i + turn) + 3 * Math.sin(x / 13 + i * 2);
      for (const [colour, off, wd] of /** @type {Array<[string, number, number]>} */ ([['rgba(48,42,44,0.45)', 0, 4], ['rgba(255,240,214,0.28)', 4, 2.5]])) {
        c.strokeStyle = colour;
        c.lineWidth = wd;
        c.beginPath();
        for (let x = l - 6; x <= r + 6; x += 9) c.lineTo(x, line(x) + off);
        c.stroke();
      }
      c.fillStyle = '#f4f8ff';
      for (let j = 0; j < SIDES; j++) {
        if (hash(j * 5 + i * 3) < 0.62) continue;
        const a = (j / SIDES) * Math.PI * 2 - turn;
        if (Math.cos(a) < 0.15) continue;
        const x = (l + r) / 2 + Math.sin(a) * (r - l) * 0.5;
        const w = (16 + hash(j + i) * 22) * Math.cos(a);
        c.beginPath();
        c.moveTo(x - w, line(x - w) + 1);
        c.quadraticCurveTo(x - w * 0.2, line(x) - 10, x + w, line(x + w) + 1);
        c.closePath();
        c.fill();
      }
    }
    // the face, from the right place: the hollow of the eye, the nostril, the mouth, the jaw
    const f = this.faceness;
    if (f > 0) {
      const p = this.outline();
      c.save();
      c.globalAlpha *= f;
      c.fillStyle = 'rgba(44,36,38,0.62)';
      c.beginPath();
      c.moveTo(p[7][0] + 16, p[7][1] - 12);
      c.quadraticCurveTo(p[7][0] + 48, p[7][1] - 24, p[7][0] + 84, p[7][1] - 4);
      c.quadraticCurveTo(p[7][0] + 48, p[7][1] + 16, p[7][0] + 20, p[7][1] + 6);
      c.fill();
      c.beginPath();
      c.ellipse(p[6][0] + 58, p[6][1] + 14, 13, 6, 0.3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(44,36,38,0.6)';
      c.lineCap = 'round';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(p[4][0] + 6, p[4][1] + 2);
      c.quadraticCurveTo(p[4][0] + 44, p[4][1] - 4, p[4][0] + 78, p[4][1] + 8);
      c.stroke();
      // the light on the brow and the cheek
      c.fillStyle = 'rgba(255,240,214,0.2)';
      c.beginPath();
      c.ellipse(p[8][0] + 60, p[8][1] - 18, 54, 14, -0.15, 0, Math.PI * 2);
      c.ellipse(p[6][0] + 124, p[6][1] + 22, 38, 24, 0.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
    // the snow lying on its top
    const top = e.filter(([, y]) => y < ROCK.y - ROCK.h * 0.86);
    if (top.length < 3) return;
    c.fillStyle = '#f7faff';
    c.beginPath();
    top.forEach(([x, y], i) => c.lineTo(x, y - 12 * Math.sin((Math.PI * i) / (top.length - 1)) ** 0.5));
    for (let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0], top[i][1] + (3 + 12 * hash(i + 3)) * Math.sin((Math.PI * i) / (top.length - 1)));
    c.closePath();
    c.fill();
  }

  /** The wind that carved it: thin streaks of snow blown along the ground. @private */
  drawWind(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t) {
    c.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const u = (t * (0.1 + 0.05 * hash(k)) + hash(k + 9)) % 1;
      const x = -200 + u * 1500;
      const y = 470 + ((k * 0.618) % 1) * 130;
      c.strokeStyle = `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`;
      c.lineWidth = 2 + 2 * hash(k + 4);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 40, y - 9, x + 80, y + 7, x + 130, y - 4);
      c.stroke();
    }
  }

  /** The small map seen from above: the rock, the path round it, Bubu on it. @private @param {CanvasRenderingContext2D} c */
  drawMap(c) {
    const { x, y, r } = this.tall ? MAP_TALL : MAP;
    fillRoundRect(c, x - r - 22, y - r - 40, (r + 22) * 2, (r + 22) * 2 + 30, 16, 'rgba(251,244,226,0.95)');
    this.font(c, 16, 800);
    c.fillStyle = '#4a3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('De sus', x, y - r - 18);
    c.strokeStyle = 'rgba(110,100,85,0.5)';
    c.setLineDash([5, 6]);
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, r * 0.72, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#958b7f';
    c.beginPath();
    c.ellipse(x, y, r * 0.3, r * 0.22, 0.4, 0, Math.PI * 2);
    c.fill();
    // Bubu's place on the path (0: in front, below on the map)
    const a = Math.PI / 2 - this.at * Math.PI * 2;
    const bx = x + Math.cos(a) * r * 0.72;
    const by = y + Math.sin(a) * r * 0.72;
    drawBubu(c, bx, by, 26);
  }

  /** The photo, shown for a moment after it is taken. @private @param {CanvasRenderingContext2D} c */
  drawPhoto(c) {
    if (this.photoT > 2.6) return;
    const k = Math.min(1, this.photoT * 3);
    const w = 300;
    const h = 250;
    const x = ROCK.x - w / 2 + 40;
    const y = 60;
    c.save();
    c.globalAlpha = k;
    c.translate(x + w / 2, y + h / 2);
    c.rotate(0.05);
    fillRoundRect(c, -w / 2, -h / 2, w, h, 8, '#ffffff');
    c.fillStyle = '#c5d8ec';
    c.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 70);
    // the rock in small, on its snow
    c.save();
    c.beginPath();
    c.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 70);
    c.clip();
    c.fillStyle = '#eef3fa';
    c.fillRect(-w / 2, -h / 2 + h - 86, w, 40);
    c.translate(0, -h / 2 + 14 + (h - 70) - 14);
    c.scale(0.5, 0.5);
    c.translate(-ROCK.x + 10, -ROCK.y);
    this.drawBody(c);
    c.restore();
    this.font(c, 17, 800);
    c.fillStyle = '#2b3a2a';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(this.facing ? 'Sfinxul' : 'O stâncă…', 0, h / 2 - 28);
    c.restore();
  }
}
