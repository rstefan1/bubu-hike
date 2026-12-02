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
      segment: 0, from: 0.06, to: 0.94, type: 'blueberries',
      config: {
        id: 'apuseni-afine',
        title: 'Afinele',
        text: 'Pe lângă potecă cresc tufe de afine. La fiecare popas, atinge tufa cu afine coapte, albastre-închis. Pe cele verzi le lăsăm să se coacă.',
        pairs: 4,
        fact: 'Afinele cresc în tufe mici, cât până la genunchi, în pădurile de molid și în poienile de munte. Se coc vara, în iulie și august.',
      },
    },
    {
      segment: 1, from: 0.05, to: 0.94, type: 'dolines',
      config: {
        id: 'apuseni-doline',
        title: 'Dolinele',
        text: 'O dolină e o groapă rotundă ca o pâlnie, făcută de apa care topește încet piatra de calcar. La fiecare popas, numără dolinele întregi din poiană.',
        counts: [2, 3, 4],
        fact: 'Pe platoul Padiș sunt foarte multe doline. Apa de ploaie se scurge prin fundul lor, în crăpăturile calcarului, și ajunge în peșteri.',
      },
    },
    {
      segment: 2, from: 0.05, to: 0.94, type: 'cables',
      config: {
        id: 'apuseni-cabluri',
        title: 'Cablurile',
        text: 'Coborâm spre peșteră pe stâncă și pe trepte. La fiecare inel din stâncă, prinde carabiniera de cablu.',
        anchors: 4,
        fact: 'Pe porțiunile abrupte ale traseelor montane sunt prinse în stâncă cabluri și lanțuri de oțel, de care te ții când urci sau cobori. La coborârea spre portalul Cetăților Ponorului sunt trepte și balustrade.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.94, type: 'mud-tracks',
      config: {
        id: 'apuseni-urme',
        title: 'Urmele din noroi',
        text: 'După ploaie, poteca prin pădure e plină de noroi, și animalele și-au lăsat urmele în el. Ghicește cine a trecut pe aici.',
        tracks: [
          { animal: 'deer', hint: 'Urma are două jumătăți ascuțite: e o copită despicată.', says: 'Copita cerbului e despicată în două. Cerbii trec des prin poienile pădurii.' },
          { animal: 'fox', hint: 'Urma e mică, cu patru degete, ca a unui cățel.', says: 'Vulpea calcă ușor și își pune labele una în fața celeilalte, ca pe o linie.' },
          { animal: 'bear', hint: 'Urma e mare și lată, cu cinci degete cu gheare.', says: 'Urma ursului seamănă cu a unui om desculț, dar are gheare. Ursul ocolește oamenii, dacă îl auzi de departe.' },
        ],
        fact: 'Urșii, cerbii și vulpile trăiesc în pădurile din Munții Apuseni. Pe munte vorbim și facem zgomot pe potecă: animalele ne aud de departe și se feresc din calea noastră.',
      },
    },
    {
      segment: 4, from: 0.1, to: 0.9, type: 'storm',
      config: {
        id: 'apuseni-furtuna',
        title: 'Furtuna de după-amiază',
        text: 'Vara, după-amiaza, la munte vin des furtuni. Dacă ne prinde una pe drum, alegem un loc sigur unde să așteptăm.',
        fact: 'Pe munte pornim la drum dimineața devreme: furtunile de vară vin de obicei după-amiaza. Când tună, coborâm de pe creste și ne ferim de copacii singuri și de apă.',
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
        fact: 'Ghețarul Focul Viu e o peșteră în care gheața nu se topește nici vara. Când soarele intră pe deschiderea mare a peșterii, lumina se joacă pe gheață ca niște flăcări: de aici îi vine numele.',
      },
    },
    'poiana-glavoi': {
      type: 'tulnic',
      config: {
        id: 'apuseni-tulnic',
        title: 'Tulnicul moților',
        text: 'În poiană, o tulnicăreasă cântă la tulnic. Ascultă chemarea, apoi cânt-o și tu la fel, cu sunete lungi și scurte.',
        calls: ['LSS', 'SLSL', 'LLSSL'],
        fact: 'Tulnicul e un fel de bucium foarte lung, făcut din lemn de brad, al moților din Munții Apuseni. Demult, oamenii își trimiteau cu el vești de pe un deal pe altul.',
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
        fact: 'Stalactitele atârnă din tavan, iar stalagmitele cresc din podea, din picăturile de apă cu calcar. Când se unesc, se face o coloană. Cresc foarte încet: un centimetru în zeci sau sute de ani.',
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
        fact: 'Ponorul e locul unde un pârâu intră în pământ, iar izbucul e locul unde apa iese din nou la lumină. În Poiana Ponor le vezi pe amândouă: apa iese dintr-un izbuc, curge prin poiană și dispare într-un ponor.',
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
        fact: 'Pe munte, potecile sunt marcate cu semne pictate pe copaci și pe pietre: o bandă, o cruce, un triunghi sau un punct, roșu, albastru sau galben. Spre Cetățile Ponorului mergi pe punctul albastru.',
      },
    },
  },
};
