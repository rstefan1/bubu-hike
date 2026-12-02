/**
 * @file Stop mission "Lăsăm locul curat" (Lacul Lia): someone has left
 * litter on the shore of the lake. Bubu has three bags in her backpack,
 * in the colours of recycling: yellow for plastic and metal, blue for
 * paper, green for glass. The child drags every piece of litter into its
 * bag (or touches it, then the bag). A piece dropped into the wrong bag
 * jumps back out, with the reason: a gentle mistake.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { Bujor } from '../hiker/bujor.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 620;
/** The bags: colour, what goes in, where they stand. */
const BAGS = [
  { id: 'plastic', name: 'plastic și metal', color: '#f2c230', x: 230 },
  { id: 'paper', name: 'hârtie', color: '#2b6fd1', x: 500 },
  { id: 'glass', name: 'sticlă', color: '#2e9d57', x: 770 },
];
const BAG_Y = 520;
/**
 * The litter on the shore.
 * @type {Array<{kind: string, bag: string, x: number, y: number, name: string}>}
 */
const LITTER = [
  { kind: 'bottle', bag: 'plastic', x: 300, y: 300, name: 'Sticla de plastic' },
  { kind: 'paper', bag: 'paper', x: 420, y: 240, name: 'Ziarul' },
  { kind: 'jar', bag: 'glass', x: 540, y: 320, name: 'Borcanul de sticlă' },
  { kind: 'can', bag: 'plastic', x: 660, y: 245, name: 'Doza de metal' },
  { kind: 'box', bag: 'paper', x: 780, y: 315, name: 'Cutia de carton' },
  { kind: 'glass', bag: 'glass', x: 900, y: 245, name: 'Sticla de sticlă' },
];

export class LitterMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.items = LITTER.map(l => ({ x: l.x, y: l.y, in: false, back: 0 }));
    /** @type {{i: number, dx: number, dy: number, moved: boolean} | null} */
    this.held = null;
    /** @type {number} a piece picked by a touch, waiting for its bag, or −1 */
    this.picked = -1;
    this.count = 0;
    this.dog = new Bujor();
  }

  begin() {
    this.say('Strânge gunoaiele de pe mal: trage fiecare în sacul potrivit.');
    this.ctx.hud.setCounter('🗑️', 0, LITTER.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const r = 60 + this.px(8);
    const i = this.items.findIndex(it => !it.in && Math.abs(p.x - it.x) < r && Math.abs(p.y - it.y) < r);
    if (i >= 0) {
      this.held = { i, dx: p.x - this.items[i].x, dy: p.y - this.items[i].y, moved: false };
      return;
    }
    // a touch on a bag, with a piece picked before
    const b = this.bagAt(p);
    if (b >= 0 && this.picked >= 0) {
      this.drop(this.picked, b);
      this.picked = -1;
    }
  }

  /** The bag under a point, or −1. @param {{x: number, y: number}} p */
  bagAt(p) {
    return BAGS.findIndex(b => Math.abs(p.x - b.x) < 110 + this.px(6) && p.y > BAG_Y - 150 && p.y < BAG_Y + 80);
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    if (!this.held) return;
    const it = this.items[this.held.i];
    it.x = p.x - this.held.dx;
    it.y = p.y - this.held.dy;
    this.held.moved = true;
  }

  /** @param {{x: number, y: number}} p */
  release(p) {
    if (!this.held) return;
    const { i, moved } = this.held;
    this.held = null;
    const it = this.items[i];
    const b = this.bagAt({ x: it.x, y: it.y });
    if (b >= 0 && moved) {
      this.drop(i, b);
      return;
    }
    // a touch: the piece is picked, then a touch on a bag puts it there
    this.picked = i;
    this.sound('tock');
  }

  /** @private @param {number} i @param {number} b */
  drop(i, b) {
    const it = this.items[i];
    const l = LITTER[i];
    if (BAGS[b].id !== l.bag) {
      this.mistakes += 1;
      it.back = 1;
      this.oops();
      const right = BAGS.find(x => x.id === l.bag);
      this.sayAgain(`${l.name} nu merge acolo. Pune-l la ${right ? right.name : ''}.`);
      return;
    }
    it.in = true;
    it.x = BAGS[b].x;
    it.y = BAG_Y;
    this.count += 1;
    this.sound('collect');
    this.ctx.hud.setCounter('🗑️', this.count, LITTER.length);
    if (this.count < LITTER.length) {
      this.sayAgain(`Bravo! ${l.name} merge la ${BAGS[b].name}.`);
      return;
    }
    this.dog.wag();
    this.sayAgain('Malul e curat! Ducem sacii la cabană.');
    this.finishScene({
      doneText: 'Malul Lacului Lia e curat!',
      stars: starsForMistakes(this.mistakes, 2, 0),
      result: this.mistakes === 0 ? 'Ai pus fiecare gunoi în sacul potrivit!' : 'Ai curățat malul lacului!',
      delay: 2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.dog.update(dt, 0, 0);
    this.items.forEach((it, i) => {
      if (it.in || (this.held && this.held.i === i)) return;
      const l = LITTER[i];
      it.x += (l.x - it.x) * Math.min(1, dt * 8);
      it.y += (l.y - it.y) * Math.min(1, dt * 8);
      it.back = Math.max(0, it.back - dt * 2);
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const shore = v.y + 200 * v.k;
    const g = c.createLinearGradient(0, r.top, 0, shore);
    g.addColorStop(0, '#5aa0de');
    g.addColorStop(1, '#d6ecf7');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, shore - 110 * v.k - r.top);
    c.fillStyle = '#8a9097';
    c.beginPath();
    c.moveTo(r.left, shore - 110 * v.k);
    for (let i = 0; i <= 8; i++) c.lineTo(r.left + ((r.right - r.left) * i) / 8, shore - (110 + (i % 2 ? 90 : 30)) * v.k);
    c.lineTo(r.right, shore - 110 * v.k);
    c.closePath();
    c.fill();
    c.fillStyle = '#2f6f9f';
    c.fillRect(r.left, shore - 110 * v.k, r.right - r.left, 110 * v.k);
    c.fillStyle = '#b9ad8e';
    c.fillRect(r.left, shore, r.right - r.left, 60 * v.k);
    c.fillStyle = '#86a86a';
    c.fillRect(r.left, shore + 60 * v.k, r.right - r.left, r.bottom - shore - 60 * v.k);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // Bujor watching from the side
    c.save();
    c.translate(80, 430);
    c.scale(0.55, 0.55);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the bags, open
    for (const b of BAGS) {
      fillRoundRect(c, b.x - 80, BAG_Y - 110, 160, 180, 30, b.color);
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.beginPath();
      c.ellipse(b.x, BAG_Y - 104, 72, 18, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 ${Math.max(22, this.px(11))}px "Baloo 2", system-ui, sans-serif`;
      c.fillText(b.name, b.x, BAG_Y + 20, 150);
    }
    // the litter (the held or picked piece on top, a little bigger)
    this.items.forEach((it, i) => {
      if (it.in || (this.held && this.held.i === i)) return;
      const shake = it.back > 0.5 ? Math.sin(it.back * 40) * 6 : 0;
      if (this.picked === i) {
        c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
        c.lineWidth = 5;
        c.beginPath();
        c.arc(it.x, it.y, 56, 0, Math.PI * 2);
        c.stroke();
      }
      drawLitter(c, LITTER[i].kind, it.x + shake, it.y, 1.3);
    });
    if (this.held) {
      const it = this.items[this.held.i];
      drawLitter(c, LITTER[this.held.i].kind, it.x, it.y, 1.45);
    }
  }
}

/**
 * A piece of litter, round its middle, about 90 units across.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
function drawLitter(c, kind, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (kind === 'bottle') {
    c.rotate(-1.1);
    fillRoundRect(c, -18, -40, 36, 80, 12, 'rgba(150,205,240,0.95)');
    fillRoundRect(c, -8, -54, 16, 16, 4, '#2b6fd1');
  } else if (kind === 'paper') {
    c.rotate(0.2);
    fillRoundRect(c, -40, -30, 80, 60, 4, '#efeae0');
    c.fillStyle = '#9a9a9a';
    for (let i = 0; i < 4; i++) c.fillRect(-32, -20 + i * 12, 64 - (i % 2) * 20, 5);
  } else if (kind === 'jar') {
    fillRoundRect(c, -26, -30, 52, 64, 10, 'rgba(190,230,205,0.9)');
    fillRoundRect(c, -22, -40, 44, 12, 3, '#9aa0a6');
  } else if (kind === 'can') {
    c.rotate(1.3);
    fillRoundRect(c, -18, -34, 36, 68, 6, '#b8bdc2');
    c.fillStyle = '#d1342f';
    c.fillRect(-18, -12, 36, 24);
  } else if (kind === 'box') {
    c.fillStyle = '#c69c6d';
    c.fillRect(-36, -24, 72, 50);
    c.fillStyle = '#a97f52';
    c.beginPath();
    c.moveTo(-36, -24);
    c.lineTo(-20, -40);
    c.lineTo(52, -40);
    c.lineTo(36, -24);
    c.closePath();
    c.fill();
  } else {
    c.rotate(0.9);
    fillRoundRect(c, -16, -30, 32, 62, 10, 'rgba(60,140,80,0.9)');
    fillRoundRect(c, -7, -48, 14, 20, 4, 'rgba(60,140,80,0.9)');
    c.fillStyle = 'rgba(255,255,255,0.4)';
    fillCircle(c, -6, -10, 4);
  }
  c.restore();
}
