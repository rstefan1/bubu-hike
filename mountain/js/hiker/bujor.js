/**
 * @file Bujor, the Carpathian shepherd dog (ciobănesc carpatin) who goes
 * up to Lacul Bucura and to Vârful Peleaga with Bubu, and the two of them
 * together on the trail (Retezat).
 *
 * The breed as it is: a big, strong dog with a wolf-grey coat, darker on
 * the back, pale on the belly and legs, a black mask round the muzzle,
 * triangular ears falling flat against the head, and a long bushy tail
 * carried low. Seen from the side, walking to the right with a real walk:
 * the legs move in diagonal pairs (front left with hind right), each leg
 * bending at the joint as it swings forward; the head bobs, the tail sways.
 * Drawn with simple shapes, about 40 path operations, nothing cached.
 */

import { BubuHiker } from './bubu-hiker.js';

/** Ground covered by one full cycle of the legs. */
const STRIDE = 230;
/** Height of the dog at the shoulder, and length of its body (stage units). */
const WITHERS = 175;
const BODY = 250;

const COAT = '#8d8273';
const COAT_DARK = '#5f574c';
const COAT_PALE = '#c9bea9';
const MASK = '#2e2a26';

export class Bujor {
  constructor() {
    this.phase = 0;
    this.walk = 0;
    this.time = 0;
    /** Happy: the tail wags fast for a while. */
    this.happyLeft = 0;
  }

  /**
   * @param {number} dt
   * @param {number} speed
   * @param {number} distance
   */
  update(dt, speed, distance) {
    this.time += dt;
    this.phase = (distance / STRIDE) * Math.PI * 2;
    this.walk += (Math.min(1, speed / 120) - this.walk) * Math.min(1, dt * 6);
    if (this.happyLeft > 0) this.happyLeft -= dt;
  }

  /** The dog is glad (the tail wags). */
  wag() {
    this.happyLeft = 1.6;
  }

  /**
   * Draws the dog with its feet on y, its chest at x.
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  draw(c, x, y) {
    const w = this.walk;
    const ph = this.phase;
    const bob = Math.abs(Math.sin(ph)) * 4 * w;
    const back = y - WITHERS - bob;
    const hip = x - BODY;

    c.fillStyle = 'rgba(60,40,20,0.22)';
    c.beginPath();
    c.ellipse(x - BODY / 2, y + 2, BODY * 0.62, 10, 0, 0, Math.PI * 2);
    c.fill();

    // the far legs (darker), then the tail, the body, the near legs, the head
    this.leg(c, hip + 40, back + 82, y, ph + Math.PI, true, true);
    this.leg(c, x - 46, back + 80, y, ph, false, true);
    this.tail(c, hip + 6, back + 26);

    // the body: a big, deep-chested, sturdy dog, the thick coat ruffled at the edges
    c.fillStyle = COAT;
    c.beginPath();
    c.moveTo(hip - 14, back + 40);
    c.quadraticCurveTo(hip - 4, back - 4, hip + 70, back - 2);
    c.quadraticCurveTo(x - 90, back - 8, x - 30, back - 16);
    c.quadraticCurveTo(x + 30, back + 10, x + 24, back + 80);
    // the ruffled fur under the chest and the belly
    for (let k = 0; k <= 10; k++) {
      const fx = x + 10 - k * ((x + 10 - hip - 20) / 10);
      c.lineTo(fx + 8, back + 126 - (k > 7 ? (k - 7) * 8 : 0));
      c.lineTo(fx - 4, back + 138 - (k > 7 ? (k - 7) * 8 : 0));
    }
    c.quadraticCurveTo(hip - 20, back + 110, hip - 14, back + 40);
    c.closePath();
    c.fill();
    // the darker saddle over the back, ruffled at its lower edge
    c.fillStyle = COAT_DARK;
    c.beginPath();
    c.moveTo(hip + 4, back + 14);
    c.quadraticCurveTo(hip + 70, back - 8, x - 40, back - 14);
    for (let k = 0; k <= 8; k++) {
      const fx = x - 50 - k * ((x - 50 - hip - 10) / 8);
      c.lineTo(fx, back + 40 + (k % 2) * 10);
    }
    c.closePath();
    c.fill();
    // the pale underside
    c.fillStyle = COAT_PALE;
    c.beginPath();
    c.moveTo(x + 16, back + 92);
    for (let k = 0; k <= 8; k++) {
      const fx = x + 6 - k * ((x + 6 - hip - 60) / 8);
      c.lineTo(fx + 6, back + 124);
      c.lineTo(fx - 4, back + 136);
    }
    c.lineTo(hip + 60, back + 112);
    c.quadraticCurveTo(x - 60, back + 118, x + 16, back + 92);
    c.closePath();
    c.fill();

    this.leg(c, hip + 50, back + 84, y, ph, true, false);
    this.leg(c, x - 34, back + 82, y, ph + Math.PI, false, false);
    this.head(c, x, back, ph);
  }

  /**
   * One leg, from where it leaves the body to the paw on the ground: it
   * swings forward and back, the paw lifts while it swings forward, and it
   * bends at the joint (hind legs at the hock, backwards; front legs at the
   * wrist, a little).
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y        where the leg leaves the body
   * @param {number} groundY  the ground under the dog
   * @param {number} ph
   * @param {boolean} hind
   * @param {boolean} far
   */
  leg(c, x, y, groundY, ph, hind, far) {
    const w = this.walk;
    const reach = groundY - y;
    const lift = Math.max(0, Math.cos(ph)) * 22 * w;
    const px = x + Math.sin(ph) * reach * 0.36 * w;
    const py = groundY - 6 - lift;
    // the joint, a little behind the straight line from the body to the paw
    const jx = (x + px) / 2 + (hind ? -20 : 6) - lift * 0.3;
    const jy = y + reach * (hind ? 0.55 : 0.5);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = far ? COAT_DARK : COAT;
    c.lineWidth = hind ? 40 : 32;
    c.beginPath();
    c.moveTo(x, y - 10);
    c.lineTo(jx, jy);
    c.stroke();
    c.strokeStyle = far ? '#a39882' : COAT_PALE;
    c.lineWidth = hind ? 25 : 23;
    c.beginPath();
    c.moveTo(jx, jy);
    c.lineTo(px, py);
    c.stroke();
    c.fillStyle = far ? '#a39882' : COAT_PALE;
    c.beginPath();
    c.ellipse(px + 8, py + 2, 17, 9, 0, 0, Math.PI * 2);
    c.fill();
  }

  /**
   * The long bushy tail, carried low like a sabre, swaying.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  tail(c, x, y) {
    const wag = this.happyLeft > 0 ? Math.sin(this.time * 18) * 0.5 : Math.sin(this.time * 2.4 + this.phase * 0.5) * 0.12;
    c.save();
    c.translate(x, y);
    c.rotate(0.95 + wag);
    c.fillStyle = COAT;
    c.beginPath();
    c.moveTo(-10, 0);
    c.quadraticCurveTo(-26, 60, -8, 130);
    c.quadraticCurveTo(6, 150, 18, 128);
    c.quadraticCurveTo(26, 60, 12, 0);
    c.closePath();
    c.fill();
    c.fillStyle = COAT_DARK;
    c.beginPath();
    c.moveTo(-6, 110);
    c.quadraticCurveTo(4, 152, 18, 124);
    c.quadraticCurveTo(8, 132, -6, 110);
    c.fill();
    c.restore();
  }

  /**
   * The head: a strong skull, the black mask on the muzzle, the ear falling
   * flat, a calm eye.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} back
   * @param {number} ph
   */
  head(c, x, back, ph) {
    const nod = Math.sin(ph * 2) * 4 * this.walk;
    const hx = x + 30;
    const hy = back - 40 + nod;
    // the neck, with its thick ruff
    c.fillStyle = COAT;
    c.beginPath();
    c.moveTo(x - 60, back + 10);
    c.quadraticCurveTo(x - 30, hy - 10, hx, hy - 20);
    c.lineTo(hx + 20, hy + 40);
    c.quadraticCurveTo(x + 30, back + 60, x + 10, back + 80);
    c.closePath();
    c.fill();
    // the ruff: long fur round the neck
    c.beginPath();
    c.moveTo(hx - 30, hy - 10);
    for (let k = 0; k <= 6; k++) c.lineTo(hx - 34 - k * 6 + (k % 2) * 14, hy + 4 + k * 16);
    c.lineTo(x - 50, back + 40);
    c.lineTo(hx - 10, hy + 20);
    c.closePath();
    c.fill();
    c.fillStyle = COAT_PALE;
    c.beginPath();
    c.moveTo(hx + 4, hy + 40);
    c.quadraticCurveTo(x + 30, back + 50, x + 14, back + 78);
    c.quadraticCurveTo(x + 4, back + 40, hx + 4, hy + 40);
    c.fill();
    // the skull and the muzzle
    c.fillStyle = COAT;
    c.beginPath();
    c.ellipse(hx + 6, hy, 46, 42, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(hx + 30, hy - 14);
    c.quadraticCurveTo(hx + 70, hy - 4, hx + 84, hy + 10);
    c.quadraticCurveTo(hx + 84, hy + 30, hx + 62, hy + 34);
    c.lineTo(hx + 22, hy + 34);
    c.closePath();
    c.fill();
    // the black mask and the nose
    c.fillStyle = MASK;
    c.beginPath();
    c.moveTo(hx + 46, hy - 6);
    c.quadraticCurveTo(hx + 74, hy - 4, hx + 84, hy + 10);
    c.quadraticCurveTo(hx + 84, hy + 30, hx + 62, hy + 34);
    c.quadraticCurveTo(hx + 50, hy + 22, hx + 46, hy - 6);
    c.fill();
    c.beginPath();
    c.ellipse(hx + 83, hy + 9, 9, 7, 0, 0, Math.PI * 2);
    c.fill();
    // the mouth, a little open (the dog is warm from climbing), the tongue
    c.fillStyle = '#d9707a';
    c.beginPath();
    c.ellipse(hx + 58, hy + 38, 10, 6, 0.2, 0, Math.PI * 2);
    c.fill();
    // the eye
    c.fillStyle = '#3b2412';
    c.beginPath();
    c.ellipse(hx + 34, hy - 8, 5, 4.4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(hx + 35.5, hy - 9.5, 1.4, 0, Math.PI * 2);
    c.fill();
    // the ear, triangular, falling flat
    c.fillStyle = COAT_DARK;
    c.beginPath();
    c.moveTo(hx - 14, hy - 30);
    c.quadraticCurveTo(hx + 10, hy - 36, hx + 16, hy - 26);
    c.lineTo(hx + 2, hy + 16);
    c.closePath();
    c.fill();
  }
}

/**
 * Bubu and Bujor on the trail together: Bubu hops ahead, Bujor walks right
 * behind her, watching over her as a shepherd dog watches over its flock.
 * To the rest of the game they are one hiker; Bubu is the one the child
 * touches.
 */
export class TrailParty {
  constructor() {
    this.bubu = new BubuHiker();
    this.dog = new Bujor();
    this.length = 420;
    /** Room needed behind Bubu: Bujor's whole body and tail. */
    this.behind = 470;
  }

  /**
   * @param {number} dt
   * @param {number} speed
   * @param {number} distance
   */
  update(dt, speed, distance) {
    this.bubu.update(dt, speed, distance);
    this.dog.update(dt, speed, distance);
  }

  /** @param {'joy' | 'sad'} kind */
  react(kind) {
    this.bubu.react(kind);
    if (kind === 'joy') this.dog.wag();
  }

  /** @param {boolean} visible */
  setBubuVisible(visible) {
    this.bubu.setBubuVisible(visible);
  }

  spin() {
    const spun = this.bubu.spin();
    if (spun) this.dog.wag();
    return spun;
  }

  /** @param {number} x */
  lookAt(x) {
    this.bubu.lookAt(x);
  }

  /**
   * @param {number} x
   * @param {number} y
   */
  bubuAt(x, y) {
    return this.bubu.bubuAt(x, y);
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {number} x  Bubu's feet
   * @param {number} y
   */
  draw(c, x, y) {
    this.dog.draw(c, x - 160, y);
    this.bubu.draw(c, x, y);
  }
}
