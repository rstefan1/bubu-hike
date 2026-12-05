/**
 * @file Travel mission "Pârâul fără pod" (Cascada Duruitoarea → Cabana
 * Dochia): in spring the snow melting high up swells the brooks, and some
 * cross the trail where there is no bridge. Hikers cross them on stones,
 * choosing a line where every stone is no farther than a safe step from
 * the last (a jump onto a wet stone is how one ends up in the water).
 *
 * Twice the trail meets such a brook. Bubu stops on the bank; a ring
 * round her shows how far one step reaches; the child taps the next stone
 * inside the ring, and Bubu steps onto it, until she reaches the other
 * bank. A stone outside the ring is too far: a gentle mistake ("too far
 * for one step"). A dead end is no mistake: she can step back. The brook
 * is never deep and nothing is lost.
 *
 * Unlike "Grohotișul" (where stones were judged stable or not) this one is
 * about distance: the path is planned step by step.
 *
 * Configuration (besides id/title/text): fact, notBefore?, at?.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** How far one step reaches (stage units, from stone middle to stone middle). */
const STEP = 165;
/** The banks, relative to the brook's middle on the trail. */
const BANKS = [{ x: -330, y: 0 }, { x: 330, y: 0 }];
/** Half the width of the brook where it crosses the trail. */
const HALF = 270;
/**
 * The stones of each brook, relative to its middle on the trail (x along
 * the trail, y down the slope, towards the child): a few lines across,
 * with gaps a step cannot cross.
 */
const LAYOUTS = [
  [
    { x: -186, y: -20 }, { x: -166, y: 53 }, { x: -41, y: 26 }, { x: 14, y: -57 },
    { x: 103, y: -13 }, { x: 193, y: 57 }, { x: 221, y: 7 }, { x: -55, y: 94 },
  ],
  [
    { x: -193, y: 33 }, { x: -207, y: -44 }, { x: -83, y: -61 }, { x: -69, y: 66 },
    { x: 55, y: -33 }, { x: 76, y: 88 }, { x: 193, y: -22 }, { x: 207, y: 77 },
  ],
];

export class BrookStonesMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: LAYOUTS.length, ahead: 420, minSpacing: 2300, closeUp: { left: -420, right: 400, top: -260, bottom: 170 } });
    this.icon = '💧';
    this.endDelay = 1;
    /**
     * The spot whose far bank Bubu stands on while the hiker catches up
     * (she is drawn there, and the hiker hidden, until the hiker walks
     * up to her), or null.
     * @type {import('./kit/trail-stops.js').Spot | null}
     */
    this.waiting = null;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.stones = LAYOUTS[spot.index];
    /** Where Bubu stands: -1 the near bank, a stone's index, or 99 the far bank. */
    spot.data.on = -1;
    /** Where she stood before the last step, and how far into that step she is (0..1). */
    spot.data.from = -1;
    spot.data.hop = 1;
    /** Seconds the last tap was too far (the ring flashes red), or -1. */
    spot.data.far = -1;
    return spot;
  }

  /** The point of a place of a brook (bank or stone), relative to its middle. @private */
  place(/** @type {import('./kit/trail-stops.js').Spot} */ spot, /** @type {number} */ i) {
    if (i === -1) return BANKS[0];
    if (i === 99) return BANKS[1];
    return spot.data.stones[i];
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.ctx.world.train.setBubuVisible(false, true);
    spot.data.on = -1;
    if (spot.index === 0) {
      this.ctx.hud.announce('Un pas pe rând', 'Cercul arată cât de departe ajunge Bubu dintr-un pas. Atinge o piatră din cerc.', this.config.title, 5);
    }
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   * @param {number} y
   */
  tapSpot(spot, p, x, y) {
    if (spot.state !== 'here' || spot.data.hop < 1) return;
    const d = spot.data;
    const m = 16 * this.ui;
    /** @type {number | null} */
    let hit = null;
    d.stones.forEach((/** @type {{x: number, y: number}} */ s, /** @type {number} */ i) => {
      if (Math.hypot(p.x - (x + s.x), p.y - this.yAt(x, s)) < 44 + m) hit = i;
    });
    const bank = BANKS[1];
    if (hit === null && Math.hypot(p.x - (x + bank.x), p.y - this.yAt(x, bank)) < 60 + m) hit = 99;
    const back = BANKS[0];
    if (hit === null && Math.hypot(p.x - (x + back.x), p.y - this.yAt(x, back)) < 60 + m) hit = -1;
    if (hit === null || hit === d.on) return;
    const a = this.place(spot, d.on);
    const b = this.place(spot, hit);
    if (Math.hypot(b.x - a.x, b.y - a.y) > STEP) {
      this.mistakes += 1;
      this.oops();
      d.far = 0;
      this.ctx.hud.announce('Prea departe!', 'Bubu nu ajunge acolo dintr-un pas. Alege o piatră din cerc.', this.config.title, 3);
      return;
    }
    d.from = d.on;
    d.on = hit;
    d.hop = 0;
    this.sound(hit === 99 || hit === -1 ? 'hop' : 'stone');
    if (hit === 99) {
      this.waiting = spot;
      this.later(() => this.done(spot), 500);
    }
  }

  /** The screen y of a place of the brook at the spot drawn at x. @private */
  yAt(/** @type {number} */ x, /** @type {{x: number, y: number}} */ s) {
    return this.groundY(x + s.x) + s.y;
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) {
      s.data.hop = Math.min(1, s.data.hop + dt * 3.2);
      if (s.data.far >= 0) s.data.far += dt;
    }
    this.catchUp();
  }

  /** @private The hiker comes back once she has walked up to Bubu on the far bank. */
  catchUp() {
    const w = this.waiting;
    if (w && this.screenX(w.at) + BANKS[1].x <= this.ctx.world.anchorX + 4) {
      this.waiting = null;
      this.ctx.world.train.setBubuVisible(true, true);
    }
  }

  /** @override @param {number} dt */
  linger(dt) {
    super.linger(dt);
    this.catchUp();
  }

  /** @override */
  dispose() {
    // (never leave the hiker hidden, nor two of her drawn)
    this.waiting = null;
    this.ctx.world.train.setBubuVisible(true, true);
    super.dispose();
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai trecut pârâurile cu picioarele uscate!' : 'Bubu a trecut pârâurile pas cu pas!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || s.data.on !== -1 || this.mistakes > 0) return;
    const x = this.screenX(s.at);
    this.note(c, x - 60, this.groundY(x) - 160, 'Atinge o piatră din cerc');
  }

  /**
   * The brook running down across the trail (a band of fast, cold water
   * with white streaks), its stones, the ring of one step round Bubu, and
   * Bubu herself while she crosses.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const d = spot.data;
    const t = this.time;
    const top = this.groundY(x) - 200;
    const bottom = this.ctx.stage.viewBottom + 20;
    // the water: coming down the slope from behind, narrow and fading
    // into the grass up there, wide where it crosses the trail and below
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, 'rgba(111,166,180,0)');
    g.addColorStop(0.35, 'rgba(111,166,180,0.95)');
    g.addColorStop(1, '#4f8ea0');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - 50, top);
    c.quadraticCurveTo(x - HALF + 40, y - 70, x - HALF, y + 20);
    c.lineTo(x - HALF - 60, bottom);
    c.lineTo(x + HALF + 60, bottom);
    c.lineTo(x + HALF, y + 20);
    c.quadraticCurveTo(x + HALF - 40, y - 70, x + 50, top);
    c.closePath();
    c.fill();
    // the streaks of the current, running down towards the child
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const sx = x - HALF + 30 + i * ((2 * HALF - 60) / 8);
      const off = ((t * 140 + i * 47) % 120);
      for (let yy = top + 40 + off; yy < bottom; yy += 120) {
        c.moveTo(sx, yy);
        c.lineTo(sx + 3, yy + 30);
      }
    }
    c.stroke();
    // wet stones of the banks
    c.fillStyle = '#857d70';
    for (const bx of [-HALF - 10, HALF + 10]) {
      c.beginPath();
      c.ellipse(x + bx, y + 14, 50, 16, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the stepping stones
    d.stones.forEach((/** @type {{x: number, y: number}} */ s, /** @type {number} */ i) => {
      const sx = x + s.x;
      const sy = this.yAt(x, s);
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.beginPath();
      c.ellipse(sx, sy + 8, 52, 13, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = i % 2 ? '#8e877b' : '#7f786d';
      c.beginPath();
      c.ellipse(sx, sy, 42, 20, 0, Math.PI, 0);
      c.ellipse(sx, sy, 42, 9, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.3)';
      c.beginPath();
      c.ellipse(sx - 10, sy - 11, 15, 5, 0, 0, Math.PI * 2);
      c.fill();
    });
    if (spot.state === 'coming') return;
    // where Bubu is (between two places while she steps), the ring of one step round her
    const a = this.place(spot, d.from === -1 && d.on === -1 ? -1 : d.from);
    const b = this.place(spot, d.on);
    const u = d.hop;
    const px = x + a.x + (b.x - a.x) * u;
    const py = this.yAt(x, a) + (this.yAt(x, b) - this.yAt(x, a)) * u - Math.sin(u * Math.PI) * 40;
    if (spot.state === 'here' && u >= 1) {
      const red = d.far >= 0 && d.far < 0.8;
      c.strokeStyle = red ? 'rgba(229,57,53,0.85)' : `rgba(255,207,63,${0.7 + 0.2 * Math.sin(t * 4)})`;
      c.lineWidth = 5;
      c.setLineDash([12, 9]);
      c.beginPath();
      c.ellipse(px, this.yAt(x, b), STEP, STEP * 0.75, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      // the stones within reach glow a little
      c.fillStyle = 'rgba(255,236,170,0.35)';
      d.stones.forEach((/** @type {{x: number, y: number}} */ s) => {
        if (Math.hypot(s.x - b.x, s.y - b.y) <= STEP) fillCircle(c, x + s.x, this.yAt(x, s) - 4, 32);
      });
    }
    // Bubu, while she crosses and until the hiker has caught up with her
    if (spot.state === 'here' || this.waiting === spot) {
      // (the hiker's own drawing, with her pack and hat, standing still: not walking)
      const hiker = this.ctx.world.train;
      const walk = hiker.walk;
      hiker.visible = true;
      hiker.walk = 0;
      hiker.draw(c, px, py);
      hiker.walk = walk;
      hiker.visible = false;
    }
  }
}
