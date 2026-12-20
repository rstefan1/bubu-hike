import * as T from '../../mountain/three/vendor/three.module.min.js';
import {ball,box,cylinder,group,line,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ring,metal,ivory,gold} from './objects.js';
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
  f.refresh=()=>{
    tripod.action='Privește prin aparat';
    f.set('Mergi la trepiedul de pe balcon.',[tripod],206);
  };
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
          camera.fov=2*Math.atan(Math.max(.56,.71/camera.aspect)/zoom)*180/Math.PI;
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
  f.cleanup=()=>{rope.visible=false;};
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

function animal(p,id){
  const deer=id==='deer',fox=id==='fox';
  const fur=deer?0xb67739:fox?0xe16a19:0x5f3823;
  const h=deer?1.34:fox?.76:1.04;
  ball(p,fur,0,h*.64,0,.44,.36,.6);
  for(const d of [-1,1])for(const z of [-.3,.3])
    cylinder(p,fur,.24*d,h*.27,z,.115,.084,h*.6,7);
  if(fox){
    ball(p,fur,0,h*.78,-.77,.16,.17,.47).rotation.x=.39;
    ball(p,ivory,0,h*1.01,-1.14,.13,.14,.22).rotation.x=.39;
  }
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
  const areas=config.tracks.map(({animal:id},i)=>{
    const s=310+i*14;
    const mud=f.at(s,i%2?1.05:-1.05,'Cercetează urma',.88,2);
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
    const creature=group(f.root);
    animal(creature,id);
    creature.visible=false;
    const tracks=group(f.root);
    for(let j=0;j<7;j++){
      const t=s+1.23+j*.82;
      const x=center(t)+Math.sin(j*.55)*.74+(j%2?.13:-.13);
      const mark=group(tracks,x,height(t,x)+.09,-t);
      mark.rotation.x=Math.atan((height(t+.4)-height(t-.4))/.8);
      for(const d of [-1,1])ball(mark,print,.05*d,0,0,.063,.029,.16);
    }
    batch(tracks);
    tracks.visible=false;
    return {mud,creature,tracks};
  });
  let sighting=null;
  f.refresh=()=>{
    const n=f.state.step,mud=areas[n].mud;
    f.set('Examinează urmele din noroi ca să vezi cine a trecut pe aici.',[mud],mud.s-.56,n+'/3');
  };
  f.interact=()=>{
    const n=f.state.step,area=areas[n];
    area.creature.visible=area.tracks.visible=true;
    sighting=f.time;
    f.set(config.tracks[n].says,[],area.mud.s-.56);
  };
  f.tick=()=>{
    if(sighting===null)return;
    const elapsed=f.time-sighting;
    const n=f.state.step;
    const {creature,mud}=areas[n];
    const d=n%2?-1:1;
    const t=mud.s+6.6;
    const x=center(t)+d*(-2.6+elapsed*1.52);
    creature.rotation.y=d*1.21;
    creature.position.set(x,height(t,x)+.064*Math.abs(Math.sin(elapsed*9)),-t);
    creature.rotation.z=.034*Math.sin(elapsed*9);
    if(elapsed>4.3){
      sighting=null;
      creature.visible=false;
      f.next(areas.length);
    }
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
