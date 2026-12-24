import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,light,mat,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {touch} from '../../mountain/three/choose.js';
import {clamp} from './path.js';

// Before dawn Bubu looks for the planet among the stars. The stars tremble,
// the planet shines steadily. In the third patch of sky a plane crosses too.
const sky=[
  {lights:[[-1.05,-.2],[-.45,.45],[.15,-.5],[.65,.5],[1.1,-.05]],planet:1,
    yes:'Da! Lumina ei stă liniștită: e o planetă, nu o stea.'},
  {lights:[[-1.15,.25],[-.7,-.45],[-.15,.55],[.35,-.15],[.85,.4],[1.2,-.35]],planet:3,
    yes:'Bravo! Planetele nu au lumina lor. Strălucesc pentru că le luminează Soarele, ca pe Lună.'},
  {lights:[[-1.1,.35],[-.55,-.4],[0,.5],[.5,-.55],[1.05,.3]],planet:4,plane:true,
    yes:'Exact! Avionul clipește, dar se și mișcă. Planeta stă pe loc printre stele și nu clipește.'}
];
// Stars are not all white. Only the trembling tells them from a planet.
const tints=[[1,.86,.6],[1,1,1],[.76,.87,1]];
const far=40,wide=.36,tall=.2,middle=.62;
const clear=color=>{const m=light(color);m.fog=false;return m;};
// A direction in the sky: a to the right, b above the horizon.
const toward=(a,b,out=new T.Vector3())=>out.set(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
const angles=([u,v])=>[u*wide,middle+v*tall];

export function steadyStar(f){
  const spots=[[235,2],[248,-2],[261,2]].map(([s,d],i)=>{
    const o=f.at(s,d,'Privește cerul',1.55,1.6),p=o.model;
    ball(p,0x8d8a86,0,.16,0,.62,.3,.5,lump(i+3,2,.14));
    // The binoculars wait on a flat stone.
    const glass=group(p,0,.52,0);
    glass.rotation.set(-.35,.3,0);
    for(const d of [-1,1]){
      cylinder(glass,mat(0x23282c),d*.1,0,.02,.075,.055,.3).rotation.x=Math.PI/2;
      cylinder(glass,mat(0x4f8fb8,null,.9),d*.1,0,-.135,.062,.062,.012).rotation.x=Math.PI/2;
    }
    cylinder(glass,mat(0x3a4147),0,.02,.03,.03,.03,.2).rotation.z=Math.PI/2;
    batch(p);
    p.add(o.arrow);
    return o;
  });
  const heaven=group(f.root),globe=new T.IcosahedronGeometry(1,2),planet=clear(0xffe2a0),halo=clear(0xffc845);
  const patches=sky.map(({lights,planet:right})=>{
    const root=group(heaven);
    const items=lights.map((at,i)=>{
      const [a,b]=angles(at),material=i===right?planet:clear(0xffffff);
      const o=ball(root,material,...toward(a,b).multiplyScalar(far).toArray(),.27,.27,.27,globe);
      return {o,a,b,material};
    });
    const ring=mesh(root,halo,new T.TorusGeometry(.75,.06,6,40));
    ring.position.copy(items[right].o.position);
    ring.lookAt(0,0,0);
    return {root,items,ring};
  });
  const plane=group(heaven),white=ball(plane,clear(0xffffff),0,0,0,.2,.2,.2,globe),red=ball(plane,clear(0xff4038),.62,0,0,.17,.17,.17,globe);
  const flight=time=>{const u=(time*.035)%1;return [(-1.5+3*u)*wide,middle+(.1+.15*u)*tall];};
  let a=0,b=middle,found=false;
  const eye=new T.Vector3();
  const gap=(p,q)=>Math.hypot((p[0]-q[0])*Math.cos(middle),p[1]-q[1]);
  // How far from the middle a light may be and still stand in the round frame.
  let circle=.1;

  f.refresh=()=>{
    const n=f.state.step,o=spots[n];
    heaven.visible=!!f.view;
    patches.forEach((p,i)=>{p.root.visible=i===n;p.ring.visible=found;});
    plane.visible=!!sky[n]?.plane&&!found;
    if(!o)return;
    o.action=!f.view?'Privește cerul':found?'Mai departe':'Asta nu clipește';
    f.set(!f.view?'Una dintre lumini nu e stea! Mergi la binoclul de pe piatră și caut-o pe cer.':
      found?sky[n].yes:touch?'Privește luminile mari. Atinge-o pe cea care stă liniștită și nu clipește!':'Mută cercul cu săgețile, de la o lumină mare la alta. Care stă liniștită și nu clipește?',[o],o.s+1.4,n+'/3');
    o.arrow.visible=!f.view;
  };
  function look(o){
    found=false;
    a=0;b=middle;
    eye.copy(o.model.position).add(new T.Vector3(0,1.7,0));
    heaven.position.copy(eye);
    const at=new T.Vector3();
    f.view={
      exitLabel:'Lasă binoclul',
      adjust(dx,dt,dy=0){
        if(found)return;
        a=clamp(a+dx*dt*.34,-.5,.5);
        b=clamp(b+dy*dt*.3,middle-.2,middle+.2);
      },
      tap(x,y,camera){
        if(found)return;
        const points=[...patches[f.state.step].items.map(({a,b})=>[a,b])];
        if(plane.visible)points.push(flight(f.time));
        let best=null,near=.2;
        for(const p of points){
          const v=toward(...p).multiplyScalar(far).add(eye).project(camera);
          const d=Math.hypot((v.x-x)*Math.min(1,camera.aspect),(v.y-y)*Math.min(1,1/camera.aspect));
          if(d<near){near=d;best=p;}
        }
        if(best){[a,b]=best;check();}
      },
      aim(camera){
        camera.position.copy(eye);
        camera.lookAt(toward(a,b,at).add(eye));
        camera.fov=clamp(30/Math.min(1,camera.aspect),30,62);
        camera.updateProjectionMatrix();
        circle=.46*Math.min(1,camera.aspect)*camera.fov/2*Math.PI/180;
      }
    };
  }
  function check(){
    const {items}=patches[f.state.step],here=[a,b],near=items.map(o=>gap([o.a,o.b],here)),i=near.indexOf(Math.min(...near));
    if(plane.visible&&gap(flight(f.time),here)<Math.min(circle,near[i]))
      return f.miss('Un avion! Luminile lui clipesc alb și roșu și se mișcă pe cer. Caută lumina care stă pe loc.');
    if(near[i]>circle)return f.miss('Adu mai întâi o lumină mare în cerc.');
    if(i!==sky[f.state.step].planet)return f.miss('Privește-o puțin: lumina ei tremură. E o stea. Caută lumina care stă liniștită.');
    found=true;
    a=items[i].a;b=items[i].b;
    f.tone(784,.4);
    f.say('',0);
    f.refresh();
  }
  f.interact=o=>{
    if(!f.view){look(o);f.tone(440,.2);return f.refresh();}
    if(!found)return check();
    f.view=null;
    found=false;
    f.next(3);
  };
  f.tick=()=>{
    if(!f.view)return;
    const t=f.time;
    patches[f.state.step]?.items.forEach(({o,material},i)=>{
      if(material===planet)return;
      // The moving air makes every star tremble in its own way.
      const w=.5+.3*Math.sin(t*(7+i)+i*2)+.2*Math.sin(t*(12.7-i*.6)+i);
      o.scale.setScalar(.1+.24*w);
      const [r,g,b]=tints[i%3],shine=.45+.55*w;
      material.color.setRGB(r*shine,g*shine,b*(shine+.12*Math.sin(t*5+i)));
    });
    plane.position.copy(toward(...flight(t))).multiplyScalar(far);
    plane.lookAt(0,0,0);
    white.visible=(t*1.4)%1<.45;
    red.visible=!white.visible;
  };
  f.settle=()=>heaven.removeFromParent();
}
