// One entry per activity, in walking order. Journal entries are Bubu's memories.
export const tasks = [
  ['gift', 'Cutia care clipește', 'Din cutie a zburat Lică, un licurici cu o invitație la o petrecere secretă. Locul întâlnirii? Ghețarul Focul Viu!'],
  ['sparkles', 'Salturi de lumină', 'Lică a lăsat scântei în aer. Am sărit după ele și aproape că mi-am luat zborul!'],
  ['bee-dance', 'Dansul albinei', 'Am citit dansul unei albine! Pe fagure, în sus înseamnă spre soare, iar un dans mai lung înseamnă o floare mai îndepărtată. Așa își spun albinele unde găsesc nectar.'],
  ['leaf-boat', 'Barca de frunză', 'Barca mea a plutit până la ponor, gaura prin care pârâul intră în pământ. Apa curge mai departe prin peșteri și iese din nou la lumină printr-un izbuc.'],
  ['trail-marks', 'Echipa de marcaje', 'Am revopsit semnele șterse, iar o familie rătăcită a găsit drumul! Soarele și ploaia decolorează vopseaua, așa că echipele de marcaj refac semnele. Pe munte urmărim și forma, și culoarea: aici, un punct albastru pe alb.'],
  ['echo', 'Ecoul', 'Am strigat din balcon, iar pereții mi-au răspuns! Sunetul merge cam 340 de metri pe secundă. Când ecoul vine după 2 secunde, sunetul a mers o secundă până la perete și una înapoi. Peretele e deci la vreo 340 de metri.'],
  ['kite', 'Zmeul lui Lică', 'Zmeul a trecut peste arcuri de stâncă și pe sub ele! Când alerg, aerul îl împinge mai tare și urcă. Când mă opresc, coboară. Așa, coada lui a strâns șase panglici.'],
  ['recycling', 'Coș de trei puncte', 'La Portal am strâns ambalajele și le-am aruncat ca la baschet: hârtia și cartonul în coșul albastru, plasticul și metalul în cel galben, sticla în cel verde. Pe munte, luăm ambalajele acasă, în rucsac!'],
  ['hide', 'Acum se ascunde Bubu', 'M-am strecurat din ciupercă în ciupercă și Lică nu m-a mai găsit! Ciuperca roșie cu puncte albe se numește muscariță. E otrăvitoare, așa că doar o privim. Sub una se ascundea și un arici.'],
  ['camp', 'Cortul de sărbătoare', 'În poiana Glăvoi am întins un cort în culorile apusului. Dacă ai dormi la cort, ce ți-ar plăcea să auzi dimineața?'],
  ['firefly-train', 'Trenul de licurici', 'Opt licurici au venit după mine, ca vagoanele unui tren! Licuricii își fac singuri lumina, în corp, și o folosesc ca să se găsească între ei. În natură îi privim, dar nu îi prindem.'],
  ['party', 'Surpriza din gheață', 'Am adunat o constelație întreagă cu Lică! Următoarea mea dorință e o plimbare în natură. Pe cine invităm?'],
].map(([type,title,fact])=>({type,config:{id:'apuseni-'+type,title,fact}}));
