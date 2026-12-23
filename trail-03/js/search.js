import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mat,cloth,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {bujor} from './bujor.js';
import {center,height} from './path.js';

const rock=new T.DodecahedronGeometry(1,0);

function glove(p){
  const wool=mat(0xe04a3a,cloth),cuff=mat(0xffd9a0,cloth);
  ball(p,wool,0,.1,0,.2,.09,.23);
  for(let i=0;i<4;i++)ball(p,wool,-.135+i*.09,.1,-.27-.03*Math.sin(i*1.1),.047,.06,.14);
  ball(p,wool,.215,.1,-.04,.06,.06,.13).rotation.y=-.6;
  box(p,cuff,0,.1,.24,.32,.13,.12,.04);
}
function bottle(p){
  p.rotation.z=1.35;
  cylinder(p,0x2d86c9,0,.3,0,.14,.14,.55);
  cylinder(p,0xdfe9ee,0,.62,0,.07,.13,.12);
  cylinder(p,0xf2b72f,0,.72,0,.075,.075,.11);
  cylinder(p,0xffffff,0,.33,0,.143,.143,.13);
}
function cap(p){
  const cotton=mat(0x3a8f63,cloth);
  ball(p,cotton,0,.12,0,.27,.22,.29);
  ball(p,cotton,0,.06,-.33,.23,.03,.2);
  ball(p,0xffe08a,0,.34,0,.035);
  line(p,0xffe08a,[[-.265,.13,0],[-.18,.265,0],[0,.345,0],[.18,.265,0],[.265,.13,0]],.011,12);
}

const finds=[
  {name:'o mănușă',make:glove,start:93,s:104,d:-2.75,others:[[101,2.7],[108,2.5]]},
  {name:'o sticlă cu apă',make:bottle,start:114,s:127,d:2.75,others:[[122,-2.7],[129,-2.5]]},
  {name:'o șapcă',make:cap,start:136,s:148,d:-2.6,others:[[143,2.7],[147,2.75]]}
];

// Boot prints: the hiker walked here before us.
function prints(f,from,to,d){
  const p=group(f.root);
  const steps=Math.floor((to-from)/.72);
  for(let i=0;i<steps;i++){
    const t=i/steps,s=from+(to-from)*t,side=i%2?1:-1;
    const x=center(s)+d*t**2*.8+side*.2,y=height(s,x)+.045;
    for(const [z,l] of [[-.13,.17],[.17,.1]])ball(p,0x6b4a30,x,y,-s+z,.095,.018,l);
  }
  batch(p);
}

export function search(f){
  const spots=finds.map(find=>{
    prints(f,find.start,find.s,find.d);
    const scent=f.at(find.start,1.4,'Caută, Bujor!',1.35,1.9);
    const stone=group(scent.model);
    ball(stone,0x8b8880,0,.16,0,.46,.3,.4,rock);
    // A paw sign on the stone tells where the dog can pick up the scent.
    ball(stone,0xfff4d0,0,.45,.02,.13,.03,.11);
    for(let i=0;i<4;i++)ball(stone,0xfff4d0,-.15+i*.1,.45,-.14-.05*Math.sin((i+.5)*.78),.045,.026,.05);
    const stones=[[find.s,find.d],...find.others].map(([s,d],i)=>{
      const o=f.at(s,d,'Uită‑te după piatră',1.75,1.6);
      o.correct=i===0;
      const p=o.model;
      ball(p,0x8f8c85,0,.4,-.25,.86,.72,.62,rock).rotation.y=s;
      ball(p,0x77756f,.72,.16,.1,.4,.34,.38,rock).rotation.y=d;
      ball(p,0x6d8c45,-.28,.87,-.3,.35,.08,.25);
      return o;
    });
    const item=group(stones[0].model,find.d<0?.5:-.5,.06,.62);
    find.make(item);
    return {...find,scent,stones,item};
  });
  f.refresh=()=>{
    const n=f.state.step,spot=spots[n>>1],searching=n%2;
    spots.forEach(({item},i)=>{item.visible=i<n>>1;});
    if(searching){
      const side=Math.sign(spot.d);
      // Bujor waits just past the stone and looks back at Bubu.
      const s=spot.s+1.75;
      bujor.errand={s,x:center(s)+spot.d-side*.75,face:Math.atan2(-side*.2,1)};
      f.set('Bujor a prins un miros. Urmează‑l! Lângă ce piatră se așază?',spot.stones,Math.max(...spot.stones.map(o=>o.s)),(n>>1)+'/3');
    }else{
      bujor.errand=null;
      f.set('Cineva și‑a pierdut lucrurile pe potecă. Mergi la piatra cu lăbuță și trimite‑l pe Bujor.',[spot.scent],spot.start,(n>>1)+'/3');
    }
  };
  f.interact=o=>{
    const n=f.state.step,spot=spots[n>>1];
    if(o===spot.scent){
      f.tone(520,.09);
      return f.next(6,700);
    }
    if(!o.correct)return f.miss('Aici nu e nimic. Caută piatra lângă care stă Bujor.');
    bujor.happy=4;
    f.next(6);
    if(f.state.step<6)f.say('Bravo, Bujor! Ați găsit '+spot.name+'.',3);
  };
  f.settle=()=>{
    bujor.errand=null;
    spots.forEach(({item})=>{item.visible=true;});
  };
}
