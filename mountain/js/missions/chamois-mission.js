/**
 * @file Stop mission "Capra neagră" (Vârful Cârja): on the crags below the
 * summit live chamois. They are shy: walking up to them would send them
 * running, so Bubu watches them from where she is, through the zoom of her
 * camera. The child moves the camera's round lens over the crags (touch or
 * drag; with a mouse, a click or a drag with the button down): what is
 * under the lens is seen magnified, and the chamois, tiny
 * without it, show plainly. With one in the lens, "Fotografiază" takes its
 * picture. Three chamois hide on the ledges.
 *
 * A photo with no chamois in the lens is a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawChamois } from '../gfx/mountain-animals.js';
import { choiceButton } from './kit/choices.js';
import { drawCrest, drawDriftingClouds, drawDwarfPine, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSun } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** How much the lens magnifies, and its radius. */
const ZOOM = 2.8;
const LENS = 120;
/** The lens never gets smaller than this on screen (CSS px). */
const LENS_MIN_PX = 64;
/** The chamois on their ledges: where, and how big (far away: small). */
const CHAMOIS = [
  { x: 170, y: 306, size: 26, flip: false },
  { x: 560, y: 240, size: 22, flip: true },
  { x: 830, y: 366, size: 28, flip: false },
];

export class ChamoisMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.lens = { x: 420, y: 330 };
    /** @type {Set<number>} the chamois photographed */
    this.taken = new Set();
    this.flash = 0;
    this.dragging = false;
  }

  begin() {
    const shoot = choiceButton('Fotografiază', { icon: '📸', onPick: () => this.shoot() });
    this.shootButton = shoot;
    this.say('Mută lupa pe stânci și caută o capră neagră.', [el('div', { class: 'hike-choices' }, [shoot])]);
    this.ctx.hud.setCounter('📷', 0, CHAMOIS.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    this.dragging = true;
    this.moveLens(p);
  }

  /**
   * The lens follows a finger, or the mouse, only while it presses: on a
   * laptop the mouse goes down to the "Fotografiază" button afterwards, and
   * a lens following it would leave the chamois just before the photo.
   * @param {{x: number, y: number}} p
   */
  drag(p) {
    if (this.dragging) this.moveLens(p);
  }

  release() {
    this.dragging = false;
  }

  /** @override First the lens over a chamois, then the photo. */
  guide() {
    const id = `chamois${this.taken.size}`;
    if (this.inLens() >= 0) return { id, nodes: [this.shootButton], always: true };
    return { id, x: this.lens.x, y: this.lens.y - this.lensR - 10, text: 'Trage lupa pe stânci' };
  }

  /** @override The nearest chamois left. */
  solution() {
    const id = `chamois${this.taken.size}`;
    if (this.inLens() >= 0) return this.guide();
    const far = (/** @type {typeof CHAMOIS[number]} */ ch) => Math.hypot(ch.x - this.lens.x, ch.y - this.lens.y);
    const ch = CHAMOIS.filter((_, i) => !this.taken.has(i)).sort((a, b) => far(a) - far(b))[0];
    return ch ? { id, x: ch.x, y: ch.y - 60, text: 'Mută lupa aici', ring: { x: ch.x, y: ch.y - ch.size / 2, rx: 44 } } : null;
  }

  /** The lens radius in design units. */
  get lensR() {
    return Math.max(LENS, this.px(LENS_MIN_PX));
  }

  /** @private @param {{x: number, y: number}} p */
  moveLens(p) {
    const before = this.inLens();
    this.lens = { x: Math.max(0, Math.min(W, p.x)), y: Math.max(0, Math.min(H, p.y)) };
    if (before < 0 && this.inLens() >= 0) this.sayAgain('Uite una! Fă-i o poză.');
  }

  /** The chamois in the lens now (not yet photographed), or −1. */
  inLens() {
    return CHAMOIS.findIndex((ch, i) => !this.taken.has(i) && Math.hypot(ch.x - this.lens.x, ch.y - ch.size * 0.5 - this.lens.y) < this.lensR / ZOOM + 18);
  }

  /** @private */
  shoot() {
    if (this.locked) return;
    this.flash = 1;
    this.sound('shutter');
    const i = this.inLens();
    if (i < 0) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('În poză sunt doar pietre. Caută o capră neagră!');
      return;
    }
    this.taken.add(i);
    this.ctx.hud.setCounter('📷', this.taken.size, CHAMOIS.length);
    if (this.taken.size < CHAMOIS.length) {
      this.sayAgain(['', 'Prima capră neagră! Mai sunt două pe stânci.', 'Încă una! Mai e una ascunsă.'][this.taken.size]);
      return;
    }
    this.sayAgain('Le-am fotografiat pe toate, fără să le speriem!');
    this.finishScene({
      doneText: 'Trei capre negre, fotografiate de departe!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Fiecare poză a prins câte o capră neagră!' : 'Ai fotografiat toate caprele negre!',
      delay: 1.8,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#6fa04c';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    this.drawCrags(c);
    // the lens: the same crags, magnified round its middle
    const { x, y } = this.lens;
    const LENS = this.lensR;
    c.save();
    c.beginPath();
    c.arc(x, y, LENS, 0, Math.PI * 2);
    c.clip();
    c.translate(x, y);
    c.scale(ZOOM, ZOOM);
    c.translate(-x, -y);
    this.drawCrags(c);
    c.restore();
    // the rim of the lens: black metal with a bright edge and a glint on the glass
    c.strokeStyle = '#1f2329';
    c.lineWidth = 16;
    c.beginPath();
    c.arc(x, y, LENS + 2, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#6b737c';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, LENS + 9, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(x, y, LENS - 12, Math.PI * 1.1, Math.PI * 1.4);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 16, y);
    c.lineTo(x + 16, y);
    c.moveTo(x, y - 16);
    c.lineTo(x, y + 16);
    c.stroke();
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash * 0.8})`;
      c.beginPath();
      c.arc(x, y, LENS, 0, Math.PI * 2);
      c.fill();
    }
  }

  /**
   * The crags under Cârja, with the chamois on their ledges.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  drawCrags(c) {
    const t = this.time;
    // the sky, clouds drifting, an eagle soaring high
    drawSky(c, -3000, 4000, -400, 300, 'day');
    drawSun(c, 140, 40, 30);
    drawDriftingClouds(c, -800, 1800, -300, t, { count: 6, band: 160 });
    const ex = 500 + Math.cos(t * 0.3) * 260;
    const ey = 30 + Math.sin(t * 0.6) * 20;
    c.fillStyle = '#3a2e24';
    c.beginPath();
    c.moveTo(ex - 34, ey - 4 + Math.sin(t * 2) * 3);
    c.quadraticCurveTo(ex - 14, ey - 10, ex, ey);
    c.quadraticCurveTo(ex + 14, ey - 10, ex + 34, ey - 4 + Math.sin(t * 2) * 3);
    c.quadraticCurveTo(ex + 12, ey + 2, ex, ey + 6);
    c.quadraticCurveTo(ex - 12, ey + 2, ex - 34, ey - 4 + Math.sin(t * 2) * 3);
    c.fill();
    // the far ridge, snowy, in the haze
    drawCrest(c, -3000, 4000, 300, 220, { seed: 13, snow: true, step: 200, lit: '#c7d2de', shade: '#a6b4c4' });
    drawHaze(c, -3000, 4000, 80, 300);
    // the near crags: granite, lit from the left, cut by ledges and fissures
    const crag = [[-3000, 560], [-600, 500], [-100, 330], [120, 260], [260, 300], [420, 230], [600, 180], [720, 260], [880, 340], [1100, 300], [1600, 500], [4000, 560]];
    const rock = c.createLinearGradient(0, 180, 0, 560);
    rock.addColorStop(0, '#a7adb3');
    rock.addColorStop(0.5, '#868d94');
    rock.addColorStop(1, '#646b72');
    c.fillStyle = rock;
    c.beginPath();
    c.moveTo(-3000, 3000);
    for (const [x, y] of crag) c.lineTo(x, y);
    c.lineTo(4000, 3000);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    // big slabs of granite: lighter faces turned to the sun, darker in shade
    for (let k = 1; k < crag.length - 2; k++) {
      const [x0, y0] = crag[k];
      const [x1, y1] = crag[k + 1];
      c.fillStyle = y1 < y0 ? 'rgba(255,250,235,0.18)' : 'rgba(20,25,35,0.16)';
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.lineTo(x1 - 30, 560);
      c.lineTo(x0 - 40, 560);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = 'rgba(50,55,60,0.5)';
    c.lineWidth = 3;
    c.beginPath();
    for (const [x0, y0, x1, y1] of [[120, 262, 220, 330], [420, 232, 380, 330], [600, 182, 650, 300], [880, 342, 820, 430], [260, 300, 300, 420], [-60, 360, 20, 480], [1000, 330, 980, 470], [500, 300, 540, 440]]) {
      c.moveTo(x0, y0);
      c.lineTo((x0 + x1) / 2 + 8, (y0 + y1) / 2);
      c.lineTo(x1, y1);
    }
    c.stroke();
    // patches of snow in the shaded gullies, tufts of grass on the steps
    c.fillStyle = 'rgba(245,250,255,0.7)';
    for (const [x, y, w] of [[650, 230, 18], [300, 330, 12], [930, 370, 15]]) {
      c.beginPath();
      c.ellipse(x, y, w, w * 0.35, 0.4, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // the ledges the chamois stand on (lighter, with grass)
    for (const ch of CHAMOIS) {
      fillRoundRect(c, ch.x - 36, ch.y - 3, 72, 9, 4, '#b5bbc0');
      c.fillStyle = '#7aa556';
      c.beginPath();
      c.ellipse(ch.x - 22, ch.y - 1, 12, 4, 0, Math.PI, 0);
      c.ellipse(ch.x + 26, ch.y - 1, 9, 3, 0, Math.PI, 0);
      c.fill();
    }
    // the meadow at the foot, dwarf pines and flowers
    drawMeadow(c, -3000, 4000, x => 520 + 6 * Math.sin(x / 70), { colours: ['#8fc062', '#74a84f', '#4f8a38'], bottom: 900 });
    for (let i = -8; i < 26; i++) drawDwarfPine(c, i * 70 + ((i * 37) % 30), 540 + (i % 3) * 8, 0.6 + (i % 4) * 0.12);
    drawMeadowLife(c, -400, 1400, 560, 700, t, { count: 40 });
    for (const [i, ch] of CHAMOIS.entries()) {
      drawChamois(c, ch.x, ch.y, ch.size, { flip: ch.flip, t: this.time + i });
      if (this.taken.has(i)) {
        c.fillStyle = '#2e9d57';
        fillCircle(c, ch.x + ch.size * 0.6, ch.y - ch.size * 1.2, 5);
      }
    }
  }
}
