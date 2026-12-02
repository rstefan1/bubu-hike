/**
 * @file The screens around the chapters of a hike: the shared ones (menu
 * with the chapter cards, end of a chapter, finale), with the words of a
 * hike instead of a train journey, and an introduction that may end with
 * one of several buttons (the hike with the child: "with the girl" or
 * "with the boy"), each marked with `data-start`.
 */

import { ChapterScreens } from '../../../shared/js/ui/chapter-screens.js';

/** The shared campaign's labels, in the words of a hike. */
const LABELS = {
  'Începe călătoria': 'Pornește la drum',
  'Continuă călătoria': 'Continuă drumeția',
  'Călătorește din nou': 'Mergi din nou',
};

export class HikeScreens extends ChapterScreens {
  /** @param {import('../../../shared/js/ui/chapter-screens.js').MenuModel} model */
  menu(model) {
    const choice = super.menu({ ...model, primaryLabel: LABELS[/** @type {keyof typeof LABELS} */ (model.primaryLabel)] ?? model.primaryLabel });
    // (the shared menu has just written its texts: they are changed before they are seen)
    const primary = byId('btnContinue');
    primary.textContent = primary.textContent.replace('🚂', '🥾');
    for (const badge of byId('chapterList').querySelectorAll('.chapter-card__badge')) {
      badge.textContent = badge.textContent.replace('🚂', '🥾');
    }
    return choice;
  }

  /** Bubu introduces herself; any of the intro's `data-start` buttons closes it. */
  intro() {
    const overlay = byId('intro');
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    return new Promise(resolve => {
      const buttons = [...overlay.querySelectorAll('[data-start]')];
      const start = () => {
        for (const b of buttons) b.removeEventListener('click', start);
        overlay.classList.remove('is-visible');
        setTimeout(() => { overlay.hidden = true; }, 350);
        resolve(undefined);
      };
      for (const b of buttons) b.addEventListener('click', start);
    });
  }

  /**
   * @param {number} [stars]
   * @param {number} [max]
   */
  finale(stars, max) {
    const done = super.finale(stars, max);
    const line = byId('finaleStars');
    line.textContent = line.textContent.replace('în toată călătoria', 'pe toată drumeția');
    return done;
  }
}

/**
 * @param {string} id
 * @returns {HTMLElement}
 */
function byId(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node;
}
