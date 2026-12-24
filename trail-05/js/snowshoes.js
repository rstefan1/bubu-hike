import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,line,mesh,light,mat,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {board,touch} from '../../mountain/three/choose.js';
import {label} from '../../mountain/three/landmarks.js';
import {snowshoe,buckle} from './outfit.js';
import {clamp,drift,fresh} from './path.js';

// After the Sphinx the snow is deep and Bubu sinks. She straps the snowshoes
// on in the right order, then compares the prints.
const parts=[
  {name:'Pune bocancul',at:[-.95,.2,.1],r:.42,early:''},
  {name:'Strânge cureaua din față',at:[0,.34,-.17],r:.3,early:'Mai întâi pune bocancul pe rachetă, apoi strângi curelele.'},
  {name:'Strânge cureaua de la călcâi',at:[0,.34,.3],r:.3,early:'Întâi cureaua din față, peste degete. Ea ține bocancul pe rachetă.'}
];
function boot(p){
  const side=new T.Shape();
  side.moveTo(-.2,0);side.lineTo(.3,0);side.quadraticCurveTo(.37,.02,.36,.1);
  side.quadraticCurveTo(.33,.2,.16,.22);side.quadraticCurveTo(.07,.25,.07,.36);
  side.lineTo(.07,.56);side.lineTo(-.19,.56);side.quadraticCurveTo(-.16,.3,-.21,.14);side.closePath();
  const leather=mesh(p,mat(0x9a5a2c),new T.ExtrudeGeometry(side,{depth:.13,bevelEnabled:true,bevelSize:.035,bevelThickness:.045,bevelSegments:detail?4:1,curveSegments:10}),-.065,.05,0);
  leather.rotation.y=Math.PI/2;
  box(p,0x2a2623,0,.03,-.06,.25,.07,.66,.02);
  const cuff=mesh(p,0xf4ead6,new T.TorusGeometry(.13,.05,8,20),0,.63,.06);
  cuff.rotation.x=Math.PI/2;
  for(let i=0;i<4;i++)line(p,0xf2c230,[[-.09,.31+i*.075,-.05+i*.005],[0,.33+i*.075,-.085+i*.005],[.09,.31+i*.075,-.05+i*.005]],.012,6);
}
// A print seen from above: the rim of pushed snow and the hollow.
function print(p,x,z,w,l,deep){
  const ring=mesh(p,0xe9f1fc,new T.TorusGeometry(1,deep?.34:.09,8,26),x,.015,z);
  ring.rotation.x=-Math.PI/2;
  ring.scale.set(w,l,deep?.26:.3);
  const hollow=mesh(p,light(deep?0x6f8cbd:0xc6d6ee),new T.CircleGeometry(1,26),x,.035,z);
  hollow.rotation.x=-Math.PI/2;
  hollow.scale.set(w*.98,l*.98,1);
  if(!deep)for(let i=-2;i<3;i++)box(p,0xb0c4e2,x,.045,z+i*l*.32,w*1.5,.01,.03);
  else{
    const floor=mesh(p,light(0x4f6a9c),new T.CircleGeometry(1,22),x,.04,z+l*.18);
    floor.rotation.x=-Math.PI/2;
    floor.scale.set(w*.72,l*.7,1);
  }
}

export function snowshoes(f){
  const start=drift.from+8,stage=f.at(start,0,'Pune rachetele',1.75,1.5);
  const kit=group(stage.model),worn=group(kit),loose=group(kit,-.95,0,.1);
  snowshoe(worn);
  // Turned a little, so the toe of the boot shows from the trail.
  kit.scale.setScalar(1.25);
  kit.rotation.y=.85;
  worn.scale.set(1.25,1,1);
  boot(loose);
  const straps=[-.17,.3].map((z,i)=>{
    const p=group(kit,0,0,z),h=i?.3:.27;
    line(p,0x20242c,[[-.24,.07,0],[-.2,h*.8,0],[0,h+.07,0],[.2,h*.8,0],[.24,.07,0]],.035,14);
    box(p,0xf2c230,.17,h*.86,0,.1,.09,.1,.02);
    const flat=group(kit,.42,.05,z);
    line(flat,0x20242c,[[-.18,0,0],[0,.02,.02],[.2,0,.05],[.36,.01,.02]],.035,8);
    box(flat,0xf2c230,.38,.02,.02,.1,.07,.1,.02);
    return {shut:p,flat};
  });
  for(const p of [worn,loose,...straps.flatMap(o=>[o.shut,o.flat])])batch(p);
  const gold=light(0xffb01f),ring=mesh(kit,gold,new T.TorusGeometry(1,.035,6,40));
  ring.rotation.x=-Math.PI/2;

  const prints=f.at(drift.to-5,0,'Compară urmele',1.5,1.5),left=group(prints.model,-1.25),right=group(prints.model,1.25);
  for(const [x,z] of [[-.28,.45],[.28,-.5]])print(left,x,z,.17,.27,true);
  for(const [x,z] of [[-.36,.55],[.36,-.6]])print(right,x,z,.27,.74,false);
  for(const [p,text] of [[left,'Bocanc'],[right,'Rachetă']]){
    const tag=group(p,0,-.2,-1.75);
    tag.scale.setScalar(.72);
    box(tag,0x7a4a2a,0,.72,0,1.8,.62,.1);
    box(tag,0x5d3a22,0,.25,-.02,.12,.7,.1);
    label(tag,text,1.7,.6,.72,.06);
    batch(p);
  }
  const doors=['E mai ușoară','E mai mare','Zăpada e tare'].map((text,i)=>{
    const o=f.at(drift.to+2,(i-1)*2.6,text,2.1,1.15);
    o.correct=i===1;
    o.why=i?'E aceeași zăpadă moale. Diferența e cât de mare e locul pe care calci.':'Bubu cântărește la fel. Uită-te cât de mare e racheta față de talpă.';
    board(o.model,text,0x7a4a2a,2.3);
    return o;
  });
  let place=2,seen=0;
  const chosen=()=>Math.round(place),worns=()=>f.state.step>3;
  function look(at,far,up){
    const {x,y,z}=at.model.position;
    f.view={wide:true,exitLabel:'Înapoi pe potecă',
      adjust(dx,dt,dy){if(at===stage)place=clamp(place+(dx||-dy)*dt*3.2,0,2);},
      tap(px,py,camera){
        if(at!==stage)return;
        const near=parts.map((part,i)=>{
          const v=kit.localToWorld(new T.Vector3(...part.at)).project(camera);
          return [Math.hypot((v.x-px)*camera.aspect,v.y-py),i];
        }).sort((a,b)=>a[0]-b[0])[0];
        place=near[1];
      },
      aim(camera){
        const k=Math.max(1,.95/camera.aspect);
        camera.position.set(x-(at===stage?.3:0),y+up*k,z+far*k);
        camera.lookAt(x-(at===stage?.3:0),y+.15,z-.1);
      }};
  }
  f.refresh=()=>{
    const n=f.state.step;
    if((n>0&&n<4)&&!f.view)look(stage,1.9,3);
    if(n>4)f.view=null;
    kit.visible=n<4;
    loose.position.set(n>1?0:-.95,n>1?.06:0,n>1?.06:.1);
    straps.forEach(({shut,flat},i)=>{shut.visible=n>i+2;flat.visible=!shut.visible;});
    prints.model.visible=n>3;
    for(const o of doors)o.model.visible=n===5;
    buckle(worns());
    const count=n<4?Math.max(0,n-1)+'/3':'';
    if(!n)f.set('Zăpada e adâncă și moale, te afunzi! Mergi la rachete.',[stage],start+1.2);
    else if(n<4)f.set(touch?'Atinge pe rând ce pui: bocancul, apoi curelele.':'Cu ← → alegi ce pui. În ce ordine se pun rachetele?',[stage],start+1.2,count);
    else if(n===4)f.set(f.view?'Fără rachete, te afunzi până la genunchi. Racheta abia lasă o urmă.':'Acum mergi ușor! Privește urmele din zăpadă.',[prints],drift.to-3.5);
    else f.set('De ce nu se afundă racheta? Mergi la răspunsul bun.',doors,drift.to+3.2);
    stage.arrow.visible=!n;
    prints.arrow.visible=n===4&&!f.view;
  };
  f.interact=o=>{
    const n=f.state.step;
    if(!n){f.state.step=1;return f.changed(480);}
    if(n<4){
      const pick=chosen();
      if(pick===n-1){
        f.next(6,[440,560,700][pick]);
        if(n===3){f.view=null;f.refresh();f.say('Gata, rachetele stau bine! Pornește peste zăpadă.',3);}
        else place=n===1?2:1;
        return;
      }
      if(pick<n-1)return f.say('Asta e gata. Alege altă parte.');
      return f.miss(parts[n-1===0?1:2].early);
    }
    if(n===4){
      if(!f.view){look(prints,1.6,4);f.tone(480,.1);return f.refresh();}
      f.view=null;
      return f.next(6);
    }
    if(!o.correct)return f.miss(o.why);
    f.next(6);
  };
  f.tick=(x,s)=>{
    const n=f.state.step,deep=fresh(s);
    f.pace=worns()?1:1-.6*deep;
    f.sink=worns()?.03*deep:.32*deep;
    ring.visible=n>0&&n<4;
    if(ring.visible){
      const {at,r}=parts[chosen()];
      ring.position.set(n>1&&!chosen()?0:at[0],at[1]+(chosen()?.12:.5),at[2]);
      ring.scale.setScalar(r*(1+.05*Math.sin(f.time*5)));
      stage.action=parts[chosen()].name;
    }else stage.action='Pune rachetele';
    prints.action=f.view?'Am văzut urmele':'Compară urmele';
  };
  f.settle=()=>{
    f.view=null;
    buckle(true);
    kit.visible=false;
    prints.model.visible=true;
    for(const o of doors)o.model.visible=false;
  };
}
