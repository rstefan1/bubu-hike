/**
 * @file The small birds of the spring forest, drawn in code, side on,
 * perched: the cuckoo (grey, a barred belly, a long tail), the great tit
 * (a black head with white cheeks, a yellow belly with a black stripe), the
 * great spotted woodpecker (black and white, red under the tail, clinging
 * to a trunk) and the chiffchaff (tiny, olive-brown, a pale stripe over the
 * eye). True sizes next to Bubu (150 tall; 250 units a metre): the cuckoo
 * is about 33 cm, the woodpecker 23 cm, the great tit 14 cm, the
 * chiffchaff 11 cm. Scenes may draw them at another scale.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';

/** @typedef {'cuckoo' | 'tit' | 'woodpecker' | 'chiffchaff'} SongbirdKind */

/** The length of each bird from beak to tail (stage units, true size). */
export const SONGBIRD_LENGTH = Object.freeze({ cuckoo: 82, woodpecker: 58, tit: 35, chiffchaff: 28 });

/** The colours of each bird: back, belly, head, the wing's darker feathers. */
const LOOKS = {
  cuckoo: { back: '#7b8590', belly: '#e9e6dc', head: '#7b8590', wing: '#5d6670' },
  tit: { back: '#6f8f5a', belly: '#f2d43a', head: '#1f1f22', wing: '#4c6a80' },
  woodpecker: { back: '#1f1f22', belly: '#efe9dd', head: '#1f1f22', wing: '#1f1f22' },
  chiffchaff: { back: '#8a8a52', belly: '#e3dcb6', head: '#8a8a52', wing: '#6b6a3e' },
};

/**
 * A bird perched with its feet at (x, y), facing right (`facing: -1` mirrors).
 * @param {CanvasRenderingContext2D} c
 * @param {SongbirdKind} kind
 * @param {number} x
 * @param {number} y
 * @param {number} [k=1]  scale over the true size
 * @param {{facing?: number, sing?: number}} [o]  sing: 0..1, the beak open
 */
export function drawSongbird(c, kind, x, y, k = 1, o = {}) {
  const L = SONGBIRD_LENGTH[kind] * k;
  const look = LOOKS[kind];
  const s = L / 100;
  c.save();
  c.translate(x, y);
  c.scale((o.facing ?? 1) * s, s);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (kind === 'woodpecker') {
    // upright against a trunk, its stiff tail pressed to the bark
    c.rotate(-1.1);
  }
  // the feet on the branch
  c.strokeStyle = '#5a4a3a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-4, -8);
  c.lineTo(-6, 0);
  c.moveTo(6, -8);
  c.lineTo(5, 0);
  c.stroke();
  // the tail, long for the cuckoo
  const tail = kind === 'cuckoo' ? 52 : kind === 'woodpecker' ? 34 : 26;
  c.fillStyle = look.wing;
  c.beginPath();
  c.moveTo(-20, -22);
  c.lineTo(-20 - tail, -6 - tail * 0.35);
  c.lineTo(-16 - tail, 2 - tail * 0.3);
  c.lineTo(-10, -12);
  c.closePath();
  c.fill();
  if (kind === 'cuckoo') {
    // the white spots on its tail
    c.fillStyle = '#ffffff';
    for (let i = 1; i < 4; i++) fillCircle(c, -20 - (tail * i) / 4, -12 - (tail * i * 0.32) / 4, 2.4);
  }
  // the body
  c.fillStyle = look.back;
  c.beginPath();
  c.ellipse(0, -24, 28, 18, -0.15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = look.belly;
  c.beginPath();
  c.ellipse(6, -18, 20, 12, -0.15, 0, Math.PI * 2);
  c.fill();
  if (kind === 'cuckoo') {
    // the fine dark bars across its belly
    c.strokeStyle = 'rgba(60,60,64,0.6)';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.moveTo(-6 + i * 4, -24 + i);
      c.lineTo(2 + i * 4, -22 + i);
    }
    c.stroke();
  }
  if (kind === 'tit') {
    // the black stripe down the yellow belly
    c.strokeStyle = '#1f1f22';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(16, -30);
    c.quadraticCurveTo(10, -18, 0, -10);
    c.stroke();
  }
  if (kind === 'woodpecker') {
    // the red under the tail, the white shoulder patch
    c.fillStyle = '#d32f2f';
    fillCircle(c, -14, -12, 7);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(-4, -30, 10, 5, -0.3, 0, Math.PI * 2);
    c.fill();
  }
  // the wing
  c.fillStyle = look.wing;
  c.beginPath();
  c.ellipse(-6, -28, 18, 9, -0.2, 0, Math.PI * 2);
  c.fill();
  if (kind === 'woodpecker') {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) fillCircle(c, -16 + i * 6, -28 + (i % 2) * 3, 1.8);
  }
  // the head
  const hx = 26;
  const hy = -38;
  c.fillStyle = look.head;
  fillCircle(c, hx, hy, 13);
  if (kind === 'tit') {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(hx + 2, hy + 2, 7, 5, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (kind === 'woodpecker') {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(hx + 1, hy + 3, 7, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#d32f2f';
    c.beginPath();
    c.ellipse(hx - 9, hy - 4, 4, 5, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (kind === 'chiffchaff') {
    c.strokeStyle = '#ece6c2';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(hx - 4, hy - 4);
    c.lineTo(hx + 9, hy - 5);
    c.stroke();
  }
  // the eye and the beak (open while it sings)
  c.fillStyle = kind === 'tit' || kind === 'woodpecker' ? '#ffffff' : '#1a1a1a';
  fillCircle(c, hx + 5, hy - 2, kind === 'tit' || kind === 'woodpecker' ? 0 : 2.6);
  c.fillStyle = '#1a1a1a';
  fillCircle(c, hx + 5, hy - 3, 2.4);
  const open = (o.sing ?? 0) * 6;
  const beak = kind === 'woodpecker' ? 16 : kind === 'cuckoo' ? 12 : 8;
  c.fillStyle = kind === 'cuckoo' ? '#c9a33a' : '#2a2a2a';
  c.beginPath();
  c.moveTo(hx + 11, hy - 3);
  c.lineTo(hx + 11 + beak, hy - 1 - open * 0.3);
  c.lineTo(hx + 11, hy + 1);
  c.closePath();
  c.fill();
  if (open > 0.5) {
    c.beginPath();
    c.moveTo(hx + 11, hy + 1);
    c.lineTo(hx + 11 + beak * 0.85, hy + 2 + open);
    c.lineTo(hx + 11, hy + 3);
    c.closePath();
    c.fill();
  }
  c.restore();
}
