/**
 * @file Travel mission "Turma și câinii de la stână" (Parângu Mare → Șaua
 * Gruiu): below the crest, on the summer pastures, a flock of sheep grazes
 * with its big shepherd dogs. Bubu has to walk past them, the right way.
 * At four places she stops and the child chooses, with the buttons, what
 * she does: when the dogs come barking (stand still and calm), when the
 * flock is across the trail (go round it, at a distance), when a lamb
 * comes close (leave it be and walk on), and when the shepherd is there
 * (greet him: he calls his dogs back).
 *
 * The scene answers each choice: the dogs calm down and lie down, the
 * flock is left in peace. A wrong choice is a gentle mistake, with the
 * reason told.
 *
 * Configuration (besides id/title/text): situations [{kind, ask, labels,
 * right, says, why}], fact.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { bark } from '../audio/hike-sounds.js';
import { drawSheep } from '../gfx/mountain-animals.js';
import { Bujor } from '../hiker/bujor.js';
import { TrailStopsMission } from './kit/trail-stops.js';
import { shuffled } from './kit/shuffle.js';

/**
 * @typedef {object} Situation
 * @property {'dogs' | 'flock' | 'lamb' | 'shepherd'} kind
 * @property {string} ask      the question, over the scene
 * @property {string[]} labels the answers
 * @property {number} right    the right answer's index
 * @property {string} says     why it is right
 * @property {string} why      why the others are not
 */

/**
 * The sheep of a place: offsets from it (x, and y from the trail's middle:
 * negative is the grass just behind the trail, positive the meadow in front
 * of it), size, facing. Sorted from the back to the front, so that a sheep
 * in front covers the ones behind. The grass behind a sloping trail reaches
 * only a little above it (trail.js: HALF + 14), so nothing stands higher
 * than BEHIND, or on a slope it would hang in the air above the hillside.
 */
const FLOCK = [[200, -18, 190, true], [430, -16, 186, true], [60, -14, 196, false], [340, 44, 204, false], [130, 58, 198, true], [260, 72, 200, false]];
/**
 * The sizes are true to each other (and to Bujor, 175 units at the
 * shoulder, about 0.7 m): the sheepdogs are Carpathian shepherds a little
 * smaller than him, the sheep almost as tall as the dogs, the lamb half a
 * sheep, the shepherd 1.75 m tall. All bigger than Bubu, a small plush toy.
 */
const DOG = 0.85;
const LAMB = 120;
const SHEPHERD = 1.7;
/** Where something stands just behind the trail: its far edge, on the grass. */
const BEHIND = -14;

export class SheepfoldMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {situations: Situation[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.situations.length, ahead: 240, minSpacing: 2200, closeUp: { left: -300, right: 760, top: -380, bottom: 160 } });
    this.config = config;
    this.icon = '🐑';
    /** The two sheepdogs: Carpathian shepherds, drawn like Bujor. */
    this.dogs = [new Bujor('carpatin'), new Bujor('carpatin')];
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    // the situations come in a new order every time the hike is played
    this.order ??= shuffled(this.config.situations);
    spot.data.spec = this.order[spot.index];
    /** how alert the dogs are, 0..1 */
    spot.data.alert = 0;
    spot.data.calm = false;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    /** @type {Situation} */
    const spec = spot.data.spec;
    if (spec.kind === 'dogs' || spec.kind === 'shepherd') {
      spot.data.alert = 1;
      bark(this.ctx.audio, 0.3);
      setTimeout(() => bark(this.ctx.audio, 0.4), 450);
    }
    this.offer(spec.labels, i => this.answer(spot, i));
  }

  /**
   * @private
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} i
   */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    /** @type {Situation} */
    const spec = spot.data.spec;
    if (i === spec.right) {
      this.choices = null;
      spot.data.calm = true;
      this.done(spot);
      this.ctx.world.train.react('joy');
      this.ctx.hud.announce('Așa da!', spec.says, 'La stână', 4.5);
      return;
    }
    this.mistakes += 1;
    this.wrongChoice(i);
    this.oops();
    if (spec.kind !== 'lamb') bark(this.ctx.audio, 0.3);
    this.ctx.hud.announce('Mai bine nu', spec.why, 'La stână', 4);
  }

  /** @param {number} dt */
  tick(dt) {
    for (const d of this.dogs) d.update(dt, 0, 0);
    for (const s of this.spots) {
      if (s.data.calm) s.data.alert = Math.max(0, s.data.alert - dt * 1.2);
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai trecut pe lângă stână fără să sperii pe nimeni!' : 'Bubu a trecut liniștită pe lângă turmă!',
    };
  }

  /**
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    /** @type {Situation} */
    const spec = spot.data.spec;
    const t = this.time + spot.index;
    const alert = spot.data.alert;
    // the sheep grazing behind the trail (those in front of it are drawn over Bubu: drawSpot)
    this.drawFlock(c, spot, x, false);
    if (spec.kind === 'lamb') {
      // the lamb, close to the trail, then going back to its mother
      const lx = x + (spot.data.calm ? 160 + Math.min(100, spot.t * 60) : 60);
      drawSheep(c, lx, this.groundY(lx) + (spot.data.calm ? BEHIND : 4), LAMB, { flip: !spot.data.calm, t: t * 2 });
    }
    // the dogs, standing guard: the first faces Bubu (barking while alert), the second the flock
    this.drawDog(c, this.dogs[0], x + 30, this.groundY(x + 30) - 6, true, alert);
    if (spec.kind !== 'lamb') {
      const d2 = x + 640;
      this.drawDog(c, this.dogs[1], d2, this.groundY(d2) + BEHIND, false, alert * 0.8);
    }
    if (spec.kind === 'shepherd') {
      const sx = x + 500;
      const sy = this.groundY(sx) + BEHIND;
      c.save();
      c.translate(sx, sy);
      c.scale(SHEPHERD, SHEPHERD);
      drawShepherd(c, 0, 0, spot.data.calm ? 1 : 0, t);
      c.restore();
    }
  }

  /**
   * The sheep in front of the trail, over Bubu as she walks past them.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpot(c, spot, x) {
    this.drawFlock(c, spot, x, true);
  }

  /**
   * The flock, behind the trail or in front of it. When it is across the
   * trail, all the sheep stand on it, in Bubu's way; once she has chosen to
   * wait and go round, they walk off it in a second and a half, to the grass
   * on both sides, and she goes on between them.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {boolean} front  the sheep in front of the trail (else those behind it)
   */
  drawFlock(c, spot, x, front) {
    const t = this.time + spot.index;
    const across = spot.data.spec.kind === 'flock';
    const u = !across ? 1 : spot.data.calm ? Math.min(1, spot.t / 1.5) : 0;
    const e = u * u * (3 - 2 * u);
    for (const [dx, dy, size, flip] of FLOCK) {
      if ((/** @type {number} */ (dy) > 0) !== front) continue;
      const sx = x + 120 + /** @type {number} */ (dx);
      const onTrail = /** @type {number} */ (dy) * 0.3 + 6;
      // (going round the flock, Bubu keeps her distance: the sheep in front move well away from the trail)
      const aside = /** @type {number} */ (dy) + (across && front ? 46 : 0);
      const gy = this.groundY(sx) + onTrail + (aside - onTrail) * e;
      // (walking while they move off the trail)
      const walk = u > 0 && u < 1 ? 3 : 1;
      drawSheep(c, sx, gy, /** @type {number} */ (size), { flip: /** @type {boolean} */ (flip), t: t * walk + /** @type {number} */ (dx) });
    }
  }

  /**
   * A sheepdog: a Carpathian shepherd (the painter of Bujor), facing left
   * or right; barking, short lines burst from its muzzle.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {Bujor} dog
   * @param {number} x  its chest
   * @param {number} y  its feet
   * @param {boolean} left
   * @param {number} alert 0 calm … 1 barking
   */
  drawDog(c, dog, x, y, left, alert) {
    c.save();
    c.translate(x, y);
    c.scale(left ? -DOG : DOG, DOG);
    dog.draw(c, 0, 0);
    c.restore();
    if (alert < 0.5) return;
    const hx = x + (left ? -1 : 1) * 95 * DOG;
    const hy = y - 205 * DOG;
    const beat = (this.time * 3) % 1;
    c.strokeStyle = `rgba(255,255,255,${(0.9 * (1 - beat)).toFixed(3)})`;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    for (const a of [-0.5, 0, 0.5]) {
      const dir = left ? Math.PI + a : a;
      const r0 = 18 + beat * 14;
      c.moveTo(hx + Math.cos(dir) * r0, hy + Math.sin(dir) * r0);
      c.lineTo(hx + Math.cos(dir) * (r0 + 16), hy + Math.sin(dir) * (r0 + 16));
    }
    c.stroke();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here') return;
    const x = this.screenX(s.at) + 160;
    this.note(c, x, this.groundY(x) - 200, s.data.spec.ask);
  }
}

/**
 * The shepherd: a long white felt cloak, a black lamb's-wool hat and a
 * crook; raising his arm, he calls the dogs back.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  his feet
 * @param {number} call 0 standing … 1 calling the dogs, his arm up
 * @param {number} t
 */
function drawShepherd(c, x, y, call, t) {
  // the crook
  c.strokeStyle = '#6b4a2e';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x + 40, y);
  c.lineTo(x + 40, y - 200);
  c.arc(x + 28, y - 200, 12, 0, Math.PI, true);
  c.stroke();
  // the cloak and the boots
  c.fillStyle = '#3b2b20';
  c.fillRect(x - 22, y - 16, 16, 16);
  c.fillRect(x + 6, y - 16, 16, 16);
  c.fillStyle = '#efe8d8';
  c.beginPath();
  c.moveTo(x - 36, y - 12);
  c.lineTo(x - 22, y - 150);
  c.lineTo(x + 22, y - 150);
  c.lineTo(x + 36, y - 12);
  c.closePath();
  c.fill();
  // the arm: down to the crook, or up, waving
  c.strokeStyle = '#e3dac6';
  c.lineWidth = 14;
  c.beginPath();
  c.moveTo(x + 14, y - 136);
  if (call > 0.5) c.lineTo(x - 30 + Math.sin(t * 6) * 6, y - 200);
  else c.lineTo(x + 38, y - 100);
  c.stroke();
  // the face and the tall black hat
  c.fillStyle = '#e9b98f';
  c.beginPath();
  c.arc(x, y - 168, 18, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1f1f1f';
  c.fillRect(x - 18, y - 210, 36, 30);
  c.fillStyle = '#5a3e2b';
  c.fillRect(x - 12, y - 160, 24, 6);
}
