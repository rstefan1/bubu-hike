/**
 * @file Travel mission "Marmotele" (Lacul Lia → Lacul Bucura): on the
 * stony meadows of the Retezat live marmots. One of them always keeps
 * watch, and when it sees someone coming it whistles, sharp and loud, and
 * all the others hide. At four places along the trail Bubu stops by a few
 * burrows among the stones: the sentry whistles from one of them (the
 * whistle comes from its side of the screen; its head peeks out of the
 * burrow, sound waves ring out round it and the grass there quivers). The child touches that burrow and the marmot pops up, standing
 * on its hind legs to look at Bubu and Bujor.
 *
 * A burrow without the sentry is a gentle mistake; it whistles again.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { marmotWhistle } from '../audio/hike-sounds.js';
import { drawMarmot } from '../gfx/mountain-animals.js';
import { drawStone as paintStone } from '../gfx/scenery.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/**
 * The burrows of a place, from left to right: the first and the last on
 * the grass just behind the trail, the middle one on the meadow in front of
 * it (y from the trail's middle). Nothing stands higher than the grass
 * behind a sloping trail reaches (trail.js: HALF + 14), or on a slope it
 * would hang in the air.
 */
const BURROW_Y = [-12, 58, -12];
/** Number of burrows at a place. */
const BURROWS = BURROW_Y.length;
/** x of the first burrow from the place, at size 1 (more at bigger sizes, so it stays clear of Bubu). */
const FIRST_X = -40;
/** Room for the stones round a burrow, from its middle, at size 1. */
const BURROW_HALF = 80;
/** Spacing of the burrows at size 1: wide on wide screens, closer on a phone held upright. */
const SPACING = { max: 160, min: 105 };
/** How much bigger than their design the burrows are drawn on wide screens (laptops), to be seen well. */
const BIG = 1.5;
/** Screens at least this wide (stage units) get the big burrows; a phone held upright keeps size 1. */
const WIDE = 1400;
/** The order they are drawn in: the ones behind the trail first. */
const DRAW_ORDER = [0, 2, 1];
/** Seconds between two whistles while the child looks. */
const EVERY = 2.6;
/** Seconds the sentry shows itself at each whistle (head out, sound waves). */
const CALL = 1.5;

export class MarmotsMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 4, ahead: 220, minSpacing: 2000, closeUp: { left: -280, right: 360, top: -330, bottom: 140 } });
    this.icon = '🐹';
    this.whistleT = 0;
    /** how long since the last whistle (for the quiver) */
    this.since = 9;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the sentry is in a new burrow every time (never twice in a row in the same one)
    const before = this.lastSentry ?? -1;
    const free = Array.from({ length: BURROWS }, (_, k) => k).filter(k => k !== before);
    spot.data.sentry = free[Math.floor(Math.random() * free.length)];
    this.lastSentry = spot.data.sentry;
    /** @type {Set<number>} burrows looked into */
    spot.data.empty = new Set();
    spot.data.foundT = -1;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.whistleT = 0.4;
  }

  /**
   * How far apart the burrows are: all three must fit between the place
   * (where the hiker stops, `ahead` of her) and the right edge of the
   * screen, which on a phone held upright is near.
   */
  get spacing() {
    const k = this.size;
    const room = this.ctx.stage.viewRight - this.ctx.world.anchorX - this.ahead - this.firstX - BURROW_HALF * k;
    return Math.max(SPACING.min * k, Math.min(SPACING.max * k, room / (BURROWS - 1)));
  }

  /** How big the burrows are drawn: bigger on wide screens. */
  get size() {
    const stage = this.ctx.stage;
    return stage.viewRight - stage.viewLeft >= WIDE ? BIG : 1;
  }

  /** x of the first burrow from the place. */
  get firstX() {
    return this.size > 1 ? 30 : FIRST_X;
  }

  /** A burrow on screen. @param {number} x @param {number} i */
  burrowAt(x, i) {
    const bx = x + this.firstX + i * this.spacing;
    return { x: bx, y: this.groundY(bx) + BURROW_Y[i] };
  }

  /** @private @param {number} x the burrow's screen x */
  whistle(x) {
    const { left, right } = this.visibleX();
    const pan = Math.max(-1, Math.min(1, ((x - left) / (right - left)) * 2 - 1));
    marmotWhistle(this.ctx.audio, pan, 1);
    this.since = 0;
  }

  /**
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {{x: number, y: number}} p
   * @param {number} x
   */
  tapSpot(spot, p, x) {
    if (spot.data.foundT >= 0) return false;
    const k = Math.max(1, this.ui * 0.8);
    for (let i = 0; i < BURROWS; i++) {
      const b = this.burrowAt(x, i);
      const z = this.size;
      if (Math.abs(p.x - b.x) > 60 * z * k || Math.abs(p.y - (b.y - 20 * z)) > 60 * z * k) continue;
      if (i === spot.data.sentry) {
        spot.data.foundT = 0;
        this.sound('chirp', b.x);
        this.ctx.world.train.react('joy');
      } else if (!spot.data.empty.has(i)) {
        spot.data.empty.add(i);
        this.mistakes += 1;
        this.oops();
        this.ctx.hud.announce('Vizuina e goală', 'Când fluieră, marmota de pază scoate capul din vizuină și în jurul ei apar unde albe. Uită-te după ele!', 'Marmotele', 3.6);
        this.whistleT = 0.6;
      }
      return true;
    }
    return false;
  }

  /** @param {number} dt */
  tick(dt) {
    this.since += dt;
    const s = this.current;
    if (!s || s.state !== 'here') return;
    if (s.data.foundT >= 0) {
      s.data.foundT += dt;
      if (s.data.foundT > 1.2) this.done(s);
      return;
    }
    this.whistleT -= dt;
    if (this.whistleT <= 0) {
      this.whistleT = EVERY;
      this.whistle(this.burrowAt(this.screenX(s.at), s.data.sentry).x);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai găsit fiecare marmotă după fluierat!' : 'Ai găsit toate marmotele de pază!',
    };
  }

  /**
   * The burrows of a place by the trail, behind the hiker.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    for (const i of DRAW_ORDER) if (BURROW_Y[i] < 0) this.drawBurrow(c, spot, x, i);
  }

  /**
   * The burrows of a place in the grass below the trail, in front of the hiker.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpot(c, spot, x) {
    for (const i of DRAW_ORDER) if (BURROW_Y[i] >= 0) this.drawBurrow(c, spot, x, i);
  }

  /**
   * A burrow: its stones, the dark hole, and the marmot when found.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} i
   */
  drawBurrow(c, spot, x, i) {
    const at = this.burrowAt(x, i);
    // drawn round its middle, bigger than its design on wide screens
    const z = this.size;
    c.save();
    c.translate(at.x, at.y);
    c.scale(z, z);
    const b = { x: 0, y: 0 };
    // the mound of earth dug out, with crumbs of soil, the stones round it, the dark hole
    const mound = c.createLinearGradient(0, b.y - 24, 0, b.y + 6);
    mound.addColorStop(0, '#b8946a');
    mound.addColorStop(1, '#7a5a38');
    c.fillStyle = mound;
    c.beginPath();
    c.ellipse(b.x, b.y + 4, 66, 26, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#8a6a44';
    for (let k = 0; k < 7; k++) fillCircle(c, b.x - 50 + k * 17, b.y - 6 - ((k * 7) % 11), 2.5);
    paintStone(c, b.x - 60, b.y + 14, 50, 40, { tone: 'granite', moss: true });
    paintStone(c, b.x + 60, b.y + 16, 42, 32, { tone: 'granite' });
    const hole = c.createRadialGradient(b.x, b.y + 4, 4, b.x, b.y, 40);
    hole.addColorStop(0, '#0c0705');
    hole.addColorStop(0.7, '#2b1d14');
    hole.addColorStop(1, '#4a3322');
    c.fillStyle = hole;
    c.beginPath();
    c.ellipse(b.x, b.y, 38, 16, 0, 0, Math.PI * 2);
    c.fill();
    // the marmot, rising out of it
    const found = i === spot.data.sentry && spot.data.foundT >= 0;
    const calling = i === spot.data.sentry && spot.state === 'here' && !found && this.since < CALL;
    if (found) drawMarmot(c, b.x, b.y + 2, 90, { up: Math.min(1, spot.data.foundT * 3) });
    else if (calling) {
      // while it whistles, the sentry's head peeks out of the hole, then ducks back
      const peek = Math.min(1, this.since * 6, (CALL - this.since) * 3);
      c.save();
      c.beginPath();
      c.rect(b.x - 60, b.y - 140, 120, 142);
      c.clip();
      drawMarmot(c, b.x, b.y + 76 - 40 * peek, 90, { up: 0 });
      c.restore();
    }
    else if (spot.data.empty.has(i)) {
      c.strokeStyle = 'rgba(255,255,255,0.7)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(b.x, b.y - 4, 18, 0.3, Math.PI - 0.3);
      c.stroke();
    }
    // the grass tufts by it, quivering at the sentry's whistle
    const quiver = i === spot.data.sentry && spot.state === 'here' && !found && this.since < 0.8 ? Math.sin(this.since * 50) * 6 * (1 - this.since / 0.8) : 0;
    c.strokeStyle = '#4c8c3a';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    for (const dx of [-36, -31, -25, 26, 31, 37]) {
      c.moveTo(b.x + dx, b.y - 4);
      c.lineTo(b.x + dx + quiver + (dx < 0 ? -5 : 5), b.y - 40);
    }
    c.stroke();
    // the whistle: white sound waves ringing out from the burrow, on both sides
    if (calling) {
      c.lineCap = 'round';
      for (let w = 0; w < 3; w++) {
        const u = this.since / CALL - w * 0.18;
        if (u < 0 || u > 1) continue;
        const r = 40 + u * 70;
        for (const [colour, width] of [[`rgba(40,30,20,${(0.5 * (1 - u)).toFixed(3)})`, 10], [`rgba(255,255,255,${(1 - u).toFixed(3)})`, 6]]) {
          c.strokeStyle = colour;
          c.lineWidth = width;
          for (const side of [-1, 1]) {
            c.beginPath();
            c.arc(b.x, b.y - 46, r, side < 0 ? Math.PI - 0.6 : -0.6, side < 0 ? Math.PI + 0.6 : 0.6);
            c.stroke();
          }
        }
      }
    }
    c.restore();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || s.data.foundT >= 0) return;
    const x = this.screenX(s.at) + 120;
    this.note(c, x, this.groundY(x) - 200, 'De unde fluieră?');
  }
}
