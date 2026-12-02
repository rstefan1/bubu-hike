/**
 * @file Bubu on the trail on her own (Parâng, and with Bujor in Retezat):
 * her real photo, as everywhere in the game, hopping along the trail like
 * a plush toy would: a small jump at every step, squashed a little as she
 * lands, stretched a little as she takes off. A small red backpack on her
 * back (seen behind her, with a strap over her shoulder) and, if wanted, a
 * mountain hat against the sun.
 *
 * The hops are driven by the distance walked (so she never slides on the
 * trail), with the same interface as the child (child-hiker.js): react,
 * setBubuVisible, spin, lookAt, bubuAt; it is "the train" of the shared
 * missions.
 */

import { drawBubu } from '../../../shared/js/train/bubu.js';

/** Bubu's size on the trail (stage units): big enough to be seen, small next to a dog. */
export const BUBU_SIZE = 150;
/** Ground covered by one hop. */
const HOP_LENGTH = 150;
/** How high a hop lifts her. */
const HOP_HEIGHT = 30;

export class BubuHiker {
  /**
   * @param {object} [o]
   * @param {boolean} [o.hat=false]  the mountain hat
   */
  constructor(o = {}) {
    this.hat = !!o.hat;
    this.phase = 0;
    this.walk = 0;
    this.time = 0;
    /** @type {'joy' | 'sad' | null} */
    this.reaction = null;
    this.reactionLeft = 0;
    this.visible = true;
    this.spinLeft = 0;
    /** Which way she looks: she turns a little towards what the child touches. */
    this.look = 0;
    this.length = 80;
  }

  /**
   * @param {number} dt
   * @param {number} speed
   * @param {number} distance
   */
  update(dt, speed, distance) {
    this.time += dt;
    this.phase = distance / HOP_LENGTH;
    this.walk += (Math.min(1, speed / 120) - this.walk) * Math.min(1, dt * 6);
    if (this.reactionLeft > 0 && (this.reactionLeft -= dt) <= 0) this.reaction = null;
    if (this.spinLeft > 0) this.spinLeft = Math.max(0, this.spinLeft - dt);
    this.look += (0 - this.look) * Math.min(1, dt * 1.5);
  }

  /** @param {'joy' | 'sad'} kind */
  react(kind) {
    this.reaction = kind;
    this.reactionLeft = kind === 'joy' ? 0.7 : 1.2;
  }

  /** @param {boolean} visible */
  setBubuVisible(visible) {
    this.visible = visible;
  }

  spin() {
    if (this.spinLeft > 0 || !this.visible) return false;
    this.spinLeft = 0.8;
    return true;
  }

  /** @param {number} x  where the child touched, relative to Bubu */
  lookAt(x) {
    this.look = Math.max(-1, Math.min(1, x / 300));
  }

  /**
   * @param {number} x  relative to her feet
   * @param {number} y
   */
  bubuAt(x, y) {
    return this.visible && Math.hypot(x, y + BUBU_SIZE / 2 + this.lift) < BUBU_SIZE * 0.6;
  }

  /** How high she is in the air now. */
  get lift() {
    const u = this.phase % 1;
    const hop = Math.sin(u * Math.PI) * HOP_HEIGHT * this.walk;
    const joy = this.reaction === 'joy' ? Math.sin((1 - this.reactionLeft / 0.7) * Math.PI) * 40 : 0;
    return hop + joy;
  }

  /**
   * Draws Bubu with her feet (the bottom of the photo) at (x, y).
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  draw(c, x, y) {
    if (!this.visible) return;
    const s = BUBU_SIZE;
    const u = this.phase % 1;
    const lift = this.lift;
    // squashed as she lands and takes off, stretched in the air
    const squash = this.walk * (u < 0.12 || u > 0.88 ? 0.1 : -0.05) + (this.reaction === 'sad' ? 0.08 : 0);
    const tilt = Math.sin(u * Math.PI * 2) * 0.06 * this.walk + this.look * 0.12
      + (this.spinLeft > 0 ? (1 - this.spinLeft / 0.8) * Math.PI * 2 : 0);

    // the shadow, smaller while she is in the air
    const k = 1 - lift / 120;
    c.fillStyle = 'rgba(60,40,20,0.22)';
    c.beginPath();
    c.ellipse(x, y + 2, s * 0.36 * k, 8 * k, 0, 0, Math.PI * 2);
    c.fill();

    const cy = y - s / 2 - lift;
    c.save();
    c.translate(x, cy);
    c.rotate(tilt);
    // the backpack behind her, peeking out on the left, its top flap and a rolled mat
    c.fillStyle = '#c0392b';
    roundRect(c, -s * 0.62, -s * 0.2, s * 0.34, s * 0.5, s * 0.08);
    c.fill();
    c.fillStyle = '#962d22';
    roundRect(c, -s * 0.64, -s * 0.24, s * 0.3, s * 0.14, s * 0.05);
    c.fill();
    c.fillStyle = '#3f7fbf';
    roundRect(c, -s * 0.6, -s * 0.36, s * 0.3, s * 0.12, s * 0.06);
    c.fill();
    c.restore();

    drawBubu(c, x, cy, s, tilt, squash);

    c.save();
    c.translate(x, cy);
    c.rotate(tilt);
    // the strap over her shoulder, along her side
    c.strokeStyle = '#7a2219';
    c.lineWidth = s * 0.03;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-s * 0.4, -s * 0.12);
    c.quadraticCurveTo(-s * 0.33, s * 0.02, -s * 0.38, s * 0.16);
    c.stroke();
    if (this.hat) drawMountainHat(c, s);
    c.restore();
  }
}

/**
 * A mountain hat: a soft felt hat with a wide brim, a red band and a small
 * edelweiss flower on the side (for a Bubu `s` units wide, centred at 0, 0).
 * @param {CanvasRenderingContext2D} c
 * @param {number} s
 */
function drawMountainHat(c, s) {
  const y = -s * 0.3;
  // the brim
  c.fillStyle = '#5f7a45';
  c.beginPath();
  c.ellipse(0, y, s * 0.42, s * 0.08, -0.05, 0, Math.PI * 2);
  c.fill();
  // the crown
  c.fillStyle = '#6f8c50';
  c.beginPath();
  c.moveTo(-s * 0.24, y);
  c.quadraticCurveTo(-s * 0.24, y - s * 0.28, 0, y - s * 0.27);
  c.quadraticCurveTo(s * 0.24, y - s * 0.28, s * 0.24, y);
  c.closePath();
  c.fill();
  c.fillStyle = '#577040';
  c.beginPath();
  c.moveTo(-s * 0.06, y - s * 0.27);
  c.quadraticCurveTo(0, y - s * 0.2, s * 0.06, y - s * 0.27);
  c.fill();
  // the band
  c.fillStyle = '#c62828';
  c.fillRect(-s * 0.24, y - s * 0.08, s * 0.48, s * 0.06);
  // the edelweiss: white woolly petals round a yellow heart
  const fx = s * 0.17;
  const fy = y - s * 0.07;
  c.fillStyle = '#f6f4ec';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    c.beginPath();
    c.ellipse(fx + Math.cos(a) * s * 0.035, fy + Math.sin(a) * s * 0.035, s * 0.03, s * 0.016, a, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#e0b52c';
  c.beginPath();
  c.arc(fx, fy, s * 0.018, 0, Math.PI * 2);
  c.fill();
}

/** Adds a rounded rectangle to the current path (a new path). */
function roundRect(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
