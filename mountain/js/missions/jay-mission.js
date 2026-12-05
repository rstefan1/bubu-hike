/**
 * @file Travel mission "Ghindele gaiței" (Podul Beiului → Ochiul Beiului, up
 * Valea Beiului): Bubu stops by an oak, and a jay comes down with acorns.
 * It hides four, one by one, slowly (no timer), each under one of the six
 * heaps of leaves in front of the trail; then it flies up to a branch. The
 * child shows where the acorns are: a touch on a heap lifts its leaves.
 * Once all four are found, the jay comes back and takes three; it forgets
 * the last one, and from it, in spring, an oak grows (the seedling comes
 * up, a year passing in a moment). Jays plant oak forests like this.
 *
 * A heap with nothing under it is a gentle mistake; after two, the heaps
 * the jay visited are ringed.
 *
 * Configuration (besides id/title/text): fact.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The heaps of leaves in front of the trail: offset from the spot, depth below the trail. */
const HEAPS = [[-150, 60], [-40, 110], [60, 50], [170, 100], [270, 56], [380, 104]];
/** The heaps the jay hides an acorn under, in the order it does. */
const HIDDEN = [3, 0, 4, 1];
/** Seconds the jay spends at each heap. */
const VISIT = 1.5;

export class JayMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 200, minSpacing: 1500, closeUp: { left: -230, right: 420, top: -330, bottom: 160 } });
    this.icon = '🐦';
    /** @type {'wait' | 'watch' | 'find' | 'return' | 'sprout'} */
    this.part = 'wait';
    this.partT = 0;
    /** Each heap: opened by the child, and when. */
    this.open = HEAPS.map(() => ({ open: false, t: 0 }));
    this.foundN = 0;
    this.misses = 0;
    this.endDelay = 1.4;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.foundN ?? 0, HIDDEN.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.part = 'watch';
    this.partT = 0;
    this.ctx.hud.announce('Fii atent!', 'Uită-te unde ascunde gaița ghindele: sub care grămezi de frunze.', this.config.title, 3);
  }

  /** @param {number} dt */
  tick(dt) {
    this.partT += dt;
    for (const h of this.open) h.t += dt;
    const s = this.current;
    if (this.part === 'watch' && this.partT > 1 + VISIT * HIDDEN.length + 0.6) {
      this.part = 'find';
      this.partT = 0;
      this.ctx.hud.announce('Unde sunt ghindele?', 'Atinge grămezile de frunze sub care gaița a ascuns ghinde.', this.config.title, 3);
    } else if (this.part === 'return' && this.partT > 2.6) {
      this.part = 'sprout';
      this.partT = 0;
      this.ctx.hud.announce('A uitat una!', 'Gaița a luat trei ghinde și a uitat una. În primăvară, din ea răsare un stejar!', this.config.title, 3.6);
    } else if (this.part === 'sprout' && this.partT > 3 && s && s.state === 'here') this.done(s);
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    if (this.part !== 'find') return false;
    const m = 20 * this.ui;
    const i = HEAPS.findIndex(([dx, dy], k) => !this.open[k].open && Math.abs(p.x - (x + dx)) < 60 + m && Math.abs(p.y - (this.groundY(x + dx) + dy - 14)) < 40 + m);
    if (i < 0) return false;
    if (!HIDDEN.includes(i)) {
      this.mistakes += 1;
      this.misses += 1;
      this.oops();
      this.ctx.hud.announce('Nu e aici', this.misses >= 2 ? 'Grămezile încercuite sunt cele la care a fost gaița.' : 'Gaița n-a fost la grămada asta. Mai gândește-te unde a coborât.', this.config.title, 3);
      return true;
    }
    this.open[i] = { open: true, t: 0 };
    this.foundN += 1;
    this.sound('collect');
    this.counter();
    if (this.foundN === HIDDEN.length) {
      this.part = 'return';
      this.partT = 0;
    }
    return true;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai ținut minte toate ascunzătorile gaiței!' : 'Ai găsit ghindele gaiței!',
    };
  }

  /** The jay's place now: on a heap, flying between them, or on its branch. @private */
  jayAt(/** @type {number} */ x) {
    const branch = { x: x - 240, y: this.groundY(x) - 300, perch: true };
    const heap = (/** @type {number} */ k) => ({ x: x + HEAPS[k][0], y: this.groundY(x + HEAPS[k][0]) + HEAPS[k][1] - 30, perch: false });
    if (this.part === 'watch') {
      const tt = this.partT - 1;
      if (tt < 0) return branch;
      const k = Math.floor(tt / VISIT);
      if (k >= HIDDEN.length) return branch;
      const f = (tt % VISIT) / VISIT;
      const from = k ? heap(HIDDEN[k - 1]) : branch;
      const to = heap(HIDDEN[k]);
      // it flies there in the first third, then stays and hides the acorn
      const u = Math.min(1, f * 3);
      return { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * 80, perch: u >= 1 };
    }
    if (this.part === 'return') {
      const k = Math.min(2, Math.floor(this.partT / 0.85));
      return heap(HIDDEN[k]);
    }
    return branch;
  }

  /**
   * The old oak above the trail, the jay's branch reaching out of it.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const ox = x - 330;
    c.fillStyle = '#5e4a36';
    c.beginPath();
    c.moveTo(ox - 34, y - 20);
    c.lineTo(ox - 22, y - 330);
    c.lineTo(ox + 22, y - 330);
    c.lineTo(ox + 34, y - 20);
    c.closePath();
    c.fill();
    c.strokeStyle = '#4a3a2a';
    c.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.moveTo(ox - 20 + k * 8, y - 40);
      c.lineTo(ox - 16 + k * 6, y - 300);
      c.stroke();
    }
    // the branch the jay sits on
    c.strokeStyle = '#5e4a36';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ox, y - 250);
    c.quadraticCurveTo(ox + 50, y - 280, ox + 110, y - 272);
    c.stroke();
    // the crown: lumpy, brown-green and rusty, with acorns
    const tones = ['#8a7a2a', '#a5732a', '#6f7a2e', '#b5832e'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      c.fillStyle = tones[i % 4];
      c.beginPath();
      c.arc(ox + Math.cos(a) * 120, y - 420 + Math.sin(a) * 70, 62, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = tones[1];
    c.beginPath();
    c.ellipse(ox, y - 420, 130, 80, 0, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 9; i++) drawAcorn(c, ox - 110 + i * 27, y - 350 - (i % 3) * 26);
  }

  /** @param {CanvasRenderingContext2D} c @param {import('./kit/trail-stops.js').Spot} spot @param {number} x */
  drawSpot(c, spot, x) {
    if (spot.state === 'coming' && this.part === 'wait') return this.drawHeaps(c, x);
    this.drawHeaps(c, x);
    const j = this.jayAt(x);
    drawJay(c, j.x, j.y, 120, this.time, !j.perch);
  }

  /** The heaps, their acorns once found, the seedling at the end. @private */
  drawHeaps(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x) {
    const leaves = ['#c8641e', '#d99a22', '#a5481c', '#e2b43a', '#8f5a2a'];
    HEAPS.forEach(([dx, dy], k) => {
      const hx = x + dx;
      const hy = this.groundY(hx) + dy;
      const h = this.open[k];
      const lift = h.open ? Math.min(1, h.t * 4) : 0;
      // the acorn under it (shown once found; the forgotten one stays till spring)
      const taken = this.part === 'return' ? HIDDEN.indexOf(k) >= 0 && HIDDEN.indexOf(k) < Math.floor(this.partT / 0.85) + 1 && HIDDEN.indexOf(k) < 3
        : this.part === 'sprout' && HIDDEN.indexOf(k) >= 0 && HIDDEN.indexOf(k) < 3;
      if (h.open && !taken) {
        if (this.part === 'sprout' && k === HIDDEN[3]) drawSeedling(c, hx, hy - 6, Math.min(1, this.partT / 2));
        else drawAcorn(c, hx, hy - 12);
      }
      // the leaves, lifted aside when opened
      c.save();
      c.translate(hx + lift * 50, hy - lift * 10);
      c.rotate(lift * 0.5);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = leaves[(i + k) % 5];
        c.beginPath();
        c.ellipse(-30 + i * 10, -6 - (i % 3) * 7, 16, 7, (i - 3) * 0.3, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      // the heaps the jay visited, ringed after two misses
      if (this.part === 'find' && this.misses >= 2 && HIDDEN.includes(k) && !h.open) {
        c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(this.time * 5)})`;
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(hx, hy - 10, 56, 26, 0, 0, Math.PI * 2);
        c.stroke();
      }
    });
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.part !== 'find') return;
    const x = this.screenX(s.at);
    this.note(c, x + 110, this.groundY(x + 110) - 60, 'Unde a ascuns gaița ghindele?');
  }
}

/** An acorn in its cup. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y */
function drawAcorn(c, x, y) {
  c.fillStyle = '#b5772f';
  c.beginPath();
  c.ellipse(x, y + 4, 9, 12, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#7a5530';
  c.beginPath();
  c.ellipse(x, y - 6, 11, 6, 0, 0, Math.PI * 2);
  c.fill();
  c.fillRect(x - 1.5, y - 15, 3, 6);
}

/** An oak seedling coming up, its first lobed leaves. @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} g 0..1 */
function drawSeedling(c, x, y, g) {
  drawAcorn(c, x - 10, y + 2);
  c.strokeStyle = '#5b7f2a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 50 * g);
  c.stroke();
  c.fillStyle = '#6fa33a';
  for (const k of [-1, 1]) {
    c.beginPath();
    c.ellipse(x + k * 12 * g, y - 44 * g, 12 * g, 6 * g, k * 0.5, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * A jay (gaița): a pinkish-brown body, a black moustache, the bright blue
 * and black barred patch on its wing, a white rump, a black tail. True to
 * size it is about as long as Bubu (~34 cm).
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} len
 * @param {number} t
 * @param {boolean} flying
 */
export function drawJay(c, x, y, len, t, flying) {
  const s = len / 100;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // the tail
  c.fillStyle = '#1e1a18';
  c.beginPath();
  c.moveTo(-30, -6);
  c.lineTo(-62, 4);
  c.lineTo(-58, 14);
  c.lineTo(-28, 6);
  c.closePath();
  c.fill();
  c.fillStyle = '#f3efe8';
  c.beginPath();
  c.ellipse(-28, 2, 8, 7, 0, 0, Math.PI * 2);
  c.fill();
  // the body
  c.fillStyle = '#c99a86';
  c.beginPath();
  c.ellipse(0, 0, 34, 18, -0.1, 0, Math.PI * 2);
  c.fill();
  // the wing, folded or flapping, with its blue patch
  const flap = flying ? Math.sin(t * 22) * 0.9 : 0;
  c.save();
  c.translate(-2, -6);
  c.rotate(-flap * 0.8);
  c.fillStyle = '#2a2420';
  c.beginPath();
  c.ellipse(-8, 0, 24, 10, -0.15, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? '#1a3f8f' : '#5fa8f0';
    c.fillRect(6 + i * 4, -8, 4, 10);
  }
  c.fillStyle = '#f3efe8';
  c.fillRect(-8, -6, 8, 6);
  c.restore();
  // the head: a streaky crown, the black moustache, the eye
  c.fillStyle = '#c99a86';
  c.beginPath();
  c.arc(30, -10, 12, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#e8ddd0';
  c.beginPath();
  c.arc(30, -18, 7, Math.PI, 0);
  c.fill();
  c.fillStyle = '#1e1a18';
  c.beginPath();
  c.moveTo(32, -6);
  c.lineTo(40, -2);
  c.lineTo(30, 0);
  c.closePath();
  c.fill();
  c.fillStyle = '#e8eef5';
  c.beginPath();
  c.arc(34, -12, 3, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1e1a18';
  c.beginPath();
  c.arc(34.5, -12, 1.6, 0, Math.PI * 2);
  c.fill();
  // the beak, and the legs when it stands
  c.fillStyle = '#3a3330';
  c.beginPath();
  c.moveTo(41, -12);
  c.lineTo(52, -9);
  c.lineTo(41, -7);
  c.closePath();
  c.fill();
  if (!flying) {
    c.strokeStyle = '#9a7f72';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(2, 16);
    c.lineTo(0, 30);
    c.moveTo(12, 16);
    c.lineTo(12, 30);
    c.stroke();
  }
  c.restore();
}
