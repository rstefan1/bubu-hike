/**
 * @file The heads-up display of a hike: the shared HUD (clock, progress
 * line with Bubu, stars), with the words of a hike instead of a train's
 * ("Următorul popas" instead of "Următoarea gară").
 */

import { Hud } from '../../../shared/js/ui/hud.js';

export class HikeHud extends Hud {
  /** @param {import('../../../shared/js/journey/journey.js').Journey} j */
  update(j) {
    const before = this.lastNext;
    super.update(j);
    if (this.lastNext === before) return;
    const name = j.state === 'running' ? j.nextStation.short : j.station.short;
    this.el.next.innerHTML = j.state === 'running'
      ? `Următorul popas: <b>${escapeHtml(name)}</b>`
      : `Popas: <b>${escapeHtml(name)}</b>`;
  }
}

/** @param {string} text */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
}
