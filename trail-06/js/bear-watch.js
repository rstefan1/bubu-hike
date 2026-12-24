import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,paint,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {board,touch} from '../../mountain/three/choose.js';
import {person} from '../../mountain/three/people.js';
import {bear} from './bears.js';
import {center,height,bears as den,clamp,ease,mix} from './path.js';

// Bubu sees a bear with her cub far up the slope. She stops, speaks calmly,
// walks backwards with her eyes on them, and tells the hut keeper where they
// are. The bears never come nearer: once she has gone back, they leave.
const spot=172,back=163.5,table=200;
const words=[
  ['Țipă','Un țipăt sperie ursoaica și o face să-și apere puiul. Vorbește calm, cu voce joasă.'],
  ['Vorbește calm',''],
  ['Aruncă pietre','Nu aruncăm nimic! Ursoaica ar crede că puiul e în pericol.']
];
// The map: the trail from the foot of the page to the top, in units of 1.
const places=[
  {name:'La cascadă',at:[.3,.74],why:'La cascadă erai mai devreme, dar nu era niciun urs acolo.'},
  {name:'Pe panta din stânga, sub cabană',at:[.27,.45],right:true},
  {name:'La Panaghia',at:[.66,.17],why:'La Panaghia n-ai ajuns încă. Unde erai când i-ai văzut?'}
];
function chart(){
  return paint(768,576,c=>{
    const w=768,h=576,P=(x,y)=>[x*w,y*h];
    c.fillStyle='#e7e6c4';c.fillRect(0,0,w,h);
    c.fillStyle='#b8d294';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.6);c.quadraticCurveTo(w*.5,h*.5,w,h*.66);c.lineTo(w,h);c.fill();
    c.strokeStyle='#c9b98a';c.lineWidth=3;
    for(let i=0;i<7;i++){c.beginPath();c.ellipse(w*.62,h*.2,70+i*78,38+i*56,-.12,0,7);c.stroke();}
    const tree=(x,y,k=1)=>{
      c.fillStyle='#4f8a4c';c.beginPath();c.moveTo(x,y-22*k);c.lineTo(x+11*k,y);c.lineTo(x-11*k,y);c.fill();
      c.fillStyle='#6b4a2c';c.fillRect(x-2,y,4,6*k);
    };
    for(let i=0;i<46;i++)tree((i*137)%w,h*.68+(i*61)%(h*.28));
    for(const [x,y] of [[.14,.44],[.2,.38],[.36,.38],[.17,.53],[.38,.54]])tree(...P(x,y),1.2);
    c.strokeStyle='#d22922';c.lineWidth=9;c.lineCap='round';c.setLineDash([20,14]);
    c.beginPath();c.moveTo(...P(.12,.97));c.bezierCurveTo(...P(.3,.88),...P(.42,.76),...P(.46,.62));c.bezierCurveTo(...P(.5,.48),...P(.48,.4),...P(.54,.3));c.quadraticCurveTo(...P(.6,.2),...P(.78,.12));c.stroke();
    c.setLineDash([]);
    c.strokeStyle='#4a9fd0';c.lineWidth=10;c.beginPath();c.moveTo(...P(.24,.66));c.lineTo(...P(.25,.76));c.quadraticCurveTo(...P(.16,.88),...P(.03,.98));c.stroke();
    // The hut.
    const [x,y]=P(.6,.35);
    c.fillStyle='#8d5630';c.fillRect(x-22,y-10,44,28);
    c.fillStyle='#a5342a';c.beginPath();c.moveTo(x-30,y-9);c.lineTo(x,y-34);c.lineTo(x+30,y-9);c.fill();
    c.fillStyle='#8f897e';c.beginPath();c.moveTo(w*.69,h*.2);c.quadraticCurveTo(w*.7,h*.02,w*.74,h*.06);c.quadraticCurveTo(w*.77,h*.12,w*.76,h*.2);c.fill();
    c.fillStyle='#3d2413';c.font='bold 25px sans-serif';
    for(const [text,u,v] of [['Durău',.03,.86],['Duruitoarea',.27,.86],['Cabana Dochia',.65,.42],['Panaghia',.79,.24],['Toaca',.85,.11]]){
      c.lineWidth=6;c.strokeStyle='#f4f1d8';c.lineJoin='round';c.strokeText(text,u*w,v*h);c.fillText(text,u*w,v*h);
    }
  });
}

export function bearWatch(f){
  const gold=light(0xffd24b);
  const look=f.at(spot,-.6,'Privește prin binoclu',1.6,1.8);
  const signs=words.map(([text],i)=>{
    const o=f.at(spot+2.8+(i-1)*.8,-.7+(i-1)*2.35,text,2.15,1.4);
    board(o.model,text,0x7a4a2a,2.3);
    o.model.rotation.y=.52;
    batch(o.model);
    o.why=words[i][1];
    return o;
  });
  const home=f.at(back,0,'Rămâi aici',1.5,1.1);
  const map=f.at(table,-2.75,'Arată pe hartă',2.75,1.75);
  // The map of the hut keeper, on a stand beside the trail.
  const stand=group(map.model);
  for(const d of [-1,1])box(stand,0x6d4527,d*1.05,.95,-.06,.12,1.9,.12);
  box(stand,0x5d3a22,0,1.45,-.02,2.34,1.8,.08);
  box(stand,0x8d5a32,0,2.4,0,2.5,.1,.3);
  mesh(stand,new T.MeshBasicMaterial({map:chart()}),new T.PlaneGeometry(2.16,1.62),0,1.45,.03);
  stand.rotation.y=.28;
  const pins=places.map(({at:[u,v]},i)=>{
    const p=group(stand,(u-.5)*2.16,1.45+(.5-v)*1.62,.05);
    const map=paint(64,64,c=>{
      c.fillStyle='#fff6d6';c.beginPath();c.arc(32,32,30,0,7);c.fill();
      c.fillStyle='#8a2a1c';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText(String(i+1),32,47);
    });
    const disc=mesh(p,new T.MeshBasicMaterial({map}),new T.CircleGeometry(.095,24),0,0,.012);
    const ring=mesh(p,gold,new T.RingGeometry(.105,.145,28),0,0,.014);
    return {p,disc,ring};
  });
  const keeper=person(f.root,{jacket:0x7d4a2f,trim:0xe0c08a,trousers:0x3f4a3a,boots:0x4a3222,hat:0x2f5f4a,cap:0x2f5f4a,mitts:0xf2c6a2,hair:0x6a5a4a,beard:true});
  const kx=center(table-.4)-4.6;
  keeper.root.position.set(kx,height(table-.4,kx),-(table-.4));

  const mother=bear(f.root),cub=bear(f.root,{cub:true});
  let gone=0,alert=0,pick=0,misses=0,chosen=false;
  const at=(s,d)=>{const x=center(s)+d;return [x,height(s,x),-s];};
  // Where they look for food, and where they go: up and over the slope.
  const track=t=>[den.s+7*t,den.d-17*t];
  const facing=(root,x,z)=>Math.atan2(x-root.position.x,z-root.position.z);

  f.refresh=()=>{
    const n=f.state.step;
    for(const o of signs)o.model.visible=n===1;
    look.action=f.view?'Am văzut':'Privește prin binoclu';
    if(n===0)f.set(f.view?'O ursoaică și puiul ei! Sunt departe și caută de mâncare. Stai pe loc.':'Ceva se mișcă sus, pe panta din stânga! Mergi până la săgeată și privește.',[look],spot+.4,'0/4');
    else if(n===1)f.set('Ursoaica a ridicat capul. Bubu s‑a oprit. Ce face mai departe?',signs,spot+1.6,'1/4');
    else if(n===2)f.set('Acum retrage-te încet, cu spatele, cu ochii la ei: '+(touch?'trage maneta în jos.':'ține apăsat înapoi (↓ sau S).'),[home],spot+1.6,'2/4');
    else f.set(f.view?'Unde ai văzut urșii? Alege locul de pe hartă.':'Ursoaica și-a luat puiul și a plecat. Spune-i cabanierului unde i-ai văzut!',[map],table+1.4,'3/4');
    map.action=f.view?'Aici: '+places[pick].name.toLowerCase():'Arată pe hartă';
    look.arrow.visible=!n&&!f.view;
    map.arrow.visible=n===3&&!f.view;
    pins.forEach((o,i)=>{o.ring.visible=n===3&&!!f.view&&i===pick;});
  };
  function binoculars(){
    f.view={exitLabel:'Lasă binoclul',aim(camera){
      const [x,y,z]=at(den.s,den.d+1),eye=new T.Vector3(center(spot)-.6,height(spot)+1.7,-spot);
      camera.position.copy(eye);
      camera.lookAt(x+1+.2*Math.sin(f.time*.7),y+.75+.12*Math.sin(f.time*1.1),z);
      camera.fov=clamp(13/Math.min(1,camera.aspect),13,28);
      camera.updateProjectionMatrix();
    }};
  }
  function study(){
    let held=0;
    pick=0;
    f.view={closeup:true,exitLabel:'Înapoi pe potecă',
      adjust(dx,dt,dy){
        const way=Math.abs(dy)>.4?Math.sign(dy):Math.abs(dx)>.4?Math.sign(dx):0;
        if(way&&way!==held){pick=clamp(pick+way,0,2);f.tone(500,.08);f.refresh();}
        held=way;
      },
      tap(x,y,camera){
        let best=-1,near=.22;
        pins.forEach(({p},i)=>{
          const v=p.getWorldPosition(new T.Vector3()).project(camera),d=Math.hypot((v.x-x)*Math.min(1,camera.aspect),(v.y-y)*Math.min(1,1/camera.aspect));
          if(d<near){near=d;best=i;}
        });
        if(best>=0){pick=best;f.tone(500,.08);f.refresh();}
      },
      aim(camera){
        const far=2.75*Math.max(1,1.05/camera.aspect);
        camera.position.copy(stand.localToWorld(new T.Vector3(0,1.62,far)));
        camera.lookAt(stand.localToWorld(new T.Vector3(0,1.55,0)));
      }
    };
  }
  f.ready=o=>o!==home||f.state.step!==2;
  f.interact=o=>{
    const n=f.state.step;
    if(!n){
      if(!f.view){binoculars();return f.refresh();}
      f.view=null;
      return f.next(4);
    }
    if(n===1){
      if(o.why){misses++;return f.miss(o.why);}
      f.next(4);
      return f.say('Da! „Bună, ursoaico, noi plecăm.” Vocea calmă îi spune că ești om și că nu-i vrei răul.',5);
    }
    if(n===3){
      if(!f.view){study();return f.refresh();}
      if(!places[pick].right){misses++;return f.miss(places[pick].why);}
      f.view=null;
      f.next(4);
    }
  };
  f.tick=(x,s,dt)=>{
    const n=f.state.step;
    alert+=((n===1||n===2?1:0)-alert)*(1-Math.exp(-dt*3));
    if(n>2)gone=Math.min(1,gone+dt/9);
    // She keeps her eyes on them while she steps back.
    const [bx,,bz]=at(den.s,den.d),watch=n===1||n===2;
    f.face=watch?Math.atan2(bx-x,bz+s):undefined;
    f.gaze=watch?[-.56,n===1?-.85:-.35]:undefined;
    f.pace=n===2?.42:n===1?.6:1;
    if(n===2){
      if(s>spot+1.2&&f.moving&&f.heading)f.say('Nu te apropia de urși. Mergi înapoi, încet.',2);
      if(s<back+1){
        f.next(4);
        f.say('Așa! Te-ai retras încet și fără să-i scapi din ochi. Niciodată nu fugim: ursul aleargă mult mai repede.',6);
      }
    }
    f.animateScenery(f.time,x,s);
  };
  f.animateScenery=(time,x,s)=>{
    const visible=gone<1;
    mother.root.visible=cub.root.visible=visible;
    const nod=Math.sin(time*.8)>-.2?1:.55,walk=gone>0?1:0;
    const [ms,md]=track(gone),[cs,cd]=track(Math.max(0,gone*1.12-.02));
    mother.root.position.set(...at(ms,md));
    cub.root.position.set(...at(cs-.6+.5*ease(0,.2,gone),cd+2.5-1*ease(0,.2,gone)+.8*Math.sin(time*.35)*(1-ease(0,.1,gone))*(1-alert)));
    if(gone>0){
      const [nx,,nz]=at(...track(gone+.05));
      mother.root.rotation.y=facing(mother.root,nx,nz);
      cub.root.rotation.y=facing(cub.root,nx+.6,nz);
    }else{
      const turn=x===undefined?.6:Math.atan2(x-mother.root.position.x,-s-mother.root.position.z);
      mother.root.rotation.y=mix(1.9,turn,ease(0,1,alert));
      cub.root.rotation.y=mix(1+.6*Math.sin(time*.35),turn+.3,ease(0,1,alert));
    }
    mother.animate(time,{walk,graze:(1-alert)*(1-walk)*nod});
    cub.animate(time,{walk:walk||(1-alert)*.5,graze:0,sit:alert*(1-walk)});
    keeper.root.rotation.y=x===undefined?.5:Math.atan2(x-keeper.root.position.x,-s-keeper.root.position.z);
    const near=x!==undefined&&Math.hypot(x-map.x,s-map.s)<9;
    keeper.animate(time,0,f.state.step===3&&near&&!f.view?1:0);
  };
  if(f.state.step>2)gone=1;
  f.settle=()=>{gone=1;for(const o of signs)o.model.visible=false;for(const o of pins)o.ring.visible=false;};
}
