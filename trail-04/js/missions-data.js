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
      segment: 0, from: 0.05, to: 0.99, type: 'leaf-rain',
      config: {
        id: 'nera-frunzele',
        title: 'Ploaia de frunze',
        text: 'Vântul scutură copacii și plouă cu frunze! Aleargă sub frunza cerută și prinde-o pentru ierbar.',
        fact: 'Toamna, frunzele își pierd culoarea verde și se văd culorile galbene și roșii care stăteau ascunse în ele. Apoi copacul le lasă să cadă, ca să treacă iarna fără ele.',
      },
    },
    {
      segment: 1, from: 0.05, to: 0.95, type: 'tortoise',
      config: {
        id: 'nera-testoasa',
        title: 'Țestoasa cu baterie solară',
        text: 'Țestoasa se încălzește doar la soare: el e „bateria” ei. Vântul a rupt crengi care țin umbră pe potecă. Aleargă înaintea ei și împinge-le la o parte!',
        fact: 'Corpul țestoasei nu face singur căldură, ca al tău. Ea se încălzește la soare și abia apoi merge și mănâncă. Iarna doarme îngropată în pământ. E ocrotită de lege: nu o ridicăm și nu o luăm acasă.',
      },
    },
    {
      segment: 2, from: 0.05, to: 0.95, type: 'stag',
      config: {
        id: 'nera-cerbul',
        title: 'Unu, doi, trei, cerbul!',
        text: 'Un cerb paște la marginea pădurii. Apropie-te de el din copac în copac, doar cât paște. Când ridică capul, rămâi nemișcată, ca o statuie!',
        fact: 'Toamna, cerbii masculi scot un răget puternic, numit boncănit. Așa își cheamă cerboaicele și îi avertizează pe ceilalți masculi. Coarnele le cad la sfârșitul iernii și le cresc altele, mai mari.',
      },
    },
    {
      segment: 3, from: 0.05, to: 0.95, type: 'jay-flight',
      config: {
        id: 'nera-gaita',
        title: 'Zbor de gaiță',
        text: 'Gaița e o pasăre cu pene albastre pe aripi. Toamna ascunde ghinde pentru iarnă. Zboară cu ea peste potecă, prinde ghinde din aer și lasă-le să cadă în poieni!',
        fact: 'O gaiță poate ascunde câteva mii de ghinde într-o toamnă. Pe cele mai multe le găsește iarna, dar pe unele le uită. Din ele cresc stejari: așa „plantează” gaițele păduri.',
      },
    },
    {
      segment: 4, from: 0.05, to: 0.95, type: 'logs',
      config: {
        id: 'nera-bustenii',
        title: 'Nu călca în noroi!',
        text: 'A plouat și poteca e numai noroi. Sari din buștean în buștean până pe uscat. Pe drum vei afla cine locuiește în lemnul bătrân.',
        fact: 'Un copac căzut nu e gunoi. În el trăiesc sute de feluri de ciuperci, gândaci și alte viețuitoare. Încet, îl fac pământ bun, din care cresc copaci tineri. De aceea, în parcurile naționale mulți bușteni sunt lăsați pe loc.',
      },
    },
  ],
  stations: {
    sasca: {
      type: 'backpack',
      config: {
        id: 'nera-rucsacul',
        title: 'Rucsacul ușor',
        tip: 'Patru lucruri, rucsac ușor',
        text: 'Alege ce îi trebuie azi lui Bubu. Un rucsac greu obosește!',
        fact: 'Pe munte, fiecare lucru în plus din rucsac te obosește. De aceea drumeții își fac rucsacul după o listă: apă, mâncare, haină de ploaie, ceva cald, lanternă și trusa de prim ajutor.',
      },
    },
    'pod-suspendat': {
      type: 'bridge-crossing',
      config: {
        id: 'nera-podul',
        title: 'Câte persoane pe pod?',
        tip: 'Trece-i pe toți peste pod.',
        text: 'Podul acesta se leagănă. Citește tăblița și trece-i pe toți pe malul celălalt!',
        fact: 'Pe un pod suspendat trec doar câțiva oameni deodată, cât scrie pe tăbliță. Mergem încet, ne ținem de cablu și nu legănăm podul. Copiii trec ținând de mână un adult.',
      },
    },
    tunele: {
      type: 'tunnel-bats',
      config: {
        id: 'nera-tunelele',
        title: 'Lumina jos, liliecii dorm',
        tip: 'Prin tunel, fără zgomot',
        text: 'În tunel e întuneric, iar pe tavan dorm lilieci. Luminează doar pe jos!',
        fact: 'Tunelurile de pe malul Nerei au fost săpate de oameni, cu mâna, acum mai bine de o sută de ani. Ziua, în ele dorm lilieci. Liliecii sunt ocrotiți: când trecem pe lângă ei, vorbim încet și ținem lumina jos.',
      },
    },
    'podul-beiului': {
      type: 'clean-water',
      config: {
        id: 'nera-apa',
        title: 'Cine trăiește în apa curată?',
        tip: 'Patru animale mici de sub pietre',
        text: 'Sub pietrele din pârâu trăiesc animale mici. Ridică pietrele și vezi cine sunt!',
        fact: 'Larva e puiul unei insecte. Larvele de sub pietre au nevoie de apă rece și fără murdărie. Oamenii de știință le caută ca să afle cât de curat e un râu.',
      },
    },
    'ochiul-beiului': {
      type: 'spring-lake',
      config: {
        id: 'nera-ochiul',
        title: 'De ce nu îngheață?',
        tip: 'Măsoară aerul și lacul, toamna și iarna.',
        text: 'Lacul acesta nu îngheață nici iarna. Măsoară aerul și lacul, ca să afli de ce.',
        fact: 'Ochiul Beiului primește mereu apă de sub pământ, dintr-un izvor numit izbuc. Sub pământ e aproape la fel de cald vara și iarna, așa că apa lacului are între 4 și 8 grade tot anul și nu îngheață niciodată.',
      },
    },
    beusnita: {
      type: 'travertine',
      config: {
        id: 'nera-cascada',
        title: 'Treptele de travertin',
        tip: 'Trei trepte de piatră',
        text: 'Apa cascadei lasă pe mușchi un strat de piatră. Construiește-i trei trepte!',
        fact: 'Piatra făcută de apă se numește travertin. Apa aduce calcar topit și îl lasă pe mușchiul ud. Cascada Beușnița are cam 15 metri și s-a construit așa în mii de ani.',
        album: 'hike/trail-04/tomita',
      },
    },
  },
};
