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

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { drawAutumnBeech } from '../world/biomes/autumn.js';
import { HikeScene } from './kit/hike-scene.js';

const W = 1000;
const H = 600;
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
  { x: 270, id: 'puddle', says: 'O băltoacă: Bubu o ocolește.' },
  { x: 430, id: 'stone', says: 'O piatră căzută: Bubu pășește peste ea.' },
  { x: 590, id: 'gutter', says: 'Un șănțuleț cu apă: Bubu sare peste el.' },
  { x: 750, id: 'step', says: 'O treaptă: Bubu urcă atentă.' },
];
/** The bats asleep on the ceiling, each above the floor between two things. */
const BATS = [350, 505, 670, 830];

export class TunnelBatsMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** Where the beam shines now, and where the child points it. */
    this.beam = { x: 200, y: FLOOR - 10 };
    this.aim = { x: 200, y: FLOOR - 10 };
    this.next = 0;
    this.litT = 0;
    /** Bubu's x, and where she walks to. */
    this.bubuX = 110;
    this.bubuTo = 110;
    /** Seconds since each bat was woken (it flutters), or a big number. */
    this.stirred = BATS.map(() => 99);
  }

  begin() {
    this.say('Ține lumina frontalei pe podea, în fața lui Bubu: atinge sau trage acolo unde vrei să lumineze. Pe tavan dorm lilieci!');
    this.ctx.hud.setCounter('🔦', 0, THINGS.length);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    this.aim = { x: p.x, y: p.y };
  }

  /** @param {{x: number, y: number}} p */
  drag(p) {
    this.aim = { x: p.x, y: p.y };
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
        this.sayAgain('Lumina jos! Liliecii dorm ziua: dacă îi trezim, se sperie.');
      }
    });
    // the thing on the floor ahead, lit long enough: Bubu goes past it
    const th = THINGS[this.next];
    if (!th || Math.abs(this.bubuTo - this.bubuX) > 1) return;
    const lit = Math.hypot(this.beam.x - th.x, this.beam.y - (FLOOR - 6)) < SPOT;
    this.litT = lit ? this.litT + dt : 0;
    if (this.litT < LIT) return;
    this.litT = 0;
    this.next += 1;
    this.bubuTo = th.x + 70;
    this.sound('tock');
    this.ctx.hud.setCounter('🔦', this.next, THINGS.length);
    if (this.next < THINGS.length) {
      this.sayAgain(`${th.says} Luminează mai departe.`);
      return;
    }
    this.bubuTo = EXIT - 60;
    this.sayAgain(`${th.says} Iată lumina de la capătul tunelului!`);
    this.finishScene({
      doneText: 'Bubu a trecut prin tunel fără să trezească liliecii!',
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
    // the rock all round, cut by the tunnel
    c.fillStyle = '#5b5248';
    c.fillRect(L, top, R - L, bottom - top);
    // the tunnel: its walls, the floor
    c.fillStyle = '#4a423a';
    c.beginPath();
    c.moveTo(L, FLOOR);
    for (let x = L; x <= EXIT - 40; x += 30) c.lineTo(x, CEILING + 14 * Math.sin(x / 47) + 8 * Math.sin(x / 13));
    c.lineTo(EXIT - 40, FLOOR);
    c.closePath();
    c.fill();
    c.fillStyle = '#3a332c';
    c.fillRect(L, FLOOR, EXIT - 40 - L, bottom - FLOOR);
    c.fillStyle = '#6b6156';
    c.fillRect(L, FLOOR - 4, EXIT - 40 - L, 8);
    // chisel marks on the walls (the tunnels were cut by hand)
    c.strokeStyle = 'rgba(30,25,20,0.45)';
    c.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = L + ((i * 0.618034 * 991) % 1) * (EXIT - 60 - L);
      const y = CEILING + 50 + ((i * 0.414213 * 997) % 1) * (FLOOR - CEILING - 90);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 14, y + 6);
      c.stroke();
    }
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
    this.darkness(c, L, R, top, bottom);
    this.drawExit(c);
    // the place to light next, ringed on the floor (seen even in the dark)
    const th = THINGS[this.next];
    if (th && !this.locked) {
      c.strokeStyle = `rgba(255,207,63,${0.5 + 0.4 * Math.sin(t * 5)})`;
      c.lineWidth = 4;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.ellipse(th.x, FLOOR - 4, 60, 16, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
    }
  }

  /** The light at the far end: the autumn day seen through the tunnel's mouth (drawn over the dark). @private @param {CanvasRenderingContext2D} c */
  drawExit(c) {
    c.save();
    c.beginPath();
    c.moveTo(EXIT - 40, FLOOR + 4);
    c.lineTo(EXIT - 40, CEILING + 60);
    c.quadraticCurveTo(EXIT + 10, CEILING - 10, EXIT + 60, CEILING + 60);
    c.lineTo(EXIT + 60, FLOOR + 4);
    c.closePath();
    c.clip();
    const day = c.createLinearGradient(0, CEILING, 0, FLOOR);
    day.addColorStop(0, '#9fd3f5');
    day.addColorStop(1, '#e8dca0');
    c.fillStyle = day;
    c.fillRect(EXIT - 60, CEILING - 20, 140, FLOOR - CEILING + 40);
    drawAutumnBeech(c, EXIT + 20, FLOOR + 10, 300, 0.2);
    c.restore();
    // its light spilling a little into the tunnel
    const glow = c.createRadialGradient(EXIT - 40, FLOOR - 120, 10, EXIT - 40, FLOOR - 120, 240);
    glow.addColorStop(0, 'rgba(255,240,190,0.35)');
    glow.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = glow;
    c.beginPath();
    c.moveTo(EXIT - 40, CEILING + 40);
    c.arc(EXIT - 40, FLOOR - 120, 240, -Math.PI / 2, Math.PI / 2, true);
    c.lineTo(EXIT - 40, FLOOR + 4);
    c.closePath();
    c.fill();
  }

  /**
   * The dark of the tunnel, with the beam's cone cut out of it.
   * @private
   * @param {CanvasRenderingContext2D} c
   */
  darkness(c, /** @type {number} */ L, /** @type {number} */ R, /** @type {number} */ top, /** @type {number} */ bottom) {
    const lamp = this.lamp;
    const b = this.beam;
    const a = Math.atan2(b.y - lamp.y, b.x - lamp.x);
    const d = Math.hypot(b.x - lamp.x, b.y - lamp.y);
    const spread = Math.asin(Math.min(0.95, SPOT / Math.max(SPOT + 1, d)));
    c.save();
    c.beginPath();
    c.rect(L, top, R - L, bottom - top);
    // the cone: from the lamp to the spot
    c.moveTo(lamp.x, lamp.y);
    c.lineTo(lamp.x + Math.cos(a - spread) * d, lamp.y + Math.sin(a - spread) * d);
    c.arc(b.x, b.y, SPOT, a - spread - Math.PI / 2, a + spread + Math.PI / 2);
    c.lineTo(lamp.x, lamp.y);
    c.closePath();
    c.fillStyle = 'rgba(8,6,4,0.82)';
    c.fill('evenodd');
    c.restore();
    // a warm glow in the spot
    const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, SPOT);
    g.addColorStop(0, 'rgba(255,240,180,0.28)');
    g.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(b.x, b.y, SPOT, 0, Math.PI * 2);
    c.fill();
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
    c.scale(0.7, 0.7);
    c.fillStyle = '#2a211b';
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
