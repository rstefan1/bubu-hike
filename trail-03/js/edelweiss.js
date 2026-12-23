import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder} from '../../mountain/three/shared/art.js?v=20261219-6';
import {edelweiss as star,daisy,yarrow} from './plants.js';
import {clamp} from './path.js';

const kinds={star,daisy,yarrow};
const layouts=[['daisy','star','yarrow'],['yarrow','daisy','star'],['star','yarrow','daisy']];
const says={
  daisy:'E o margaretă: are petale subțiri și o inimă galbenă mare.',
  yarrow:'E coada-șoricelului: multe floricele mici, ca o umbrelă.'
};
const gap=1.16;

export function edelweiss(f){
  const block=new T.DodecahedronGeometry(1,0);
  const spots=[[178,2.7],[196,-2.7],[214,2.7]].map(([s,d],n)=>{
    const o=f.at(s,d,'Privește prin lupă',2.75,1.72);
    const side=Math.sign(d),ledge=group(o.model,side*.75,0,-.2);
    // The ledge faces the trail.
    ledge.rotation.y=-side*Math.PI/2;
    for(const [x,y,z,w,h,l] of [[-1.15,.45,-.25,.95,.72,.8],[0,.5,-.3,1.05,.74,.82],[1.2,.42,-.22,.95,.75,.8],[.5,1.25,-1.05,1.3,.95,.7],[-.8,1.1,-1,1,.8,.7]])
      ball(ledge,x>0?0x9a978f:0x87857e,x,y,z,w,h,l,block).rotation.y=x*2;
    const flowers=layouts[n].map((kind,i)=>{
      const p=group(ledge,(i-1)*gap,1.02,.2);
      ball(p,0x6f8f45,0,.02,0,.33,.1,.24);
      kinds[kind](p);
      return p;
    });
    // A magnifying glass on a small post marks the place.
    const post=group(o.model,-side*.25,0,1.15);
    cylinder(post,0x7a4524,0,.42,0,.05,.06,.9);
    const glass=group(post,0,1.08,0);
    const rim=new T.TorusGeometry(.2,.035,7,26);
    ball(glass,0xffbf38,0,.1,0,1,1,1,rim);
    cylinder(glass,0x54301c,0,-.17,0,.035,.045,.24);
    f.tall.push(o);
    return {o,ledge,flowers,kinds:layouts[n],side};
  });
  let pan=0;
  const close=()=>Math.round(pan/gap)+1;
  function look(spot){
    pan=gap*(spot.kinds.indexOf('star')===0?1:-1);
    f.view={
      exitLabel:'Lasă lupa',
      adjust(dx,dt){pan=clamp(pan+dx*dt*1.7,-gap*1.15,gap*1.15);},
      tap(x){
        // Touching the edge of the picture moves the glass to the next flower.
        if(Math.abs(x)>.22)pan=clamp((close()-1+Math.sign(x))*gap,-gap,gap);
      },
      aim(camera){
        const eye=spot.ledge.localToWorld(new T.Vector3(pan,2.25,2.05));
        const at=spot.ledge.localToWorld(new T.Vector3(pan,1.63,.18));
        camera.position.copy(eye);
        camera.lookAt(at);
        camera.fov=clamp(46/Math.sqrt(camera.aspect),36,62);
        camera.updateProjectionMatrix();
      }
    };
  }
  f.refresh=()=>{
    const {o}=spots[f.state.step];
    o.action=f.view?'Fotografiază':'Privește prin lupă';
    f.set(f.view?'Mută lupa cu ← →. Caută steaua albă și pufoasă, cu mai multe inimi galbene mici.':
      'Pe stâncă sunt trei flori albe. Mergi la lupă și privește‑le de aproape.',[o],o.s,f.state.step+'/3');
    o.arrow.visible=!f.view;
  };
  f.interact=()=>{
    const spot=spots[f.state.step];
    if(!f.view){
      look(spot);
      f.tone(480,.1);
      return f.refresh();
    }
    const kind=spot.kinds[close()];
    if(Math.abs(pan-(close()-1)*gap)>.36)return f.miss('Adu o floare în mijlocul lupei.');
    if(kind!=='star')return f.miss(says[kind]);
    if(f.state.step===spots.length-1)return f.next(spots.length);
    f.view=null;
    f.next(spots.length);
    f.say('Ai fotografiat floarea de colț! O lăsăm să crească.',3);
  };
}
