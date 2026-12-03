/**
 * @file Stop mission "Tabăra" (the tent by Lacul Bucura): the evening at
 * the camp, in steps.
 *
 *   1. the place: the child touches where to pitch the tent, among four:
 *      the lake shore (too close to the water), a dry stream bed (if it
 *      rains, the water comes down right there), the top of a knoll (wind
 *      and lightning), a flat, sheltered meadow (the right one);
 *   2. the tent: the child touches its four pegs, and it rises;
 *   3. dinner: on the stove, not on a fire (fire is forbidden in the
 *      national park); the flame is turned down with − / + until it is in
 *      the green, and the soup boils;
 *   4. the food: into a closed bag, away from the tent, so its smell
 *      brings no animal to the tent;
 *   5. the night: it gets dark, Bubu sleeps; a bear comes sniffing from
 *      far away, Bujor barks once, and the bear walks away. Calm, not scary.
 *
 * Every wrong place or choice is a gentle mistake, with its reason.
 *
 * Configuration (besides id/title/text): fact.
 */

import { drawAnimal } from '../../../shared/js/gfx/animals.js';
import { fillCircle, fillRoundRect } from '../../../shared/js/gfx/shapes.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { drawBubu } from '../../../shared/js/train/bubu.js';
import { bark } from '../audio/hike-sounds.js';
import { Bujor } from '../hiker/bujor.js';
import { choiceButton, choiceRow, shakeWrong } from './kit/choices.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 600;
const GROUND = 455;
/** The places for the tent: where, why (empty: the right one). */
const PLACES = [
  { id: 'lake', x: 150, y: 440, why: 'Prea aproape de apă: noaptea e umezeală, iar animalele vin aici să bea.' },
  { id: 'stream', x: 390, y: 450, why: 'E albia unui pârâu secat: dacă plouă noaptea, apa curge chiar pe aici!' },
  { id: 'meadow', x: 630, y: 455, why: '' },
  { id: 'knoll', x: 880, y: 318, why: 'Pe vârful movilei bate vântul tare, iar la furtună cad trăsnete.' },
];
const TENT = { x: 630, y: GROUND, w: 210 };
const PEGS = [[-130, 4], [-82, 14], [82, 14], [130, 4]];
const STOVE = { x: 465, y: GROUND + 40 };
/** On tall screens, the camera moves in on the step's part of the scene. */
const FOCUS = { pegs: [470, 830], cook: [300, 830], night: [520, 1070] };
/** The flame: its levels, the green ones. */
const FLAME_MAX = 6;
const GREEN = [2, 3];
const FOOD = [
  { text: 'În cort, lângă noi', why: 'Mirosul mâncării ar aduce animalele chiar la cort.' },
  { text: 'La intrarea în cort', why: 'E tot prea aproape: animalele simt mirosul de departe.' },
  { text: 'În sacul închis, departe de cort', why: '' },
];

export class CampMission extends HikeScene {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { width: W, height: H });
    /** @type {'place' | 'pegs' | 'fire' | 'cook' | 'food' | 'night'} */
    this.stage = 'place';
    this.stageT = 0;
    /** @type {Set<string>} places tried */
    this.tried = new Set();
    this.wrongPlace = '';
    this.wrongT = 9;
    this.pegs = PEGS.map(() => false);
    this.rise = 0;
    this.flame = FLAME_MAX;
    this.boil = 0;
    this.bag = 0;
    this.dark = 0;
    this.barked = false;
    this.dog = new Bujor();
  }

  begin() {
    this.ctx.hud.setCounter('⛺', 0, 4);
    this.say('Unde punem cortul? Atinge locul cel mai bun.');
  }

  /** @private @param {typeof this.stage} stage @param {number} count */
  next(stage, count) {
    this.stage = stage;
    this.stageT = 0;
    this.sound('collect');
    this.ctx.hud.setCounter('⛺', count, 4);
  }

  /** @param {{x: number, y: number}} p */
  tap(p) {
    const r = 70 + this.px(8);
    if (this.stage === 'place') {
      const place = PLACES.find(q => Math.abs(p.x - q.x) < r && Math.abs(p.y - (q.y - 20)) < r);
      if (!place) return;
      if (place.why) {
        this.wrongPlace = place.id;
        this.wrongT = 0;
        if (!this.tried.has(place.id)) this.mistakes += 1;
        this.tried.add(place.id);
        this.oops();
        this.sayAgain(place.why);
        return;
      }
      this.next('pegs', 1);
      this.say('Loc drept, ferit și departe de apă. Perfect! Acum bate cei patru țăruși ai cortului.');
      return;
    }
    if (this.stage === 'pegs') {
      const i = PEGS.findIndex(([dx, dy], j) => !this.pegs[j] && Math.abs(p.x - (TENT.x + dx)) < 40 + this.px(6) && Math.abs(p.y - (TENT.y + dy - 10)) < 50 + this.px(6));
      if (i < 0) return;
      this.pegs[i] = true;
      this.sound('hammer');
      if (this.pegs.every(Boolean)) {
        this.next('fire', 2);
        const opts = shuffled([
          choiceButton('Facem un foc de tabără', { onPick: b => this.fire(false, b) }),
          choiceButton('Folosim arzătorul', { onPick: b => this.fire(true, b) }),
        ]);
        this.say('Cortul e gata! Acum gătim cina. Cum?', [choiceRow(opts)]);
      }
    }
  }

  /** @private @param {boolean} stove @param {HTMLButtonElement} b */
  fire(stove, b) {
    if (this.locked || this.stage !== 'fire') return;
    if (!stove) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain('Focul e interzis în parcul național: o scânteie poate aprinde jneapănul și iarba uscată.');
      return;
    }
    b.classList.add('is-right');
    this.stage = 'cook';
    this.sound('whoosh');
    const opts = [
      choiceButton('− Mai mică', { onPick: () => this.turn(-1) }),
      choiceButton('+ Mai mare', { onPick: () => this.turn(1) }),
    ];
    this.say('Flacăra e prea mare: iese pe lângă oală. Potrivește-o până ajunge în verde.', [choiceRow(opts, 2)]);
  }

  /** @private @param {number} d */
  turn(d) {
    if (this.locked || this.stage !== 'cook') return;
    this.flame = Math.max(1, Math.min(FLAME_MAX, this.flame + d));
    this.sound('tock');
    if (this.flame < GREEN[0]) this.sayAgain('Acum e prea mică: supa nu fierbe. Mai mare puțin.');
    else if (this.flame > GREEN[1]) this.sayAgain('Încă e prea mare. Mai mică.');
    else this.sayAgain('În verde! Supa fierbe…');
  }

  /** @private @param {number} i @param {HTMLButtonElement} b */
  food(i, b) {
    if (this.locked || this.stage !== 'food') return;
    const f = FOOD[i];
    if (f.why) {
      this.mistakes += 1;
      this.oops();
      shakeWrong(b);
      this.sayAgain(f.why);
      return;
    }
    b.classList.add('is-right');
    this.next('night', 4);
    this.say('Sacul e închis, departe de cort. Noapte bună, Bubu!');
  }

  /**
   * The whole scene on wide screens; on tall ones, a closer look at the
   * part the step is about.
   */
  layout() {
    super.layout();
    const span = FOCUS[/** @type {keyof typeof FOCUS} */ (this.stage)];
    if (!span) return;
    // the free part of the screen, as HikeScene measures it
    const { stage, hud } = this.ctx;
    const m = 10 / stage.scale;
    const top = stage.toStage(0, Math.max(hud.controlsBottom, hud.cardBottom)).y + m;
    let bottom = stage.viewBottom - m;
    const node = this.bottomPanel;
    if (node?.isConnected && !node.classList.contains('is-leaving')) {
      const r = node.getBoundingClientRect();
      if (r.height) bottom = Math.min(bottom, stage.toStage(0, r.top).y - m);
    }
    const left = stage.viewLeft + m;
    const right = stage.viewRight - m;
    const sky = 140;
    const k = Math.min((right - left) / (span[1] - span[0]), (bottom - top) / (H - sky));
    if (k < this.view.k * 1.15) return;
    this.view = { x: (left + right) / 2 - ((span[0] + span[1]) / 2) * k, y: (top + bottom) / 2 - ((sky + H) / 2) * k, k };
  }

  /** @param {number} dt */
  step(dt) {
    this.stageT += dt;
    this.wrongT += dt;
    this.dog.update(dt, 0, 0);
    if (this.pegs.every(Boolean)) this.rise = Math.min(1, this.rise + dt * 2);
    if (this.stage === 'cook' && this.flame >= GREEN[0] && this.flame <= GREEN[1]) {
      this.boil = Math.min(1, this.boil + dt / 2.5);
      if (this.boil >= 1) {
        this.next('food', 3);
        this.sound('cup');
        const opts = shuffled(FOOD.map((f, i) => choiceButton(f.text, { onPick: b => this.food(i, b) })));
        this.say('Ce bună e supa! Unde ținem mâncarea rămasă peste noapte?', [choiceRow(opts)]);
      }
    }
    if (this.stage === 'night') {
      this.bag = Math.min(1, this.bag + dt * 1.2);
      this.dark = Math.min(1, Math.max(0, (this.stageT - 0.8) / 1.5));
      if (!this.barked && this.stageT > 5.2) {
        this.barked = true;
        bark(this.ctx.audio, 0.4);
        this.dog.wag();
        this.sayAgain('Un urs adulmecă de departe. Bujor latră o dată… și ursul pleacă liniștit.');
        this.finishScene({
          doneText: 'Noapte liniștită la cort!',
          stars: starsForMistakes(this.mistakes, 2, 0),
          result: this.mistakes === 0 ? 'Ai pregătit tabăra fără nicio greșeală!' : 'Ai pregătit tabăra ca un drumeț adevărat!',
          delay: 4,
        });
      }
    }
  }

  /** @param {CanvasRenderingContext2D} c @param {{left: number, top: number, right: number, bottom: number}} r */
  drawBack(c, r) {
    const v = this.view;
    const y = (/** @type {number} */ n) => v.y + n * v.k;
    const g = c.createLinearGradient(0, r.top, 0, y(330));
    g.addColorStop(0, '#2c3470');
    g.addColorStop(1, '#c58f9a');
    c.fillStyle = g;
    c.fillRect(r.left, r.top, r.right - r.left, y(330) - r.top);
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) fillCircle(c, r.left + ((i * 397) % 1000) / 1000 * (r.right - r.left), r.top + ((i * 211) % 260) / 260 * (y(220) - r.top), 1.6 * v.k);
    // the granite ridges round the cirque
    c.fillStyle = '#5d5f78';
    c.beginPath();
    c.moveTo(r.left, y(330));
    for (let i = 0; i <= 10; i++) c.lineTo(r.left + ((r.right - r.left) * i) / 10, y(i % 2 ? 170 : 240));
    c.lineTo(r.right, y(330));
    c.closePath();
    c.fill();
    c.fillStyle = '#5f8a5a';
    c.fillRect(r.left, y(330), r.right - r.left, r.bottom - y(330));
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    // the lake, on the left
    c.fillStyle = '#35618f';
    c.beginPath();
    c.ellipse(60, 360, 230, 48, 0, 0, Math.PI * 2);
    c.fill();
    // the dry stream bed, from the slope down to the lake
    c.fillStyle = '#9b9180';
    c.beginPath();
    c.moveTo(430, 330);
    c.quadraticCurveTo(380, 420, 410, 520);
    c.lineTo(350, 520);
    c.quadraticCurveTo(330, 420, 395, 330);
    c.closePath();
    c.fill();
    c.fillStyle = '#c3baa8';
    for (let i = 0; i < 12; i++) fillCircle(c, 370 + ((i * 37) % 40), 345 + i * 14, 5);
    // the knoll, on the right
    c.fillStyle = '#6e9563';
    c.beginPath();
    c.ellipse(880, GROUND + 20, 170, 150, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#8d949b';
    fillCircle(c, 830, 360, 16);
    fillCircle(c, 935, 380, 12);
    // the places to choose, ringed
    if (this.stage === 'place') {
      for (const q of PLACES) {
        const shake = this.wrongPlace === q.id && this.wrongT < 0.45 ? Math.sin(this.wrongT * 40) * 6 : 0;
        c.strokeStyle = this.tried.has(q.id) ? 'rgba(229,57,53,0.75)' : `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 5)})`;
        c.lineWidth = 6;
        c.setLineDash([14, 10]);
        c.beginPath();
        c.ellipse(q.x + shake, q.y, 70, 26, 0, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
      }
    }
    // the tent: flat on the ground, then risen
    if (this.stage !== 'place') this.drawTent(c);
    // the stove and its pot
    if (this.stage === 'cook' || this.stage === 'food') this.drawStove(c);
    // the food bag, carried away to a boulder by the stream
    if (this.stage === 'night') {
      const bx = 700 - this.bag * 450;
      c.fillStyle = '#7d848b';
      c.beginPath();
      c.ellipse(250, GROUND + 70, 70, 34, 0, Math.PI, 0);
      c.fill();
      fillRoundRect(c, bx - 22, GROUND + 70 - 34 * this.bag - 44, 44, 48, 12, '#d1342f');
    }
    // Bubu (asleep in the tent at night) and Bujor
    if (this.stage !== 'night' || this.dark < 0.5) drawBubu(c, 775, GROUND + 75, 110, 0);
    c.save();
    c.translate(this.stage === 'night' ? 790 : 230, GROUND + 112);
    c.scale(this.stage === 'night' ? -0.42 : 0.42, 0.42);
    this.dog.draw(c, 0, 0);
    c.restore();
    // the night falls; the bear comes sniffing from afar and leaves
    if (this.dark > 0) {
      c.fillStyle = `rgba(8,12,40,${0.55 * this.dark})`;
      c.fillRect(-2000, -2000, W + 4000, H + 4000);
      if (this.rise >= 1) {
        // the warm glow of the headlamp inside the tent
        c.fillStyle = `rgba(255,214,120,${0.35 * this.dark})`;
        c.beginPath();
        c.moveTo(TENT.x - 70, TENT.y);
        c.lineTo(TENT.x, TENT.y - 100);
        c.lineTo(TENT.x + 70, TENT.y);
        c.closePath();
        c.fill();
      }
      c.fillStyle = '#fff6cf';
      fillCircle(c, 860, 90, 26);
      const t = this.stageT;
      if (t > 2.4) {
        const leaving = t > 5.6;
        const x = leaving ? 960 + (t - 5.6) * 120 : Math.max(960, 1120 - (t - 2.4) * 90);
        c.save();
        c.globalAlpha = 0.85;
        c.translate(x, 330);
        if (leaving) c.scale(-1, 1);
        drawAnimal(c, 'bear', 0, 0, 110, t, t < 4.2 || leaving);
        c.restore();
      }
      if (this.barked && t < 6.2) {
        c.fillStyle = '#ffffff';
        c.font = `800 ${Math.max(28, this.px(14))}px "Baloo 2", system-ui, sans-serif`;
        c.textAlign = 'center';
        c.fillText('Ham!', 820, GROUND + 10);
      }
    }
  }

  /** @private @param {CanvasRenderingContext2D} c */
  drawTent(c) {
    const { x, y, w } = TENT;
    const h = 30 + 120 * this.rise;
    c.fillStyle = '#e07a2e';
    c.beginPath();
    c.moveTo(x - w / 2, y + 10);
    c.lineTo(x - w / 2 + 30 * this.rise, y - h * 0.6);
    c.lineTo(x, y - h);
    c.lineTo(x + w / 2 - 30 * this.rise, y - h * 0.6);
    c.lineTo(x + w / 2, y + 10);
    c.closePath();
    c.fill();
    if (this.rise > 0.5) {
      c.fillStyle = '#7a3a12';
      c.beginPath();
      c.moveTo(x - 40, y + 10);
      c.lineTo(x, y - h * 0.75);
      c.lineTo(x + 40, y + 10);
      c.closePath();
      c.fill();
    }
    // the pegs: glowing while they wait for the hammer
    PEGS.forEach(([dx, dy], i) => {
      const px = x + dx;
      const py = y + dy;
      if (this.stage === 'pegs' && !this.pegs[i]) {
        c.strokeStyle = `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 6)})`;
        c.lineWidth = 5;
        c.beginPath();
        c.arc(px, py - 10, 30, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = '#c9ced4';
      c.fillRect(px - 4, py - (this.pegs[i] ? 10 : 34), 8, this.pegs[i] ? 14 : 38);
      fillCircle(c, px, py - (this.pegs[i] ? 10 : 34), 6);
    });
  }

  /** @private @param {CanvasRenderingContext2D} c */
  drawStove(c) {
    const { x, y } = STOVE;
    // the gas canister and the burner
    fillRoundRect(c, x - 30, y - 50, 60, 50, 12, '#2b6fd1');
    c.fillStyle = '#9aa0a6';
    c.fillRect(x - 34, y - 58, 68, 8);
    // the flame
    if (this.stage === 'cook') {
      const f = this.flame / FLAME_MAX;
      const fw = 14 + 50 * f;
      const fh = 14 + 46 * f + Math.sin(this.time * 20) * 3;
      c.fillStyle = '#4fa3ff';
      c.beginPath();
      c.ellipse(x, y - 64, fw, fh * 0.45, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = this.flame > GREEN[1] ? '#ffb347' : '#9fd0ff';
      c.beginPath();
      c.ellipse(x, y - 62, fw * 0.55, fh * 0.3, 0, Math.PI, 0);
      c.fill();
    }
    // the pot, steaming when it boils
    fillRoundRect(c, x - 46, y - 128, 92, 60, 10, '#7d848b');
    c.fillStyle = '#5c6268';
    c.fillRect(x - 52, y - 132, 104, 10);
    if (this.boil > 0.3) {
      c.strokeStyle = `rgba(255,255,255,${Math.min(0.8, this.boil)})`;
      c.lineWidth = 5;
      c.lineCap = 'round';
      for (const dx of [-20, 0, 20]) {
        const s = Math.sin(this.time * 4 + dx);
        c.beginPath();
        c.moveTo(x + dx, y - 140);
        c.quadraticCurveTo(x + dx + 10 * s, y - 165, x + dx, y - 190);
        c.stroke();
      }
    }
    if (this.stage !== 'cook') return;
    // the gauge of the flame: red, green, red, and where it is now
    const gx = x - 130;
    const gy = y - 210;
    const gh = 180;
    const cell = gh / FLAME_MAX;
    for (let l = 1; l <= FLAME_MAX; l++) {
      const green = l >= GREEN[0] && l <= GREEN[1];
      fillRoundRect(c, gx, gy + gh - l * cell + 2, 36, cell - 4, 6, green ? '#2e9d57' : l > GREEN[1] ? '#e53935' : '#f2c230');
    }
    const my = gy + gh - this.flame * cell + cell / 2;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(gx + 44, my);
    c.lineTo(gx + 64, my - 12);
    c.lineTo(gx + 64, my + 12);
    c.closePath();
    c.fill();
    if (this.boil > 0) {
      fillRoundRect(c, x - 46, y + 10, 92, 12, 6, 'rgba(0,0,0,0.3)');
      fillRoundRect(c, x - 46, y + 10, 92 * this.boil, 12, 6, '#ffd23f');
    }
  }
}
