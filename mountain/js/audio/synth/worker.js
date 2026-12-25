/**
 * @file Makes the sounds away from the page, so the hike never stutters
 * while a sound is being worked out.
 */

import { make } from './recipes.js';

self.onmessage = ({ data: id }) => {
  let samples = null;
  try {
    samples = make(id);
  } catch (error) {
    console.error(id, error);
  }
  /** @type {any} */ (self).postMessage({ id, samples }, samples ? [samples.buffer] : []);
};
