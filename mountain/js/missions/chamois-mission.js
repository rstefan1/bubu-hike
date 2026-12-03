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

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawChamois } from '../gfx/mountain-animals.js';
import { choiceButton } from './kit/choices.js';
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
  { x: 170, y: 250, size: 26, flip: false },
  { x: 600, y: 170, size: 22, flip: true },
  { x: 830, y: 330, size: 28, flip: false },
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
    shoot.classList.add('is-picked');
    this.say('Atinge stâncile ca să muți lupa peste o capră neagră, apoi apasă „Fotografiază”.', [el('div', { class: 'hike-choices' }, [shoot])]);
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

  /** The lens radius in design units. */
  get lensR() {
    return Math.max(LENS, this.px(LENS_MIN_PX));
  }

  /** @private @param {{x: number, y: number}} p */
  moveLens(p) {
    this.lens = { x: Math.max(0, Math.min(W, p.x)), y: Math.max(0, Math.min(H, p.y)) };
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
      this.sayAgain('În poză sunt doar pietre. Mută lupa peste o capră neagră.');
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
    c.fillStyle = '#8cc3ea';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
    const v = this.view;
    const foot = v.y + 520 * v.k;
    c.fillStyle = '#7a8f6a';
    c.fillRect(r.left, foot, r.right - r.left, r.bottom - foot);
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
    c.strokeStyle = '#1f2329';
    c.lineWidth = 14;
    c.beginPath();
    c.arc(x, y, LENS, 0, Math.PI * 2);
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
    c.fillStyle = '#8cc3ea';
    c.fillRect(-3000, -3000, W + 6000, H + 6000);
    // the far ridge
    c.fillStyle = '#9aa7b0';
    c.beginPath();
    c.moveTo(-3000, 300);
    c.lineTo(-600, 260);
    c.lineTo(80, 120);
    c.lineTo(300, 170);
    c.lineTo(560, 60);
    c.lineTo(780, 150);
    c.lineTo(1100, 90);
    c.lineTo(1600, 260);
    c.lineTo(4000, 300);
    c.lineTo(4000, 3000);
    c.lineTo(-3000, 3000);
    c.closePath();
    c.fill();
    // the near crags: grey granite with ledges
    c.fillStyle = '#7d848b';
    c.beginPath();
    c.moveTo(-3000, 560);
    c.lineTo(-600, 500);
    c.lineTo(-100, 330);
    c.lineTo(120, 260);
    c.lineTo(260, 300);
    c.lineTo(420, 230);
    c.lineTo(600, 180);
    c.lineTo(720, 260);
    c.lineTo(880, 340);
    c.lineTo(1100, 300);
    c.lineTo(1600, 500);
    c.lineTo(4000, 560);
    c.lineTo(4000, 3000);
    c.lineTo(-3000, 3000);
    c.closePath();
    c.fill();
    c.strokeStyle = '#626970';
    c.lineWidth = 3;
    c.beginPath();
    for (const [x0, y0, x1, y1] of [[120, 262, 220, 330], [420, 232, 380, 330], [600, 182, 650, 300], [880, 342, 820, 430], [260, 300, 300, 420]]) {
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
    }
    c.stroke();
    // the ledges the chamois stand on (lighter), grass and dwarf pine low down
    c.fillStyle = '#a3a9ae';
    for (const ch of CHAMOIS) c.fillRect(ch.x - 30, ch.y - 2, 60, 6);
    c.fillStyle = '#6f9a50';
    c.fillRect(-3000, 520, W + 6000, 3000);
    c.fillStyle = '#3f6e35';
    for (let i = 0; i < 140; i++) fillCircle(c, -3000 + i * 50, 522 + (i % 3) * 6, 26);
    for (const [i, ch] of CHAMOIS.entries()) {
      drawChamois(c, ch.x, ch.y, ch.size, { flip: ch.flip, t: this.time + i });
      if (this.taken.has(i)) {
        c.fillStyle = '#2e9d57';
        fillCircle(c, ch.x + ch.size * 0.6, ch.y - ch.size * 1.2, 5);
      }
    }
  }
}
