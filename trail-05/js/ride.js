import {group,box,ball,light,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {label} from '../../mountain/three/landmarks.js';
import {touch} from '../../mountain/three/choose.js';
import {chase} from '../../mountain/three/play.js';
import {car,hang,shareAt,floor,arm} from './cableway.js';
import {weather} from './light.js';
import {center,height,clamp,mix,docks,ease} from './path.js';

// The hut at the top waits for supplies. Bubu loads the crates so that both
// sides weigh the same, then keeps the cabin level in the gusts on the way up.
const marks=[[1000,2],[1500,-1],[2000,-4]].map(([metres,degrees])=>({metres,degrees,u:shareAt(metres)}));
const top={metres:2200,degrees:-5,u:1};
const say=t=>(t>0?'+':t<0?'−':'')+Math.abs(t)+' °C';
const cold=u=>{
  const list=[{u:0,degrees:2.4},...marks,top];
  let i=1;
  while(i<list.length-1&&list[i].u<u)i++;
  const a=list[i-1],b=list[i];
  return mix(a.degrees,b.degrees,clamp((u-a.u)/(b.u-a.u),0,1));
};
// [weight, along the trail, across, colour, what is inside], the heaviest first:
// the lighter ones stand on top, and come out first.
const cargo=[[40,14,1.9,0xb5763c,'cartofi'],[30,16.6,.9,0x9a6233,'lemne'],[20,18.4,2.2,0xc98a4e,'mere'],[20,19,-1,0xa96f3a,'ceai și zahăr'],[10,15.4,-1.7,0xd9a45f,'pâine']];
// The gusts: from what share of the way, and to which side they push.
const gusts=[[.1,1],[.27,-1],[.45,1],[.63,-1],[.8,1]];
const long=.07,level=.075;

function crate(p,kg,color){
  const w=.56+kg*.009,h=.4+kg*.008;
  box(p,color,0,h/2,0,w,h,w*.82,.03);
  for(const y of [.12,.88])for(const z of [-1,1])box(p,0x6b4426,0,h*y,z*w*.41,w+.05,.09,.05);
  label(p,kg+' kg',w*.96,h*.62,h/2,w*.41+.035);
  batch(p);
  return h;
}

export function cableRide(f){
  const [low,high]=docks,cx=center(low.s)+low.d,loadAt=low.s-2.35;
  const sides=[-1,1].map(k=>{const o=f.at(loadAt,cx+k*1.25-center(loadAt),'',2.1,.95);o.side=k;return o;});
  const door=f.hold('Citește termometrul');
  door.action='';
  const pile=group(f.root),crates=cargo.map(([kg,s,d,color,what],i)=>{
    const spot=f.at(s,d,'Ia lada de '+kg+' kg',1.25,1.1),model=group(spot.model);
    return {i,kg,what,spot,model,h:crate(model,kg,color)};
  });
  // A spirit level on the roof: the bubble runs to the higher side.
  const gauge=group(car.cabin,0,2.62,1.42),bubble=ball(gauge,light(0xffffff),0,0,.07,.14,.085,.04);
  box(gauge,0x2b333d,0,0,0,1.7,.32,.06);
  const glass=box(gauge,light(0x9fd64a),0,0,.03,1.56,.2,.04);
  for(const x of [-.2,.2])box(gauge,light(0x2b333d),x,0,.06,.03,.22,.03);
  const load=f.state.load=Array.isArray(f.state.load)&&f.state.load.length===5?f.state.load:[0,0,0,0,0];
  let held=null,u=f.state.step>1?marks[Math.min(f.state.step,4)-2].u:0,speed=0,tilt=0,spin=0,lean=0,landed=false,leave=0,told='',blowing=null;
  car.dots.clear();
  marks.slice(0,Math.max(0,f.state.step-1)).forEach(o=>car.dot(o.metres,o.degrees));
  const weight=k=>crates.reduce((sum,o)=>sum+(load[o.i]===k?o.kg:0),0);
  // The cabin turns about its hook on the rope.
  const sway=(a,riding)=>{
    const at=car.move(u,riding),p=car.cabin.position;
    p.x+=arm*Math.sin(a);
    p.y+=arm*(1-Math.cos(a))+.32*(1-ease(0,.02,u));
    car.cabin.rotation.z=a;
    bubble.position.x=clamp(a*7,-.68,.68);
    glass.material.color.set(Math.abs(a)<level?0x9fd64a:0xf0982c);
    return at;
  };
  f.sway={get tilt(){return tilt;},get lean(){return lean;},load,crates};
  function stow(){
    const tall={'-1':floor,1:floor};
    for(const o of crates){
      const k=load[o.i];
      if(!k||o===held){
        if(o!==held){f.root.add(o.spot.model);o.spot.model.add(o.model);o.model.position.set(0,0,0);o.model.scale.setScalar(1);o.model.rotation.set(0,.22*Math.sin(o.i*2),0);}
        continue;
      }
      car.cabin.add(o.model);
      o.model.position.set(k*1.24,tall[k],.62);
      o.model.rotation.set(0,0,0);
      o.model.scale.setScalar(.78);
      tall[k]+=o.h*.78+.01;
    }
  }
  function board(){
    f.carry={s:low.s,x:cx,y:0,turn:Math.PI};
    f.view={
      wide:true,showPlayer:true,locked:true,
      adjust(dx,dt){lean=clamp(lean+dx*dt*2.4,-.95,.95);},
      tap(x){lean=clamp(x*1.6,-.95,.95);},
      aim(camera){
        const far=camera.aspect<.8?6.6:4.9,at=hang(u);
        camera.position.set(at.x+.1,at.y+2.4,-at.s+far);
        camera.lookAt(at.x,at.y+1.6,-at.s-1.3);
      }
    };
  }
  f.refresh=()=>{
    const n=f.state.step;
    stow();
    if(n){
      if(!f.view)board();
      return f.set(told||(touch?'Trage joystickul stânga–dreapta':'Mergi cu ← →')+' prin cabină, ca să o ții dreaptă când bate vântul.',[door],95,'');
    }
    const [a,b]=[weight(-1),weight(1)],all=load.every(Boolean);
    const waiting=crates.filter(o=>!load[o.i]&&o!==held).map(o=>o.spot);
    for(const o of sides){
      const last=crates.findLast(c=>load[c.i]===o.side);
      const name=o.side<0?'stânga':'dreapta';
      o.action=held?'Pune lada în '+name:all&&a===b?'Pornește telecabina':last?'Ia înapoi lada de '+last.kg+' kg':'';
    }
    const targets=held?sides:[...waiting,...sides.filter(o=>o.action)];
    f.set(held?'În telecabină, greutatea trebuie să fie la fel în stânga și în dreapta. Unde pui lada?':
      all?a===b?'Nivela e verde: telecabina stă dreaptă! Pornește-o.':'Toate lăzile sunt sus, dar cabina stă strâmbă. Mută o ladă în partea cealaltă!':
      'Cabana de sus așteaptă provizii. Încarcă lăzile, ca telecabina să stea dreaptă.',targets,low.s-1.6,'stânga '+a+' kg · dreapta '+b+' kg');
  };
  f.interact=o=>{
    if(f.state.step)return;
    if(held){
      load[held.i]=o.side;
      held=null;
      f.changed('thud');
      const [a,b]=[weight(-1),weight(1)];
      if(a!==b)f.say(a>b?'Cabina se lasă în stânga: acolo e mai greu.':'Cabina se lasă în dreapta: acolo e mai greu.',2.6);
      else if(!load.every(Boolean))f.say('Acum e în echilibru! Mai sunt lăzi de urcat.',2.6);
      return;
    }
    const box=crates.find(c=>c.spot===o);
    if(box){
      held=box;
      pile.add(box.model);
      box.model.scale.setScalar(1);
      f.sound('plank');
      f.refresh();
      return f.say('Lada cu '+box.what+' cântărește '+box.kg+' kg.',2.4);
    }
    if(load.every(Boolean)&&weight(-1)===weight(1)){
      f.state.step=1;
      return f.changed('bell');
    }
    held=crates.findLast(c=>load[c.i]===o.side);
    load[held.i]=0;
    pile.add(held.model);
    held.model.scale.setScalar(1);
    f.sound('plank',{rate:.9});
    f.refresh();
  };
  // She walks up to the open side of the cabin.
  const bay=s=>ease(19.5,23,s);
  f.reach=s=>3.12+3.2*bay(s);
  f.tick=(x,s,dt)=>{
    if(!f.state.step){
      // Too heavy on one side, and that side hangs lower.
      const goal=clamp((weight(-1)-weight(1))*.0032,-.15,.15);
      spin+=((goal-tilt)*22-spin*3.4)*dt;
      tilt+=spin*dt;
      sway(tilt);
      f.back=1.1*bay(s);
      f.pace=held?1-held.kg*.006:1;
      if(held){
        held.model.position.set(x,height(s,x)+1.12+f.jump+.03*Math.sin(f.time*(f.moving?13:2)),-s);
        held.model.rotation.set(0,f.heading,0);
      }
      return;
    }
    if(landed)return f.next(f.state.step+1);
    if(!f.view)board();
    // The next gust starts at its height and blows until the cabin is level.
    const next=gusts.findLast(([at])=>u>=at),fresh=next&&blowing?.of!==next;
    if(fresh){
      blowing={of:next,left:3.4,calm:0};
      f.sound('gust');
      f.say('Rafală! Mergi repede în partea care s-a ridicat.',2.6);
    }
    const push=blowing&&blowing.left>0?-blowing.of[1]:0;
    if(blowing)blowing.left-=Math.abs(tilt)<level?dt*1.6:dt*.55;
    spin+=(-tilt*9+push*1.05-lean*1.12-spin*2.6)*dt;
    tilt=clamp(tilt+spin*dt,-.24,.24);
    const steady=Math.abs(tilt)<level,before=u;
    speed=chase(speed,u<1?steady?long:.006:0,3,dt);
    u=Math.min(1,u+speed*dt*Math.min(1,(1-u)*20+.05));
    if(u>.9995)u=1;
    if(u<1)f.sound.hold('loop-cable',.2+speed*6,.8+speed*6);
    const at=sway(tilt,true),n=f.state.step,mark=marks[n-1];
    weather.way=[push||1,0];
    weather.gust=chase(weather.gust,push?.75:.06,4,dt);
    car.show(cold(u));
    // She walks on the sloping floor.
    const p=car.cabin.position;
    Object.assign(f.carry,{s:at.s,x:p.x+.72*lean*Math.cos(tilt)-floor*Math.sin(tilt),y:p.y+floor+.72*lean*Math.sin(tilt),turn:Math.PI+.5*lean});
    if(!steady)f.instruction='Cabina s-a înclinat și merge încet. Mergi spre partea ridicată!';
    else f.instruction=(touch?'Trage joystickul stânga–dreapta':'Mergi cu ← →')+' prin cabină, ca să o ții dreaptă când bate vântul.';
    f.counter=Math.round(mix(950,2200,u)/10)*10+' m · '+say(Math.round(cold(u)));
    if(mark&&before<mark.u&&u>=mark.u){
      car.dot(mark.metres,mark.degrees);
      f.state.step++;
      f.changed();
      f.say(['1000 m și +2 °C. Uită-te la termometru: coboară!','1500 m și −1 °C: apa îngheață deja.','2000 m și −4 °C. La fiecare 500 m, cu 3 grade mai frig!'][n-1],3.6);
    }
    if(u===1&&!leave){
      car.dot(top.metres,top.degrees,0x2fa35a);
      f.sound('bump');f.sound('bell',{delay:.5});
      f.say('Am ajuns la Babele, la 2200 m! Aici sunt −5 °C.',3);
      leave=f.time+2.2;
    }
    if(leave&&f.time>leave){
      landed=true;
      const stop=high.s+.4;
      f.carry={s:stop,x:center(stop)-1.4,turn:Math.PI*1.25};
    }
  };
  f.settle=()=>{
    u=1;
    f.view=null;
    weather.gust=0;
    car.move(1);
    car.cabin.rotation.set(0,0,0);
    car.show(top.degrees);
    gauge.visible=false;
    if(!car.dots.children.length){
      for(const {metres,degrees} of marks)car.dot(metres,degrees);
      car.dot(top.metres,top.degrees,0x2fa35a);
    }
    // The crates wait at the upper station, for the hut.
    held=null;
    crates.forEach((o,i)=>{
      const s=high.s+3.1+(i%2)*.95,x=center(s)-5.3-.5*Math.floor(i/2)*1.9;
      f.root.add(o.model);
      o.model.scale.setScalar(1);
      o.model.position.set(x,height(s,x),-s);
      o.model.rotation.set(0,i*.7,0);
    });
  };
  sway(0);
  car.show(cold(u));
}
