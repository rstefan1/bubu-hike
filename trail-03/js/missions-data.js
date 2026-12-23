/**
 * @file The missions of the Retezat hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own. The stops
 * open the original 2D missions, the stretches are played in 3D. Bubu walks
 * with Bujor, the sheepdog, up to the glacial lakes, spends the short summer
 * night at the tent and climbs Vârful Peleaga at sunrise.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const RETEZAT_MISSIONS = {
  travel: [
    {
      segment: 0, type: 'vegetation',
      config: {
        id: 'retezat-etajele',
        title: 'Etajele de vegetație',
        fact: 'Cu cât urci, cu atât e mai frig. De aceea fagii lasă locul molizilor, apoi jnepenilor, niște pini mici și târâtori. Sus de tot cresc doar iarbă și flori.',
        boards: [
          { s: 25, band: 0, ask: 'Panoul 1: ce crește jos, în vale, până la 1300 m?', hint: 'Jos e mai cald. Caută copacul cu frunze late.' },
          { s: 41, band: 1, ask: 'Panoul 2: ce crește aici, între 1300 și 1800 m?', hint: 'Privește pădurea din jur: copaci înalți, cu ace.' },
          { s: 57, band: 2, ask: 'Panoul 3: ce crește între 1800 și 2200 m?', hint: 'Unde bate vântul, copacii cresc mici și târâți pe pământ.' },
          { s: 73, band: 3, ask: 'Panoul 4: ce crește sus, la peste 2200 m?', hint: 'Acolo e prea frig pentru copaci: doar iarbă și flori mici.' },
        ],
      },
    },
    {
      segment: 1, type: 'search',
      config: {
        id: 'retezat-bujor-pe-urme',
        title: 'Bujor pe urme',
        fact: 'Câinii simt mirosurile mult mai bine decât oamenii. Echipele Salvamont au câini dresați care găsesc oameni rătăciți, chiar și sub zăpadă.',
      },
    },
    {
      segment: 2, type: 'edelweiss',
      config: {
        id: 'retezat-floarea-de-colt',
        title: 'Floarea de colț',
        fact: 'Floarea de colț crește pe stânci, sus la munte. Puful alb o apără de frig și de soarele puternic. E ocrotită de lege: o fotografiem, dar nu o culegem niciodată.',
      },
    },
    {
      segment: 3, type: 'stars',
      config: {
        id: 'retezat-stelele',
        title: 'Stelele',
        fact: 'Sus pe munte, departe de luminile orașelor, se văd mult mai multe stele decât acasă. Vara, trei stele foarte strălucitoare formează pe cer „Triunghiul de vară”.',
      },
    },
    {
      segment: 4, type: 'night-eyes',
      config: {
        id: 'retezat-ochii',
        title: 'Ochii din întuneric',
        fact: 'Multe animale au în spatele ochilor un strat care întoarce lumina, ca o oglindă. Așa văd noaptea, iar ochii lor strălucesc în lumina lanternei.',
      },
    },
    {
      segment: 5, type: 'scree',
      config: {
        id: 'retezat-grohotisul',
        title: 'Grohotișul',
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
        tip: 'Găsește locurile pe care ți le arată Bubu.',
        text: 'Am ajuns pe Vârful Peleaga, la răsărit! Uită-te în jur și găsește ce îți arată Bubu. Apoi pune ștampila vârfului în carnet.',
        fact: 'Vârful Peleaga, 2509 m, e cel mai înalt din Munții Retezat. Pe vreme senină se văd de aici zeci de lacuri glaciare și, departe, Parângul, Godeanu și Țarcu.',
      },
    },
    'curmatura-bucurei': {
      type: 'weather',
      config: {
        id: 'retezat-vremea',
        title: 'Vremea',
        tip: 'Privește cerul și hotărăște: urcăm sau așteptăm?',
        text: 'Am ajuns în Curmătura Bucurei, sub ultima urcare spre Vârful Peleaga. Înainte să pornim, ne uităm la cer: urcăm sau așteptăm?',
        fact: 'Furtunile de vară vin de obicei după-amiaza, din nori înalți care cresc ca un turn. De aceea drumeții urcă dimineața devreme și coboară de pe vârf până la prânz.',
      },
    },
    tabara: {
      type: 'camp',
      config: {
        id: 'retezat-tabara',
        title: 'Tabăra',
        tip: 'Pregătește tabăra, pas cu pas.',
        text: 'Am ajuns la locul de campare de lângă Lacul Bucura. Ajut-o pe Bubu să aleagă locul cortului, să-l monteze, să gătească cina și să pregătească tabăra pentru noapte.',
        fact: 'În Parcul Național Retezat cortul se pune doar în locurile marcate, iar focul e interzis. Mâncarea o ții închisă, departe de cort: urșii o miros de foarte departe.',
      },
    },
    'lacul-ana': {
      type: 'drinking-water',
      config: {
        id: 'retezat-apa',
        title: 'Apa de băut',
        tip: 'Alege cum facem apa bună de băut.',
        text: 'Sticla lui Bubu e goală, iar lângă potecă e Lacul Ana, cu apă limpede. Dar se poate bea așa? Ajut-o pe Bubu să aibă apă bună de băut.',
        fact: 'Apa din lacuri și pâraie poate avea microbi, chiar dacă e limpede. De aceea pe munte o filtrezi sau o fierbi câteva minute înainte s-o bei.',
      },
    },
    'lacul-bucura': {
      type: 'rescue-call',
      config: {
        id: 'retezat-salvamont',
        title: 'Apelul la Salvamont',
        tip: 'Cheamă ajutor, pas cu pas.',
        text: 'Lângă lac, un drumeț a alunecat pe o piatră și și-a sucit glezna. Bujor stă lângă el. Ajut-o pe Bubu să cheme Salvamontul, pas cu pas.',
        fact: 'Pe munte, la nevoie, suni la 112. Spui unde ești, ce s-a întâmplat și câți sunteți. Numărul Salvamontului e scris și pe panourile de la începutul traseelor.',
      },
    },
    'lacul-lia': {
      type: 'litter',
      config: {
        id: 'retezat-curat',
        title: 'Lăsăm locul curat',
        tip: 'Pune fiecare gunoi în sacul potrivit.',
        text: 'Cineva a lăsat gunoaie pe malul Lacului Lia. Pune fiecare gunoi în sacul lui: galben pentru plastic și metal, albastru pentru hârtie, verde pentru sticlă.',
        fact: 'Pe munte nu există tomberoane: tot ce aduci cu tine iei înapoi, în rucsac. O sticlă de plastic lăsată în natură se descompune abia după sute de ani.',
      },
    },
    'poiana-pelegii': {
      type: 'park-rules',
      config: {
        id: 'retezat-regulile',
        title: 'Regulile parcului',
        tip: 'Alege ce ai voie și ce e interzis în parc.',
        text: 'Bubu și Bujor intră în Parcul Național Retezat. La intrare, un panou arată regulile parcului: pentru fiecare imagine, alege dacă ai voie sau e interzis.',
        fact: 'Retezatul este primul parc național din România, înființat în 1935. Aici trăiesc capre negre, marmote, urși și vulturi, iar florile și pietrele sunt ocrotite de lege.',
      },
    },
  },
};
