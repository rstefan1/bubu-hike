/**
 * @file Travel mission "Țestoasa de pe potecă" (the suspension footbridge →
 * the tunnels, on the sunny rocks of the gorge): a Hermann's tortoise (broasca
 * țestoasă de uscat, which lives in the warm south of Banat and is
 * protected) sits on the trail, pulled into its shell. Bubu stops, and the
 * child reads the scene in three questions, each with its answer shown on
 * the trail:
 *
 *   1. what Bubu does (leaves it be and goes round it: never takes it home);
 *   2. where it was going, read from its tracks in the dust (they come up
 *      from the river, so it goes on towards the rocks): Bubu steps aside
 *      the other way;
 *   3. where it spends the winter (dug into the ground, from October).
 *
 * Then it puts out its head and walks off among the rocks. A wrong answer
 * is a gentle mistake, with a hint.
 *
 * Configuration (besides id/title/text): fact.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The three questions: the words over the trail, the answers, the right one, the hint. */
const STEPS = [
  {
    ask: 'Ce face Bubu?',
    labels: ['O ia acasă', 'O ocolește', 'O întoarce'],
    right: 1,
    hint: 'Țestoasa e ocrotită de lege și trăiește aici. O lăsăm în pace.',
    yes: 'Bravo! Animalele sălbatice rămân acasă la ele.',
  },
  {
    ask: 'Încotro merge? Uită-te la urme!',
    labels: ['Spre râu', 'Spre stânci'],
    right: 1,
    hint: 'Urmele din praf arată de unde a venit: urcă dinspre râu. Deci merge mai departe, spre stânci.',
    yes: 'Da! Bubu se dă la o parte, ca s-o lase să treacă spre stânci.',
  },
  {
    ask: 'Unde stă iarna?',
    labels: ['Îngropată în pământ', 'Într-un cuib', 'Pleacă spre sud'],
    right: 0,
    hint: 'Țestoasa nu zboară și nu face cuib: își sapă o groapă și doarme acolo.',
    yes: 'Așa e: din octombrie se îngroapă în pământ și doarme până în primăvară.',
  },
];

export class TortoiseMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 280, minSpacing: 1500, closeUp: { left: -260, right: 260, top: -330, bottom: 200 } });
    this.icon = '🐢';
    this.stepNo = 0;
    /** Seconds since the tortoise set off for the rocks, or null. */
    this.leaveT = /** @type {number | null} */ (null);
    this.endDelay = 2.2;
  }

  /** The questions answered. */
  counter() {
    this.ctx.hud.setCounter(this.icon, this.stepNo ?? 0, STEPS.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.ask(spot);
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot */
  ask(spot) {
    const st = STEPS[this.stepNo];
    this.offer(st.labels, i => this.answer(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    const st = STEPS[this.stepNo];
    if (i !== st.right) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Mai gândește-te', st.hint, this.config.title, 4);
      return;
    }
    this.sound('tock');
    this.ctx.hud.announce('Corect!', st.yes, this.config.title, 2.8);
    this.stepNo += 1;
    this.counter();
    if (this.stepNo < STEPS.length) {
      this.ask(spot);
      return;
    }
    this.choices = null;
    this.leaveT = 0;
    this.later(() => this.done(spot), 1600);
  }

  /** @param {number} dt */
  tick(dt) {
    if (this.leaveT !== null) this.leaveT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Ai citit urmele și ai lăsat țestoasa în pace!' : 'Țestoasa și-a văzut liniștită de drum!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || this.stepNo >= STEPS.length) return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) - 120, STEPS[this.stepNo].ask);
  }

  /**
   * The tortoise on the trail, its tracks coming up from the river side
   * (the slope in front of the trail), and, once it goes, walking off.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const go = this.leaveT === null ? 0 : Math.min(1, this.leaveT / 2.4);
    if (spot.state === 'done' && this.lingering && go >= 1) return;
    // the tracks in the dust: pairs of small marks coming up from the front edge
    c.fillStyle = 'rgba(110,85,50,0.55)';
    for (let k = 0; k < 6; k++) {
      const ty = y + 40 - k * 10;
      const tx = x - 6 + (k % 2 ? 10 : -10);
      c.beginPath();
      c.ellipse(tx, ty, 4, 2.2, 0, 0, Math.PI * 2);
      c.ellipse(tx + 18, ty - 2, 4, 2.2, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the tortoise: up the trail and off behind it as it goes
    const tx = x + go * 40;
    const ty = y - 6 - go * 34;
    const head = this.stepNo >= STEPS.length ? 1 : 0;
    this.drawTortoise(c, tx, ty, 86 * (1 - go * 0.2), head, go > 0 ? this.time : 0);
  }

  /**
   * A Hermann's tortoise, side on: a high domed shell of yellow and black
   * plates, its head out (1) or pulled in (0), its legs.
   * @private
   */
  drawTortoise(/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ head, /** @type {number} */ walk) {
    const s = w / 60;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    // shadow
    c.fillStyle = 'rgba(60,40,20,0.25)';
    c.beginPath();
    c.ellipse(0, 6, 34, 6, 0, 0, Math.PI * 2);
    c.fill();
    // legs, stepping when it walks
    const st = Math.sin(walk * 8) * 3;
    c.fillStyle = '#8f7f5a';
    for (const [lx, k] of [[-18, 1], [16, -1]]) {
      c.beginPath();
      c.ellipse(lx + st * k, 2, 6, 7, 0, 0, Math.PI * 2);
      c.fill();
    }
    // the head and neck
    if (head > 0) {
      c.beginPath();
      c.ellipse(32, -6, 9, 6, -0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#1d140c';
      c.beginPath();
      c.arc(36, -8, 1.6, 0, Math.PI * 2);
      c.fill();
    }
    // the shell: the dome, its plates
    c.fillStyle = '#c9a346';
    c.beginPath();
    c.moveTo(-32, 0);
    c.quadraticCurveTo(-30, -34, 0, -36);
    c.quadraticCurveTo(30, -34, 32, 0);
    c.closePath();
    c.fill();
    c.fillStyle = '#3b2c16';
    for (const [px, py, r] of [[0, -22, 8], [-17, -16, 7], [17, -16, 7], [-26, -4, 4], [26, -4, 4]]) {
      c.beginPath();
      c.ellipse(px, py, r, r * 0.7, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = '#7a5f24';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-32, 0);
    c.lineTo(32, 0);
    c.stroke();
    c.restore();
  }
}
