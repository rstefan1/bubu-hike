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
 * their eyes are (from their feet, for a drawing of size 100: they grow
 * with the size), the eyes' colour, what Bubu says.
 *
 * Their sizes are true to Bujor, who walks with Bubu (a Carpathian
 * shepherd, 175 units at the shoulder, about 0.7 m: 250 units a metre):
 * the fox about 0.55 m up to its ears, the eagle owl 0.65 m tall, the
 * chamois 0.75 m at the shoulder, the red deer 1.25 m at the shoulder, its
 * antlers higher than a man. They stand on the trail (the owl on a stump);
 * the eyes are where the drawings have theirs (checked on the drawings).
 */
const ANIMALS = [
  { kind: 'fox', dx: 130, up: 0, size: 195, eyes: [[-29.7, -49.2], [-25.5, -50]], color: '#c6ff7a', name: 'O vulpe!', note: 'Ochii ei strălucesc pentru că au în spate un strat ca o oglindă, care o ajută să vadă noaptea.' },
  { kind: 'owl', dx: 180, up: 120, size: 150, eyes: [[-11, -80], [11, -80]], color: '#ffd23f', name: 'O bufniță!', note: 'Bufnița vânează noaptea: aude și cel mai mic foșnet din iarbă.' },
  { kind: 'chamois', dx: 210, up: 0, size: 300, eyes: [[-53, -84.5], [-49.5, -85.5]], color: '#a8f0ff', name: 'O capră neagră!', note: 'Caprele negre se trezesc înaintea zorilor și pasc pe stânci, unde se simt în siguranță.' },
  { kind: 'deer', dx: 250, up: 0, size: 400, eyes: [[-48, -107.3], [-44, -108]], color: '#c6ff7a', name: 'Un cerb!', note: 'Ne uităm de departe și îl lăsăm în pace. Animalele nu ne fac rău dacă nu le speriem.' },
];

/**
 * An animal's eyes on screen.
 * @param {typeof ANIMALS[number]} a
 * @param {{x: number, y: number}} f  its feet
 */
function eyesOf(a, f) {
  const k = a.size / 100;
  return a.eyes.map(([ex, ey]) => ({ x: f.x + ex * k, y: f.y + ey * k }));
}

export class NightEyesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: ANIMALS.length, ahead: 160, minSpacing: 2600, closeUp: { left: -260, right: 480, top: -330, bottom: 150 } });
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

  /**
   * The animal's feet on screen: on the trail, at the lower of the ground
   * under its front and its hind legs, so that on a slope none of them
   * hangs in the air (the owl, up on its stump).
   * @param {import('./kit/trail-stops.js').Spot} spot
   */
  feet(spot) {
    const a = spot.data.animal;
    const x = this.screenX(spot.at) + a.dx;
    const span = a.kind === 'owl' ? 0 : a.size * 0.35;
    return { x, y: Math.max(this.groundY(x - span), this.groundY(x + span)) + 4 - a.up };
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
    const [e0, e1] = eyesOf(a, f);
    const ex = (e0.x + e1.x) / 2;
    const ey = (e0.y + e1.y) / 2;
    const reach = 80 * Math.max(1, this.ui * 0.8);
    if (Math.hypot(p.x - ex, p.y - ey) > reach) return false;
    spot.data.found = 0;
    this.held = false;
    this.lampTo = { x: f.x, y: f.y - this.height(a) * 0.5 };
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
    // (an animal is not seen before Bubu stops by it: only its eyes, in the dark)
    if (spot.state === 'coming') return;
    const a = spot.data.animal;
    const f = this.feet(spot);
    if (a.kind === 'owl') {
      // a dead spruce stump for the owl
      c.fillStyle = '#4a3a2c';
      c.fillRect(f.x - 20, f.y, 40, a.up + 10);
      c.fillRect(f.x - 56, f.y - 5, 112, 13);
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
    // (wider round an animal found, so the whole of it is seen)
    const s = this.current;
    const found = s && s.state === 'here' && s.data.found >= 0 ? Math.min(1, s.data.found * 2) : 0;
    const big = s ? this.height(s.data.animal) * 0.75 : 0;
    const r = Math.max(150 * Math.max(1, k * 0.8), big * found);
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
    // the eyes, shining back at the light (they blink now and then), in a
    // pulsing yellow ring that says where to touch
    if (!s || s.state !== 'here' || s.data.found >= 0) return;
    const an = s.data.animal;
    const f = this.feet(s);
    const eyes = eyesOf(an, f);
    const mx = (eyes[0].x + eyes[1].x) / 2;
    const my = (eyes[0].y + eyes[1].y) / 2;
    const u = Math.max(1, k * 0.7);
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 5);
    c.strokeStyle = `rgba(255,214,90,${(0.55 + 0.45 * pulse).toFixed(3)})`;
    c.lineWidth = 5 * u;
    c.beginPath();
    c.ellipse(mx, my, (34 + 5 * pulse) * u, (24 + 4 * pulse) * u, 0, 0, Math.PI * 2);
    c.stroke();
    if ((this.time % 3.2) <= 3.05) {
      for (const e of eyes) {
        c.fillStyle = 'rgba(255,255,255,0.3)';
        fillCircle(c, e.x, e.y, 12 * u);
        c.fillStyle = an.color;
        fillCircle(c, e.x, e.y, 6 * u);
      }
    }
    // (above the eyes, or under them when the eyes are high, by the top of the screen)
    const above = my - 60 * u;
    const top = this.skyTop() + 70 * this.ctx.stage.zoomedUi;
    this.note(c, mx, above >= top ? above : my + 64 * u, 'Atinge ochii!');
  }

  /**
   * How tall an animal stands (for the light round it).
   * @param {typeof ANIMALS[number]} a
   */
  height(a) {
    return a.size * (a.kind === 'fox' ? 0.7 : a.kind === 'owl' ? 1.04 : a.kind === 'deer' ? 1.42 : 1.1);
  }
}
