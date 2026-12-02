/**
 * @file The summer palette of the mountains, and the painting helpers the
 * hike biomes share.
 *
 * The palette has the same fields as the palettes of the shared landscape
 * (shared/js/world/biomes/terrain.js), which is given it in place of its
 * bare and snowy ones (see trail-view.js). Its `groundDeep` is also the
 * colour of the flat ground below the painted tiles (on screens held
 * upright), so the two meet without a seam.
 */

import { between } from '../../../../shared/js/core/random.js';
import { drawFir } from '../../../../shared/js/gfx/shapes.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';

/** @type {import('../../../../shared/js/world/biomes/terrain.js').Palette} */
export const SUMMER = Object.freeze({
  ground: '#a7cf72',
  groundDeep: '#93ad66',
  midGround: '#5b8a40',
  midShade: '#4d7837',
  far: '#8fa9c8',
  farShade: '#7e97b8',
  farSnow: '#e9f0f8',
  fir: '#2d6a45',
  firShade: '#22573a',
  bare: '#7b5e48',
  field: '#d8c27a',
  snow: '#f4f8ff',
  snowy: false,
});

/** The greens of the spruces, from the darkest (far) to the lightest (near). */
export const SPRUCE = Object.freeze({
  far: { color: '#3f7a5c', shade: '#356b4f' },
  mid: { color: '#2f6e4f', shade: '#245a41' },
  near: { color: '#2b6648', shade: '#1f5238' },
});

/** The white-grey limestone of the Apuseni karst. */
export const LIMESTONE = Object.freeze({ light: '#e4e0d4', mid: '#cfc9b9', shade: '#b3ab98', crack: '#9d957f' });

/**
 * The far mountains of a summer day: long, rounded, wooded ridges fading
 * into the haze, without snow (the Bihor and Vlădeasa massifs seen from
 * the Padiș plateau), in two rows.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 * @param {number} [height=210]  how high the back row rises above the edge line
 */
export function drawRoundedRange(c, p, height = 210) {
  const { rng, pal } = p;
  const back = softRidge(rng, EDGE_Y.far, height, 3);
  fillUnder(c, back, 720, pal.far);
  const front = softRidge(rng, EDGE_Y.far, height * 0.55, 2);
  fillUnder(c, front, 720, pal.farShade);
}

/**
 * A spruce: the fir of the shared shapes, a little slimmer-looking with
 * its darker green (the Apuseni forests are of spruce).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {'far' | 'mid' | 'near'} [depth='near']
 */
export function drawSpruce(c, x, groundY, h, depth = 'near') {
  drawFir(c, x, groundY, h, SPRUCE[depth]);
}

/**
 * A haystack (căpiță) of the mountain meadows, on its pole.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 */
export function drawHaystack(c, x, groundY, h) {
  const w = h * 0.52;
  c.strokeStyle = '#6b4a32';
  c.lineWidth = Math.max(1, h * 0.04);
  c.beginPath();
  c.moveTo(x, groundY - h * 1.12);
  c.lineTo(x, groundY - h * 0.8);
  c.stroke();
  c.fillStyle = '#d9b75a';
  c.beginPath();
  c.moveTo(x - w, groundY);
  c.quadraticCurveTo(x - w * 1.1, groundY - h * 0.7, x, groundY - h);
  c.quadraticCurveTo(x + w * 1.1, groundY - h * 0.7, x + w, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = '#c29a42';
  c.beginPath();
  c.moveTo(x, groundY - h);
  c.quadraticCurveTo(x + w * 1.1, groundY - h * 0.7, x + w, groundY);
  c.lineTo(x + w * 0.2, groundY);
  c.closePath();
  c.fill();
}

/**
 * A limestone boulder, its base on (x, groundY).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} h
 */
export function drawBoulder(c, x, groundY, w, h) {
  c.fillStyle = LIMESTONE.mid;
  c.beginPath();
  c.moveTo(x - w / 2, groundY);
  c.lineTo(x - w * 0.42, groundY - h * 0.6);
  c.lineTo(x - w * 0.15, groundY - h);
  c.lineTo(x + w * 0.25, groundY - h * 0.92);
  c.lineTo(x + w / 2, groundY - h * 0.35);
  c.lineTo(x + w / 2, groundY);
  c.closePath();
  c.fill();
  c.fillStyle = LIMESTONE.light;
  c.beginPath();
  c.moveTo(x - w * 0.42, groundY - h * 0.6);
  c.lineTo(x - w * 0.15, groundY - h);
  c.lineTo(x + w * 0.05, groundY - h * 0.55);
  c.lineTo(x - w * 0.3, groundY - h * 0.35);
  c.closePath();
  c.fill();
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + w * 0.1, groundY - h * 0.8);
  c.lineTo(x + w * 0.18, groundY - h * 0.4);
  c.stroke();
}

/**
 * Wild flowers and tufts of grass in front of the trail (and a few behind
 * it), so the summer ground is never empty.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 * @param {number} flowers
 * @param {number} tufts
 */
export function drawMeadowFloor(c, p, flowers, tufts) {
  const { rng } = p;
  const colours = ['#e53935', '#ffffff', '#ffcf3f', '#7e57c2', '#3f6fd8'];
  c.lineCap = 'round';
  for (let i = 0; i < tufts; i++) {
    const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
    const y = rng() < 0.25 ? between(rng, 748, 760) : between(rng, 815, 980);
    c.strokeStyle = 'rgba(60,100,45,0.55)';
    c.lineWidth = 3;
    c.beginPath();
    for (let k = -2; k <= 2; k++) {
      c.moveTo(x + k * 5, y);
      c.lineTo(x + k * 9, y - between(rng, 12, 24));
    }
    c.stroke();
  }
  for (let i = 0; i < flowers; i++) {
    const x = between(rng, EDGE_MARGIN, TILE_WIDTH - EDGE_MARGIN);
    const y = rng() < 0.2 ? between(rng, 748, 760) : between(rng, 815, 990);
    const k = 0.7 + (y - 748) / 400;
    c.strokeStyle = '#3f8f34';
    c.lineWidth = 2 * k;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y - 14 * k);
    c.stroke();
    const colour = colours[Math.floor(rng() * colours.length)];
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y - 14 * k, 5 * k, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = colour === '#ffffff' ? '#ffc41f' : '#3b2617';
    c.beginPath();
    c.arc(x, y - 14 * k, 1.8 * k, 0, Math.PI * 2);
    c.fill();
  }
}

/* ---------------------------------------------------------------------------
 * What stands just behind the trail, drawn every frame with the trail (see
 * biome.back() in trail.js): a few simple paths each, no gradients.
 * ------------------------------------------------------------------------ */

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
export function drawTallSpruce(c, x, groundY, h, tone) {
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
export function drawBush(c, x, groundY, w, tone) {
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
export function drawFern(c, x, groundY, s) {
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
export function drawFlowerClump(c, x, groundY, s, tone) {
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

/** A tone 0..1 for a thing behind the trail, from its place (neighbours differ). */
export const toneOf = (/** @type {number} */ seed) => (((seed * 0.618034) % 1) + 1) % 1;

/** The greens of the tall broadleaf trees (beech, sycamore): body, light, shade, outline. */
const BROADLEAF_TONES = [
  ['#4a8a3a', '#64a34b', '#356b2b', '#24491d'],
  ['#5a9440', '#75ad55', '#427430', '#2c4f20'],
  ['#3f7f3c', '#58994f', '#2f622d', '#1f421e'],
];

/**
 * A tall broadleaf tree just behind the trail (a beech of the Apuseni
 * forests): a grey trunk forking into two limbs, a crown of round masses of
 * leaves, lit from the left, a thin outline.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone  0..1
 */
export function drawTallBroadleaf(c, x, groundY, h, tone) {
  const [body, light, shade, line] = BROADLEAF_TONES[Math.floor(tone * BROADLEAF_TONES.length) % BROADLEAF_TONES.length];
  const w = h * 0.36;
  // the trunk and its two limbs
  c.strokeStyle = '#7d766b';
  c.lineCap = 'round';
  c.lineWidth = h * 0.05;
  c.beginPath();
  c.moveTo(x, groundY);
  c.lineTo(x, groundY - h * 0.42);
  c.moveTo(x, groundY - h * 0.36);
  c.quadraticCurveTo(x - w * 0.2, groundY - h * 0.5, x - w * 0.42, groundY - h * 0.58);
  c.moveTo(x, groundY - h * 0.4);
  c.quadraticCurveTo(x + w * 0.16, groundY - h * 0.55, x + w * 0.36, groundY - h * 0.64);
  c.stroke();
  // the crown: shade masses below and right, the body, light on top left
  const cy = groundY - h * 0.68;
  c.lineWidth = 2.5;
  c.strokeStyle = line;
  c.fillStyle = body;
  c.beginPath();
  for (const [dx, dy, r] of CROWN) {
    c.moveTo(x + dx * w + r * w, cy + dy * h);
    c.arc(x + dx * w, cy + dy * h, r * w, 0, Math.PI * 2);
  }
  c.stroke();
  c.fill();
  c.fillStyle = shade;
  c.beginPath();
  for (const [dx, dy, r] of CROWN_SHADE) {
    c.moveTo(x + dx * w + r * w, cy + dy * h);
    c.arc(x + dx * w, cy + dy * h, r * w, 0, Math.PI * 2);
  }
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  for (const [dx, dy, r] of CROWN_LIGHT) {
    c.moveTo(x + dx * w + r * w, cy + dy * h);
    c.arc(x + dx * w, cy + dy * h, r * w, 0, Math.PI * 2);
  }
  c.fill();
}
/** The round masses of a crown: [dx (crown widths), dy (tree heights), radius (crown widths)]. */
const CROWN = [[0, -0.12, 0.5], [-0.55, 0.02, 0.42], [0.55, 0.0, 0.44], [-0.25, 0.12, 0.42], [0.3, 0.13, 0.42], [0.05, -0.22, 0.36]];
const CROWN_SHADE = [[0.6, 0.06, 0.3], [0.3, 0.2, 0.3], [-0.2, 0.2, 0.26]];
const CROWN_LIGHT = [[-0.35, -0.08, 0.22], [-0.05, -0.27, 0.18], [-0.65, 0.02, 0.16]];
