/**
 * @file Stop mission "Câte persoane pe pod?" (the suspension footbridge
 * over the Nera, by Sasca Română): a family, a grandmother and Bubu wait
 * to cross. The board at the bridge says how many may be on it at once
 * (3, in this game) and that children cross with a grown-up. The child
 * puts together each group: a touch sends a hiker to the head of the
 * bridge (and back again), then "Treceți podul!" sends the group across,
 * walking gently. Everyone over in as few crossings as possible: two.
 *
 * A group too big, or children without a grown-up, is a gentle mistake:
 * the board flashes and says why. More crossings than needed cost a star.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawMountainHat } from '../hiker/bubu-hiker.js';
import { drawHiker } from '../gfx/people.js';
import { drawSquirrel } from '../gfx/squirrel.js';
import { drawDriftingClouds, drawSky, drawSparkles, drawSun, fillProfile, waves } from '../gfx/scenery.js';
import { LIMESTONE } from '../world/biomes/summer.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
/** The bridge: its two ends (deck), how far it sags in the middle. */
const BRIDGE = { left: 330, right: 790, y: 360, sag: 26, tower: 120 };
const BANK_Y = 470;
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
  { name: 'Bubu', kind: 'bubu', h: 54, look: null },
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
    this.crossings = 0;
    /** Seconds since the group set off, or null. */
    this.crossT = /** @type {number | null} */ (null);
    /** Seconds since the board last flashed (a wrong group). */
    this.boardT = 9;
    /** @type {HTMLButtonElement | null} */
    this.goButton = null;
  }

  begin() {
    this.people = PEOPLE.map((p, i) => ({ ...p, at: /** @type {Person['at']} */ ('wait'), slot: i, x: 0, y: BANK_Y }));
    for (const p of this.people) this.place(p);
    this.goButton = choiceButton('Treceți podul!', { onPick: b => this.go(b) });
    this.say('Atinge pe cine trimiți pe pod, apoi apasă „Treceți podul!”. Citește tăblița: câți au voie deodată?', [choiceRow([this.goButton])]);
    this.counter();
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
      p.x = 34 + p.slot * 46;
      // (every other one a step nearer, so their names never overlap)
      p.y = BANK_Y + (p.slot % 2) * Math.max(30, this.px(25));
    } else if (p.at === 'head') {
      const k = this.people.filter(q => q.at === 'head').indexOf(p);
      p.x = BRIDGE.left - 30 - k * 48;
      p.y = BRIDGE.y + 4;
    } else if (p.at === 'over') {
      const k = this.people.filter(q => q.at === 'over').indexOf(p);
      p.x = 850 + (k % 3) * 56;
      p.y = BRIDGE.y + 14 + Math.floor(k / 3) * 60;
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
    const hit = [...this.people].reverse().find(q => (q.at === 'wait' || q.at === 'head') && Math.abs(p.x - q.x) < 24 + m && p.y < q.y + 8 + m && p.y > q.y - q.h - m);
    if (!hit) return;
    hit.at = hit.at === 'wait' ? 'head' : 'wait';
    this.sound('tock');
    for (const q of this.people) this.place(q);
  }

  /** @private @param {HTMLButtonElement} b */
  go(b) {
    if (this.locked || this.crossT !== null) return;
    const group = this.people.filter(p => p.at === 'head');
    if (!group.length) {
      shakeWrong(b);
      this.sayAgain('Mai întâi atinge cine pleacă. Ei vin în capul podului.');
      return;
    }
    const kids = group.filter(p => p.kind === 'child');
    const adults = group.filter(p => p.kind === 'adult');
    let why = '';
    if (group.length > MAX) why = `Sunt ${group.length} pe pod! Tăblița spune: cel mult ${MAX} persoane deodată.`;
    else if (kids.length && !adults.length) why = 'Copiii trec podul doar împreună cu un om mare.';
    if (why) {
      this.mistakes += 1;
      this.boardT = 0;
      this.oops();
      shakeWrong(b);
      this.sayAgain(why);
      return;
    }
    this.crossings += 1;
    this.crossT = 0;
    for (const p of group) p.at = 'cross';
    this.sound('plank');
    this.sayAgain('Pe pod mergem încet, ne ținem de cablu și nu legănăm podul.');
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
      const x0 = BRIDGE.left - 30 - i * 48;
      const x1 = 900 - i * 48;
      p.x = x0 + (x1 - x0) * f;
      p.y = p.x > BRIDGE.left && p.x < BRIDGE.right ? this.deckY(p.x) + 4 : BRIDGE.y + 4;
    });
    if (f < 1) return;
    for (const p of group) p.at = 'over';
    for (const q of this.people) this.place(q);
    this.crossT = null;
    this.sound('collect');
    this.counter();
    const left = this.people.filter(p => p.at !== 'over').length;
    if (left) {
      this.sayAgain(this.crossings === 1 ? 'Au trecut! Cine merge acum?' : 'Au trecut! Mai sunt câțiva pe mal.');
      return;
    }
    const extra = Math.max(0, this.crossings - 2);
    this.sayAgain('Toți sunt pe malul celălalt!');
    this.finishScene({
      doneText: `Toată lumea a trecut podul${this.crossings === 2 ? ' din două drumuri' : ''}!`,
      stars: starsForMistakes(this.mistakes + extra, 1, 0),
      result: this.mistakes + extra === 0 ? 'Ai trecut toată lumea în siguranță, din doar două drumuri!' : 'Toată lumea a trecut podul în siguranță!',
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
    // the far wall of the gorge: limestone, autumn trees on top
    const wall = waves(150, [[30, 140, 0.3], [14, 60, 1.7]]);
    fillProfile(c, L, R, wall, LIMESTONE.mid);
    c.strokeStyle = LIMESTONE.crack;
    c.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      for (let x = L; x <= R; x += 40) c.lineTo(x, wall(x) + 40 + k * 34 + 6 * Math.sin(x / 50 + k));
      c.stroke();
    }
    const tones = ['#c8742a', '#d9a531', '#b4532a', '#e0b23c', '#8f9a3a'];
    for (let x = L, i = 0; x < R; x += 26, i++) {
      c.fillStyle = tones[i % 5];
      c.beginPath();
      c.ellipse(x, wall(x) - 6, 18, 16, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the river: turquoise, light on it
    const g = c.createLinearGradient(0, 400, 0, 540);
    g.addColorStop(0, '#6fd3cb');
    g.addColorStop(1, '#2a9a96');
    c.fillStyle = g;
    c.fillRect(L, 400, R - L, bottom - 400);
    drawSparkles(c, 560, 470, 260, 50, t, 18);
    // the two banks
    this.bank(c, L, 300, bottom, -1);
    this.bank(c, 820, R, bottom, 1);
    this.bridge(c);
    // the hikers, the far ones first
    const order = [...this.people].sort((a, b) => a.y - b.y);
    for (const p of order) this.drawPerson(c, p);
    // Tomiță, on the far tower's post, waiting on the other side
    drawSquirrel(c, BRIDGE.right + 22, BRIDGE.y - BRIDGE.tower - 4, 54, { t, facing: -1 });
    // the hint: the head of the bridge, where a group gathers
    if (this.crossT === null && !this.locked) {
      c.strokeStyle = `rgba(255,207,63,${0.45 + 0.35 * Math.sin(t * 5)})`;
      c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.ellipse(BRIDGE.left - 78, BRIDGE.y + 4, 84, 16, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
  }

  /** A bank of the river, its grass and fallen leaves. @private */
  bank(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x0, /** @type {number} */ x1, /** @type {number} */ bottom, /** @type {number} */ side) {
    c.fillStyle = '#8a7f62';
    c.beginPath();
    if (side < 0) {
      c.moveTo(x0, BRIDGE.y - 4);
      c.lineTo(x1, BRIDGE.y - 4);
      c.lineTo(x1 + 30, 560);
      c.lineTo(x1 + 30, bottom);
      c.lineTo(x0, bottom);
    } else {
      c.moveTo(x0 - 30, bottom);
      c.lineTo(x0 - 30, 560);
      c.lineTo(x0, BRIDGE.y - 4);
      c.lineTo(x1, BRIDGE.y - 4);
      c.lineTo(x1, bottom);
    }
    c.closePath();
    c.fill();
    c.fillStyle = '#b5ad62';
    if (side < 0) c.fillRect(x0, BRIDGE.y - 8, x1 - x0, bottom - BRIDGE.y);
    else c.fillRect(x0, BRIDGE.y - 8, x1 - x0, bottom - BRIDGE.y);
    const leaves = ['#c8641e', '#d99a22', '#a5481c', '#e2b43a'];
    for (let i = 0; i < 26; i++) {
      const x = x0 + ((i * 0.618034 * 97) % 1) * (x1 - x0);
      const y = BRIDGE.y + ((i * 0.414213 * 91) % 1) * (bottom - BRIDGE.y);
      c.fillStyle = leaves[i % 4];
      c.beginPath();
      c.ellipse(x, y, 8, 4, i, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** The suspension footbridge: its towers, cables, hangers, planks, and the board. @private @param {CanvasRenderingContext2D} c */
  bridge(c) {
    const { left, right, y, tower } = BRIDGE;
    // the towers: two posts each, a crossbeam
    for (const x of [left - 10, right + 10]) {
      c.fillStyle = '#6d4423';
      c.fillRect(x - 8, y - tower, 14, tower + 40);
      fillRoundRect(c, x - 14, y - tower - 6, 26, 12, 4, '#7f5129');
    }
    // the main cables, sagging from tower to tower
    c.strokeStyle = '#5a5f66';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(left - 10, y - tower);
    c.quadraticCurveTo((left + right) / 2, y - 10, right + 10, y - tower);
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
    for (let x = left; x < right; x += 14) {
      c.fillStyle = (x / 14) % 2 < 1 ? '#a8743f' : '#996837';
      c.fillRect(x, this.deckY(x) - 2, 12, 9);
    }
    // the board at the head of the bridge: its words never too small to read
    const f = Math.max(17, this.px(10));
    const lines = [['POD SUSPENDAT', '#3a2a18'], [`Cel mult ${MAX} persoane`, '#b3261e'], ['Copiii, cu un adult', '#3a2a18']];
    c.font = `800 ${f}px "Baloo 2", system-ui, sans-serif`;
    const bw = Math.max(150, ...lines.map(([t]) => c.measureText(t).width + f * 1.4));
    const bh = f * 4.4;
    const bx = 14;
    const by = Math.min(y - 150, y - 40 - bh - 60);
    const flash = this.boardT < 1.2 && Math.floor(this.boardT * 6) % 2 === 0;
    c.fillStyle = '#6d4423';
    c.fillRect(bx + bw / 2 - 5, by + bh - 4, 10, y - by - bh + 4);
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
      drawHiker(c, p.x, p.y, p.h, p.look, { step: walking ? (this.time * 1.4) % 1 : undefined, facing: 1 });
    }
    // its name under it, while it waits
    if (p.at === 'wait') {
      this.font(c, 13, 800);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const w = c.measureText(p.name).width + this.px(10);
      fillRoundRect(c, p.x - w / 2, p.y + 4, w, this.px(20), this.px(7), p.at === 'head' ? '#ffd54f' : 'rgba(255,250,235,0.92)');
      c.fillStyle = '#3a2a18';
      c.fillText(p.name, p.x, p.y + 4 + this.px(10));
    }
  }
}

