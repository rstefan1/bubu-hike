/**
 * @file The autumn of the hikes: the palette and the slope of an October
 * day, and the landscapes of the Cheile Nerei hike (Banat), each painting
 * one tile of the far, middle and near layers of the shared landscape (see
 * shared/js/world/biomes/index.js for the painters' contract).
 *
 *   beech   the beech forest along the Nera, in its autumn colours (copper,
 *           rust, yellow, with a few trees still green), on low rounded hills;
 *   gorge   the gorge of the Nera: white limestone walls rising from the
 *           turquoise river, autumn trees on their ledges;
 *   valley  Valea Beiului: old beech forest with a few dark firs, a clear
 *           brook, up to the lake and the waterfalls.
 *
 * Sizes behind the trail are those of the summer hikes (Bubu is 150 tall;
 * a beech of 25–35 m rises far above the top of the screen).
 */

import { between } from '../../../../shared/js/core/random.js';
import { EDGE_MARGIN, EDGE_Y, TILE_WIDTH, fillUnder, softRidge } from '../../../../shared/js/world/biomes/terrain.js';
import { LIMESTONE, drawBoulder, drawFern, drawSpruce, drawTallSpruce, toneOf } from './summer.js';

/** @type {import('../../../../shared/js/world/biomes/terrain.js').Palette} */
export const AUTUMN = Object.freeze({
  ground: '#b9b36a',
  groundDeep: '#9b9256',
  midGround: '#8a7a3e',
  midShade: '#76672f',
  far: '#a3a9bf',
  farShade: '#9097ad',
  farSnow: '#eef1f6',
  fir: '#2f5e45',
  firShade: '#244c38',
  bare: '#7b5e48',
  field: '#cdb46a',
  snow: '#f4f8ff',
  snowy: false,
});

/**
 * The slope of an autumn forest: grass gone olive and yellow, fallen
 * leaves everywhere, autumn crocuses (brândușe de toamnă, pale purple)
 * instead of the summer flowers, leaves drifting down instead of butterflies.
 * @type {import('../trail.js').SlopeStyle}
 */
export const AUTUMN_SLOPE = Object.freeze({
  back: '#b5ad62',
  ground: '#aea65c',
  groundMid: '#a19a52',
  groundDeep: '#938c4a',
  patches: ['#bab067', '#a59c55', '#c2b46a', '#9c9a52'],
  trail: '#bba27a',
  trailEdge: '#9f8762',
  stone: '#9a948a',
  flowers: ['#b892d8', '#c9a6e4'],
  grass: 'rgba(110,105,45,0.6)',
  leaves: ['#c8641e', '#d99a22', '#a5481c', '#e2b43a', '#8f5a2a'],
  falling: true,
});

/** The autumn colours of the crowns: body, light, shade, outline (copper, rust, yellow, a last green). */
const CROWN_TONES = [
  ['#c8742a', '#e19a44', '#a3561c', '#6e3812'],
  ['#d9a531', '#f0c552', '#b3821f', '#7a5512'],
  ['#b4532a', '#d0743f', '#8d3d1c', '#5f2711'],
  ['#e0b23c', '#f5d066', '#b98d26', '#7d5e14'],
  ['#8f9a3a', '#aab552', '#6f7a2a', '#48501a'],
];

/** The round masses of a crown: [dx (crown widths), dy (tree heights), radius (crown widths)]. */
const CROWN = [[0, -0.12, 0.5], [-0.55, 0.02, 0.42], [0.55, 0.0, 0.44], [-0.25, 0.12, 0.42], [0.3, 0.13, 0.42], [0.05, -0.22, 0.36]];
const CROWN_SHADE = [[0.6, 0.06, 0.3], [0.3, 0.2, 0.3], [-0.2, 0.2, 0.26]];
const CROWN_LIGHT = [[-0.35, -0.08, 0.22], [-0.05, -0.27, 0.18], [-0.65, 0.02, 0.16]];

/**
 * A tall beech just behind the trail, in its autumn colours: a smooth grey
 * trunk forking into limbs, a crown of round masses lit from the left, a
 * few gaps where the leaves have already fallen.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 * @param {number} tone  0..1, which colour
 */
export function drawAutumnBeech(c, x, groundY, h, tone) {
  const [body, light, shade, line] = CROWN_TONES[Math.floor(tone * CROWN_TONES.length) % CROWN_TONES.length];
  const w = h * 0.36;
  c.strokeStyle = '#8c877e';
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
  // the light side of the smooth beech bark
  c.strokeStyle = 'rgba(255,255,255,0.25)';
  c.lineWidth = h * 0.014;
  c.beginPath();
  c.moveTo(x - h * 0.015, groundY);
  c.lineTo(x - h * 0.015, groundY - h * 0.4);
  c.stroke();
  const cy = groundY - h * 0.68;
  /** @param {number[][]} masses @param {string} fill @param {boolean} [outline] */
  const masses = (masses, fill, outline = false) => {
    c.fillStyle = fill;
    c.beginPath();
    for (const [dx, dy, r] of masses) {
      c.moveTo(x + dx * w + r * w, cy + dy * h);
      c.arc(x + dx * w, cy + dy * h, r * w, 0, Math.PI * 2);
    }
    if (outline) {
      c.lineWidth = 2.5;
      c.strokeStyle = line;
      c.stroke();
    }
    c.fill();
  };
  masses(CROWN, body, true);
  masses(CROWN_SHADE, shade);
  masses(CROWN_LIGHT, light);
  // a few bare twigs showing where the leaves are already down
  c.strokeStyle = '#6f675c';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + w * 0.62, cy + h * 0.02);
  c.lineTo(x + w * 0.95, cy - h * 0.06);
  c.moveTo(x + w * 0.8, cy - h * 0.02);
  c.lineTo(x + w * 0.9, cy - h * 0.1);
  c.stroke();
}

/**
 * A small autumn tree of the middle layer: a trunk, a round crown in one
 * of the autumn colours.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x
 * @param {number} groundY
 * @param {number} h
 */
function drawMidAutumnTree(c, rng, x, groundY, h) {
  const [body, light] = CROWN_TONES[Math.floor(rng() * CROWN_TONES.length)];
  c.fillStyle = '#5b4a3a';
  c.fillRect(x - h * 0.035, groundY - h * 0.4, h * 0.07, h * 0.4);
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(x, groundY - h * 0.68, h * 0.34, h * 0.32, 0, 0, Math.PI * 2);
  c.ellipse(x - h * 0.2, groundY - h * 0.5, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.ellipse(x + h * 0.22, groundY - h * 0.52, h * 0.22, h * 0.2, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = light;
  c.beginPath();
  c.ellipse(x - h * 0.1, groundY - h * 0.8, h * 0.15, h * 0.11, 0, 0, Math.PI * 2);
  c.fill();
}

/**
 * A wooded hillside of the middle layer in autumn: the slope, then rows of
 * small trees in copper and yellow over it, so it reads as a forest.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {(x: number) => number} ridge
 * @param {number} gap
 * @param {number} [firs=0]  share of dark firs among them (0..1)
 */
function midAutumnForest(c, rng, ridge, gap, firs = 0) {
  for (const row of [0, 1, 2]) {
    let x = EDGE_MARGIN - 40 + row * 13;
    while (x < TILE_WIDTH - EDGE_MARGIN + 40) {
      const y = Math.min(800, ridge(x) + 6 + row * between(rng, 14, 30));
      const h = between(rng, 34, 56) + row * 9;
      if (rng() < firs) drawSpruce(c, x, y, h * 1.15, row ? 'mid' : 'far');
      else drawMidAutumnTree(c, rng, x, y, h);
      x += between(rng, gap, gap * 1.7);
    }
  }
}

/**
 * The far hills of Banat in autumn: low and rounded, rust and ochre fading
 * into the blue haze, in two rows.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/world/biomes/terrain.js').PaintContext} p
 * @param {number} height
 */
function drawAutumnHills(c, p, height) {
  const { rng, pal } = p;
  const back = softRidge(rng, EDGE_Y.far, height, 3);
  fillUnder(c, back, 720, pal.far);
  // the forests on the far hills, a warm haze of colour
  const front = softRidge(rng, EDGE_Y.far, height * 0.55, 2);
  fillUnder(c, front, 720, '#a99b8c');
  c.fillStyle = 'rgba(196,140,80,0.25)';
  c.beginPath();
  for (let i = 0; i < 40; i++) {
    const x = between(rng, 0, TILE_WIDTH);
    const y = front(x) + between(rng, 6, 40);
    c.moveTo(x + 18, y);
    c.ellipse(x, y, 18, 8, 0, 0, Math.PI * 2);
  }
  c.fill();
}

/**
 * The turquoise water of the Nera (or of a brook), at the foot of the
 * middle layer, with a lighter line where the light catches it.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} top
 */
function drawRiver(c, rng, top) {
  const g = c.createLinearGradient(0, top, 0, 800);
  g.addColorStop(0, '#5fc9c2');
  g.addColorStop(1, '#2f9d9a');
  c.fillStyle = g;
  c.fillRect(0, top, TILE_WIDTH, 800 - top);
  c.strokeStyle = 'rgba(255,255,255,0.55)';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 14; i++) {
    const x = between(rng, 0, TILE_WIDTH - 60);
    const y = top + between(rng, 6, 800 - top - 6);
    c.moveTo(x, y);
    c.lineTo(x + between(rng, 20, 60), y);
  }
  c.stroke();
}

/**
 * A limestone wall of the gorge in the middle layer: pale, with ledges and
 * cracks, autumn trees on top and on its ledges.
 * @param {CanvasRenderingContext2D} c
 * @param {import('../../../../shared/js/core/random.js').Rng} rng
 * @param {number} x
 * @param {number} w
 * @param {number} top
 * @param {number} bottom
 */
function drawGorgeWall(c, rng, x, w, top, bottom) {
  c.fillStyle = LIMESTONE.mid;
  c.beginPath();
  c.moveTo(x, bottom);
  c.lineTo(x + w * 0.06, top + 30);
  c.lineTo(x + w * 0.22, top + 6);
  c.lineTo(x + w * 0.45, top);
  c.lineTo(x + w * 0.7, top + 14);
  c.lineTo(x + w * 0.9, top + 40);
  c.lineTo(x + w, bottom);
  c.closePath();
  c.fill();
  c.fillStyle = LIMESTONE.light;
  c.beginPath();
  c.moveTo(x + w * 0.06, top + 30);
  c.lineTo(x + w * 0.22, top + 6);
  c.lineTo(x + w * 0.3, bottom);
  c.lineTo(x + w * 0.1, bottom);
  c.closePath();
  c.fill();
  c.fillStyle = LIMESTONE.shade;
  c.beginPath();
  c.moveTo(x + w * 0.7, top + 14);
  c.lineTo(x + w * 0.9, top + 40);
  c.lineTo(x + w, bottom);
  c.lineTo(x + w * 0.62, bottom);
  c.closePath();
  c.fill();
  c.strokeStyle = LIMESTONE.crack;
  c.lineWidth = 1.5;
  for (let k = 1; k < 5; k++) {
    const y = top + (k * (bottom - top)) / 5;
    c.beginPath();
    c.moveTo(x + w * 0.12, y);
    c.lineTo(x + w * 0.88, y + between(rng, -8, 8));
    c.stroke();
  }
  // autumn trees on the top and on a ledge
  for (let i = 0; i < 4; i++) drawMidAutumnTree(c, rng, x + w * (0.15 + i * 0.22), top + 16 + between(rng, -4, 10), between(rng, 30, 46));
  drawMidAutumnTree(c, rng, x + w * 0.5, top + (bottom - top) * 0.45, between(rng, 22, 32));
}

/**
 * A lying beech log or a pile of leaves behind the trail.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 */
function drawLeafPile(c, x, groundY, w) {
  const colours = AUTUMN_SLOPE.leaves ?? [];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = colours[i % colours.length];
    c.beginPath();
    c.ellipse(x + (i - 1) * w * 0.25, groundY - w * 0.08 - i * 2, w * 0.32, w * 0.12, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * A hazel or young beech bush, its leaves turned yellow and copper.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} groundY
 * @param {number} w
 * @param {number} tone
 */
function drawAutumnBush(c, x, groundY, w, tone) {
  const [body, light, shade] = CROWN_TONES[Math.floor(tone * CROWN_TONES.length) % CROWN_TONES.length];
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

/** The tall beeches just behind the trail, lowest and highest. */
const NEAR_BEECH = [460, 640];

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const beech = {
  id: 'beech',

  far(c, p) {
    drawAutumnHills(c, p, 200);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 170, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    midAutumnForest(c, rng, ridge, 11);
    // the Nera glinting at the foot of the hills
    drawRiver(c, rng, 776);
  },

  // nothing in the near layer: what stands by the trail follows its ups and downs (back())
  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.42) drawAutumnBeech(c, x, groundY, NEAR_BEECH[0] + k * (NEAR_BEECH[1] - NEAR_BEECH[0]), tone);
    else if (r < 0.5) drawTallSpruce(c, x, groundY, 420 + k * 160, tone);
    else if (r < 0.66) drawAutumnBush(c, x, groundY, 100 + k * 90, tone);
    else if (r < 0.76) drawAutumnBeech(c, x, groundY, 200 + k * 100, tone);
    else if (r < 0.86) drawLeafPile(c, x, groundY, 80 + k * 50);
    else drawFern(c, x, groundY, 50 + k * 30);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const gorge = {
  id: 'gorge',

  far(c, p) {
    drawAutumnHills(c, p, 240);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 200, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    midAutumnForest(c, rng, ridge, 12);
    // the far wall of the gorge, rising straight from the river
    let x = between(rng, -60, 40);
    while (x < TILE_WIDTH - 80) {
      const w = between(rng, 180, 300);
      drawGorgeWall(c, rng, x, w, EDGE_Y.mid - between(rng, 150, 230), 780);
      x += w + between(rng, -30, 60);
    }
    drawRiver(c, rng, 770);
  },

  near() {},

  // limestone by the trail, beeches and bushes on the ledges
  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.26) drawAutumnBeech(c, x, groundY, 380 + k * 160, tone);
    else if (r < 0.5) drawBoulder(c, x, groundY + 4, 70 + k * 110, 50 + k * 70);
    else if (r < 0.68) drawAutumnBush(c, x, groundY, 90 + k * 80, tone);
    else if (r < 0.82) drawLeafPile(c, x, groundY, 70 + k * 40);
  },
};

/** @type {import('../../../../shared/js/world/biomes/index.js').Biome} */
export const valley = {
  id: 'valley',

  far(c, p) {
    drawAutumnHills(c, p, 260);
  },

  mid(c, p) {
    const { rng, pal } = p;
    const ridge = softRidge(rng, EDGE_Y.mid, 230, 3);
    fillUnder(c, ridge, 800, pal.midGround);
    // old beeches with dark firs among them, near Ochiul Beiului
    midAutumnForest(c, rng, ridge, 10, 0.25);
    // the brook of the valley
    drawRiver(c, rng, 784);
  },

  near() {},

  back(c, x, groundY, r, k, seed) {
    const tone = toneOf(seed);
    if (r < 0.4) drawAutumnBeech(c, x, groundY, NEAR_BEECH[0] + 40 + k * (NEAR_BEECH[1] - NEAR_BEECH[0]), tone);
    else if (r < 0.55) drawTallSpruce(c, x, groundY, 480 + k * 180, tone);
    else if (r < 0.68) drawAutumnBush(c, x, groundY, 90 + k * 80, tone);
    else if (r < 0.8) drawFern(c, x, groundY, 50 + k * 30);
    else if (r < 0.9) drawLeafPile(c, x, groundY, 80 + k * 50);
  },
};

/** The biomes of the Cheile Nerei hike, by id (see the segments of its trail data). */
export const NERA_BIOMES = Object.freeze({ beech, gorge, valley });

/** The look of the autumn hikes (see TrailView). */
export const AUTUMN_LOOK = Object.freeze({ palette: AUTUMN, slope: AUTUMN_SLOPE });
