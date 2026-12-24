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
import { drawButterfly, drawCrest, drawDriftingClouds, drawHaze, drawMeadow, drawMeadowLife, drawSky, drawSparkles, drawStone, drawSun } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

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
    // each piece lies in a new place every time (the places are mixed)
    this.homes = shuffled(LITTER.map(l => ({ x: l.x, y: l.y })));
    this.items = this.homes.map(h => ({ x: h.x, y: h.y, in: false, back: 0 }));
    /** @type {{i: number, dx: number, dy: number, moved: boolean} | null} */
    this.held = null;
    /** @type {number} a piece picked by a touch, waiting for its bag, or −1 */
    this.picked = -1;
    this.count = 0;
    /** The piece put last in a wrong bag, or −1. */
    this.missedItem = -1;
    this.dog = new Bujor();
  }

  begin() {
    this.say('Pe fiecare sac scrie ce pui în el.');
    this.ctx.hud.setCounter('🗑️', 0, LITTER.length);
  }

  /** @override */
  guide() {
    const i = this.items.findIndex(it => !it.in);
    if (i < 0) return null;
    const h = this.homes[i];
    return { id: `piece${this.count}`, x: h.x, y: h.y - 60, text: 'Trage în sac' };
  }

  /** @override The right bag of the piece put in a wrong one. */
  solution() {
    const i = this.missedItem >= 0 && !this.items[this.missedItem].in ? this.missedItem : this.items.findIndex(it => !it.in);
    const b = BAGS.find(x => x.id === LITTER[i]?.bag);
    return b ? { id: `piece${this.count}`, x: b.x, y: BAG_Y - 130, text: 'În sacul acesta', ring: { x: b.x, y: BAG_Y - 20, rx: 105, ry: 95 } } : null;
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
      this.missedItem = i;
      it.back = 1;
      this.oops();
      const right = BAGS.find(x => x.id === l.bag);
      this.sayAgain(`${l.name}? Sacul pentru ${right ? right.name : ''}!`);
      return;
    }
    it.in = true;
    it.x = BAGS[b].x;
    it.y = BAG_Y;
    this.count += 1;
    this.sound('collect');
    this.ctx.hud.setCounter('🗑️', this.count, LITTER.length);
    if (this.count < LITTER.length) {
      this.sayAgain(`Bravo! ${l.name} merge la ${BAGS[b].name}. Ce mai vezi?`);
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
      const l = this.homes[i];
      it.x += (l.x - it.x) * Math.min(1, dt * 8);
      it.y += (l.y - it.y) * Math.min(1, dt * 8);
      it.back = Math.max(0, it.back - dt * 2);
    });
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    c.fillStyle = '#7fb153';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    // Lacul Lia under the crests, its gravel shore, the meadow
    drawSky(c, L, R, box.top, 90, 'day');
    drawSun(c, L + 150, Math.max(box.top + 60, -80), 28);
    drawDriftingClouds(c, L, R, box.top, t, { count: 4, band: 60 });
    drawCrest(c, L, R, 96, 190, { seed: 71, snow: true, step: 170 });
    drawHaze(c, L, R, -60, 96);
    drawCrest(c, L, R, 100, 70, { seed: 73, lit: '#9fb88c', shade: '#7b9a6e', step: 130 });
    const lake = c.createLinearGradient(0, 90, 0, 204);
    lake.addColorStop(0, '#79a5c6');
    lake.addColorStop(0.35, '#3f82b8');
    lake.addColorStop(1, '#2a6496');
    c.fillStyle = lake;
    c.fillRect(L, 90, R - L, 114);
    drawSparkles(c, (L + R) / 2, 150, (R - L) / 2, 44, t, 18);
    // the gravel of the shore: pebbles of many greys, wet and darker by the water
    const shore = c.createLinearGradient(0, 196, 0, 264);
    shore.addColorStop(0, '#9a917c');
    shore.addColorStop(1, '#c9bf9f');
    c.fillStyle = shore;
    c.beginPath();
    c.moveTo(L, 200);
    for (let x = L; x <= R; x += 40) c.lineTo(x, 198 + 4 * Math.sin(x / 60));
    c.lineTo(R, 266);
    c.lineTo(L, 266);
    c.closePath();
    c.fill();
    for (let k = 0; k < 90; k++) {
      const x = L + ((k * 0.618034) % 1) * (R - L);
      const y = 206 + ((k * 0.414214) % 1) * 56;
      c.fillStyle = ['#b9b09a', '#8e877a', '#d8d0bb', '#a39a88'][k % 4];
      c.beginPath();
      c.ellipse(x, y, 5 + (k % 3) * 2, 3 + (k % 2), k, 0, Math.PI * 2);
      c.fill();
    }
    drawMeadow(c, L, R, x => 260 + 5 * Math.sin(x / 70), { colours: ['#a6d36f', '#86bd57', '#5e9a3f'], bottom: Math.max(box.bottom, H) });
    for (const [x, w, h] of [[-80, 60, 30], [960, 70, 32], [520, 30, 14], [-200, 44, 20], [1120, 50, 24]]) drawStone(c, x, 264, w, h, { tone: 'granite', moss: true });
    drawMeadowLife(c, L, R, 280, Math.max(box.bottom, H), t, { count: 50, keep: (x, y) => !BAGS.some(b => Math.abs(x - b.x) < 100 && y > BAG_Y - 130) && (x < 160 || x > 880 || y > 380) });
    drawButterfly(c, 900, 330, t, '#ffb300', 60);
    // Bujor watching from the side
    c.save();
    c.translate(80, 430);
    c.scale(0.55, 0.55);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the bags, open
    for (const b of BAGS) {
      // a big sack, open at the top, its folds, its rim rolled down
      c.fillStyle = 'rgba(20,40,10,0.3)';
      c.beginPath();
      c.ellipse(b.x + 8, BAG_Y + 72, 92, 14, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = b.color;
      c.beginPath();
      c.moveTo(b.x - 76, BAG_Y - 100);
      c.quadraticCurveTo(b.x - 92, BAG_Y - 10, b.x - 74, BAG_Y + 66);
      c.quadraticCurveTo(b.x, BAG_Y + 80, b.x + 74, BAG_Y + 66);
      c.quadraticCurveTo(b.x + 92, BAG_Y - 10, b.x + 76, BAG_Y - 100);
      c.closePath();
      c.fill();
      const sheen = c.createLinearGradient(b.x - 80, 0, b.x + 80, 0);
      sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
      sheen.addColorStop(0.4, 'rgba(255,255,255,0)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
      c.fillStyle = sheen;
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.18)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(b.x - 40, BAG_Y - 80);
      c.quadraticCurveTo(b.x - 50, BAG_Y, b.x - 34, BAG_Y + 60);
      c.moveTo(b.x + 30, BAG_Y - 84);
      c.quadraticCurveTo(b.x + 44, BAG_Y - 10, b.x + 36, BAG_Y + 62);
      c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.35)';
      c.beginPath();
      c.ellipse(b.x, BAG_Y - 102, 74, 18, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = b.color;
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(b.x, BAG_Y - 104, 78, 20, 0, 0, Math.PI * 2);
      c.stroke();
      // its label
      fillRoundRect(c, b.x - 70, BAG_Y + 2, 140, 36, 10, 'rgba(255,255,255,0.92)');
      c.fillStyle = '#1f2a24';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 ${Math.max(22, this.px(11))}px "Baloo 2", system-ui, sans-serif`;
      c.fillText(b.name, b.x, BAG_Y + 21, 130);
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

/** Outline colour shared by all the litter. */
const INK = 'rgba(40,40,40,0.55)';

/** @param {CanvasRenderingContext2D} c @param {number} [w] */
function outline(c, w = 3) {
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.stroke();
}

/**
 * A piece of litter, round its middle, about 90 units across. Each piece
 * is drawn with what a child knows it by (the crushed ridges and the cap of
 * a plastic bottle, the columns and the headline of a newspaper, the screw
 * lid of a jar, the dented rim and ring pull of a can, the flaps and tape of
 * a cardboard box, the long neck of a glass bottle), in flat colours with a
 * light outline, so it stands out on the shore. Only paths and fills: no
 * gradients, nothing allocated while the scene is drawn.
 * @param {CanvasRenderingContext2D} c
 * @param {string} kind
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
export function drawLitter(c, kind, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  (LITTER_PAINTERS[kind] ?? LITTER_PAINTERS.glass)(c);
  c.restore();
}

/** @type {Record<string, (c: CanvasRenderingContext2D) => void>} */
const LITTER_PAINTERS = {
  /** a crushed plastic bottle lying on its side: dented body, label, blue cap */
  bottle(c) {
    c.rotate(-0.25);
    // the body, its outline dented where it was squeezed
    c.beginPath();
    c.moveTo(-46, -16);
    c.lineTo(-22, -18);
    c.lineTo(-14, -11);
    c.lineTo(-4, -17);
    c.lineTo(10, -14);
    c.lineTo(20, -17);
    c.bezierCurveTo(30, -17, 34, -8, 44, -7);
    c.lineTo(44, 7);
    c.bezierCurveTo(34, 8, 30, 17, 20, 17);
    c.lineTo(8, 13);
    c.lineTo(-6, 18);
    c.lineTo(-16, 12);
    c.lineTo(-24, 18);
    c.lineTo(-46, 16);
    c.quadraticCurveTo(-52, 0, -46, -16);
    c.closePath();
    c.fillStyle = 'rgba(190,225,248,0.95)';
    c.fill();
    outline(c);
    // a label round it, and the crumpled creases
    c.fillStyle = '#4aa3df';
    c.beginPath();
    c.moveTo(-26, -17);
    c.lineTo(0, -16);
    c.lineTo(0, 17);
    c.lineTo(-26, 17);
    c.closePath();
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-22, 2);
    c.quadraticCurveTo(-13, -4, -4, 2);
    c.stroke();
    c.strokeStyle = 'rgba(60,110,150,0.45)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-14, -11);
    c.lineTo(-10, 4);
    c.moveTo(10, -14);
    c.lineTo(6, 6);
    c.lineTo(10, 13);
    c.moveTo(-36, -14);
    c.lineTo(-40, 10);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.fillRect(6, -10, 14, 3);
    // the neck ring and the cap
    fillRoundRect(c, 44, -9, 5, 18, 2, '#9fc9e6');
    fillRoundRect(c, 49, -10, 12, 20, 3, '#2b6fd1');
    c.strokeStyle = '#1d4f99';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let k = -6; k <= 6; k += 4) {
      c.moveTo(50, k);
      c.lineTo(60, k);
    }
    c.stroke();
  },

  /** an old newspaper, folded, with a dog-eared corner */
  paper(c) {
    c.rotate(0.15);
    c.beginPath();
    c.moveTo(-44, -32);
    c.lineTo(30, -32);
    c.lineTo(44, -18);
    c.lineTo(44, 32);
    c.lineTo(-44, 32);
    c.closePath();
    c.fillStyle = '#efeadd';
    c.fill();
    outline(c);
    // the fold down the middle
    c.strokeStyle = 'rgba(120,110,90,0.35)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -32);
    c.lineTo(0, 32);
    c.stroke();
    // the headline, a photo, and columns of print
    c.fillStyle = '#3a3a3a';
    c.fillRect(-38, -26, 32, 7);
    c.fillRect(6, -26, 22, 7);
    c.fillStyle = '#8aa1b4';
    c.fillRect(-38, -14, 18, 14);
    c.fillStyle = '#a5a29a';
    for (let i = 0; i < 5; i++) {
      c.fillRect(-16, -14 + i * 6, 12, 3);
      if (i > 2) c.fillRect(-38, -14 + i * 6, 18, 3);
      c.fillRect(6, -14 + i * 6, 15, 3);
      c.fillRect(24, -14 + i * 6, 14, 3);
    }
    c.fillRect(-38, 18, 76, 3);
    c.fillRect(-38, 24, 60, 3);
    // the dog-eared corner
    c.beginPath();
    c.moveTo(30, -32);
    c.lineTo(30, -18);
    c.lineTo(44, -18);
    c.closePath();
    c.fillStyle = '#d6cfbd';
    c.fill();
    outline(c, 2);
  },

  /** an empty glass jar with its screw lid, a torn label */
  jar(c) {
    c.beginPath();
    c.moveTo(-24, -28);
    c.lineTo(24, -28);
    c.quadraticCurveTo(30, -26, 30, -16);
    c.lineTo(30, 30);
    c.quadraticCurveTo(30, 38, 22, 38);
    c.lineTo(-22, 38);
    c.quadraticCurveTo(-30, 38, -30, 30);
    c.lineTo(-30, -16);
    c.quadraticCurveTo(-30, -26, -24, -28);
    c.closePath();
    c.fillStyle = 'rgba(215,240,235,0.9)';
    c.fill();
    outline(c);
    // a torn paper label
    c.beginPath();
    c.moveTo(-30, 0);
    c.lineTo(30, 0);
    c.lineTo(30, 14);
    c.lineTo(20, 20);
    c.lineTo(12, 14);
    c.lineTo(4, 22);
    c.lineTo(-6, 16);
    c.lineTo(-30, 22);
    c.closePath();
    c.fillStyle = '#f4e3b5';
    c.fill();
    c.fillStyle = '#d0573f';
    c.fillRect(-18, 5, 30, 4);
    // the glass shines
    c.fillStyle = 'rgba(255,255,255,0.75)';
    c.fillRect(-22, -16, 5, 14);
    c.fillRect(-22, 26, 5, 6);
    c.fillRect(18, -14, 3, 10);
    // the screw lid with its ridges
    fillRoundRect(c, -27, -42, 54, 16, 4, '#c0c5ca');
    c.beginPath();
    c.rect(-27, -42, 54, 16);
    outline(c, 2);
    c.strokeStyle = '#8f959b';
    c.lineWidth = 2;
    c.beginPath();
    for (let k = -22; k <= 22; k += 6) {
      c.moveTo(k, -40);
      c.lineTo(k, -28);
    }
    c.stroke();
  },

  /** a crushed drink can lying on its side, its ring pull still on */
  can(c) {
    c.rotate(0.2);
    // the body, pinched in the middle where it was stepped on
    c.beginPath();
    c.moveTo(-34, -22);
    c.lineTo(-6, -22);
    c.lineTo(2, -14);
    c.lineTo(10, -22);
    c.lineTo(34, -22);
    c.lineTo(34, 22);
    c.lineTo(10, 22);
    c.lineTo(2, 12);
    c.lineTo(-6, 22);
    c.lineTo(-34, 22);
    c.closePath();
    c.fillStyle = '#2e9d8f';
    c.fill();
    outline(c);
    // a white stripe and stars on it (no brand)
    c.fillStyle = '#ffffff';
    c.fillRect(-34, -4, 36, 7);
    c.fillRect(10, -4, 24, 7);
    c.fillStyle = '#f2c230';
    fillCircle(c, -20, -12, 3.5);
    fillCircle(c, 22, 13, 3.5);
    // the dent's creases
    c.strokeStyle = 'rgba(0,40,40,0.45)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-6, -22);
    c.lineTo(2, 12);
    c.moveTo(10, -22);
    c.lineTo(2, -14);
    c.lineTo(-6, 22);
    c.stroke();
    // the silver bottom rim (left) and top with the ring pull (right)
    c.beginPath();
    c.ellipse(-36, 0, 6, 22, 0, 0, Math.PI * 2);
    c.fillStyle = '#b8bdc2';
    c.fill();
    outline(c, 2);
    c.beginPath();
    c.ellipse(36, 0, 8, 23, 0, 0, Math.PI * 2);
    c.fillStyle = '#d3d7db';
    c.fill();
    outline(c, 2);
    c.strokeStyle = '#7d838a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(37, -6, 3, 6, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)';
    c.fillRect(-28, -18, 18, 3);
  },

  /** an empty cardboard box, its flaps open, a strip of tape */
  box(c) {
    // the front and the side
    c.beginPath();
    c.rect(-40, -14, 60, 44);
    c.fillStyle = '#c99a63';
    c.fill();
    outline(c);
    c.beginPath();
    c.moveTo(20, -14);
    c.lineTo(42, -26);
    c.lineTo(42, 18);
    c.lineTo(20, 30);
    c.closePath();
    c.fillStyle = '#ad7f4b';
    c.fill();
    outline(c);
    // the dark inside, seen over the front edge
    c.beginPath();
    c.moveTo(-40, -14);
    c.lineTo(-18, -26);
    c.lineTo(42, -26);
    c.lineTo(20, -14);
    c.closePath();
    c.fillStyle = '#6e4a26';
    c.fill();
    outline(c, 2);
    // the open flaps
    c.fillStyle = '#d8ad78';
    c.beginPath();
    c.moveTo(-40, -14);
    c.lineTo(-52, -34);
    c.lineTo(8, -34);
    c.lineTo(20, -14);
    c.closePath();
    c.fill();
    outline(c, 2);
    c.beginPath();
    c.moveTo(42, -26);
    c.lineTo(52, -48);
    c.lineTo(-6, -48);
    c.lineTo(-18, -26);
    c.closePath();
    c.fill();
    outline(c, 2);
    // a strip of tape and a printed "this way up" arrow
    c.fillStyle = 'rgba(200,170,120,0.9)';
    c.fillRect(-14, -14, 10, 44);
    c.strokeStyle = '#5b3c1d';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-28, 22);
    c.lineTo(-28, 4);
    c.moveTo(-34, 10);
    c.lineTo(-28, 3);
    c.lineTo(-22, 10);
    c.moveTo(8, 22);
    c.lineTo(8, 4);
    c.moveTo(2, 10);
    c.lineTo(8, 3);
    c.lineTo(14, 10);
    c.stroke();
  },

  /** a green glass bottle lying down: long neck, a cap, a label */
  glass(c) {
    c.rotate(0.35);
    c.beginPath();
    c.moveTo(-44, -16);
    c.lineTo(6, -16);
    c.bezierCurveTo(18, -16, 22, -6, 32, -6);
    c.lineTo(48, -6);
    c.lineTo(48, 6);
    c.lineTo(32, 6);
    c.bezierCurveTo(22, 6, 18, 16, 6, 16);
    c.lineTo(-44, 16);
    c.quadraticCurveTo(-50, 0, -44, -16);
    c.closePath();
    c.fillStyle = 'rgba(46,130,70,0.92)';
    c.fill();
    outline(c);
    // the label
    c.fillStyle = '#f4ead0';
    c.fillRect(-34, -16, 28, 32);
    c.fillStyle = '#b8483a';
    c.fillRect(-30, -6, 20, 4);
    c.fillRect(-28, 2, 16, 3);
    // the cap
    fillRoundRect(c, 48, -8, 8, 16, 2, '#d4a017');
    // the glass shines
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(-2, -12, 12, 3);
    c.fillRect(30, -4, 12, 2);
  },
};
