/**
 * @file Stop mission "Câte persoane pe pod?" (the suspension footbridge
 * over the Nera, by Sasca Română): a family, a grandmother and Bubu wait
 * to cross. The board at the bridge says how many may be on it at once
 * (3, in this game) and that children cross with a grown-up. The child
 * puts together each group: a touch sends a hiker to the head of the
 * bridge (and back again), then "Treceți podul!" sends the group across,
 * walking gently, until everyone is over.
 *
 * A group too big, or children without a grown-up, is a gentle mistake:
 * the board flashes and says why. If only children are left behind, their
 * mother walks back for them.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawHiker } from '../gfx/people.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawAutumnSlope, drawLimestoneWall } from '../gfx/gorge.js';
import { drawBirds, drawDriftingClouds, drawForest, drawSky, drawSparkles, drawStone, drawSun, drawTuft, waves } from '../gfx/scenery.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** The bridge: its two ends (deck), how far it sags in the middle. */
const BRIDGE = { left: 330, right: 790, y: 360, sag: 26, tower: 120 };
/** Where the waiting hikers stand: two rows of three. */
const WAIT = { x: 62, dx: 96, y: [462, 582] };
/** How many may be on the bridge at once (written on the board). */
const MAX = 3;
/** Seconds a group takes to cross. */
const CROSS = 3.2;

/**
 * @typedef {object} Person
 * @property {string} name
 * @property {'adult' | 'child' | 'bubu'} kind
 * @property {number} h      height in the scene
 * @property {import('../gfx/people.js').HikerLook | null} look   null: Bubu
 * @property {'wait' | 'head' | 'cross' | 'over'} at
 * @property {number} slot   its place where it stands
 * @property {number} x      where it is drawn now
 * @property {number} y
 */

/** @type {Array<Omit<Person, 'at' | 'slot' | 'x' | 'y'>>} */
const PEOPLE = [
  { name: 'Mama', kind: 'adult', h: 150, look: { jacket: '#2f7fbf', trousers: '#3b4a5c', hair: '#5a3a22', head: 'long', pack: '#e0a020' } },
  { name: 'Tata', kind: 'adult', h: 160, look: { jacket: '#c0392b', trousers: '#3a3f46', hair: '#2a1d14', head: 'cap', pack: '#2f6e4f' } },
  { name: 'Ana', kind: 'child', h: 112, look: { jacket: '#9b59b6', trousers: '#2e3f5c', hair: '#c8862f', head: 'bun', pack: '#f06292' } },
  { name: 'Matei', kind: 'child', h: 106, look: { jacket: '#27ae60', trousers: '#34495e', hair: '#6b4a2b', head: 'beanie', pack: '#f39c12' } },
  { name: 'Bunica', kind: 'adult', h: 142, look: { jacket: '#8e5a3c', trousers: '#4a4a4a', hair: '#d8d8d8', head: 'bun', stick: true } },
  { name: 'Bubu', kind: 'bubu', h: 62, look: null },
];

export class BridgeCrossingMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {Person[]} */
    this.people = [];
    /** 1: the group crosses; -1: the mother walks back. */
    this.way = 1;
    /** Seconds since the group set off, or null. */
    this.crossT = /** @type {number | null} */ (null);
    /** Seconds since the board last flashed (a wrong group). */
    this.boardT = 9;
    /** @type {HTMLButtonElement | null} */
    this.goButton = null;
  }

  begin() {
    this.people = PEOPLE.map((p, i) => ({ ...p, at: /** @type {Person['at']} */ ('wait'), slot: i, x: 0, y: 0 }));
    for (const p of this.people) this.place(p);
    this.goButton = choiceButton('Treceți podul!', { onPick: b => this.go(b) });
    this.say('Trec cel mult trei deodată, iar copiii trec cu un adult. Atinge pe cine trimiți!', [choiceRow([this.goButton])]);
    this.counter();
  }

  /** Who stands at the head of the bridge. @private */
  get group() {
    return this.people.filter(p => p.at === 'head');
  }

  /** What is wrong with the group: 'many', 'kids' or ''. @private */
  get trouble() {
    const g = this.group;
    if (g.length > MAX) return 'many';
    return g.some(p => p.kind === 'child') && !g.some(p => p.kind === 'adult') ? 'kids' : '';
  }

  /** @override */
  guide() {
    if (this.crossT !== null || !this.people.length) return null;
    const waiting = this.people.filter(p => p.at === 'wait');
    if (!this.trouble && this.group.length && (this.group.length === MAX || !waiting.length)) return { id: 'pick', nodes: [this.goButton], always: true };
    const p = waiting.find(q => q.kind === 'adult') ?? waiting[0];
    return p ? { id: 'pick', x: p.x, y: p.y - p.h - 8, text: 'Atinge cine trece' } : null;
  }

  /** @override */
  solution() {
    if (this.crossT !== null) return null;
    const g = this.group;
    const p = this.trouble === 'many' ? g[g.length - 1] : this.trouble === 'kids' ? this.people.find(q => q.at === 'wait' && q.kind === 'adult') : null;
    if (!p) return g.length ? { id: 'pick', nodes: [this.goButton] } : null;
    return { id: 'pick', x: p.x, y: p.y - p.h - 12, text: this.trouble === 'many' ? 'Trimite înapoi' : 'Și un adult', ring: { x: p.x, y: p.y - p.h / 2, rx: 44, ry: p.h / 2 + 14 } };
  }

  /** @private */
  counter() {
    this.ctx.hud.setCounter('🌉', this.people.filter(p => p.at === 'over').length, this.people.length);
  }

  /**
   * Where a hiker stands, from where it is and its slot.
   * @private
   * @param {Person} p
   */
  place(p) {
    if (p.at === 'wait') {
      p.x = WAIT.x + (p.slot % 3) * WAIT.dx;
      p.y = WAIT.y[Math.floor(p.slot / 3)];
    } else if (p.at === 'head') {
      const k = this.people.filter(q => q.at === 'head').indexOf(p);
      p.x = BRIDGE.left - 40 - k * 62;
      p.y = BRIDGE.y + 4;
    } else if (p.at === 'over') {
      const k = this.people.filter(q => q.at === 'over').indexOf(p);
      p.x = 852 + (k % 3) * 54;
      p.y = BRIDGE.y + 40 + Math.floor(k / 3) * 100;
    }
  }

  /** The deck's height at an x (it sags in the middle, and sways while people cross). */
  deckY(/** @type {number} */ x) {
    const u = (x - BRIDGE.left) / (BRIDGE.right - BRIDGE.left);
    const sway = this.crossT !== null ? Math.sin(this.time * 5) * 2.5 : 0;
    return BRIDGE.y + Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * (BRIDGE.sag + sway);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    if (this.crossT !== null) return;
    const m = this.px(8);
    const hit = [...this.people].reverse().find(q => (q.at === 'wait' || q.at === 'head') && Math.abs(p.x - q.x) < 36 + m && p.y < q.y + 8 + m && p.y > q.y - q.h - m);
    if (!hit) return;
    hit.at = hit.at === 'wait' ? 'head' : 'wait';
    this.sound('tock');
    for (const q of this.people) this.place(q);
  }

  /** @private @param {HTMLButtonElement} b */
  go(b) {
    if (this.locked || this.crossT !== null) return;
    const group = this.group;
    if (!group.length) {
      shakeWrong(b);
      this.sayAgain('Mai întâi atinge pe cine trimiți.');
      return;
    }
    const why = { many: `Sunt ${group.length}, prea mulți! Atinge pe cineva ca să se întoarcă.`, kids: 'Copiii trec doar cu un adult. Mai atinge un om mare!', '': '' }[this.trouble];
    if (why) {
      this.mistakes += 1;
      this.boardT = 0;
      this.oops();
      shakeWrong(b);
      this.sayAgain(why);
      return;
    }
    this.way = 1;
    this.crossT = 0;
    for (const p of group) p.at = 'cross';
    this.sound('plank');
    this.sayAgain('Mergem încet și ne ținem de cablu!');
  }

  /** @param {number} dt */
  step(dt) {
    this.boardT += dt;
    for (const p of this.people) if (p.at === 'wait') this.place(p);
    if (this.crossT === null) return;
    this.crossT += dt;
    const group = this.people.filter(p => p.at === 'cross');
    const f = Math.min(1, this.crossT / CROSS);
    group.forEach((p, i) => {
      const x0 = BRIDGE.left - 40 - i * 62;
      const x1 = 900 - i * 48;
      p.x = x0 + (x1 - x0) * (this.way > 0 ? f : 1 - f);
      p.y = p.x > BRIDGE.left && p.x < BRIDGE.right ? this.deckY(p.x) + 4 : BRIDGE.y + 4;
    });
    if (f < 1) return;
    for (const p of group) p.at = this.way > 0 ? 'over' : 'wait';
    for (const q of this.people) this.place(q);
    this.crossT = null;
    this.sound('collect');
    this.counter();
    const left = this.people.filter(p => p.at !== 'over');
    if (this.way < 0) {
      this.sayAgain('Mama s-a întors. Acum copiii pot trece cu ea!');
      return;
    }
    if (left.some(p => p.kind === 'child') && !left.some(p => p.kind === 'adult')) {
      // (only children left: they cannot cross alone, so their mother goes back for them)
      this.people[0].at = 'cross';
      this.way = -1;
      this.crossT = 0;
      this.sayAgain('Copiii au rămas singuri! Mama se întoarce după ei.');
      return;
    }
    if (left.length) {
      this.sayAgain('Au trecut! Cine merge acum?');
      return;
    }
    this.sayAgain('Toți sunt pe malul celălalt!');
    this.finishScene({
      doneText: 'Toată lumea a trecut podul!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'I-ai trecut pe toți fără nicio greșeală!' : 'Acum știi cum se trece un pod suspendat!',
      delay: 1.4,
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#a99f58';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const bottom = Math.max(box.bottom, H) + 10;
    drawSky(c, L, R, box.top, 230, 'day');
    drawSun(c, L + 180, Math.max(box.top + 60, -30), 28);
    drawDriftingClouds(c, L, R, box.top, t, { count: 3, band: 60 });
    drawBirds(c, L, R, Math.max(box.top + 90, 60), t, 3);
    // the far side of the gorge: beeches in autumn colours above a wall of limestone
    const wall = waves(196, [[24, 170, 0.3], [9, 60, 1.7]]);
    drawAutumnSlope(c, L, R, waves(96, [[34, 190, 1.1], [12, 70, 0]]), { rows: 6, size: 22 });
    drawLimestoneWall(c, L, R, wall, 420);
    drawForest(c, L, R, waves(404, [[5, 80, 0]]), { h: 66, gap: 30, depth: 'mid', band: '#3d6b42' });
    // the river: turquoise, running, stones with foam in it
    const g = c.createLinearGradient(0, 400, 0, bottom);
    g.addColorStop(0, '#8fe0d6');
    g.addColorStop(0.35, '#3fb3ad');
    g.addColorStop(1, '#1b7f80');
    c.fillStyle = g;
    c.fillRect(L, 404, R - L, bottom - 404);
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const f = (t * (0.07 + (i % 4) * 0.015) + i * 0.137) % 1;
      const y = 414 + f * (bottom - 420);
      const x = 340 + ((i * 0.618) % 1) * 440;
      c.lineWidth = 2 + f * 3;
      c.globalAlpha = this.fade * Math.sin(f * Math.PI);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 14, y + 5, x + 30 + f * 20, y);
      c.stroke();
    }
    c.globalAlpha = this.fade;
    for (const [x, y, w, h] of [[470, 470, 56, 30], [640, 520, 84, 44], [560, 586, 70, 36], [710, 452, 40, 22]]) {
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.beginPath();
      c.ellipse(x, y + 2, w * 0.66 + Math.sin(t * 3 + x) * 3, h * 0.24, 0, 0, Math.PI * 2);
      c.fill();
      drawStone(c, x, y, w, h, { tone: 'lime', moss: true });
    }
    drawSparkles(c, 560, 480, 210, 60, t, 16);
    this.bank(c, L, 330, bottom, 1);
    this.bank(c, 790, R, bottom, -1);
    this.bridge(c);
    // the hikers, the far ones first
    const order = [...this.people].sort((a, b) => a.y - b.y);
    for (const p of order) this.drawPerson(c, p);
    // Tomiță, on the far tower's post, waiting on the other side
    drawSquirrel(c, BRIDGE.right + 22, BRIDGE.y - BRIDGE.tower - 4, 54, { t, facing: -1 });
  }

  /** A bank: grass on top, a face of earth and roots towards the river, fallen leaves. @private */
  bank(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x0, /** @type {number} */ x1, /** @type {number} */ bottom, /** @type {number} */ side) {
    const y = BRIDGE.y - 6;
    // the edge over the water, and how it leans out lower down
    const e = side > 0 ? x1 : x0;
    const far = side > 0 ? x0 : x1;
    const top = () => {
      c.moveTo(far, bottom);
      c.lineTo(far, y);
      c.lineTo(e - side * 6, y);
      c.quadraticCurveTo(e + side * 6, y + 60, e - side * 20, y + 120);
      c.quadraticCurveTo(e + side * 10, y + 190, e + side * 26, bottom);
      c.closePath();
    };
    c.save();
    c.translate(side * 20, 12);
    c.fillStyle = '#6b5535';
    c.beginPath();
    top();
    c.fill();
    c.restore();
    const g = c.createLinearGradient(0, y, 0, bottom);
    g.addColorStop(0, '#c9bf6a');
    g.addColorStop(0.4, '#aaa251');
    g.addColorStop(1, '#7f7d3c');
    c.save();
    c.fillStyle = g;
    c.beginPath();
    top();
    c.fill();
    c.clip();
    const leaves = ['#c8641e', '#d99a22', '#a5481c', '#e2b43a'];
    for (let i = 0; i < 44; i++) {
      c.fillStyle = leaves[i % 4];
      c.beginPath();
      c.ellipse(x0 + ((i * 0.618) % 1) * (x1 - x0), y + 14 + ((i * 0.414) % 1) * (bottom - y - 20), 7, 3.5, i, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    for (let i = 0; i < 12; i++) drawTuft(c, x0 + ((i * 0.382 + 0.06) % 1) * (x1 - x0), y + 6 + ((i * 0.29) % 1) * (bottom - y - 30), 18, Math.sin(this.time * 1.6 + i) * 3);
    drawStone(c, e - side * 12, y + 128, 46, 26, { tone: 'lime', moss: true });
  }

  /** The suspension footbridge: its towers, cables, hangers, planks, and the board. @private @param {CanvasRenderingContext2D} c */
  bridge(c) {
    const { left, right, y, tower } = BRIDGE;
    // the towers: two thick posts each, crossbeams, a block of stone at the foot
    for (const x of [left - 10, right + 10]) {
      drawStone(c, x, y + 40, 62, 40, { tone: 'lime' });
      for (const [dx, col] of /** @type {Array<[number, string]>} */ ([[9, '#5a3719'], [-7, '#8a5a2e']])) {
        c.fillStyle = col;
        c.fillRect(x + dx - 7, y - tower, 14, tower + 26);
        c.fillStyle = 'rgba(255,235,200,0.25)';
        c.fillRect(x + dx - 6, y - tower, 3, tower + 26);
      }
      fillRoundRect(c, x - 22, y - tower - 8, 44, 14, 5, '#7f5129');
      fillRoundRect(c, x - 18, y - tower + 34, 36, 9, 4, '#6d4423');
    }
    // the main cables, sagging from tower to tower
    c.strokeStyle = '#5a5f66';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(left - 150, y + 6);
    c.lineTo(left - 10, y - tower);
    c.quadraticCurveTo((left + right) / 2, y - 10, right + 10, y - tower);
    c.lineTo(right + 150, y + 6);
    c.stroke();
    // the hangers and the handrail
    c.lineWidth = 1.6;
    for (let x = left + 20; x < right; x += 30) {
      const u = (x - left) / (right - left);
      const top = y - tower + 4 * (tower - 10) * u * (1 - u) * 0.98;
      c.beginPath();
      c.moveTo(x, top);
      c.lineTo(x, this.deckY(x));
      c.stroke();
    }
    c.strokeStyle = '#6a6f76';
    c.lineWidth = 3;
    c.beginPath();
    for (let x = left; x <= right; x += 10) c.lineTo(x, this.deckY(x) - 40);
    c.stroke();
    // the planks
    for (let x = left - 6, k = 0; x < right + 6; x += 15, k++) {
      const py = this.deckY(x) - 2;
      c.fillStyle = '#5d3a1c';
      c.fillRect(x, py + 7, 13, 6);
      c.fillStyle = ['#b98350', '#a8743f', '#c08b58'][k % 3];
      c.fillRect(x, py, 13, 8);
    }
    // the board at the head of the bridge: its words never too small to read
    const f = Math.max(17, this.px(10));
    const lines = [['POD SUSPENDAT', '#3a2a18'], [`Cel mult ${MAX} persoane`, '#b3261e'], ['Copiii, cu un adult', '#3a2a18']];
    c.font = `800 ${f}px "Baloo 2", system-ui, sans-serif`;
    const bw = Math.max(150, ...lines.map(([t]) => c.measureText(t).width + f * 1.4));
    const bh = f * 4.4;
    const bx = 8;
    const by = y - 178 - bh;
    const flash = this.boardT < 1.2 && Math.floor(this.boardT * 6) % 2 === 0;
    c.fillStyle = '#6d4423';
    c.fillRect(bx + 26, by + bh - 4, 12, y - by - bh + 12);
    fillRoundRect(c, bx, by, bw, bh, 8, flash ? '#e53935' : '#8a5a2e');
    fillRoundRect(c, bx + 6, by + 6, bw - 12, bh - 12, 6, '#f6eed8');
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lines.forEach(([t, colour], i) => {
      c.fillStyle = colour;
      c.fillText(t, bx + bw / 2, by + f * (1.05 + i * 1.15));
    });
  }

  /** @private @param {CanvasRenderingContext2D} c @param {Person} p */
  drawPerson(c, p) {
    const walking = p.at === 'cross';
    if (!p.look) {
      drawBubu(c, p.x, p.y - p.h / 2, p.h, walking ? Math.sin(this.time * 8) * 0.08 : 0);
      c.save();
      c.translate(p.x, p.y - p.h / 2);
      drawMountainHat(c, p.h);
      c.restore();
    } else {
      drawHiker(c, p.x, p.y, p.h, p.look, { step: walking ? (this.time * 1.4) % 1 : undefined, facing: this.way < 0 && walking ? -1 : 1 });
    }
  }
}

