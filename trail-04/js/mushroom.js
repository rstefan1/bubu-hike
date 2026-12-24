import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,line,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {facing,touch} from '../../mountain/three/choose.js';
import {clamp} from './path.js';

// The parts of a mushroom, from the top down. Only the stem is the same.
const parts=[
  {id:'cap',name:'pălăria',y:1.02,r:.56,note:'Pălăria celei de pe potecă e verzuie.'},
  {id:'gills',name:'lamelele',y:.8,r:.5,note:'Lamelele sunt foițele de sub pălărie. Aici sunt albe, nu roz.'},
  {id:'ring',name:'inelul',y:.62,r:.33,note:'Pe picior are un inel lat, ca o fustiță.'},
  {id:'stem',name:'piciorul',y:.38,r:.24},
  {id:'cup',name:'baza',y:.12,r:.36,note:'Piciorul crește dintr-un fel de pahar. E semn de ciupercă otrăvitoare!'}
];

function mushroom(p,wild){
  const cream=0xf3ead6,cap=wild?0xa3ab5c:0xe9dcc3;
  const stem=new T.LatheGeometry([[.13,0],[.15,.1],[.115,.3],[.105,.6],[.12,.84]].map(([r,y])=>new T.Vector2(r,y)),20);
  mesh(p,cream,stem);
  // The cap is one smooth bell, with gills like the pages of a book below.
  const bell=new T.LatheGeometry([[.5,.8],[.535,.83],[.5,.93],[.38,1.05],[.2,1.13],[.001,1.16]].map(([r,y])=>new T.Vector2(r,y)),32);
  mesh(p,cap,bell);
  if(wild)for(let i=0;i<16;i++){
    const a=i*2.4,r=.1+.024*i;
    ball(p,0x7f8a42,r*Math.cos(a),1.158-r*r*.95,r*Math.sin(a),.035,.012,.05).rotation.y=-a;
  }
  const under=new T.CylinderGeometry(.5,.13,.075,32,1);
  mesh(p,wild?0xf6f3e6:0xd99a94,under,0,.785,0);
  for(let i=0;i<30;i++){
    const a=i*Math.PI/15,o=ball(p,wild?0xddd8c4:0xa9615e,.31*Math.cos(a),.765,.31*Math.sin(a),.185,.02,.006);
    o.rotation.set(0,-a,.19);
  }
  if(wild){
    const skirt=new T.LatheGeometry([[.115,.68],[.17,.65],[.225,.58],[.24,.555]].map(([r,y])=>new T.Vector2(r,y)),24);
    const m=new T.MeshLambertMaterial({color:0xfffbea,side:T.DoubleSide});
    mesh(p,m,skirt);
    const cup=new T.LatheGeometry([[.12,.0],[.25,.03],[.285,.13],[.25,.25],[.27,.29],[.245,.275],[.2,.1]].map(([r,y])=>new T.Vector2(r,y)),20);
    mesh(p,m,cup);
    // Fallen leaves hide the cup from the front.
    for(let i=0;i<9;i++){
      const o=ball(p,[0xc9622a,0xe08a2c,0xa8502a][i%3],.34*Math.sin((i-4)*.24),.05+.055*(i%4),.33*Math.cos((i-4)*.24),.13,.015,.085);
      o.rotation.set(1.1,(i-4)*.3,i);
    }
  }else ball(p,0x6d4a2b,0,-.01,0,.27,.05,.25);
}

export function mushroomBook(f){
  const o=f.at(242,2.6,'Compară ciupercile',2.7,1.75);
  const stage=facing(o.model,1);
  stage.position.x=.8;
  // Two old stumps: a carved copy from the guide, and the real one.
  const pairs=[-.86,.86].map((x,i)=>{
    const h=.62;
    cylinder(stage,0x765036,x,h/2-.1,0,.52,.62,h+.2,14);
    cylinder(stage,0xc79c69,x,h,0,.5,.5,.03,14);
    for(let k=1;k<4;k++)mesh(stage,0x9a7146,new T.TorusGeometry(k*.12,.008,4,24),x,h+.016,0).rotation.x=Math.PI/2;
    const p=group(stage,x,h+.02,0);
    mushroom(p,!!i);
    const tag=group(stage,x,0,.57);
    label(tag,i?'De pe potecă':'Din carte',1.06,.27,.47,.05);
    return p;
  });
  for(let i=0;i<5;i++)ball(stage,0x5c8a30,-1.5+i*.75,.03,.45+.2*(i%2),.3,.12,.22);
  const gold=light(0xffd24b),ring=mesh(stage,gold,new T.TorusGeometry(1,.022,6,48));
  ring.rotation.x=Math.PI/2;
  const found=new Set(Array.isArray(f.state.found)?f.state.found:[]);
  const stars=parts.map(({y,r})=>{
    const s=group(stage,.86+r+.2,.64+y,0);
    line(s,gold,[[-.08,0,.05],[-.02,-.07,.05],[.1,.09,.05]],.024,8);
    return s;
  });
  let place=0,turn=0,height=1;
  const chosen=()=>parts[Math.round(place)];
  function look(){
    f.view={
      wide:true,exitLabel:'Lasă ciupercile',
      adjust(dx,dt,dy){
        turn+=dx*dt*2;
        place=clamp(place-dy*dt*3.4,0,parts.length-1);
      },
      tap(x,y,camera){
        // The nearest part of the wild mushroom under the finger.
        const at=parts.map((part,i)=>{
          const v=stage.localToWorld(new T.Vector3(.86,.64+part.y,0)).project(camera);
          return [Math.abs(v.y-y),i];
        }).sort((a,b)=>a[0]-b[0]);
        place=at[0][1];
        if(Math.abs(x)>.72)turn+=Math.sign(x)*.8;
      },
      aim(camera){
        // Look from below at the gills, from above at the cap.
        const far=Math.max(3.1,2.6/camera.aspect);
        const eye=stage.localToWorld(new T.Vector3(0,height,far));
        camera.position.copy(eye);
        camera.lookAt(stage.localToWorld(new T.Vector3(0,1.02,0)));
      }
    };
  }
  f.refresh=()=>{
    const n=f.state.step;
    f.set(f.view?(touch?'Compară ciupercile. Cu joystickul muți cercul auriu în sus și în jos sau le rotești.':
      'Compară ciupercile. Cu ↑ ↓ muți cercul auriu, cu ← → le rotești.'):
      'Lângă potecă a crescut o ciupercă. Seamănă cu cea bună din carte, dar oare e la fel?',[o],o.s+.8,n+'/4');
    o.arrow.visible=!f.view;
  };
  f.tick=(x,s,dt)=>{
    const part=chosen();
    ring.visible=!!f.view;
    ring.position.set(.86,.64+part.y,0);
    ring.scale.setScalar(part.r+.04+.015*Math.sin(f.time*5));
    pairs.forEach(p=>{p.rotation.y=turn;});
    stars.forEach((star,i)=>{star.visible=found.has(parts[i].id);});
    height+=((part.id==='gills'?.78:part.id==='cap'?2.25:part.id==='cup'?1.5:1.6)-height)*(1-Math.exp(-6*(dt||0)));
    o.action=f.view?'Aici e diferit: '+part.name:'Compară ciupercile';
  };
  f.interact=()=>{
    if(!f.view){
      look();
      f.tone(480,.1);
      return f.refresh();
    }
    const part=chosen();
    if(part.id==='stem')return f.miss('Piciorul e la fel la amândouă. Caută mai departe.');
    if(found.has(part.id))return f.say('Ai găsit deja diferența asta. Mută cercul în alt loc.');
    if(part.id==='cup'&&Math.cos(turn)>.35)return f.miss('Frunzele ascund baza ciupercii. Rotește-o spre stânga sau spre dreapta.');
    found.add(part.id);
    f.state.found=[...found];
    f.next(4);
    f.say(part.note,4.5);
  };
  f.settle=()=>{
    ring.visible=false;
    stars.forEach(star=>{star.visible=false;});
  };
}
