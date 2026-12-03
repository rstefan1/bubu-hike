/**
 * @file Mixing things in a new order: the answers of a mission, the
 * places where the right thing stands, the order of the questions. A
 * child who plays a hike again must look and think again, not remember
 * where the right answer was last time.
 */

/**
 * Shuffles a copy of a list.
 * @template T
 * @param {readonly T[]} list
 * @returns {T[]}
 */
export function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
