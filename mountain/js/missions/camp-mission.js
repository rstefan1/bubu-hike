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
import { drawCrest, drawDriftingClouds, drawHaze, drawMeadow, drawMeadowLife, drawNightSky, drawSky, drawSparkles, drawStone } from '../gfx/scenery.js';
import { HikeScene } from './kit/hike-scene.js';
import { shuffled } from './kit/shuffle.js';

const W = 1000;
const H = 600;
const GROUND = 455;
/** The places for the tent: where, why (empty: the right one). */
const PLACES = [
  { id: 'lake', x: 150, y: 440, why: 'Aici e ud, iar noaptea vin animale să bea apă. Alege alt loc!' },
  { id: 'stream', x: 390, y: 450, why: 'Când plouă, apa curge chiar pe aici! Alege alt loc.' },
  { id: 'meadow', x: 630, y: 455, why: '' },
  { id: 'knoll', x: 880, y: 312, why: 'Sus bate vântul tare, iar la furtună cad fulgere. Alege alt loc!' },
];
const TENT = { x: 630, y: GROUND, w: 210 };
const PEGS = [[-130, 4], [-82, 14], [82, 14], [130, 4]];
const STOVE = { x: 465, y: GROUND + 40 };
/** On tall screens, the camera moves in on the step's part of the scene. */
/** (at night: the boulder with the food bag, the tent and the bear, all on screen) */
const FOCUS = { pegs: [470, 830], cook: [190, 830], night: [140, 1140] };
/** The flame: its levels, the green ones. */
const FLAME_MAX = 6;
const GREEN = [2, 3];
const FOOD = [
  { text: 'În cort, lângă noi', why: 'Ursul simte mirosul și ar veni la cort. Alege altceva!' },
  { text: 'La intrarea în cort', why: 'E tot prea aproape de noi. Alege altceva!' },
  { text: 'În sac, departe de cort', why: '' },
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
    /** @type {HTMLButtonElement | null} the right button of the panel */
    this.rightButton = null;
  }

  begin() {
    this.ctx.hud.setCounter('⛺', 0, 4);
    this.say('Unde punem cortul? Caută un loc drept, fără apă și fără vânt.');
  }

  /** @override */
  guide() {
    if (this.stage === 'place') return { id: 'place', x: 510, y: 400, text: 'Alege locul cortului' };
    if (this.stage === 'pegs') {
      const [dx, dy] = PEGS[this.pegs.indexOf(false)] ?? PEGS[0];
      return { id: 'pegs', x: TENT.x + dx, y: TENT.y + dy - 48, text: 'Bate țărușul' };
    }
    if (this.stage === 'cook' && this.flame > GREEN[1]) return { id: 'cook', nodes: [this.rightButton] };
    return null;
  }

  /** @override */
  solution() {
    if (this.stage === 'place') return { id: 'place', x: TENT.x, y: TENT.y - 40, text: 'Aici e bine', ring: { x: TENT.x, y: TENT.y, rx: 84, ry: 34 } };
    return this.stage === 'fire' || this.stage === 'food' ? { id: this.stage, nodes: [this.rightButton] } : null;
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
      this.say('Loc perfect! Acum atinge cei patru țăruși, ca să-i bați în pământ.');
      return;
    }
    if (this.stage === 'pegs') {
      const i = PEGS.findIndex(([dx, dy], j) => !this.pegs[j] && Math.abs(p.x - (TENT.x + dx)) < 40 + this.px(6) && Math.abs(p.y - (TENT.y + dy - 10)) < 50 + this.px(6));
      if (i < 0) return;
      this.pegs[i] = true;
      this.sound('hammer');
      if (this.pegs.every(Boolean)) {
        this.next('fire', 2);
        this.rightButton = choiceButton('Cu arzătorul', { onPick: b => this.fire(true, b) });
        const opts = shuffled([choiceButton('Cu foc de tabără', { onPick: b => this.fire(false, b) }), this.rightButton]);
        this.say('Cortul e gata! Cum gătim cina?', [choiceRow(opts)]);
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
      this.sayAgain('Aici focul e interzis: o scânteie poate aprinde iarba. Alege altceva!');
      return;
    }
    b.classList.add('is-right');
    this.stage = 'cook';
    this.sound('whoosh');
    const opts = [
      choiceButton('− Mai mică', { onPick: () => this.turn(-1) }),
      choiceButton('+ Mai mare', { onPick: () => this.turn(1) }),
    ];
    this.rightButton = opts[0];
    this.say('Flacăra e prea mare! Fă-o mai mică, până ajunge în verde.', [choiceRow(opts, 2)]);
  }

  /** @private @param {number} d */
  turn(d) {
    if (this.locked || this.stage !== 'cook') return;
    this.flame = Math.max(1, Math.min(FLAME_MAX, this.flame + d));
    this.sound('tock');
    if (this.flame < GREEN[0]) this.sayAgain('Acum e prea mică. Fă-o puțin mai mare!');
    else if (this.flame > GREEN[1]) this.sayAgain('E încă prea mare. Mai mică!');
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
    const { left, right, top, bottom } = this.freeArea();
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
        const opts = FOOD.map((f, i) => choiceButton(f.text, { onPick: b => this.food(i, b) }));
        this.rightButton = opts[FOOD.findIndex(f => !f.why)];
        this.say('Ce bună e supa! Unde lăsăm mâncarea peste noapte?', [choiceRow(shuffled(opts))]);
      }
    }
    if (this.stage === 'night') {
      this.bag = Math.min(1, this.bag + dt * 1.2);
      this.dark = Math.min(1, Math.max(0, (this.stageT - 0.8) / 1.5));
      if (!this.barked && this.stageT > 5.2) {
        this.barked = true;
        bark(this.ctx.audio, 0.4);
        this.dog.wag();
        this.sayAgain('Un urs a simțit mirosul! Bujor latră, iar ursul pleacă.');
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
    c.fillStyle = '#4f7a4c';
    c.fillRect(r.left, r.top, r.right - r.left, r.bottom - r.top);
  }

  /** @param {CanvasRenderingContext2D} c */
  drawScene(c) {
    const t = this.time;
    const box = this.visible();
    const L = box.left - 10;
    const R = box.right + 10;
    const B = Math.max(box.bottom, H) + 10;
    // the evening sky: deep blue above, pink and gold by the crests, the first stars
    drawSky(c, L, R, box.top, 330, 'dusk');
    for (let k = 0; k < 60; k++) {
      const x = L + ((k * 0.618034) % 1) * (R - L);
      const y = box.top + ((k * 0.414214) % 1) * Math.max(40, 200 - box.top);
      c.fillStyle = `rgba(255,255,240,${0.4 + 0.5 * Math.max(0, Math.sin(t * 1.5 + k))})`;
      fillCircle(c, x, y, k % 7 ? 1.4 : 2.2);
    }
    drawDriftingClouds(c, L, R, Math.max(box.top, -40) + 40, t, { count: 3, band: 60, tone: '#f6b9a6', size: 0.8 });
    // the granite ridges round the cirque, in the evening light
    drawCrest(c, L, R, 300, 170, { seed: 41, snow: true, step: 170, lit: '#a58aa6', shade: '#6d607f' });
    drawHaze(c, L, R, 200, 300, '230,170,170');
    drawCrest(c, L, R, 340, 90, { seed: 43, step: 140, lit: '#6f7f74', shade: '#55665c' });
    // the meadow of the cirque, darkening
    drawMeadow(c, L, R, x => 330 + 4 * Math.sin(x / 80), { colours: ['#7fa06a', '#5f8a55', '#3f6a40'], bottom: B });
    // the lake, on the left: the sunset's colours in it, little ripples
    const lake = c.createLinearGradient(0, 312, 0, 408);
    lake.addColorStop(0, '#e6a28f');
    lake.addColorStop(0.4, '#6f6f9f');
    lake.addColorStop(1, '#2f4f7f');
    c.fillStyle = '#7d7a6e';
    c.beginPath();
    c.ellipse(60, 362, 240, 54, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = lake;
    c.beginPath();
    c.ellipse(60, 360, 230, 48, 0, 0, Math.PI * 2);
    c.fill();
    drawSparkles(c, 60, 360, 180, 30, t, 10);
    // the dry stream bed, from the slope down to the lake: pebbles and sand
    c.fillStyle = '#a49a86';
    c.beginPath();
    c.moveTo(430, 330);
    c.quadraticCurveTo(380, 420, 410, 520);
    c.lineTo(350, 520);
    c.quadraticCurveTo(330, 420, 395, 330);
    c.closePath();
    c.fill();
    for (let i = 0; i < 22; i++) {
      c.fillStyle = i % 2 ? '#c9c0ac' : '#8e8576';
      c.beginPath();
      c.ellipse(368 + ((i * 37) % 44), 340 + i * 8, 6, 4, i, 0, Math.PI * 2);
      c.fill();
    }
    // the knoll, on the right: a round grassy hill rising out of the meadow,
    // lit on its left by the sunset, in shadow on its right, its foot
    // spreading into the meadow (no edge), a light rim and tufts on its top
    const KNOLL = [
      [[620, GROUND + 40], [760, GROUND + 38], [770, 296], [880, 294]],
      [[880, 294], [990, 296], [1000, GROUND + 38], [1140, GROUND + 40]],
    ];
    /** A point of the knoll's outline: u from 0 (left foot) to 2 (right foot). @param {number} u */
    const knollAt = u => {
      const [p0, p1, p2, p3] = KNOLL[Math.min(1, Math.floor(u))];
      const k = u - Math.min(1, Math.floor(u));
      const m = 1 - k;
      return {
        x: m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0],
        y: m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1],
      };
    };
    const knollPath = () => {
      c.beginPath();
      c.moveTo(KNOLL[0][0][0], KNOLL[0][0][1]);
      for (const [, p1, p2, p3] of KNOLL) c.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      c.closePath();
    };
    const flank = c.createLinearGradient(780, 0, 1000, 0);
    flank.addColorStop(0, '#a9c98a');
    flank.addColorStop(0.45, '#7fa868');
    flank.addColorStop(1, '#4a7446');
    c.fillStyle = flank;
    knollPath();
    c.fill();
    c.save();
    knollPath();
    c.clip();
    // the shadow of its round on the right, soft, and the warm light on its top
    const shade = c.createRadialGradient(1010, 400, 10, 1010, 400, 150);
    shade.addColorStop(0, 'rgba(30,55,40,0.35)');
    shade.addColorStop(1, 'rgba(30,55,40,0)');
    c.fillStyle = shade;
    c.fillRect(840, 250, 320, 260);
    const glowTop = c.createRadialGradient(850, 315, 5, 850, 315, 90);
    glowTop.addColorStop(0, 'rgba(255,205,165,0.3)');
    glowTop.addColorStop(1, 'rgba(255,205,165,0)');
    c.fillStyle = glowTop;
    c.fillRect(760, 250, 180, 140);
    // its foot melting into the meadow (the meadow's own green there)
    const foot = c.createLinearGradient(0, GROUND - 40, 0, GROUND + 40);
    foot.addColorStop(0, 'rgba(92,135,82,0)');
    foot.addColorStop(1, 'rgba(92,135,82,1)');
    c.fillStyle = foot;
    c.fillRect(600, GROUND - 40, 560, 82);
    c.restore();
    // the light rim along its top, against the meadow behind
    c.strokeStyle = 'rgba(220,240,180,0.75)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    for (let u = 0.62; u <= 1.32; u += 0.02) {
      const q = knollAt(u);
      if (u === 0.62) c.moveTo(q.x, q.y);
      else c.lineTo(q.x, q.y);
    }
    c.stroke();
    // tufts of grass standing on its top
    c.strokeStyle = '#3f6a40';
    c.lineWidth = 2.5;
    for (let k = 0; k < 9; k++) {
      const q = knollAt(0.66 + k * 0.08);
      const sway = Math.sin(t * 1.6 + k) * 2;
      c.beginPath();
      for (const a of [-0.5, 0, 0.5]) {
        c.moveTo(q.x, q.y + 2);
        c.lineTo(q.x + a * 10 + sway, q.y - 10 - (k % 3) * 3);
      }
      c.stroke();
    }
    drawStone(c, 832, 360, 34, 22, { tone: 'granite' });
    drawStone(c, 938, 380, 26, 16, { tone: 'granite' });
    // tufts and flowers over the meadow, closing in the dusk
    drawMeadowLife(c, L, R, 340, B, t, { count: 50, flowers: 4, keep: (x, y) => Math.abs(x - 390) > 60 && (x - 60) ** 2 / 250 ** 2 + (y - 360) ** 2 / 60 ** 2 > 1 && Math.abs(x - TENT.x) > 150 && (x - 880) ** 2 / 180 ** 2 + (y - GROUND) ** 2 / 160 ** 2 > 1 });
    // the places to choose, ringed
    if (this.stage === 'place') {
      for (const q of PLACES) {
        const shake = this.wrongPlace === q.id && this.wrongT < 0.45 ? Math.sin(this.wrongT * 40) * 6 : 0;
        c.strokeStyle = this.tried.has(q.id) ? 'rgba(229,57,53,0.75)' : `rgba(255,207,63,${0.6 + 0.4 * Math.sin(this.time * 5)})`;
        c.lineWidth = 8;
        c.setLineDash([16, 9]);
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
      drawStone(c, 250, GROUND + 72, 150, 46, { tone: 'granite', moss: true });
      fillRoundRect(c, bx - 22, GROUND + 70 - 34 * this.bag - 44, 44, 48, 12, '#d1342f');
    }
    // Bubu (asleep in the tent at night) and Bujor
    if (this.stage !== 'night' || this.dark < 0.5) drawBubu(c, 690, GROUND + 75, 110, 0);
    c.save();
    c.translate(838, GROUND + 112);
    // (true to Bubu, as on the trail: Bujor at full size by Bubu at 150)
    c.scale(-110 / 150, 110 / 150);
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
      c.save();
      c.globalAlpha *= this.dark;
      drawNightSky(c, L, R, box.top, 200, 860, 90, this.time);
      c.restore();
      const t = this.stageT;
      if (t > 2.4) {
        const leaving = t > 5.6;
        const x = leaving ? 880 + (t - 5.6) * 120 : Math.max(880, 1060 - (t - 2.4) * 90);
        c.save();
        c.globalAlpha = 0.85;
        c.translate(x, 330);
        if (leaving) c.scale(-1, 1);
        drawAnimal(c, 'bear', 0, 0, 110, t, t < 4.2 || leaving);
        c.restore();
      }
      // the food bag, on its boulder far from the tent, named through the dark
      // (no ring: the child has just watched it carried there)
      c.fillStyle = '#ffe9a8';
      c.font = `800 ${Math.max(24, this.px(13))}px "Baloo 2", system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('sacul cu mâncare', 250, GROUND - 70);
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
    const r = this.rise;
    // its shadow on the grass
    c.fillStyle = 'rgba(20,30,20,0.3)';
    c.beginPath();
    c.ellipse(x + 10, y + 12, w * 0.6, 14, 0, 0, Math.PI * 2);
    c.fill();
    // the guy ropes, from the pegs to the fly
    if (r > 0.5) {
      c.strokeStyle = 'rgba(240,240,230,0.8)';
      c.lineWidth = 2;
      c.beginPath();
      for (const [dx, dy] of [PEGS[0], PEGS[3]]) {
        c.moveTo(x + dx, y + dy - 8);
        c.lineTo(x + Math.sign(dx) * (w / 2 - 30 * r), y - h * 0.6);
      }
      c.stroke();
    }
    // the fly: orange, lit on the left, in shade on the right, its seams
    const fly = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    fly.addColorStop(0, '#f39a4a');
    fly.addColorStop(0.5, '#e07a2e');
    fly.addColorStop(1, '#a8521c');
    c.fillStyle = fly;
    c.beginPath();
    c.moveTo(x - w / 2, y + 10);
    c.quadraticCurveTo(x - w / 2 + 10 * r, y - h * 0.5, x, y - h);
    c.quadraticCurveTo(x + w / 2 - 10 * r, y - h * 0.5, x + w / 2, y + 10);
    c.closePath();
    c.fill();
    if (r > 0.2) {
      c.strokeStyle = 'rgba(90,40,10,0.35)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y - h);
      c.quadraticCurveTo(x - w * 0.22, y - h * 0.4, x - w * 0.3, y + 10);
      c.moveTo(x, y - h);
      c.quadraticCurveTo(x + w * 0.22, y - h * 0.4, x + w * 0.3, y + 10);
      c.stroke();
    }
    if (r > 0.5) {
      // the door, open, its zip and the dark inside
      c.fillStyle = '#3a1e0e';
      c.beginPath();
      c.moveTo(x - 40, y + 10);
      c.quadraticCurveTo(x - 6, y - h * 0.4, x, y - h * 0.75);
      c.quadraticCurveTo(x + 6, y - h * 0.4, x + 40, y + 10);
      c.closePath();
      c.fill();
      c.strokeStyle = '#f2c230';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(x, y - h * 0.75);
      c.lineTo(x, y - h * 0.62);
      c.stroke();
      // the pole's tip at the top
      c.fillStyle = '#3a3a3a';
      fillCircle(c, x, y - h, 4);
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
    c.fillStyle = 'rgba(20,30,20,0.3)';
    c.beginPath();
    c.ellipse(x + 6, y + 2, 50, 9, 0, 0, Math.PI * 2);
    c.fill();
    const can = c.createLinearGradient(x - 30, 0, x + 30, 0);
    can.addColorStop(0, '#5a9bf0');
    can.addColorStop(0.45, '#2b6fd1');
    can.addColorStop(1, '#1a4a94');
    fillRoundRect(c, x - 30, y - 50, 60, 50, 12, /** @type {any} */ (can));
    fillRoundRect(c, x - 22, y - 36, 44, 16, 4, '#ffffff');
    c.fillStyle = '#d1342f';
    c.fillRect(x - 18, y - 31, 36, 6);
    c.fillStyle = '#9aa0a6';
    c.fillRect(x - 34, y - 58, 68, 8);
    c.strokeStyle = '#6a7076';
    c.lineWidth = 4;
    c.beginPath();
    for (const dx of [-30, 30]) {
      c.moveTo(x + dx, y - 58);
      c.lineTo(x + dx * 1.3, y - 70);
    }
    c.stroke();
    // the pot stands high on the burner's three arms, so the flame is seen under it
    const potBottom = y - 140;
    c.strokeStyle = '#6a7076';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    for (const dx of [-34, 0, 34]) {
      c.moveTo(x + dx * 0.6, y - 58);
      c.lineTo(x + dx, potBottom + 2);
    }
    c.stroke();
    // the pot, steaming when it boils
    const pot = c.createLinearGradient(x - 46, 0, x + 46, 0);
    pot.addColorStop(0, '#b8bec4');
    pot.addColorStop(0.4, '#8d949b');
    pot.addColorStop(1, '#5c6268');
    fillRoundRect(c, x - 46, potBottom - 60, 92, 60, 10, /** @type {any} */ (pot));
    c.fillStyle = '#5c6268';
    c.fillRect(x - 52, potBottom - 64, 104, 10);
    c.strokeStyle = '#3a3f44';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, potBottom - 64, 40, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
    if (this.boil > 0.3) {
      c.strokeStyle = `rgba(255,255,255,${Math.min(0.8, this.boil)})`;
      c.lineWidth = 5;
      c.lineCap = 'round';
      for (const dx of [-20, 0, 20]) {
        const s = Math.sin(this.time * 4 + dx);
        c.beginPath();
        c.moveTo(x + dx, potBottom - 72);
        c.quadraticCurveTo(x + dx + 10 * s, potBottom - 97, x + dx, potBottom - 122);
        c.stroke();
      }
    }
    // the flame, in front: from the burner up to the bottom of the pot; too big,
    // it spills out round the pot and licks up its sides
    if (this.stage === 'cook') {
      const f = this.flame / FLAME_MAX;
      const flick = Math.sin(this.time * 20) * 3;
      const fw = 12 + 50 * f;
      const fh = Math.min(y - 62 - potBottom, 20 + 70 * f) + flick;
      const base = y - 60;
      for (const [w, h, colour] of [[fw, fh, '#4fa3ff'], [fw * 0.55, fh * 0.75, this.flame > GREEN[1] ? '#ffb347' : '#b9dcff']]) {
        c.fillStyle = colour;
        c.beginPath();
        c.moveTo(x - w * 0.35, base);
        c.quadraticCurveTo(x - w, base - h * 0.6, x - w * 0.8, base - h);
        c.lineTo(x + w * 0.8, base - h);
        c.quadraticCurveTo(x + w, base - h * 0.6, x + w * 0.35, base);
        c.closePath();
        c.fill();
      }
      const spill = fw - 46;
      if (spill > 0) {
        for (const side of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const tx = x + side * (40 + k * 10);
            const th = spill * (1.6 - k * 0.5) + flick * 2;
            c.fillStyle = k ? '#ffd43b' : '#ff8c1a';
            c.beginPath();
            c.moveTo(tx - side * 8, potBottom + 4);
            c.quadraticCurveTo(tx + side * 16, potBottom - th * 0.5, tx + side * 4, potBottom - th);
            c.quadraticCurveTo(tx - side * 2, potBottom - th * 0.5, tx - side * 14, potBottom + 4);
            c.closePath();
            c.fill();
          }
        }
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
    // where the flame is now: a white frame round its cell (no arrow)
    c.strokeStyle = '#ffffff';
    c.lineWidth = 5;
    c.strokeRect(gx - 4, gy + gh - this.flame * cell - 1, 44, cell + 2);
    // what the colours mean, written beside them
    c.font = `800 ${Math.max(18, this.px(14))}px "Baloo 2", system-ui, sans-serif`;
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const [label, l, colour] of [['prea mare', 5.5, '#ffd9d6'], ['bine', 2.5, '#d8ffe4'], ['prea mică', 1, '#fff3c4']]) {
      const ly = gy + gh - l * cell + cell / 2;
      c.strokeStyle = 'rgba(20,30,20,0.75)';
      c.lineWidth = 5;
      c.strokeText(label, gx - 10, ly);
      c.fillStyle = colour;
      c.fillText(label, gx - 10, ly);
    }
    if (this.boil > 0) {
      fillRoundRect(c, x - 46, y + 10, 92, 12, 6, 'rgba(0,0,0,0.3)');
      fillRoundRect(c, x - 46, y + 10, 92 * this.boil, 12, 6, '#ffd23f');
    }
  }
}
