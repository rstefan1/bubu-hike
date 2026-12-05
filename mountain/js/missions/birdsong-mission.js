/**
 * @file Travel mission "Cine cântă în pădure?" (Durău → Cascada
 * Duruitoarea, through the beech forest in May): spring is when the birds
 * sing most, each with its own song, and a hiker learns to know them by
 * ear before seeing them. Four times a bird sings from a branch over the
 * trail, hidden in the new leaves; the hiker stops, the song plays (again
 * every few seconds) and is written on a note too (so it can be played
 * with the sound off), and the child picks the bird. Then it shows itself,
 * and Bubu says whether it came back from the south or stayed all winter:
 *
 *   the cuckoo        "cu-cu", it calls its own name; back from Africa in April;
 *   the woodpecker    no song: it drums on a dry branch; stays all winter;
 *   the great tit     "ți-ți-pu", like a bicycle pump; stays all winter;
 *   the chiffchaff    "țilp-țalp", two notes in turn; back from the south in March.
 *
 * Unlike "Marmotele" (where the sound told where to look), here the sound
 * tells which bird it is. A wrong pick is a gentle mistake with a hint.
 *
 * Configuration (besides id/title/text): fact, notBefore?, at?.
 */

import { playSound } from '../../../shared/js/audio/effects.js';
import { starsForMistakes } from '../../../shared/js/missions/mission.js';
import { chiffchaffSong, cuckooCall, greatTitSong } from '../audio/hike-sounds.js';
import { drawSongbird } from '../gfx/songbirds.js';
import { drawSpringBeech } from '../world/biomes/spring.js';
import { TrailStopsMission } from './kit/trail-stops.js';

/** The answers, always all four (in a new order each time). */
const BIRDS = ['Cucul', 'Ciocănitoarea', 'Pițigoiul', 'Pitulicea'];

/** The four singers, in the order met. */
const SINGERS = [
  {
    kind: /** @type {const} */ ('cuckoo'),
    song: '„Cu-cu! Cu-cu!”',
    right: 0,
    hint: 'Ascultă bine: pasărea asta își strigă singură numele.',
    yes: 'Cucul! S-a întors din Africa, în aprilie. Își lasă ouăle în cuiburile altor păsări.',
  },
  {
    kind: /** @type {const} */ ('woodpecker'),
    song: '„Trrrrrrr!” (lemn, nu cântec)',
    right: 1,
    hint: 'Nu e un cântec: sună ca un cioc care bate repede în lemn uscat.',
    yes: 'Ciocănitoarea! Nu pleacă iarna. Primăvara bate toba pe crengi uscate, ca să-și anunțe locul.',
  },
  {
    kind: /** @type {const} */ ('tit'),
    song: '„Ți-ți-pu! Ți-ți-pu!”',
    right: 2,
    hint: 'Cântecul lui sună ca o pompă de bicicletă: două note sus, una jos. E o pasăre mică, cu burta galbenă.',
    yes: 'Pițigoiul! A stat aici toată iarna și cântă printre primii, de cum se încălzește.',
  },
  {
    kind: /** @type {const} */ ('chiffchaff'),
    song: '„Țilp-țalp-țilp-țalp!”',
    right: 3,
    hint: 'Două note care se schimbă pe rând, ca un ceas. E pasărea mică pe care n-ai ales-o încă.',
    yes: 'Pitulicea! E mai mică decât o vrabie și s-a întors din sud în martie. În engleză se numește după cântec: chiff-chaff.',
  },
];
/** Seconds between two times the bird sings, while the child chooses. */
const AGAIN = 3.4;
/** How high over the trail the branch with the bird is (stage units). */
const PERCH = 175;

export class BirdsongMission extends TrailStopsMission {
  /**
   * @param {import('../../../shared/js/missions/mission.js').MissionContext} ctx
   * @param {import('../../../shared/js/missions/mission.js').MissionConfig} config
   */
  constructor(ctx, config) {
    super(ctx, config, { count: SINGERS.length, ahead: 300, minSpacing: 1100, closeUp: { left: -260, right: 320, top: -380, bottom: 150 } });
    this.icon = '🐦';
    this.endDelay = 1.6;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  makeSpot(spot) {
    spot.data.singer = SINGERS[spot.index];
    /** Seconds since the bird showed itself, or -1 while it is hidden. */
    spot.data.seen = -1;
    /** Seconds until it sings again. */
    spot.data.next = 0.4;
    /** Seconds since it last started singing (the leaves shake, the beak opens). */
    spot.data.sang = 9;
    return spot;
  }

  /** @param {import('./kit/trail-stops.js').Spot} spot */
  reach(spot) {
    this.offer(BIRDS, i => this.answer(spot, i));
    if (spot.index === 0) {
      this.ctx.hud.announce('Ascultă!', 'Pasărea se ascunde printre frunze. Ascultă-i cântecul (e scris și pe bilețel) și alege cine cântă.', this.config.title, 5);
    }
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot */
  sing(spot) {
    const x = this.screenX(spot.at);
    const pan = Math.max(-1, Math.min(1, (x - this.ctx.world.anchorX) / 800));
    const kind = spot.data.singer.kind;
    if (kind === 'cuckoo') cuckooCall(this.ctx.audio, pan);
    else if (kind === 'tit') greatTitSong(this.ctx.audio, pan);
    else if (kind === 'chiffchaff') chiffchaffSong(this.ctx.audio, pan);
    else playSound(this.ctx.audio, 'woodpecker');
    spot.data.sang = 0;
  }

  /** @private @param {import('./kit/trail-stops.js').Spot} spot @param {number} i */
  answer(spot, i) {
    if (spot.state !== 'here' || spot.data.seen >= 0) return;
    const st = spot.data.singer;
    if (i !== st.right) {
      this.mistakes += 1;
      this.wrongChoice(i);
      this.oops();
      this.ctx.hud.announce('Mai ascultă o dată', st.hint, this.config.title, 5);
      this.sing(spot);
      spot.data.next = AGAIN;
      return;
    }
    this.choices = null;
    spot.data.seen = 0;
    this.sing(spot);
    this.sound('success');
    this.ctx.hud.announce(BIRDS[st.right], st.yes, this.config.title, 4);
    this.later(() => this.done(spot), 2600);
  }

  /** @param {number} dt */
  tick(dt) {
    for (const s of this.spots) {
      s.data.sang += dt;
      if (s.data.seen >= 0) s.data.seen += dt;
      if (s.state === 'here' && s.data.seen < 0) {
        s.data.next -= dt;
        if (s.data.next <= 0) {
          this.sing(s);
          s.data.next = AGAIN;
        }
      }
    }
  }

  result() {
    return {
      stars: starsForMistakes(this.mistakes, 2, 0),
      text: this.mistakes === 0 ? 'Recunoști păsările după cântec!' : 'Acum știi cântecele a patru păsări din pădure!',
    };
  }

  /** @param {CanvasRenderingContext2D} c */
  drawOver(c) {
    const s = this.current;
    if (!s || s.state !== 'here' || !this.choices) return;
    const x = this.screenX(s.at);
    this.note(c, x + 60, this.groundY(x) - PERCH - 90, `Cântecul: ${s.data.singer.song}`);
  }

  /**
   * The young beech behind the trail and its low branch; the bird hidden
   * in the new leaves (they shake as it sings, a few rings of sound come
   * out), then perched in sight once found.
   * @param {CanvasRenderingContext2D} c
   * @param {import('./kit/trail-stops.js').Spot} spot
   * @param {number} x
   * @param {number} y
   */
  drawSpotBehind(c, spot, x, y) {
    const d = spot.data;
    const g = y - 12;
    const py = g - PERCH;
    const kind = d.singer.kind;
    if (kind === 'woodpecker') {
      // a dead trunk (the woodpecker drums on dry wood), the bird clinging to it
      c.fillStyle = '#8b7a66';
      c.fillRect(x + 40, g - 420, 34, 420);
      c.fillStyle = '#6f604f';
      c.fillRect(x + 62, g - 420, 12, 420);
      c.strokeStyle = '#8b7a66';
      c.lineWidth = 12;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + 57, g - 330);
      c.lineTo(x + 130, g - 390);
      c.stroke();
    } else {
      drawSpringBeech(c, x + 150, g + 4, 520, (spot.index * 0.37) % 1);
      // the low branch reaching over the trail
      c.strokeStyle = '#7d766b';
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + 150, g - 200);
      c.quadraticCurveTo(x + 60, py - 10, x - 60, py + 6);
      c.stroke();
    }
    const shake = d.sang < 1.2 && d.seen < 0 ? Math.sin(d.sang * 40) * 3 * (1 - d.sang / 1.2) : 0;
    const bx = kind === 'woodpecker' ? x + 40 : x;
    const by = kind === 'woodpecker' ? g - 300 : py;
    if (d.seen >= 0) {
      drawSongbird(c, kind, bx, by, 1.6, { facing: kind === 'woodpecker' ? -1 : 1, sing: d.sang < 1 ? Math.abs(Math.sin(d.sang * 14)) : 0 });
    }
    // the leaves in front of it, thinning out once it is found
    const hide = d.seen < 0 ? 1 : Math.max(0.25, 1 - d.seen * 1.5);
    c.save();
    c.globalAlpha *= hide;
    c.fillStyle = '#86c24e';
    c.strokeStyle = '#4c7426';
    c.lineWidth = 2;
    c.beginPath();
    for (const [dx, dy, r] of [[-30, -20, 34], [10, -40, 38], [40, -14, 30], [0, 6, 28], [-46, 10, 24]]) {
      c.moveTo(bx + dx + shake + r, by + dy);
      c.arc(bx + dx + shake, by + dy, r, 0, Math.PI * 2);
    }
    c.fill();
    c.stroke();
    c.fillStyle = '#a6dc6c';
    c.beginPath();
    for (const [dx, dy, r] of [[-20, -32, 14], [16, -54, 14], [44, -26, 11]]) {
      c.moveTo(bx + dx + shake + r, by + dy);
      c.arc(bx + dx + shake, by + dy, r, 0, Math.PI * 2);
    }
    c.fill();
    c.restore();
    // rings of sound while it sings, hidden
    if (d.seen < 0 && d.sang < 1.6) {
      c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - d.sang / 1.6)})`;
      c.lineWidth = 4;
      for (let k = 0; k < 3; k++) {
        const r = 50 + ((d.sang * 90 + k * 30) % 90);
        c.beginPath();
        c.arc(bx, by - 14, r, -0.7, 0.7);
        c.moveTo(bx - r * Math.cos(0.7), by - 14 - r * Math.sin(0.7));
        c.arc(bx, by - 14, r, Math.PI + 0.7, Math.PI - 0.7, true);
        c.stroke();
      }
    }
  }
}
