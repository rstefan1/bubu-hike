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
      segment: 0, type: 'mountain-garden',
      config: {
        id: 'retezat-gradina',
        title: 'Grădina muntelui',
        fact: 'Cu cât urci, cu atât e mai frig: cam 6 grade mai puțin la fiecare 1000 de metri. De aceea fagii lasă locul molizilor, apoi jnepenilor. Sus de tot cresc doar iarbă și flori mici.',
      },
    },
    {
      segment: 1, type: 'bujor-nose',
      config: {
        id: 'retezat-nasul-lui-bujor',
        title: 'Nasul lui Bujor',
        fact: 'Câinii simt mirosurile mult mai bine decât oamenii și deosebesc un om de altul după miros. Echipele Salvamont au câini dresați care găsesc oameni rătăciți, chiar și sub zăpadă.',
      },
    },
    {
      segment: 2, type: 'glacier',
      config: {
        id: 'retezat-ghetar',
        title: 'Fii ghețar!',
        fact: 'Acum 20 de mii de ani, ghețarii coborau încet pe văile Retezatului și săpau stânca. Când s-au topit, gropile s-au umplut cu apă: lacurile glaciare. Pe stânci crește floarea de colț, ocrotită de lege: o privim, dar nu o culegem.',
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
      segment: 5, type: 'one-by-one',
      config: {
        id: 'retezat-unul-cate-unul',
        title: 'Unul câte unul',
        fact: 'Grohotișul e făcut din bucăți de stâncă rupte de îngheț. Îl traversezi unul câte unul, ca să nu pornești pietrele peste cei din urmă. Lichenii cresc foarte încet, așa că o piatră plină de licheni stă pe loc de mulți ani.',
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
