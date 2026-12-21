// One entry per activity, in walking order. Journal entries are Bubu's memories.
export const tasks = [
  ['gift', 'Cutia care clipește', 'Din cutie a zburat Lică, un licurici cu o invitație la o petrecere secretă. Locul întâlnirii? Ghețarul Focul Viu!'],
  ['sparkles', 'Salturi de lumină', 'Lică a lăsat scântei în aer. Am sărit după ele și aproape că mi-am luat zborul!'],
  ['wings', 'Dansul fluturilor', 'Când m-am oprit, am văzut cum fluturii își deschid aripile. Tu ce culori ai observat?'],
  ['wheel', 'Roata de apă', 'Am montat paleta lipsă la podeț. Apa împinge paletele pe rând și învârte roata. La o moară, roata poate pune în mișcare pietrele care macină grâul.'],
  ['dandelions', 'Dorințe în vânt', 'Am pus câte o dorință la fiecare păpădie. Puful poartă semințele prin aer ca o parașută. Oare unde vor ateriza?'],
  ['blue', 'Semnul din pădure', 'Am urmărit un punct albastru pe fond alb. Pe munte verificăm împreună cu un adult și forma, și culoarea marcajului de pe traseul ales.'],
  ['birds', 'Balconul cu pene', 'Cu binoclul am văzut chiar și ciocurile păsărilor. Ce ai vrea să vezi de la un balcon de munte?'],
  ['kite', 'Zmeul lui Lică', 'Am desenat un șarpe colorat pe cer. Coada zmeului a trecut pe deasupra stâncilor de la Cetățile Ponorului.'],
  ['recycling', 'Poteca fără deșeuri', 'La Portal am sortat ambalajele cu Lică. Am pus cartonul în coșul albastru, iar plasticul și metalul în cel galben.'],
  ['peek', 'De-a v-ați ascunselea', 'Lică se pricepe la ascuns. Doar că uită să stingă luminița! În pădure îmi place să caut detalii mici.'],
  ['owls', 'Duetul bufnițelor', 'Am ascultat două bufnițe la marginea poienii. Una cânta mai gros, cealaltă mai subțire. Am ținut minte ordinea și am cântat cu ele!'],
  ['camp', 'Cortul de sărbătoare', 'În poiana Glăvoi am întins un cort în culorile apusului. Dacă ai dormi la cort, ce ți-ar plăcea să auzi dimineața?'],
  ['yellow', 'Spre Focul Viu', 'La Glăvoi am verificat indicatorul. Pentru ultima parte a jocului am schimbat punctul albastru cu cel galben.'],
  ['party', 'Surpriza din gheață', 'Am adunat o constelație întreagă cu Lică! Următoarea mea dorință e o plimbare în natură. Pe cine invităm?'],
].map(([type,title,fact])=>({type,config:{id:'apuseni-'+type,title,fact}}));
