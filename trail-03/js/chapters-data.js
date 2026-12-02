/**
 * @file The three chapters of the Retezat hike: the climb to the lakes, the
 * evening and the night at the tent, the summit at sunrise.
 */

/** @type {import('../../shared/js/game/chapters.js').ChapterData[]} */
export const RETEZAT_CHAPTERS = [
  {
    id: 'spre-lacuri',
    title: 'Spre lacurile Retezatului',
    from: 'poiana-pelegii',
    to: 'lacul-bucura',
    teaser: 'Cu Bujor, din Poiana Pelegii, pe lângă Lacul Lia, până la Lacul Bucura.',
  },
  {
    id: 'noaptea',
    title: 'Noaptea la cort',
    from: 'lacul-bucura',
    to: 'tabara',
    teaser: 'Seara pe malul lacurilor și noaptea sub cerul plin de stele.',
  },
  {
    id: 'rasarit',
    title: 'Răsărit pe Peleaga',
    from: 'tabara',
    to: 'peleaga',
    teaser: 'Pe întuneric spre creastă și răsăritul soarelui pe cel mai înalt vârf al Retezatului.',
  },
];
