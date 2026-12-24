/**
 * @file Stop mission "Lumina jos, liliecii dorm" (La Tunele, the tunnels
 * cut in the rock above the Nera): inside a tunnel it is dark. Bubu wears
 * her headlamp, and the child holds its beam (a touch, or a drag, says
 * where it shines): on the floor ahead it shows the next thing to mind (a
 * puddle, a fallen stone, a gutter, a step), and once that is lit for a
 * moment Bubu walks past it. On the ceiling, bats are asleep: when the beam
 * touches one it stirs (a gentle mistake), and Bubu reminds that the light
 * stays down. Four steps to the light at the tunnel's end.
 *
 * The next place to light is ringed on the floor, so the child always
 * knows where to aim.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawAutumnSlope, drawLimestoneWall } from '../gfx/gorge.js';
import { drawDriftingClouds, drawSky, drawStone, fillProfile } from '../gfx/scenery.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** How much of the tunnel is seen at a time on a phone held upright. */
const TALL_W = 520;
const FLOOR = 470;
const CEILING = 110;
/** Bubu's size: a tunnel about 2 m high, Bubu 34 cm. */
const B = 64;
/** The light at the far end of the tunnel. */
const EXIT = 930;
/** The beam's spot on what it lights (radius). */
const SPOT = 72;
/** Seconds a thing must stay lit before Bubu goes on. */
const LIT = 0.5;

/** What lies on the floor, in the order Bubu meets it. */
const THINGS = [
  { x: 270, id: 'puddle', says: 'O băltoacă! O ocolesc.' },
  { x: 430, id: 'stone', says: 'O piatră! Pășesc peste ea.' },
  { x: 590, id: 'gutter', says: 'Un șanț! Sar peste el.' },
  { x: 750, id: 'step', says: 'O treaptă! Urc atentă.' },
];
/** The bats asleep on the ceiling, each above the floor between two things. */
const BATS = [350, 505, 670, 830];

/** Where the tunnel opens into the day. */
const MOUTH = EXIT - 40;

export class TunnelBatsMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Where the beam shines now, and where the child points it. */
    this.beam = { x: 170, y: FLOOR - 10 };
    this.aim = { x: 170, y: FLOOR - 10 };
    this.next = 0;
    this.litT = 0;
    /** Bubu's x, and where she walks to. */
    this.bubuX = 110;
    this.bubuTo = 110;
    /** Seconds since each bat was woken (it flutters), or a big number. */
    this.stirred = BATS.map(() => 99);
  }

  begin() {
    this.say('Luminează locul din fața mea, să văd pe unde calc.');
    this.ctx.hud.setCounter('🔦', 0, THINGS.length);
  }

  /** @override The place on the floor to light, seen even in the dark. */
  guide() {
    const th = THINGS[this.next];
    if (!th) return null;
    return { id: `thing${this.next}`, x: th.x, y: FLOOR - 44, text: 'Luminează aici', ring: { x: th.x, y: FLOOR - 4, rx: 62, ry: 20 }, always: true };
  }

  /** @override */
  solution() {
    return this.guide();
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    this.aim = { x: p.x, y: p.y };
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    this.aim = { x: p.x, y: p.y };
  }

  /**
   * @override On a tall screen the scene is drawn larger and follows Bubu
   * along the tunnel.
   */
  layout() {
    const { left, right, top, bottom } = this.freeArea();
    const tall = (bottom - top) / (right - left) > 1.05;
    this.W = tall ? TALL_W : W;
    super.layout();
    if (tall) this.view.x -= Math.max(0, Math.min(W - TALL_W, this.bubuX - 120)) * this.view.k;
  }

  /** Bubu's headlamp. */
  get lamp() {
    return { x: this.bubuX + B * 0.2, y: FLOOR - B * 0.78 };
  }

  /** @param {number} dt */
  step(dt) {
    // the beam follows the finger, a little behind it; never behind Bubu
    const k = Math.min(1, dt * 10);
    this.beam.x += (Math.max(this.bubuX + 40, this.aim.x) - this.beam.x) * k;
    this.beam.y += (this.aim.y - this.beam.y) * k;
    this.stirred = this.stirred.map(s => s + dt);
    // Bubu walks to where she was sent
    if (Math.abs(this.bubuTo - this.bubuX) > 1) this.bubuX += Math.sign(this.bubuTo - this.bubuX) * Math.min(Math.abs(this.bubuTo - this.bubuX), dt * 160);
    if (this.locked) return;
    // a bat in the light wakes up
    BATS.forEach((bx, i) => {
      if (Math.hypot(this.beam.x - bx, this.beam.y - (CEILING + 34)) < SPOT + 10 && this.stirred[i] > 2) {
        this.stirred[i] = 0;
        this.mistakes += 1;
        this.oops();
        this.sayAgain('Lumina jos! Liliecii dorm ziua.');
      }
    });
    // the thing on the floor ahead, lit long enough: Bubu goes past it
    const th = THINGS[this.next];
    if (!th || Math.abs(this.bubuTo - this.bubuX) > 1) return;
    // (where the child points it: the beam is also pushed along by Bubu's walk)
    const lit = Math.abs(this.aim.x - th.x) < SPOT && Math.hypot(this.beam.x - th.x, this.beam.y - (FLOOR - 6)) < SPOT;
    this.litT = lit ? this.litT + dt : 0;
    if (this.litT < LIT) return;
    this.litT = 0;
    this.next += 1;
    this.bubuTo = th.x + 70;
    this.sound('tock');
    this.ctx.hud.setCounter('🔦', this.next, THINGS.length);
    if (this.next < THINGS.length) {
      this.sayAgain(`${th.says} Ce urmează?`);
      return;
    }
    this.bubuTo = EXIT - 60;
    this.sayAgain(`${th.says} Uite, ieșirea!`);
    this.finishScene({
      doneText: 'Bubu a trecut prin tunel!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai ținut lumina jos tot drumul!' : 'Acum știi: în tunel, lumina stă jos!',
      delay: 2.4,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#17120e';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const top = box.top - 10;
    const bottom = Math.max(box.bottom, H) + 10;
    this.drawOutside(c, L, R, box.top, bottom);
    drawHill(c, L, top, bottom);
    drawTunnel(c, L, t);
    for (const th of THINGS) this.drawThing(c, th.id, th.x);
    BATS.forEach((bx, i) => this.drawBat(c, bx, CEILING + 18, this.stirred[i]));
    // Bubu with her headlamp
    const bob = Math.abs(this.bubuTo - this.bubuX) > 1 ? Math.abs(Math.sin(t * 9)) * 4 : 0;
    drawBubu(c, this.bubuX, FLOOR - B / 2 - bob, B, 0);
    c.fillStyle = '#2b4f8f';
    c.fillRect(this.bubuX - B * 0.1, FLOOR - B * 0.8 - bob, B * 0.3, 4);
    c.fillStyle = '#fff3a0';
    c.beginPath();
    c.arc(this.lamp.x, this.lamp.y - bob, 4, 0, Math.PI * 2);
    c.fill();
    this.darkness(c, L);
    // the bats asleep, still made out against the dark: they are what the light must keep off
    c.save();
    c.globalAlpha *= 0.6;
    BATS.forEach((bx, i) => this.drawBat(c, bx, CEILING + 18, this.stirred[i]));
    c.restore();
  }

  /**
   * The gorge outside the tunnel's end: the sky, the wooded slope, a wall
   * of limestone, the path going on under a beech.
   * @private
   * @param {CanvasRenderingContext2D} c @param {number} L @param {number} R @param {number} top @param {number} bottom
   */
  drawOutside(c, L, R, top, bottom) {
    const t = this.time;
    drawSky(c, L, R, top, 330, 'day');
    drawDriftingClouds(c, L, R, top, t, { count: 5, band: 90, size: 0.8 });
    const from = MOUTH - 120;
    drawAutumnSlope(c, from, R, x => 190 + 26 * Math.sin(x / 70), { rows: 4, size: 15, bottom });
    drawLimestoneWall(c, from, R, x => 270 + 14 * Math.sin(x / 34), FLOOR);
    drawAutumnSlope(c, from, R, x => 384 + 9 * Math.sin(x / 40), { rows: 3, size: 15, bottom });
    const path = c.createLinearGradient(0, FLOOR - 8, 0, bottom);
    path.addColorStop(0, '#cdb585');
    path.addColorStop(0.2, '#a58a58');
    path.addColorStop(1, '#6f5a35');
    fillProfile(c, from, R, x => FLOOR - 4 + 3 * Math.sin(x / 30), path, bottom);
    drawAutumnBeech(c, MOUTH + 120, FLOOR + 6, 300, 0.2);
    // leaves on the path, and a few still falling
    for (let k = 0; k < 40; k++) {
      c.fillStyle = ['#d9a531', '#c8742a', '#b4532a'][k % 3];
      const fall = k < 6;
      const x = MOUTH + 10 + ((k * 0.618034) % 1) * Math.max(100, R - MOUTH);
      const y = fall ? 200 + ((t * 34 + k * 47) % (FLOOR - 200)) : FLOOR + 6 + ((k * 0.414214) % 1) * 60;
      c.beginPath();
      c.ellipse(x + (fall ? 12 * Math.sin(t * 2 + k) : 0), y, 5, 2.6, k + (fall ? t * 2 : 0), 0, Math.PI * 2);
      c.fill();
    }
  }

  /**
   * The dark inside the tunnel, thinner towards its end, with the beam's
   * cone cut out of it (three cones, so its edge is soft), and the dust
   * floating in the light.
   * @private
   * @param {CanvasRenderingContext2D} c @param {number} L
   */
  darkness(c, L) {
    const lamp = this.lamp;
    const b = this.beam;
    const a = Math.atan2(b.y - lamp.y, b.x - lamp.x);
    const d = Math.max(20, Math.hypot(b.x - lamp.x, b.y - lamp.y));
    c.save();
    tunnelShape(c, L, 14);
    c.clip();
    for (const [grow, dark] of [[1.32, 0.36], [1.16, 0.34], [1, 0.36]]) {
      const r = SPOT * grow;
      const spread = Math.asin(Math.min(0.95, r / Math.max(r + 1, d)));
      const g = c.createLinearGradient(MOUTH - 360, 0, MOUTH - 10, 0);
      g.addColorStop(0, `rgba(9,7,8,${dark})`);
      g.addColorStop(0.55, `rgba(9,7,8,${dark * 0.62})`);
      g.addColorStop(1, 'rgba(9,7,8,0)');
      c.beginPath();
      c.rect(L - 20, CEILING - 80, MOUTH - L + 60, FLOOR - CEILING + 200);
      // the cone: from the lamp to the spot
      c.moveTo(lamp.x, lamp.y);
      c.lineTo(lamp.x + Math.cos(a - spread) * d, lamp.y + Math.sin(a - spread) * d);
      c.arc(b.x, b.y, r, a - spread - Math.PI / 2, a + spread + Math.PI / 2);
      c.lineTo(lamp.x, lamp.y);
      c.closePath();
      c.fillStyle = g;
      c.fill('evenodd');
    }
    // a warm glow in the spot, and the dust in the beam
    const glow = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, SPOT * 1.1);
    glow.addColorStop(0, 'rgba(255,238,175,0.4)');
    glow.addColorStop(1, 'rgba(255,238,175,0)');
    c.fillStyle = glow;
    fillCircle(c, b.x, b.y, SPOT * 1.1);
    for (let k = 0; k < 16; k++) {
      const u = 0.15 + ((k * 0.618034 + this.time * 0.02) % 0.85);
      const off = Math.sin(this.time * 0.9 + k * 2.1) * SPOT * 0.7 * u;
      c.fillStyle = `rgba(255,245,205,${0.25 + 0.3 * Math.abs(Math.sin(this.time + k))})`;
      fillCircle(c, lamp.x + (b.x - lamp.x) * u - Math.sin(a) * off, lamp.y + (b.y - lamp.y) * u + Math.cos(a) * off, 1.6);
    }
    c.restore();
  }

  /** @private */
  drawThing(/** @type {CanvasRenderingContext2D} */ c, /** @type {string} */ id, /** @type {number} */ x) {
    if (id === 'puddle') {
      c.fillStyle = '#2f4f63';
      c.beginPath();
      c.ellipse(x, FLOOR + 2, 52, 10, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(200,230,255,0.45)';
      c.beginPath();
      c.ellipse(x - 14, FLOOR, 18, 3, 0, 0, Math.PI * 2);
      c.fill();
      // a drop falls into it from the ceiling, now and then
      const u = (this.time * 0.6) % 1;
      if (u < 0.45) {
        c.fillStyle = '#9fd0ee';
        fillCircle(c, x + 12, CEILING + 40 + (FLOOR - CEILING - 44) * (u / 0.45) ** 2, 3.5);
      } else {
        c.strokeStyle = `rgba(215,238,255,${1 - (u - 0.45) / 0.55})`;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(x + 12, FLOOR + 1, 4 + (u - 0.45) * 48, 1 + (u - 0.45) * 9, 0, 0, Math.PI * 2);
        c.stroke();
      }
    } else if (id === 'stone') {
      c.fillStyle = '#8a8076';
      c.beginPath();
      c.moveTo(x - 34, FLOOR + 4);
      c.lineTo(x - 26, FLOOR - 26);
      c.lineTo(x + 6, FLOOR - 36);
      c.lineTo(x + 32, FLOOR - 14);
      c.lineTo(x + 36, FLOOR + 4);
      c.closePath();
      c.fill();
      c.fillStyle = '#a39a8f';
      c.beginPath();
      c.moveTo(x - 26, FLOOR - 26);
      c.lineTo(x + 6, FLOOR - 36);
      c.lineTo(x - 4, FLOOR - 14);
      c.closePath();
      c.fill();
    } else if (id === 'gutter') {
      c.fillStyle = '#1e1813';
      c.fillRect(x - 30, FLOOR - 4, 60, 22);
      c.fillStyle = '#35617a';
      c.fillRect(x - 30, FLOOR + 8, 60, 10);
    } else {
      fillRoundRect(c, x - 10, FLOOR - 22, 120, 26, 4, '#6b6156');
      c.fillStyle = '#857a6d';
      c.fillRect(x - 10, FLOOR - 22, 120, 5);
    }
  }

  /** A bat asleep head down (wings folded), or fluttering when woken. @private */
  drawBat(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ woke) {
    c.save();
    c.translate(x, y);
    c.scale(0.8, 0.8);
    c.fillStyle = '#5a483c';
    if (woke < 1.6) {
      // wings spread, flapping
      const f = Math.sin(woke * 30) * 0.5;
      c.beginPath();
      c.moveTo(0, 14);
      c.quadraticCurveTo(-30, 0 - f * 20, -44, 18);
      c.quadraticCurveTo(-24, 14, 0, 26);
      c.quadraticCurveTo(24, 14, 44, 18);
      c.quadraticCurveTo(30, 0 - f * 20, 0, 14);
      c.fill();
    }
    // the body, hanging from its feet, folded in its wings
    c.beginPath();
    c.ellipse(0, 20, 10, 18, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#2a211b';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-3, 2);
    c.lineTo(-3, -6);
    c.moveTo(3, 2);
    c.lineTo(3, -6);
    c.stroke();
    // the head at the bottom, ears down
    c.beginPath();
    c.arc(0, 38, 7, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-5, 42);
    c.lineTo(-8, 50);
    c.lineTo(-2, 44);
    c.moveTo(5, 42);
    c.lineTo(8, 50);
    c.lineTo(2, 44);
    c.fill();
    c.restore();
  }
}

/** A steady pseudo-random number in 0..1 for a place. @param {number} n */
const hash = n => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/** The tunnel's ceiling: rough rock, cut by hand. @param {number} x */
const ceilingAt = x => CEILING + 12 * Math.sin(x / 47) + 7 * Math.sin(x / 13) + 0.012 * Math.max(0, x - MOUTH + 60) ** 2;

/**
 * The outline of the tunnel, up to its mouth.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} [below]  how far under the floor's line
 */
function tunnelShape(c, L, below = 0) {
  c.beginPath();
  c.moveTo(L - 20, FLOOR + below);
  for (let x = L - 20; x <= MOUTH; x += 10) c.lineTo(x, ceilingAt(x));
  c.lineTo(MOUTH + 6, ceilingAt(MOUTH) + 30);
  c.lineTo(MOUTH - 4, 250);
  c.lineTo(MOUTH + 8, 340);
  c.lineTo(MOUTH - 2, FLOOR + below);
  c.closePath();
}

/**
 * The hill the tunnel goes through, cut open: limestone in thick beds with
 * cracks and blocks, a wood of beeches on its back (seen on tall screens).
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} top @param {number} bottom
 */
function drawHill(c, L, top, bottom) {
  const crest = (/** @type {number} */ x) => -120 + 18 * Math.sin(x / 90) + 0.0004 * Math.max(0, x - 500) ** 2;
  if (top < -100) drawAutumnSlope(c, L, MOUTH + 6, x => crest(x) - 46, { rows: 4, size: 17, bottom: -40 });
  c.save();
  c.beginPath();
  c.moveTo(L, bottom);
  for (let x = L; x <= MOUTH + 24; x += 12) c.lineTo(x, crest(x));
  // the cliff over the mouth, then the floor's bed under it
  for (const [x, y] of [[MOUTH + 40, 10], [MOUTH + 26, 60], [MOUTH + 34, 100], [MOUTH + 6, ceilingAt(MOUTH) + 30], [MOUTH - 4, 250], [MOUTH - 4, FLOOR], [MOUTH + 20, FLOOR + 14], [MOUTH + 60, bottom]]) c.lineTo(x, y);
  c.closePath();
  const rock = c.createLinearGradient(0, -120, 0, FLOOR + 160);
  rock.addColorStop(0, '#b9ae97');
  rock.addColorStop(0.4, '#94897a');
  rock.addColorStop(1, '#5d544a');
  c.fillStyle = rock;
  c.fill();
  c.clip();
  // the mottled face of the rock, lighter and darker by patches
  for (let k = 0; k < 90; k++) {
    const x = L + ((k * 0.618034) % 1) * (MOUTH + 60 - L);
    const y = -110 + ((k * 0.414214) % 1) * (bottom + 110);
    const w = 40 + hash(k) * 90;
    c.fillStyle = k % 2 ? 'rgba(255,248,226,0.1)' : 'rgba(38,31,24,0.1)';
    c.beginPath();
    c.moveTo(x - w, y + 4);
    c.lineTo(x - w * 0.5, y - 14 - hash(k + 2) * 16);
    c.lineTo(x + w * 0.4, y - 18);
    c.lineTo(x + w, y + 2);
    c.lineTo(x + w * 0.3, y + 16 + hash(k + 5) * 14);
    c.lineTo(x - w * 0.6, y + 18);
    c.closePath();
    c.fill();
  }
  // the thick beds of limestone, tilted, each with its shade and its lit edge
  for (let k = 0, y = -90; y < bottom; k++, y += 74 + hash(k) * 60) {
    const at = (/** @type {number} */ x) => y + x * 0.07 + 9 * Math.sin(x / 120 + k * 2) + 4 * Math.sin(x / 37 + k);
    for (const [colour, off, wd] of [['rgba(40,33,26,0.32)', 0, 5], ['rgba(255,246,222,0.26)', 5, 3]]) {
      c.strokeStyle = /** @type {string} */ (colour);
      c.lineWidth = /** @type {number} */ (wd);
      c.beginPath();
      for (let x = L; x <= MOUTH + 60; x += 14) c.lineTo(x, at(x) + Number(off));
      c.stroke();
    }
    // a few long cracks, forking as they go down
    for (let x = L + hash(k + 3) * 260; x < MOUTH + 40; x += 190 + hash(k * 7 + x) * 260) {
      const y0 = at(x);
      const lean = (hash(x + k) - 0.5) * 40;
      c.strokeStyle = 'rgba(40,33,26,0.4)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(x, y0);
      c.lineTo(x + lean * 0.4 + 5, y0 + 24);
      c.lineTo(x + lean * 0.5 - 4, y0 + 46);
      c.lineTo(x + lean, y0 + 74);
      c.moveTo(x + lean * 0.5 - 4, y0 + 46);
      c.lineTo(x + lean * 0.5 - 22, y0 + 62);
      c.stroke();
    }
  }
  c.restore();
}

/**
 * Inside the tunnel: the far wall chiselled into facets, the ceiling's
 * hanging rocks, the trodden floor with its gravel.
 * @param {CanvasRenderingContext2D} c @param {number} L @param {number} t
 */
function drawTunnel(c, L, t) {
  c.save();
  tunnelShape(c, L, 14);
  c.clip();
  const wall = c.createLinearGradient(0, CEILING, 0, FLOOR);
  wall.addColorStop(0, '#6d6152');
  wall.addColorStop(0.6, '#8d7f6b');
  wall.addColorStop(1, '#75684f');
  c.fillStyle = wall;
  c.fillRect(L - 20, CEILING - 60, MOUTH - L + 60, FLOOR - CEILING + 90);
  // the facets left by the chisels: every one with its lit and its shaded edge
  const cw = 62;
  const ch = 46;
  for (let row = 0; row < 9; row++) {
    for (let col = Math.floor(L / cw) - 1; col * cw < MOUTH + 20; col++) {
      const p = (/** @type {number} */ i, /** @type {number} */ j) => [
        (col + i) * cw + (row + j) % 2 * cw * 0.4 + (hash((col + i) * 13 + (row + j) * 31) - 0.5) * 30,
        CEILING - 10 + (row + j) * ch + (hash((col + i) * 7 + (row + j) * 17) - 0.5) * 24,
      ];
      const [a, b, d, e] = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)];
      const v = hash(col * 5 + row * 11);
      c.fillStyle = v > 0.5 ? `rgba(255,238,205,${(v - 0.5) * 0.42})` : `rgba(28,20,14,${(0.5 - v) * 0.5})`;
      c.beginPath();
      for (const [x, y] of [a, b, d, e]) c.lineTo(x, y);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(38,29,20,0.32)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(b[0], b[1]);
      c.lineTo(d[0], d[1]);
      c.lineTo(e[0], e[1]);
      c.stroke();
      if (v > 0.6) {
        // the strokes of the chisel
        c.strokeStyle = 'rgba(38,29,20,0.28)';
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(a[0] + 14 + k * 11, a[1] + 14);
          c.lineTo(a[0] + 8 + k * 11, a[1] + 32);
          c.stroke();
        }
      }
    }
  }
  // the rocks hanging under the ceiling, and its shadow on the wall
  const shade = c.createLinearGradient(0, CEILING - 10, 0, CEILING + 120);
  shade.addColorStop(0, 'rgba(20,14,10,0.6)');
  shade.addColorStop(1, 'rgba(20,14,10,0)');
  c.fillStyle = shade;
  c.fillRect(L - 20, CEILING - 40, MOUTH - L + 60, 170);
  for (let x = L - 10, k = 0; x < MOUTH; x += 34 + hash(k) * 30, k++) {
    const w = 26 + hash(k + 5) * 30;
    const h = 10 + hash(k + 11) * 18;
    c.fillStyle = k % 2 ? '#7d7160' : '#6a5e4f';
    c.beginPath();
    c.moveTo(x - 4, ceilingAt(x) - 6);
    c.lineTo(x + w, ceilingAt(x + w) - 6);
    c.lineTo(x + w * 0.7, ceilingAt(x) + h);
    c.lineTo(x + w * 0.3, ceilingAt(x) + h * 0.8);
    c.closePath();
    c.fill();
  }
  // the light of the day coming in from the mouth, in two slanting shafts
  const day = c.createLinearGradient(MOUTH - 300, 0, MOUTH, 0);
  day.addColorStop(0, 'rgba(255,236,180,0)');
  day.addColorStop(1, 'rgba(255,236,180,0.55)');
  c.fillStyle = day;
  for (const [y0, y1, reach] of [[CEILING, FLOOR + 14, 300], [CEILING + 60, FLOOR - 30, 200 + 14 * Math.sin(t * 0.6)]]) {
    c.beginPath();
    c.moveTo(MOUTH + 10, Number(y0));
    c.lineTo(MOUTH - Number(reach), FLOOR + 14);
    c.lineTo(MOUTH + 10, Number(y1) + 40);
    c.closePath();
    c.fill();
  }
  c.restore();
  // the floor, trodden flat, with its gravel
  const floor = c.createLinearGradient(0, FLOOR - 6, 0, FLOOR + 18);
  floor.addColorStop(0, '#a39478');
  floor.addColorStop(1, '#6d6048');
  c.fillStyle = floor;
  c.beginPath();
  c.moveTo(L, FLOOR + 18);
  for (let x = L; x <= MOUTH + 10; x += 14) c.lineTo(x, FLOOR - 4 + 2 * Math.sin(x / 9));
  c.lineTo(MOUTH + 10, FLOOR + 18);
  c.closePath();
  c.fill();
  for (let k = 0; k < 40; k++) {
    const x = L + ((k * 0.618034) % 1) * (MOUTH - L);
    if (THINGS.some(th => Math.abs(th.x - x) < 70)) continue;
    drawStone(c, x, FLOOR + 6, 8 + (k % 4) * 4, 5 + (k % 3) * 2, { tone: 'lime' });
  }
}
