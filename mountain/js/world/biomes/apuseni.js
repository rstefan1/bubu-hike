/**
 * @file The landscapes of the Apuseni hike (Padiș): three biomes, each
 * painting one tile of the far, middle and near layers of the shared
 * landscape (see shared/js/world/biomes/index.js for the painters' contract).
 *
 *   plateau  the karst plateau of Padiș: rolling green meadows with dolines
 *            (round hollows where the water sinks into the ground), groups
 *            of spruces, haystacks;
 *   spruce   the dense spruce forest between the meadows;
 *   karst    white limestone cliffs and boulders among the spruces, around
 *            the Ponor Fortresses and the ice caves.
 */

import { between } from '../../../../shared/js/core/random.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { LIMESTONE, drawBoulder, drawHaystack, drawRoundedRange, drawSpruce } from './summer.js';

/**
 * The spruces and haystacks just behind the trail, lowest and highest
 * (stage units; the hiking child is 300 tall, about 1.40 m): a spruce of the
 * Apuseni is 20–30 m tall, so it rises far above the child, out of the top
 * of the screen; a haystack is 3–4 m tall. They are drawn with the trail
 * (biome.back(), see trail.js), where nothing limits their height.
 */
const NEAR_SPRUCE = [480, 660];
/** A tone 0..1 for a thing behind the trail, from its place (neighbours differ). */
const toneOf = (/** @type {number} */ seed) => (((seed * 0.618034) % 1) + 1) % 1;
const HAYSTACK = [330, 390];

/**
 * Spruces along a ridge of the middle layer, in two rows.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} ridge
 * @param {number} gap  [min] distance between two trees
 * @param {(x: number) => boolean} [where]  only where this is true
 */
function midSpruces(c, rng, ridge, gap, where = () => true) {
  for (const row of [0, 1]) {
    let x = EDGE_MARGIN - 40 + row * 9;
    while (x < TILE_WIDTH - EDGE_MARGIN + 40) {
      if (where(x)) drawSpruce(c, x, ridge(x) + 8 + row * between(rng, 16, 36), between(rng, 36, 60) + row * 8, row ? 'mid' : 'far');
      x += between(rng, gap, gap * 1.8);
    }
  }
}

/**
 * The greens of the tall spruces in front, each tree one of them (so two
 * spruces side by side never melt into one): body, shade, outline.
 */
const TALL_SPRUCE_TONES = [
  ['#2f6d4a', '#245a3c', '#173d29'],
  ['#3a7a50', '#2c6542', '#1b4630'],
  ['#28623f', '#1f5034', '#123222'],
];

/**
 * A tall spruce just behind the trail, drawn in tiers of drooping boughs:
 * the left side in the sun, the right in shade, a thin dark outline round
 * every tier.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone  0..1, which green
 */
function drawTallSpruce(c, x, groundY, h, tone) {
  const [body, shade, line] = TALL_SPRUCE_TONES[Math.floor(tone * TALL_SPRUCE_TONES.length) % TALL_SPRUCE_TONES.length];
  const half = h * 0.24;
  // the trunk, seen under the lowest boughs
  c.fillStyle = '#5b3b26';
  c.fillRect(x - h * 0.018, groundY - h * 0.1, h * 0.036, h * 0.1);
  const tiers = 7;
  const step = (h * 0.86) / tiers;
  c.lineWidth = 2.5;
  c.lineJoin = 'round';
  c.strokeStyle = line;
  // from the lowest tier up, each covering the top of the one under it
  for (let i = tiers - 1; i >= 0; i--) {
    const top = groundY - h + i * step;
    const bottom = top + step * 1.7;
    const w = half * (0.22 + (0.78 * (i + 1)) / tiers);
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x + w * 0.45, bottom - step * 0.7, x + w, bottom);
    // the drooping tips of the boughs along the bottom of the tier
    c.quadraticCurveTo(x + w * 0.75, bottom - step * 0.28, x + w * 0.5, bottom - step * 0.08);
    c.quadraticCurveTo(x + w * 0.25, bottom - step * 0.3, x, bottom - step * 0.12);
    c.quadraticCurveTo(x - w * 0.25, bottom - step * 0.3, x - w * 0.5, bottom - step * 0.08);
    c.quadraticCurveTo(x - w * 0.75, bottom - step * 0.28, x - w, bottom);
    c.quadraticCurveTo(x - w * 0.45, bottom - step * 0.7, x, top);
    c.closePath();
    c.fill();
    c.stroke();
    // the shaded side
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(x, top + 2);
    c.quadraticCurveTo(x + w * 0.45, bottom - step * 0.7, x + w - 2, bottom - 2);
    c.quadraticCurveTo(x + w * 0.75, bottom - step * 0.28, x + w * 0.5, bottom - step * 0.08 - 1);
    c.quadraticCurveTo(x + w * 0.25, bottom - step * 0.3, x + w * 0.05, bottom - step * 0.14);
    c.closePath();
    c.fill();
  }
}

/**
 * A tall haystack (căpiță) just behind the trail: a rounded cone of hay on
 * its pole, the straw shown by a few curved strokes, the right side in
 * shade, a thin outline.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone  0..1: fresher or older hay
 */
function drawTallHaystack(c, x, groundY, h, tone) {
  const w = h * 0.48;
  const hay = tone < 0.5 ? '#dcb95c' : '#d2ab52';
  const hayShade = tone < 0.5 ? '#c09a43' : '#b38c3c';
  // the pole, sticking out of the top
  c.strokeStyle = '#5b3b26';
  c.lineWidth = Math.max(3, h * 0.025);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, groundY - h * 0.9);
  c.lineTo(x + h * 0.01, groundY - h * 1.14);
  c.stroke();
  // the stack
  c.fillStyle = hay;
  c.beginPath();
  c.moveTo(x - w, groundY);
  c.bezierCurveTo(x - w * 1.08, groundY - h * 0.55, x - w * 0.38, groundY - h * 1.02, x, groundY - h);
  c.bezierCurveTo(x + w * 0.38, groundY - h * 1.02, x + w * 1.08, groundY - h * 0.55, x + w, groundY);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(120,85,30,0.7)';
  c.lineWidth = 2.5;
  c.stroke();
  // the shaded side
  c.fillStyle = hayShade;
  c.beginPath();
  c.moveTo(x + w * 0.05, groundY - h * 0.99);
  c.bezierCurveTo(x + w * 0.38, groundY - h * 1.02, x + w * 1.08, groundY - h * 0.55, x + w - 1, groundY);
  c.lineTo(x + w * 0.3, groundY);
  c.bezierCurveTo(x + w * 0.5, groundY - h * 0.5, x + w * 0.3, groundY - h * 0.8, x + w * 0.05, groundY - h * 0.99);
  c.closePath();
  c.fill();
  // the straw: short curved strokes following the stack
  c.strokeStyle = 'rgba(140,100,35,0.55)';
  c.lineWidth = 2;
  c.beginPath();
  for (let row = 1; row <= 5; row++) {
    const v = row / 6;
    const ry = groundY - h * (1 - v) * 0.95;
    const rw = w * Math.min(1, 0.35 + v * 0.75);
    for (let k = -2; k <= 2; k++) {
      const sx = x + (k / 2.6) * rw;
      c.moveTo(sx - rw * 0.12, ry + 3);
      c.quadraticCurveTo(sx, ry - 3, sx + rw * 0.12, ry + 3);
    }
  }
  c.stroke();
  // the darker, trodden hay at its foot
  c.fillStyle = 'rgba(120,85,30,0.35)';
  c.beginPath();
  c.ellipse(x, groundY - 2, w * 1.02, h * 0.035, 0, 0, Math.PI * 2);
  c.fill();
}

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const plateau = {
  id: 'plateau',

  far(c, p) {
    drawRoundedRange(c, p, 190);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 120, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    // clumps of spruces on the gentle hills, open meadow between them
    const clumps = Array.from({ length: 3 }, () => [between(rng, 150, TILE_WIDTH - 150), between(rng, 90, 200)]);
    midSpruces(c, rng, ridge, 12, x => clumps.some(([cx, w]) => Math.abs(x - cx) < w));
    // dolines: round hollows in the meadow, darker inside
    const front = softRidge(rng, EDGE_Y.mid + 40, 40, 2);
    fillUnder(c, front, 800, pal.midShade);
    for (let i = 0; i < 3; i++) {
      const x = between(rng, 160, TILE_WIDTH - 160);
      const y = front(x) + between(rng, 20, 50);
      const w = between(rng, 50, 90);
      c.fillStyle = '#6f9d4d';
      c.beginPath();
      c.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#5e8a41';
      c.beginPath();
      c.ellipse(x, y + w * 0.05, w * 0.6, w * 0.12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // haystacks on the meadow
    for (let i = 0; i < 4; i++) {
      const x = between(rng, 120, TILE_WIDTH - 120);
      drawHaystack(c, x, front(x) + between(rng, 6, 30), between(rng, 26, 40));
    }
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // the meadow behind the trail: a few tall spruces and haystacks, taller than the hiker
  back(c, x, groundY, r, k, seed) {
    if (r < 0.1) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), toneOf(seed));
    else if (r < 0.2) drawTallHaystack(c, x, groundY, HAYSTACK[0] + k * (HAYSTACK[1] - HAYSTACK[0]), toneOf(seed));
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const spruce = {
  id: 'spruce',

  far(c, p) {
    drawRoundedRange(c, p, 230);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 210, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    midSpruces(c, rng, ridge, 10);
    const front = softRidge(rng, EDGE_Y.mid + 50, 60, 2);
    fillUnder(c, x => Math.min(800, front(x)), 800, '#3e7a4f');
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // the forest behind the trail: tall spruces, a clearing here and there
  back(c, x, groundY, r, k, seed) {
    if (r < 0.55) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), toneOf(seed));
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const karst = {
  id: 'karst',

  far(c, p) {
    drawRoundedRange(c, p, 230);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 170, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    // white limestone walls rising out of the forest, with spruces on top
    for (let i = 0; i < 3; i++) {
      const x = between(rng, 200, TILE_WIDTH - 260);
      const w = between(rng, 120, 220);
      const top = ridge(x + w / 2) - between(rng, 30, 70);
      const bottom = EDGE_Y.mid + 60;
      c.fillStyle = LIMESTONE.mid;
      c.beginPath();
      c.moveTo(x, bottom);
      c.lineTo(x + w * 0.08, top + 20);
      c.lineTo(x + w * 0.3, top);
      c.lineTo(x + w * 0.75, top + 8);
      c.lineTo(x + w, bottom);
      c.closePath();
      c.fill();
      c.fillStyle = LIMESTONE.shade;
      c.beginPath();
      c.moveTo(x + w * 0.75, top + 8);
      c.lineTo(x + w, bottom);
      c.lineTo(x + w * 0.6, bottom);
      c.closePath();
      c.fill();
      c.strokeStyle = LIMESTONE.crack;
      c.lineWidth = 1.5;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(x + w * 0.1, top + k * (bottom - top) / 4);
        c.lineTo(x + w * 0.85, top + k * (bottom - top) / 4 + between(rng, -6, 6));
        c.stroke();
      }
    }
    midSpruces(c, rng, ridge, 14);
    const front = softRidge(rng, EDGE_Y.mid + 50, 50, 2);
    fillUnder(c, x => Math.min(800, front(x)), 800, pal.midShade);
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // spruces among the limestone behind the trail
  back(c, x, groundY, r, k, seed) {
    if (r < 0.25) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), toneOf(seed));
    else if (r < 0.65) drawBoulder(c, x, groundY + 4, 60 + k * 90, 36 + k * 50);
  },
};

/** The biomes of the Apuseni hike, by id (see the segments of its trail data). */
export const APUSENI_BIOMES = Object.freeze({ plateau, spruce, karst });
