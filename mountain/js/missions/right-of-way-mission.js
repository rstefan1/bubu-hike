/**
 * @file Travel mission "Cine trece primul?" (Panaghia → Vârful Toaca, on
 * the wooden steps up to the top): the trail is narrow and busy at
 * sunrise. Three times something happens on the steps, and the child
 * chooses what is right; then the scene plays it out:
 *
 *   1. a hiker comes down as Bubu goes up: the one coming down steps
 *      aside (going up is harder: stopping and starting again costs the
 *      most breath);
 *   2. Bubu is tired and stops for breath, other hikers come up behind:
 *      she rests at the side of the trail, never in the middle or on the
 *      steps, and they pass;
 *   3. Salvamont rescuers hurry down: everyone makes way for them,
 *      whoever is going up or down (they go to help someone).
 *
 * A wrong choice is a gentle mistake with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawHiker } from '../gfx/people.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** A grown-up's height next to Bubu (true sizes: see people.js). */
const TALL = 430;
/** How far off the trail someone steps aside (towards the viewer, onto the grass). */
const ASIDE = 70;
/** The three moments: the question, the answers (the right one first), the reason for each wrong one, the praise. */
const MOMENTS = [
  {
    ask: 'Bubu urcă, cineva coboară. Cine trece primul?',
    labels: ['Cel care urcă', 'Cel care coboară', 'Cel mai mare'],
    wrong: 'Cel care coboară se dă la o parte. Celui care urcă îi e mai greu să se oprească și să pornească iar.',
    yes: 'Da! Drumețul se trage pe margine și Bubu urcă mai departe. Mulțumim!',
  },
  {
    ask: 'Bubu a obosit. Unde se odihnește?',
    labels: ['Pe margine', 'În mijloc', 'Pe trepte'],
    wrong: 'Acolo i-ar încurca pe cei care urcă și coboară. Cine se oprește se trage pe margine.',
    yes: 'Bravo! Pe margine, Bubu își trage sufletul, iar drumeții din spate trec liniștiți.',
  },
  {
    ask: 'Vin salvamontiștii, grăbiți. Cine trece primul?',
    labels: ['Salvamontiștii', 'Cel care urcă', 'Primul venit'],
    wrong: 'Salvamontiștii merg să ajute pe cineva. Toată lumea le face loc, fie că urcă, fie că coboară.',
    yes: 'Exact! Toți se dau la o parte, iar salvamontiștii trec repede, să ajute.',
  },
];
/** Who is in each moment: their looks. */
const DOWN = { jacket: '#3b7d4f', trousers: '#2b2f36', hair: '#6b4a2e', head: /** @type {'cap'} */ ('cap'), pack: '#c9822f' };
const BEHIND = [
  { jacket: '#2f5a99', trousers: '#2b2f36', hair: '#3a2416', head: /** @type {'beanie'} */ ('beanie'), pack: '#3aa86b' },
  { jacket: '#f08a2c', trousers: '#3b3f45', hair: '#e0b04c', head: /** @type {'long'} */ ('long'), pack: '#7b4aa8' },
];
const RESCUER = { jacket: '#d32f2f', trousers: '#2b2f36', hair: '#3a2416', head: /** @type {'beanie'} */ ('beanie'), pack: '#b71c1c' };

export class RightOfWayMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: MOMENTS.length, ahead: 320, minSpacing: 1500, closeUp: { left: -720, right: 420, top: -520, bottom: 160 } });
    this.icon = '🥾';
    this.endDelay = 1.4;
    /** Is Bubu drawn by the mission, aside (and the hiker's own drawing hidden). */
    this.aside = false;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.m = MOMENTS[spot.index];
    /** When the right answer was given, or -1. */
    spot.data.okAt = -1;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    if (spot.index === 0) this.ctx.hud.announce('Pe treptele spre vârf', 'Poteca e îngustă și sunt mulți drumeți. Cine trece primul?', this.config.title, 4);
    this.offer(spot.data.m.labels, i => this.answer(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here' || spot.data.okAt >= 0) return;
    const m = spot.data.m;
    if (i !== 0) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Nu chiar', m.wrong, this.config.title, 5);
      return;
    }
    this.choices = null;
    spot.data.okAt = this.time;
    this.sound('tock');
    this.ctx.hud.announce('Corect!', m.yes, this.config.title, 3.5);
    // Bubu steps aside to rest, or to make way for the rescuers
    if (spot.index > 0) this.stepAside(true);
    this.later(() => {
      this.stepAside(false);
      this.done(spot);
    }, spot.index === 0 ? 2600 : 3800);
  }

  /** @private @param {boolean} on */
  stepAside(on) {
    this.aside = on;
    this.ctx.world.train.setBubuVisible(!on, true);
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Știi regulile potecii!' : 'Acum știi cine trece primul pe potecă!',
    };
  }

  dispose() {
    // (never leave the hiker hidden)
    this.stepAside(false);
    super.dispose();
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.choices) return;
    const x = this.screenX(s.at);
    const ax = x - this.ahead;
    this.note(c, ax + 120, this.groundY(ax) - 260, s.data.m.ask);
  }

  /**
   * The wooden steps (all along, under everyone), the people of every
   * moment, and last, on top of all, Bubu on the grass while she is aside.
   * @param {CanvasRenderingContext2D} c
   */
  drawBehind(c) {
    if (this.spots.length) {
      const first = this.screenX(this.spots[0].at);
      const last = this.screenX(this.spots[this.spots.length - 1].at);
      const { left, right } = this.visibleX();
      for (let sx = first - 1400; sx <= last + 700; sx += 70) if (sx > left - 60 && sx < right + 60) this.drawStep(c, sx);
    }
    super.drawBehind(c);
    const s = this.current;
    if (this.aside && s && s.state === 'here') {
      const ax = this.screenX(s.at) - this.ahead;
      const hiker = this.ctx.world.train;
      const walk = hiker.walk;
      hiker.visible = true;
      hiker.walk = 0;
      hiker.draw(c, ax, this.groundY(ax) + ASIDE);
      hiker.walk = walk;
      hiker.visible = false;
    }
  }

  /**
   * The people of a moment: the one coming down while it comes, the ones
   * behind Bubu only while she is stopped there.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   */
  drawSpotBehind(c, spot, x) {
    const d = spot.data;
    const t = this.time;
    const ax = x - this.ahead;
    const ok = d.okAt >= 0 ? t - d.okAt : -1;
    if (spot.state === 'done' && spot.t > 4) return;
    if (spot.index === 0) {
      // coming down; once asked, steps aside onto the grass and waits
      const u = ok < 0 ? 0 : Math.min(1, ok / 0.8);
      const px = x + 40 - u * 30;
      drawHiker(c, px, this.groundY(px) + u * ASIDE, TALL, DOWN, { facing: -1, wave: ok > 0.8 && ok < 2.4 ? 1 : 0 });
    } else if (spot.index === 1) {
      // coming up behind; once Bubu is aside, they pass her and go on up
      if (spot.state !== 'here') return;
      const walk = ok < 0.6 ? 0 : (ok - 0.6) * 260;
      BEHIND.forEach((look, i) => {
        const px = ax - 300 - i * 170 + walk;
        drawHiker(c, px, this.groundY(px), TALL - i * 20, look, { step: ok > 0.6 ? (t * 1.4 + i * 0.4) % 1 : undefined });
      });
    } else {
      // coming down in a hurry; once everyone is aside, they pass
      const walk = ok < 0.6 ? 0 : (ok - 0.6) * 380;
      [0, 1].forEach(i => {
        const px = x + 60 + i * 170 - walk;
        const y = this.groundY(px);
        drawHiker(c, px, y, TALL - i * 15, RESCUER, { facing: -1, step: ok > 0.6 ? (t * 2 + i * 0.5) % 1 : undefined });
        drawCross(c, px + 4, y - TALL * 0.6, TALL * 0.05);
      });
    }
  }

  /**
   * One wooden step of the stairs up to the top: a beam laid across the
   * trail.
   * @private
   * @param {CanvasRenderingContext2D} c
   * @param {number} sx
   */
  drawStep(c, sx) {
    const y = this.groundY(sx);
    fillRoundRect(c, sx - 26, y - 8, 52, 14, 5, '#6b4526');
    fillRoundRect(c, sx - 26, y - 8, 52, 5, 3, '#8a5c34');
  }
}

/**
 * The white cross of the mountain rescuers, on a jacket.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
function drawCross(c, x, y, s) {
  c.fillStyle = '#ffffff';
  c.fillRect(x - s / 2, y - s * 1.5, s, s * 3);
  c.fillRect(x - s * 1.5, y - s / 2, s * 3, s);
}
