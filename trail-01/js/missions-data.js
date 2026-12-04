/**
 * @file The missions of the Apuseni hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). Theme of the hike: the water that disappears into
 * the limestone and comes out again.
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const APUSENI_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.05, to: 0.72, type: 'blueberries',
      config: {
        id: 'apuseni-afine',
        title: 'Afinele',
        text: 'Pe lângă potecă cresc tufe de afine. La fiecare popas, atinge tufa cu afine coapte, albastre-închis. Pe cele verzi le lăsăm să se coacă.',
        pairs: 4,
        fact: 'Afinele cresc în tufe mici, cât până la genunchi, în pădurile de molid și în poienile de munte. Se coc vara, în iulie și august.',
      },
    },
    {
      // (right after the blueberries, out on the open plateau again)
      segment: 0, from: 0.72, to: 0.97, type: 'compass',
      config: {
        id: 'apuseni-busola',
        title: 'Busola pe platou',
        text: 'Am ieșit într-o poiană unde se despart trei poteci și nu se vede niciun marcaj. Bubu scoate harta și busola. Acul roșu al busolei arată mereu spre nord. Întoarce harta până când N de pe ea arată în aceeași parte, apoi alege poteca.',
        notBefore: 0.64,
        fact: 'Acul busolei e un magnet mic, care se întoarce mereu spre nord. Pe platoul Padiș ceața vine repede și potecile se despart des, așa că drumeții au la ei hartă și busolă. Întâi întorci harta după busolă, apoi alegi drumul.',
      },
    },
    {
      // (in the forest, where the trail climbs and then goes down: the places match the slopes of the profile)
      segment: 1, from: 0.05, to: 0.45, type: 'trekking-poles',
      config: {
        id: 'apuseni-bete',
        title: 'Bețele de drumeție',
        text: 'Bețele de drumeție te ajută să mergi pe pantă. Se fac mai lungi sau mai scurte, ca o lunetă. Trage de mânerul bățului până când cotul face un unghi drept, ca litera L.',
        at: [0.2, 0.38],
        fact: 'La urcare scurtăm bețele, pentru că pământul din fața noastră e mai sus. La coborâre le lungim, ca să ne sprijinim mai jos, în fața noastră. Cu cotul în unghi drept, brațele obosesc mai greu.',
      },
    },
    {
      segment: 1, from: 0.45, to: 0.97, type: 'dolines',
      config: {
        id: 'apuseni-doline',
        title: 'Dolinele',
        text: 'O dolină e o groapă rotundă ca o pâlnie, făcută de apa care topește încet piatra de calcar. La fiecare popas, dolinele din iarba de sub potecă au un contur auriu. Numără-le și alege câte sunt.',
        counts: [2, 3, 4],
        // (out of the forest, among the limestone rocks)
        notBefore: 0.55,
        fact: 'Pe platoul Padiș sunt foarte multe doline. Apa de ploaie se scurge prin fundul lor, în crăpăturile calcarului, și ajunge în peșteri.',
      },
    },
    {
      segment: 2, from: 0.05, to: 0.94, type: 'cables',
      config: {
        id: 'apuseni-cabluri',
        title: 'Cablurile',
        text: 'Coborâm spre peșteră pe stâncă și pe trepte. La fiecare inel din stâncă, prinde de cablu carabiniera, cârligul de metal care te ține să nu cazi.',
        anchors: 4,
        fact: 'Unde poteca e foarte abruptă, în stâncă sunt prinse cabluri și lanțuri de oțel. Te ții de ele când urci sau cobori, ca să nu aluneci.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.66, type: 'mud-tracks',
      config: {
        id: 'apuseni-urme',
        title: 'Urmele din noroi',
        text: 'După ploaie, poteca prin pădure e plină de noroi, și animalele și-au lăsat urmele în el. Ghicește cine a trecut pe aici.',
        tracks: [
          { animal: 'deer', hint: 'Urma are două jumătăți ascuțite: e o copită despicată.', says: 'Copita cerbului e despicată în două. Cerbii trec des prin poienile pădurii.' },
          { animal: 'fox', hint: 'Urma e mică, cu patru degete, ca a unui cățel.', says: 'Vulpea calcă ușor și își pune labele una în fața celeilalte, ca pe o linie.' },
          { animal: 'bear', hint: 'Urma e mare și lată, cu cinci degete cu gheare.', says: 'Urma ursului seamănă cu a unui om desculț, dar are gheare. Ursul ocolește oamenii, dacă îl auzi de departe.' },
        ],
        fact: 'În pădurile din Apuseni trăiesc urși, cerbi și vulpi. Pe potecă vorbim între noi: animalele ne aud de departe și se feresc din calea noastră.',
      },
    },
    {
      // (right after the tracks, where the trail climbs steeply out of the forest)
      segment: 3, from: 0.66, to: 0.97, type: 'serpentine',
      config: {
        id: 'apuseni-serpentina',
        title: 'Serpentina',
        text: 'Poteca urcă pe o pantă abruptă din pădure. Desenează cu degetul drumul de jos până sus. Dacă îl tragi drept în sus, e prea abrupt. Fă-l în zigzag, de la o margine la alta: așa se numește serpentină.',
        fact: 'Pe pantele abrupte, potecile urcă în serpentine, adică în zigzag. Așa urci mai ușor, iar apa de ploaie nu sapă poteca și nu duce pământul la vale. De aceea nu tăiem serpentinele pe scurtătură.',
      },
    },
    {
      segment: 4, from: 0.05, to: 0.9, type: 'storm',
      config: {
        id: 'apuseni-furtuna',
        title: 'Furtuna de după-amiază',
        text: 'Vara, după-amiaza, la munte vin des furtuni. Dacă ne prinde una pe drum, alegem un loc sigur unde să așteptăm.',
        fact: 'Pe munte pornim dimineața devreme, pentru că furtunile de vară vin de obicei după-amiaza. Când tună, coborâm de pe creastă și ne ferim de copacii singuri.',
      },
    },
  ],
  stations: {
    'focul-viu': {
      type: 'sunbeam',
      config: {
        id: 'apuseni-raza',
        title: 'Raza de soare',
        text: 'În peștera cu gheață intră o rază de soare. Întoarce oglinzile ca raza să ajungă până la gheață.',
        fact: 'Ghețarul Focul Viu e o peșteră în care gheața nu se topește nici vara. Când intră soarele, lumina se joacă pe gheață ca niște flăcări: de aici îi vine numele.',
      },
    },
    'poiana-glavoi': {
      type: 'tulnic',
      config: {
        id: 'apuseni-tulnic',
        title: 'Tulnicul moților',
        text: 'În poiană, o femeie cântă la tulnic, un corn lung de lemn. Ascultă chemarea, apoi cânt-o și tu la fel, cu sunete lungi și scurte.',
        calls: ['LSS', 'SLSL', 'LLSSL'],
        fact: 'Tulnicul e un corn din lemn de brad, mai lung decât un om. Demult, moții din Apuseni își trimiteau cu el vești de pe un deal pe altul.',
      },
    },
    portalul: {
      type: 'cave-memory',
      config: {
        id: 'apuseni-pestera',
        title: 'Stalactită sau stalagmită?',
        text: 'Ne uităm în gura peșterii. Găsește perechile de cartonașe și citește ce e pe fiecare.',
        motifs: ['stalactite', 'stalagmite', 'column', 'bat'],
        doneText: 'Știi acum ce crește în peșteră!',
        fact: 'Stalactitele atârnă din tavan, iar stalagmitele cresc din podea. Când se unesc, se face o coloană. Cresc foarte încet: un centimetru în zeci sau sute de ani.',
      },
    },
    balcoanele: {
      type: 'portal-photo',
      config: {
        id: 'apuseni-portal',
        title: 'Fotografia portalului',
        text: 'De la balcon se vede intrarea uriașă a peșterii. Depărtează imaginea până încape tot portalul în poză, apoi fotografiază-l.',
        fact: 'Portalul Cetăților Ponorului e una dintre cele mai mari intrări de peșteră din România: are peste 70 de metri înălțime. Lângă el, un om pare cât o furnică.',
      },
    },
    'poiana-ponor': {
      type: 'drop-path',
      config: {
        id: 'apuseni-picatura',
        title: 'Drumul picăturii',
        text: 'Unde se duce apa din Poiana Ponor? Urmărește o picătură de ploaie: alege, pe rând, pe unde trece.',
        fact: 'Ponorul e gaura prin care un pârâu intră în pământ. Izbucul e locul unde apa iese din nou la lumină. În Poiana Ponor le vezi pe amândouă.',
      },
    },
    'cabana-padis': {
      type: 'map',
      config: {
        id: 'apuseni-harta',
        title: 'Harta',
        text: 'Găsește pe hartă drumul de la cabană până la Poiana Ponor. Pe drum se ascund trei izvoare: le găsești?',
        hidden: 3,
        doneText: 'Drumul e marcat cu punct albastru!',
        fact: 'Potecile de munte sunt marcate cu semne pictate pe copaci și pe pietre: bandă, cruce, triunghi sau punct, roșu, albastru sau galben. Spre Cetățile Ponorului urmezi punctul albastru.',
      },
    },
  },
};
