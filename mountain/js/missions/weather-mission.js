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
import { drawCrest, drawHaze, drawMeadow, drawMeadowLife, drawSoftCloud, drawStone } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 900;
const H = 540;
const GROUND = 470;
/** The skies, in order: the right choice (true: climb), what Bubu says. */
const SKIES = [
  {
    kind: 'storm', climb: false,
    ask: 'Vine un nor înalt și negru. Ce facem?',
    right: 'Bine! Norul negru aduce fulgere. Stăm la adăpost.',
    wrong: 'Nu acum! Norul negru aduce fulgere.',
  },
  {
    kind: 'fog', climb: false,
    ask: 'Furtuna a trecut, dar s-a lăsat ceața. Ce facem?',
    right: 'Bine! În ceață nu vezi marcajele și te rătăcești.',
    wrong: 'Nu acum! În ceață nu vezi marcajele și te rătăcești.',
  },
  {
    kind: 'clear', climb: true,
    ask: 'Cerul e senin, cu nori mici și albi. Ce facem?',
    right: 'Vreme bună! Urcăm spre Vârful Peleaga.',
    wrong: 'Norii mici și albi înseamnă vreme bună!',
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
    /** @type {HTMLButtonElement[]} climb, wait */
    this.options = [];
  }

  begin() {
    this.ctx.hud.setCounter('☁️', 0, SKIES.length);
    this.ask();
  }

  /** @private */
  ask() {
    const sky = SKIES[this.round];
    const up = choiceButton('Urcăm', { onPick: b => this.choose(true, b) });
    const stay = choiceButton('Așteptăm', { onPick: b => this.choose(false, b) });
    this.options = [up, stay];
    this.say(sky.ask, [choiceRow(shuffled([up, stay]), 2)]);
  }

  /** @override */
  guide() {
    return { id: `sky${this.round}`, nodes: this.wait >= 0 ? [] : this.options };
  }

  /** @override */
  solution() {
    return { id: `sky${this.round}`, nodes: this.wait >= 0 ? [] : [this.options[SKIES[this.round].climb ? 0 : 1]] };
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
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const dark = kind === 'storm' ? 1 : kind === 'fog' ? 0.5 : 0;
    // far crests behind, paler (and greyer under the storm)
    drawCrest(c, L, R, 360, 180, { seed: 31, snow: true, step: 190, lit: dark ? '#9aa1ad' : '#c3cfdc', shade: dark ? '#7b8290' : '#a0afc2' });
    drawHaze(c, L, R, 200, 360, dark ? '150,155,165' : '235,240,248');
    // the crest up to Vârful Peleaga, on the right: rock lit from the east, grass low down
    const crest = [[L, 380], [-200, 350], [180, 330], [330, 300], [520, 200], [690, 110], [820, 200], [W, 260], [W + 300, 230], [R, 330]];
    const rock = c.createLinearGradient(0, 110, 0, GROUND);
    rock.addColorStop(0, dark ? '#6c717c' : '#8c929e');
    rock.addColorStop(1, dark ? '#4c515a' : '#5f6672');
    c.fillStyle = rock;
    c.beginPath();
    c.moveTo(L, GROUND + 4);
    for (const [x, y] of crest) c.lineTo(x, y);
    c.lineTo(R, GROUND + 4);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,235,200,0.22)';
    c.beginPath();
    c.moveTo(330, 300);
    c.lineTo(520, 200);
    c.lineTo(690, 110);
    c.lineTo(640, 300);
    c.lineTo(500, 380);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(20,25,35,0.18)';
    c.beginPath();
    c.moveTo(690, 110);
    c.lineTo(820, 200);
    c.lineTo(760, 330);
    c.lineTo(660, 330);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(40,45,55,0.3)';
    c.lineWidth = 2.5;
    for (const [x0, y0, x1, y1] of [[600, 160, 560, 280], [700, 130, 720, 260], [450, 250, 420, 330], [860, 220, 880, 320]]) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo((x0 + x1) / 2 + 6, (y0 + y1) / 2);
      c.lineTo(x1, y1);
      c.stroke();
    }
    c.fillStyle = 'rgba(245,250,255,0.9)';
    for (const [x, y, w] of [[690, 114, 22], [740, 170, 10], [650, 150, 8]]) {
      c.beginPath();
      c.moveTo(x - w, y + w * 0.7);
      c.lineTo(x, y);
      c.lineTo(x + w, y + w * 0.8);
      c.lineTo(x, y + w * 1.5);
      c.closePath();
      c.fill();
    }
    // alpine grass climbing the lower slopes
    const grass = c.createLinearGradient(0, 300, 0, GROUND);
    grass.addColorStop(0, dark ? '#5f7a52' : '#8fbf62');
    grass.addColorStop(1, dark ? '#46603e' : '#5f9a42');
    c.fillStyle = grass;
    c.beginPath();
    c.moveTo(L, 400);
    for (let x = L; x <= R; x += 40) c.lineTo(x, 392 + 14 * Math.sin(x / 90) + (x > 400 && x < 900 ? 10 : 0));
    c.lineTo(R, GROUND + 4);
    c.lineTo(L, GROUND + 4);
    c.closePath();
    c.fill();
    c.restore();
    // the ground in front, with tufts, flowers and stones
    drawMeadow(c, L, R, x => GROUND - 2 + 3 * Math.sin(x / 50), { colours: dark ? ['#5f7a52', '#4f6a45', '#3c5536'] : ['#9ccb6a', '#7fb153', '#5a913c'], bottom: Math.max(box.bottom, H) });
    for (const [x, w, h] of [[520, 50, 24], [700, 34, 16], [-120, 60, 30], [900, 44, 20]]) drawStone(c, x, GROUND + 14, w, h, { tone: 'granite', moss: true });
    if (!dark) drawMeadowLife(c, L, R, GROUND + 10, Math.max(box.bottom, H), this.time, { count: 40, keep: x => x < 0 || x > 460 });
    // the red band marking up the crest
    for (const [mx, my] of [[400, 290], [520, 238], [610, 180]]) {
      c.fillStyle = '#ffffff';
      c.fillRect(mx - 14, my - 9, 28, 18);
      c.fillStyle = '#d1342f';
      c.fillRect(mx - 14, my - 3, 28, 6);
    }
    if (kind === 'storm') drawStormCloud(c, 600, 110, this.time, t, this.flash);
    else if (kind === 'clear') {
      c.save();
      c.globalAlpha *= t;
      for (const [cx, cy, s] of [[380, 120, 0.9], [800, 70, 0.75], [560, 60, 0.55]]) drawSoftCloud(c, cx + Math.sin(this.time * 0.3 + cx) * 10, cy, s);
      c.restore();
    }
    // the shelter: a big boulder by the saddle, Bubu and Bujor under it
    c.fillStyle = 'rgba(20,30,20,0.35)';
    c.beginPath();
    c.ellipse(190, GROUND + 8, 190, 16, 0, 0, Math.PI * 2);
    c.fill();
    const boulder = c.createLinearGradient(40, 290, 300, GROUND);
    boulder.addColorStop(0, '#8d929a');
    boulder.addColorStop(1, '#4c5058');
    c.fillStyle = boulder;
    c.beginPath();
    c.moveTo(20, GROUND + 6);
    c.quadraticCurveTo(40, 300, 170, 290);
    c.quadraticCurveTo(300, 290, 330, GROUND + 6);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath();
    c.ellipse(130, 322, 80, 26, -0.2, 0, Math.PI * 2);
    c.fill();
    // the overhang's shade, where Bubu shelters
    c.fillStyle = 'rgba(20,20,30,0.35)';
    c.beginPath();
    c.moveTo(180, GROUND + 4);
    c.quadraticCurveTo(200, 400, 300, 420);
    c.quadraticCurveTo(326, 480, 330, GROUND + 6);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(110,160,60,0.7)';
    c.beginPath();
    c.ellipse(70, GROUND - 6, 50, 12, 0, 0, Math.PI * 2);
    c.ellipse(140, 300, 40, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(220,200,90,0.6)';
    for (const [x, y] of [[90, 380], [220, 330], [60, 470]]) fillCircle(c, x, y, 7);
    drawBubu(c, 230, GROUND - 52, 110, 0);
    c.save();
    c.translate(400, GROUND + 6);
    c.scale(-0.45, 0.45);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the fog, over the crest
    if (kind === 'fog') {
      for (let i = 0; i < 9; i++) {
        const fx = 300 + i * 90 + Math.sin(this.time * 0.4 + i) * 30;
        const fy = 140 + (i % 3) * 60;
        const g = c.createRadialGradient(fx, fy, 20, fx, fy, 200);
        g.addColorStop(0, `rgba(236,240,244,${0.9 * t})`);
        g.addColorStop(1, 'rgba(236,240,244,0)');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(fx, fy, 220, 120, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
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
  // the tower: billows lit on top, darker below
  const puffs = [[-60, -40, 60], [40, -50, 64], [-10, 10, 80], [-90, 40, 60], [90, 40, 62], [0, -80, 50], [-120, 70, 44], [120, 70, 46], [-40, 60, 56], [50, 64, 58], [-30, -90, 36], [40, -100, 34]];
  c.fillStyle = '#6c6e7c';
  for (const [dx, dy, r] of puffs) fillCircle(c, dx, dy + 8 + Math.sin(time + dx) * 2, r);
  for (const [dx, dy, r] of puffs) {
    const py = dy - 4 + Math.sin(time + dx) * 2;
    const g = c.createRadialGradient(dx - r * 0.35, py - r * 0.4, r * 0.1, dx, py, r * 0.9);
    g.addColorStop(0, '#b3b5c1');
    g.addColorStop(0.7, '#9799a8');
    g.addColorStop(1, '#8a8c9a');
    c.fillStyle = g;
    fillCircle(c, dx - 6, py, r * 0.86);
  }
  // the curtain of rain under it
  c.strokeStyle = 'rgba(120,130,150,0.55)';
  c.lineWidth = 3;
  for (let k = 0; k < 18; k++) {
    const rx = -150 + k * 18;
    const ry = 110 + ((time * 300 + k * 47) % 120);
    c.beginPath();
    c.moveTo(rx, ry);
    c.lineTo(rx - 6, ry + 22);
    c.stroke();
  }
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
