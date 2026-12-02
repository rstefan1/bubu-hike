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

/** The greens of the bushes by the trail (hazel, juniper, young beech): body, light, shade. */
const BUSH_TONES = [
  ['#4f8a3c', '#67a24c', '#3b6e2e'],
  ['#3f7a45', '#56935a', '#2e5e35'],
  ['#5d9440', '#76ad52', '#467531'],
];

/**
 * A bush by the trail: a few round masses of leaves, lit from the left.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} tone  0..1
 */
function drawBush(c, x, groundY, w, tone) {
  const [body, light, shade] = BUSH_TONES[Math.floor(tone * BUSH_TONES.length) % BUSH_TONES.length];
  const h = w * 0.62;
  c.fillStyle = shade;
  c.beginPath();
  c.ellipse(x + w * 0.18, groundY - h * 0.38, w * 0.36, h * 0.4, 0, 0, Math.PI * 2);
  c.ellipse(x - w * 0.26, groundY - h * 0.32, w * 0.3, h * 0.34, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(x - w * 0.06, groundY - h * 0.58, w * 0.34, h * 0.42, 0, 0, Math.PI * 2);
  c.ellipse(x - w * 0.3, groundY - h * 0.36, w * 0.22, h * 0.28, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x - w * 0.16, groundY - h * 0.72, w * 0.16, h * 0.18, -0.3, 0, Math.PI * 2);
  c.fill();
}

/**
 * A fern of the forest floor: arching fronds.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} s  its size
 */
function drawFern(c, x, groundY, s) {
  c.strokeStyle = '#3f8a3a';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  for (let k = -3; k <= 3; k++) {
    c.moveTo(x, groundY);
    c.quadraticCurveTo(x + k * s * 0.18, groundY - s * 0.9, x + k * s * 0.34, groundY - s * (0.55 - Math.abs(k) * 0.05));
  }
  c.stroke();
}

/**
 * A clump of tall meadow flowers by the trail: grass, and flowers of one
 * kind (purple bellflowers, white daisies, yellow buttercups, red clover).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} s
 * @param {number} tone
 */
function drawFlowerClump(c, x, groundY, s, tone) {
  c.strokeStyle = '#4f8f3a';
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.beginPath();
  for (let k = -3; k <= 3; k++) {
    c.moveTo(x + k * 4, groundY);
    c.lineTo(x + k * s * 0.12, groundY - s * (0.7 + 0.3 * ((k + 7) % 3) / 2));
  }
  c.stroke();
  c.fillStyle = MEADOW_FLOWERS[Math.floor(tone * MEADOW_FLOWERS.length) % MEADOW_FLOWERS.length];
  c.beginPath();
  for (let k = -3; k <= 3; k += 2) {
    const fx = x + k * s * 0.12;
    const fy = groundY - s * (0.7 + 0.3 * ((k + 7) % 3) / 2);
    c.moveTo(fx + 6, fy);
    c.arc(fx, fy, 6, 0, Math.PI * 2);
  }
  c.fill();
}
const MEADOW_FLOWERS = ['#8a5ad0', '#ffffff', '#f5c81c', '#d8435e'];

/**
 * A rounded broadleaf tree for the middle layer (beech, the forests of the
 * lower Apuseni): a trunk under two or three round masses of leaves.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 */
function drawMidBroadleaf(c, rng, x, groundY, h) {
  c.fillStyle = '#5b4030';
  c.fillRect(x - h * 0.04, groundY - h * 0.4, h * 0.08, h * 0.4);
  c.fillStyle = rng() < 0.5 ? '#4f8a3c' : '#5c9645';
  c.beginPath();
  c.ellipse(x, groundY - h * 0.68, h * 0.34, h * 0.32, 0, 0, Math.PI * 2);
  c.ellipse(x - h * 0.2, groundY - h * 0.5, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.ellipse(x + h * 0.22, groundY - h * 0.52, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,230,0.18)';
  c.beginPath();
  c.ellipse(x - h * 0.1, groundY - h * 0.8, h * 0.16, h * 0.12, 0, 0, Math.PI * 2);
  c.fill();
}

/**
 * Tiny dots of colour over a meadow of the middle layer: flowers seen from
 * afar (painted once, in the cached tile).
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} top  the meadow's top
 * @param {number} count
 */
function midFlowers(c, rng, top, count) {
  for (const colour of ['#f5d64a', '#ffffff', '#c58ae8']) {
    c.fillStyle = colour;
    c.beginPath();
    for (let i = 0; i < count; i++) {
      const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
      const y = top(x) + between(rng, 8, 90);
      c.rect(x, y, 3, 3);
    }
    c.fill();
  }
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
    const clumps = Array.from({ length: 5 }, () => [between(rng, 150, TILE_WIDTH - 150), between(rng, 70, 170)]);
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
    // groups of beeches at the edge of the meadow
    for (let g = 0; g < 2; g++) {
      const gx = between(rng, 200, TILE_WIDTH - 200);
      for (let i = 0; i < 4; i++) {
        const x = gx + between(rng, -90, 90);
        drawMidBroadleaf(c, rng, x, front(x) + between(rng, 0, 14), between(rng, 60, 90));
      }
    }
    // haystacks on the meadow, and flowers seen from afar
    for (let i = 0; i < 7; i++) {
      const x = between(rng, 120, TILE_WIDTH - 120);
      drawHaystack(c, x, front(x) + between(rng, 6, 30), between(rng, 26, 40));
    }
    midFlowers(c, rng, front, 70);
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // the meadow behind the trail: tall spruces and haystacks (taller than the
  // hiker), bushes, young spruces and clumps of tall flowers
  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.09) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), tone);
    else if (r < 0.18) drawTallHaystack(c, x, groundY, HAYSTACK[0] + k * (HAYSTACK[1] - HAYSTACK[0]), tone);
    else if (r < 0.45) drawBush(c, x, groundY, 110 + k * 110, tone);
    else if (r < 0.55) drawTallSpruce(c, x, groundY, 170 + k * 90, tone);
    else if (r < 0.9) drawFlowerClump(c, x, groundY, 50 + k * 30, tone);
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
    // beeches at the edge of the forest
    for (let i = 0; i < 6; i++) {
      const x = between(rng, 120, TILE_WIDTH - 120);
      drawMidBroadleaf(c, rng, x, Math.min(800, front(x)) + between(rng, 4, 20), between(rng, 60, 90));
    }
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // the forest behind the trail: tall spruces, young ones, bushes and ferns under them
  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.5) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), tone);
    else if (r < 0.65) drawTallSpruce(c, x, groundY, 180 + k * 100, tone);
    else if (r < 0.85) drawFern(c, x, groundY, 60 + k * 40);
    else drawBush(c, x, groundY, 100 + k * 80, tone);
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
    for (let i = 0; i < 4; i++) {
      const x = between(rng, 120, TILE_WIDTH - 120);
      drawMidBroadleaf(c, rng, x, Math.min(800, front(x)) + between(rng, 4, 20), between(rng, 50, 80));
    }
    midFlowers(c, rng, x => Math.min(800, front(x)), 30);
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  // spruces among the limestone behind the trail
  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.22) drawTallSpruce(c, x, groundY, NEAR_SPRUCE[0] + k * (NEAR_SPRUCE[1] - NEAR_SPRUCE[0]), tone);
    else if (r < 0.5) drawBoulder(c, x, groundY + 4, 60 + k * 90, 36 + k * 50);
    else if (r < 0.72) drawBush(c, x, groundY, 90 + k * 90, tone);
    else if (r < 0.9) drawFlowerClump(c, x, groundY, 46 + k * 26, tone);
  },
};

/** The biomes of the Apuseni hike, by id (see the segments of its trail data). */
export const APUSENI_BIOMES = Object.freeze({ plateau, spruce, karst });
