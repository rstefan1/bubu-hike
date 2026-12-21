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
        text: 'Un nor s-a lăsat pe creastă și ceața ascunde poteca. Ca să nu ne rătăcim, mergem din semn în semn. La fiecare oprire, atinge lucrul pe care e pictat marcajul: un pătrat alb cu o bandă roșie. Poate fi pe un stâlp sau pe o piatră.',
        poles: 4,
        fact: 'Pe creste, unde nu sunt copaci, marcajul e pictat pe stâlpi și pe pietre. Pe ceață mergi doar până vezi următorul semn. Dacă nu-l vezi, te întorci la ultimul.',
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
        fact: 'Smirdarul e un tufiș mic care crește doar sus la munte, deasupra pădurilor. Florile de munte sunt ocrotite: le fotografiem, dar nu le culegem.',
      },
    },
    {
      segment: 2, from: 0.06, to: 0.9, type: 'windy-hat',
      config: {
        id: 'parang-palaria',
        title: 'Pălăria luată de vânt',
        text: 'Pe creasta golașă bate vântul tare. Ține-te bine de pălărie, Bubu!',
        fact: 'Pe creste vântul bate mult mai tare decât în vale, pentru că nu-l oprește nimic. De aceea pălăriile de munte au un șnur, pe care îl strângi sub bărbie.',
      },
    },
    {
      segment: 3, from: 0.06, to: 0.94, type: 'sheepfold',
      config: {
        id: 'parang-stana',
        title: 'Turma și câinii de la stână',
        text: 'Pe pășunea de sub creastă pasc oile unei stâne, păzite de câini mari. Ajut-o pe Bubu să treacă pe lângă ele cum trebuie: alege ce face.',
        situations: [
          {
            kind: 'dogs', ask: 'Câinii latră! Ce face Bubu?', labels: ['Fuge', 'Stă liniștită', 'Strigă la ei'], right: 1,
            says: 'Câinii își apără oile. Dacă stai pe loc, liniștit, se opresc, te miros și pleacă.',
            why: 'Dacă fugi sau strigi, câinii cred că ești un pericol pentru oi și te urmăresc.',
          },
          {
            kind: 'flock', ask: 'Oile sunt pe potecă!', labels: ['Trece prin turmă', 'Ocolește turma', 'Sperie oile'], right: 1,
            says: 'Ocolim turma de departe, ca oile să pască liniștite și câinii să nu se supere.',
            why: 'Printre oi, câinii te iau drept un lup. Ocolește turma, de la distanță.',
          },
          {
            kind: 'lamb', ask: 'Un miel vine spre Bubu!', labels: ['Îl mângâie', 'Merge mai departe', 'Îl ia în brațe'], right: 1,
            says: 'Mielul se întoarce la mama lui. Animalele stânei nu le atingem.',
            why: 'Câinii păzesc și mieii: dacă îl atingi, se supără. Lasă-l în pace.',
          },
          {
            kind: 'shepherd', ask: 'Ciobanul e lângă turmă.', labels: ['Îl salută', 'Aruncă un băț', 'Aleargă pe lângă'], right: 0,
            says: '„Bună ziua!” Ciobanul își cheamă câinii, iar Bubu trece mai departe.',
            why: 'Câinii nu se joacă cu bețe. Salută-l pe cioban: el își cheamă câinii.',
          },
        ],
        fact: 'Câinii ciobănești carpatini păzesc oile de lupi și de urși. Pe lângă o stână treci încet, ocolești turma, nu fugi și nu ridici bățul.',
      },
    },
    {
      segment: 4, from: 0.06, to: 0.9, type: 'spring',
      config: {
        id: 'parang-izvorul',
        title: 'Izvorul',
        text: 'Lângă potecă curge un izvor. Bubu își umple apa: ține apăsat ca să curgă apa și ia degetul când ajunge în zona verde.',
        fact: 'Pe munte bei des, câte puțin, chiar dacă nu ți-e sete: la urcuș și la soare corpul pierde repede apă.',
      },
    },
    {
      segment: 5, from: 0.06, to: 0.9, type: 'cirque-lakes',
      config: {
        id: 'parang-lacurile',
        title: 'Lacurile din căldare',
        text: 'De pe potecă se vede o căldare: o vale rotundă, ca un castron uriaș, cu lacuri mici pe fund. Harta lui Bubu arată fiecare lac de sus: găsește-l jos și atinge-l.',
        fact: 'Căldarea a fost săpată de un ghețar, un râu uriaș de gheață, acum multe mii de ani. Când s-a topit, apa a umplut gropile: așa s-au făcut lacurile glaciare.',
      },
    },
    {
      // (just past the lake, among the dwarf pines; the times match the timetable: 15:10 + 1 h 20 min = 16:30)
      segment: 6, from: 0.05, to: 0.4, type: 'arrival-clock',
      config: {
        id: 'parang-ceasul',
        title: 'Ajungem înainte de întuneric?',
        text: 'Pe indicator scrie cât ține drumul până la cabană. Pe ceasul lui Bubu, acul mare arată minutele, iar acul mic arată ora. Rotește acul mare până la ora la care ajungem la cabană. Acul mic merge singur după el.',
        now: [15, 10],
        walk: 80,
        place: 'Cabana Groapa Seacă',
        fact: 'Pe indicatoarele de munte scrie cât durează drumul, nu câți kilometri are. Drumeții se uită la ceas înainte să plece, ca să ajungă la cabană cu mult înainte să se întunece.',
      },
    },
    {
      // (right after the watch, down in the forest by the brook)
      segment: 6, from: 0.4, to: 0.97, type: 'footbridge',
      config: {
        id: 'parang-podetul',
        title: 'Podețul',
        text: 'Poteca trece peste un pârâu pe un podeț, un pod mic de lemn. Apele de primăvară i-au luat câteva scânduri: pune scânduri noi și bate cuiele.',
        holes: 4,
        notBefore: 0.5,
        fact: 'Podețele de pe potecile de munte sunt reparate de salvamontiști și de voluntari. Dacă vezi o scândură ruptă sau un marcaj șters, poți să-i anunți la cabană.',
      },
    },
  ],
  stations: {
    'groapa-seaca': {
      type: 'stamp',
      config: {
        id: 'parang-stampila',
        title: 'Ștampila potrivită',
        tip: 'Elimină ștampilele care nu se potrivesc.',
        text: 'La Cabana Groapa Seacă sunt ștampilele locurilor din Parâng. Cabanierul îți dă indicii: dă deoparte ștampilele care nu se potrivesc, iar pe cea rămasă pune-o în carnetul lui Bubu.',
        fact: 'Pe lângă cabană trece Transalpina, cel mai înalt drum asfaltat din România: urcă până la 2145 m. Iarna e închisă, pentru că o acoperă zăpada.',
      },
    },
    'zanoaga-stanei': {
      type: 'lunch',
      config: {
        id: 'parang-pranzul',
        title: 'Pauza de prânz',
        tip: 'Alege merindele pentru drumeție.',
        text: 'Lângă Lacul Zănoaga Stânei, Bubu face pauză de prânz. Ajut-o să-și pună în traistă mâncare bună pentru munte.',
        fact: 'Pe munte ai nevoie de mâncare care dă putere și nu se strică în rucsac: nuci, fructe uscate, pâine, brânză, mere. Și de apă multă, băută des, câte puțin.',
      },
    },
    'lacul-mandra': {
      type: 'reflection',
      config: {
        id: 'parang-oglinda',
        title: 'Oglinda lacului',
        tip: 'Completează muntele reflectat în apă.',
        text: 'Lacul Mândra e atât de liniștit încât muntele se vede în apă, cu susul în jos. Dar oglinda are goluri: completeaz-o!',
        fact: 'Lacul Mândra e cel mai înalt lac din Munții Parâng. E un lac glaciar: stă într-o groapă săpată demult de un ghețar, iar apa lui e rece toată vara.',
      },
    },
    'saua-gruiu': {
      type: 'signpost',
      config: {
        id: 'parang-indicatorul',
        title: 'Indicatorul de la șa',
        tip: 'Alege săgeata spre destinația cerută.',
        text: 'La șa, locul cel mai jos dintre două vârfuri, potecile se despart. Fiecare săgeată arată unde duce poteca, ce marcaj are și cât durează drumul. Atinge săgeata potrivită.',
        fact: 'Pe indicatoarele de munte timpul e socotit pentru un drumeț obișnuit, fără pauze. Marcajul desenat pe săgeată e cel pe care îl urmezi apoi pe copaci și pe pietre.',
      },
    },
    'parangu-mare': {
      type: 'peaks',
      config: {
        id: 'parang-cat-de-sus',
        title: 'Cât de sus suntem?',
        tip: 'Potrivește numele cu vârfurile.',
        text: 'Bubu a urcat pe Parângu Mare, la 2519 m! Oare cât de sus e, față de cele mai înalte vârfuri din România? Pune fiecare nume pe muntele lui.',
        fact: 'Cele mai înalte trei vârfuri din România sunt în Munții Făgăraș: Moldoveanu, Negoiu și Viștea Mare. Imediat după ele vine Parângu Mare.',
      },
    },
    carja: {
      type: 'chamois',
      config: {
        id: 'parang-capra',
        title: 'Capra neagră',
        tip: 'Caută și fotografiază caprele negre.',
        text: 'Pe stâncile de sub vârf stau capre negre. Nu ne apropiem, ca să nu le speriem: le căutăm de aici, cu lupa aparatului, și le fotografiem.',
        fact: 'Capra neagră sare din stâncă în stâncă fără să alunece: copitele ei au margini tari și o pernuță moale la mijloc. E ocrotită de lege, iar pe munte o privim doar de departe.',
      },
    },
    'parangul-mic': {
      type: 'boots',
      config: {
        id: 'parang-bocancii',
        title: 'Bocancii',
        tip: 'Încrucișează șireturile de jos în sus.',
        text: 'Înainte de creastă, Bubu își leagă bine bocancii. Cele două capete ale șiretului urcă încrucișat, prin toate găurile, până sus.',
        rows: 5,
        fact: 'Bocancii de munte țin glezna strânsă și au talpa groasă, cu crestături, ca să nu aluneci pe pietre. Legați bine, nu lasă piciorul să alunece în față la coborâre.',
      },
    },
    telescaun: {
      type: 'chairlift',
      config: {
        id: 'parang-telescaun',
        title: 'Urcarea pe telescaun',
        tip: 'Urmează pașii pentru urcare și coborâre.',
        text: 'Bubu urcă spre creastă cu telescaunul. Ajut-o să urce în siguranță, pas cu pas. Nu te grăbi: scaunul o așteaptă.',
        fact: 'Pe telescaun stai cu spatele lipit de spătar și cobori bara de siguranță imediat ce te-ai așezat. O ridici abia când ajungi la stația de sus.',
      },
    },
  },
};
