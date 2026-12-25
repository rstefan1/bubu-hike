import * as T from '../../mountain/three/vendor/three.module.min.js';
import {cylinder,line,light,mat,cloth,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {chase,clamp,smooth} from '../../mountain/three/play.js';
import {createDog} from '../../mountain/three/dog.js';
import {person} from '../../mountain/three/people.js';
import * as path from './path.js';
import {sheep,fleece} from './sheep.js';

const {center,height}=path;
// Two flocks graze across the trail, each with its dog. The ring on the grass
// is what the dog defends. Bubu goes round it, never runs from a dog and
// waits until a stray lamb goes back to its mother.
const wide=7.4,ring=3.6;
const herds=[
  {s:234,stops:[[0,-4],[1,3.9],[-.6,-3.6],[.4,4.1]],heads:5,turn:0},
  {s:254,stops:[[0,3.8],[-.8,-3.9],[.9,-3.5],[0,4]],heads:6,turn:1}
];
const spread=[[-1.5,-.7],[.2,1.5],[1.5,-.3],[-.3,-1.9],[-1.6,1.3],[.2,.1]];

// A band of light that lies on the slope.
function band(parent,color){
  const n=detail?72:40,geo=new T.BufferGeometry(),pos=new Float32Array((n+1)*6),faces=[];
  for(let i=0;i<n;i++){const a=i*2;faces.push(a,a+1,a+2,a+2,a+1,a+3);}
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(pos.length).fill(0).map((_,i)=>i%3===1?1:0),3));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array((n+1)*4),2));
  geo.setIndex(faces);
  const material=light(color);
  material.side=T.DoubleSide;
  const o=new T.Mesh(geo,material);
  o.frustumCulled=false;
  parent.add(o);
  return {o,material,lay(s,x,r){
    for(let i=0;i<=n;i++){
      const a=i/n*Math.PI*2;
      for(let k=0;k<2;k++){
        const q=r+(k?.09:-.09),px=x+q*Math.cos(a),ps=s+q*Math.sin(a);
        pos.set([px,height(ps,px)+.1,-ps],(i*2+k)*3);
      }
    }
    geo.attributes.position.needsUpdate=true;
  }};
}

export function sheepfold(f){
  const wool=fleece();
  const flocks=herds.map((o,n)=>{
    const at={s:o.s+o.stops[0][0],x:center(o.s)+o.stops[0][1]};
    const flock={...o,n,at,stop:0,rest:3,ring:band(f.root,0xffc23a),dog:{errand:{s:at.s-ring+.6,x:at.x},heel:false,happy:0,dig:false,x:at.x,s:at.s-2},
      animals:Array.from({length:o.heads},(_,k)=>{
        const lamb=n===1&&k===5,q=sheep(f.root,wool,n*3+k,lamb?.5:.76+.04*(k%3),lamb);
        const [ds,dx]=spread[k].map(v=>v*.85);
        return {...q,lamb,ds,dx,s:at.s+ds,x:at.x+dx,turn:k*2.1,v:0};
      })};
    flock.lead=createDog(f.root,path,flock.dog,{pale:n?.5:.12,size:.68});
    return flock;
  });
  const lamb=flocks[1].animals[5];
  // The shepherd: sheepskin coat, felt hat, staff.
  const hut={s:266,d:-2.9},sx=center(hut.s)+hut.d;
  const host=f.at(hut.s,hut.d,'Salută-l pe cioban',2.35,2.3),man=person(host.model,{size:1.12,jacket:0xe9dcc0,trim:0x7a5230,trousers:0xcfc4ac,boots:0x4a3020,hat:0x2a2420,cap:0x2a2420,hair:0x57483a,beard:true,mitts:0xe9b590});
  const brim=cylinder(man.head,mat(0x2a2420,cloth),0,.195,0,.235,.24,.022,28);
  brim.rotation.x=-.08;
  line(host.model,0x7b5734,[[-.42,0,.26],[-.4,.9,.24],[-.38,1.75,.22]],.024,8);
  host.arrow.visible=false;
  let phase='free',time=0,calm=0,foe=null,bark=0,lambOut=0,wave=0,greeted=0,told=0;
  f.begin=221;
  f.reach=s=>3.12+(wide-3.12)*smooth(219,225,s)*(1-smooth(262,268,s));
  f.fold={flocks,ring,lamb,get phase(){return phase;},get foe(){return foe;},get out(){return lambOut;}};
  const tips=[
    'Cercul de pe iarbă arată ce apără câinele. Ocolește-l pe partea liberă!',
    'Mergi mai departe, pe potecă.',
    'Încă o turmă! Așteaptă să se mute, apoi ocolește cercul.',
    'Ciobanul e lângă potecă. Spune-i bună ziua!'
  ];
  const text=()=>phase==='guard'?'Nu fugi și nu striga! Stai pe loc până se liniștește câinele.':phase==='back'?'Acum dă-te încet înapoi, cu fața la câine, până ieși din cerc.':
    lambOut?'Un miel vine la tine! Nu-l atinge. Stai pe loc până îl cheamă mama lui.':tips[Math.min(3,f.state.step)];
  f.refresh=()=>f.set(text(),f.state.step===3&&phase==='free'&&!greeted?[host]:[],274,f.state.step+'/4');
  f.interact=()=>{
    if(greeted||f.state.step!==3)return;
    greeted=.01;
    f.say('„Bună ziua! Ai ocolit frumos turma. Drum bun!”',3);
    f.sound('whistle');
    for(const {dog} of flocks)dog.errand={s:hut.s-1.9,x:sx+(dog===flocks[0].dog?-1.4:1.3),run:true,face:Math.PI};
    f.refresh();
  };
  const woof=()=>{f.sound('bark',{at:foe.dog});bark=.55;};
  function guard(flock){
    foe=flock;phase='guard';time=calm=0;
    woof();
    f.say('Ham! Câinele își apără oile.',1.8);
    f.refresh();
  }
  function herd(flock,dt,x,s){
    // They graze, then walk on together to the next patch of grass.
    const busy=foe===flock,[ds,dd]=flock.stops[flock.stop],goal={s:flock.s+ds,x:center(flock.s+ds)+dd};
    const gs=goal.s-flock.at.s,gx=goal.x-flock.at.x,far=Math.hypot(gs,gx);
    // Never over her: they wait while she stands in their way.
    const near=Math.hypot(s-flock.at.s,x-flock.at.x),block=near<ring+1.3&&(s-flock.at.s)*gs+(x-flock.at.x)*gx>0;
    if(!busy&&far>.15&&!block){
      const v=Math.min(far,1.35*dt);
      flock.at.s+=gs/far*v;flock.at.x+=gx/far*v;
    }else if(far<=.15&&!busy){
      flock.rest-=dt;
      if(flock.rest<0){flock.rest=3.4;flock.stop=(flock.stop+1)%flock.stops.length;}
    }
    for(const o of flock.animals){
      if(o===lamb&&lambOut)continue;
      steer(o,flock.at.s+o.ds,flock.at.x+o.dx,1.75,dt);
    }
  }
  function steer(o,s,x,top,dt,stop=.35){
    const ds=s-o.s,dx=x-o.x,far=Math.hypot(ds,dx);
    // A little slack, so that they start one after another.
    const v=far>stop?Math.min(top,far*1.1):0;
    o.v=chase(o.v,v,5,dt);
    if(o.v>.08&&far>.05){
      const go=Math.min(far,o.v*dt),turn=Math.atan2(ds,dx)-o.turn;
      o.s+=ds/far*go;o.x+=dx/far*go;
      o.turn+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-5*dt));
    }
    o.place(o.s,o.x,o.turn,o.v,clock);
  }
  let clock=0;
  function stray(x,s,dt){
    // The lamb trots over and sniffs. It goes home once she stands still.
    lambOut+=dt;
    const away=Math.hypot(lamb.s-s,lamb.x-x),flock=flocks[1];
    if(phase==='lamb'){
      const side=lamb.x<x?-1:1;
      steer(lamb,s+.55,x+side*1.15,3.6,dt,.12);
      calm=f.moving?0:away<1.9?calm+dt:calm;
      if(f.moving&&away<2.4&&f.time>told){told=f.time+3.5;f.say('Mielul vine după tine. Stai pe loc!',2);}
      if(calm>2.2){phase='home';f.sound('sheep',{at:flock.at,gain:1.3});f.say('Beee! Mama l-a strigat, iar mielul fuge înapoi la ea.',2.8);}
      flock.dog.errand={s:lamb.s+1.6,x:lamb.x+(lamb.x>x?1:-1),run:true};
      return;
    }
    steer(lamb,flock.at.s+lamb.ds,flock.at.x+lamb.dx,3.6,dt);
    if(Math.hypot(lamb.s-flock.at.s-lamb.ds,lamb.x-flock.at.x-lamb.dx)<1.2){lambOut=0;phase='free';f.next(4);}
  }
  function move(x,s,dt,t){
    clock=t;
    bark=Math.max(0,bark-dt);
    for(const flock of flocks){
      const {dog,at}=flock;
      herd(flock,dt,x,s);
      const ds=s-at.s,dx=x-at.x,near=Math.hypot(ds,dx);
      flock.near=near;
      if(foe===flock||greeted||flock.n===1&&lambOut){/* it has something else to do */}
      else{
        // On the side of the ring where she is, or round the flock.
        const facing=near<10&&s<at.s+ring*.7,a=facing?Math.atan2(ds,dx):Math.sin(t*.23+flock.n)*2.2-1.2;
        dog.errand={s:at.s+(ring-.7)*Math.sin(a),x:at.x+(ring-.7)*Math.cos(a),run:true,face:facing?Math.atan2(dx,-ds):undefined};
      }
      flock.ring.o.visible=f.state.step<4&&!greeted&&Math.abs(at.s-s)<34;
      if(flock.ring.o.visible){
        flock.ring.lay(at.s,at.x,ring);
        flock.ring.material.color.setHex(foe===flock?0xff4b3a:near<ring+1.1?0xff8f2e:0xffd24b);
      }
      flock.lead({s,x,heading:Math.PI,moving:false,time:t,portrait:false,viewing:false});
    }
    if(wave>0)wave-=dt;
    man.root.rotation.y=chase(man.root.rotation.y,Math.abs(s-hut.s)<14?Math.atan2(x-sx,hut.s-s):-1.2,3,dt);
    man.animate(t,0,wave>0?1:0);
  }
  f.tick=(x,s,dt)=>{
    move(x,s,dt,f.time);
    time+=dt;
    f.back=1.9;f.up=1.1;
    const n=f.state.step;
    if(greeted){
      greeted+=dt;
      wave=1;
      if(greeted>2.4){flocks.forEach(o=>{o.dog.happy=3;});return f.next(4);}
      return;
    }
    if(lambOut)return stray(x,s,dt);
    if(phase==='guard'||phase==='back'){
      const {dog,at,near}=foe,ox=(x-at.x)/(near||1),os=(s-at.s)/(near||1);
      // It stands between her and the sheep.
      dog.errand={s:s-os*1.95,x:x-ox*1.95,run:true,face:Math.atan2(ox,-os)};
      f.solid=[{s:dog.s,x:dog.x,r:.95}];
      f.face=Math.atan2(dog.x-x,s-dog.s);
      f.pace=phase==='guard'?.22:.36;
      f.goal=phase==='back'?{s:at.s+os*(ring+1.6),x:clamp(at.x+ox*(ring+1.6),center(s)-wide,center(s)+wide)}:null;
      if(phase==='guard'){
        if(f.moving&&time>.45){
          if(calm>.2||f.time>told){told=f.time+2.2;woof();f.say('Când fugi, te urmărește. Stai pe loc!',1.8);}
          calm=0;
        }else calm+=dt;
        if(calm>1.5){phase='back';f.sound('twinkle');f.say('S-a liniștit. Bravo!',1.6);f.refresh();}
      }else if(near>ring+.75){
        phase='free';foe=null;
        f.solid=[];f.face=undefined;f.pace=1;
        f.say('Câinele se întoarce la oi. Ține-te departe de cerc!',2.4);
        f.refresh();
      }
      return;
    }
    for(const flock of flocks){
      if(flock.near<ring-.12)return guard(flock);
      if(flock.near<ring+.8&&f.time>told){told=f.time+5;f.sound('growl',{at:flock.dog});f.say('Mârrr… Ești prea aproape de turmă. Ocolește mai larg!',2);}
    }
    if(n===0){
      f.goal={s:240,x:center(240)};
      if(s>flocks[0].at.s+ring+.6&&s>238.5)return f.next(4);
    }else if(n===1){
      f.goal={s:245,x:center(245)};
      if(s>242.5){lambOut=.01;phase='lamb';calm=0;f.sound('lamb');f.refresh();}
    }else if(n===2){
      f.goal={s:260,x:center(260)};
      if(s>flocks[1].at.s+ring+.6&&s>258.5)return f.next(4);
    }else f.goal=f.focus?null:{s:hut.s-1.4,x:center(hut.s)};
  };
  let last=0;
  f.animateScenery=time=>{
    const dt=last?clamp(time-last,0,.14):0;
    last=time;
    move(0,-99,dt,time);
  };
  f.settle=()=>{
    f.state={...f.state,step:4};
    f.solid=[];f.face=undefined;
    lambOut=0;foe=null;greeted=1;
    flocks.forEach(({ring:o,dog},i)=>{o.o.visible=false;dog.errand??={};Object.assign(dog.errand,{s:hut.s-1.9,x:sx+(i?1.3:-1.4),run:true,face:Math.PI});});
  };
}
