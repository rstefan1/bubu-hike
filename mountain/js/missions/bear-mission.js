/**
 * @file Travel mission "Ursoaica și puiul" (on the way up to Cabana
 * Dochia, at the edge of the forest): in spring the bears come out of
 * their dens with the cubs born in the winter, and Ceahlău has bears.
 * Far up the slope Bubu sees a cub. A cub is never alone: its mother is
 * near, and she defends it. The hiker stops, and the child chooses what
 * Bubu does, four times, as the short story goes on:
 *
 *   1. a cub on the slope: stop (and look for the mother), never go
 *      towards it, never run;
 *   2. the mother comes out and looks at Bubu: speak calmly, out loud,
 *      so she knows it is a person (no shouting, no stones);
 *   3. go away: slowly, backwards, facing the bears (never turn and run:
 *      a bear runs much faster than anyone);
 *   4. the bears have gone into the forest: tell the people at the hut
 *      where they were (never leave food, never follow them).
 *
 * The bears are far and stay far; nothing happens to Bubu. A wrong choice
 * is a gentle mistake with the reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBear } from '../gfx/mountain-animals.js';
import { drawPineClump } from '../world/biomes/alpine.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The four moments: the answers (the right one first), the question, the hint for each wrong one, the praise. */
const STEPS = [
  {
    labels: ['Se oprește', 'Se apropie', 'Fuge'],
    ask: 'Un pui de urs! Ce face Bubu?',
    wrong: ['', 'Niciodată spre pui! Mama lui e sigur aproape, chiar dacă nu se vede, și își apără puiul.', 'Nu fugim: un urs aleargă mult mai repede decât un om. Ne oprim și ne uităm unde e mama.'],
    yes: 'Da! Bubu se oprește și caută din ochi ursoaica. Uite-o!',
  },
  {
    labels: ['Vorbește calm', 'Țipă', 'Aruncă pietre'],
    ask: 'Ursoaica o vede pe Bubu. Acum?',
    wrong: ['', 'Țipetele o sperie și o fac să creadă că puiul e în pericol.', 'Pietrele o înfurie: ar crede că o atacăm.'],
    yes: 'Bine! Vorbind calm și tare, ursoaica înțelege că e un om, nu o pradă și nu un dușman.',
  },
  {
    labels: ['Se retrage încet', 'Aleargă', 'Merge spre pui'],
    ask: 'Cum pleacă Bubu de acolo?',
    wrong: ['', 'Nu alergăm niciodată! Ne retragem încet, cu fața spre urs, fără să-i întoarcem spatele.', 'Nu! Între ursoaică și puiul ei nu ne băgăm niciodată.'],
    yes: 'Exact: încet, cu pași mici, cu fața spre urși. Ursoaica își ia puiul și pleacă.',
  },
  {
    labels: ['Spune la cabană', 'Lasă mâncare', 'Îi urmărește'],
    ask: 'Urșii au intrat în pădure. Și acum?',
    wrong: ['', 'Nu hrănim urșii! Un urs care primește mâncare vine după oameni, și e periculos și pentru el.', 'Nu mergem după ei. Îi lăsăm în pace, în pădurea lor.'],
    yes: 'Bravo! La cabană, Bubu spune unde i-a văzut, ca să afle și ceilalți drumeți.',
  },
];
/** How the bears stand on the slope, from the spot (they are far, so drawn small). */
const BEARS = { dx: 380, up: 230, mother: 170, cub: 66 };

export class BearMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: 1, ahead: 260, closeUp: { left: -260, right: 520, top: -330, bottom: 150 } });
    this.icon = '🐻';
    this.stepNo = 0;
    /** Seconds since the last step was done. */
    this.stepT = 0;
    this.endDelay = 1.6;
  }

  counter() {
    this.ctx.hud.setCounter(this.icon, this.stepNo ?? 0, STEPS.length);
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.ctx.hud.announce('Atenție, urs!', 'Sus pe pantă, departe, e un pui de urs. Primăvara, ursoaicele ies din bârlog cu puii născuți iarna.', this.config.title, 5);
    this.ask(spot);
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot */
  ask(spot) {
    this.offer(STEPS[this.stepNo].labels, i => this.answer(spot, i));
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here') return;
    const st = STEPS[this.stepNo];
    if (i !== 0) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Nu așa', st.wrong[i], this.config.title, 5);
      return;
    }
    this.sound('tock');
    this.ctx.hud.announce('Corect!', st.yes, this.config.title, 3.5);
    this.stepNo += 1;
    this.stepT = 0;
    this.counter();
    if (this.stepNo < STEPS.length) {
      this.choices = null;
      this.later(() => this.ask(spot), 1500);
      return;
    }
    this.choices = null;
    this.ctx.world.train.react('joy');
    this.later(() => this.done(spot), 2600);
  }

  /** @param {number} dt */
  tick(dt) {
    this.stepT += dt;
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 1, 0),
      text: this.mistakes === 0 ? 'Ai știut exact ce să faci când vezi un urs!' : 'Acum știi ce faci dacă vezi un urs pe munte!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.choices) return;
    const x = this.screenX(s.at);
    this.note(c, x + BEARS.dx * 0.5, this.groundY(x + BEARS.dx) - BEARS.up - 120, STEPS[this.stepNo].ask);
  }

  /**
   * The bears far up the slope: the cub first, the mother coming out from
   * behind the dwarf pine, then both walking off into the forest.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    if (spot.state === 'done' && spot.t > 6) return;
    const t = this.time;
    const bx = x + BEARS.dx;
    const by = this.groundY(bx) - BEARS.up;
    // how far the story has gone: 0 the cub alone, 1 the mother out, 3 they walk off
    const step = spot.state === 'done' ? STEPS.length : this.stepNo;
    const out = step >= 1 ? Math.min(1, (step > 1 ? 9 : this.stepT) / 1.4) : 0;
    const leave = step >= 3 ? Math.min(1, (step > 3 ? 9 : this.stepT) / 4) : 0;
    const go = leave * leave * 420;
    c.save();
    c.globalAlpha *= 1 - Math.max(0, leave - 0.7) / 0.3;
    // the mother: hidden behind the pines, then out, then away (to the right, into the forest)
    drawBear(c, bx + 110 - out * 80 + go, by + 4, BEARS.mother, { flip: leave > 0, t, walk: out < 1 || leave > 0 ? 1 : 0, up: step === 1 || step === 2 ? 1 : 0 });
    // the cub, sniffing the grass, following its mother
    drawBear(c, bx - 30 + go * 1.05, by + 8, BEARS.cub, { flip: leave > 0, t: t + 1, walk: leave > 0 ? 1 : 0.3 });
    c.restore();
    // the dwarf pine she comes out from behind, and the edge of the forest they go into
    drawPineClump(c, bx + 120, by + 12, 170);
  }
}
