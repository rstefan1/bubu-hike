import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,cylinder,ball,line,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {table} from '../../mountain/three/table.js';
import {cave} from './places.js';

const gold=0xffd049,green=0x519931,water=0x32bdfb,wood=0x924e26,white=0xfff3cf;
const $=q=>document.querySelector(q);
const shuffle=a=>{
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};
function fir(p,x,y,z=0){
  cylinder(p,wood,x,y+.35,z,.12,.17,.85);
  cylinder(p,0x1d6136,x,y+1,z,.02,.72,1.6);
}
function ring(p,x,y,z,r,color=gold){
  return mesh(p,color,new T.TorusGeometry(r,.065,8,36),x,y,z);
}
function trail(p,points,color=gold,r=.075){
  line(p,color,points.map(([x,y])=>[x,y,.18]),r,36);
}
export function challenge({type,config},index,tone,done){
  const board=table(),{root:p,label}=board;
  const actions=$('#actions'),tip=$('#tip');
  $('#count').textContent='MISIUNEA '+(index+1)+' / 14';
  $('#title').textContent=config.title;
  let round=0,locked=false;
  const timers=new Set();
  function later(fn,ms){
    const id=setTimeout(()=>{timers.delete(id);fn();},ms);
    timers.add(id);
  }
  function prompt(text){
    tip.textContent=text;
    actions.replaceChildren();
    board.clear();
  }
  function button(text,fn){
    const b=document.createElement('button');
    b.textContent=text;
    b.onclick=()=>{if(!locked)fn();};
    actions.append(b);
  }
  function retry(text){
    tip.textContent=text;
    tone(176);
  }
  function next(n,draw){
    tone(760);
    if(++round===n)done();
    else draw();
  }
  function choose(options,answer,fn,hint){
    for(const opt of options)button(opt,()=>opt===answer?fn():retry(hint));
  }
  function map(){
    prompt('Găsește cele trei izvoare albastre de lângă drumul spre Poiana Ponor.');
    board.surface.material.color.setHex(0x719b44);
    const route=[[-4,-2],[-2.8,.4],[-1.4,-.9],[1,.65],[2.5,-.4],[4,2]];
    trail(p,route,white,.16);
    for(const [x,y] of route)ball(p,0x1149bf,x,y,.32,.14);
    for(const [x,y] of [[-4,.3],[.3,-2.8],[3.95,-2.1],[-1.42,.84]])fir(p,x,y,.24);
    box(p,wood,-4,-1.84,.5,.92,.72,.68);
    cylinder(p,0xb53123,-4,-1.24,.5,0,.91,.7,4).rotation.y=.8;
    label(p,'Padiș',-3.86,-2.64,.42);
    label(p,'Poiana Ponor',3.3,2.49,.4,3);
    for(const [x,y] of [[-2.8,1.73],[-1.5,-2.26],[1.84,1.44]]){
      const spring=group(p,x,y,.1);
      ball(spring,0x426876,0,0,0,.69,.56,.14);
      ball(spring,water,0,0,.12,.59,.47,.12);
      ring(spring,0,0,.24,.28,white).scale.y=.65;
      spring.userData.tap=()=>{
        delete spring.userData.tap;
        ring(spring,0,0,.27,.68);
        tone(550+round*140);
        if(++round===config.hidden)done();
        else tip.textContent='Izvoare găsite: '+round+' / '+config.hidden;
      };
    }
  }
  function berries(){
    prompt('Atinge tufa cu afine coapte, albastre-închis.  '+(round+1)+' / '+config.pairs);
    const ripe=Math.random()<.5?-1:1;
    for(const side of [-1,1]){
      const bush=group(p,2.38*side,-.13,.18);
      ball(bush,0x3c7927,0,0,0,1.86,1.84,.5);
      for(let i=0;i<42;i++){
        const a=i*2.4,r=Math.sqrt(i/42)*1.71;
        ball(bush,i%2?green:0x86b234,Math.sin(a)*r,Math.cos(a)*r,.47,.39,.66,.16).rotation.z=-a;
      }
      for(let i=0;i<11;i++){
        const a=i*2.4+round,r=Math.sqrt(i/10)*1.51;
        const x=Math.sin(a)*r,y=Math.cos(a)*r;
        ball(bush,side===ripe?0x243888:0x9ed249,x,y,.86,.337);
        ball(bush,side===ripe?0x131d47:green,x,y,1.18,.114,.114,.04);
      }
      bush.userData.tap=()=>side===ripe?next(config.pairs,berries):retry('Acestea sunt verzi. Caută afinele albastre.');
    }
  }
  function compass(){
    prompt('Rotește harta până când N arată în direcția acului roșu.');
    const disk=group(p,0,-.25,0);
    cylinder(disk,0xeccd8d,0,0,.1,2.39,2.39,.2,48).rotation.x=Math.PI/2;
    for(const x of [-1.6,0,1.6])trail(disk,[[0,-1.9],[0,-.32],[x,1.05]],x===1.6?0x164da2:wood);
    label(disk,'N',0,1.73,.32,1.76,'#172f20');
    cylinder(p,0xe82720,0,2.48,.26,.02,.24,.77);
    let angle=1;
    disk.rotation.z=-Math.PI/2;
    function turn(d){
      angle=(angle+d+4)%4;
      disk.rotation.z=-angle*Math.PI/2;
      if(!angle){
        tip.textContent='Harta e orientată! Pe unde continuă linia albastră?';
        actions.replaceChildren();
        choose(['Stânga','Înainte','Dreapta'],'Dreapta',done,'Urmărește linia albastră de jos în sus.');
      }
    }
    button('↶ Stânga',()=>turn(-1));
    button('Dreapta ↷',()=>turn(1));
  }
  function waterPath(){
    const names=['Ploaie','Pârâu','Ponor','Peșteră','Izbuc'];
    const points=[[-4,2],[-2,.8],[-.65,-.5],[1,-1.85],[3.8,.55]];
    prompt(['Ce se formează din apa care curge prin poiană?','Pe unde intră apa în pământ?','Prin ce loc întunecos curge apa?','Unde revine apa la lumină?'][round]);
    box(p,wood,0,-1.52,0,9.94,2.89,.2);
    for(const x of [-4,-3.55,-4.38])ball(p,white,x,2.17,.48,.56,.4,.43);
    for(let i=0;i<4;i++){
      const [x,y]=points[i+1];
      trail(p,[points[i],points[i+1]],i<round?water:0x33262b,.18);
      if(i<round)label(p,names[i+1],x,y+.42,.52,1.98);
    }
    const [x,y]=points[round];
    ball(p,water,x,y,.51,.28,.36,.28);
    fir(p,1.5,.1);
    choose(shuffle(names.slice(1)),names[round+1],()=>next(4,waterPath),'Urmărește picătura. Ponorul e intrarea, izbucul e ieșirea.');
  }
  function poles(){
    const slope=round?-.33:.33;
    prompt((round?'Coborâre':'Urcare')+' · Reglează bățul până când antebrațul e orizontal și cotul formează un L.');
    box(p,green,0,-1.56,0,9,.22,.52).rotation.z=slope;
    ball(p,0xffcb97,-.74,2,.48,.53);
    box(p,0xcc3c27,-.78,.6,.35,.92,1.68,.48,.18);
    for(const d of [-1,1])trail(p,[[-.8,-.2],[-.83+d*.42,-1.8-d*-.12]],0x183354,.2);
    box(p,white,-.36,1,.75,.32,1.15,.42,.12);
    const base=-1.56+Math.tan(slope)*1.47;
    let size=2;
    const stick=box(p,0xe3e9ee,1.47,0,.53,.14,1,.14);
    const hand=ball(p,0xffcb97,1.47,0,.76,.26);
    const forearm=box(p,white,.55,0,.75,1,.3,.38,.12);
    function adjust(d){
      size=T.MathUtils.clamp(size+d,1,3.25);
      stick.position.y=base+size/2;
      stick.scale.y=size;
      hand.position.y=base+size;
      const dy=base+size-.45;
      forearm.position.y=.45+dy/2;
      forearm.rotation.z=Math.atan2(dy,1.83);
      forearm.scale.x=Math.hypot(dy,1.83);
    }
    adjust(0);
    button('− Scurtează',()=>adjust(-.25));
    button('+ Lungește',()=>adjust(.25));
    button('Verifică',()=>Math.abs(forearm.rotation.z)<.06?next(2,poles):retry(hand.position.y>.45?'Mâna e prea sus. Scurtează bățul.':'Mâna e prea jos. Lungește bățul.'));
  }
  function dolines(){
    prompt('Numără dolinele cu margine aurie.  '+(round+1)+' / 3');
    board.surface.material.color.setHex(0x80a347);
    const count=config.counts[round];
    for(const [x,y] of shuffle([[-2.65,1.39],[1.34,1.21],[-1,-1.37],[3,-1.22]]).slice(0,count)){
      for(let i=0;i<6;i++)ball(p,[0x9fb348,0x78913c,0x587831,0x395627,0x344426,0x1d3624][i],x,y,.02+i*.04,1.22-i*.17,.89-i*.13,.06);
      ring(p,x,y,.18,1.21).scale.y=.74;
    }
    fir(p,-4,-2.13);
    choose([1,2,3,4,5],count,()=>next(3,dolines),'Numără câte un cerc auriu pentru fiecare groapă.');
  }
  function photo(){
    prompt('Depărtează imaginea până când portalul încape între marginile albe. Apoi fotografiază-l.');
    const arch=group(p,0,-1.8,.2);
    cave(arch);
    let zoom=.51;
    arch.scale.setScalar(zoom);
    for(const d of [-1,1])box(p,white,d*3.04,0,2,.1,5.46,.1);
    function change(d){
      zoom=T.MathUtils.clamp(zoom+d,.21,.51);
      arch.scale.setScalar(zoom);
    }
    button('−',()=>change(-.05));
    button('+',()=>change(.05));
    button('Fotografiază',()=>zoom<.35?done():retry('Mai apasă pe − ca să încapă și stâncile.'));
  }
  function cables(){
    prompt('Prinde carabiniera de următorul inel, de sus în jos.  '+round+' / '+config.anchors);
    const points=[[-3.72,1.9],[-1.28,.6],[1.28,-.6],[3.72,-1.9]];
    trail(p,points,0xadb5bc,.12);
    points.forEach(([x,y],i)=>{
      const anchor=group(p,x,y,.53);
      ball(anchor,0x938e82,0,0,-.55,1.34,.97,.28,new T.DodecahedronGeometry(1));
      ring(anchor,0,0,0,.49,i<round?green:white);
      if(i===round-1){
        const clip=ring(anchor,0,-.6,.12,.43);
        clip.scale.y=1.62;
        clip.rotation.z=.36;
      }
      anchor.userData.tap=()=>i===round?next(config.anchors,cables):retry('Alege cel mai de sus inel rămas alb.');
    });
  }
  function memory(){
    const ids=shuffle([...config.motifs,...config.motifs]);
    const names=['Stalactită','Stalagmită','Coloană','Liliac'];
    let first=null;
    prompt('Atinge două plăci și găsește perechile ascunse în peșteră.');
    ids.forEach((id,i)=>{
      const tile=group(p,i%4*2.52-3.78,i<4?1.43:-1.43,.2);
      const front=group(tile),back=group(tile);
      box(front,0x8c512e,0,0,0,2.24,2.57,.24,.1);
      label(front,'?',0,-.06,.16,3.8);
      box(back,0x233d48,0,0,0,2.24,2.57,.24,.1);
      const k=config.motifs.indexOf(id);
      label(back,names[k],0,-.94,.18,2.08);
      if(k===3){
        ball(back,0x0d1117,0,.1,.33,.32,.52,.33);
        for(const a of [-1,1]){
          ball(back,0x171421,.55*a,.3,.34,.57,.27,.12).rotation.z=a*.55;
          ball(back,white,.1*a,.26,.65,.065);
        }
      }else cylinder(back,0xe3c7a8,0,.23,.43,k===1?.03:.46,k===0?.03:.46,1.56,7);
      function flip(open){front.visible=!open;back.visible=open;}
      flip(false);
      tile.userData.tap=()=>{
        if(back.visible)return;
        flip(true);
        if(!first){first={id,flip};return;}
        if(first.id===id){
          first=null;
          tip.textContent=['Stalactita atârnă din tavan.','Stalagmita crește de jos.','Cele două se unesc într-o coloană.','Liliacul se odihnește cu capul în jos.'][k];
          tone(740);
          if(++round===4){locked=true;later(done,1000);}
        }else{
          locked=true;
          later(()=>{flip(false);first.flip(false);first=null;locked=false;},950);
        }
      };
    });
  }
  function tracks(){
    const track=config.tracks[round],deer=track.animal==='deer',bear=track.animal==='bear';
    prompt('Cine a lăsat urma în noroi?  '+(round+1)+' / 3');
    const mud=0x663719,print=0x301c16;
    ball(p,mud,0,0,0,4.35,2.76,.36);
    if(deer){
      for(const d of [-1,1])ball(p,print,d*.72,0,.38,.54,1.84,.13).rotation.z=d*.18;
    }else{
      ball(p,print,0,-.94,.37,bear?1.83:1.04,.91,.12);
      for(let j=0;j<(bear?5:4);j++){
        const x=(j-(bear?2:1.5))*.89,y=1.16-x*x*.21;
        ball(p,print,x,y,.37,.384,.58,.14);
        if(bear)cylinder(p,print,x,y+.77,.37,0,.16,.51);
      }
    }
    choose(['Vulpe','Urs','Cerb'],deer?'Cerb':bear?'Urs':'Vulpe',()=>{
      tip.textContent=track.says;
      locked=true;
      later(()=>{locked=false;next(config.tracks.length,tracks);},1700);
    },track.hint);
  }
  const bends=[[0,-2.35],[-3.3,-1.2],[3.3,.04],[-3.3,1.25],[0,2.38]];
  function turns(){
    prompt('Urcă de jos în sus. Atinge pe rând jaloanele, când la stânga, când la dreapta.');
    for(let i=0;i<5;i++){
      if(i>round&&i<4){
        const x=-bends[i][0],y=bends[i][1];
        ball(p,white,x,y,.2,.48).userData.tap=()=>retry('Schimbă direcția la fiecare cotitură. Începe spre stânga.');
      }
      const [x,y]=bends[i];
      if(i&&i<=round)trail(p,[bends[i-1],bends[i]]);
      ball(p,i<=round?gold:white,x,y,.2,.48).userData.tap=()=>{
        if(i===round+1)next(4,turns);
        else retry('Alege jalonul de pe rândul următor, în zigzag.');
      };
    }
  }
  function horn(){
    const call=config.calls[round];
    let input='';
    prompt('Ascultă și repetă ritmul tulnicului.  '+(round+1)+' / 3');
    cylinder(p,wood,0,.46,.88,.22,.93,7.44,24).rotation.z=-Math.PI/2+.18;
    for(let i=0;i<4;i++)ring(p,2.87-i*1.78,.98-i*.32,.88,.33+i*.17).rotation.y=1.39;
    const marks=[...call].map((c,i)=>box(p,gold,(i-(call.length-1)/2)*1.8,-1.5,.4,c==='L'?1.42:.42,.45,.27,.1));
    function play(){
      input='';
      locked=true;
      for(const m of marks)m.visible=false;
      [...call].forEach((c,i)=>later(()=>{
        marks[i].visible=true;
        tone(293,c==='L'?.85:.22);
      },i*890));
      later(()=>{locked=false;},call.length*890);
    }
    function note(c){
      if(c!==call[input.length]){
        input='';
        retry('Încearcă din nou de la început. Linia lungă e un sunet lung.');
        return;
      }
      tone(293,c==='L'?.74:.2);
      input+=c;
      tip.textContent='Ritmul tău: '+[...input].map(v=>v==='S'?'●':'━━').join('  ');
      if(input===call){
        locked=true;
        later(()=>{locked=false;next(config.calls.length,horn);},860);
      }
    }
    button('Ascultă',play);
    button('● Scurt',()=>note('S'));
    button('━ Lung',()=>note('L'));
    play();
  }
  function storm(){
    prompt('Se apropie furtuna. Alege adăpostul închis din poiană.');
    board.surface.material.color.setHex(0x485267);
    for(let i=-4;i<=4;i++)ball(p,0x8493a6,i,2,.25,1,.62+Math.random()*.38,.44);
    const tree=group(p,-3.46,-2.26,.5);
    fir(tree,0,0);
    tree.scale.setScalar(1.7);
    tree.userData.tap=()=>retry('Stai departe de copacul singur.');
    const hut=group(p,0,-1.1,.5);
    box(hut,wood,0,0,0,2.1,1.83,1.05);
    box(hut,0x3f261c,0,-.26,.56,.67,1.26,.12);
    cylinder(hut,0xb93424,0,1.4,0,0,1.92,1.37,4).rotation.y=.78;
    hut.userData.tap=done;
    cylinder(p,0x8a8378,3.46,-.59,.48,0,1.52,3.58,6).userData.tap=()=>retry('Coboară de pe creastă și caută o clădire.');
  }
  const mirrors=[false,false];
  function beam(){
    prompt('Atinge oglinzile pentru a îndrepta raza de soare spre gheață.');
    board.surface.material.color.setHex(0x173449);
    ball(p,light(gold),-4.12,1.74,.33,.56);
    const ray=light(0xffdf4a);
    const a=mirrors[0],b=mirrors[1];
    trail(p,[[-4,1.74],[-1.54,1.74]],ray);
    trail(p,[[-1.54,1.74],[-1.54,a?-1.35:2.99]],ray);
    if(a)trail(p,[[-1.54,-1.35],[b?3.12:-4.98,-1.35]],ray);
    for(let i=0;i<2;i++){
      const m=group(p,-1.54,i?-1.35:1.74,.4);
      box(m,0x88cded,0,0,0,2.13,.42,.49,.11);
      box(m,white,0,0,.28,1.91,.17,.05);
      m.rotation.z=mirrors[i]?-.785:.785;
      m.userData.tap=()=>{
        mirrors[i]=!mirrors[i];
        beam();
      };
    }
    for(let j=0;j<5;j++)cylinder(p,a&&b?gold:0x96edff,2.36+j*.45,-1.1,.53,.04,.45,j%2?3:2,6);
    if(a&&b){locked=true;later(done,840);}
  }
  const games={map,blueberries:berries,compass,'drop-path':waterPath,'trekking-poles':poles,
    dolines,'portal-photo':photo,cables,'cave-memory':memory,'mud-tracks':tracks,
    serpentine:turns,tulnic:horn,storm,sunbeam:beam};
  games[type]();
  return {
    render(renderer){board.render(renderer);},
    pick(e){if(!locked)board.pick(e);},
    dispose(){
      for(const id of timers)clearTimeout(id);
      board.dispose();
      actions.replaceChildren();
    }
  };
}
