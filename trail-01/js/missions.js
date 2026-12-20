import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,box,light,line,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {field} from './field.js';
import {map,blueberries,compassFork,waterPath,trekking,dolines} from './meadows.js';
import {photo,cables,tracks,serpentine} from './karst.js';
import {sign,ring,wood,metal,gold} from './objects.js';
import {gallery} from './gallery.js';
import {center,height} from './path.js';

function horn(f,config){
  const o=f.at(390,-1.67,'Ascultă tulnicul',2.2);
  const horn=group(o.model,0,1.08,-1.5);
  horn.rotation.x=1.26;
  cylinder(horn,wood,0,0,0,.088,.29,3.8,16);
  cylinder(horn,0xbc6c25,0,-1.88,0,.28,.52,.65,16);
  for(let i=0;i<4;i++)cylinder(horn,gold,0,-1.24+i*.84,0,.29-i*.044,.29-i*.044,.075);
  batch(horn);
  const bell=ball(o.model,light(0xffc81d),0,1.81,.48,.16);
  let playing=false,note=0,nextAt=0,lightUntil=0,answer='';
  const marks=s=>Array.from(s,c=>c==='L'?'━':'●').join(' ');
  function listen(){
    playing=true;
    note=0;
    nextAt=f.time;
    answer='';
    f.refresh();
  }
  f.refresh=()=>{
    o.action=playing?'':note?'Cântă':'Ascultă tulnicul';
    f.set(playing?'Ascultă: '+marks(config.calls[f.state.step].slice(0,note)):
      note?'● apasă scurt · ━ ține apăsat   '+marks(config.calls[f.state.step])+'   '+marks(answer):
      'Încearcă tulnicul din poiană.',[o],391,(f.state.step+1)+'/3');
  };
  f.tick=()=>{
    bell.visible=f.time<lightUntil;
    if(!playing||f.time<nextAt)return;
    const call=config.calls[f.state.step];
    if(note===call.length)playing=false;
    else{
      const length=call[note++]==='L'?.86:.22;
      f.tone(294,length);
      lightUntil=f.time+length;
      nextAt=lightUntil+.35;
    }
    f.refresh();
  };
  f.interact=(_,duration)=>{
    if(playing)return;
    if(!note)return listen();
    const call=config.calls[f.state.step],symbol=duration>=.38?'L':'S';
    if(call[answer.length]!==symbol){
      listen();
      f.miss('Încearcă din nou. Ascultă chemarea.');
      return;
    }
    f.tone(294,symbol==='L'?.82:.22);
    answer+=symbol;
    if(answer===call){
      answer='';
      note=0;
      f.next(config.calls.length);
    }else f.refresh();
  };
}

function storm(f,config,bubu,scene){
  const tree=f.at(420,-2.16,'Așteaptă sub brad',3.31);
  cylinder(tree.model,wood,0,2,0,.12,.33,4);
  for(let i=0;i<3;i++)cylinder(tree.model,0x235431,0,3.45+i,0,.04,1.56-i*.24,3,14);
  const hut=f.at(424,2.1,'Intră în refugiu',2.82,2.13);
  const p=group(hut.model,1.35,0,-.54);
  p.rotation.y=-.63;
  box(p,wood,0,1.26,0,3.92,2.92,3.73);
  for(const d of [-1,1]){
    box(p,0x8e3422,d*1.12,3,0,2.58,.22,4.52).rotation.z=-d*.42;
    box(p,0xffdb91,d*1.32,1.52,1.89,.71,.86,.12);
    box(p,0x54321c,d*1.32,1.52,1.99,.062,.86,.12);
  }
  box(p,0x352321,0,1,1.87,1.22,2.1,.17);
  sign(group(p,0,0,2.08),'Refugiu',2.43);
  batch(p);
  const rain=group(f.root);
  for(let i=0;i<120;i++){
    box(rain,0x99cced,Math.random()*14-7,Math.random()*9,Math.random()*15-10,.017,.32,.017)
      .rotation.z=-.22;
  }
  batch(rain);
  const lights=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]);
  const fog=scene.fog.color.clone();
  f.refresh=()=>f.set('Vine furtuna. Caută un adăpost închis.',[tree,hut],425);
  f.tick=(x,s)=>{
    const wet=T.MathUtils.clamp((s-395)/12,0,1);
    rain.visible=wet>0;
    rain.position.set(x,height(s)-(f.time*8)%2,-s);
    for(const [lamp,value] of lights)lamp.intensity=value*(1-wet*.51);
    scene.fog.color.copy(fog).multiplyScalar(1-.68*wet);
  };
  f.cleanup=()=>{
    scene.fog.color.copy(fog);
    for(const [lamp,value] of lights)lamp.intensity=value;
  };
  f.interact=o=>o===hut?f.next(1):f.miss('Evită copacul izolat. Caută clădirea cu ușă.');
}

function sunlight(f){
  const mirrors=[[-1.88,448],[1.84,457]].map(([d,s])=>{
    const o=f.at(s,d,'Rotește oglinda',2.6);
    cylinder(o.model,wood,0,.75,0,.092,.13,1.67);
    const disk=group(o.model,0,1.64,0);
    ring(disk,0,0,0,.72,gold);
    cylinder(disk,metal,0,0,0,.7,.7,.085,30).rotation.x=Math.PI/2;
    o.disk=disk;
    return o;
  });
  const points=[...mirrors.map(o=>o.model.position.clone().add(new T.Vector3(0,1.64,0))),
    new T.Vector3(center(467),height(467)+2,-465)];
  points.unshift(points[0].clone().add(new T.Vector3(-3,12,-2)));
  const ray=light(0xffdd38);
  const rays=points.slice(0,3).map((from,i)=>{
    const shaft=line(f.root,ray,[[0,0,0],[0,0,1]],.062,4);
    shaft.position.copy(from);
    return shaft;
  });
  const flash=ball(f.root,light(0xffef88),...points[3].toArray(),.72);
  let finishAt=0;
  f.refresh=()=>{
    const n=f.state.step;
    flash.visible=n===4;
    mirrors.forEach((o,i)=>{
      const origin=points[i+1];
      const incoming=points[i].clone().sub(origin).normalize();
      const dest=points[i+2].clone();
      if(n<(i+1)*2)dest.copy(origin).add(new T.Vector3(n===2*i?-4:4,1,-2));
      const normal=dest.clone().sub(origin).normalize().add(incoming).normalize();
      o.disk.lookAt(origin.clone().add(normal));
      const shaft=rays[i+1];
      shaft.visible=n>=2*i;
      shaft.lookAt(dest);
      shaft.scale.z=origin.distanceTo(dest);
    });
    rays[0].scale.z=points[0].distanceTo(points[1]);
    rays[0].lookAt(points[1]);
    f.set(n===4?'Gheața strălucește!':n<2?'Trimite raza spre a doua oglindă.':'Îndreaptă raza spre gheața din peșteră.',
      n===4?[]:[mirrors[Math.floor(n/2)]],n<2?448:458,Math.floor(n/2)+'/2');
  };
  f.interact=()=>{
    if(f.state.step===3){
      f.state.step=4;
      finishAt=f.time+1.6;
      f.refresh();
    }else f.next(5);
  };
  f.tick=()=>{
    if(f.state.step!==4)return;
    flash.scale.setScalar(.9+.2*Math.sin(f.time*10));
    if(f.time>=finishAt)f.next(5);
  };
}

const missions={
  map,blueberries,compass:compassFork,'drop-path':waterPath,'trekking-poles':trekking,
  dolines,'portal-photo':photo,cables,gallery,'mud-tracks':tracks,
  serpentine,tulnic:horn,storm,sunbeam:sunlight
};

export function challenge(scene,bubu,task,state,tone,save,complete){
  const f=field(scene,state,tone,save,complete);
  missions[task.type](f,task.config,bubu,scene);
  f.refresh();
  return f;
}
