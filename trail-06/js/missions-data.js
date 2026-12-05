/**
 * @file The missions of the Ceahlău spring hike: one at every stop and one
 * on every stretch of the trail, each with a mechanic of its own (the plan
 * is kept with the user). Bubu goes on her own.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const CEAHLAU_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.03, to: 0.92, type: 'birdsong',
      config: {
        id: 'ceahlau-pasari',
        title: 'Cine cântă în pădure?',
        text: 'Primăvara, pădurea e plină de cântece: unele păsări s-au întors din țările calde, altele au stat aici toată iarna. Fiecare cântă altfel. Ascultă pasărea ascunsă printre frunze și spune cine este.',
        fact: 'Păsările cântă cel mai mult dimineața devreme, primăvara: așa își anunță locul și își cheamă perechea. Unele, ca privighetoarea, cântă și noaptea.',
      },
    },
  ],
  stations: {
    durau: {
      type: 'contour',
      config: {
        id: 'ceahlau-macheta',
        title: 'Macheta muntelui',
        text: 'La centrul de vizitare al parcului, pe o masă, e macheta Ceahlăului. Liniile de pe ea se numesc curbe de nivel: fiecare unește locurile aflate la aceeași înălțime. Citește-le, ca să știi cum urcă poteca. Pe drum, caută semnele primăverii: când vezi lângă potecă o floare, un fluture sau un mugur care strălucește, atinge-l!',
        fact: 'Pe hărțile de munte, între două curbe de nivel sunt de obicei 50 sau 100 de metri de urcat. Drumeții se uită la ele înainte de plecare, ca să știe unde e greu și cât le ia drumul.',
      },
    },
  },
};
