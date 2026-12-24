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
        tip: 'Șase haine, strat peste strat',
        text: 'Sus pe munte e ger. Îmbrac-o pe Bubu în ordinea bună, strat peste strat.',
        fact: 'Între straturi rămâne aer, care te ține de cald mai bine decât o singură haină groasă. Când urci și te încălzești, dai jos un strat, ca să nu transpiri.',
      },
    },
    babele: {
      type: 'erosion',
      config: {
        id: 'bucegi-babele',
        title: 'Sculptorul vânt',
        tip: 'Fă din stâncă o ciupercă, ca Babele.',
        text: 'Babele sunt stânci ca niște ciuperci. Fii tu vântul, ploaia și înghețul și sculptează una!',
        fact: 'Vântul de pe platou duce cu el nisip și cristale de gheață, care lovesc piatra mai ales aproape de pământ. Așa s-au subțiat „picioarele” Babelor și al Sfinxului, iar „pălăriile” din piatră tare au rămas.',
      },
    },
    sfinxul: {
      type: 'sphinx',
      config: {
        id: 'bucegi-sfinxul',
        title: 'Fața din piatră',
        tip: 'O stâncă, o față ascunsă',
        text: 'Dintr-un loc, stânca seamănă cu un om. Ocolește-o, găsește fața și fă o poză!',
        fact: 'Sfinxul din Bucegi are cam 8 metri înălțime, cât o casă cu două etaje, și stă la 2216 metri. Vântul, ploaia și înghețul l-au sculptat în mii de ani.',
      },
    },
    platou: {
      type: 'avalanche',
      config: {
        id: 'bucegi-avalansa',
        title: 'Unde nu mergem: avalanșa',
        tip: 'Găsește panta sigură.',
        text: 'Unele pante înzăpezite sunt periculoase. Atinge-le și află pe unde urcă Bubu în siguranță.',
        fact: 'O avalanșă e zăpadă multă care pornește la vale. Pornește cel mai des pe pante abrupte, de 30–45 de grade: un perete drept are 90. Iarna, drumeții citesc buletinul de avalanșe înainte de plecare.',
      },
    },
    'piatra-arsa': {
      type: 'snowflake',
      config: {
        id: 'bucegi-fulgul',
        title: 'Fulgul de nea',
        tip: 'Un fulg și un om de zăpadă',
        text: 'Fiecare fulg are șase brațe la fel. Desenează unul! Apoi facem omul de zăpadă.',
        fact: 'Fulgii au șase brațe pentru că gheața crește în formă de hexagon, adică o formă cu șase laturi. Un fulg cade încet: îi ia cam o oră să coboare din nor până la pământ.',
        storeKey: 'hike/trail-05/platou/snowman',
      },
    },
  },
};
