import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {clamp} from './path.js';

// x, y in a unit box, then the star its line comes from (the one before by
// default). The shapes are those of the real constellations.
const sky=[
  {name:'Lebăda',note:'Lebăda zboară pe Calea Lactee. Steaua din coadă e Deneb.',wide:15,tall:15,
    stars:[[.6,0],[.5,.38],[.44,.68],[.36,1],[0,.18,1],[1,.58,1]]},
  {name:'Lira',note:'Lira e mică, dar are steaua Vega, una dintre cele mai strălucitoare.',wide:12,tall:14,
    stars:[[.1,0],[.3,.38],[.9,.45],[.75,1],[.2,.92]],close:[4,1]},
  {name:'Ursa Mare',note:'Ursa Mare arată ca un car. Două stele din spate arată spre Steaua Polară, spre nord.',wide:23,tall:13,
    stars:[[0,.12],[.2,0],[.37,.1],[.53,.28],[.56,.72],[1,.8],[.95,.3]],close:[6,3]}
];
const far=40;
const clear=color=>{const m=light(color);m.fog=false;return m;};

export function stars(f){
  const pale=clear(0xf2f5ff),warm=clear(0xffd65a),thread=clear(0xffc845);
  const mats=[[246,-2.3],[264,2.3],[282,-2.3]].map(([s,d])=>{
    const o=f.at(s,d,'Privește cerul',1.35,1.7);
    const p=o.model;
    box(p,0x2f6fa8,0,.09,0,1.15,.1,2.5,.045);
    for(let i=0;i<7;i++)box(p,0x3f86c4,0,.145,-1.05+i*.35,1.05,.025,.2);
    ball(p,0xfff0cf,0,.24,-.95,.42,.12,.24);
    cylinder(p,0x3a2a22,.85,.2,-.5,.05,.05,.42);
    ball(p,clear(0xffdf9a),.85,.5,-.5,.13,.16,.13);
    ball(p,0x3a2a22,.85,.68,-.5,.09,.035,.09);
    return o;
  });
  // The constellation hangs in front of the lying viewer, on a tilted plane.
  const heaven=group(f.root);
  const ring=mesh(heaven,warm,new T.TorusGeometry(1.05,.075,6,40));
  const charts=sky.map(({stars:list,wide,tall,name,close})=>{
    const root=group(heaven);
    const points=list.map(([x,y])=>[(x-.5)*wide,(.5-y)*tall]);
    const shape=new T.OctahedronGeometry(1,1);
    const bodies=points.map(([x,y])=>ball(root,pale,x,y,0,.34,.34,.34,shape));
    const tags=points.map(([x,y],i)=>{
      const map=paint(64,64,c=>{
        c.font='bold 54px sans-serif';
        c.textAlign='center';
        c.fillStyle='#ffe9a8';
        c.fillText(String(i+1),32,52);
      });
      const m=new T.MeshBasicMaterial({map,transparent:true,fog:false,depthTest:false});
      return mesh(root,m,new T.PlaneGeometry(1.5,1.5),x+.95,y+.95,.1);
    });
    const join=(a,b)=>{
      const [x,y]=points[a],[u,v]=points[b],l=Math.hypot(u-x,v-y);
      const o=box(root,thread,(x+u)/2,(y+v)/2,-.1,l-.7,.11,.05);
      o.rotation.z=Math.atan2(v-y,u-x);
      return o;
    };
    const lines=points.map((_,i)=>i?join(list[i][2]??i-1,i):null);
    if(close)lines.push(join(...close));
    const map=paint(512,128,c=>{
      c.font='bold 84px sans-serif';
      c.textAlign='center';
      c.fillStyle='#ffdf86';
      c.fillText(name,256,92,500);
    });
    const title=mesh(root,new T.MeshBasicMaterial({map,transparent:true,fog:false,depthTest:false}),
      new T.PlaneGeometry(9.6,2.4),0,-tall/2-2.1,.1);
    return {root,points,bodies,tags,lines,title};
  });
  let joined=0,cursor=[0,0];
  function draw(){
    const chart=charts[f.state.step];
    charts.forEach((o,i)=>{o.root.visible=i===f.state.step;});
    if(!chart)return;
    const done=joined>=chart.points.length;
    chart.bodies.forEach((o,i)=>{o.material=i<joined?warm:pale;});
    chart.tags.forEach((o,i)=>{o.visible=!done&&i>=joined;});
    chart.lines.forEach((o,i)=>{if(o)o.visible=i<chart.points.length?i<joined:done;});
    chart.title.visible=done;
    ring.visible=!done;
  }
  function look(o){
    joined=0;
    cursor=[0,0];
    const eye=o.model.position.clone().add(new T.Vector3(0,1.1,.4));
    const up=new T.Vector3(0,.67,-.74).normalize();
    f.view={
      wide:true,
      exitLabel:'Ridică-te',
      adjust(dx,dt,dy=0){
        cursor[0]=clamp(cursor[0]+dx*dt*11,-13,13);
        cursor[1]=clamp(cursor[1]+dy*dt*11,-9,9);
      },
      tap(x,y,camera){
        const chart=charts[f.state.step];
        if(!chart||joined>=chart.points.length)return;
        // Pick the touched star on the screen, with a finger-sized reach.
        let best=-1,near=.17;
        chart.bodies.forEach((body,i)=>{
          const p=body.getWorldPosition(new T.Vector3()).project(camera);
          const d=Math.hypot((p.x-x)*Math.min(1,camera.aspect),(p.y-y)*Math.min(1,1/camera.aspect));
          if(d<near){near=d;best=i;}
        });
        if(best>=0){
          cursor=[...chart.points[best]];
          pick(best);
        }
      },
      aim(camera){
        camera.position.copy(eye);
        camera.lookAt(eye.x,eye.y+up.y,eye.z+up.z);
        camera.fov=clamp(46/Math.min(1,camera.aspect*.82),46,86);
        camera.updateProjectionMatrix();
        heaven.position.copy(eye).addScaledVector(up,far);
        heaven.quaternion.copy(camera.quaternion);
        ring.position.set(...cursor,.2);
      }
    };
  }
  function pick(i){
    const chart=charts[f.state.step];
    if(i<joined)return;
    if(i!==joined)return f.miss('Acum urmează steaua '+(joined+1)+'.');
    joined++;
    f.say('',0);
    f.sound.tone([392,440,494,587,659,740,880][i],.35);
    f.refresh();
    if(joined===chart.points.length)f.sound('sparkle',{delay:.3});
  }
  f.refresh=()=>{
    const n=f.state.step,o=mats[n];
    heaven.visible=!!f.view;
    draw();
    const done=f.view&&joined>=charts[n].points.length;
    o.action=!f.view?'Privește cerul':done?'Mai departe':'Unește';
    f.set(!f.view?'E noapte senină. Întinde‑te pe saltea și privește stelele.':
      done?sky[n].name+'! '+sky[n].note:'Du cercul la steaua '+(joined+1)+' și unește stelele în ordine.',[o],o.s,n+'/3');
    o.arrow.visible=!f.view;
  };
  f.interact=o=>{
    const n=f.state.step,chart=charts[n];
    if(!f.view){
      look(o);
      f.sound('cloth',{gain:.6});
      return f.refresh();
    }
    if(joined>=chart.points.length){
      if(n===2)return f.next(3);
      f.view=null;
      return f.next(3);
    }
    const reach=chart.points.map(([x,y])=>Math.hypot(x-cursor[0],y-cursor[1]));
    const i=reach.indexOf(Math.min(...reach));
    if(reach[i]>1.7)return f.miss('Du cercul peste steaua '+(joined+1)+'.');
    pick(i);
  };
  f.settle=()=>heaven.removeFromParent();
}
