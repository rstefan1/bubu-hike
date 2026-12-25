/**
 * @file The music of the hikes: one tune for every mountain and one for the
 * night. All of them were written for this game.
 *
 * A tune has two parts, A and B, of eight bars each. A bar is written as
 * notes with their length in eighths ("G4.2" is a quarter, "-.2" a rest of
 * the same length), and has the chord that the guitar plays under it; two
 * chords share a bar evenly. How a tune is played, and by whom, is decided
 * by the band (band.js).
 */

/**
 * @typedef {object} Song
 * @property {number} tempo      eighths in a minute
 * @property {number} bar        eighths in a bar
 * @property {'roll' | 'walk' | 'waltz' | 'slow'} style  how the guitar plays
 * @property {number} home       MIDI note of the little fanfares that go with it
 * @property {number[]} scale    the notes of its key, for the flute's ornaments (0 = C)
 * @property {[string, string]} leads  who plays the tune, in turns
 * @property {boolean} [drum]    a hand drum and a shaker keep time
 * @property {Record<'A' | 'B', {tune: string, chords: string}>} parts
 */

const C = [0, 2, 4, 5, 7, 9, 11], G = [0, 2, 4, 6, 7, 9, 11], D = [1, 2, 4, 6, 7, 9, 11], F = [0, 2, 4, 5, 7, 9, 10];

/** @type {Record<string, Song>} */
export const SONGS = {
  /** Apuseni: Lică's invitation, light on its feet. */
  meadow: {
    tempo: 208, bar: 6, style: 'roll', home: 67, scale: G, leads: ['flute', 'kalimba'], drum: true,
    parts: {
      A: {
        chords: 'G | Em | C | D | G | Em | C D | G',
        tune: `D5.2 B4.1 G4.2 B4.1 | E5.2 B4.1 G4.3 | C5.1 D5.1 E5.1 G5.2 E5.1 | D5.3 A4.3 |
          D5.2 B4.1 G4.2 B4.1 | E5.2 G5.1 B5.2 A5.1 | G5.2 E5.1 D5.1 E5.1 F#5.1 | G5.5 -.1`,
      },
      B: {
        chords: 'C | G | Am | Em | C | G | Am | D',
        tune: `E5.2 G5.1 E5.2 C5.1 | D5.2 G5.1 D5.2 B4.1 | C5.2 E5.1 C5.2 A4.1 | B4.3 G4.3 |
          E5.1 F#5.1 G5.1 A5.2 G5.1 | B5.2 G5.1 D5.3 | C5.1 D5.1 E5.1 A4.2 C5.1 | D5.5 -.1`,
      },
    },
  },
  /** Parâng: wide steps along the crest, with the raised fourth of the shepherds' tunes. */
  crest: {
    tempo: 172, bar: 8, style: 'walk', home: 62, scale: D, leads: ['flute', 'flute'],
    parts: {
      A: {
        chords: 'D | E | G | D | Bm | E | G A | D',
        tune: `A4.2 D5.2 F#5.3 E5.1 | E5.2 G#5.1 F#5.1 E5.4 | D5.2 B4.2 G5.3 F#5.1 | F#5.6 -.2 |
          B5.3 A5.1 F#5.2 D5.2 | E5.3 F#5.1 G#5.2 E5.2 | D5.2 G5.2 E5.2 C#5.2 | D5.6 -.2`,
      },
      B: {
        chords: 'G | D | Em | Bm | G | D | Em | A',
        tune: `B5.4 A5.2 G5.2 | A5.4 F#5.2 D5.2 | G5.3 F#5.1 E5.2 B4.2 | D5.6 -.2 |
          B4.1 D5.1 G5.2 B5.4 | A5.3 G5.1 F#5.2 A5.2 | G5.2 E5.2 B4.2 E5.2 | C#5.4 E5.4`,
      },
    },
  },
  /** Retezat: Bujor trots ahead and looks back. */
  dog: {
    tempo: 208, bar: 8, style: 'walk', home: 60, scale: C, leads: ['kalimba', 'flute'], drum: true,
    parts: {
      A: {
        chords: 'C | F | C | G | C | F | G | C',
        tune: `G4.1 C5.1 E5.2 G5.1 E5.1 C5.2 | A5.2 A5.1 F5.1 A5.4 | G5.2 E5.1 C5.1 E5.2 G5.2 | D5.6 -.2 |
          G4.1 C5.1 E5.2 G5.1 E5.1 C5.2 | A5.2 C6.1 A5.1 F5.4 | G5.1 F5.1 E5.1 D5.1 B4.2 D5.2 | C5.6 -.2`,
      },
      B: {
        chords: 'Am | Em | F | C | Dm | Am | D | G',
        tune: `C5.2 E5.2 A5.3 G5.1 | G5.2 E5.2 B4.4 | A4.1 C5.1 F5.2 A5.2 F5.2 | E5.2 G5.2 C5.4 |
          D5.1 E5.1 F5.2 A5.2 F5.2 | E5.2 C5.2 A4.4 | D5.1 E5.1 F#5.2 A5.2 F#5.2 | G5.6 -.2`,
      },
    },
  },
  /** Cheile Nerei: a waltz for falling leaves. */
  leaves: {
    tempo: 196, bar: 6, style: 'waltz', home: 60, scale: C, leads: ['flute', 'kalimba'],
    parts: {
      A: {
        chords: 'Am | Em | F | C | Dm | Am | E | Am',
        tune: `A4.2 C5.2 E5.2 | G5.3 F#5.1 E5.2 | F5.2 A5.2 C5.2 | E5.4 -.2 |
          D5.1 E5.1 F5.2 A5.2 | E5.2 C5.2 A4.2 | B4.2 G#4.2 B4.2 | A4.5 -.1`,
      },
      B: {
        chords: 'F | C | G | Am | F | C | Dm | E',
        tune: `A5.3 G5.1 F5.2 | G5.3 E5.1 C5.2 | D5.2 G5.2 B5.2 | A5.4 E5.2 |
          F5.1 G5.1 A5.2 C6.2 | G5.2 E5.2 G5.2 | F5.2 D5.2 A4.2 | B4.2 E5.2 G#4.2`,
      },
    },
  },
  /** Bucegi: small bells over the white plateau. */
  snow: {
    tempo: 150, bar: 8, style: 'slow', home: 67, scale: G, leads: ['bells', 'flute'],
    parts: {
      A: {
        chords: 'Em | C | G | D | Em | C | D | Em',
        tune: `B4.4 E5.2 G5.2 | G5.3 F#5.1 E5.4 | D5.4 G5.2 B5.2 | A5.6 -.2 |
          B5.4 G5.2 E5.2 | E5.3 D5.1 C5.4 | D5.2 F#5.2 A5.2 F#5.2 | E5.7 -.1`,
      },
      B: {
        chords: 'C | G | Am | Em | C | G | Am | B',
        tune: `C5.2 E5.2 G5.4 | B5.4 D5.4 | C5.2 E5.2 A5.4 | G5.4 B4.4 |
          E5.2 G5.2 C6.4 | B5.4 G5.4 | A5.2 G5.2 E5.2 C5.2 | B4.4 D#5.4`,
      },
    },
  },
  /** Ceahlău: a round dance for the first buds. */
  buds: {
    tempo: 224, bar: 8, style: 'walk', home: 65, scale: F, leads: ['flute', 'kalimba'], drum: true,
    parts: {
      A: {
        chords: 'F | F | Bb | C | F | Dm | Gm C | F',
        tune: `C5.1 F5.1 A5.1 F5.1 C6.2 A5.2 | A5.1 G5.1 F5.1 G5.1 A5.4 | Bb5.1 A5.1 G5.1 F5.1 D5.2 F5.2 | G5.4 C5.4 |
          C5.1 F5.1 A5.1 F5.1 C6.2 A5.2 | D6.1 C6.1 A5.1 F5.1 A5.4 | Bb5.1 A5.1 G5.2 E5.1 F5.1 G5.2 | F5.6 -.2`,
      },
      B: {
        chords: 'Bb | F | Gm | Dm | Bb | F | G | C',
        tune: `D6.3 C6.1 Bb5.2 F5.2 | C6.3 Bb5.1 A5.2 F5.2 | Bb5.3 A5.1 G5.2 D5.2 | F5.4 A5.4 |
          D5.1 F5.1 Bb5.2 D6.4 | C6.1 Bb5.1 A5.2 F5.4 | G5.1 A5.1 B5.2 D6.2 B5.2 | C6.6 -.2`,
      },
    },
  },
  /** Any night on the mountain: a lullaby under the stars. */
  stars: {
    tempo: 126, bar: 6, style: 'slow', home: 60, scale: C, leads: ['kalimba', 'bells'],
    parts: {
      A: {
        chords: 'C | Am | F | G | C | Em | F G | C',
        tune: `E5.4 G5.2 | E5.2 C5.4 | A4.2 C5.2 F5.2 | D5.6 |
          E5.4 G5.2 | B5.2 G5.4 | A5.2 F5.1 D5.1 B4.2 | C5.5 -.1`,
      },
      B: {
        chords: 'F | C | Dm | Am | F | C | Dm | G',
        tune: `A5.4 F5.2 | G5.4 E5.2 | F5.2 E5.2 D5.2 | E5.2 C5.4 |
          A4.2 C5.2 F5.2 | E5.2 G5.4 | F5.2 A5.2 F5.2 | D5.5 -.1`,
      },
    },
  },
};

const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (/** @type {string} */ name) => STEPS[/** @type {keyof typeof STEPS} */ (name[0])] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);

/** MIDI number of a note like "F#5". @param {string} name */
export const midiOf = name => pitch(name) + 12 * (Number(name.at(-1)) + 1);

/**
 * The bars of a part, each with its notes and its chords.
 * @param {Song} song
 * @param {'A' | 'B'} part
 * @returns {Array<{notes: Array<{at: number, length: number, midi: number}>, chords: Array<{root: number, third: number}>}>}
 */
export function barsOf(song, part) {
  const { tune, chords } = song.parts[part];
  const names = chords.split('|').map(bar => bar.trim().split(/\s+/));
  return tune.split('|').map((bar, i) => {
    const notes = [];
    let at = 0;
    for (const word of bar.trim().split(/\s+/)) {
      const [name, length] = word.split('.');
      if (name !== '-') notes.push({ at, length: Number(length), midi: midiOf(name) });
      at += Number(length);
    }
    if (at !== song.bar) throw new Error(`Bar ${i + 1} of part ${part} has ${at} eighths, not ${song.bar}`);
    return { notes, chords: names[i].map(name => ({ root: pitch(name), third: name.endsWith('m') ? 3 : 4 })) };
  });
}
