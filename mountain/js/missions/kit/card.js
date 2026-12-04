/**
 * @file The card of a travel mission: what Bubu holds up while the hiker is
 * stopped (a map, a watch, a drawing of the slope ahead), drawn in its own
 * design units inside the box TrailStopsMission#cardView gives. A wooden
 * frame around a paper sheet, a title on top, and a button drawn on it.
 */

import { fillRoundRect } from '../../../../shared/js/gfx/shapes.js';
import { drawGlassBox } from '../../../../shared/js/gfx/ui-style.js';

/** The font of the cards (design units). @param {number} size @param {number} [weight] */
export const cardFont = (size, weight = 800) => `${weight} ${size}px "Baloo 2", system-ui, sans-serif`;

/**
 * The frame and the sheet, with a title.
 * @param {CanvasRenderingContext2D} c
 * @param {number} w
 * @param {number} h
 * @param {string} title
 * @param {{paper?: string}} [o]
 */
export function drawCard(c, w, h, title, o = {}) {
  fillRoundRect(c, 8, 10, w, h, 22, 'rgba(0,0,0,0.25)');
  const frame = c.createLinearGradient(0, 0, 0, h);
  frame.addColorStop(0, '#a8743f');
  frame.addColorStop(1, '#6d4423');
  fillRoundRect(c, 0, 0, w, h, 22, /** @type {any} */ (frame));
  // the grain of the wood
  c.strokeStyle = 'rgba(60,35,15,0.25)';
  c.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(16, 6 + i * 2.4);
    c.quadraticCurveTo(w / 2, 2 + i * 2.6 + (i % 2) * 4, w - 16, 7 + i * 2.2);
    c.stroke();
  }
  fillRoundRect(c, 14, 54, w - 28, h - 68, 14, o.paper ?? '#fbf3df');
  c.fillStyle = '#fff8e6';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = cardFont(30);
  c.fillText(title, w / 2, 30, w - 40);
}

/**
 * A button drawn on a card.
 * @param {CanvasRenderingContext2D} c
 * @param {{x: number, y: number, w: number, h: number}} b
 * @param {string} label
 * @param {{wrong?: number, glow?: number}} [o]  wrong: seconds since a wrong press (it shakes); glow: 0..1
 */
export function drawCardButton(c, b, label, o = {}) {
  const shake = o.wrong !== undefined && o.wrong < 0.45 ? Math.sin(o.wrong * 40) * 6 : 0;
  if (o.wrong !== undefined && o.wrong < 1.2) fillRoundRect(c, b.x - 4 + shake, b.y - 4, b.w + 8, b.h + 8, 20, '#e53935');
  else if (o.glow) fillRoundRect(c, b.x - 5, b.y - 5, b.w + 10, b.h + 10, 22, `rgba(255,207,63,${o.glow})`);
  drawGlassBox(c, b.x + shake, b.y, b.w, b.h, { radius: 18, active: true });
  c.fillStyle = '#ffffff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = cardFont(28);
  c.fillText(label, b.x + shake + b.w / 2, b.y + b.h / 2 + 2, b.w - 16);
}

/**
 * Is a point inside a box (with a margin)?
 * @param {{x: number, y: number}} p
 * @param {{x: number, y: number, w: number, h: number}} b
 * @param {number} [m=8]
 */
export const inBox = (p, b, m = 8) => p.x >= b.x - m && p.x <= b.x + b.w + m && p.y >= b.y - m && p.y <= b.y + b.h + m;

/**
 * The words of a card, centred, wrapped on up to two lines; never smaller
 * on screen than `minPx` CSS pixels (on a phone the card is drawn small,
 * and its words grow back).
 * @param {CanvasRenderingContext2D} c
 * @param {string} text
 * @param {number} x       the middle
 * @param {number} y       the middle of the words
 * @param {number} maxW
 * @param {number} perPx   design units per CSS pixel (see TrailStopsMission#cardPx)
 * @param {{size?: number, minPx?: number, color?: string}} [o]
 */
export function drawCardText(c, text, x, y, maxW, perPx, o = {}) {
  const size = Math.max(o.size ?? 24, (o.minPx ?? 15) * perPx);
  c.font = cardFont(size, 700);
  c.fillStyle = o.color ?? '#4a3a26';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (c.measureText(text).width <= maxW) {
    c.fillText(text, x, y);
    return;
  }
  // two lines, split at the space nearest the middle
  const words = text.split(' ');
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(c.measureText(words.slice(0, i).join(' ')).width - c.measureText(words.slice(i).join(' ')).width);
    if (d < gap) { gap = d; best = i; }
  }
  const lh = size * 1.08;
  c.fillText(words.slice(0, best).join(' '), x, y - lh / 2, maxW);
  c.fillText(words.slice(best).join(' '), x, y + lh / 2, maxW);
}
