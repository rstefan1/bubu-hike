/**
 * @file The trail itself: a band of beaten earth along the whole hike, with
 * small stones on it and a darker edge in front.
 *
 * It lies where the railway lies in the train game (the shared TRACK_Y), so
 * every shared mission that places things relative to the track places
 * them relative to the trail. Like the shared track, it is drawn every frame
 * (a few dozen simple shapes), in the near layer's band, so it shares the
 * time-of-day tint.
 */

import { TRACK_Y } from '../../../shared/js/world/track.js';

/** The middle line of the trail, where the hiker's feet are (stage units). */
export const TRAIL_Y = TRACK_Y + 12;
/** Half the width of the trail band (seen from the side, a strip of ground). */
const HALF = 22;
/** Distance between two possible stones. */
const STONE_STEP = 46;

/**
 * @typedef {object} TrailView
 * @property {number} distance  how far the hiker has walked (trail units)
 * @property {number} anchorX   screen x of the hiker
 * @property {number} left      leftmost visible x (stage units)
 * @property {number} right     rightmost visible x
 */

/** A number from 0 to 1 that is always the same for the same integer. */
function hash01(/** @type {number} */ n) {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Draws the trail.
 * @param {CanvasRenderingContext2D} c  in stage units (camera of the near layer)
 * @param {TrailView} v
 */
export function drawTrail(c, v) {
  const left = v.left - 10;
  const width = v.right - v.left + 20;
  c.fillStyle = '#c4a57a';
  c.fillRect(left, TRAIL_Y - HALF, width, HALF * 2);
  // the softer edge at the back, the darker, trodden edge in front
  c.fillStyle = '#b39467';
  c.fillRect(left, TRAIL_Y + HALF - 7, width, 7);
  c.fillStyle = 'rgba(120,150,80,0.55)';
  c.fillRect(left, TRAIL_Y - HALF - 3, width, 5);

  // stones, always at the same places of the trail
  const offset = v.distance - v.anchorX;
  const first = Math.floor((offset + v.left) / STONE_STEP) - 1;
  const last = Math.ceil((offset + v.right) / STONE_STEP) + 1;
  c.fillStyle = '#9e8a6c';
  for (let k = first; k <= last; k++) {
    const r = hash01(k);
    if (r < 0.45) continue;
    const x = k * STONE_STEP - offset + r * 30;
    const y = TRAIL_Y - HALF + 8 + hash01(k * 7 + 3) * (HALF * 2 - 16);
    c.beginPath();
    c.ellipse(x, y, 3 + r * 5, 2 + r * 2.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}
