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
      segment: 0, from: 0.3, to: 0.92, type: 'vegetation',
      config: {
        id: 'retezat-etajele',
        title: 'Etajele de vegetație',
        text: 'Pe măsură ce urci, pădurea se schimbă. Un panou al parcului arată muntele tăiat în două: spune ce crește la fiecare înălțime, de jos în sus.',
        fact: 'Cu cât urci mai sus, cu atât e mai frig și bate vântul mai tare. De aceea pădurile de fag lasă locul molizilor, apoi jnepenilor scunzi, iar sus de tot rămân doar iarba și florile mici ale pajiștilor alpine.',
      },
    },
    {
      segment: 1, from: 0.06, to: 0.94, type: 'marmots',
      config: {
        id: 'retezat-marmotele',
        title: 'Marmotele',
        text: 'Printre pietre trăiesc marmote. Una dintre ele stă de pază și fluieră când vine cineva. Ascultă de unde vine fluieratul și atinge vizuina santinelei.',
        fact: 'Marmotele au fost aduse în Retezat din Munții Alpi, în 1973. Iarna dorm în vizuini, sub zăpadă, aproape jumătate de an. Vara, una dintre ele stă de pază și fluieră ca să le avertizeze pe celelalte.',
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
        text: 'Se lasă noaptea și ies stelele. Când Bubu se oprește, atinge stelele în ordine, 1, 2, 3…, ca să apară constelațiile verii.',
        fact: 'Sus pe munte, departe de luminile orașelor, se văd mult mai multe stele decât acasă. Vara, Deneb (din Lebăda), Vega (din Lira) și Altair formează pe cer „Triunghiul de vară”.',
      },
    },
    {
      segment: 4, from: 0.06, to: 0.94, type: 'night-eyes',
      config: {
        id: 'retezat-ochii',
        title: 'Ochii din întuneric',
        text: 'Plecăm spre vârf înainte de zori, cu frontala. Când Bubu se oprește, plimbă lumina prin întuneric și atinge ochii care strălucesc, ca să vezi ce animal e acolo.',
        fact: 'Multe animale au în spatele ochilor un strat care reflectă lumina, ca o oglindă: așa văd noaptea, iar ochii lor strălucesc în lumina frontalei. Oamenii nu au acest strat.',
      },
    },
    {
      segment: 5, from: 0.06, to: 0.94, type: 'scree',
      config: {
        id: 'retezat-grohotisul',
        title: 'Grohotișul',
        text: 'Ultima urcare trece printr-un grohotiș, plin de pietre care se mișcă. Când Bubu se oprește, atinge piatra stabilă pe care poate păși.',
        fact: 'Grohotișul se formează din bucățile de stâncă rupte de îngheț și dezgheț. Pietrele mari, lipite de pământ și acoperite cu licheni stau de mulți ani pe loc: pe ele se calcă în siguranță.',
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
        text: 'Am ajuns în șa, sub ultima urcare spre Vârful Peleaga. Înainte să pornim, ne uităm la cer: urcăm sau așteptăm?',
        fact: 'Vara, pe munte, furtunile vin de obicei după-amiaza, din norii înalți care cresc ca un turn. De aceea drumeții pleacă dimineața devreme spre vârf și coboară până la prânz.',
      },
    },
    tabara: {
      type: 'camp',
      config: {
        id: 'retezat-tabara',
        title: 'Tabăra',
        text: 'Am ajuns la locul de campare de lângă Lacul Bucura. Ajut-o pe Bubu să aleagă locul cortului, să-l monteze, să gătească cina și să pregătească tabăra pentru noapte.',
        fact: 'În Parcul Național Retezat cortul se pune doar în locurile de campare marcate, iar focul e interzis. Mâncarea se ține închisă, departe de cort: urșii au un miros de câteva ori mai bun decât al câinilor.',
      },
    },
    'lacul-ana': {
      type: 'drinking-water',
      config: {
        id: 'retezat-apa',
        title: 'Apa de băut',
        text: 'Sticla lui Bubu e goală, iar lângă potecă e Lacul Ana, cu apă limpede. Dar se poate bea așa? Ajut-o pe Bubu să aibă apă bună de băut.',
        fact: 'Apa din lacuri și pâraie poate avea microbi pe care nu-i vezi, chiar dacă e limpede. Pe munte o filtrezi sau o fierbi câteva minute înainte s-o bei. Doar izvoarele care ies direct din stâncă au apă bună de băut.',
      },
    },
    'lacul-bucura': {
      type: 'rescue-call',
      config: {
        id: 'retezat-salvamont',
        title: 'Apelul la Salvamont',
        text: 'Lângă lac, un drumeț a alunecat pe o piatră și și-a sucit glezna. Bujor stă lângă el. Ajut-o pe Bubu să cheme Salvamontul, pas cu pas.',
        fact: 'Pe munte suni la 112 sau la Salvamont: 0SALVAMONT (0725 826 668), numărul scris pe panourile de la începutul traseelor. Spune unde ești, ce s-a întâmplat și câți sunteți. Lacul Bucura e cel mai mare lac glaciar din România, iar lângă el e un refugiu Salvamont.',
      },
    },
    'lacul-lia': {
      type: 'litter',
      config: {
        id: 'retezat-curat',
        title: 'Lăsăm locul curat',
        text: 'Cineva a lăsat gunoaie pe malul Lacului Lia. Bubu are trei saci: galben pentru plastic și metal, albastru pentru hârtie, verde pentru sticlă. Pune fiecare gunoi în sacul lui.',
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
