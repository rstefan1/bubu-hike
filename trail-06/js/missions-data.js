/**
 * @file The missions of the Ceahlău spring hike: one at every stop and one
 * on every stretch of the trail, each with a mechanic of its own (the plan
 * is kept with the user). Bubu goes on her own.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const CEAHLAU_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.03, to: 0.92, type: 'piano',
      config: {
        id: 'ceahlau-pian',
        title: 'Pianul din pădure',
        text: 'În pădure sunt pietre care cântă: cele mari sună gros, cele mici sună subțire. Ascultă cântecul fiecărei păsări, apoi sari pe pietre în aceeași ordine. Păsările vin cu tine și, la capăt, dați un concert!',
        fact: 'Păsările cântă cel mai mult dimineața devreme, primăvara: așa își anunță locul și își cheamă perechea. Unele, ca privighetoarea, cântă și noaptea.',
      },
    },
    {
      segment: 1, from: 0.03, to: 0.45, type: 'brook-stones',
      config: {
        id: 'ceahlau-parau',
        notBefore: 0.1,
        title: 'Pârâul fără pod',
        text: 'Primăvara, zăpada care se topește sus umflă pârâurile, și unele taie poteca acolo unde nu e pod. Bubu trece pe pietre, dar fără sărituri: fiecare piatră trebuie să fie la cel mult un pas de cea dinainte.',
        fact: 'Pe pietrele ude sau acoperite de mușchi alunecă cel mai ușor. Drumeții calcă pe pietrele mari și uscate, iar când pârâul e prea mare și repede, nu-l trec: așteaptă sau caută alt drum.',
      },
    },
    {
      segment: 1, from: 0.5, to: 0.95, type: 'calm-bear',
      config: {
        id: 'ceahlau-ursoaica',
        title: 'Ursoaica și puiul',
        text: 'Pe Ceahlău trăiesc urși. O ursoaică își apără puiul de orice, dar se liniștește dacă îi arăți că pleci. Stai pe loc, vorbește rar și calm, apoi dă-te înapoi încet. Bara de deasupra ei îți arată cât e de liniștită.',
        fact: 'Urșii aud și miros foarte bine și, de obicei, pleacă singuri când simt oameni. De aceea drumeții vorbesc între ei pe potecă, nu umblă singuri prin desiș și nu lasă niciodată resturi de mâncare.',
      },
    },
    {
      segment: 2, from: 0.05, to: 0.85, type: 'shadow-play',
      config: {
        id: 'ceahlau-umbre',
        title: 'Teatrul de umbre',
        text: 'E noapte la Cabana Dochia, iar cabanierul pregătește un teatru de umbre. Mută figurile de carton între felinar și cearșaf, până când umbra lor umple conturul. Așa spui legenda Babei Dochia!',
        fact: 'Umbra crește când te apropii de lumină, pentru că oprești mai multe raze. Teatrul de umbre e foarte vechi: în Asia, oamenii spun povești cu umbre de vreo mie de ani.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.9, type: 'sunrise-race',
      config: {
        id: 'ceahlau-cursa',
        title: 'Cursa cu răsăritul',
        text: 'Soarele răsare curând, iar până pe Vârful Toaca sunt multe trepte. Luca o ia la fugă. Tu urcă în ritmul tău, oprește-te înainte să se golească bara și respiră adânc pe paliere (locurile drepte dintre trepte).',
        fact: 'Dacă poți vorbi în timp ce urci, mergi în ritmul potrivit. Cine pornește prea repede obosește și se oprește des. Drumeții buni pleacă încet și fac pauze scurte.',
      },
    },
  ],
  stations: {
    durau: {
      type: 'contour',
      config: {
        id: 'ceahlau-macheta',
        title: 'Macheta muntelui',
        tip: 'Află unde urcușul e greu și unde e ușor.',
        text: 'Macheta arată muntele în mic. Atinge-o și află unde urcușul e greu.',
        fact: 'Hărțile de munte au aceleași linii. Se numesc curbe de nivel: fiecare unește locurile de la aceeași înălțime. Linii dese înseamnă urcuș greu, linii rare înseamnă drum ușor.',
      },
    },
    duruitoarea: {
      type: 'rainbow',
      config: {
        id: 'ceahlau-curcubeu',
        title: 'Curcubeul din cascadă',
        tip: 'Găsește curcubeul și fă-i o poză.',
        text: 'În stropii cascadei se ascunde un curcubeu. Mut-o pe Bubu până îl vezi!',
        fact: 'Curcubeul apare când soarele e în spatele tău și în fața ta sunt stropi de apă. Cascada Duruitoarea cade cam 25 de metri, în două trepte, și își are numele de la duruitul apei.',
      },
    },
    dochia: {
      type: 'dochia-legend',
      config: {
        id: 'ceahlau-dochia',
        title: 'Legenda Babei Dochia',
        tip: 'Pune fiecare bucată de poză la locul ei.',
        text: 'Ai ajuns la Cabana Dochia, sub vârful muntelui. Cabana are numele unor stânci de lângă ea, despre care oamenii spun o poveste veche. Pune la loc poza stâncilor și află legenda.',
        fact: 'Stâncile Ceahlăului sunt de conglomerat: pietricele lipite între ele. Vântul, ploaia și gerul le-au tocit în mii de ani și le-au dat forme în care oamenii au văzut babe, oi, turnuri și chipuri.',
      },
    },
    panaghia: {
      type: 'conglomerate',
      config: {
        id: 'ceahlau-panaghia',
        title: 'Rețeta stâncii',
        tip: 'Alege din ce se face stânca, apoi lasă timpul să treacă.',
        text: 'Stânca Panaghia e plină de pietricele lipite între ele, ca stafidele într-un cozonac. Cum s-a făcut o asemenea stâncă? Fă-o chiar tu, cum a făcut-o marea de demult.',
        fact: 'Conglomeratul Ceahlăului s-a format pe fundul unei mări, acum aproape 100 de milioane de ani. Mai târziu, munții s-au ridicat, iar ploaia, vântul și gerul au sculptat din el turnurile de pe vârf.',
      },
    },
    toaca: {
      type: 'mountain-shadow',
      config: {
        id: 'ceahlau-umbra',
        title: 'Umbra muntelui',
        tip: 'Ridică soarele și urmărește umbra.',
        text: 'E răsăritul! Ceahlăul aruncă o umbră uriașă peste văi. Ridică soarele și urmărește umbra.',
        fact: 'Când soarele e jos, umbrele sunt lungi. De aceea umbra Ceahlăului se vede ca o piramidă uriașă doar câteva minute după răsărit. Drumeții dorm la cabană și urcă pe întuneric ca s-o prindă.',
        storeKey: 'hike/trail-06/toaca/spring',
      },
    },
  },
};
