/**
 * @file The missions of the Parâng hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Bubu walks on her own, with her hat and backpack,
 * along the crest and down to the glacial lakes.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const PARANG_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.05, to: 0.94, type: 'fog',
      config: {
        id: 'parang-ceata',
        title: 'Ceața',
        text: 'Un nor s-a lăsat pe creastă și ceața ascunde poteca. Atinge stâlpul cu banda roșie a marcajului, ca Bubu să nu se rătăcească.',
        poles: 4,
        fact: 'Pe crestele golașe, unde nu sunt copaci, marcajul e pictat pe stâlpi înalți și pe pietre. Pe ceață mergi doar până vezi următorul semn. Dacă nu-l mai vezi, te întorci la ultimul.',
      },
    },
  ],
  stations: {
    'parangul-mic': {
      type: 'boots',
      config: {
        id: 'parang-bocancii',
        title: 'Bocancii',
        text: 'Înainte de creastă, Bubu își leagă bine bocancii. Trece șiretul încrucișat, din gaură în gaură, până sus.',
        rows: 5,
        fact: 'Bocancii de munte țin glezna strânsă și au talpa groasă, cu crestături, ca să nu aluneci pe pietre. Legați bine, nu lasă piciorul să alunece în față la coborâre.',
      },
    },
    telescaun: {
      type: 'chairlift',
      config: {
        id: 'parang-telescaun',
        title: 'Urcarea pe telescaun',
        text: 'Bubu urcă spre creastă cu telescaunul. Ajut-o să urce în siguranță, pas cu pas. Nu te grăbi: scaunul o așteaptă.',
        fact: 'Pe telescaun stai cu spatele lipit de spătar și cobori bara de siguranță imediat ce te-ai așezat. O ridici abia când ajungi la stația de sus.',
      },
    },
  },
};
