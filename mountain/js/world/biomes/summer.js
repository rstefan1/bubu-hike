/**
 * @file The summer palette of the mountains, and the painting helpers the
 * hike biomes share.
 *
 * The palette has the same fields as the palettes of the shared landscape
 * (shared/js/world/biomes/terrain.js), so the shared tile machinery can use
 * it. Its `groundDeep` is the same colour as the shared "bare" palette's:
 * the shared landscape fills the ground below the painted tiles with that
 * colour (on screens held upright), and the two must meet without a seam.
 */

import { between } from '../../../../shared/js/core/random.js';
import { drawFir } from '../../../../shared/js/gfx/shapes.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';

/** @type {import('../../../../shared/js/world/biomes/terrain.js').Palette} */
export const SUMMER = Object.freeze({
  ground: '#a7cf72',
  groundDeep: '#93ad66',
  midGround: '#8fc065',
  midShade: '#7cad57',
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
