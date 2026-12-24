/**
 * @file The missions of the Bucegi winter hike: one at every stop and one on
 * every stretch of the trail, each with a mechanic of its own (the plan is
 * kept with the user). The stops open their 2D missions; those on the trail
 * are played in 3D (see missions.js). Bubu goes on her own, in her winter
 * hat, and gathers what she needs for a snowman (see snowman.js).
 */

/** @type {import('../../shared/js/missions/director.js').MissionPlan} */
export const BUCEGI_MISSIONS = {
  travel: [
    {
      segment: 0, from: 0, to: 0.95, type: 'cable-car',
      config: {
        id: 'bucegi-telecabina',
        title: 'Telecabina în echilibru',
        text: 'Cabana de sus așteaptă mâncare și lemne. Cară lăzile în telecabină, ca să cântărească la fel în stânga și în dreapta. Apoi urcă și ține cabina dreaptă când bate vântul!',
        fact: 'Când urci pe munte, aerul se răcește cu aproximativ 6 grade la fiecare 1000 de metri. De aceea pe vârfuri e zăpadă și când jos, în oraș, s-a topit.',
      },
    },
    {
      segment: 1, from: 0.03, to: 0.92, type: 'rime',
      config: {
        id: 'bucegi-chiciura',
        title: 'Chiciura',
        text: 'Pe platou, ceața înghețată lasă pe pietre pene albe de gheață: chiciura. Ele cresc spre vânt. Află de unde bate vântul la fiecare stâncă și adăpostește-te pe partea cealaltă.',
        fact: 'Chiciura se face când picăturile mici de ceață, mai reci de 0 °C, îngheață pe loc când ating ceva. Penele cresc spre vânt și pot ajunge cât o palmă de lungi.',
      },
    },
    {
      segment: 2, from: 0.03, to: 0.45, type: 'snowshoes',
      config: {
        id: 'bucegi-rachete',
        title: 'Rachetele',
        text: 'După Sfinx, zăpada e adâncă și moale, și Bubu se afundă. Ajut-o să-și pună rachetele de zăpadă: bocancul pe rachetă, apoi cele două curele. Pe urmă compară urmele.',
        fact: 'Rachetele de zăpadă se folosesc de mii de ani. Primele erau din lemn și piele, împletite ca o plasă; azi sunt din aluminiu și plastic, cu gheare dedesubt, ca să nu alunece pe gheață.',
      },
    },
    {
      segment: 2, from: 0.5, to: 0.95, type: 'sundial',
      config: {
        id: 'bucegi-ceas-solar',
        title: 'Ceasul din zăpadă',
        text: 'Pe platou, drumeții au pus pietre în jurul unui stâlp, una pentru fiecare oră: un ceas solar. Mergi unde cade umbra ca să afli ora, apoi numără cât mai e lumină până apune soarele.',
        fact: 'În ianuarie soarele răsare pe la 8 și apune pe la 17: ziua e cu aproape șase ore mai scurtă decât vara. De aceea, iarna, drumeții pornesc dis-de-dimineață.',
      },
    },
    {
      segment: 3, from: 0.04, to: 0.94, type: 'frostnip',
      config: {
        id: 'bucegi-degeraturi',
        title: 'Semnele frigului',
        text: 'Când pielea îngheață, mai întâi se face albă și nu se mai simte: așa începe o degerătură. Ajut-o pe fetița de pe potecă, pas cu pas, apoi du-o cu tatăl ei la cabană.',
        fact: 'Degerăturile apar mai ales pe obraji, nas, urechi și degete. Le ferești cu căciulă, fular și mănuși, și cu haine uscate: pielea udă îngheață mult mai repede.',
      },
    },
  ],
  stations: {
    busteni: {
      type: 'layers',
      config: {
        id: 'bucegi-straturi',
        title: 'Îmbrăcat în straturi',
        tip: 'Atinge hainele în ordine: de la piele în afară.',
        text: 'Sus, pe platou, e mult mai frig decât în Bușteni și bate vântul. Drumeții se îmbracă în straturi, unul peste altul. Atinge hainele de pe bancă în ordinea în care le pune Bubu: de la piele în afară. Pe drum, Bubu vrea să adune ce-i trebuie pentru un om de zăpadă: când vezi lângă potecă un bulgăre, o pietricică sau o crenguță căzută, apropie-te de ele!',
        fact: 'Între straturi rămâne aer cald, care te ține de cald mai bine decât o singură haină groasă. Când urci și te încălzești, poți da jos un strat, ca să nu transpiri.',
      },
    },
    babele: {
      type: 'erosion',
      config: {
        id: 'bucegi-babele',
        title: 'Sculptorul vânt',
        tip: 'Alege o unealtă și freacă stânca, până se face ciupercă.',
        text: 'Babele sunt stânci în formă de ciupercă. Nu le-a sculptat nimeni cu dalta: le-au lucrat vântul, ploaia și înghețul, mii de ani. Alege câte o unealtă a naturii și freacă piatra cu ea, până se face ciupercă.',
        fact: 'Vântul de pe platou duce cu el nisip și cristale de gheață, care lovesc piatra mai ales aproape de pământ. Așa s-au subțiat „picioarele” Babelor și al Sfinxului, iar „pălăriile” din piatră tare au rămas.',
      },
    },
    sfinxul: {
      type: 'sphinx',
      config: {
        id: 'bucegi-sfinxul',
        title: 'Fața din piatră',
        tip: 'Ocolește stânca până vezi fața, apoi fă poza.',
        text: 'Sfinxul e o stâncă înaltă cât o casă cu două etaje. De aproape pare o piatră oarecare, dar dintr-un singur loc seamănă cu un cap de om, văzut din profil. Ocolește stânca până găsești fața, apoi fă-i o poză.',
        fact: 'Sfinxul din Bucegi are cam 8 metri înălțime și stă la 2216 metri. Forma lui, ca și a Babelor, au sculptat-o vântul, ploaia și înghețul, în mii de ani.',
      },
    },
    platou: {
      type: 'avalanche',
      config: {
        id: 'bucegi-avalansa',
        title: 'Unde nu mergem: avalanșa',
        tip: 'Măsoară fiecare pantă, apoi alege drumul sigur.',
        text: 'O avalanșă e zăpadă multă care pornește la vale pe o pantă. Zăpada alunecă cel mai ușor pe pantele înclinate între 30 și 45 de grade. Măsoară cele patru pante cu clinometrul (un aparat care arată cât de înclinată e o pantă), apoi alege pe unde urcă Bubu în siguranță.',
        fact: 'Iarna, salvamontiștii și meteorologii scriu în fiecare zi buletinul de avalanșe: arată, pe trepte de la 1 la 5, cât de mare e pericolul în fiecare masiv. Drumeții îl citesc înainte de a pleca pe munte.',
      },
    },
    'piatra-arsa': {
      type: 'snowflake',
      config: {
        id: 'bucegi-fulgul',
        title: 'Fulgul de nea',
        tip: 'Desenează pe un braț al fulgului.',
        text: 'La Cabana Piatra Arsă se lasă seara. Desenează un fulg de nea: tot ce desenezi pe un braț apare pe toate cele șase, ca la fulgii adevărați. Apoi Bubu face omul de zăpadă din ce a adunat pe drum.',
        fact: 'Fulgii au șase brațe pentru că gheața crește în formă de hexagon (un poligon cu șase laturi). Un fulg cade încet: îi ia cam o oră să coboare dintr-un nor până la pământ.',
        storeKey: 'hike/trail-05/platou/snowman',
      },
    },
  },
};
