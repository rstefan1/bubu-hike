import * as T from '../../mountain/three/vendor/three.module.min.js';
import {ball,box,cylinder,group,line,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ring,metal,ivory,gold,sign} from './objects.js';
import {center,height,clamp} from './path.js';

export function photo(f){
  const tripod=f.at(206,1.22,'Privește prin aparat',2.24);
  const p=tripod.model;
  for(let i=0;i<3;i++){
    const a=2*i*Math.PI/3;
    line(p,metal,[[0,1.46,0],[.54*Math.sin(a),0,.54*Math.cos(a)]],.048);
  }
  box(p,0x24323b,0,1.58,0,.92,.6,.51,.08);
  cylinder(p,0x111921,0,1.62,.26,.25,.25,.36).rotation.x=Math.PI/2;
  ring(p,0,1.62,.46,.22,metal);
  ball(p,0x356482,0,1.62,.47,.18,.18,.05);
  batch(p);
  let zoom=2.1;
  f.refresh=()=>f.set('Mergi la trepiedul de pe balcon.',[tripod],206);
  f.interact=()=>{
    if(!f.view){
      f.instruction='Trage înapoi cu S, ↓ sau joystickul până încape portalul.';
      tripod.action='Fotografiază';
      f.view={
        // Aim the lens at the same limestone arch Bubu will walk past.
        adjust(dy,dt){zoom=clamp(zoom+dy*dt,1,2.4);},
        aim(camera){
          const x=center(301)-6.8,y=height(301,x)+4;
          camera.position.set(x+11,y+2,-288);
          camera.lookAt(x,y,-301);
          camera.fov=2*Math.atan(Math.max(.43,.58/camera.aspect)/zoom)*180/Math.PI;
          camera.updateProjectionMatrix();
        }
      };
    }else if(zoom>1.17)f.miss('Stâncile ies din cadru. Mai depărtează imaginea.');
    else f.next(1);
  };
}

export function cables(f){
  const anchors=[226,244,262,282].map(s=>{
    const o=f.at(s,-1.65,'Prinde carabiniera',1.86);
    ring(o.model,0,1.13,0,.29,metal);
    const clip=ring(o.model,0,.92,.12,.19,gold);
    clip.scale.y=1.6;
    clip.rotation.z=.44;
    o.clip=clip;
    return o;
  });
  const rope=line(f.root,0xed602b,[[0,0,0],[0,0,1]],.029,4);
  const end=new T.Vector3();
  f.refresh=()=>{
    const n=f.state.step;
    anchors.forEach((o,i)=>o.clip.visible=i===n-1);
    rope.visible=n>0;
    f.set('Coboară pe lângă cablu și prinde cârligul la fiecare inel.',
      [anchors[n]],anchors[n].s,n+'/4');
  };
  f.tick=(x,s)=>{
    if(!rope.visible)return;
    const a=anchors[f.state.step-1];
    // The clipped hook slides with Bubu along the steel cable.
    const t=clamp(s,a.s,anchors[f.state.step].s);
    const px=center(t)-1.65,py=height(t,px)+.96;
    a.clip.position.set(px-a.x,py-a.model.position.y,a.s-t+.1);
    rope.position.set(px,py,-t);
    end.set(x,height(s,x)+.63,-s);
    rope.scale.z=rope.position.distanceTo(end);
    rope.lookAt(end);
  };
  f.interact=()=>f.next(4);
}

function formation(p,id){
  const stone=0xefd2a3;
  if(id===3){
    ball(p,0x211c23,0,1.09,0,.21,.38,.2);
    for(const d of [-1,1]){
      ball(p,0x332732,.44*d,1.25,0,.46,.22,.11).rotation.z=d*.43;
      ball(p,ivory,d*.079,1.22,.19,.04);
    }
  }else{
    if(id===0)box(p,0x695749,0,1.91,0,1.21,.2,.79);
    cylinder(p,stone,0,1.07,0,id===1?.01:.38,id===0?.01:.38,1.5,8);
  }
  batch(p);
}

export function memory(f){
  const {state}=f;
  if(!state.order){
    state.order=[0,0,1,1,2,2,3,3];
    for(let i=7;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [state.order[i],state.order[j]]=[state.order[j],state.order[i]];
    }
  }
  const names=['Stalactită','Stalagmită','Coloană','Liliac'];
  const stones=state.order.map((id,i)=>{
    const o=f.at(289+Math.floor(i/2)*3.95,i%2?1.91:-1.91,'Luminează piatra',2.33);
    const p=o.model;
    ball(p,0x574b42,0,.12,0,.93,.34,.81,new T.IcosahedronGeometry(1));
    o.cover=group(p);
    ball(o.cover,0x867e77,0,.8,0,.67,.91,.65,new T.DodecahedronGeometry(1));
    sign(o.cover,String(i+1),1.04,.63);
    o.cover.children[3].position.z=.69;
    o.cover.children[2].position.z=.61;
    o.figure=group(p);
    formation(o.figure,id);
    sign(o.figure,names[id],.49,1.63);
    o.figure.children[o.figure.children.length-1].position.z=.57;
    o.figure.children[o.figure.children.length-2].position.z=.49;
    return o;
  });
  let first=-1,second=-1,closeAt=0;
  f.refresh=()=>{
    const options=[];
    stones.forEach((o,i)=>{
      const solved=!!(state.mask&(1<<i));
      o.figure.visible=solved||i===first||i===second;
      o.cover.visible=!o.figure.visible;
      if(!o.figure.visible&&second===-1)options.push(o);
    });
    f.set(first===-1?'Caută perechi printre cele opt pietre. Poți merge și înapoi.':
      'Găsește perechea pentru '+names[state.order[first]].toLowerCase()+'.',options,302,state.step+'/4');
  };
  f.tick=()=>{
    if(second!==-1&&f.time>closeAt){
      first=second=-1;
      f.refresh();
    }
  };
  f.interact=o=>{
    const i=stones.indexOf(o);
    if(first===-1){
      first=i;
      f.tone(470);
      f.refresh();
    }else if(state.order[first]===state.order[i]){
      state.mask|=(1<<first)|(1<<i);
      first=-1;
      f.next(4);
    }else{
      second=i;
      closeAt=f.time+1.9;
      f.refresh();
      f.miss('Ai găsit altceva. Ține minte locurile!',1.9);
    }
  };
}

function animal(p,id){
  const deer=id==='deer',fox=id==='fox';
  const fur=deer?0xb67739:fox?0xe16a19:0x5f3823;
  const h=deer?1.34:fox?.76:1.04;
  ball(p,fur,0,h*.64,0,.44,.36,.6);
  for(const d of [-1,1])for(const z of [-.3,.3])
    cylinder(p,fur,.24*d,h*.27,z,.115,.084,h*.6,7);
  const head=group(p,0,h,.28);
  ball(head,fur,0,0,0,.41,.42,.42);
  ball(head,ivory,0,-.14,.36,.21,.17,.16);
  ball(head,0x211c18,0,-.08,.51,.093);
  for(const d of [-1,1]){
    ball(head,0x18110b,d*.16,.07,.39,.066);
    if(fox)cylinder(head,fur,d*.25,.41,0,.01,.17,.46,6);
    else ball(head,fur,d*.3,.32,0,.16,.17,.1);
    if(deer){
      line(head,0x603919,[[d*.14,.26,0],[d*.38,.59,0],[d*.46,.89,0]],.045);
      line(head,0x603919,[[d*.38,.59,0],[d*.22,.77,0]],.039);
    }
  }
  batch(p);
}

export function tracks(f,config){
  const types=['fox','bear','deer'],labels=['Vulpe','Urs','Cerb'];
  const areas=config.tracks.map(({animal:id},i)=>{
    const s=310+i*14;
    const mud=f.at(s,-.95,'Cercetează urma',.88,2);
    const p=mud.model;
    ball(p,0x93532f,0,.085,0,1.02,.08,1.27);
    const print=0x30170c;
    if(id==='deer'){
      for(const d of [-1,1])ball(p,print,d*.21,.18,0,.16,.04,.68).rotation.y=d*.19;
    }else{
      const n=id==='fox'?4:5;
      ball(p,print,0,.18,.27,n===4?.38:.63,.054,.4);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*.34;
        ball(p,print,x,.18,-.49+x*x*.48,.139,.04,.235);
      }
    }
    batch(p);
    const animals=types.map((_,j)=>{
      const k=(j+i)%3;
      const o=f.at(s+5,(j-1)*2.34,'Urma de '+labels[k].toLowerCase(),2.51,1.24);
      o.id=types[k];
      animal(o.model,o.id);
      return o;
    });
    return {mud,animals};
  });
  f.refresh=()=>{
    const n=f.state.step;
    const {mud,animals}=areas[n];
    areas.forEach((area,i)=>{
      area.animals.forEach(o=>o.model.visible=i===n&&!!f.state.inspected);
    });
    if(!f.state.inspected)f.set('Caută o urmă în noroi.',[mud],mud.s-.56,n+'/3');
    else f.set('Mergi la animalul potrivit. '+config.tracks[n].hint,animals,mud.s+5,n+'/3');
  };
  f.interact=o=>{
    const track=config.tracks[f.state.step];
    if(!o.id){f.state.inspected=true;f.changed();}
    else if(o.id===track.animal){
      f.say(track.says,3);
      f.state.inspected=false;
      f.next(config.tracks.length);
    }else f.miss(track.hint);
  };
}

export function serpentine(f){
  const gates=[354,360,366,372,378].map((s,i)=>{
    const o=f.at(s,i%2?2:-2,'',2.19,1.28);
    for(const d of [-1,1]){
      cylinder(o.model,metal,d,1,0,.044,.055,2.1);
      box(o.model,0xf47313,d,1.74,0,.19,.42,.19);
    }
    return o;
  });
  f.refresh=()=>f.set('Urcă în zigzag. Treci printre stâlpii portocalii.',
    [gates[f.state.step]],gates[f.state.step].s+.36,f.state.step+'/5');
  f.tick=(x,s)=>{
    const gate=gates[f.state.step];
    if(Math.abs(x-gate.x)<.96&&Math.abs(s-gate.s)<.44)f.next(5);
  };
}
