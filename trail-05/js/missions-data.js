/**
 * @file The missions of the Bucegi winter hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). The stops open their 2D missions; those on the trail
 * are played in 3D (see missions.js). Bubu goes on her own, in her winter
 * hat, and gathers what she needs for a snowman (see snowman.js).
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const BUCEGI_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0, to: 0.95, type: 'cable-car',
      config: {
        id: 'bucegi-telecabina',
        title: 'Telecabina în echilibru',
        text: 'Cabana de sus așteaptă mâncare și lemne. Cară lăzile în telecabină, ca să cântărească la fel în stânga și în dreapta. Apoi urcă și ține cabina dreaptă când bate vântul!',
        fact: 'Când urci pe munte, aerul se răcește cu aproximativ 6 grade la fiecare 1000 de metri. De aceea pe vârfuri e zăpadă și când jos, în oraș, s-a topit.',
      },
    },
    {
      segment: 1, from: 0.03, to: 0.92, type: 'gusts',
      config: {
        id: 'bucegi-chiciura',
        title: 'Fuga de rafală',
        text: 'Pe platou bat rafale puternice. Aleargă din stâncă în stâncă cât e liniște și ascunde-te când vine vântul. Penele albe de gheață îți arată de unde bate.',
        fact: 'Chiciura se face când picăturile mici de ceață, mai reci de 0 °C, îngheață pe loc când ating ceva. Penele cresc spre vânt și pot ajunge cât o palmă de lungi.',
      },
    },
    {
      segment: 2, from: 0.03, to: 0.45, type: 'snowballs',
      config: {
        id: 'bucegi-bulgari',
        title: 'Bulgărele uriaș',
        text: 'Salvamontiștii au tabără pe platou și își fac un zid contra vântului. Pune-ți rachetele, rostogolește bulgări prin zăpadă proaspătă și închide găurile din zid!',
        fact: 'Un zid de zăpadă oprește vântul, așa că în spatele lui ți-e mai puțin frig. Bulgărele crește doar când zăpada e puțin umedă. Zăpada foarte rece e ca praful și nu se lipește.',
      },
    },
    {
      segment: 2, from: 0.5, to: 0.95, type: 'beacon',
      config: {
        id: 'bucegi-bip',
        title: 'Bip-bip sub zăpadă',
        text: 'Salvamontiștii se antrenează. Au îngropat trei rucsacuri în zăpadă, fiecare cu un aparat care trimite semnale. Aparatul tău face bip tot mai des când te apropii. Găsește-le, iar câinele Fulg le dezgroapă!',
        fact: 'După o avalanșă, primele 15 minute sunt cele mai importante. Aparatul arată locul, sonda atinge ce e îngropat, iar lopata sapă. Câinii de avalanșă găsesc oameni prin zăpadă doar după miros.',
      },
    },
    {
      segment: 3, from: 0.04, to: 0.94, type: 'sledge',
      config: {
        id: 'bucegi-sania',
        title: 'Sania Salvamont',
        text: 'Unei fetițe i-a înghețat puțin obrazul: s-a făcut alb și nu-l mai simte. Acoperă-l, apoi du-o cu sania Salvamont la cabană, la căldură. Treci printre steaguri și ocolește pietrele!',
        fact: 'Degerăturile apar mai ales pe obraji, nas, urechi și degete. Le ferești cu căciulă, fular și mănuși, și cu haine uscate: pielea udă îngheață mult mai repede.',
      },
    },
  ],
  stations: {
    busteni: {
      type: 'layers',
      config: {
        id: 'bucegi-straturi',
        title: 'Îmbrăcat în straturi',
        tip: 'Atinge hainele în ordine: de la piele în afară.',
        text: 'Sus, pe platou, e mult mai frig decât în Bușteni și bate vântul. Drumeții se îmbracă în straturi, unul peste altul. Atinge hainele de pe bancă în ordinea în care le pune Bubu: de la piele în afară. Pe drum, Bubu vrea să adune ce-i trebuie pentru un om de zăpadă: când vezi lângă potecă un bulgăre, o pietricică sau o crenguță căzută, apropie-te de ele!',
        fact: 'Între straturi rămâne aer cald, care te ține de cald mai bine decât o singură haină groasă. Când urci și te încălzești, poți da jos un strat, ca să nu transpiri.',
      },
    },
    babele: {
      type: 'erosion',
      config: {
        id: 'bucegi-babele',
        title: 'Sculptorul vânt',
        tip: 'Alege o unealtă și freacă stânca, până se face ciupercă.',
        text: 'Babele sunt stânci în formă de ciupercă. Nu le-a sculptat nimeni cu dalta: le-au lucrat vântul, ploaia și înghețul, mii de ani. Alege câte o unealtă a naturii și freacă piatra cu ea, până se face ciupercă.',
        fact: 'Vântul de pe platou duce cu el nisip și cristale de gheață, care lovesc piatra mai ales aproape de pământ. Așa s-au subțiat „picioarele” Babelor și al Sfinxului, iar „pălăriile” din piatră tare au rămas.',
      },
    },
    sfinxul: {
      type: 'sphinx',
      config: {
        id: 'bucegi-sfinxul',
        title: 'Fața din piatră',
        tip: 'Ocolește stânca până vezi fața, apoi fă poza.',
        text: 'Sfinxul e o stâncă înaltă cât o casă cu două etaje. De aproape pare o piatră oarecare, dar dintr-un singur loc seamănă cu un cap de om, văzut din profil. Ocolește stânca până găsești fața, apoi fă-i o poză.',
        fact: 'Sfinxul din Bucegi are cam 8 metri înălțime și stă la 2216 metri. Forma lui, ca și a Babelor, au sculptat-o vântul, ploaia și înghețul, în mii de ani.',
      },
    },
    platou: {
      type: 'avalanche',
      config: {
        id: 'bucegi-avalansa',
        title: 'Unde nu mergem: avalanșa',
        tip: 'Măsoară fiecare pantă, apoi alege drumul sigur.',
        text: 'O avalanșă e zăpadă multă care pornește la vale pe o pantă. Zăpada alunecă cel mai ușor pe pantele înclinate între 30 și 45 de grade. Măsoară cele patru pante cu clinometrul (un aparat care arată cât de înclinată e o pantă), apoi alege pe unde urcă Bubu în siguranță.',
        fact: 'Iarna, salvamontiștii și meteorologii scriu în fiecare zi buletinul de avalanșe: arată, pe trepte de la 1 la 5, cât de mare e pericolul în fiecare masiv. Drumeții îl citesc înainte de a pleca pe munte.',
      },
    },
    'piatra-arsa': {
      type: 'snowflake',
      config: {
        id: 'bucegi-fulgul',
        title: 'Fulgul de nea',
        tip: 'Desenează pe un braț al fulgului.',
        text: 'La Cabana Piatra Arsă se lasă seara. Desenează un fulg de nea: tot ce desenezi pe un braț apare pe toate cele șase, ca la fulgii adevărați. Apoi Bubu face omul de zăpadă din ce a adunat pe drum.',
        fact: 'Fulgii au șase brațe pentru că gheața crește în formă de hexagon (un poligon cu șase laturi). Un fulg cade încet: îi ia cam o oră să coboare dintr-un nor până la pământ.',
        storeKey: 'hike/trail-05/platou/snowman',
      },
    },
  },
};
