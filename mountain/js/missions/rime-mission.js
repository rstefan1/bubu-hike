/**
 * @file Travel mission "Chiciura" (Babele → Sfinxul, across the plateau):
 * when the freezing fog blows over the plateau, its tiny drops freeze on
 * whatever they touch, on the side the wind comes from, and grow there in
 * white feathers pointing into the wind: rime (chiciură). Hikers read it
 * like a weather vane. On the plateau the wind blows from the west (the
 * left of the screen, as the rime of all the scenery shows). Three things
 * stand by the trail, the hiker stops at each and the child answers:
 *
 *   1. a rock furred with rime: where did the wind come from? (the side
 *      with the feathers); the wind's lines then blow in from there;
 *   2. a marker pole: what is rime? (fog frozen where it touched);
 *   3. a big rock: where does Bubu shelter from the wind? (behind it, on
 *      the side without rime); a sheltered patch then shows there.
 *
 * A wrong answer is a gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact, notBefore?, at?.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBuriedDwarfPine, drawRimeFeathers, drawRimeRock, drawWinterPole } from '../world/biomes/winter.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The three stops: the thing, the question over it, the answers, the right one, the hint, the praise. */
const STOPS = [
  {
    kind: 'rock',
    ask: 'De unde a bătut vântul?',
    labels: ['Din stânga', 'Din dreapta'],
    right: 0,
    hint: 'Penele de gheață cresc spre vânt: vântul a venit din partea unde sunt ele.',
    yes: 'Da! Penele sunt pe stânga, deci vântul a venit din stânga: dinspre apus.',
  },
  {
    kind: 'pole',
    ask: 'Din ce s-a făcut chiciura?',
    labels: ['Din ceață înghețată', 'Din zăpada căzută', 'Din apă de izvor'],
    right: 0,
    hint: 'Uită-te: penele stau doar pe o parte, unde le-a adus vântul. Ce plutește prin aer și îngheață când atinge stâlpul?',
    yes: 'Așa e! Picăturile de ceață îngheață pe loc când ating stâlpul.',
  },
  {
    kind: 'big',
    ask: 'Unde se adăpostește Bubu de vânt?',
    labels: ['În stânga stâncii', 'În dreapta stâncii'],
    right: 1,
    hint: 'Vântul vine din partea cu chiciură. Adăpostul e în partea cealaltă, unde stânca oprește vântul.',
    yes: 'Bravo! În spatele stâncii, unde nu e chiciură, vântul nu ajunge.',
  },
];
/** Where a thing stands: just behind the trail. */
const BEHIND = -14;

export class RimeMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: STOPS.length, ahead: 300, minSpacing: 1200, closeUp: { left: -260, right: 340, top: -330, bottom: 150 } });
    this.icon = '❄';
    this.endDelay = 1.6;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.stop = STOPS[spot.index];
    /** Seconds since the answer, or -1. */
    spot.data.blow = -1;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    const st = STOPS[spot.index];
    this.offer(st.labels, i => this.answer(spot, i));
    if (spot.index === 0) {
      this.ctx.hud.announce('Pene de gheață', 'Penele albe de pe piatră sunt chiciură. Ele cresc pe partea din care bate vântul.', this.config.title, 6);
    }
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    const st = STOPS[spot.index];
    if (i !== st.right) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Mai gândește-te', st.hint, this.config.title, 5);
      return;
    }
    this.choices = null;
    spot.data.blow = 0;
    this.sound(st.kind === 'pole' ? 'sparkle' : 'gust');
    this.ctx.hud.announce('Corect!', st.yes, this.config.title, 3);
    this.later(() => this.done(spot), 1800);
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) if (s.data.blow >= 0) s.data.blow += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai citit vântul ca un drumeț de iarnă!' : 'Acum știi să citești vântul din chiciură!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.choices) return;
    const x = this.screenX(s.at);
    this.note(c, x, this.groundY(x) - 160, s.data.stop.ask);
  }

  /**
   * The thing with its rime (on the left: the wind is from the west), and,
   * once the child has answered, the wind's lines blowing in from the left
   * (and, by the big rock, the sheltered patch behind it).
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const g = y + BEHIND;
    /** @type {-1} */
    const side = -1;
    const kind = spot.data.stop.kind;
    const b = spot.data.blow;
    if (kind === 'rock') {
      drawBuriedDwarfPine(c, x + 140, g + 6, 150);
      drawRimeRock(c, x, g, 190, 130, side);
      drawRimeFeathers(c, x, g - 10, 210, 120, side);
    } else if (kind === 'pole') {
      drawWinterPole(c, x, g, 240, '#1e63c6', side);
      drawRimeFeathers(c, x, g - 50, 40, 180, side);
    } else {
      // the sheltered patch behind the big rock, once found: bare snow, calm, a little sun on it
      if (b >= 0) {
        c.fillStyle = `rgba(255,236,170,${Math.min(0.55, b * 0.6)})`;
        c.beginPath();
        c.ellipse(x + 190, g + 4, 90, 18, 0, 0, Math.PI * 2);
        c.fill();
      }
      drawRimeRock(c, x, g, 300, 210, side);
      drawRimeFeathers(c, x, g - 14, 320, 200, side);
    }
    if (b < 0 || b > 2.4 || kind === 'pole') return;
    // the wind's lines, flowing in from its side towards the thing
    const a = Math.min(1, b * 3) * Math.max(0, 1 - (b - 1.6) / 0.8);
    c.strokeStyle = `rgba(120,150,190,${0.75 * a})`;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const ly = g - 40 - k * 34;
      const head = x + side * (260 - ((b * 300 + k * 50) % 220));
      c.moveTo(head + side * 90, ly);
      c.quadraticCurveTo(head + side * 45, ly - 10, head, ly);
    }
    c.stroke();
  }
}
