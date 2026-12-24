import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {board} from '../../mountain/three/choose.js';
import {lump} from '../../mountain/three/winter.js';
import {rime} from './places.js';
import {weather,shade,sunset} from './light.js';
import {center,height,dial} from './path.js';

// A sundial in the snow: a pole and one stone for every hour. The shadow
// shows the time. Then Bubu imagines the sun moving on until it sets.
const now=10.5;
const clock=h=>Math.floor(h)+':'+String(Math.round(h%1*60)).padStart(2,'0');
const spot=(hour,r=dial.r)=>{
  const s=dial.s+r*Math.cos(shade(hour)),x=center(dial.s)+r*Math.sin(shade(hour));
  return [s,x-center(s)];
};
export function sundial(f){
  const cx=center(dial.s),base=group(f.root,cx,height(dial.s,cx),-dial.s),stones=group(base);
  const pole=group(base);
  cylinder(pole,0x8a5a34,0,1.15,0,.075,.1,2.5);
  box(pole,0xfffcf4,0,2.05,0,.44,.44,.09);
  box(pole,0x1f63bf,0,2.05,.05,.13,.42,.02);
  ball(pole,0xf5f9ff,0,0,0,.5,.2,.5);
  rime(pole,[-1,0],Array.from({length:9},(_,i)=>[-.08,.4+i*.2,0,.4]));
  batch(pole);
  const rock=lump(3,1,.14);
  for(let h=9;h<=sunset;h++){
    const a=shade(h),r=dial.r+.55,x=r*Math.sin(a),z=-r*Math.cos(a);
    const o=ball(stones,h===12?0xc7a56a:h===sunset?0xb9694a:0x8f939c,x,.13,z,.42,.24,.34,rock);
    o.rotation.y=-a;
    const map=paint(128,128,c=>{
      c.fillStyle='#ffffff';c.beginPath();c.arc(64,64,60,0,7);c.fill();
      c.fillStyle='#16303c';c.font='bold 74px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(h),64,68);
    });
    const plate=mesh(stones,new T.MeshBasicMaterial({map,alphaTest:.5}),new T.PlaneGeometry(.58,.58),x,.42,z+.16);
    plate.rotation.x=-.85;
  }
  // The shadow is drawn, so it also shows where the light casts none.
  const cast=group(base,0,.06,0),shape=new T.Shape(),long=dial.r+.35;
  shape.moveTo(-.09,0);shape.lineTo(-.055,long-.5);shape.lineTo(-.2,long-.45);shape.lineTo(-.19,long);
  shape.lineTo(.19,long);shape.lineTo(.2,long-.45);shape.lineTo(.055,long-.5);shape.lineTo(.09,0);shape.closePath();
  const dark=detail?new T.MeshBasicMaterial({color:0x23386b,transparent:true,opacity:.72,depthWrite:false}):light(0x6d84b6);
  mesh(cast,dark,new T.ShapeGeometry(shape)).rotation.x=-Math.PI/2;
  const places=[9.5,10.5,11.5,12.5,13.5].map(hour=>{
    const o=f.at(...spot(hour,dial.r-.35),'E ora '+clock(hour),1,.68);
    o.hour=hour;
    return o;
  });
  const near=f.at(dial.s-2.4,0,'Mută soarele o oră',1.4,1.5);
  const answers=['4½ ore','6½ ore','9½ ore'].map((text,i)=>{
    const o=f.at(dial.s+10,(i-1)*2.6,text,2.1,1.15);
    o.correct=i===1;
    board(o.model,text,0x7a4a2a,2.1);
    return o;
  });
  f.state.hour??=now;
  function watch(){
    f.view={wide:true,showPlayer:true,exitLabel:'Înapoi pe potecă',aim(camera){
      const k=Math.max(1,.95/camera.aspect),{x,y,z}=base.position;
      camera.position.set(x,y+4.4*k,z+6.6*k);
      camera.lookAt(x,y+.4,z-1.9);
    }};
  }
  f.refresh=()=>{
    const n=f.state.step;
    weather.hour=n?f.state.hour:now;
    for(const o of answers)o.model.visible=n===2;
    if(!n)f.set('Un ceas solar! Umbra stâlpului cade între două ore. Mergi unde cade umbra.',places,dial.s+4.6,'0/3');
    else if(n===1)f.set(f.view?'Numără orele de la 10:30 până apune soarele, la 17:00.':'E 10:30. Cât mai e lumină? Mergi la stâlp și mută soarele pe cer.',[near],dial.s+4.6,f.view?'Ora '+clock(f.state.hour):'1/3');
    else f.set('Soarele a apus la 17:00. Câte ore de lumină erau de la 10:30?',answers,dial.s+11.5,'2/3');
    near.arrow.visible=n===1&&!f.view;
    near.action=!f.view?'Mută soarele':f.state.hour<sunset?'Mai trece '+(sunset-f.state.hour<1?'o jumătate de oră':'o oră'):'Soarele a apus';
  };
  f.interact=o=>{
    const n=f.state.step;
    if(!n){
      if(o.hour!==now)return f.miss('Umbra nu cade aici. Caută locul dintre pietrele 10 și 11.');
      f.next(3);
      return f.say('Da, e 10:30! Dimineața umbra arată spre nord-vest.',2.8);
    }
    if(n===1){
      if(!f.view){watch();f.tone(480,.1);return f.refresh();}
      if(f.state.hour<sunset){
        f.state.hour=Math.min(sunset,f.state.hour+1);
        return f.changed(500-(f.state.hour-now)*35);
      }
      f.view=null;
      return f.next(3);
    }
    if(!o.correct)return f.miss('Numără din nou: de la 10:30 la 16:30 sunt 6 ore, apoi încă o jumătate.');
    f.next(3);
  };
  f.tick=()=>{cast.rotation.y=-shade(weather.now);};
  f.settle=()=>{
    f.view=null;
    weather.hour=null;
    cast.rotation.y=-shade(now);
    for(const o of answers)o.model.visible=false;
  };
}
