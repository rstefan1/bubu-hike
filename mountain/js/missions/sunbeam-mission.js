/**
 * @file Stop mission "Raza de soare" (Ghețarul Focul Viu): inside the ice
 * cave, a ray of sunlight comes in through the opening at the top. The
 * child turns the mirrors (each touch flips one between its two slants,
 * / and \) so the ray bounces from one to the next and reaches the block of
 * ice at the back: the ice then sparkles as if it burned, the "living
 * fire" the cave is named after. First with two mirrors, then with four.
 *
 * The ray is traced anew after every touch, so the child sees at once
 * where it goes. After a few touches too many, the mirror to turn lights
 * up. Stars count the touches beyond those needed.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { Particles } from '../../../shared/js/gfx/particles.js';
import { HikeScene } from './kit/hike-scene.js';

const TAU = Math.PI * 2;

const COLS = 6;
const ROWS = 4;
const CELL = 140;
const W = COLS * CELL + 170;
const H = ROWS * CELL + 60;
/** The grid's top-left corner in the design box. */
const GX = 135;
const GY = 30;
/** Directions: right, down, left, up. */
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
/** How a mirror turns a ray: '/' and '\', by the ray's direction. */
const SLASH = [3, 2, 1, 0];
const BACKSLASH = [1, 0, 3, 2];

/**
 * The two rounds' mirrors: where they stand and the slant that sends the
 * ray on (they start with the other).
 */
const ROUNDS = [
  [
    { col: 3, row: 0, good: '\\' },
    { col: 3, row: 3, good: '\\' },
  ],
  [
    { col: 3, row: 0, good: '\\' },
    { col: 3, row: 2, good: '/' },
    { col: 1, row: 2, good: '/' },
    { col: 1, row: 3, good: '\\' },
  ],
];
/** Touches needed in all, and how many too many in a round bring the help. */
const NEEDED = ROUNDS.flat().length;
const SPARE = 3;
/** The block of ice. */
const ICE = { col: 5, row: 3 };

export class SunbeamMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.round = 0;
    this.setMirrors();
    this.taps = 0;
    /** Touches in this round. */
    this.turned = 0;
    /** @type {Array<{x: number, y: number}>} the ray's corners */
    this.ray = [];
    this.lit = false;
    this.litT = 0;
    this.particles = new Particles();
    this.trace();
  }

  begin() {
    this.ctx.hud.setCounter('☀', 0, ROUNDS.length);
    this.say('Atinge o oglindă ca s-o întorci. Raza sare din ea în altă parte!');
  }

  /** @private The mirrors of the round, all turned the wrong way. */
  setMirrors() {
    this.mirrors = ROUNDS[this.round];
    /** @type {string[]} the slant of every mirror now */
    this.slants = this.mirrors.map(m => (m.good === '/' ? '\\' : '/'));
    /** @type {number[]} the angle drawn, easing to the slant (radians) */
    this.angles = this.slants.map(s => (s === '/' ? -Math.PI / 4 : Math.PI / 4));
  }

  /** @override The mirror to turn: named at the start, lit once the child is stuck. */
  guide() {
    const m = this.mirrors.findIndex((mm, i) => this.slants[i] !== mm.good);
    if (this.lit || m < 0) return null;
    const p = this.centre(this.mirrors[m].col, this.mirrors[m].row);
    const stuck = this.turned >= this.mirrors.length + SPARE;
    return { id: `r${this.round}`, x: p.x, y: p.y - 66, text: 'Atinge oglinda', always: stuck, ring: { x: p.x, y: p.y, rx: 70 } };
  }

  /** The middle of a cell. @param {number} col @param {number} row */
  centre(col, row) {
    return { x: GX + col * CELL + CELL / 2, y: GY + row * CELL + CELL / 2 };
  }

  /** @private Follows the ray from the opening until it leaves the grid or reaches the ice. */
  trace() {
    let col = -1;
    let row = 0;
    let dir = 0;
    const start = this.centre(-1, 0);
    this.ray = [{ x: start.x - 40, y: start.y }];
    this.lit = false;
    for (let guard = 0; guard < 40; guard++) {
      col += DX[dir];
      row += DY[dir];
      if (col < 0 || row < 0 || col >= COLS || row >= ROWS) {
        const p = this.centre(col, row);
        this.ray.push({ x: p.x - (DX[dir] * CELL) / 2, y: p.y - (DY[dir] * CELL) / 2 });
        return;
      }
      if (col === ICE.col && row === ICE.row) {
        const p = this.centre(col, row);
        this.ray.push({ x: p.x - (DX[dir] * CELL) / 4, y: p.y - (DY[dir] * CELL) / 4 });
        this.lit = true;
        return;
      }
      const m = this.mirrors.findIndex(mm => mm.col === col && mm.row === row);
      if (m >= 0) {
        this.ray.push(this.centre(col, row));
        dir = (this.slants[m] === '/' ? SLASH : BACKSLASH)[dir];
      }
    }
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const m = this.mirrors.findIndex(mm => {
      const c = this.centre(mm.col, mm.row);
      return Math.abs(p.x - c.x) < CELL / 2 + this.px(4) && Math.abs(p.y - c.y) < CELL / 2 + this.px(4);
    });
    if (m < 0) return;
    this.slants[m] = this.slants[m] === '/' ? '\\' : '/';
    this.taps += 1;
    this.turned += 1;
    this.sound('tock');
    this.trace();
    if (this.lit) {
      this.litT = 0;
      this.sound('sparkle');
      const ice = this.centre(ICE.col, ICE.row);
      this.particles.burst(ice.x, ice.y, ['#ffffff', '#bfe8ff', '#ffd54f', '#ff8a65'], 40, 260);
      this.ctx.hud.setCounter('☀', this.round + 1, ROUNDS.length);
      if (this.round + 1 < ROUNDS.length) {
        this.locked = true;
        this.sayAgain('Raza a ajuns la gheață! Acum încearcă cu patru oglinzi.');
        this.later(() => {
          this.round += 1;
          this.turned = 0;
          this.setMirrors();
          this.trace();
          this.locked = false;
        }, 3000);
        return;
      }
      this.sayAgain('Gheața strălucește ca un foc viu!');
      const extra = this.taps - NEEDED;
      this.finishScene({
        doneText: 'Raza de soare a aprins „focul viu”!',
        stars: extra <= 2 ? 3 : extra <= 8 ? 2 : 1,
        result: extra <= 2 ? 'Ai dus raza la gheață din câteva mișcări!' : 'Ai dus raza de soare până la gheață!',
        delay: 2.2,
      });
    }
  }

  /** @param {number} dt */
  step(dt) {
    this.particles.update(dt);
    this.litT += dt;
    this.slants.forEach((s, i) => {
      const want = s === '/' ? -Math.PI / 4 : Math.PI / 4;
      this.angles[i] += (want - this.angles[i]) * Math.min(1, dt * 14);
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    // the depth of the ice cave: blue-black rock, a little lighter where the light comes in
    const g = c.createRadialGradient(r.left + (r.right - r.left) * 0.2, r.top, 40, r.left + (r.right - r.left) * 0.4, r.top + (r.bottom - r.top) * 0.4, (r.right - r.left) * 0.9);
    g.addColorStop(0, '#3d5874');
    g.addColorStop(0.45, '#1e2c40');
    g.addColorStop(1, '#0d141f');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    drawIceCave(c, box, t);
    // the opening high in the rock, with the sky and the sun, where the ray comes in
    const sun = this.centre(-1, 0);
    drawOpening(c, sun.x, sun.y, t);
    // the block of ice at the back: the "living fire" when the ray reaches it
    const ice = this.centre(ICE.col, ICE.row);
    c.save();
    c.translate(ice.x, ice.y + 58);
    c.scale(1.3, 1.3);
    drawIceBlock(c, 0, 0, this.lit ? 0.5 + 0.5 * Math.sin(this.litT * 9) : -1, t);
    c.restore();
    // the ray: a glow and a bright core
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const [w, col] of [[22, 'rgba(255,214,90,0.3)'], [8, '#fff2b0']]) {
      c.strokeStyle = /** @type {string} */ (col);
      c.lineWidth = /** @type {number} */ (w);
      c.beginPath();
      this.ray.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.stroke();
    }
    // specks of dust glittering in the ray
    for (let k = 0; k < this.ray.length - 1; k++) {
      const a = this.ray[k];
      const b = this.ray[k + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      for (let d = 0; d < len; d += 34) {
        const u = d / len;
        const wob = Math.sin(t * 2 + d * 0.3 + k) * 7;
        c.fillStyle = `rgba(255,250,220,${0.35 + 0.35 * Math.sin(t * 3 + d)})`;
        fillCircle(c, a.x + (b.x - a.x) * u + wob, a.y + (b.y - a.y) * u - wob, 1.8);
      }
    }
    // the mirrors on their wooden easels
    this.mirrors.forEach((m, i) => {
      const p = this.centre(m.col, m.row);
      drawMirror(c, p.x, p.y, this.angles[i], t + i);
    });
    this.particles.draw(c);
  }
}

/**
 * The ice cave round the scene: a vault of dark rock glazed with ice,
 * icicles hanging from it (some dripping), a floor of clear blue ice that
 * shines, frost on the walls.
 * @param {CanvasRenderingContext2D} c
 * @param {{left: number, right: number, top: number, bottom: number}} box
 * @param {number} t
 */
function drawIceCave(c, box, t) {
  const L = box.left - 20;
  const R = box.right + 20;
  // the rock of the walls, in layers of blue-grey, with veins of ice
  for (const [y0, col] of [[GY - 10, '#2b3c52'], [GY + 120, '#26364b'], [GY + 300, '#223146']]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(L, y0);
    for (let x = L; x <= R; x += 40) c.lineTo(x, y0 + 14 * Math.sin(x / 70 + y0) + 8 * Math.sin(x / 23));
    c.lineTo(R, GY + ROWS * CELL + 400);
    c.lineTo(L, GY + ROWS * CELL + 400);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = 'rgba(170,215,245,0.18)';
  c.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const x = L + ((i * 0.618) % 1) * (R - L);
    const y = GY + ((i * 97) % (ROWS * CELL));
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 40, y + 20, x + 70, y + 6);
    c.lineTo(x + 110, y + 26);
    c.stroke();
  }
  // frost: small bright crystals on the rock
  for (let i = 0; i < 50; i++) {
    const x = L + ((i * 0.7548) % 1) * (R - L);
    const y = GY + ((i * 0.5698) % 1) * (ROWS * CELL);
    const a = 0.25 + 0.25 * Math.sin(t * 1.5 + i);
    c.strokeStyle = `rgba(220,240,255,${a})`;
    c.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) {
      const ang = (k * Math.PI) / 3;
      c.beginPath();
      c.moveTo(x - Math.cos(ang) * 5, y - Math.sin(ang) * 5);
      c.lineTo(x + Math.cos(ang) * 5, y + Math.sin(ang) * 5);
      c.stroke();
    }
  }
  // the floor: a sheet of clear ice, with the light of the cave in it
  const floor = GY + ROWS * CELL + 8;
  const g = c.createLinearGradient(0, floor, 0, box.bottom);
  g.addColorStop(0, '#8ec9ea');
  g.addColorStop(0.3, '#5b9cc8');
  g.addColorStop(1, '#2c5a82');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L, floor + 10);
  for (let x = L; x <= R; x += 30) c.lineTo(x, floor + 6 * Math.sin(x / 90));
  c.lineTo(R, box.bottom + 20);
  c.lineTo(L, box.bottom + 20);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const x = L + ((i * 0.37 + 0.1) % 1) * (R - L);
    c.beginPath();
    c.moveTo(x, floor + 18 + (i % 3) * 14);
    c.lineTo(x + 90, floor + 18 + (i % 3) * 14);
    c.stroke();
  }
  // the vault, and the icicles hanging from it
  const roof = Math.min(box.top, GY - 30);
  c.fillStyle = '#16212f';
  c.beginPath();
  c.moveTo(L, roof - 20);
  c.lineTo(R, roof - 20);
  c.lineTo(R, GY - 6);
  for (let x = R; x >= L; x -= 36) c.lineTo(x, GY - 18 + 12 * Math.sin(x / 50));
  c.closePath();
  c.fill();
  for (let i = 0; i < 40; i++) {
    const x = L + ((i * 0.618034) % 1) * (R - L);
    if (Math.abs(x - (GX - CELL / 2)) < 90) continue;
    const top = GY - 18 + 12 * Math.sin(x / 50);
    const len = 24 + ((i * 37) % 60);
    drawIcicle(c, x, top, len, 6 + (i % 3) * 2);
    // a drop forming and falling from some of them
    if (i % 5 === 0) {
      const cyc = (t * 0.5 + i * 0.13) % 1;
      c.fillStyle = 'rgba(200,235,255,0.85)';
      if (cyc < 0.6) fillCircle(c, x, top + len + 2, 3 * (cyc / 0.6));
      else fillCircle(c, x, top + len + 2 + (cyc - 0.6) * 900, 3);
    }
  }
}

/**
 * An icicle: a long blue-white point with a bright edge.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  where it hangs from
 * @param {number} len
 * @param {number} w
 */
function drawIcicle(c, x, y, len, w) {
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, '#e9f7ff');
  g.addColorStop(0.5, '#a9d8f2');
  g.addColorStop(1, '#6ea9d0');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x - w * 0.4, y + len * 0.5, x, y + len);
  c.quadraticCurveTo(x + w * 0.4, y + len * 0.5, x + w, y);
  c.closePath();
  c.fill();
}

/**
 * The opening in the rock: blue sky, a bit of green at its edge, the sun
 * shining in, with rays fanning into the cave.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 */
function drawOpening(c, x, y, t) {
  // the light fanning into the cave
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const a = 0.07 + 0.03 * Math.sin(t * 0.8 + i);
    // each beam fades out as it goes deeper into the cave
    const g = c.createLinearGradient(x, y, x + 760, y + i * 110);
    g.addColorStop(0, `rgba(255,236,170,${a})`);
    g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, y - 40 + i * 20);
    c.lineTo(x + 800, y - 60 + i * 120);
    c.lineTo(x + 800, y + 40 + i * 120);
    c.closePath();
    c.fill();
  }
  c.restore();
  // the rim of rock
  c.fillStyle = '#16212f';
  c.beginPath();
  c.ellipse(x + 10, y, 70, 80, 0, 0, TAU);
  c.fill();
  const sky = c.createLinearGradient(0, y - 64, 0, y + 64);
  sky.addColorStop(0, '#5aa8e8');
  sky.addColorStop(1, '#cfeaff');
  c.fillStyle = sky;
  c.beginPath();
  c.ellipse(x + 10, y, 54, 66, 0, 0, TAU);
  c.fill();
  // grass and a little spruce at the edge, outside
  c.save();
  c.beginPath();
  c.ellipse(x + 10, y, 54, 66, 0, 0, TAU);
  c.clip();
  c.fillStyle = '#6fb04f';
  c.beginPath();
  c.ellipse(x + 10, y + 74, 70, 26, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#2f6b3a';
  c.beginPath();
  c.moveTo(x - 22, y + 10);
  c.lineTo(x - 8, y + 54);
  c.lineTo(x - 36, y + 54);
  c.closePath();
  c.fill();
  c.restore();
  // the sun, with its glow
  const g = c.createRadialGradient(x, y, 6, x, y, 70);
  g.addColorStop(0, 'rgba(255,248,200,0.95)');
  g.addColorStop(1, 'rgba(255,230,140,0)');
  c.fillStyle = g;
  c.fillRect(x - 70, y - 70, 140, 140);
  c.fillStyle = '#ffe27a';
  fillCircle(c, x, y, 22);
  // icicles on the rim
  for (let k = -2; k <= 2; k++) drawIcicle(c, x + 10 + k * 20, y - 62 + Math.abs(k) * 6, 18 + ((k + 3) % 3) * 8, 5);
}

/**
 * The block of ice: a tall chunk of clear blue ice with facets, a bright
 * edge and air bubbles inside; when lit it glows orange and white inside,
 * like a fire burning in the ice.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y     its foot
 * @param {number} glow  −1 dark, 0…1 burning
 * @param {number} t
 */
function drawIceBlock(c, x, y, glow, t) {
  const lit = glow >= 0;
  if (lit) {
    const h = c.createRadialGradient(x, y - 60, 10, x, y - 60, 160);
    h.addColorStop(0, `rgba(255,190,90,${0.45 + 0.25 * glow})`);
    h.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = h;
    c.fillRect(x - 160, y - 220, 320, 320);
  }
  // shadow on the floor
  c.fillStyle = 'rgba(10,30,60,0.35)';
  c.beginPath();
  c.ellipse(x + 6, y + 2, 66, 12, 0, 0, TAU);
  c.fill();
  const pts = [[-58, 0], [-52, -86], [-26, -118], [14, -126], [46, -98], [58, 0]];
  const body = c.createLinearGradient(x - 60, y - 120, x + 60, y);
  if (lit) {
    body.addColorStop(0, '#fff6dc');
    body.addColorStop(0.5, `rgb(255,${190 - 40 * glow},${110 - 40 * glow})`);
    body.addColorStop(1, '#ff8a4a');
  } else {
    body.addColorStop(0, '#e6f6ff');
    body.addColorStop(0.5, '#9fd2ef');
    body.addColorStop(1, '#5f9fca');
  }
  c.fillStyle = body;
  c.beginPath();
  pts.forEach(([dx, dy], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)));
  c.closePath();
  c.fill();
  // the facets
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath();
  c.moveTo(x - 52, y - 86);
  c.lineTo(x - 26, y - 118);
  c.lineTo(x - 6, y - 60);
  c.lineTo(x - 30, y - 4);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(20,60,110,0.18)';
  c.beginPath();
  c.moveTo(x + 14, y - 126);
  c.lineTo(x + 46, y - 98);
  c.lineTo(x + 58, y);
  c.lineTo(x + 18, y - 40);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.8)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(x - 52, y - 86);
  c.lineTo(x - 26, y - 118);
  c.lineTo(x + 14, y - 126);
  c.stroke();
  // bubbles of air in the ice
  c.fillStyle = 'rgba(255,255,255,0.6)';
  for (const [dx, dy, r] of [[-20, -40, 4], [8, -70, 3], [24, -30, 5], [-34, -76, 2.5], [10, -100, 2]]) fillCircle(c, x + dx, y + dy + Math.sin(t + dx) * 0.6, r);
  // a twinkle on its edge
  const tw = Math.max(0, Math.sin(t * 2.4));
  c.strokeStyle = `rgba(255,255,255,${tw})`;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - 26 - 10, y - 118);
  c.lineTo(x - 26 + 10, y - 118);
  c.moveTo(x - 26, y - 128);
  c.lineTo(x - 26, y - 108);
  c.stroke();
}

/**
 * A mirror on a wooden easel: a frame of carved wood round a glass that
 * catches the light, a sheen sliding over it.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} t
 */
function drawMirror(c, x, y, angle, t) {
  // a soft round spot of light on the rock: where it can be touched
  const g = c.createRadialGradient(x, y, 10, x, y, CELL * 0.5);
  g.addColorStop(0, 'rgba(190,225,255,0.18)');
  g.addColorStop(1, 'rgba(190,225,255,0)');
  c.fillStyle = g;
  fillCircle(c, x, y, CELL * 0.5);
  // the easel: two legs and a foot
  c.strokeStyle = '#5a3b22';
  c.lineWidth = 8;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y + 6);
  c.lineTo(x - 22, y + 60);
  c.moveTo(x, y + 6);
  c.lineTo(x + 22, y + 60);
  c.stroke();
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  fillRoundRect(c, -15, -58, 30, 116, 12, '#6b4527');
  fillRoundRect(c, -12, -55, 24, 110, 10, '#a8743f');
  const glass = c.createLinearGradient(-8, -50, 8, 50);
  glass.addColorStop(0, '#f4fbff');
  glass.addColorStop(0.5, '#b6d6ea');
  glass.addColorStop(1, '#e4f2fb');
  fillRoundRect(c, -8, -50, 16, 100, 6, glass);
  // the sheen sliding along the glass
  const s = ((t * 0.6) % 1.6) - 0.3;
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.fillRect(-5, -50 + s * 100, 4, 18);
  // the golden knobs of the pivot
  c.fillStyle = '#e0b04a';
  fillCircle(c, 0, -58, 4);
  fillCircle(c, 0, 58, 4);
  c.restore();
}
