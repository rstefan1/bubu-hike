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
    {
      segment: 1, from: 0.05, to: 0.94, type: 'herbarium',
      config: {
        id: 'parang-smirdar',
        title: 'Smirdarul',
        text: 'Pe creastă înfloresc flori de munte. Fotografiază-le pentru ierbarul lui Bubu: atinge fiecare floare.',
        flowers: [
          { kind: 'smirdar', name: 'Smirdarul', says: 'Un tufiș mic, cu flori roz-roșii. Vara, smirdarul colorează pantele Parângului.' },
          { kind: 'gentian', name: 'Ghințura', says: 'Are flori albastre ca niște pâlnii. Crește pe pajiștile înalte.' },
          { kind: 'bellflower', name: 'Clopoțelul', says: 'Florile lui mov atârnă ca niște clopoței.' },
          { kind: 'arnica', name: 'Arnica', says: 'O floare galbenă de munte, din care se fac alifii pentru vânătăi.' },
        ],
        fact: 'Smirdarul este un arbust mic care crește numai la munte, sus, deasupra pădurilor. Florile de munte sunt ocrotite: le fotografiem, dar nu le culegem.',
      },
    },
    {
      segment: 2, from: 0.2, to: 0.9, type: 'windy-hat',
      config: {
        id: 'parang-palaria',
        title: 'Pălăria luată de vânt',
        text: 'Pe creasta golașă bate vântul tare. Ține-te bine de pălărie, Bubu!',
        fact: 'Pe creste vântul bate mult mai tare decât în vale, pentru că nu-l oprește nimic. Pălăriile de munte au un șnur pe care îl strângi sub bărbie, iar jnepenii cresc mici și deși, lipiți de pământ, ca să-i ferească vântul.',
      },
    },
  ],
  stations: {
    'parangu-mare': {
      type: 'peaks',
      config: {
        id: 'parang-cat-de-sus',
        title: 'Cât de sus suntem?',
        text: 'Bubu a urcat pe Parângu Mare, la 2519 m! Oare cât de sus e, față de cele mai înalte vârfuri din România? Pune fiecare nume pe muntele lui.',
        fact: 'Cele mai înalte trei vârfuri din România sunt în Munții Făgăraș: Moldoveanu (2544 m), Negoiu (2535 m) și Viștea Mare (2527 m). Imediat după ele vine Parângu Mare, cel mai înalt vârf din afara Făgărașului.',
      },
    },
    carja: {
      type: 'chamois',
      config: {
        id: 'parang-capra',
        title: 'Capra neagră',
        text: 'Pe stâncile de sub vârf stau capre negre. Nu ne apropiem, ca să nu le speriem: le căutăm de aici, cu lupa aparatului, și le fotografiem.',
        fact: 'Capra neagră sare din stâncă în stâncă fără să alunece: copitele ei au margini tari și o pernuță moale la mijloc. E ocrotită de lege, iar pe munte o privim doar de departe.',
      },
    },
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
