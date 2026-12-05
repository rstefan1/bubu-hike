/**
 * @file The two chapters of the Ceahlău spring hike: the climb to the hut,
 * then the night there and the summit at sunrise.
 */

/** @type {import('../../shared/js/game/chapters.js').ChapterData[]} */
export const CEAHLAU_CHAPTERS = [
  {
    id: 'spre-dochia',
    title: 'Sus, la Cabana Dochia',
    from: 'durau',
    to: 'dochia',
    teaser: 'Din Durău, prin pădurea de fag care înverzește, pe lângă Cascada Duruitoarea, până la cabana de sub vârf.',
  },
  {
    id: 'rasarit',
    title: 'Răsărit pe Toaca',
    from: 'dochia',
    to: 'toaca',
    teaser: 'O noapte la cabană, apoi pe întuneric spre Panaghia și pe scări până pe Vârful Toaca, când răsare soarele.',
  },
];
