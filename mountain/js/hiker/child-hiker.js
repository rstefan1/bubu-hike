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
import { packLook } from '../gear/gear.js';

/** @typedef {'girl' | 'boy'} ChildKind */

/**
 * The look of each child.
 * @typedef {object} Look
 * @property {string} shirt
 * @property {string} shirtShade
 * @property {'flower' | 'mountain'} print   the small drawing on the T-shirt
 * @property {string} shorts
 * @property {string} shortsShade
 * @property {string} hair
 * @property {string} hairLight   the shine on the hair
 * @property {string} iris
 * @property {string} sockStripe
 * @property {string} [cap]
 * @property {string} [capShade]
 * @property {string} [band]      the girl's hair tie
 * @property {string} pack
 * @property {string} packShade
 */

/** @type {Record<ChildKind, Look>} */
const LOOKS = {
  girl: {
    shirt: '#f0705c', shirtShade: '#d0523f', print: 'flower', shorts: '#3f5d9e', shortsShade: '#30487d',
    hair: '#6b4226', hairLight: '#8d5a36', iris: '#6b4a2a', sockStripe: '#e94f8a', band: '#e94f8a',
    pack: '#2f8f6f', packShade: '#22705a',
  },
  boy: {
    shirt: '#2e8fc4', shirtShade: '#21719f', print: 'mountain', shorts: '#5f6f3c', shortsShade: '#4a582e',
    hair: '#4a3020', hairLight: '#674530', iris: '#3d6b9a', sockStripe: '#8a939b', cap: '#e53935', capShade: '#b72a27',
    pack: '#d9822b', packShade: '#b66a1f',
  },
};

const SKIN = '#f3c7a0';
const SKIN_SHADE = '#ddaa84';
const BLUSH = 'rgba(240,120,110,0.35)';
const BOOT = '#7a4e2c';
const BOOT_DARK = '#5a3820';
const BOOT_TOE = '#93653c';
const SOLE = '#2b2420';
const LACE = '#e8c88a';
const SOCK = '#f4f3ee';
/** The thin line round the main shapes, so they stand out on any landscape. */
const LINE = 'rgba(60,35,20,0.4)';

/**
 * The backpack's look: its colours, a pattern and a little charm on the
 * zipper (what the player chose in Bubu's gear, see mountain/js/gear/).
 * @typedef {object} PackLook
 * @property {string} main
 * @property {string} shade
 * @property {string} [pattern]  none, stripes, dots, stars, mountains, checks
 * @property {string} [charm]    none, edelweiss, compass, bell, flag
 */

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
    /** @type {PackLook | null} the backpack as the player decorated it (null: the child's own colours) */
    this.packLook = packLook();
  }

  /** @param {PackLook | null} look */
  setPack(look) {
    this.packLook = look;
  }

  /** The backpack's look now. @returns {PackLook} */
  get pack() {
    const look = LOOKS[this.kind];
    const p = this.packLook;
    if (!p) return { main: look.pack, shade: look.packShade };
    return { main: p.main || look.pack, shade: p.shade || look.packShade, pattern: p.pattern, charm: p.charm };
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
   * One leg: thigh from the hip, shin from the knee, the sock and the boot.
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
    // the shin, a little narrower at the ankle (two strokes)
    c.strokeStyle = skin;
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(kx, ky);
    c.lineTo(kx + (ax - kx) * 0.5, ky + (ay - ky) * 0.5);
    c.stroke();
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(kx + (ax - kx) * 0.45, ky + (ay - ky) * 0.45);
    c.lineTo(ax, ay);
    c.stroke();
    // the sock, folded over the boot, with its stripe
    const sx = kx + (ax - kx) * 0.6;
    const sy = ky + (ay - ky) * 0.6;
    c.strokeStyle = far ? '#dcdad3' : SOCK;
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(ax, ay);
    c.stroke();
    c.strokeStyle = look.sockStripe;
    c.lineWidth = 20;
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(sx + (ax - sx) * 0.12, sy + (ay - sy) * 0.12);
    c.lineTo(sx + (ax - sx) * 0.3, sy + (ay - sy) * 0.3);
    c.stroke();
    c.lineCap = 'round';
    // the thigh, the knee a little round, the leg of the shorts with its hem
    c.strokeStyle = skin;
    c.lineWidth = 23;
    c.beginPath();
    c.moveTo(hx, hipY);
    c.lineTo(kx, ky);
    c.stroke();
    c.fillStyle = skin;
    c.beginPath();
    c.arc(kx + 1.5, ky, 11.5, 0, Math.PI * 2);
    c.fill();
    const ex = hx + (kx - hx) * 0.62;
    const ey = hipY + (ky - hipY) * 0.62;
    c.strokeStyle = far ? look.shortsShade : look.shorts;
    c.lineWidth = 31;
    c.beginPath();
    c.moveTo(hx, hipY - 4);
    c.lineTo(ex, ey);
    c.stroke();
    c.strokeStyle = look.shortsShade;
    c.lineWidth = 31;
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(hx + (kx - hx) * 0.56, hipY + (ky - hipY) * 0.56);
    c.lineTo(ex, ey);
    c.stroke();
    c.lineCap = 'round';
    // the hiking boot: a padded collar, laces, a toe cap and a sole with lugs;
    // flat on the ground while the leg is behind, the toe up as it swings forward
    c.save();
    c.translate(ax, ay);
    c.rotate(Math.min(0.35, Math.max(-0.45, -shin * 0.8)));
    c.fillStyle = far ? BOOT_DARK : BOOT;
    c.beginPath();
    c.moveTo(-14, -18);
    c.lineTo(11, -18);
    c.quadraticCurveTo(13, -7, 28, -5);
    c.quadraticCurveTo(38, -2, 35, 7);
    c.lineTo(-16, 7);
    c.closePath();
    c.fill();
    c.strokeStyle = LINE;
    c.lineWidth = 1.6;
    c.stroke();
    if (!far) {
      c.fillStyle = BOOT_TOE;
      c.beginPath();
      c.moveTo(20, -6);
      c.quadraticCurveTo(36, -3, 35, 7);
      c.lineTo(19, 7);
      c.closePath();
      c.fill();
      c.strokeStyle = LACE;
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        c.moveTo(1 + i * 4, -15 + i * 4);
        c.lineTo(9 + i * 4, -11 + i * 4);
        c.moveTo(9 + i * 4, -15 + i * 4);
        c.lineTo(1 + i * 4, -11 + i * 4);
      }
      c.stroke();
    }
    c.fillStyle = BOOT_DARK;
    c.beginPath();
    c.ellipse(-2, -18, 14, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = SOLE;
    c.fillRect(-17, 5, 53, 7);
    c.fillStyle = far ? BOOT_DARK : BOOT;
    for (let i = 0; i < 5; i++) c.fillRect(-13 + i * 10, 10, 4, 2);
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
    const joy = this.reaction === 'joy';
    // (angles from straight down; a positive one goes forward, the way the child faces)
    const swing = (far ? 0.38 : -0.38) * Math.sin(ph) * w + (joy ? (far ? 2.25 : 2.0) : 0);
    const ex = sx + Math.sin(swing) * UPPER_ARM;
    const ey = sy + Math.cos(swing) * UPPER_ARM;
    // the elbow bends forward (never backwards), a little more while walking;
    // in joy the arm is raised in front, the forearm up, the hand over the head
    const fore = joy ? swing + 0.75 : Math.max(swing, 0) * 0.3 + swing + (0.15 + 0.3 * w);
    const hx = ex + Math.sin(fore) * FOREARM;
    const hy = ey + Math.cos(fore) * FOREARM;
    const skin = far ? SKIN_SHADE : SKIN;
    c.lineCap = 'round';
    // the upper arm, then the forearm, narrowing to the wrist
    c.strokeStyle = skin;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(ex, ey);
    c.stroke();
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(ex, ey);
    c.lineTo(hx, hy);
    c.stroke();
    // the short sleeve, with its hem
    const mx = sx + (ex - sx) * 0.5;
    const my = sy + (ey - sy) * 0.5;
    c.strokeStyle = far ? look.shirtShade : look.shirt;
    c.lineWidth = 22;
    c.beginPath();
    c.moveTo(sx, sy - 2);
    c.lineTo(mx, my);
    c.stroke();
    c.strokeStyle = look.shirtShade;
    c.lineWidth = 22;
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(sx + (ex - sx) * 0.42, sy + (ey - sy) * 0.42);
    c.lineTo(mx, my);
    c.stroke();
    c.lineCap = 'round';
    // the hand, with its thumb
    c.fillStyle = skin;
    c.beginPath();
    c.ellipse(hx, hy + 2, 8.5, 10, fore * -0.5, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(hx + 6, hy - 2, 3.4, 5.5, -0.6, 0, Math.PI * 2);
    c.fill();
    void side;
  }

  /**
   * The backpack on the child's back: its rounded body (in the colours and
   * the pattern the player chose), the front pocket with its zipper and a
   * charm, the side straps, the sleeping mat under it and the bottle in the
   * side pocket (Bubu and the top flap are drawn later, see drawBubuInPack).
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} lift
   */
  drawBackpack(c, look, hipY, lift) {
    const top = hipY - 92;
    const pack = this.pack;
    void look;
    void lift;
    // the sleeping mat, rolled and strapped under the pack
    c.fillStyle = '#4f8fd0';
    roundRect(c, -82, top + 106, 70, 19, 9.5);
    c.fill();
    c.fillStyle = '#3b74ad';
    c.beginPath();
    c.ellipse(-80, top + 115.5, 4.5, 9.5, 0, 0, Math.PI * 2);
    c.fill();
    // the body of the backpack
    c.fillStyle = pack.main;
    packBody(c, top);
    c.fill();
    drawPackPattern(c, pack, top);
    c.fillStyle = pack.shade;
    c.beginPath();
    c.moveTo(-14, top + 22);
    c.quadraticCurveTo(-6, top + 60, -12, top + 114);
    c.lineTo(-22, top + 114);
    c.quadraticCurveTo(-16, top + 60, -22, top + 22);
    c.closePath();
    c.fill();
    packBody(c, top);
    c.strokeStyle = LINE;
    c.lineWidth = 2;
    c.stroke();
    // the straps round it
    c.fillStyle = pack.shade;
    c.fillRect(-80, top + 92, 64, 6);
    c.fillStyle = '#2b2b2b';
    c.fillRect(-56, top + 90, 8, 10);
    // the front pocket with its zipper and the charm hanging from the puller
    c.fillStyle = pack.shade;
    roundRect(c, -84, top + 54, 26, 46, 10);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 1.6;
    c.setLineDash([3, 3]);
    c.beginPath();
    c.moveTo(-80, top + 60);
    c.quadraticCurveTo(-71, top + 56, -62, top + 60);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#d8d8d8';
    c.fillRect(-64, top + 58, 3, 8);
    drawCharm(c, pack.charm ?? 'none', -62.5, top + 68, this.time + this.phase * 0.5);
    // a water bottle in the side pocket
    c.fillStyle = '#9fd3f0';
    roundRect(c, -92, top + 30, 15, 32, 5);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.fillRect(-89, top + 34, 3, 22);
    c.fillStyle = '#3f6fb5';
    c.fillRect(-90, top + 25, 11, 7);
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
    const pack = this.pack;
    void look;
    if (this.bubuVisible) {
      const spin = this.spinLeft > 0 ? (1 - this.spinLeft / 0.8) * Math.PI * 2 : 0;
      const wobble = Math.sin(this.time * 2.2) * 0.05 + Math.sin(this.phase * 2) * 0.04 * this.walk;
      drawBubu(c, BUBU.x, BUBU.y - lift + 150 + hipY + 4, BUBU.size, wobble + spin);
    }
    c.fillStyle = pack.shade;
    c.beginPath();
    c.moveTo(-82, top + 22);
    c.quadraticCurveTo(-45, top + 4, -8, top + 22);
    c.lineTo(-10, top + 46);
    c.quadraticCurveTo(-45, top + 36, -80, top + 46);
    c.closePath();
    c.fill();
    c.strokeStyle = LINE;
    c.lineWidth = 2;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.3)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-76, top + 22);
    c.quadraticCurveTo(-45, top + 9, -14, top + 22);
    c.stroke();
    // the buckle and its strap
    c.fillStyle = pack.shade;
    c.fillRect(-48, top + 44, 8, 12);
    c.fillStyle = '#2b2b2b';
    roundRect(c, -51, top + 52, 14, 9, 2);
    c.fill();
  }

  /**
   * The body: the shorts round the hips and the T-shirt (its collar, its
   * small print on the chest), with the backpack's strap over the shoulder.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} sad
   */
  drawBody(c, look, hipY, sad) {
    const lean = 4 + sad * 6;
    // the shorts, with their waistband
    c.fillStyle = look.shorts;
    roundRect(c, -22, hipY - 14, 46, 32, 10);
    c.fill();
    c.fillStyle = look.shortsShade;
    c.fillRect(-22, hipY - 12, 46, 5);
    // the T-shirt, a little loose at the bottom
    c.fillStyle = look.shirt;
    shirtPath(c, hipY, lean);
    c.fill();
    // the back of the T-shirt, in shade
    c.fillStyle = look.shirtShade;
    c.beginPath();
    c.moveTo(-24, hipY + 4);
    c.lineTo(-13, hipY + 4);
    c.quadraticCurveTo(-12 + lean * 0.5, hipY - 40, -10 + lean * 0.6, hipY - 80);
    c.lineTo(-20 + lean * 0.5, hipY - 72);
    c.closePath();
    c.fill();
    c.fillRect(-24, hipY, 50, 5);
    shirtPath(c, hipY, lean);
    c.strokeStyle = LINE;
    c.lineWidth = 2;
    c.stroke();
    // the round collar
    c.strokeStyle = look.shirtShade;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(2 + lean, hipY - 92);
    c.quadraticCurveTo(12 + lean, hipY - 84, 20 + lean, hipY - 82);
    c.stroke();
    // the print on the chest: a white flower, or mountains with the sun
    const px = 12 + lean * 0.8;
    const py = hipY - 46;
    if (look.print === 'flower') {
      c.fillStyle = '#fff4ea';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(px + Math.cos(a) * 5, py + Math.sin(a) * 5, 4, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#ffd23f';
      c.beginPath();
      c.arc(px, py, 3, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = '#ffd23f';
      c.beginPath();
      c.arc(px + 6, py - 7, 3.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f2f6fa';
      c.beginPath();
      c.moveTo(px - 10, py + 6);
      c.lineTo(px - 3, py - 5);
      c.lineTo(px + 1, py);
      c.lineTo(px + 5, py - 3);
      c.lineTo(px + 11, py + 6);
      c.closePath();
      c.fill();
    }
    // the strap of the backpack, from the shoulder to the hip, padded
    const pack = this.pack;
    c.strokeStyle = pack.shade;
    c.lineWidth = 9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4 + lean, hipY - 86);
    c.quadraticCurveTo(14 + lean, hipY - 60, 6, hipY - 20);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.25)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-2 + lean, hipY - 84);
    c.quadraticCurveTo(15 + lean, hipY - 60, 8, hipY - 24);
    c.stroke();
  }

  /**
   * The neck and the head, seen from the side: the face (a big eye with its
   * iris and shine, the eyebrow, the nose, the smile, rosy cheeks), the ear,
   * the hair with its shine, and the girl's ponytail or the boy's cap.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Look} look
   * @param {number} hipY
   * @param {number} sad
   */
  drawHead(c, look, hipY, sad) {
    const girl = this.kind === 'girl';
    const joy = this.reaction === 'joy';
    const nx = 8 + sad * 6;
    const neckTop = hipY - 96;
    c.fillStyle = SKIN_SHADE;
    c.fillRect(nx - 7, neckTop - 8, 15, 18);
    const hx = nx + 6;
    const hy = neckTop - 28 + sad * 4;
    // the hair behind the head (and the ponytail, swinging with the walk)
    c.fillStyle = look.hair;
    if (girl) {
      const swing = Math.sin(this.phase * 2) * 0.2 * this.walk + Math.sin(this.time * 1.7) * 0.05;
      c.save();
      c.translate(hx - 18, hy - 20);
      c.rotate(0.25 + swing);
      c.beginPath();
      c.moveTo(-6, -4);
      c.bezierCurveTo(-24, 6, -22, 34, -14, 52);
      c.quadraticCurveTo(-10, 40, -2, 30);
      c.bezierCurveTo(4, 18, 6, 4, -6, -4);
      c.closePath();
      c.fill();
      c.fillStyle = look.hairLight;
      c.beginPath();
      c.moveTo(-10, 4);
      c.quadraticCurveTo(-16, 22, -12, 40);
      c.quadraticCurveTo(-10, 22, -6, 6);
      c.closePath();
      c.fill();
      c.fillStyle = look.band ?? '#e94f8a';
      roundRect(c, -12, -9, 13, 10, 4);
      c.fill();
      c.restore();
      c.fillStyle = look.hair;
      c.beginPath();
      c.ellipse(hx - 9, hy + 2, 21, 26, 0.15, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.ellipse(hx - 8, hy + 1, 21, 24, 0.1, 0, Math.PI * 2);
      c.fill();
      // little tufts at the nape
      c.beginPath();
      c.moveTo(hx - 26, hy + 6);
      c.lineTo(hx - 30, hy + 16);
      c.lineTo(hx - 22, hy + 12);
      c.lineTo(hx - 24, hy + 22);
      c.lineTo(hx - 14, hy + 16);
      c.closePath();
      c.fill();
    }
    // the face, the chin and the nose a little forward
    c.fillStyle = SKIN;
    c.beginPath();
    c.ellipse(hx + 1, hy, 26, 29, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(hx + 12, hy + 14, 14, 12, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(hx + 22, hy - 6);
    c.quadraticCurveTo(hx + 33, hy + 3, hx + 24, hy + 7);
    c.closePath();
    c.fill();
    c.fillStyle = SKIN_SHADE;
    c.beginPath();
    c.arc(hx + 25, hy + 5, 1.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = BLUSH;
    c.beginPath();
    c.ellipse(hx + 11, hy + 9, 7, 5, 0, 0, Math.PI * 2);
    c.fill();
    if (!girl) {
      // freckles
      c.fillStyle = 'rgba(160,90,50,0.55)';
      for (const [dx, dy] of [[8, 3], [13, 2], [11, 7], [17, 5]]) {
        c.beginPath();
        c.arc(hx + dx, hy + dy, 1.1, 0, Math.PI * 2);
        c.fill();
      }
    }
    // the eye: white, iris, pupil, shine; the girl's lashes; the eyebrow
    const ex = hx + 14;
    const ey = hy - 5;
    if (joy) {
      c.strokeStyle = '#2b2420';
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(ex, ey + 2, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(ex, ey, 5.4, 6.4, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = look.iris;
      c.beginPath();
      c.arc(ex + 1.6, ey + 0.6, 4.1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#1d1712';
      c.beginPath();
      c.arc(ex + 2, ey + 0.8, 2.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(ex + 3, ey - 1.2, 1.3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#3a2a20';
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(ex, ey, 5.4, 6.4, 0, Math.PI * 1.08, Math.PI * 1.95);
      c.stroke();
    }
    if (girl) {
      c.strokeStyle = '#2b2420';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(ex - 4, ey - 4);
      c.lineTo(ex - 8, ey - 7);
      c.moveTo(ex - 2.5, ey - 5.5);
      c.lineTo(ex - 5, ey - 10);
      c.stroke();
    }
    c.strokeStyle = look.hair;
    c.lineWidth = 2.8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ex - 6, ey - 10 + sad * 2);
    c.quadraticCurveTo(ex, ey - 14 - (joy ? 2 : 0), ex + 6, ey - 11 - sad * 2);
    c.stroke();
    // the mouth: a smile, a big open smile of joy, or a little sad
    c.strokeStyle = '#a5503a';
    c.lineWidth = 2.4;
    c.beginPath();
    if (sad) {
      c.moveTo(hx + 12, hy + 18);
      c.quadraticCurveTo(hx + 16, hy + 15, hx + 20, hy + 17);
      c.stroke();
    } else if (joy) {
      c.fillStyle = '#8a3a2a';
      c.moveTo(hx + 11, hy + 13);
      c.quadraticCurveTo(hx + 17, hy + 24, hx + 22, hy + 12);
      c.closePath();
      c.fill();
    } else {
      c.moveTo(hx + 12, hy + 14);
      c.quadraticCurveTo(hx + 17, hy + 19, hx + 21, hy + 13);
      c.stroke();
    }
    // the ear, with its inner curve
    c.fillStyle = SKIN;
    c.beginPath();
    c.ellipse(hx - 4, hy + 2, 6, 8.5, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = SKIN_SHADE;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(hx - 4, hy + 2, 3.5, Math.PI * 0.6, Math.PI * 1.6);
    c.stroke();
    // the hair over the top of the head and the bangs on the forehead
    c.fillStyle = look.hair;
    c.beginPath();
    if (girl) {
      c.moveTo(hx - 24, hy + 12);
      c.quadraticCurveTo(hx - 32, hy - 32, hx + 2, hy - 32);
      c.quadraticCurveTo(hx + 26, hy - 32, hx + 28, hy - 10);
      c.quadraticCurveTo(hx + 22, hy - 16, hx + 16, hy - 15);
      c.quadraticCurveTo(hx + 12, hy - 8, hx + 4, hy - 10);
      c.quadraticCurveTo(hx - 2, hy - 4, hx - 9, hy + 2);
      c.quadraticCurveTo(hx - 13, hy + 10, hx - 12, hy + 18);
    } else {
      c.moveTo(hx - 24, hy + 8);
      c.quadraticCurveTo(hx - 30, hy - 30, hx + 2, hy - 31);
      c.quadraticCurveTo(hx + 25, hy - 30, hx + 27, hy - 12);
      c.lineTo(hx + 20, hy - 14);
      c.lineTo(hx + 18, hy - 9);
      c.lineTo(hx + 12, hy - 13);
      c.quadraticCurveTo(hx + 2, hy - 10, hx - 6, hy - 2);
      c.lineTo(hx - 9, hy + 9);
    }
    c.closePath();
    c.fill();
    c.fillStyle = look.hairLight;
    c.beginPath();
    c.moveTo(hx - 14, hy - 22);
    c.quadraticCurveTo(hx - 2, hy - 30, hx + 12, hy - 26);
    c.quadraticCurveTo(hx - 2, hy - 25, hx - 10, hy - 17);
    c.closePath();
    c.fill();
    // the boy's cap: its panels and button, a small badge, the visor in front
    if (look.cap) {
      c.fillStyle = look.cap;
      c.beginPath();
      c.moveTo(hx - 27, hy - 7);
      c.quadraticCurveTo(hx - 27, hy - 38, hx + 1, hy - 38);
      c.quadraticCurveTo(hx + 26, hy - 38, hx + 27, hy - 11);
      c.closePath();
      c.fill();
      c.strokeStyle = LINE;
      c.lineWidth = 1.8;
      c.stroke();
      c.strokeStyle = look.capShade ?? look.cap;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(hx + 1, hy - 38);
      c.quadraticCurveTo(hx - 8, hy - 24, hx - 10, hy - 9);
      c.stroke();
      c.fillStyle = look.capShade ?? look.cap;
      c.beginPath();
      c.moveTo(hx + 18, hy - 13);
      c.lineTo(hx + 48, hy - 9);
      c.quadraticCurveTo(hx + 44, hy - 2, hx + 18, hy - 5);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(hx + 8, hy - 16);
      c.lineTo(hx + 13, hy - 25);
      c.lineTo(hx + 18, hy - 16);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(hx + 1, hy - 38, 3.5, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** Adds the backpack's body to the current path (a new path): rounded, a little wider at the bottom. */
function packBody(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ top) {
  c.beginPath();
  c.moveTo(-74, top + 20);
  c.quadraticCurveTo(-44, top + 6, -12, top + 20);
  c.quadraticCurveTo(-4, top + 66, -10, top + 112);
  c.quadraticCurveTo(-44, top + 124, -80, top + 112);
  c.quadraticCurveTo(-86, top + 66, -74, top + 20);
  c.closePath();
}

/**
 * The pattern on the backpack, clipped to its body: light marks over its colour.
 * @param {CanvasRenderingContext2D} c
 * @param {PackLook} pack
 * @param {number} top
 */
function drawPackPattern(c, pack, top) {
  const kind = pack.pattern ?? 'none';
  if (kind === 'none') return;
  c.save();
  packBody(c, top);
  c.clip();
  c.fillStyle = 'rgba(255,255,255,0.32)';
  c.strokeStyle = 'rgba(255,255,255,0.32)';
  if (kind === 'stripes') {
    for (let i = 0; i < 5; i++) c.fillRect(-90, top + 22 + i * 22, 90, 8);
  } else if (kind === 'dots') {
    for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.arc(-76 + k * 20 + (r % 2) * 10, top + 26 + r * 18, 3.6, 0, Math.PI * 2);
      c.fill();
    }
  } else if (kind === 'checks') {
    for (let i = 0; i < 4; i++) c.fillRect(-82 + i * 20, top, 8, 130);
    for (let i = 0; i < 6; i++) c.fillRect(-90, top + 18 + i * 20, 90, 8);
  } else if (kind === 'stars') {
    for (const [sx, sy] of [[-64, 34], [-30, 46], [-70, 80], [-38, 92], [-52, 62], [-24, 100]]) star(c, sx, top + sy, 6);
  } else if (kind === 'mountains') {
    c.beginPath();
    for (const [mx, my] of [[-80, 70], [-46, 96], [-60, 40]]) {
      c.moveTo(mx, top + my);
      c.lineTo(mx + 13, top + my - 18);
      c.lineTo(mx + 20, top + my - 9);
      c.lineTo(mx + 26, top + my - 15);
      c.lineTo(mx + 38, top + my);
      c.closePath();
    }
    c.fill();
  }
  c.restore();
}

/** A small five-pointed star, filled. */
function star(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r * 0.45 : r;
    if (i) c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    else c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
  c.fill();
}

/**
 * The little charm hanging from the zipper's puller, swinging with the walk.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind  none, edelweiss, compass, bell, flag
 * @param {number} x  where it hangs from
 * @param {number} y
 * @param {number} t
 */
export function drawCharm(c, kind, x, y, t) {
  if (kind === 'none') return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 3) * 0.25);
  c.strokeStyle = '#c9c9c9';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 6);
  c.stroke();
  c.translate(0, 13);
  if (kind === 'edelweiss') {
    c.fillStyle = '#f6f4ec';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.ellipse(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 4, 2, a, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#e0b52c';
    c.beginPath();
    c.arc(0, 0, 2.4, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'compass') {
    c.fillStyle = '#d4a017';
    c.beginPath();
    c.arc(0, 0, 7, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fbf6e8';
    c.beginPath();
    c.arc(0, 0, 5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#d32f2f';
    c.beginPath();
    c.moveTo(0, -4.5);
    c.lineTo(1.6, 0);
    c.lineTo(-1.6, 0);
    c.closePath();
    c.fill();
  } else if (kind === 'bell') {
    c.fillStyle = '#e0b52c';
    c.beginPath();
    c.moveTo(-6, 4);
    c.quadraticCurveTo(-6, -7, 0, -7);
    c.quadraticCurveTo(6, -7, 6, 4);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a6a10';
    c.beginPath();
    c.arc(0, 5, 2, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'flag') {
    c.fillStyle = '#8a6a40';
    c.fillRect(-1, -7, 2, 15);
    c.fillStyle = '#1f5fbf';
    c.fillRect(1, -7, 4, 7);
    c.fillStyle = '#f2c014';
    c.fillRect(5, -7, 4, 7);
    c.fillStyle = '#d32f2f';
    c.fillRect(9, -7, 4, 7);
  }
  c.restore();
}

/** The outline of the T-shirt (a new path). */
function shirtPath(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ hipY, /** @type {number} */ lean) {
  c.beginPath();
  c.moveTo(-24, hipY + 6);
  c.quadraticCurveTo(0, hipY + 9, 26, hipY + 6);
  c.quadraticCurveTo(24 + lean, hipY - 40, 23 + lean, hipY - 76);
  c.quadraticCurveTo(12 + lean, hipY - 94, -6 + lean, hipY - 92);
  c.quadraticCurveTo(-22 + lean, hipY - 88, -22 + lean * 0.5, hipY - 72);
  c.quadraticCurveTo(-26, hipY - 30, -24, hipY + 6);
  c.closePath();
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
