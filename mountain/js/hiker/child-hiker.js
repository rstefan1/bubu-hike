/**
 * @file The child who carries Bubu in the backpack (the Apuseni hike): a
 * girl or a boy of about ten, chosen by the player at the start, seen from
 * the side, walking to the right along the trail.
 *
 * Drawn in code with real proportions (the head about a sixth of the
 * height), so the child looks like a child and not like a doll: hiking
 * boots with socks, shorts, a T-shirt, a backpack with a side bottle, and
 * Bubu (her real photo, as everywhere in the game) peeking out of the top
 * of the backpack. The girl has a ponytail that swings as she walks, the
 * boy short hair and a cap.
 *
 * The walk is a simple cycle driven by the distance walked (so the feet do
 * not slide on the trail at any speed): the legs swing from the hip and
 * bend at the knee, the arms swing the other way, the body bobs a little.
 * Standing still, the child stands at rest. About 45 path operations per
 * frame, nothing cached, no allocations in the frame.
 *
 * The object offers what the shared missions expect from "the train" of
 * the world view (react, setBubuVisible, spin, lookAt, bubuAt), so they
 * work with the hiker without changes.
 */

import { drawBubu } from '../../../shared/js/train/bubu.js';

/** @typedef {'girl' | 'boy'} ChildKind */

/**
 * The look of each child.
 * @typedef {object} Look
 * @property {string} shirt
 * @property {string} shirtShade
 * @property {string} shorts
 * @property {string} hair
 * @property {string} [cap]
 * @property {string} pack
 * @property {string} packShade
 */

/** @type {Record<ChildKind, Look>} */
const LOOKS = {
  girl: { shirt: '#ef6c57', shirtShade: '#d4533f', shorts: '#3d5a99', hair: '#6b4226', pack: '#2f8f6f', packShade: '#22705a' },
  boy: { shirt: '#2e8fc4', shirtShade: '#2373a0', shorts: '#5b6b3a', hair: '#4a3020', cap: '#e53935', pack: '#d9822b', packShade: '#b66a1f' },
};

const SKIN = '#f1c49c';
const SKIN_SHADE = '#dca984';
const BOOT = '#6b4528';
const SOLE = '#2b2420';
const SOCK = '#f4f3ee';

/** Total height of the child standing (stage units). */
export const CHILD_HEIGHT = 300;
/** Ground covered by one step (a full cycle is two steps): what the feet travel, so they do not slide. */
const STRIDE = 115;
/** Lengths of the limbs. */
const THIGH = 70;
const SHIN = 70;
const UPPER_ARM = 52;
const FOREARM = 48;
/** Where Bubu sits in the backpack, relative to the feet (before the bob). */
const BUBU = { x: -50, y: -250, size: 92 };

export class ChildHiker {
  /** @param {ChildKind} [kind='girl'] */
  constructor(kind = 'girl') {
    /** @type {ChildKind} */
    this.kind = kind;
    /** Phase of the walk cycle (radians) and how much the child walks (0 standing … 1 walking). */
    this.phase = 0;
    this.walk = 0;
    this.time = 0;
    /** A short reaction: a happy hop or a sad sigh, and its time left. */
    /** @type {'joy' | 'sad' | null} */
    this.reaction = null;
    this.reactionLeft = 0;
    /** Bubu in the backpack: visible, and her spin when she is touched. */
    this.bubuVisible = true;
    this.spinLeft = 0;
    /** The length of "the train" for the shared code (the child is short). */
    this.length = 120;
  }

  /** @param {ChildKind} kind */
  setKind(kind) {
    this.kind = kind;
  }

  /**
   * @param {number} dt
   * @param {number} speed     walking speed (trail units per second)
   * @param {number} distance  distance walked
   */
  update(dt, speed, distance) {
    this.time += dt;
    this.phase = (distance / STRIDE) * Math.PI;
    // ease into and out of walking, so the legs come to rest gently
    const target = Math.min(1, speed / 120);
    this.walk += (target - this.walk) * Math.min(1, dt * 6);
    if (this.reactionLeft > 0 && (this.reactionLeft -= dt) <= 0) this.reaction = null;
    if (this.spinLeft > 0) this.spinLeft = Math.max(0, this.spinLeft - dt);
  }

  /**
   * A short reaction to a mission's end (called by the shared missions).
   * @param {'joy' | 'sad'} kind
   */
  react(kind) {
    this.reaction = kind;
    this.reactionLeft = kind === 'joy' ? 0.7 : 1.2;
  }

  /**
   * Shows or hides Bubu in the backpack (a mission where Bubu works away
   * from the child hides her there).
   * @param {boolean} visible
   */
  setBubuVisible(visible) {
    this.bubuVisible = visible;
  }

  /** Bubu spins round in the backpack when she is touched; false if she is already spinning. */
  spin() {
    if (this.spinLeft > 0 || !this.bubuVisible) return false;
    this.spinLeft = 0.8;
    return true;
  }

  /** The child looks where the player touches (nothing yet: the child walks on). */
  lookAt() {}

  /**
   * Whether a point (relative to the child's feet) is on Bubu.
   * @param {number} x
   * @param {number} y
   */
  bubuAt(x, y) {
    return this.bubuVisible && Math.hypot(x - BUBU.x, y - (BUBU.y + 10)) < BUBU.size * 0.62;
  }

  /** How high the body is lifted now (the bob of the walk, the hop of joy). */
  get lift() {
    const bob = Math.abs(Math.cos(this.phase)) * 5 * this.walk;
    const hop = this.reaction === 'joy' ? Math.sin((1 - this.reactionLeft / 0.7) * Math.PI) * 26 : 0;
    return bob + hop;
  }

  /**
   * Draws the child with the feet at (x, y).
   * @param {CanvasRenderingContext2D} c  in stage units
   * @param {number} x
   * @param {number} y
   */
  draw(c, x, y) {
    const look = LOOKS[this.kind];
    const w = this.walk;
    const ph = this.phase;
    const sad = this.reaction === 'sad' ? 1 : 0;
    c.save();
    c.translate(x, y);

    // the shadow on the trail
    c.fillStyle = 'rgba(60,40,20,0.22)';
    c.beginPath();
    c.ellipse(0, 2, 64, 9, 0, 0, Math.PI * 2);
    c.fill();

    const lift = this.lift;
    const hipY = -150 - lift + (1 - w) * 2;
    // the far limbs, slightly darker, then the backpack, then the near limbs and the body
    this.drawArm(c, look, ph, w, -1, hipY, true);
    this.drawLeg(c, look, ph + Math.PI, w, hipY, true);
    this.drawBackpack(c, look, hipY, lift);
    this.drawLeg(c, look, ph, w, hipY, false);
    this.drawBody(c, look, hipY, sad);
    this.drawHead(c, look, hipY, sad);
    // Bubu and the top flap last: the ponytail and the hair never cover her
    this.drawBubuInPack(c, look, hipY, lift);
    this.drawArm(c, look, ph, w, 1, hipY, false);
    c.restore();
  }

  /**
   * One leg: thigh from the hip, shin from the knee, the boot.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} ph   the leg's phase
   * @param {number} w    how much the child walks
   * @param {number} hipY
   * @param {boolean} far
   */
  drawLeg(c, look, ph, w, hipY, far) {
    // the thigh swings forward and back; the knee bends while the leg swings forward
    const thigh = 0.42 * Math.sin(ph) * w;
    const bend = (0.08 + 0.62 * Math.max(0, Math.cos(ph))) * w;
    const hx = far ? -4 : 4;
    const kx = hx + Math.sin(thigh) * THIGH;
    const ky = hipY + Math.cos(thigh) * THIGH;
    const shin = thigh - bend;
    const ax = kx + Math.sin(shin) * SHIN;
    const ay = ky + Math.cos(shin) * SHIN;
    const skin = far ? SKIN_SHADE : SKIN;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // bare knee and shin, the sock above the boot
    c.strokeStyle = skin;
    c.lineWidth = 19;
    c.beginPath();
    c.moveTo(kx, ky);
    c.lineTo(ax, ay);
    c.stroke();
    c.strokeStyle = SOCK;
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(kx + (ax - kx) * 0.72, ky + (ay - ky) * 0.72);
    c.lineTo(ax, ay);
    c.stroke();
    // the thigh: skin above the knee, the shorts above it
    c.strokeStyle = skin;
    c.lineWidth = 23;
    c.beginPath();
    c.moveTo(hx, hipY);
    c.lineTo(kx, ky);
    c.stroke();
    c.strokeStyle = far ? shade(look.shorts) : look.shorts;
    c.lineWidth = 30;
    c.beginPath();
    c.moveTo(hx, hipY - 4);
    c.lineTo(hx + (kx - hx) * 0.62, hipY + (ky - hipY) * 0.62);
    c.stroke();
    // the boot: flat on the ground while the leg is behind, the toe up as it swings forward
    c.save();
    c.translate(ax, ay);
    c.rotate(Math.min(0.35, Math.max(-0.45, -shin * 0.8)));
    c.fillStyle = far ? '#55371f' : BOOT;
    c.beginPath();
    c.moveTo(-13, -14);
    c.lineTo(10, -14);
    c.quadraticCurveTo(14, -6, 30, -4);
    c.quadraticCurveTo(36, 0, 32, 8);
    c.lineTo(-15, 8);
    c.closePath();
    c.fill();
    c.fillStyle = SOLE;
    c.fillRect(-15, 5, 48, 6);
    c.fillStyle = '#c9a26b';
    c.fillRect(-6, -12, 3, 9);
    c.fillRect(1, -12, 3, 9);
    c.restore();
  }

  /**
   * One arm, swinging the other way than the leg of its side.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} ph
   * @param {number} w
   * @param {number} side  1 near, -1 far
   * @param {number} hipY
   * @param {boolean} far
   */
  drawArm(c, look, ph, w, side, hipY, far) {
    const sy = hipY - 80;
    const sx = far ? -2 : 6;
    const swing = (far ? 0.38 : -0.38) * Math.sin(ph) * w + (this.reaction === 'joy' ? -2.4 : 0);
    const ex = sx + Math.sin(swing) * UPPER_ARM;
    const ey = sy + Math.cos(swing) * UPPER_ARM;
    // the elbow bends forward (never backwards), a little more while walking
    const fore = Math.max(swing, 0) * 0.3 + swing + (0.15 + 0.3 * w);
    const hx = ex + Math.sin(fore) * FOREARM;
    const hy = ey + Math.cos(fore) * FOREARM;
    c.lineCap = 'round';
    c.strokeStyle = far ? SKIN_SHADE : SKIN;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(ex, ey);
    c.lineTo(hx, hy);
    c.stroke();
    // the short sleeve over the upper arm
    c.strokeStyle = far ? look.shirtShade : look.shirt;
    c.lineWidth = 21;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + (ex - sx) * 0.55, sy + (ey - sy) * 0.55);
    c.stroke();
    c.strokeStyle = far ? SKIN_SHADE : SKIN;
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(sx + (ex - sx) * 0.55, sy + (ey - sy) * 0.55);
    c.lineTo(ex, ey);
    c.stroke();
    c.fillStyle = far ? SKIN_SHADE : SKIN;
    c.beginPath();
    c.arc(hx, hy, 9.5, 0, Math.PI * 2);
    c.fill();
    void side;
  }

  /**
   * The backpack on the child's back, with a bottle in its side pocket (Bubu
   * and the top flap are drawn later, see drawBubuInPack).
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} lift
   */
  drawBackpack(c, look, hipY, lift) {
    const top = hipY - 92;
    void lift;
    // the body of the backpack
    c.fillStyle = look.pack;
    roundRect(c, -76, top + 14, 66, 104, 18);
    c.fill();
    c.fillStyle = look.packShade;
    roundRect(c, -82, top + 52, 22, 54, 9);
    c.fill();
    // a water bottle in the side pocket
    c.fillStyle = '#9fd3f0';
    roundRect(c, -86, top + 30, 16, 34, 5);
    c.fill();
    c.fillStyle = '#3f6fb5';
    c.fillRect(-84, top + 25, 12, 7);
  }

  /**
   * Bubu peeking out of the top of the backpack (her photo), and the top
   * flap over her lower half, with its buckle.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} lift
   */
  drawBubuInPack(c, look, hipY, lift) {
    const top = hipY - 92;
    if (this.bubuVisible) {
      const spin = this.spinLeft > 0 ? (1 - this.spinLeft / 0.8) * Math.PI * 2 : 0;
      const wobble = Math.sin(this.time * 2.2) * 0.05 + Math.sin(this.phase * 2) * 0.04 * this.walk;
      drawBubu(c, BUBU.x, BUBU.y - lift + 150 + hipY + 4, BUBU.size, wobble + spin);
    }
    c.fillStyle = look.packShade;
    c.beginPath();
    c.moveTo(-80, top + 20);
    c.quadraticCurveTo(-44, top + 4, -8, top + 20);
    c.lineTo(-8, top + 46);
    c.quadraticCurveTo(-44, top + 36, -80, top + 46);
    c.closePath();
    c.fill();
    c.fillStyle = '#2b2b2b';
    c.fillRect(-48, top + 40, 10, 14);
  }

  /**
   * The body: shorts round the hips and the T-shirt, with the backpack's
   * strap over the shoulder.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} sad
   */
  drawBody(c, look, hipY, sad) {
    const lean = 4 + sad * 6;
    c.fillStyle = look.shorts;
    roundRect(c, -22, hipY - 14, 46, 30, 10);
    c.fill();
    c.fillStyle = look.shirt;
    c.beginPath();
    c.moveTo(-23, hipY + 4);
    c.lineTo(25, hipY + 4);
    c.lineTo(22 + lean, hipY - 76);
    c.quadraticCurveTo(10 + lean, hipY - 92, -6 + lean, hipY - 90);
    c.quadraticCurveTo(-20 + lean, hipY - 86, -21 + lean * 0.5, hipY - 72);
    c.closePath();
    c.fill();
    c.fillStyle = look.shirtShade;
    c.fillRect(-23, hipY - 2, 48, 6);
    // the strap of the backpack, from the shoulder to the hip
    c.strokeStyle = look.packShade;
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4 + lean, hipY - 86);
    c.quadraticCurveTo(14 + lean, hipY - 60, 6, hipY - 20);
    c.stroke();
  }

  /**
   * The neck and the head, seen from the side: the face (eye, eyebrow,
   * nose, mouth, cheek), the ear, the hair, and the cap or the ponytail.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} sad
   */
  drawHead(c, look, hipY, sad) {
    const nx = 8 + sad * 6;
    const neckTop = hipY - 96;
    c.fillStyle = SKIN_SHADE;
    c.fillRect(nx - 7, neckTop - 6, 15, 16);
    const hx = nx + 6;
    const hy = neckTop - 26 + sad * 4;
    // the ponytail behind the head, swinging with the walk
    if (this.kind === 'girl') {
      const swing = Math.sin(this.phase * 2) * 0.18 * this.walk + Math.sin(this.time * 1.7) * 0.04;
      c.save();
      c.translate(hx - 20, hy - 10);
      c.rotate(0.35 + swing);
      c.fillStyle = look.hair;
      c.beginPath();
      c.ellipse(-6, 22, 10, 26, 0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e94f8a';
      c.fillRect(-9, -4, 12, 7);
      c.restore();
    }
    // the face
    c.fillStyle = SKIN;
    c.beginPath();
    c.ellipse(hx, hy, 25, 28, 0, 0, Math.PI * 2);
    c.fill();
    // the nose and the chin, a little forward
    c.beginPath();
    c.moveTo(hx + 22, hy - 4);
    c.quadraticCurveTo(hx + 31, hy + 4, hx + 22, hy + 7);
    c.fill();
    c.fillStyle = '#f2a08a';
    c.globalAlpha = 0.45;
    c.beginPath();
    c.arc(hx + 12, hy + 10, 6, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    // the eye with its shine, the eyebrow
    c.fillStyle = '#2b2420';
    c.beginPath();
    c.ellipse(hx + 13, hy - 4, 3.4, 4.2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(hx + 14.2, hy - 5.4, 1.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = look.hair;
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(hx + 8, hy - 13 + sad * 2);
    c.quadraticCurveTo(hx + 13, hy - 15, hx + 18, hy - 12 - sad * 2);
    c.stroke();
    // the mouth: a smile, or a little sad
    c.strokeStyle = '#a5603a';
    c.lineWidth = 2.4;
    c.beginPath();
    if (sad) {
      c.moveTo(hx + 10, hy + 17);
      c.quadraticCurveTo(hx + 14, hy + 14, hx + 18, hy + 16);
    } else {
      c.moveTo(hx + 10, hy + 14);
      c.quadraticCurveTo(hx + 15, hy + 18, hx + 19, hy + 13);
    }
    c.stroke();
    // the hair over the top and the back of the head
    c.fillStyle = look.hair;
    c.beginPath();
    c.moveTo(hx - 24, hy + 8);
    c.quadraticCurveTo(hx - 30, hy - 30, hx, hy - 30);
    c.quadraticCurveTo(hx + 24, hy - 30, hx + 25, hy - 12);
    c.quadraticCurveTo(hx + 12, hy - 20, hx + 2, hy - 14);
    c.quadraticCurveTo(hx - 6, hy - 2, hx - 12, hy + 14);
    c.closePath();
    c.fill();
    // the ear
    c.fillStyle = SKIN_SHADE;
    c.beginPath();
    c.ellipse(hx - 4, hy + 1, 5, 7.5, 0, 0, Math.PI * 2);
    c.fill();
    // the boy's cap with its visor to the front
    if (look.cap) {
      c.fillStyle = look.cap;
      c.beginPath();
      c.moveTo(hx - 26, hy - 8);
      c.quadraticCurveTo(hx - 26, hy - 36, hx, hy - 36);
      c.quadraticCurveTo(hx + 25, hy - 36, hx + 26, hy - 10);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(hx + 18, hy - 12);
      c.lineTo(hx + 46, hy - 8);
      c.quadraticCurveTo(hx + 42, hy - 2, hx + 18, hy - 4);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(hx, hy - 36, 3.5, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** A colour a little darker (the far side of the body). */
function shade(/** @type {string} */ hex) {
  const n = parseInt(hex.slice(1), 16);
  const k = 0.82;
  const r = Math.round(((n >> 16) & 255) * k);
  const g = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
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
