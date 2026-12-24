import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {center,height,clamp,ease} from './path.js';

// A Eurasian jay: pinkish brown, black tail, a barred blue patch on the wing.
function jay(parent){
  const root=group(parent),body=group(root),coat=0xbd8a72,black=0x1d1b1e,white=0xf5efe6,blue=0x3a8fe6;
  ball(body,coat,0,0,0,.2,.19,.34).rotation.x=-.3;
  ball(body,coat,0,.05,.16,.17,.17,.2);
  ball(body,white,0,.02,-.3,.12,.09,.14);
  ball(body,black,0,-.02,-.55,.085,.03,.3);
  const head=group(body,0,.2,.29);
  ball(head,coat,0,0,0,.145,.14,.155);
  for(let i=-2;i<3;i++)ball(head,i%2?black:white,i*.028,.125,-.01,.012,.03,.085).rotation.x=-.3;
  for(const d of [-1,1]){
    ball(head,black,d*.075,-.062,.105,.035,.028,.085);
    ball(head,0x9fd4f2,d*.118,.035,.075,.034,.034,.03);
    ball(head,0x0c0c10,d*.133,.036,.083,.021,.021,.02);
  }
  ball(head,white,0,-.09,.07,.07,.05,.08);
  const beak=mesh(head,black,new T.ConeGeometry(.045,.19,7),0,-.01,.21);
  beak.rotation.x=Math.PI/2;
  const acorn=group(head,0,-.045,.31);
  acornShape(acorn,.6);
  const wings=[-1,1].map(d=>{
    const wing=group(body,d*.15,.09,.06);
    ball(wing,coat,d*.13,0,0,.17,.035,.16);
    ball(wing,black,d*.33,0,-.1,.2,.026,.15);
    ball(wing,white,d*.29,.012,-.05,.1,.026,.075);
    for(let i=0;i<5;i++)ball(wing,i%2?0x173b78:blue,d*(.17+i*.036),.028,.075,.016,.02,.055);
    batch(wing);
    return wing;
  });
  for(const d of [-1,1])cylinder(body,0x8a6a55,d*.07,-.24,.03,.012,.014,.18,5);
  head.remove(acorn);
  batch(head);
  head.add(acorn);
  return {root,acorn,animate(time,flying,peck){
    wings.forEach((wing,i)=>{
      const d=i?1:-1;
      wing.rotation.z=flying?d*(.15+.95*Math.sin(time*17)):-d*1.25;
      wing.rotation.y=flying?0:d*.95;
    });
    head.rotation.x=peck?.75+.5*Math.sin(time*13):.12*Math.sin(time*2.3);
    body.rotation.x=flying?.12:peck?.42:-.12;
  }};
}
function acornShape(p,k=1){
  ball(p,0x9a6a2c,0,0,0,.075*k,.11*k,.075*k);
  ball(p,0x5f4a2b,0,.07*k,0,.085*k,.055*k,.085*k);
  cylinder(p,0x5f4a2b,0,.135*k,0,.01*k,.014*k,.06*k,5);
}
function sapling(p){
  cylinder(p,0x7a5a34,0,.42,0,.018,.035,.86,7);
  for(let i=0;i<9;i++){
    const a=i*2.4,y=.3+i*.075,o=ball(p,i%3?0x7da03f:0x5c8a30,.17*Math.cos(a),y,.17*Math.sin(a),.16,.02,.075);
    o.rotation.set(0,-a,.35);
  }
}

const spots=[[299,-2.3],[299,2.3],[305,-2.3],[305,2.3],[311,-2.3],[311,2.3]];
const hides=[3,0,4,1],visit=2.3,colors=[0xe08a2c,0xc9622a,0xf0b23c,0xa8502a,0xd9b84a];

export function jayCache(f){
  const post=f.at(290,0,'Privește gaița',1.5,1.7);
  for(let i=0;i<5;i++)ball(post.model,0xb7b1a3,(i-2)*.5,.03,-.1+.12*Math.sin(i*2),.25,.08,.2);
  const open=new Set(Array.isArray(f.state.open)?f.state.open:[]);
  const heaps=spots.map(([s,d],i)=>{
    const o=f.at(s,d,'Caută sub frunze',1.15,1.45);
    o.index=i;
    o.leaves=Array.from({length:26},(_,k)=>{
      const a=k*2.4,r=.115*Math.sqrt(k),leaf=ball(o.model,colors[(k+i)%5],r*Math.cos(a),.42-r*.55,r*Math.sin(a),.2,.028,.125);
      leaf.rotation.set(.5*Math.sin(a),a,.5*Math.cos(a));
      return {leaf,a,r,y:.42-r*.55};
    });
    o.hidden=hides.includes(i);
    if(o.hidden){
      o.nut=group(o.model,0,.17,0);
      acornShape(o.nut,1.7);
      o.nut.rotation.z=.5;
    }
    o.apart=open.has(i)?1:0;
    return o;
  });
  // The acorn found last is the one the jay forgets: an oak grows from it.
  const oak=group(f.root);
  sapling(oak);
  oak.scale.setScalar(.001);
  let grown=0,born=null;
  const bird=jay(f.root);
  bird.root.scale.setScalar(1.55);
  const perch=new T.Vector3(center(303)-6.2,height(303,center(303)-6.2)+5.4,-303);
  const above=o=>new T.Vector3(o.x,o.model.position.y+.86,-o.s+.6);
  let show=null,misses=0,shake=null;
  const spread=o=>o.leaves.forEach(({leaf,a,r,y})=>{
    const t=o.apart,k=r+t*(.42+.3*Math.sin(a*3));
    leaf.position.set(k*Math.cos(a),y*(1-t)+.04,k*Math.sin(a));
  });
  heaps.forEach(spread);
  const left=()=>heaps.filter(o=>!open.has(o.index)&&(misses<2||o.hidden));

  f.refresh=()=>{
    const n=f.state.step;
    bird.root.visible=!!show||!n;
    if(!n)f.set(f.view?'Uită-te bine: unde ascunde gaița ghindele?':'O gaiță adună ghinde pentru iarnă. Apropie-te și privește unde le ascunde.',[post],291.5);
    else f.set(f.view?'Mai privește o dată unde se oprește gaița.':misses?'Caută ghindele sau întoarce-te la pietre, ca s-o mai privești o dată.':'Sub care patru grămezi a ascuns ghindele?',
      [...left(),...(misses?[post]:[])],312.5,(n-1)+'/4');
    post.action=f.view?'':n?'Mai privește o dată':'Privește gaița';
    post.arrow.visible=!f.view&&(!n||!!misses);
    for(const o of heaps)o.arrow.visible=!f.view&&n>0&&left().includes(o);
  };
  function watch(){
    show=0;
    const s=290.5,x=center(s);
    f.view={
      wide:true,exitLabel:'Nu mai privi',
      aim(camera){
        const far=camera.aspect<.8?3.4:0,at=s-far;
        camera.position.set((center(at)+x)/2,height(290)+4.7+far*.5,-at);
        camera.lookAt(center(303.5),height(303.5)+.1,-303.5);
      }
    };
    f.tone(1180,.12);
    f.refresh();
  }
  f.tick=(x,s,dt)=>{
    // Leaving the picture early from the menu ends the show as well.
    if(show!==null&&!f.view){show=null;f.refresh();}
    if(show===null){
      bird.root.position.copy(perch);
      bird.root.rotation.y=1.2;
      bird.acorn.visible=true;
      bird.animate(f.time,false,false);
    }else{
      show+=dt;
      const i=Math.floor(show/visit),t=show/visit-i;
      const goal=i<4?above(heaps[hides[i]]):perch,start=i?above(heaps[hides[i-1]]):perch;
      const u=ease(0,.46,t);
      bird.root.position.lerpVectors(start,goal,u);
      bird.root.position.y+=1.7*Math.sin(u*Math.PI);
      if(u<1&&u>0)bird.root.rotation.y=Math.atan2(goal.x-start.x,goal.z-start.z);
      else bird.root.rotation.y=Math.PI;
      const landed=t>.46;
      bird.acorn.visible=i<4&&t<.72;
      bird.animate(f.time,!landed,landed&&t<.86);
      shake=landed&&i<4?heaps[hides[i]]:null;
      heaps.forEach(o=>{o.model.rotation.z=o===shake&&t<.86?.05*Math.sin(f.time*24):0;});
      if(i>4||i===4&&t>.5){
        show=null;
        f.view=null;
        if(!f.state.step)return f.next(5,720);
        misses=0;
        return f.refresh();
      }
    }
    for(const o of heaps)if(open.has(o.index)&&o.apart<1){
      o.apart=Math.min(1,o.apart+dt*2.6);
      spread(o);
    }
  };
  f.interact=o=>{
    if(f.view)return;
    if(o===post)return watch();
    open.add(o.index);
    if(!o.hidden){
      misses++;
      f.state.open=[...open];
      f.changed(0);
      return f.miss('Aici sunt doar frunze. Unde s-a oprit gaița?');
    }
    f.state.open=[...open];
    f.last=o;
    f.next(5);
    f.say(['','','Ghinda! Gaița o va găsi și iarna, sub zăpadă.','Încă una! Își aduce aminte aproape toate locurile.','Mai e una singură!'][f.state.step]||'',3);
  };
  f.settle=()=>{
    bird.root.visible=false;
    heaps.forEach(o=>{
      o.apart=o.hidden?1:o.apart;
      spread(o);
      o.model.rotation.z=0;
    });
    const o=f.last||heaps[hides[3]];
    if(!f.last)grown=1;
    oak.position.copy(o.model.position);
    o.nut.visible=false;
  };
  f.animateScenery=time=>{
    born??=time;
    grown=Math.max(grown,clamp((time-born-.4)/2.6,0,1));
    oak.scale.setScalar(Math.max(.001,1.5*ease(0,1,grown)));
    oak.rotation.z=.04*Math.sin(time*1.3);
  };
}
