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
 * Which of those sheep stand at each situation (indices into FLOCK). It is
 * one sheepfold: the whole flock is where it crosses the trail; at the other
 * places only a few sheep graze, so two flocks are never seen at once.
 */
const SHEEP_AT = { flock: [0, 1, 2, 3, 4, 5], dogs: [1], lamb: [2], shepherd: [0, 1] };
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
    for (const k of SHEEP_AT[spot.data.spec.kind]) {
      const [dx, dy, size, flip] = FLOCK[k];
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
 * The shepherd, 1.75 m tall once scaled (SHEPHERD): a black lamb's-wool
 * hat (căciulă), a moustache, a white shirt under a sheepskin waistcoat
 * (pieptar) embroidered in red and black, a wide leather belt, dark
 * trousers and boots, and his crook in his right hand (the left of the
 * picture). Calling the dogs back, he raises his other arm at his side,
 * the hand up by his head (never behind it), and waves.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  his feet
 * @param {number} call 0 standing … 1 calling the dogs, his arm up
 * @param {number} t
 */
function drawShepherd(c, x, y, call, t) {
  const SKIN = '#e2ae84';
  const SHIRT = '#f4f1e8';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // the crook, held on the left, its hook at the top
  c.strokeStyle = '#6b4a2e';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x - 44, y + 2);
  c.lineTo(x - 44, y - 236);
  c.arc(x - 33, y - 236, 11, Math.PI, 0);
  c.lineTo(x - 22, y - 228);
  c.stroke();
  // the legs: dark trousers, and the boots, their toes towards the left
  c.fillStyle = '#3e3328';
  c.beginPath();
  c.moveTo(x - 22, y - 104);
  c.lineTo(x + 22, y - 104);
  c.lineTo(x + 18, y - 16);
  c.lineTo(x + 4, y - 16);
  c.lineTo(x, y - 76);
  c.lineTo(x - 4, y - 16);
  c.lineTo(x - 18, y - 16);
  c.closePath();
  c.fill();
  c.fillStyle = '#1e1a16';
  fillBoot(c, x - 11, y);
  fillBoot(c, x + 11, y);
  // the white shirt (its sleeves come later, with the arms)
  c.fillStyle = SHIRT;
  c.beginPath();
  c.moveTo(x - 26, y - 186);
  c.quadraticCurveTo(x, y - 194, x + 26, y - 186);
  c.lineTo(x + 25, y - 100);
  c.lineTo(x - 25, y - 100);
  c.closePath();
  c.fill();
  // the sheepskin waistcoat: open in front, its woolly edge, embroidered
  c.fillStyle = '#ead9b4';
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + side * 27, y - 186);
    c.lineTo(x + side * 8, y - 188);
    c.lineTo(x + side * 6, y - 104);
    c.lineTo(x + side * 27, y - 104);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = '#7a4a2a';
  c.lineWidth = 3;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + side * 8, y - 188);
    c.lineTo(x + side * 6, y - 104);
    c.stroke();
  }
  for (let k = 0; k < 5; k++) {
    for (const side of [-1, 1]) {
      const ey = y - 176 + k * 15;
      c.fillStyle = k % 2 ? '#1f1f1f' : '#c0392b';
      c.beginPath();
      c.arc(x + side * 15, ey, 3, 0, Math.PI * 2);
      c.fill();
      c.fillRect(x + side * 15 - 1, ey + 4, 2, 6);
    }
  }
  // the wide leather belt, with its brass buckle
  c.fillStyle = '#5a3a22';
  c.fillRect(x - 27, y - 116, 54, 16);
  c.strokeStyle = '#d4a63a';
  c.lineWidth = 2;
  c.strokeRect(x - 7, y - 114, 14, 12);
  // the arms: the right (on the left of the picture) holds the crook; the
  // left hangs, or is raised at his side, the hand up by his head
  const arm = (/** @type {number[][]} */ pts) => {
    c.strokeStyle = SHIRT;
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) c.lineTo(px, py);
    c.stroke();
    const [hx, hy] = pts[pts.length - 1];
    c.fillStyle = SKIN;
    c.beginPath();
    c.arc(hx, hy, 7.5, 0, Math.PI * 2);
    c.fill();
  };
  arm([[x - 24, y - 180], [x - 36, y - 146], [x - 44, y - 118]]);
  const up = Math.min(1, Math.max(0, (call - 0.3) / 0.4));
  const wave = Math.sin(t * 7) * 6 * up;
  arm([
    [x + 24, y - 180],
    [x + 34 + 10 * up, y - 146 - 40 * up],
    [x + 36 + 8 * up + wave, y - 114 - 120 * up],
  ]);
  // the neck and the face, a little turned to the left
  c.fillStyle = SKIN;
  c.fillRect(x - 6, y - 200, 12, 12);
  c.beginPath();
  c.ellipse(x - 2, y - 214, 15, 18, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(x + 12, y - 214, 4, 6, 0, 0, Math.PI * 2);
  c.fill();
  // the eyes, the nose, the moustache
  c.fillStyle = '#2a1e16';
  c.beginPath();
  c.arc(x - 9, y - 218, 2, 0, Math.PI * 2);
  c.arc(x + 2, y - 218, 2, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#c98f66';
  c.beginPath();
  c.ellipse(x - 5, y - 210, 3.5, 4.5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#3a2a1e';
  c.beginPath();
  c.moveTo(x - 18, y - 200);
  c.quadraticCurveTo(x - 5, y - 210, x + 8, y - 200);
  c.quadraticCurveTo(x - 5, y - 204, x - 18, y - 200);
  c.fill();
  // the tall black lamb's-wool hat, its curls a little grey
  c.fillStyle = '#1c1a19';
  c.beginPath();
  c.moveTo(x - 18, y - 226);
  c.lineTo(x - 16, y - 260);
  c.quadraticCurveTo(x - 2, y - 266, x + 14, y - 260);
  c.lineTo(x + 16, y - 226);
  c.quadraticCurveTo(x - 1, y - 222, x - 18, y - 226);
  c.fill();
  c.strokeStyle = 'rgba(160,160,160,0.45)';
  c.lineWidth = 1.5;
  for (let k = 0; k < 14; k++) {
    const cx = x - 12 + (k % 4) * 8 + (Math.floor(k / 4) % 2) * 4;
    const cy = y - 232 - Math.floor(k / 4) * 8;
    c.beginPath();
    c.arc(cx, cy, 2.5, 0.3, Math.PI * 1.6);
    c.stroke();
  }
}

/**
 * A boot, its toe to the left.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y  the sole
 */
function fillBoot(c, x, y) {
  c.beginPath();
  c.moveTo(x - 7, y - 20);
  c.lineTo(x + 7, y - 20);
  c.lineTo(x + 8, y);
  c.lineTo(x - 15, y);
  c.quadraticCurveTo(x - 15, y - 8, x - 7, y - 10);
  c.closePath();
  c.fill();
}
