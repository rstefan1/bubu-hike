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
import { drawSheep, drawSheepdog } from '../gfx/mountain-animals.js';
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
const FLOCK = [[150, -18, 92, true], [330, -16, 90, true], [40, -14, 96, false], [250, 44, 104, false], [90, 58, 98, true], [200, 70, 100, false]];
/** Where something stands just behind the trail: its far edge, on the grass. */
const BEHIND = -14;

export class SheepfoldMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig & {situations: Situation[]}} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: config.situations.length, ahead: 240, minSpacing: 2200, closeUp: { left: -300, right: 460, top: -320, bottom: 160 } });
    this.config = config;
    this.icon = '🐑';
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
    // the flock: on the trail itself when it blocks the way, else above it
    const across = spec.kind === 'flock' && !spot.data.calm;
    for (const [dx, dy, size, flip] of FLOCK) {
      const sx = x + 60 + /** @type {number} */ (dx);
      const gy = this.groundY(sx) + (across ? /** @type {number} */ (dy) * 0.3 + 6 : /** @type {number} */ (dy));
      drawSheep(c, sx, gy, /** @type {number} */ (size), { flip: /** @type {boolean} */ (flip), t: t + /** @type {number} */ (dx) });
    }
    if (spec.kind === 'lamb') {
      // the lamb, close to the trail, then going back to its mother
      const lx = x + (spot.data.calm ? 120 + Math.min(80, spot.t * 60) : 40);
      drawSheep(c, lx, this.groundY(lx) + (spot.data.calm ? BEHIND : 4), 58, { flip: !spot.data.calm, t: t * 2 });
    }
    // the dogs: lying calm, or standing and barking
    const dogX = x + 10;
    drawSheepdog(c, dogX, this.groundY(dogX) - 6, 130, { flip: false, alert });
    if (spec.kind !== 'lamb') {
      const d2 = x + 400;
      drawSheepdog(c, d2, this.groundY(d2) + BEHIND, 120, { flip: true, alert: alert * 0.8 });
    }
    if (spec.kind === 'shepherd') drawShepherd(c, x + 300, this.groundY(x + 300) + BEHIND, spot.data.calm ? 1 : 0, t);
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
