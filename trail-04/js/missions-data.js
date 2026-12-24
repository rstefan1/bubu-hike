/**
 * @file The missions of the Cheile Nerei hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). The stops open their 2D missions; those on the trail
 * are played in 3D (see missions.js). Bubu walks on her own; Tomiță the
 * squirrel goes the same way through the trees (see tomita.js).
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const NERA_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0.05, to: 0.99, type: 'leaf-key',
      config: {
        id: 'nera-frunzele',
        title: 'Cheia frunzelor',
        text: 'Pe potecă au căzut frunze din copaci diferiți. Ca să afli din ce copac e fiecare, răspunde la întrebări despre frunză: Da sau Nu. Așa lucrează și cei care studiază plantele, cu o „cheie de determinare”.',
        fact: 'Toamna, frunzele își pierd culoarea verde și se văd culorile galbene și roșii care stăteau ascunse în ele. Apoi copacul le lasă să cadă, ca să treacă iarna fără ele.',
      },
    },
    {
      segment: 1, from: 0.05, to: 0.95, type: 'tortoise',
      config: {
        id: 'nera-testoasa',
        title: 'Țestoasa de pe potecă',
        text: 'Pe stâncile însorite ale cheilor trăiește broasca țestoasă de uscat. Mergi pe urma ei, apoi stai nemișcată până trece spre stânci.',
        fact: 'Broasca țestoasă de uscat trăiește în sudul României, în locuri calde și pietroase, cum sunt Cheile Nerei. E ocrotită de lege: nu o luăm acasă, nu o ridicăm și nu o mutăm.',
      },
    },
    {
      segment: 2, from: 0.05, to: 0.95, type: 'mushroom',
      config: {
        id: 'nera-ciuperca',
        title: 'Ciuperca din carte',
        text: 'Lângă potecă a crescut o ciupercă. Seamănă cu ciuperca bună din cartea lui Bubu, dar oare e la fel? Găsește cele 4 diferențe.',
        fact: 'Unele ciuperci otrăvitoare seamănă foarte mult cu cele bune. Chiar și oamenii care știu multe despre ciuperci se pot înșela. De aceea, pe munte nu culegem ciuperci: le privim și le fotografiem.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.95, type: 'jay',
      config: {
        id: 'nera-gaita',
        title: 'Ghindele gaiței',
        text: 'Gaița e o pasăre cu pene albastre pe aripi. Toamna ascunde ghinde pentru iarnă. Uită-te bine unde le pune, apoi arată tu unde sunt.',
        fact: 'O gaiță poate ascunde câteva mii de ghinde într-o toamnă. Pe cele mai multe le găsește iarna, dar pe unele le uită. Din ele cresc stejari: așa „plantează” gaițele păduri.',
      },
    },
    {
      segment: 4, from: 0.05, to: 0.95, type: 'tree-height',
      config: {
        id: 'nera-fagul',
        title: 'Cât de înalt e fagul?',
        text: 'Pădurarii măsoară copacii fără să se urce în ei, doar cu un băț. Bubu ține bățul în față, cu brațul întins. Dă-te înapoi până când bățul acoperă tot fagul, de la rădăcină până în vârf.',
        fact: 'Bățul trebuie să fie cât brațul de lung. Când acoperă tot copacul, copacul e la fel de înalt cât ești tu de departe de el. Așa poți măsura orice copac doar numărând pașii până la el.',
      },
    },
  ],
  stations: {
    sasca: {
      type: 'backpack',
      config: {
        id: 'nera-rucsacul',
        title: 'Rucsacul ușor',
        tip: 'Pune în rucsac doar ce trebuie.',
        text: 'Bubu își face rucsacul pentru o zi de toamnă prin Cheile Nerei. Atinge lucrurile de pe masă ca să le pui în rucsac. Ia doar ce trebuie: cântarul arată cât de greu e rucsacul. Ia aminte: de pe grinda cântarului se uită la tine o veveriță. E Tomiță!',
        fact: 'Pe munte, fiecare lucru în plus din rucsac te obosește. De aceea drumeții își fac rucsacul după o listă: apă, mâncare, haină de ploaie, ceva cald, lanternă și trusa de prim ajutor.',
      },
    },
    'pod-suspendat': {
      type: 'bridge-crossing',
      config: {
        id: 'nera-podul',
        title: 'Câte persoane pe pod?',
        tip: 'Trece-i pe toți, cu cel mult trei pe pod.',
        text: 'Peste Nera trece un pod suspendat, care se leagănă. O familie, bunica și Bubu vor să treacă. Citește tăblița de la pod, apoi alege cine trece de fiecare dată. Încearcă să treacă toți din cât mai puține drumuri.',
        fact: 'Pe un pod suspendat trec doar câțiva oameni deodată, cât scrie pe tăbliță. Mergem încet, ne ținem de cablu și nu legănăm podul. Copiii trec ținând de mână un adult.',
      },
    },
    tunele: {
      type: 'tunnel-bats',
      config: {
        id: 'nera-tunelele',
        title: 'Lumina jos, liliecii dorm',
        tip: 'Ține lumina jos, pe potecă.',
        text: 'Poteca trece prin tuneluri săpate în stâncă, unde e întuneric. Bubu are o lanternă frontală, prinsă pe cap. Ține lumina pe jos, în fața ei, ca să vadă pe unde calcă. Pe tavan dorm lilieci: nu-i lumina!',
        fact: 'Tunelurile de pe malul Nerei au fost săpate de oameni, cu mâna, acum mai bine de o sută de ani. Ziua, în ele dorm lilieci. Liliecii sunt ocrotiți: când trecem pe lângă ei, vorbim încet și ținem lumina jos.',
      },
    },
    'podul-beiului': {
      type: 'clean-water',
      config: {
        id: 'nera-apa',
        title: 'Cine trăiește în apa curată?',
        tip: 'Ridică pietrele și vezi cine trăiește sub ele.',
        text: 'Pârâul Beu se varsă aici în Nera. Sub pietrele din apa mică trăiesc animale foarte mici, care ne spun cât de curată e apa. Ridică pietrele una câte una ca să le vezi, apoi pune-le la loc.',
        fact: 'Larvele de efemeră, de trihopter și de plecopter au nevoie de apă rece, cu mult oxigen și fără murdărie. Oamenii de știință le caută ca să afle cât de curat e un râu.',
      },
    },
    'ochiul-beiului': {
      type: 'spring-lake',
      config: {
        id: 'nera-ochiul',
        title: 'De ce nu îngheață?',
        tip: 'Măsoară aerul, pârâul și lacul.',
        text: 'Lacul Ochiul Beiului are o apă albastră-verzuie și nu îngheață nici în cea mai rece iarnă. Măsoară cu termometrul aerul, pârâul și lacul, ca să afli de ce.',
        fact: 'Ochiul Beiului primește mereu apă de sub pământ, dintr-un izvor numit izbuc. Sub pământ e aproape la fel de cald vara și iarna, așa că apa lacului are între 4 și 8 grade tot anul și nu îngheață niciodată.',
      },
    },
    beusnita: {
      type: 'travertine',
      config: {
        id: 'nera-cascada',
        title: 'Treptele de travertin',
        tip: 'Construiește treptele cascadei.',
        text: 'Ai ajuns la Cascada Beușnița! Apa ei are în ea calcar topit, care se depune încet pe mușchiul ud și se face piatră. Ajută cascada să-și construiască treptele, apoi pune ștampila în carnetul lui Bubu.',
        fact: 'Piatra pe care o construiește apa din calcar se numește travertin. Cascada Beușnița are cam 15 metri și și-a făcut treptele în mii de ani, câte puțin în fiecare an.',
        album: 'hike/trail-04/tomita',
      },
    },
  },
};
