/**
 * @file Travel mission "Ochii din întuneric" (the tent → Curmătura
 * Bucurei): Bubu sets off before dawn, by the light of her headlamp. At
 * four places she stops: in the dark by the trail, two little eyes shine
 * back at the light. The child moves the beam (a touch, or a drag) and
 * touches the eyes; the light finds the animal (a fox, an owl, a chamois,
 * a red deer), and Bubu says who it is. Animals are watched from afar
 * and left in peace.
 *
 * Nothing here is a mistake: touching the dark only moves the light.
 *
 * Configuration (besides id/title/text): fact.
 */

import { drawAnimal } from '../../../shared/js/gfx/animals.js';
import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { drawChamois } from '../gfx/mountain-animals.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/**
 * The animals: where (from the place: x, up the slope), how big, where
 * their eyes are (from their feet), the eyes' colour, what Bubu says.
 */
const ANIMALS = [
  { kind: 'fox', dx: 120, up: 10, size: 120, eyes: [[-36, -59], [-27, -60]], color: '#c6ff7a', name: 'O vulpe!', note: 'Ochii ei strălucesc pentru că au în spate un strat ca o oglindă, care o ajută să vadă noaptea.' },
  { kind: 'owl', dx: 170, up: 120, size: 90, eyes: [[-10, -72], [10, -72]], color: '#ffd23f', name: 'O bufniță!', note: 'Bufnița vânează noaptea: aude și cel mai mic foșnet din iarbă.' },
  { kind: 'chamois', dx: 170, up: 70, size: 130, eyes: [[-64, -128], [-55, -130]], color: '#a8f0ff', name: 'O capră neagră!', note: 'Caprele negre se trezesc înaintea zorilor și pasc pe stânci, unde se simt în siguranță.' },
  { kind: 'deer', dx: 150, up: 20, size: 150, eyes: [[-70, -166], [-62, -167]], color: '#c6ff7a', name: 'Un cerb!', note: 'Ne uităm de departe și îl lăsăm în pace. Animalele nu ne fac rău dacă nu le speriem.' },
];

export class NightEyesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: ANIMALS.length, ahead: 160, minSpacing: 1700, closeUp: { left: -260, right: 330, top: -330, bottom: 150 } });
    this.icon = '🔦';
    /** where the beam points (in the units the missions draw in), and where it goes */
    this.lamp = { x: 0, y: 0 };
    this.lampTo = { x: 0, y: 0 };
    this.dark = 0;
    this.held = false;
    this.endDelay = 1.6;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the animals come in a new order every time
    this.order ??= shuffled(ANIMALS);
    spot.data.animal = this.order[spot.index % this.order.length];
    spot.data.found = -1;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    // the beam starts on the trail, ahead of Bubu, away from the eyes
    const x = this.screenX(spot.at) - 60;
    this.lamp = { x, y: this.groundY(x) - 20 };
    this.lampTo = { ...this.lamp };
  }

  /** The animal's feet on screen. @param {import('./kit/trail-stops.js').Spot} spot */
  feet(spot) {
    const a = spot.data.animal;
    const x = this.screenX(spot.at) + a.dx;
    return { x, y: this.groundY(x) - a.up };
  }

  /** @param {import('../../../shared/js/core/input.js').PointerInfo} p */
  pointerDown(p) {
    const s = this.current;
    if (this.phase === 'running' && s && s.state === 'here' && s.data.found < 0) {
      this.held = true;
      this.lampTo = { x: p.x, y: p.y };
    }
    super.pointerDown(p);
  }

  /** @param {import('../../../shared/js/core/input.js').PointerInfo} p */
  pointerMove(p) {
    if (this.held) this.lampTo = { x: p.x, y: p.y };
  }

  pointerUp() {
    this.held = false;
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   */
  tapSpot(spot, p) {
    if (spot.data.found >= 0) return false;
    const a = spot.data.animal;
    const f = this.feet(spot);
    const ex = f.x + (a.eyes[0][0] + a.eyes[1][0]) / 2;
    const ey = f.y + (a.eyes[0][1] + a.eyes[1][1]) / 2;
    const reach = 70 * Math.max(1, this.ui * 0.8);
    if (Math.hypot(p.x - ex, p.y - ey) > reach) return false;
    spot.data.found = 0;
    this.held = false;
    this.lampTo = { x: f.x, y: f.y - a.size * 0.45 };
    this.sound('sparkle', f.x);
    this.ctx.hud.announce(a.name, a.note, 'Ochii din întuneric', 4);
    return true;
  }

  /** @param {number} dt */
  tick(dt) {
    const s = this.current;
    const here = !!s && s.state === 'here';
    this.dark = Math.max(0, Math.min(1, this.dark + (here ? dt * 2 : -dt * 1.5)));
    const ease = Math.min(1, dt * 10);
    this.lamp.x += (this.lampTo.x - this.lamp.x) * ease;
    this.lamp.y += (this.lampTo.y - this.lamp.y) * ease;
    if (here && s.data.found >= 0) {
      s.data.found += dt;
      if (s.data.found > 2.4) this.done(s, false);
    }
  }

  result() {
    return { stars: 3, text: 'Ai găsit toate animalele din întuneric!' };
  }

  /**
   * The animal of a place (seen only in the light).
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   */
  drawSpot(c, spot) {
    const a = spot.data.animal;
    const f = this.feet(spot);
    if (a.kind === 'owl') {
      // a dead spruce stump for the owl
      c.fillStyle = '#4a3a2c';
      c.fillRect(f.x - 14, f.y, 28, a.up + 10);
      c.fillRect(f.x - 40, f.y - 4, 80, 10);
    } else if (a.kind === 'chamois') {
      c.fillStyle = '#6a7078';
      c.beginPath();
      c.moveTo(f.x - 110, f.y + a.up + 10);
      c.lineTo(f.x - 70, f.y - 4);
      c.lineTo(f.x + 80, f.y - 10);
      c.lineTo(f.x + 120, f.y + a.up + 10);
      c.closePath();
      c.fill();
    }
    // (they all face left, towards Bubu)
    if (a.kind === 'chamois') drawChamois(c, f.x, f.y, a.size, { t: this.time });
    else drawAnimal(c, a.kind, f.x, f.y, a.size, this.time);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    if (this.dark <= 0) return;
    const k = this.ui;
    const stage = this.ctx.stage;
    const { left, right } = this.visibleX();
    const r = 150 * Math.max(1, k * 0.8);
    // the dark all round, and the soft circle of the headlamp's light
    const g = c.createRadialGradient(this.lamp.x, this.lamp.y, r * 0.45, this.lamp.x, this.lamp.y, r);
    g.addColorStop(0, 'rgba(4,6,22,0)');
    g.addColorStop(1, `rgba(4,6,22,${0.9 * this.dark})`);
    c.fillStyle = g;
    c.fillRect(left - 10, stage.viewTop - 400, right - left + 20, stage.viewBottom - stage.viewTop + 800);
    // the beam, from Bubu's headlamp to the light
    const hx = this.ctx.world.anchorX + 10;
    const hy = this.groundY(hx) - 90;
    const a = Math.atan2(this.lamp.y - hy, this.lamp.x - hx);
    const d = Math.hypot(this.lamp.x - hx, this.lamp.y - hy);
    c.fillStyle = `rgba(255,244,200,${0.14 * this.dark})`;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(hx + Math.cos(a - 0.3) * d, hy + Math.sin(a - 0.3) * d);
    c.lineTo(hx + Math.cos(a + 0.3) * d, hy + Math.sin(a + 0.3) * d);
    c.closePath();
    c.fill();
    // the eyes, shining back at the light (they blink now and then)
    const s = this.current;
    if (!s || s.state !== 'here' || s.data.found >= 0) return;
    const an = s.data.animal;
    const f = this.feet(s);
    const blink = (this.time % 3.2) > 3.05;
    if (blink) return;
    for (const [ex, ey] of an.eyes) {
      c.fillStyle = an.color;
      fillCircle(c, f.x + ex, f.y + ey, 5 * Math.max(1, k * 0.7));
      c.fillStyle = 'rgba(255,255,255,0.25)';
      fillCircle(c, f.x + ex, f.y + ey, 11 * Math.max(1, k * 0.7));
    }
    this.note(c, f.x, f.y - an.size - 40, 'Vezi niște ochi?');
  }
}
