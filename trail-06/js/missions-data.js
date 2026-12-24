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
      segment: 2, from: 0.05, to: 0.85, type: 'steady-star',
      config: {
        id: 'ceahlau-planeta',
        title: 'Steaua care nu clipește',
        text: 'E încă întuneric când pleci de la cabană, ca să prinzi răsăritul pe vârf. Cerul e plin de lumini. Stelele clipesc, dar una dintre lumini stă liniștită: e o planetă. Găsește-o!',
        fact: 'Stelele sunt atât de departe încât le vedem ca pe niște puncte, iar aerul care se mișcă le face lumina să tremure. Planetele sunt mult mai aproape: lumina lor vine dintr-un disc mic și nu tremură.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.9, type: 'right-of-way',
      config: {
        id: 'ceahlau-trepte',
        title: 'Cine trece primul?',
        text: 'Spre Vârful Toaca urci pe trepte de lemn, pe o potecă îngustă. La răsărit sunt mulți drumeți. Pe munte există reguli: cine trece primul și cine face loc. Alege ce e corect.',
        fact: 'Pe potecile înguste, cine coboară face loc celui care urcă, cine se oprește se trage pe margine, iar salvamontiștilor le face loc toată lumea. Salvamontul răspunde la numărul de urgență 112.',
      },
    },
  ],
  stations: {
    durau: {
      type: 'contour',
      config: {
        id: 'ceahlau-macheta',
        title: 'Macheta muntelui',
        tip: 'Liniile dese arată unde e abrupt.',
        text: 'La centrul de vizitare al parcului, pe o masă, e macheta Ceahlăului. Liniile de pe ea se numesc curbe de nivel: fiecare unește locurile aflate la aceeași înălțime. Citește-le, ca să știi cum urcă poteca. Pe drum, caută semnele primăverii: când vezi lângă potecă o floare, un fluture sau un mugur care strălucește, apropie-te!',
        fact: 'Pe hărțile de munte, între două curbe de nivel sunt de obicei 50 sau 100 de metri de urcat. Drumeții se uită la ele înainte de plecare, ca să știe unde e greu și cât le ia drumul.',
      },
    },
    duruitoarea: {
      type: 'rainbow',
      config: {
        id: 'ceahlau-curcubeu',
        title: 'Curcubeul din cascadă',
        tip: 'Stai cu soarele în spate, apoi fă poza.',
        text: 'Cascada Duruitoarea aruncă în aer un nor de stropi mărunți. În ei se poate vedea un curcubeu, dar numai dacă stai cu soarele în spate și te uiți spre stropi. Mut-o pe Bubu pe malul bălții și prinde curcubeul în poză.',
        fact: 'Duruitoarea cade cam 25 de metri, în două trepte, și își are numele de la duruitul apei. Primăvara, când se topește zăpada de pe munte, e cea mai puternică.',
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
        tip: 'Trage soarele în sus și urmărește umbra.',
        text: 'Ai ajuns pe Vârful Toaca, la 1904 metri, chiar la răsărit. Când soarele răsare în spatele Ceahlăului, muntele aruncă peste văi o umbră uriașă, ca o piramidă. Urmărește cum se scurtează umbra când urcă soarele.',
        fact: 'Umbra Ceahlăului se vede doar dimineața, câteva minute după răsărit, când soarele e jos: de aceea drumeții dorm la cabană și urcă pe vârf pe întuneric. Pe măsură ce soarele urcă, umbra se scurtează și dispare.',
        storeKey: 'hike/trail-06/toaca/spring',
      },
    },
  },
};
