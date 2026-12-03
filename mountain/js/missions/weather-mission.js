/**
 * @file Stop mission "Vremea" (Curmătura Bucurei): at the saddle, before
 * the last climb to Vârful Peleaga, Bubu looks at the sky, and it changes
 * while she waits, in three steps:
 *
 *   1. a tall, dark cloud with a flat top like an anvil grows over the
 *      crest, with lightning: a storm is coming, so they wait in shelter;
 *   2. the storm passes, but fog covers the crest and hides the markings:
 *      they wait again;
 *   3. the fog lifts: a clear dawn sky with a few small white clouds, good
 *      weather: they climb.
 *
 * Each time the child chooses: "Urcăm" or "Așteptăm". A wrong choice is a
 * gentle mistake, with its reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { fillCircle } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { Bujor } from '../hiker/bujor.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 900;
const H = 540;
const GROUND = 470;
/** The skies, in order: the right choice (true: climb), what Bubu says. */
const SKIES = [
  {
    kind: 'storm', climb: false,
    ask: 'Deasupra crestei crește un nor înalt și întunecat. Ce facem?',
    right: 'Bine! Norul ca o nicovală aduce furtună, iar pe creastă cad trăsnete. Stăm la adăpost.',
    wrong: 'Nu acum! La furtună, pe creastă cad trăsnete. Mai bine așteptăm.',
  },
  {
    kind: 'fog', climb: false,
    ask: 'Furtuna a trecut, dar ceața a acoperit creasta. Ce facem?',
    right: 'Așa e: în ceață nu vezi marcajele și te poți rătăci. Așteptăm să se ridice.',
    wrong: 'În ceață nu se mai văd marcajele: te poți rătăci. Mai bine așteptăm.',
  },
  {
    kind: 'clear', climb: true,
    ask: 'Ceața s-a ridicat. Cerul e senin, cu câțiva nori mici și albi. Ce facem?',
    right: 'Vreme bună! Urcăm spre Vârful Peleaga.',
    wrong: 'Cerul e senin și norii sunt mici și albi: e vreme bună, putem urca.',
  },
];

export class WeatherMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    this.round = 0;
    /** how far the sky has turned into the round's (0…1) */
    this.turn = 1;
    /** seconds until the next round, or −1 */
    this.wait = -1;
    this.flash = 0;
    this.flashT = 1.5;
    this.dog = new Bujor();
  }

  begin() {
    this.ctx.hud.setCounter('☁️', 0, SKIES.length);
    this.ask();
  }

  /** @private */
  ask() {
    const sky = SKIES[this.round];
    const opts = shuffled([
      choiceButton('Urcăm spre vârf', { onPick: b => this.choose(true, b) }),
      choiceButton('Așteptăm la adăpost', { onPick: b => this.choose(false, b) }),
    ]);
    this.say(sky.ask, [choiceRow(opts, 2)]);
  }

  /** @private @param {boolean} climb @param {HTMLButtonElement} b */
  choose(climb, b) {
    if (this.locked || this.wait >= 0) return;
    const sky = SKIES[this.round];
    if (climb !== sky.climb) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(sky.wrong);
      return;
    }
    b.classList.add('is-right');
    this.sound('collect');
    this.ctx.hud.setCounter('☁️', this.round + 1, SKIES.length);
    if (this.round + 1 < SKIES.length) {
      this.sayAgain(sky.right);
      this.wait = 3.2;
      return;
    }
    this.dog.wag();
    this.ctx.world.train.react?.('joy');
    this.sayAgain(sky.right);
    this.finishScene({
      doneText: 'Vreme bună pentru urcare!',
      stars: starsForMistakes(this.mistakes, 1, 0),
      result: this.mistakes === 0 ? 'Ai citit norii ca un drumeț adevărat!' : 'Acum știi să citești norii!',
      delay: 2,
    });
  }

  /** @param {number} dt */
  step(dt) {
    this.dog.update(dt, 0, 0);
    this.turn = Math.min(1, this.turn + dt / 1.5);
    this.flash = Math.max(0, this.flash - dt * 3);
    if (SKIES[this.round].kind === 'storm') {
      this.flashT -= dt;
      if (this.flashT <= 0) {
        this.flashT = 2.6 + Math.random() * 1.5;
        this.flash = 1;
        this.sound('thud');
      }
    }
    if (this.wait >= 0) {
      this.wait -= dt;
      if (this.wait < 0) {
        this.round += 1;
        this.turn = 0;
        this.sound(SKIES[this.round].kind === 'fog' ? 'gust' : 'whoosh');
        this.ask();
      }
    }
  }

  /** The sky's colours now, top and bottom. */
  skyColors() {
    const kind = SKIES[this.round].kind;
    if (kind === 'storm') return ['#4a4f63', '#9b9478'];
    if (kind === 'fog') return ['#8c96a3', '#c3c9cf'];
    return ['#5aa0de', '#ffd9a8'];
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const y = (/** @type {number} */ n) => v.y + n * v.k;
    const [top, bottom] = this.skyColors();
    const g = c.createLinearGradient(0, r.top, 0, y(GROUND));
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, y(GROUND) - r.top);
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,240,${0.5 * this.flash})`;
      c.fillRect(r.left, r.top, r.right - r.left, y(GROUND) - r.top);
    }
    c.fillStyle = '#7f8a74';
    c.fillRect(r.left, y(GROUND), r.right - r.left, r.bottom - y(GROUND));
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const kind = SKIES[this.round].kind;
    const t = this.turn;
    // the sun, low in the east, in the clear sky
    if (kind === 'clear') {
      c.fillStyle = `rgba(255,214,90,${t})`;
      fillCircle(c, 160, 150, 46);
    }
    // the crest up to Vârful Peleaga, on the right
    c.fillStyle = '#6a6f7c';
    c.beginPath();
    c.moveTo(-2000, GROUND);
    c.lineTo(-2000, 380);
    c.lineTo(-200, 350);
    c.lineTo(180, 330);
    c.lineTo(330, 300);
    c.lineTo(520, 200);
    c.lineTo(690, 110);
    c.lineTo(820, 200);
    c.lineTo(W, 260);
    c.lineTo(W + 300, 230);
    c.lineTo(W + 2000, 330);
    c.lineTo(W + 2000, GROUND);
    c.closePath();
    c.fill();
    c.fillStyle = '#7d8290';
    c.beginPath();
    c.moveTo(690, 110);
    c.lineTo(820, 200);
    c.lineTo(760, 260);
    c.closePath();
    c.fill();
    // the red band marking up the crest
    for (const [mx, my] of [[400, 290], [520, 238], [610, 180]]) {
      c.fillStyle = '#ffffff';
      c.fillRect(mx - 14, my - 9, 28, 18);
      c.fillStyle = '#d1342f';
      c.fillRect(mx - 14, my - 3, 28, 6);
    }
    if (kind === 'storm') drawStormCloud(c, 600, 110, this.time, t, this.flash);
    else if (kind === 'clear') {
      c.fillStyle = `rgba(255,255,255,${0.95 * t})`;
      for (const [cx, cy, s] of [[380, 120, 1], [800, 70, 0.8], [560, 60, 0.6]]) puff(c, cx + Math.sin(this.time * 0.3 + cx) * 10, cy, s);
    }
    // the shelter: a big boulder by the saddle, Bubu and Bujor under it
    c.fillStyle = '#5b5f68';
    c.beginPath();
    c.moveTo(20, GROUND + 6);
    c.quadraticCurveTo(40, 300, 170, 290);
    c.quadraticCurveTo(300, 290, 330, GROUND + 6);
    c.closePath();
    c.fill();
    c.fillStyle = '#6d727c';
    c.beginPath();
    c.ellipse(140, 330, 70, 26, -0.2, 0, Math.PI * 2);
    c.fill();
    drawBubu(c, 230, GROUND - 52, 110, 0);
    c.save();
    c.translate(400, GROUND + 6);
    c.scale(-0.45, 0.45);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the fog, over the crest
    if (kind === 'fog') {
      for (let i = 0; i < 6; i++) {
        const fx = 360 + i * 110 + Math.sin(this.time * 0.4 + i) * 20;
        c.fillStyle = `rgba(232,236,240,${0.85 * t})`;
        c.beginPath();
        c.ellipse(fx, 160 + (i % 2) * 70, 170, 90, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
}

/**
 * A puffy little fair-weather cloud.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s
 */
function puff(c, x, y, s) {
  fillCircle(c, x - 34 * s, y + 6 * s, 24 * s);
  fillCircle(c, x, y - 8 * s, 34 * s);
  fillCircle(c, x + 36 * s, y + 6 * s, 26 * s);
  c.fillRect(x - 34 * s, y + 6 * s, 70 * s, 24 * s);
}

/**
 * The tall thundercloud with its flat anvil top and its dark base, and a
 * lightning bolt when it flashes.
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y    the middle of its tower
 * @param {number} time
 * @param {number} grow 0…1
 * @param {number} flash
 */
function drawStormCloud(c, x, y, time, grow, flash) {
  c.save();
  c.translate(x, y + 80);
  c.scale(0.8 + 0.5 * grow, 0.8 + 0.5 * grow);
  c.translate(0, -80);
  // the anvil
  c.fillStyle = '#a9aab6';
  c.beginPath();
  c.moveTo(-220, -110);
  c.quadraticCurveTo(0, -150, 230, -115);
  c.quadraticCurveTo(120, -80, 60, -70);
  c.lineTo(-60, -70);
  c.quadraticCurveTo(-140, -80, -220, -110);
  c.fill();
  // the tower
  c.fillStyle = '#8a8c99';
  for (const [dx, dy, r] of [[-60, -40, 60], [40, -50, 64], [-10, 10, 80], [-90, 40, 60], [90, 40, 62]]) fillCircle(c, dx, dy + Math.sin(time + dx) * 2, r);
  // the dark base
  c.fillStyle = '#3b3e4c';
  c.beginPath();
  c.ellipse(0, 90, 170, 40, 0, 0, Math.PI * 2);
  c.fill();
  if (flash > 0.4) {
    c.strokeStyle = '#fff6b0';
    c.lineWidth = 7;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(20, 110);
    c.lineTo(-10, 160);
    c.lineTo(20, 165);
    c.lineTo(-20, 230);
    c.stroke();
  }
  c.restore();
}
