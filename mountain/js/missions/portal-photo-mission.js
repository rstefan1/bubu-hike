/**
 * @file Stop mission "Fotografia portalului" (the balconies of Cetățile
 * Ponorului): from the viewpoint, the child photographs the huge portal of
 * the cave. The camera starts zoomed in, so only white rock fills the
 * viewfinder; the child zooms out ("Depărtează") until the whole portal
 * fits in the photo, then takes it. A hiker at the foot of the portal,
 * no bigger than an ant, shows how big it is.
 *
 * A photo that cuts the portal is a gentle mistake (the photo comes out,
 * and Bubu says what is missing); zooming out more than needed still gives
 * a good photo, only a smaller portal.
 *
 * Configuration (besides id/title/text): fact.
 */

import { approach } from '../../../shared/js/core/math.js';
import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { el } from '../../../shared/js/ui/dom.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { LIMESTONE } from '../world/biomes/summer.js';
import { choiceButton } from './kit/choices.js';
import { drawTinySpruce } from './drop-path-mission.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 640;
/** The viewfinder, in design units. */
const FRAME = { x: 40, y: 30, w: 920, h: 580 };
/** The zoom steps of the camera (scale of the picture); the first ones cut the portal. */
const ZOOMS = [2.4, 1.7, 1.2, 0.74, 0.55];
/** What must be in the photo: the portal with its rim, in picture units around its middle. */
const PORTAL_BOX = { left: -270, right: 270, top: -390, bottom: 350 };
/** Seconds the photo stays shown. */
const SHOW = 2.2;

export class PortalPhotoMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.level = 0;
    this.scale = ZOOMS[0];
    this.flash = 0;
    /** Seconds since the last photo (Infinity: none shown). */
    this.photoT = Infinity;
    /** @type {HTMLButtonElement[]} */
    this.buttons = [];
  }

  begin() {
    const out = choiceButton('Depărtează', { icon: '➖', onPick: () => this.zoom(1) });
    const zin = choiceButton('Apropie', { icon: '➕', onPick: () => this.zoom(-1) });
    const shoot = choiceButton('Fotografiază', { icon: '📸', onPick: () => this.shoot() });
    shoot.classList.add('is-picked');
    this.buttons = [zin, out, shoot];
    this.say('Văd numai piatră! Depărtează imaginea până încape tot portalul.', [el('div', { class: 'hike-choices' }, this.buttons)]);
  }

  /** Does the whole portal fit in the viewfinder at a zoom? @param {number} s */
  fits(s) {
    return (PORTAL_BOX.right - PORTAL_BOX.left) * s <= FRAME.w && (PORTAL_BOX.bottom - PORTAL_BOX.top) * s <= FRAME.h;
  }

  /**
   * @private
   * @param {number} d  +1 out, −1 in
   */
  zoom(d) {
    if (this.locked || this.photoT < SHOW) return;
    const next = Math.max(0, Math.min(ZOOMS.length - 1, this.level + d));
    if (next === this.level) return;
    this.level = next;
    this.sound('tock');
    this.buttons[0].disabled = next === 0;
    this.buttons[1].disabled = next === ZOOMS.length - 1;
    this.sayAgain(this.fits(ZOOMS[next]) ? 'Acum se vede tot portalul. Fă poza!' : 'Încă nu încape tot portalul.');
  }

  /** @private */
  shoot() {
    if (this.locked || this.photoT < SHOW) return;
    this.flash = 1;
    this.photoT = 0;
    this.sound('shutter');
    if (!this.fits(ZOOMS[this.level])) {
      this.mistakes += 1;
      this.oops();
      this.sayAgain('Pe poză nu încape tot portalul. Depărtează imaginea și mai încearcă.');
      return;
    }
    const best = this.level === 3;
    this.sayAgain(best ? 'Ce poză frumoasă! Portalul umple toată fotografia.' : 'Se vede tot portalul! E cam mic în poză, dar e întreg.');
    this.finishScene({
      doneText: 'Portalul a încăput tot în poză!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Prima poză a ieșit perfectă!' : 'Ai prins tot portalul în poză!',
      delay: SHOW,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.scale = approach(this.scale, ZOOMS[this.level], 4, dt);
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.photoT += dt;
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#2b3a2f';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the camera's body round the viewfinder
    fillRoundRect(c, 0, 0, W, H, 40, '#1f2329');
    c.save();
    c.beginPath();
    c.rect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
    c.clip();
    c.translate(FRAME.x + FRAME.w / 2, FRAME.y + FRAME.h / 2);
    c.scale(this.scale, this.scale);
    // zoomed in, the camera points at the rock beside the portal; it turns to the portal as it zooms out
    const t = Math.max(0, Math.min(1, (this.scale - ZOOMS[3]) / (ZOOMS[0] - ZOOMS[3])));
    c.translate(-380 * t, 120 * t);
    drawPortalView(c);
    c.restore();
    // the viewfinder's corners and its middle cross
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 5;
    const L = 50;
    const { x, y, w, h } = FRAME;
    c.beginPath();
    for (const [cx, cy, sx, sy] of [[x + 16, y + 16, 1, 1], [x + w - 16, y + 16, -1, 1], [x + 16, y + h - 16, 1, -1], [x + w - 16, y + h - 16, -1, -1]]) {
      c.moveTo(cx, cy + L * sy);
      c.lineTo(cx, cy);
      c.lineTo(cx + L * sx, cy);
    }
    c.moveTo(x + w / 2 - 18, y + h / 2);
    c.lineTo(x + w / 2 + 18, y + h / 2);
    c.moveTo(x + w / 2, y + h / 2 - 18);
    c.lineTo(x + w / 2, y + h / 2 + 18);
    c.stroke();
    // the zoom steps
    for (let i = 0; i < ZOOMS.length; i++) {
      c.fillStyle = i === this.level ? '#ffcf3f' : 'rgba(255,255,255,0.45)';
      fillCircle(c, x + w - 40 - (ZOOMS.length - 1 - i) * 26, y + h - 40, 8);
    }
    // Bubu peeks into the corner, behind the camera
    drawBubu(c, 60, H - 40, 120, -0.25);
    // a photo that cuts the portal: red edges where it is cut
    if (this.photoT < SHOW && !this.fits(ZOOMS[this.level])) {
      c.strokeStyle = 'rgba(229,57,53,0.85)';
      c.lineWidth = 10;
      c.strokeRect(x + 5, y + 5, w - 10, h - 10);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, W, H);
    }
  }
}

/**
 * The cliff of Cetățile Ponorului with its portal, seen from the balcony,
 * in picture units round the portal's middle: the white limestone, the
 * dark opening (about 720 units tall: some 70 m), the brook coming out
 * of it, spruces and boulders at its foot, and a hiker (1.7 m) for scale.
 * @param {CanvasRenderingContext2D} c
 */
function drawPortalView(c) {
  // the sky and the forest over the cliff
  c.fillStyle = '#9fd3f2';
  c.fillRect(-1500, -1500, 3000, 1100);
  for (let i = -30; i <= 30; i++) drawTinySpruce(c, i * 48, -410 + Math.abs(i % 3) * 6, 90 + (i % 4) * 12);
  // the cliff, with uneven vertical streaks and the wavy lines of its layers
  c.fillStyle = LIMESTONE.light;
  c.fillRect(-1500, -420, 3000, 780);
  c.fillStyle = LIMESTONE.mid;
  for (let i = 0; i < 22; i++) {
    const x = -1450 + i * 137 + ((i * 53) % 61);
    const w = 18 + ((i * 29) % 46);
    const top = -420 + ((i * 71) % 140);
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x + w, top + 30);
    c.lineTo(x + w * 0.7, 360);
    c.lineTo(x - w * 0.3, 360);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 3;
  for (let y = -360; y < 340; y += 95) {
    c.beginPath();
    c.moveTo(-1500, y);
    for (let x = -1500; x <= 1500; x += 60) c.lineTo(x, y + Math.sin(x * 0.011 + y) * 14);
    c.stroke();
  }
  // the portal: the shadow round its rim, then the dark opening
  c.fillStyle = LIMESTONE.shade;
  portalPath(c, 1.12);
  c.fill();
  const g = c.createLinearGradient(0, -360, 0, 330);
  g.addColorStop(0, '#1d1a16');
  g.addColorStop(1, '#3b342a');
  c.fillStyle = g;
  portalPath(c, 1);
  c.fill();
  // the brook coming out of the cave
  c.fillStyle = '#4c9ad9';
  c.beginPath();
  c.moveTo(-60, 330);
  c.quadraticCurveTo(-10, 300, 50, 330);
  c.lineTo(120, 360);
  c.lineTo(-140, 360);
  c.closePath();
  c.fill();
  // the ground at the foot: boulders and spruces
  c.fillStyle = '#7fae5c';
  c.fillRect(-1500, 340, 3000, 700);
  c.fillStyle = '#4c9ad9';
  c.fillRect(-150, 345, 260, 22);
  for (const [x, s] of [[-420, 80], [-330, 60], [330, 70], [430, 90], [-620, 110], [620, 100]]) drawTinySpruce(c, x, 350, s);
  c.fillStyle = LIMESTONE.mid;
  for (const [x, w] of [[-230, 40], [200, 34], [260, 22]]) {
    c.beginPath();
    c.ellipse(x, 340, w, w * 0.55, 0, Math.PI, 0);
    c.fill();
  }
  // a hiker by the brook, in a red jacket: tiny next to a portal over 70 m tall
  c.fillStyle = '#e53935';
  c.fillRect(-186, 318, 10, 13);
  c.fillStyle = '#1f3f8f';
  c.fillRect(-186, 331, 4, 11);
  c.fillRect(-180, 331, 4, 11);
  c.fillStyle = '#f2c9a0';
  fillCircle(c, -181, 313, 5);
}

/**
 * The outline of the portal: a tall, uneven arch.
 * @param {CanvasRenderingContext2D} c
 * @param {number} k  1 = the opening, more = the shadow round it
 */
function portalPath(c, k) {
  c.beginPath();
  c.moveTo(-200 * k, 340);
  c.bezierCurveTo(-230 * k, 120, -200 * k, -250 * k, -40 * k, -360 * k);
  c.bezierCurveTo(40 * k, -390 * k, 150 * k, -330 * k, 190 * k, -180 * k);
  c.bezierCurveTo(230 * k, 0, 200 * k, 200, 215 * k, 340);
  c.closePath();
}
