/**
 * @file Bujor, the dog who goes up to Lacul Bucura and to Vârful Peleaga
 * with Bubu, and the two of them together on the trail (Retezat).
 *
 * Bujor is a Carpathian shepherd dog (ciobănesc carpatin) unless the player
 * chose another breed on the gear page (dog-breeds.js lists them): the
 * same painter draws them all, from the breed's colours, ears, tail, coat
 * pattern and size. The Carpathian shepherd as it is: a big, strong dog
 * with a wolf-grey coat, darker on the back, pale on the belly and legs, a
 * black mask round the muzzle, triangular ears falling flat against the
 * head, and a long bushy tail carried low.
 *
 * Seen from the side, walking to the right with a real walk: the legs move
 * in diagonal pairs (front left with hind right), each leg bending at the
 * joint as it swings forward; the head bobs, the tail sways. On a slope the
 * whole dog leans with the trail (TrailParty). Drawn with simple shapes,
 * about 50 path operations, nothing cached, no allocations in the frame.
 */

import { gear } from '../gear/gear.js';
import { BubuHiker } from './bubu-hiker.js';
import { breedOf } from './dog-breeds.js';

/** Ground covered by one full cycle of the legs. */
const STRIDE = 230;
/** Height of the dog at the shoulder, and length of its body (stage units, for the Carpathian shepherd). */
const WITHERS = 175;
const BODY = 250;
/** How far behind Bubu Bujor's chest is. */
const DOG_BEHIND = 160;
const NOSE = '#2a2522';

/** The dalmatian's spots: along the body (0 the hip … 1 the chest), down from the back, radius. */
const SPOTS = [
  [0.08, 0.3, 9], [0.2, 0.12, 7], [0.25, 0.55, 10], [0.36, 0.3, 6], [0.44, 0.72, 8], [0.5, 0.15, 9],
  [0.6, 0.45, 7], [0.68, 0.2, 6], [0.74, 0.62, 9], [0.84, 0.3, 7], [0.12, 0.75, 7], [0.92, 0.55, 6],
];

/**
 * A colour a little darker (the far legs), computed once per breed.
 * @param {string} hex
 * @param {number} k
 */
function darker(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (/** @type {number} */ v) => Math.round(v * k).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

export class Bujor {
  /** @param {string} [breed]  a breed's id (the one chosen on the gear page by default) */
  constructor(breed = gear().dog) {
    this.phase = 0;
    this.walk = 0;
    this.time = 0;
    /** Happy: the tail wags fast for a while. */
    this.happyLeft = 0;
    this.setBreed(breed);
  }

  /** @param {string} id */
  setBreed(id) {
    this.breed = breedOf(id);
    const b = this.breed;
    /** The breed's colours, with the far side's ready. */
    this.colors = {
      coat: b.coat,
      coatFar: darker(b.coat, 0.8),
      dark: b.dark,
      pale: b.pale,
      paleFar: darker(b.pale, 0.82),
      lower: b.legs === 'pale' ? b.pale : b.coat,
      lowerFar: darker(b.legs === 'pale' ? b.pale : b.coat, 0.82),
    };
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
    const k = this.breed.size;
    if (k === 1) {
      this.paint(c, x, y);
      return;
    }
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    this.paint(c, 0, 0);
    c.restore();
  }

  /**
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  paint(c, x, y) {
    const b = this.breed;
    const col = this.colors;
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
    this.leg(c, hip + 40, back + 84, y, ph + Math.PI, true, true);
    this.leg(c, x - 40, back + 90, y, ph, false, true);
    if (b.tail !== 'curl') this.tail(c, hip, back + 22);

    // the body, seen from the side: a level back, the croup a little rounded,
    // a deep chest reaching down to the elbows, the belly drawn up towards
    // the strong, rounded thigh
    c.fillStyle = col.coat;
    bodyPath(c, x, hip, back);
    c.fill();
    // a few soft locks of the long coat under the chest
    if (b.fluffy) {
      for (let i = 0; i < 3; i++) {
        const fx = x - 30 - i * 34;
        const fy = back + 124 - i * 4;
        c.beginPath();
        c.moveTo(fx + 16, fy - 6);
        c.quadraticCurveTo(fx + 4, fy + 14, fx - 12, fy - 4);
        c.fill();
      }
    }
    // the marks of the coat
    c.fillStyle = col.dark;
    if (b.pattern === 'saddle') {
      c.beginPath();
      c.moveTo(hip + 2, back + 14);
      c.quadraticCurveTo(hip + 10, back - 2, hip + 60, back + 1);
      c.quadraticCurveTo(x - 110, back + 4, x - 60, back - 7);
      c.bezierCurveTo(x - 70, back + 30, x - 120, back + 48, hip + 90, back + 46);
      c.quadraticCurveTo(hip + 30, back + 44, hip + 2, back + 14);
      c.closePath();
      c.fill();
    } else if (b.pattern === 'blanket') {
      c.beginPath();
      c.moveTo(hip - 6, back + 24);
      c.quadraticCurveTo(hip + 8, back - 4, hip + 60, back);
      c.quadraticCurveTo(x - 110, back + 4, x - 60, back - 8);
      c.bezierCurveTo(x - 50, back + 50, x - 90, back + 84, hip + 110, back + 84);
      c.quadraticCurveTo(hip + 40, back + 84, hip - 10, back + 60);
      c.closePath();
      c.fill();
    } else if (b.pattern === 'patches') {
      c.beginPath();
      c.ellipse(hip + 40, back + 34, 46, 30, -0.2, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(x - 70, back + 20, 30, 20, 0.1, 0, Math.PI * 2);
      c.fill();
    } else if (b.pattern === 'spots') {
      c.save();
      bodyPath(c, x, hip, back);
      c.clip();
      for (const [u, v, r] of SPOTS) {
        c.beginPath();
        c.arc(hip + u * BODY, back + v * 120, r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    // the pale front of the chest, and the belly of the breeds pale underneath
    c.fillStyle = col.pale;
    c.beginPath();
    c.moveTo(x + 18, back + 40);
    c.quadraticCurveTo(x + 32, back + 92, x - 6, back + 118);
    c.quadraticCurveTo(x - 26, back + 122, x - 34, back + 112);
    c.quadraticCurveTo(x - 4, back + 84, x + 18, back + 40);
    c.fill();
    if (b.legs === 'pale' && b.pattern !== 'saddle') {
      c.beginPath();
      c.moveTo(x - 20, back + 118);
      c.quadraticCurveTo(x - 60, back + 134, x - 112, back + 120);
      c.quadraticCurveTo(hip + 96, back + 106, hip + 66, back + 92);
      c.quadraticCurveTo(hip + 100, back + 112, x - 60, back + 116);
      c.closePath();
      c.fill();
    }
    // the line of the thigh
    c.strokeStyle = 'rgba(60,50,40,0.22)';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(hip + 22, back + 66, 48, -1.2, 1.4);
    c.stroke();
    if (b.tail === 'curl') this.curlTail(c, hip, back);

    this.leg(c, hip + 46, back + 86, y, ph, true, false);
    this.leg(c, x - 32, back + 92, y, ph + Math.PI, false, false);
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
    const col = this.colors;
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
    c.strokeStyle = far ? col.coatFar : col.coat;
    c.lineWidth = hind ? 40 : 32;
    c.beginPath();
    c.moveTo(x, y - 10);
    c.lineTo(jx, jy);
    c.stroke();
    c.strokeStyle = far ? col.lowerFar : col.lower;
    c.lineWidth = hind ? 25 : 23;
    c.beginPath();
    c.moveTo(jx, jy);
    c.lineTo(px, py);
    c.stroke();
    c.fillStyle = far ? col.lowerFar : col.lower;
    c.beginPath();
    c.ellipse(px + 8, py + 2, 17, 9, 0, 0, Math.PI * 2);
    c.fill();
  }

  /** The wag of the tail now (radians). @private */
  get wagAngle() {
    return this.happyLeft > 0 ? Math.sin(this.time * 18) * 0.5 : Math.sin(this.time * 2.4 + this.phase * 0.5) * 0.12;
  }

  /**
   * The tail, as the breed carries it: long and bushy, low like a sabre;
   * with long fringes; thick and straight; or thin and carried high.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   */
  tail(c, x, y) {
    const b = this.breed;
    const col = this.colors;
    const wag = this.wagAngle;
    c.save();
    c.translate(x, y);
    c.fillStyle = col.coat;
    if (b.tail === 'whip') {
      c.rotate(2.3 + wag);
      c.beginPath();
      c.moveTo(-8, 0);
      c.quadraticCurveTo(-12, 60, -2, 110);
      c.quadraticCurveTo(4, 114, 6, 108);
      c.quadraticCurveTo(10, 60, 8, 0);
      c.closePath();
      c.fill();
      if (b.tailTip) {
        c.fillStyle = col.pale;
        c.beginPath();
        c.moveTo(-5, 86);
        c.quadraticCurveTo(-4, 112, 2, 112);
        c.quadraticCurveTo(7, 110, 7, 86);
        c.closePath();
        c.fill();
      }
    } else if (b.tail === 'otter') {
      c.rotate(1.15 + wag);
      c.beginPath();
      c.moveTo(-14, 0);
      c.quadraticCurveTo(-14, 70, -2, 112);
      c.quadraticCurveTo(4, 118, 8, 110);
      c.quadraticCurveTo(16, 70, 14, 0);
      c.closePath();
      c.fill();
    } else {
      const feather = b.tail === 'feather';
      c.rotate((feather ? 0.75 : 0.95) + wag);
      c.beginPath();
      c.moveTo(-10, 0);
      c.quadraticCurveTo(-26, 60, -8, 130);
      c.quadraticCurveTo(6, 150, 18, 128);
      if (feather) {
        // the long fringes under the tail
        c.lineTo(30, 110);
        c.lineTo(22, 100);
        c.lineTo(34, 80);
        c.lineTo(24, 70);
        c.lineTo(34, 48);
        c.lineTo(20, 40);
      }
      c.quadraticCurveTo(26, 60, 12, 0);
      c.closePath();
      c.fill();
      c.fillStyle = b.tailTip ? col.pale : col.dark;
      c.beginPath();
      c.moveTo(-6, 110);
      c.quadraticCurveTo(4, 152, 18, 124);
      c.quadraticCurveTo(8, 132, -6, 110);
      c.fill();
    }
    c.restore();
  }

  /**
   * The husky's tail, curled up over the back, its pale underside showing:
   * it grows out of the croup (its root inside the body) and its tip comes
   * down to lie on the back, so it never floats over the dog.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} hip
   * @param {number} back
   */
  curlTail(c, hip, back) {
    const col = this.colors;
    const wag = this.wagAngle * 0.5;
    c.save();
    c.translate(hip + 18, back - 8);
    c.rotate(wag);
    c.lineCap = 'round';
    c.strokeStyle = col.coat;
    c.lineWidth = 28;
    c.beginPath();
    c.moveTo(-2, 26);
    c.bezierCurveTo(-30, -4, -24, -58, 10, -58);
    c.bezierCurveTo(42, -58, 48, -22, 24, 2);
    c.stroke();
    // the pale fur on the inside of the curl
    c.strokeStyle = col.pale;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(-10, -10);
    c.bezierCurveTo(-12, -40, 0, -46, 10, -46);
    c.bezierCurveTo(30, -46, 34, -24, 22, -10);
    c.stroke();
    c.restore();
  }

  /**
   * The head: the skull and the muzzle, the face's marks (a dark mask, the
   * husky's pale face with its dark cap, a white blaze), the ear as the
   * breed carries it, the eye, the tongue (the dog is warm from climbing).
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} back
   * @param {number} ph
   */
  head(c, x, back, ph) {
    const b = this.breed;
    const col = this.colors;
    const nod = Math.sin(ph * 2) * 4 * this.walk;
    const hx = x + 30;
    const hy = back - 40 + nod;
    // the neck (with its thick ruff, for the long-coated breeds)
    c.fillStyle = col.coat;
    c.beginPath();
    c.moveTo(x - 60, back + 10);
    c.quadraticCurveTo(x - 30, hy - 10, hx, hy - 20);
    c.lineTo(hx + 20, hy + 40);
    c.quadraticCurveTo(x + 30, back + 60, x + 10, back + 80);
    c.closePath();
    c.fill();
    if (b.fluffy) {
      if (b.collar) c.fillStyle = col.pale;
      c.beginPath();
      c.moveTo(hx - 28, hy - 18);
      c.quadraticCurveTo(x - 78, back - 6, x - 58, back + 48);
      c.lineTo(hx, hy + 24);
      c.closePath();
      c.fill();
    }
    c.fillStyle = col.pale;
    c.beginPath();
    c.moveTo(hx + 4, hy + 40);
    c.quadraticCurveTo(x + 30, back + 50, x + 14, back + 78);
    c.quadraticCurveTo(x + 4, back + 40, hx + 4, hy + 40);
    c.fill();
    // the skull and the muzzle
    const husky = b.face === 'husky';
    c.fillStyle = husky ? col.pale : col.coat;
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
    if (b.face === 'mask') {
      c.fillStyle = b.pattern === 'blanket' ? col.dark : '#2e2a26';
      c.beginPath();
      c.moveTo(hx + 46, hy - 6);
      c.quadraticCurveTo(hx + 74, hy - 4, hx + 84, hy + 10);
      c.quadraticCurveTo(hx + 84, hy + 30, hx + 62, hy + 34);
      c.quadraticCurveTo(hx + 50, hy + 22, hx + 46, hy - 6);
      c.fill();
    } else if (husky) {
      // the dark cap over the head, down round the eye like goggles
      c.fillStyle = col.coat;
      c.beginPath();
      c.moveTo(hx - 38, hy + 18);
      c.quadraticCurveTo(hx - 44, hy - 40, hx + 6, hy - 42);
      c.quadraticCurveTo(hx + 40, hy - 40, hx + 52, hy - 14);
      c.quadraticCurveTo(hx + 40, hy - 18, hx + 34, hy - 2);
      c.quadraticCurveTo(hx + 22, hy + 4, hx + 18, hy - 12);
      c.quadraticCurveTo(hx - 4, hy - 4, hx - 10, hy + 20);
      c.closePath();
      c.fill();
    } else if (b.face === 'blaze') {
      // a white stripe down the face, and the white muzzle
      c.fillStyle = col.pale;
      c.beginPath();
      c.moveTo(hx + 14, hy - 40);
      c.quadraticCurveTo(hx + 26, hy - 42, hx + 30, hy - 14);
      c.quadraticCurveTo(hx + 60, hy - 6, hx + 84, hy + 10);
      c.quadraticCurveTo(hx + 84, hy + 30, hx + 62, hy + 34);
      c.lineTo(hx + 30, hy + 34);
      c.quadraticCurveTo(hx + 24, hy + 6, hx + 20, hy - 14);
      c.closePath();
      c.fill();
    }
    // the nose
    c.fillStyle = NOSE;
    c.beginPath();
    c.ellipse(hx + 83, hy + 9, 9, 7, 0, 0, Math.PI * 2);
    c.fill();
    // the mouth, a little open, the tongue
    c.fillStyle = '#d9707a';
    c.beginPath();
    c.ellipse(hx + 58, hy + 38, 10, 6, 0.2, 0, Math.PI * 2);
    c.fill();
    // the eye
    c.fillStyle = b.eye;
    c.beginPath();
    c.ellipse(hx + 34, hy - 8, 5, 4.4, 0, 0, Math.PI * 2);
    c.fill();
    if (b.eye !== '#3b2412') {
      c.fillStyle = '#1b1b1b';
      c.beginPath();
      c.arc(hx + 34.5, hy - 8, 2.2, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(hx + 35.5, hy - 9.5, 1.4, 0, Math.PI * 2);
    c.fill();
    // the ear, as the breed carries it
    c.fillStyle = b.earColor;
    c.beginPath();
    if (b.ear === 'erect' || b.ear === 'tipped') {
      c.moveTo(hx - 22, hy - 26);
      c.lineTo(b.ear === 'tipped' ? hx - 8 : hx - 10, b.ear === 'tipped' ? hy - 66 : hy - 82);
      c.lineTo(hx + 12, hy - 34);
      c.closePath();
      c.fill();
      if (b.ear === 'tipped') {
        // the tip, folded forward
        c.beginPath();
        c.moveTo(hx - 12, hy - 62);
        c.lineTo(hx - 3, hy - 70);
        c.lineTo(hx + 10, hy - 50);
        c.closePath();
        c.fill();
      } else {
        c.fillStyle = '#d99a9a';
        c.beginPath();
        c.moveTo(hx - 14, hy - 32);
        c.lineTo(hx - 10, hy - 70);
        c.lineTo(hx + 4, hy - 36);
        c.closePath();
        c.fill();
      }
    } else if (b.ear === 'floppy') {
      c.moveTo(hx - 18, hy - 32);
      c.quadraticCurveTo(hx + 8, hy - 40, hx + 14, hy - 26);
      c.quadraticCurveTo(hx + 16, hy + 20, hx + 2, hy + 36);
      c.quadraticCurveTo(hx - 14, hy + 40, hx - 18, hy + 20);
      c.quadraticCurveTo(hx - 26, hy - 10, hx - 18, hy - 32);
      c.closePath();
      c.fill();
    } else {
      c.moveTo(hx - 14, hy - 30);
      c.quadraticCurveTo(hx + 10, hy - 36, hx + 16, hy - 26);
      c.lineTo(hx + 2, hy + 16);
      c.closePath();
      c.fill();
    }
  }
}

/**
 * The outline of the body (a new path).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x     the chest
 * @param {number} hip
 * @param {number} back
 */
function bodyPath(c, x, hip, back) {
  c.beginPath();
  c.moveTo(hip - 8, back + 22);
  c.quadraticCurveTo(hip + 8, back - 4, hip + 60, back);
  c.quadraticCurveTo(x - 110, back + 4, x - 60, back - 8);
  c.quadraticCurveTo(x - 8, back - 8, x + 18, back + 40);
  c.quadraticCurveTo(x + 32, back + 92, x - 6, back + 118);
  c.quadraticCurveTo(x - 60, back + 134, x - 112, back + 120);
  c.quadraticCurveTo(hip + 96, back + 106, hip + 66, back + 92);
  c.bezierCurveTo(hip + 50, back + 128, hip - 26, back + 124, hip - 22, back + 64);
  c.quadraticCurveTo(hip - 20, back + 34, hip - 8, back + 22);
  c.closePath();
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
   * @param {(dx: number) => number} [groundAt]  the trail's height dx behind or ahead of Bubu, relative to y
   */
  draw(c, x, y, groundAt) {
    // Bujor walks on the trail behind Bubu: on a slope his body follows it,
    // his front paws and his hind paws both on the trail
    const front = y + (groundAt ? groundAt(-DOG_BEHIND) : 0);
    const hind = y + (groundAt ? groundAt(-DOG_BEHIND - BODY) : 0);
    c.save();
    c.translate(x - DOG_BEHIND, front);
    c.rotate(Math.atan2(front - hind, BODY));
    this.dog.draw(c, 0, 0);
    c.restore();
    this.bubu.draw(c, x, y);
  }

  /** How dark it is: Bubu lights her lantern. */
  get lamp() {
    return this.bubu.lamp;
  }

  set lamp(k) {
    this.bubu.lamp = k;
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {number} x
   * @param {number} y
   * @param {(dx: number) => number} [groundAt]
   */
  drawLight(c, x, y, groundAt) {
    this.bubu.drawLight(c, x, y, groundAt);
  }
}
