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
        text: 'Un nor s-a lăsat pe creastă și ceața ascunde poteca. Atinge stâlpul cu banda roșie a marcajului, ca Bubu să nu se rătăcească.',
        poles: 4,
        fact: 'Pe crestele golașe, unde nu sunt copaci, marcajul e pictat pe stâlpi înalți și pe pietre. Pe ceață mergi doar până vezi următorul semn. Dacă nu-l mai vezi, te întorci la ultimul.',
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
        fact: 'Smirdarul este un arbust mic care crește numai la munte, sus, deasupra pădurilor. Florile de munte sunt ocrotite: le fotografiem, dar nu le culegem.',
      },
    },
    {
      segment: 2, from: 0.2, to: 0.9, type: 'windy-hat',
      config: {
        id: 'parang-palaria',
        title: 'Pălăria luată de vânt',
        text: 'Pe creasta golașă bate vântul tare. Ține-te bine de pălărie, Bubu!',
        fact: 'Pe creste vântul bate mult mai tare decât în vale, pentru că nu-l oprește nimic. Pălăriile de munte au un șnur pe care îl strângi sub bărbie, iar jnepenii cresc mici și deși, lipiți de pământ, ca să-i ferească vântul.',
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
        fact: 'Câinii ciobănești carpatini sunt mari și curajoși: păzesc oile de lupi și urși. Pe lângă o stână treci încet, ocolești turma, nu fugi și nu ridici bățul. Ciobanul își cheamă câinii.',
      },
    },
    {
      segment: 4, from: 0.25, to: 0.9, type: 'spring',
      config: {
        id: 'parang-izvorul',
        title: 'Izvorul',
        text: 'Lângă potecă curge un izvor. Bubu își umple apa: ține apăsat ca să curgă apa și ia degetul când ajunge în zona verde.',
        fact: 'Izvoarele de sus, de sub creste, au apă rece și curată, din zăpada topită. Pe munte bei des, câte puțin, chiar dacă nu ți-e sete: urcușul și soarele te usucă repede.',
      },
    },
    {
      segment: 5, from: 0.2, to: 0.9, type: 'cirque-lakes',
      config: {
        id: 'parang-lacurile',
        title: 'Lacurile din căldare',
        text: 'De pe marginea potecii se vede o căldare cu lacuri mici. Harta lui Bubu arată fiecare lac de sus, cu forma lui: găsește-l jos, în căldare, și atinge-l.',
        fact: 'Căldarea e o groapă mare săpată de un ghețar care a stat aici acum mii de ani. Când ghețarul s-a topit, apa a umplut gropile și s-au făcut lacurile glaciare. Parângul are zeci de astfel de lacuri.',
      },
    },
    {
      segment: 6, from: 0.25, to: 0.9, type: 'footbridge',
      config: {
        id: 'parang-podetul',
        title: 'Podețul',
        text: 'Poteca trece un pârâu pe un podeț de lemn, dar apele de primăvară i-au luat câteva scânduri. Ajut-o pe Bubu să-l repare: pune scânduri noi și bate cuiele.',
        holes: 4,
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
        text: 'La Cabana Groapa Seacă, pe tejghea stau ștampilele locurilor din Parâng. Cabanierul îți dă indicii: pune deoparte ștampilele care nu se potrivesc, iar pe cea rămasă apas-o în carnetul lui Bubu.',
        fact: 'Pe lângă Cabana Groapa Seacă trece Transalpina, cel mai înalt drum asfaltat din România: urcă până la 2145 m, în Pasul Urdele. Iarna drumul e închis, acoperit de zăpadă.',
      },
    },
    'zanoaga-stanei': {
      type: 'lunch',
      config: {
        id: 'parang-pranzul',
        title: 'Pauza de prânz',
        text: 'Lângă Lacul Zănoaga Stânei, Bubu face pauză de prânz. Ajut-o să-și pună în traistă mâncare bună pentru munte.',
        fact: 'Pe munte ai nevoie de mâncare care dă putere și nu se strică în rucsac: nuci, fructe uscate, pâine, brânză, mere. Și de apă multă, băută des, câte puțin.',
      },
    },
    'lacul-mandra': {
      type: 'reflection',
      config: {
        id: 'parang-oglinda',
        title: 'Oglinda lacului',
        text: 'Lacul Mândra e atât de liniștit încât muntele se vede în apă, cu susul în jos. Dar oglinda are goluri: completeaz-o!',
        fact: 'Lacul Mândra e cel mai înalt lac din Munții Parâng. E un lac glaciar: s-a format într-o groapă săpată de un ghețar, demult, iar apa lui e limpede și rece toată vara.',
      },
    },
    'saua-gruiu': {
      type: 'signpost',
      config: {
        id: 'parang-indicatorul',
        title: 'Indicatorul de la șa',
        text: 'La șa, potecile se despart. Pe stâlp sunt săgeți cu locul unde duce fiecare potecă, marcajul ei și cât durează drumul. Răspunde la întrebările lui Bubu atingând săgeata potrivită.',
        fact: 'Pe indicatoarele de munte timpul e socotit pentru un drumeț obișnuit, fără pauze. Marcajul desenat pe săgeată e cel pe care îl urmezi apoi pe copaci și pe pietre.',
      },
    },
    'parangu-mare': {
      type: 'peaks',
      config: {
        id: 'parang-cat-de-sus',
        title: 'Cât de sus suntem?',
        text: 'Bubu a urcat pe Parângu Mare, la 2519 m! Oare cât de sus e, față de cele mai înalte vârfuri din România? Pune fiecare nume pe muntele lui.',
        fact: 'Cele mai înalte trei vârfuri din România sunt în Munții Făgăraș: Moldoveanu (2544 m), Negoiu (2535 m) și Viștea Mare (2527 m). Imediat după ele vine Parângu Mare, cel mai înalt vârf din afara Făgărașului.',
      },
    },
    carja: {
      type: 'chamois',
      config: {
        id: 'parang-capra',
        title: 'Capra neagră',
        text: 'Pe stâncile de sub vârf stau capre negre. Nu ne apropiem, ca să nu le speriem: le căutăm de aici, cu lupa aparatului, și le fotografiem.',
        fact: 'Capra neagră sare din stâncă în stâncă fără să alunece: copitele ei au margini tari și o pernuță moale la mijloc. E ocrotită de lege, iar pe munte o privim doar de departe.',
      },
    },
    'parangul-mic': {
      type: 'boots',
      config: {
        id: 'parang-bocancii',
        title: 'Bocancii',
        text: 'Înainte de creastă, Bubu își leagă bine bocancii. Trece șiretul încrucișat, din gaură în gaură, până sus.',
        rows: 5,
        fact: 'Bocancii de munte țin glezna strânsă și au talpa groasă, cu crestături, ca să nu aluneci pe pietre. Legați bine, nu lasă piciorul să alunece în față la coborâre.',
      },
    },
    telescaun: {
      type: 'chairlift',
      config: {
        id: 'parang-telescaun',
        title: 'Urcarea pe telescaun',
        text: 'Bubu urcă spre creastă cu telescaunul. Ajut-o să urce în siguranță, pas cu pas. Nu te grăbi: scaunul o așteaptă.',
        fact: 'Pe telescaun stai cu spatele lipit de spătar și cobori bara de siguranță imediat ce te-ai așezat. O ridici abia când ajungi la stația de sus.',
      },
    },
  },
};
