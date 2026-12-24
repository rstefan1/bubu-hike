/**
 * @file The hint of the hikes' missions: a yellow oval label (a capsule,
 * its ends perfectly round) that stands just above the thing to touch and
 * says what to do with it. It has no pointed tip: an arrow on a label can
 * confuse a child (is it something to touch, or a direction to go?), so
 * the label is simply placed over the thing, which glows on its own.
 *
 * It works like the shared touch note (shared/js/gfx/hints.js), which
 * the train keeps: the same size on screen, bigger on phones, never wider
 * than the screen and always all on it.
 */

import { clamp } from '../../../shared/js/core/math.js';
import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { zoomed } from '../../../shared/js/gfx/ui-style.js';
import { fillTextIcons, measureTextIcons } from '../../../shared/js/ui/icons.js';

/** Height of the label (before it is enlarged), and the room between it and the point. */
const PILL_H = 46;
const PILL_GAP = 12;

/**
 * Draws the label with the middle of its bottom just above a point.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../shared/js/core/stage.js').Stage} stage
 * @param {number} x
 * @param {number} y      the point the label stands over
 * @param {string} text   what to do there
 * @param {{size?: number, left?: number, right?: number}} [o]  size: how much bigger than a usual label
 *   (to undo a scene's own scale); left, right: the edges it must stay between, if not the screen's
 */
export function drawHintPill(c, stage, x, y, text, o = {}) {
  c.font = '800 21px "Baloo 2", system-ui, sans-serif';
  const w = Math.max(150, measureTextIcons(c, text) + 44);
  const h = PILL_H;
  // the edges of the canvas in the units drawn now (through the camera's zoom, if any)
  const m = c.getTransform();
  const left = o.left ?? Math.max(stage.viewLeft, (0 - m.e) / m.a);
  const right = o.right ?? Math.min(stage.viewRight, (c.canvas.width - m.e) / m.a);
  const k = Math.min(stage.zoomedUi * (o.size ?? 1), (right - left - 20) / w);
  // kept on screen once enlarged (it is enlarged around the point)
  const shown = clamp(x - (w * k) / 2, left + 10, right - 10 - w * k);
  const bx = x + (shown - x) / k;
  zoomed(c, k, x, y, () => {
    c.font = '800 21px "Baloo 2", system-ui, sans-serif';
    const by = y - PILL_GAP - h;
    // a soft shadow, then the capsule
    fillRoundRect(c, bx, by + 3, w, h, h / 2, 'rgba(60,40,0,0.22)');
    fillRoundRect(c, bx, by, w, h, h / 2, '#ffcf3f');
    c.fillStyle = '#1b2440';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    fillTextIcons(c, text, bx + w / 2, by + h / 2 + 1);
  });
}
