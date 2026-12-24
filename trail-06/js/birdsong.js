import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,paint,batch,detail,random} from '../../mountain/three/shared/art.js?v=20261219-6';
import {crown} from '../../mountain/three/autumn.js';
import {surface} from '../../mountain/three/nature.js';
import {drawSongbird} from '../../mountain/js/gfx/songbirds.js';
import {forestBird,glide} from './birds.js';
import {center,height,ease,clamp} from './path.js';

// notes: when it sounds (seconds), the pitch and how long.
const birds=[
  {kind:'cuckoo',name:'Cucul',song:'Cu-cu!',every:2.6,notes:[[0,690,.26],[.36,548,.42]],
    hint:'Pasărea asta își strigă singură numele. Mai ascultă!',
    yes:'Cucul! S-a întors din Africa în aprilie. Își lasă ouăle în cuiburile altor păsări.'},
  {kind:'woodpecker',name:'Ciocănitoarea',song:'Trrrrrr!',every:3,notes:Array.from({length:13},(_,i)=>[i*.055,170+i%2*25,.05]),
    hint:'Nu e un cântec: sună ca un cioc care bate repede în lemn uscat.',
    yes:'Ciocănitoarea! Primăvara bate toba pe crengi uscate, ca să arate că locul e al ei.'},
  {kind:'tit',name:'Pițigoiul',song:'Ți-ți-pu!',every:2.8,notes:[0,.62,1.24].flatMap(t=>[[t,1980,.12],[t+.17,1980,.12],[t+.34,1480,.16]]),
    hint:'Două note sus, una jos, ca o pompă de bicicletă. Pasărea e mică, cu burta galbenă.',
    yes:'Pițigoiul! A stat aici toată iarna și cântă printre primii, de cum se încălzește.'},
  {kind:'chiffchaff',name:'Pitulicea',song:'Țilp-țalp!',every:2.8,notes:Array.from({length:6},(_,i)=>[i*.27,i%2?1760:2210,.13]),
    hint:'Două note pe rând, ca un ceas. E cea mai mică pasăre din pădurea asta, verzuie.',
    yes:'Pitulicea! E mai mică decât o vrabie. S-a întors din sud în martie.'}
];
// The tree, on one side of the trail, and the boards beyond it, by the birds
// drawn on them.
const spots=[{s:23,d:4.7,boards:[1,0,2]},{s:39,d:-4.7,boards:[0,2,1]},{s:55,d:4.7,boards:[2,3,0]},{s:71,d:-4.7,boards:[3,1,2]}];
// They stand on the verges and leave the path free.
const lanes=side=>[[6,-3.3],[6,3.3],[9.6,-side*3.3]];

function tree(p,leaf,economy){
  cylinder(p,economy?0xa39d90:leaf.bark,0,1.7,0,.16,.27,3.9,9);
  for(const [x,y,z,turn] of [[.5,2.7,.1,-.75],[-.55,3,0,.8],[.1,3.2,-.4,.2]]){
    const b=cylinder(p,economy?0xa39d90:leaf.bark,x,y,z,.05,.1,1.5,6);
    b.rotation.z=turn;
  }
  const crownOf=group(p,0,3.7,0);
  if(economy)for(let i=0;i<7;i++){
    const a=i*2.4;
    ball(crownOf,[0x8fc04a,0xa6cf5c,0x7bb043][i%3],i?1.15*Math.cos(a):0,.25*Math.sin(i*2),i?1*Math.sin(a):0,1.15,.95,1.1);
  }else for(let i=0;i<5;i++){
    const o=mesh(crownOf,leaf.leaves,leaf.plane,0,.1,0);
    o.scale.set(4.6,4.2,1);
    o.rotation.y=i*Math.PI/5;
  }
  crownOf.traverse(o=>{o.castShadow=!economy;});
  return crownOf;
}
function poster(p,{kind,name}){
  for(const d of [-1,1])box(p,0x6d4527,d*.66,.85,-.05,.11,1.7,.11);
  box(p,0x5d3a22,0,1.32,0,1.72,1.52,.08);
  const map=paint(384,336,c=>{
    const g=c.createLinearGradient(0,0,0,336);
    g.addColorStop(0,'#cfe7ee');g.addColorStop(1,'#eef3d2');
    c.fillStyle=g;c.fillRect(0,0,384,336);
    c.strokeStyle='#7d6a52';c.lineWidth=13;c.lineCap='round';
    if(kind==='woodpecker'){c.beginPath();c.moveTo(262,-10);c.lineTo(252,270);c.stroke();c.lineWidth=60;c.beginPath();c.moveTo(286,-20);c.lineTo(276,290);c.stroke();}
    else{c.beginPath();c.moveTo(20,214);c.quadraticCurveTo(190,196,366,214);c.stroke();}
    drawSongbird(c,kind,kind==='woodpecker'?232:kind==='cuckoo'?228:200,kind==='woodpecker'?150:206,{cuckoo:2.9,woodpecker:3.4,tit:5,chiffchaff:5.2}[kind]);
    c.fillStyle='#fff4cc';c.fillRect(0,262,384,74);
    c.fillStyle='#3d2413';c.font='bold 47px sans-serif';c.textAlign='center';
    c.fillText(name,192,315,368);
  });
  mesh(p,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(1.58,1.38),0,1.32,.05);
  box(p,0x8d5a32,0,2.12,0,1.86,.08,.24);
}
// The song in letters, with a note before it.
function lyrics(p,text){
  const map=paint(512,128,c=>{
    c.font='bold 84px sans-serif';c.textAlign='center';
    c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#23351a';
    c.strokeText(text,276,92,440);
    c.fillStyle='#fff6cf';c.fillText(text,276,92,440);
    c.fillStyle='#ffd24b';c.strokeStyle='#ffd24b';c.lineWidth=7;
    c.beginPath();c.ellipse(28,96,17,13,-.4,0,7);c.fill();
    c.beginPath();c.moveTo(43,92);c.lineTo(43,28);c.quadraticCurveTo(62,38,58,60);c.stroke();
  });
  return Array.from({length:2},()=>{
    const o=mesh(p,new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false}),new T.PlaneGeometry(2.5,.625));
    o.renderOrder=4;
    return o;
  });
}

export function birdsong(f){
  const economy=!detail;
  let leaf=null;
  if(!economy){
    const bark=surface('bark_willow');
    bark.color.setRGB(2,2.1,1.9);
    leaf={bark,leaves:crown((lit,u,v)=>[70+lit*12+u*14,48+v*22,23+lit*33]),plane:new T.PlaneGeometry()};
  }
  const sites=spots.map(({s,d,boards},n)=>{
    const home=f.at(s,d,'Ascultă',1.7,2.35),side=Math.sign(d);
    // The arrow stands on the trail side of the trunk.
    home.arrow.position.x=-side*.9;
    const top=tree(home.model,leaf,economy);
    const signs=boards.map((which,k)=>{
      const [on,at]=lanes(side)[k],o=f.at(s+on,at,birds[which].name,2.55,2);
      o.which=which;
      o.model.rotation.y=-Math.sign(at)*.32;
      poster(o.model,birds[which]);
      batch(o.model);
      o.model.add(o.arrow);
      return o;
    });
    const bird=forestBird(f.root,birds[n].kind),words=lyrics(home.model,birds[n].song);
    const hidden=home.model.position.clone().add(new T.Vector3(-side*.4,3.6,.5));
    const right=signs[boards.indexOf(n)],perch=right.model.position.clone().add(new T.Vector3(0,2.16,0));
    return {home,top,signs,bird,words,hidden,perch,right,side,clock:random()*2,out:0,up:0,heard:false,x:home.x,s};
  });
  let wait=0,misses=0;
  sites.slice(0,f.state.step).forEach(o=>{o.out=o.up=1;});
  sites[Math.min(3,f.state.step)].up=1;

  f.refresh=()=>{
    const n=Math.min(3,f.state.step),site=sites[n],heard=site.heard||f.state.heard===n;
    if(wait>0)return f.set(birds[n].yes,[],site.s+10.4,n+1+'/4');
    if(!heard)f.set(n?'Alt cântec, alt copac. Apropie-te și ascultă.':'Cineva cântă în frunze! Mergi la copacul de unde ies notele.',[site.home],site.s+2.4,n+'/4');
    else f.set('Cine cântă „'+birds[n].song.replace('!','')+'”? Mergi la tabla cu pasărea potrivită.',[...site.signs,site.home],site.s+10.4,n+'/4');
    site.home.action=heard?'Mai ascultă':'Ascultă';
    site.home.arrow.visible=!heard;
  };
  f.interact=o=>{
    const n=f.state.step,site=sites[n];
    if(o===site.home){
      const first=!site.heard;
      site.heard=true;
      f.state.heard=n;
      site.clock=0;
      if(first)f.changed(0);
      return f.say('Se aude: „'+birds[n].song+'” '+(first?'':birds[n].hint),first?2.2:4.5);
    }
    if(o.which!==n){
      misses++;
      return f.miss('Nu e '+birds[o.which].name.toLowerCase()+'. '+birds[n].hint);
    }
    // It comes out of the leaves before the next song starts.
    wait=3.6;
    f.tone(740,.3);
    f.refresh();
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step,site=sites[n];
    if(site)site.up=Math.min(1,site.up+dt*1.6);
    f.animateScenery(f.time);
    if(!site)return;
    if(wait>0){
      wait-=dt;
      site.out=Math.min(1,site.out+dt/1.5);
      if(wait<=0){
        const {yes}=birds[n];
        f.next(4);
        if(n<3)f.say(yes,5);
      }
      return;
    }
    // It sings again and again, louder when she is near.
    const {every,notes}=birds[n],near=Math.hypot(x-site.x,s-site.s)<13,before=site.clock;
    site.clock+=dt;
    if(near)for(const [t,freq,length] of notes)if(before<=t&&site.clock>t||before===0&&t===0)f.tone(freq,length);
    if(site.clock>every)site.clock=0;
  };
  f.animateScenery=time=>{
    sites.forEach((site,n)=>{
      const {bird,top,words,hidden,perch,out,up}=site;
      // The boards of the next tree rise once the bird before it is found.
      for(const o of site.signs){
        o.model.visible=up>0&&(n>=f.state.step||o===site.right);
        o.model.scale.y=ease(0,1,up)||.01;
      }
      const singing=n===f.state.step&&!wait&&site.clock<1.5;
      top.rotation.z=.012*Math.sin(time*1.3+n)+(singing?.022*Math.sin(time*26):0);
      top.position.y=3.7+(singing?.03*Math.abs(Math.sin(time*17)):0);
      words.forEach((o,i)=>{
        const t=clamp(site.clock/2-i*.5,0,1);
        o.visible=n===f.state.step&&!wait&&t>0&&t<1;
        o.position.set(-site.side*(1.15+.35*i+.3*t),1.5+1.7*t,1.9);
        o.scale.setScalar(.55+.55*ease(0,.25,t)-.4*ease(.8,1,t));
      });
      bird.root.visible=out>0;
      if(!out)return;
      if(out<1){
        glide(bird.root,hidden,perch,out,.9);
        bird.animate(time,{fly:1});
      }else{
        bird.root.position.copy(perch);
        bird.root.rotation.y=.5*Math.sin(n*2);
        bird.animate(time+n,{sing:Math.sin(time*.8+n)>.3?1:0});
      }
    });
  };
  f.settle=()=>{for(const o of sites){o.out=o.up=1;o.words.forEach(w=>{w.visible=false;});}};
}
