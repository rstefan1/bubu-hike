/**
 * @file Stop mission "Îmbrăcat în straturi" (Bușteni, by the cable car):
 * up on the plateau it is much colder and windier than in the town, so
 * Bubu dresses the hikers' way, in layers. On the bench by the station lie
 * her clothes; the child touches them in order and each goes on her:
 *
 *   1. the thin base layer, against the skin: it takes the sweat away;
 *   2. the fleece over it: it keeps the warmth in;
 *   3. the windproof jacket on top: it stops the wind and the snow;
 *   4. then, in any order, the hat, the gloves and the goggles.
 *
 * A garment out of order is a gentle mistake, and Bubu shows what would go
 * wrong (she would sweat under the jacket, the wind would blow through the
 * fleece), with the reason in one line. Beside her a small cut through the
 * layers fills in as she dresses, each layer with what it does.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { hatLook } from '../gear/gear.js';
import { drawBreath, drawSceneSnowfall, drawWinterLandscape } from '../gfx/winter-scenery.js';
import { drawWinterHat } from '../hiker/bubu-hiker.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** Bubu: where she stands (her centre) and her size. */
const BUBU = { x: 790, y: 455, s: 210 };
/** The cut through the layers (its top-left corner). */
const CUT = { x: 640, y: 170 };
/**
 * On a tall free screen (a phone held upright) the scene is laid out on
 * the height: the station and the rack lower down under a taller sky,
 * Bubu bigger under the rack, the cut beside her.
 */
const TALL = { h: 1500, dy: 120, k: 1.6, bubu: { x: 720, y: 1300, s: 300 }, cut: { x: 40, y: 1170 }, cutK: 1.5 };
/** The bench the clothes lie on. */
const BENCH = { x: 40, y: 470, w: 560 };

/**
 * @typedef {object} Garment
 * @property {string} id
 * @property {string} label
 * @property {number} step   which step it belongs to (0 base, 1 fleece, 2 jacket, 3 any accessory)
 * @property {number} x      where it lies on the bench (its centre)
 * @property {number} y
 */
/** @type {Garment[]} */
const CLOTHES = [
  { id: 'jacket', label: 'Geacă de vânt', step: 2, x: 110, y: 330 },
  { id: 'gloves', label: 'Mănuși', step: 3, x: 250, y: 330 },
  { id: 'base', label: 'Bluză subțire', step: 0, x: 390, y: 330 },
  { id: 'goggles', label: 'Ochelari', step: 3, x: 530, y: 330 },
  { id: 'fleece', label: 'Polar', step: 1, x: 245, y: 455 },
  { id: 'hat', label: 'Căciulă', step: 3, x: 515, y: 455 },
];
/** What Bubu asks for at each step. */
const ASK = [
  'Pe piele vine ceva subțire. Ce pun?',
  'Pielea stă uscată! Acum ceva gros și cald.',
  'Ce cald e! Acum ceva care oprește vântul.',
  'Nu mai trece vântul! Mai lipsesc trei: pentru cap, mâini și ochi.',
];
/** Why a garment does not come yet, at each step. */
const NOT_YET = [
  'Așa aș transpira. Pe piele vine ceva subțire.',
  'Mi-ar fi frig! Întâi ceva gros și cald.',
  'Vântul trece prin polar! Întâi haina de vânt.',
];
/** The colours of the layers on Bubu: base, fleece, jacket. */
const LAYER_COLOURS = [['#5aa9e6', '#3f86c0'], ['#f08a2c', '#c96a18'], ['#d8392b', '#a8261d']];
/** What each layer does, for the cut through the layers. */
const LAYER_WORDS = ['piele uscată', 'căldură', 'fără vânt'];

export class LayersMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {Set<string>} what she wears */
    this.worn = new Set();
    this.stepIndex = 0;
    /** @type {{id: string, t: number} | null} a garment flying from the bench to her */
    this.flying = null;
    /** @type {{kind: 'sweat' | 'wind', t: number} | null} what goes wrong, shown on her for a moment */
    this.trouble = null;
  }

  /**
   * @override
   * Chooses the wide or the tall layout, then fits the scene.
   */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    this.tall = (bottom - top) / (right - left) > 1.05;
    this.H = this.tall ? TALL.h : H;
    super.layout();
  }

  /** How far the station and the rack are moved down (tall layout). */
  get dy() {
    return this.tall ? TALL.dy : 0;
  }

  /** How much bigger the station and the rack are drawn (tall layout: across the whole width). */
  get gk() {
    return this.tall ? TALL.k : 1;
  }

  /** Where Bubu stands, and how big she is. */
  get bubu() {
    return this.tall ? TALL.bubu : BUBU;
  }

  begin() {
    this.say(ASK[0]);
    this.counter();
  }

  /** @private */
  counter() {
    this.ctx.hud.setCounter('🧣', this.worn.size, 6);
  }

  /** Where a garment lies in the scene. @private @param {Garment} g */
  place(g) {
    return { x: g.x * this.gk, y: g.y * this.gk + this.dy };
  }

  /** @override */
  guide() {
    if (this.flying) return null;
    return { id: `step${this.stepIndex}`, x: 320 * this.gk, y: 262 * this.gk + this.dy, text: 'Atinge o haină' };
  }

  /** @override */
  solution() {
    const g = CLOTHES.find(c => c.step === this.stepIndex && !this.worn.has(c.id));
    if (!g || this.flying) return null;
    const { x, y } = this.place(g);
    const r = 62 * this.gk;
    return { id: `step${this.stepIndex}`, x, y: y - r, text: 'Asta urmează', ring: { x, y, rx: r, ry: 52 * this.gk } };
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.flying) return;
    const m = this.px(10);
    const q = { x: p.x / this.gk, y: (p.y - this.dy) / this.gk };
    const g = CLOTHES.find(c => !this.worn.has(c.id) && Math.abs(q.x - c.x) < 62 + m && Math.abs(q.y - c.y) < 56 + m);
    if (!g) return;
    if (g.step === this.stepIndex || (g.step === 3 && this.stepIndex === 3)) {
      this.flying = { id: g.id, t: 0 };
      this.sound('whoosh');
      return;
    }
    this.mistakes += 1;
    this.oops();
    this.trouble = { kind: this.stepIndex === 0 ? 'sweat' : 'wind', t: 0 };
    this.sayAgain(NOT_YET[this.stepIndex]);
  }

  /** @param {number} dt */
  step(dt) {
    if (this.trouble && (this.trouble.t += dt) > 2.2) this.trouble = null;
    const f = this.flying;
    if (!f) return;
    f.t += dt * 1.8;
    if (f.t < 1) return;
    this.flying = null;
    this.worn.add(f.id);
    this.sound('collect');
    this.counter();
    const g = /** @type {Garment} */ (CLOTHES.find(c => c.id === f.id));
    if (g.step < 3) {
      this.stepIndex += 1;
      this.sayAgain(ASK[this.stepIndex]);
      return;
    }
    const left = CLOTHES.filter(c => c.step === 3 && !this.worn.has(c.id)).length;
    if (left) {
      this.sayAgain(left === 2 ? 'Bun! Încă două.' : 'Încă unul!');
      return;
    }
    this.stepIndex = 4;
    this.sayAgain('Gata, mi-e cald! Mergem la telecabină!');
    this.finishScene({
      doneText: 'Bubu e îmbrăcată pentru platou!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      // (the trail's gathering begins after this stop)
      result: 'Pe drum, adună bulgări pentru un om de zăpadă!',
      delay: 2.4,
    });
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
    const dy = this.dy;
    const gk = this.gk;
    drawWinterLandscape(c, { L, R, top: box.top, horizon: 250 * gk + dy, t, sun: [L + 200, box.top + 90], bottom });
    c.save();
    c.translate(0, dy);
    c.scale(gk, gk);
    this.drawStation(c);
    this.drawBench(c);
    // the clothes still on the bench
    for (const g of CLOTHES) {
      if (this.worn.has(g.id) || this.flying?.id === g.id) continue;
      this.drawGarment(c, g.id, g.x, g.y, 1);
      // (a name of two words stands on two lines)
      const lines = g.label.split(/ (?:(?=de )|(?=subțire))/);
      const h = this.px(20) / gk;
      this.font(c, 17 / gk, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = Math.max(...lines.map(l => c.measureText(l).width)) + this.px(12) / gk;
      fillRoundRect(c, g.x - w / 2, g.y + 42, w, h * lines.length + this.px(4) / gk, this.px(8) / gk, 'rgba(255,250,235,0.95)');
      c.fillStyle = '#2b3a2a';
      lines.forEach((l, i) => c.fillText(l, g.x, g.y + 42 + this.px(2) / gk + h * (i + 0.55)));
    }
    c.restore();
    this.drawBubuDressed(c);
    this.drawCut(c);
    // the garment flying to her
    const f = this.flying;
    if (f) {
      const g = /** @type {Garment} */ (CLOTHES.find(x => x.id === f.id));
      const k = Math.min(1, f.t);
      const e = k * k * (3 - 2 * k);
      const b = this.bubu;
      const gx = g.x * gk;
      const gy = g.y * gk + dy;
      this.drawGarment(c, g.id, gx + (b.x - gx) * e, gy + (b.y - 40 - gy) * e - Math.sin(e * Math.PI) * 80, gk * (1 - e * 0.4));
    }
    drawSceneSnowfall(c, L, R, box.top, bottom, t, 30);
  }

  /**
   * Sets a font of `size` CSS pixels, smaller if needed (down to two thirds) so
   * that `text` fits in `maxW` design units (phones held upright).
   * @private
   */
  fitFont(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ text, /** @type {number} */ maxW, /** @type {number} */ size) {
    this.font(c, size, 800);
    const w = c.measureText(text).width;
    if (w > maxW) this.font(c, Math.max(size * 0.64, (size * maxW) / w), 800);
  }

  /** The lower station of the cable car behind, a cabin waiting. @private @param {CanvasRenderingContext2D} c */
  drawStation(c) {
    // the cable rising to the right, a cabin on it
    c.strokeStyle = '#3b3f45';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(560, 120);
    c.lineTo(1300, -200);
    c.stroke();
    const cx = 760 + Math.sin(this.time * 0.6) * 2;
    c.beginPath();
    c.moveTo(cx, 34);
    c.lineTo(cx, 60);
    c.stroke();
    fillRoundRect(c, cx - 40, 60, 80, 54, 9, '#d8392b');
    c.fillStyle = '#bfe0f5';
    c.fillRect(cx - 32, 68, 64, 22);
    c.fillStyle = '#f7faff';
    c.fillRect(cx - 42, 56, 84, 6);
    // the building
    c.fillStyle = '#b8bcc2';
    c.fillRect(250, 130, 320, 140);
    c.fillStyle = '#a3a8af';
    c.fillRect(470, 130, 100, 140);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#7fa8c9';
      c.fillRect(270 + i * 72, 150, 44, 70);
    }
    c.fillStyle = '#58606b';
    c.beginPath();
    c.moveTo(236, 132);
    c.lineTo(236, 112);
    c.lineTo(590, 92);
    c.lineTo(590, 132);
    c.closePath();
    c.fill();
    c.fillStyle = '#f7faff';
    c.beginPath();
    c.moveTo(232, 112);
    c.lineTo(594, 90);
    c.lineTo(594, 100);
    c.lineTo(232, 122);
    c.closePath();
    c.fill();
    this.fitFont(c, 'TELECABINA', 146, 15);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const signW = c.measureText('TELECABINA').width + 16;
    fillRoundRect(c, 410 - signW / 2, 218, signW, 34, 6, '#2f5a99');
    c.fillStyle = '#ffffff';
    c.fillText('TELECABINA', 410, 236);
  }

  /** The wooden rack by the station, two shelves for the clothes. @private @param {CanvasRenderingContext2D} c */
  drawBench(c) {
    const { x, w } = BENCH;
    c.fillStyle = 'rgba(120,140,170,0.25)';
    c.beginPath();
    c.ellipse(x + w / 2, 600, w * 0.55, 16, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6d4c33';
    c.fillRect(x + 6, 280, 18, 320);
    c.fillRect(x + w - 24, 280, 18, 320);
    for (const y of [368, 493]) {
      fillRoundRect(c, x - 6, y, w + 12, 20, 5, '#9b6d48');
      c.fillStyle = 'rgba(0,0,0,0.15)';
      c.fillRect(x - 6, y + 14, w + 12, 6);
    }
    // the little roof of the rack, under snow
    fillRoundRect(c, x - 16, 268, w + 32, 18, 5, '#7a5338');
    c.fillStyle = '#f7faff';
    c.fillRect(x - 18, 262, w + 36, 9);
  }

  /**
   * One piece of clothing, about 110 wide, centred at x, y.
   * @private
   */
  drawGarment(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ id, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ k) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    /** a long-sleeved top: body and sleeves */
    const top = (/** @type {string} */ main, /** @type {string} */ shade, /** @type {boolean} */ long, /** @type {boolean} */ fluffy) => {
      c.fillStyle = main;
      c.beginPath();
      c.moveTo(-26, -34);
      c.lineTo(-48, -22);
      c.lineTo(long ? -56 : -48, long ? 20 : -2);
      c.lineTo(long ? -44 : -36, long ? 22 : 2);
      c.lineTo(-30, -6);
      c.lineTo(-30, 36);
      c.lineTo(30, 36);
      c.lineTo(30, -6);
      c.lineTo(long ? 44 : 36, long ? 22 : 2);
      c.lineTo(long ? 56 : 48, long ? 20 : -2);
      c.lineTo(48, -22);
      c.lineTo(26, -34);
      c.quadraticCurveTo(0, -24, -26, -34);
      c.closePath();
      c.fill();
      c.fillStyle = shade;
      c.fillRect(-30, 28, 60, 8);
      if (fluffy) {
        c.fillStyle = 'rgba(255,255,255,0.22)';
        for (let i = 0; i < 12; i++) {
          c.beginPath();
          c.arc(-22 + (i % 4) * 15, -14 + Math.floor(i / 4) * 16, 4, 0, Math.PI * 2);
          c.fill();
        }
      }
    };
    if (id === 'base') top('#5aa9e6', '#3f86c0', true, false);
    else if (id === 'fleece') top('#f08a2c', '#c96a18', true, true);
    else if (id === 'jacket') {
      top('#d8392b', '#a8261d', true, false);
      // the hood and the zip
      c.fillStyle = '#a8261d';
      c.beginPath();
      c.ellipse(0, -36, 22, 10, 0, Math.PI, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#f2c230';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, -26);
      c.lineTo(0, 36);
      c.stroke();
    } else if (id === 'hat') {
      c.translate(0, 46);
      drawWinterHat(c, 150, hatLook());
    } else if (id === 'gloves') {
      for (const s of [-1, 1]) {
        c.fillStyle = '#2f5a99';
        c.beginPath();
        c.ellipse(s * 22, 0, 18, 26, s * 0.15, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(s * 38, 4, 7, 12, s * 0.6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f2f2ee';
        c.fillRect(s * 22 - 16, 20, 32, 9);
      }
    } else if (id === 'goggles') {
      c.strokeStyle = '#3b3f45';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(-54, 0);
      c.lineTo(54, 0);
      c.stroke();
      fillRoundRect(c, -40, -18, 80, 36, 16, '#222831');
      const g = c.createLinearGradient(-34, -12, 34, 12);
      g.addColorStop(0, '#ffb74d');
      g.addColorStop(1, '#e65100');
      fillRoundRect(c, -34, -12, 68, 24, 12, g);
    }
    c.restore();
  }

  /**
   * Bubu and what she wears: each layer a little wider than the one under
   * it, round her sides below her face; the accessories on top.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawBubuDressed(c) {
    const { x, y, s } = this.bubu;
    const t = this.time;
    const tr = this.trouble;
    const shiver = tr?.kind === 'wind' ? Math.sin(t * 40) * 3 : 0;
    // her shadow on the snow
    c.fillStyle = 'rgba(120,140,170,0.3)';
    c.beginPath();
    c.ellipse(x, y + s * 0.48, s * 0.5, s * 0.08, 0, 0, Math.PI * 2);
    c.fill();
    drawBubu(c, x + shiver, y, s, Math.sin(t * 1.2) * 0.03);
    const layers = ['base', 'fleece', 'jacket'].filter(id => this.worn.has(id));
    layers.forEach((id, i) => {
      const k = ['base', 'fleece', 'jacket'].indexOf(id);
      const [main, shade] = LAYER_COLOURS[k];
      const grow = 1 + k * 0.05;
      c.save();
      c.translate(x + shiver, y);
      // the garment: her body's oval below the eyes, without her face
      c.beginPath();
      c.rect(-s, -s * 0.14, s * 2, s * 2);
      c.clip();
      c.beginPath();
      c.ellipse(0, s * 0.08, s * 0.53 * grow, s * 0.44 * grow, 0, 0, Math.PI * 2);
      c.moveTo(s * 0.33, s * 0.06);
      c.ellipse(0, s * 0.06, s * 0.33, s * 0.36, 0, 0, Math.PI * 2);
      c.fillStyle = main;
      c.fill('evenodd');
      c.restore();
      c.save();
      c.translate(x + shiver, y);
      c.fillStyle = shade;
      c.beginPath();
      c.ellipse(0, s * 0.42 * grow, s * 0.42 * grow, s * 0.07, 0, 0, Math.PI);
      c.fill();
      if (id === 'jacket') {
        c.strokeStyle = '#f2c230';
        c.lineWidth = s * 0.02;
        c.beginPath();
        c.moveTo(-s * 0.44, s * 0.0);
        c.lineTo(-s * 0.36, s * 0.3);
        c.moveTo(s * 0.44, s * 0.0);
        c.lineTo(s * 0.36, s * 0.3);
        c.stroke();
      }
      c.restore();
      void i;
    });
    c.save();
    c.translate(x + shiver, y);
    if (this.worn.has('gloves')) {
      for (const side of [-1, 1]) {
        c.fillStyle = '#2f5a99';
        c.beginPath();
        c.ellipse(side * s * 0.5, s * 0.3, s * 0.09, s * 0.11, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f2f2ee';
        c.fillRect(side * s * 0.5 - s * 0.08, s * 0.2, s * 0.16, s * 0.04);
      }
    }
    if (this.worn.has('goggles')) {
      c.strokeStyle = '#3b3f45';
      c.lineWidth = s * 0.03;
      c.beginPath();
      c.moveTo(-s * 0.42, -s * 0.12);
      c.lineTo(s * 0.42, -s * 0.12);
      c.stroke();
      fillRoundRect(c, -s * 0.24, -s * 0.2, s * 0.48, s * 0.17, s * 0.08, '#222831');
      fillRoundRect(c, -s * 0.21, -s * 0.18, s * 0.42, s * 0.13, s * 0.06, '#f08a2c');
    }
    if (this.worn.has('hat')) drawWinterHat(c, s);
    c.restore();
    // what goes wrong: drops of sweat, wind lines
    if (tr) {
      const a = Math.min(1, tr.t * 3) * Math.min(1, (2.2 - tr.t) * 2);
      c.save();
      c.globalAlpha *= a;
      if (tr.kind === 'sweat') {
        c.fillStyle = '#64b5f6';
        for (let i = 0; i < 4; i++) {
          const dx = x + (i - 1.5) * s * 0.28;
          const dy = y - s * 0.55 + ((tr.t * 60 + i * 20) % 50);
          c.beginPath();
          c.moveTo(dx, dy - 12);
          c.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 6);
          c.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 12);
          c.fill();
        }
      }
      if (tr.kind === 'wind') {
        c.strokeStyle = 'rgba(120,150,190,0.9)';
        c.lineWidth = 4;
        c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const wy = y - s * 0.3 + i * s * 0.25;
          const wx = x - s * 0.9 + ((tr.t * 300 + i * 70) % 120);
          c.beginPath();
          c.moveTo(wx, wy);
          c.quadraticCurveTo(wx + 60, wy - 14, wx + 120, wy);
          c.stroke();
        }
      }
      c.restore();
    }
    drawBreath(c, x + s * 0.18, y + s * 0.18, s * 0.25, t);
  }

  /** The cut through the layers, filling in as she dresses. @private @param {CanvasRenderingContext2D} c */
  drawCut(c) {
    const k0 = this.tall ? TALL.cutK : 1;
    c.save();
    if (this.tall) {
      c.translate(TALL.cut.x, TALL.cut.y);
      c.scale(k0, k0);
    }
    const { x, y } = this.tall ? { x: 0, y: 0 } : CUT;
    const bw = 34;
    const h = 120;
    fillRoundRect(c, x - 10, y - 30, 350, h + 44, 14, 'rgba(255,250,235,0.94)');
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#2b3a2a';
    this.fitFont(c, 'Straturile lui Bubu', 320, 17 / k0);
    c.fillText('Straturile lui Bubu', x + 4, y - 14);
    // the skin, then a band per layer
    c.fillStyle = '#f2c3a8';
    c.fillRect(x, y, 16, h);
    for (let k = 0; k < 3; k++) {
      const on = this.worn.has(['base', 'fleece', 'jacket'][k]);
      const bx = x + 20 + k * (bw + 4);
      if (on) c.fillStyle = LAYER_COLOURS[k][0];
      else {
        c.strokeStyle = '#b9b2a2';
        c.setLineDash([5, 4]);
        c.lineWidth = 2;
        c.strokeRect(bx, y, bw, h);
        c.setLineDash([]);
      }
      if (on) c.fillRect(bx, y, bw, h);
      c.fillStyle = on ? '#2b3a2a' : '#9a9384';
      this.fitFont(c, `1. ${LAYER_WORDS[0]}`, 196, 17 / k0);
      c.fillText(`${k + 1}. ${on ? LAYER_WORDS[k] : '…'}`, x + 140, y + 20 + k * 38);
    }
    c.restore();
  }
}
