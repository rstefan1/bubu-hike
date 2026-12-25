/**
 * @file Every sound of the hikes by its name. A name is the name of a
 * recipe, then which version of it ("step-snow:2"), or the note of an
 * instrument ("guitar:64").
 */

import { level, random } from './dsp.js';
import { EFFECTS } from './effects.js';
import { INSTRUMENTS } from './instruments.js';
import { NATURE } from './nature.js';

const SOUNDS = { ...EFFECTS, ...NATURE };

/** How many versions there are of the sounds heard again and again. @type {Record<string, number>} */
const VERSIONS = { bark: 2, dig: 3, brush: 3, stone: 3, sheep: 2, robin: 3, blackbird: 3, twig: 2, scrape: 2, 'flock-bells': 2, murmur: 3 };

/** @param {string} name */
export const versions = name => name.startsWith('step-') ? 4 : VERSIONS[name] ?? 1;

/** The names of all the sounds that are not notes. */
export const NAMES = Object.keys(SOUNDS);

/**
 * Makes one sound.
 * @param {string} id  see above
 * @returns {Float32Array}
 */
export function make(id) {
  const [name, n = '0'] = id.split(':');
  if (INSTRUMENTS[name]) return INSTRUMENTS[name](Number(n));
  let seed = 17 + Number(n) * 101;
  for (const c of name) seed = Math.imul(seed, 31) + c.charCodeAt(0) | 0;
  const loop = name.startsWith('loop-');
  return level(SOUNDS[name](random(seed)), loop ? 0.1 : 0.16, loop);
}
