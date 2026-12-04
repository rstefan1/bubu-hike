/**
 * @file The missions of the Retezat hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Bubu walks with Bujor, the sheepdog, up to the
 * glacial lakes, spends the short summer night at the tent and climbs
 * Vârful Peleaga at sunrise.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const RETEZAT_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.05, to: 0.97, type: 'vegetation',
      config: {
        id: 'retezat-etajele',
        title: 'Etajele de vegetație',
        text: 'Pe munte, plantele cresc pe etaje, ca într-un bloc: fiecare la înălțimea unde îi e bine. Pe drum sunt patru panouri ale parcului. La fiecare, uită-te în jur și spune ce crește la etajul care strălucește.',
        // (two boards in the forest, two among the dwarf pines: see the biomes of the segment)
        at: [0.2, 0.4, 0.64, 0.84],
        fact: 'Cu cât urci, cu atât e mai frig. De aceea fagii lasă locul molizilor, apoi jnepenilor, niște pini mici și târâtori. Sus de tot cresc doar iarbă și flori.',
      },
    },
    {
      segment: 1, from: 0.06, to: 0.94, type: 'marmots',
      config: {
        id: 'retezat-marmotele',
        title: 'Marmotele',
        text: 'Printre pietre trăiesc marmote. Una dintre ele stă de pază și fluieră când vine cineva. Când fluieră, marmota de pază scoate capul din vizuină și în jurul ei apar unde albe. Atinge vizuina ei.',
        fact: 'Marmotele au fost aduse în Retezat din Munții Alpi, în 1973. Iarna dorm în vizuini, sub zăpadă, aproape jumătate de an.',
      },
    },
    {
      segment: 2, from: 0.06, to: 0.94, type: 'edelweiss',
      config: {
        id: 'retezat-floarea-de-colt',
        title: 'Floarea de colț',
        text: 'Pe stâncile de lângă potecă cresc flori albe. Printre ele se ascunde floarea de colț: găsește-o și atinge-o, ca Bubu s-o fotografieze pentru ierbar.',
        fact: 'Floarea de colț crește pe stânci, sus la munte. Puful alb o apără de frig și de soarele puternic. E ocrotită de lege: o fotografiem, dar nu o culegem niciodată.',
      },
    },
    {
      segment: 3, from: 0.06, to: 0.94, type: 'constellations',
      config: {
        id: 'retezat-stelele',
        title: 'Stelele',
        text: 'Se lasă noaptea și ies stelele. Când Bubu se oprește, atinge stelele în ordine, 1, 2, 3…, ca să apară constelațiile, desenele pe care oamenii le-au văzut în stele.',
        fact: 'Sus pe munte, departe de luminile orașelor, se văd mult mai multe stele decât acasă. Vara, trei stele foarte strălucitoare formează pe cer „Triunghiul de vară”.',
      },
    },
    {
      segment: 4, from: 0.06, to: 0.94, type: 'night-eyes',
      config: {
        id: 'retezat-ochii',
        title: 'Ochii din întuneric',
        text: 'Plecăm spre vârf înainte de răsărit, cu frontala, lanterna prinsă pe frunte. Când Bubu se oprește, în întuneric strălucesc doi ochi, într-un cerc galben. Atinge ochii ca să vezi ce animal e.',
        fact: 'Multe animale au în spatele ochilor un strat care întoarce lumina, ca o oglindă. Așa văd noaptea, iar ochii lor strălucesc în lumina lanternei.',
      },
    },
    {
      segment: 5, from: 0.06, to: 0.94, type: 'scree',
      config: {
        id: 'retezat-grohotisul',
        title: 'Grohotișul',
        text: 'Ultima urcare trece printr-un grohotiș, plin de pietre care se mișcă. Când Bubu se oprește, atinge piatra stabilă: lespedea lată, pe jumătate îngropată, cu iarbă în jur și pete de licheni. Pietrele rotunde, care se clatină, nu sunt bune.',
        fact: 'Grohotișul e făcut din bucăți de stâncă rupte de îngheț. Pietrele mari, lipite de pământ și acoperite cu pete de licheni, nu s-au mișcat de mulți ani: pe ele calci în siguranță.',
      },
    },
  ],
  stations: {
    peleaga: {
      type: 'summit-panorama',
      config: {
        id: 'retezat-panorama',
        title: 'Panorama finală',
        text: 'Am ajuns pe Vârful Peleaga, la răsărit! Uită-te în jur și găsește ce îți arată Bubu. Apoi pune ștampila vârfului în carnet.',
        fact: 'Vârful Peleaga, 2509 m, e cel mai înalt din Munții Retezat. Pe vreme senină se văd de aici zeci de lacuri glaciare și, departe, Parângul, Godeanu și Țarcu.',
      },
    },
    'curmatura-bucurei': {
      type: 'weather',
      config: {
        id: 'retezat-vremea',
        title: 'Vremea',
        text: 'Am ajuns în Curmătura Bucurei, sub ultima urcare spre Vârful Peleaga. Înainte să pornim, ne uităm la cer: urcăm sau așteptăm?',
        fact: 'Furtunile de vară vin de obicei după-amiaza, din nori înalți care cresc ca un turn. De aceea drumeții urcă dimineața devreme și coboară de pe vârf până la prânz.',
      },
    },
    tabara: {
      type: 'camp',
      config: {
        id: 'retezat-tabara',
        title: 'Tabăra',
        text: 'Am ajuns la locul de campare de lângă Lacul Bucura. Ajut-o pe Bubu să aleagă locul cortului, să-l monteze, să gătească cina și să pregătească tabăra pentru noapte.',
        fact: 'În Parcul Național Retezat cortul se pune doar în locurile marcate, iar focul e interzis. Mâncarea o ții închisă, departe de cort: urșii o miros de foarte departe.',
      },
    },
    'lacul-ana': {
      type: 'drinking-water',
      config: {
        id: 'retezat-apa',
        title: 'Apa de băut',
        text: 'Sticla lui Bubu e goală, iar lângă potecă e Lacul Ana, cu apă limpede. Dar se poate bea așa? Ajut-o pe Bubu să aibă apă bună de băut.',
        fact: 'Apa din lacuri și pâraie poate avea microbi, chiar dacă e limpede. De aceea pe munte o filtrezi sau o fierbi câteva minute înainte s-o bei.',
      },
    },
    'lacul-bucura': {
      type: 'rescue-call',
      config: {
        id: 'retezat-salvamont',
        title: 'Apelul la Salvamont',
        text: 'Lângă lac, un drumeț a alunecat pe o piatră și și-a sucit glezna. Bujor stă lângă el. Ajut-o pe Bubu să cheme Salvamontul, pas cu pas.',
        fact: 'Pe munte, la nevoie, suni la 112. Spui unde ești, ce s-a întâmplat și câți sunteți. Numărul Salvamontului e scris și pe panourile de la începutul traseelor.',
      },
    },
    'lacul-lia': {
      type: 'litter',
      config: {
        id: 'retezat-curat',
        title: 'Lăsăm locul curat',
        text: 'Cineva a lăsat gunoaie pe malul Lacului Lia. Pune fiecare gunoi în sacul lui: galben pentru plastic și metal, albastru pentru hârtie, verde pentru sticlă.',
        fact: 'Pe munte nu există tomberoane: tot ce aduci cu tine iei înapoi, în rucsac. O sticlă de plastic lăsată în natură se descompune abia după sute de ani.',
      },
    },
    'poiana-pelegii': {
      type: 'park-rules',
      config: {
        id: 'retezat-regulile',
        title: 'Regulile parcului',
        text: 'Bubu și Bujor intră în Parcul Național Retezat. La intrare, un panou arată regulile parcului: pentru fiecare imagine, alege dacă ai voie sau e interzis.',
        fact: 'Retezatul este primul parc național din România, înființat în 1935. Aici trăiesc capre negre, marmote, urși și vulturi, iar florile și pietrele sunt ocrotite de lege.',
      },
    },
  },
};
