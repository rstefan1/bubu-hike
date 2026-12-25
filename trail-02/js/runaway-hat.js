import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,box,light,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hoop,puffs,chase,clamp,smooth} from '../../mountain/three/play.js';
import {hatLook} from '../../mountain/js/gear/gear.js';
import {build,wardrobe} from './hat.js';
import {center,height} from './path.js';

// The wind steals the hat and rolls it along the crest. From behind it only
// darts farther away. In front of it, the wind lifts it over her: jump!
const low=164,high=206;
export function runawayHat(f){
  const root=group(f.root),tilt=group(root),look=hatLook();
  build(tilt,look);
  const shadow=hoop(f.root,.62,0xffd24b,.035),dust=puffs(f.root,0xd8cfa6,14,.055);
  // The wind can be seen: long streaks and blades of grass.
  const white=detail?new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false}):light(0xeaf4fb),straw=light(0xb9b45a);
  const streaks=Array.from({length:detail?20:11},(_,i)=>{
    const grass=i%3===2,o=box(f.root,grass?straw:white,0,0,0,grass?.05:.02,.02,grass?.2:1.7);
    return {o,grass,s:0,d:-5+10*((i*7)%11)/10,h:.35+2.6*((i*5)%9)/8,v:9+(i%4)*1.7};
  });
  let phase='worn',time=0,s=0,d=0,h=0,way=1,spin=0,power=.25,speed=0,misses=0,from=0,told=0;
  f.begin=161;
  f.hat={get phase(){return phase;},get s(){return s;},get x(){return center(s)+d;},get h(){return h;},get way(){return way;}};
  const go=next=>{phase=next;time=0;};
  const tips=[
    'Aleargă înaintea pălăriei! Apoi stai pe loc și sari când vântul o ridică peste tine.',
    'Vântul s-a întors: pălăria vine spre tine. Sari când trece pe deasupra!',
    'Acum fuge mai repede. Ia-o pe lângă ea, ajungi în față și sari!'
  ];
  f.refresh=()=>{
    const n=f.state.step;
    f.set(phase==='worn'?'Pe creasta goală nimic nu oprește vântul. Mergi înainte!':tips[n]??'',[],212,n+'/3');
  };
  f.interact=()=>{};
  function steal(x,at){
    // Out of her hands, or off her head.
    way=f.state.step===1?-1:1;
    from=at;s=at;d=x-center(at);h=1.35;
    wardrobe.worn.visible=false;
    root.visible=true;
    go('steal');
    f.sound('gust');
    f.say(['Rafala i-a luat pălăria!','O nouă rafală! Pălăria a zburat iar.','Încă o rafală! Vântul nu se lasă.'][f.state.step],2.4);
    f.refresh();
  }
  f.tick=(x,at,dt)=>{
    dust.tick(dt);
    time+=dt;
    const blow=phase==='steal'||phase==='lift'||phase==='dart';
    power=chase(power,phase==='worn'?.25+.5*smooth(162,168,at):blow?1:.55,3.5,dt);
    for(const q of streaks){
      q.s+=way*q.v*power*dt;
      const off=(q.s-at)*way;
      if(off>15||off<-9){q.s=at-way*(off>15?8:-14);}
      const px=center(q.s)+q.d+.3*Math.sin(f.time*3+q.v);
      // Never right in front of the camera.
      q.o.visible=power>.3&&q.s-at>-1;
      q.o.position.set(px,height(q.s,px)+q.h+.2*Math.sin(f.time*4+q.d),-q.s);
      q.o.rotation.set(q.grass?f.time*q.v:0,Math.atan((center(q.s-1)-center(q.s+1))/-2),0);
      q.o.scale.z=(q.grass?.2:1.7)*(q.grass?1:.35+.8*power);
    }
    if(phase==='worn'){
      root.visible=shadow.visible=false;
      wardrobe.worn.visible=true;
      f.goal={s:170,x:center(170)};
      if(at>167||f.state.step)steal(x,at);
      return;
    }
    if(phase==='held'){
      // On her head again, for a moment.
      if(time>1.25)steal(x,at);
      return;
    }
    const n=f.state.step,ahead=(at-s)*way;
    if(phase==='steal'){
      const u=Math.min(1,time/1.25);
      s=clamp(from+(way>0?8.5:11)*u,low-3,high+3);
      d=chase(d,1.1*Math.sin(from),2,dt);
      h=1.35*(1-u)+2.4*Math.sin(u*Math.PI)+.05;
      spin+=dt*9;
      if(u===1){go('roll');dust.burst(center(s)+d,height(s,center(s)+d),-s,.5,6);}
    }else if(phase==='roll'){
      const lull=.72+.28*Math.sin(f.time*1.7);
      speed=chase(speed,(way<0?3.6:[3.3,3.3,3.8][n])*lull,4,dt);
      s+=way*speed*dt;
      d=chase(d,(n===2?2.1:1.6)*Math.sin(s*.33+n),3,dt);
      h=.05+.16*Math.abs(Math.sin(s*2.1));
      spin+=dt*speed*1.7;
      const side=Math.abs(x-center(s)-d);
      if(ahead>.3&&ahead<(way<0?4:2.7)&&side<2.4){go('lift');from=s;f.sound('whoosh');}
      else if(ahead<0&&ahead>-1.5&&side<1.5){
        go('dart');f.sound('whoosh',{rate:1.3,gain:.7});
        if(f.time>told){told=f.time+4;f.say('Din spate n-o prinzi: vântul o duce mai departe. Treci pe lângă ea!',2.8);}
      }
      // The wind turns at the ends of the crest.
      if(way>0&&s>high){way=-1;f.say('Vântul s-a întors! Așteapt-o și sari.',2.4);}
      else if(way<0&&(ahead<-4.5||s<low)){way=1;f.say('Vântul s-a întors iar. Fugi înaintea ei!',2.4);}
    }else if(phase==='dart'){
      const u=time/.55;
      s+=way*(1-u)*11*dt;
      h=.05+.8*Math.sin(Math.min(1,u)*Math.PI);
      spin+=dt*14;
      if(u>=1)go('roll');
    }else if(phase==='lift'){
      const u=time/1.5;
      s+=way*(1.6+2.6*smooth(0,.35,u))*dt;
      // It drifts over her, just out of reach from the ground.
      d=chase(d,clamp(x-center(s),-2.6,2.6),3.2,dt);
      h=.05+2.25*smooth(0,.3,u)*(1-smooth(.82,1,u));
      spin+=dt*4;
      const near=Math.hypot(s-at,center(s)+d-x);
      if(near<1.25&&f.jump>.42&&Math.abs(h-f.jump-1.5)<1.15){
        dust.burst(x,height(at,x)+2.2,-at,.6,8);
        root.visible=shadow.visible=false;
        wardrobe.worn.visible=true;
        go('held');
        const last=n===2;
        f.say(['Ai prins-o!','Hop, direct pe cap!','Prinsă! Acum strânge bine șnurul sub bărbie.'][n],last?3:1.6);
        f.sound('cloth');
        return f.next(3);
      }
      if(u>=1){
        go('roll');
        if(ahead<.5){misses++;f.say(misses%2?'A trecut pe deasupra ta. Treci iar în fața ei și sari!':'Sari când pălăria e chiar deasupra ta!',2.6);}
      }
    }
    if(n>2)return;
    const px=center(s)+d,y=height(s,px),flying=smooth(.4,1.2,h);
    root.position.set(px,y+h+.12+.5*(1-flying)*(phase==='roll'?1:.4),-s);
    root.rotation.y=Math.atan((center(s+1)-center(s-1))/2)*-1;
    // On the ground it rolls on its brim like a wheel; in the air it sails.
    const wheel=(phase==='roll'?1:0)*(1-flying);
    tilt.rotation.set((1-wheel)*.35*Math.sin(f.time*6),spin*(way<0&&wheel>.5?-1:1),wheel*Math.PI/2+(1-wheel)*.3*Math.sin(f.time*4),'ZYX');
    shadow.visible=true;
    shadow.position.set(px,y+.07,-s);
    shadow.scale.setScalar(phase==='lift'?1.25+.12*Math.sin(f.time*16):.9);
    f.goal={s:s+(phase==='roll'&&way>0&&ahead<2?2.4:0),x:px};
    f.tilt=.35*flying;
    f.back=1.1;
    // On a narrow screen she looks towards the hat.
    f.gaze=innerWidth<innerHeight?[clamp((px-x)*.13,-.36,.36),0]:null;
  };
  f.settle=()=>{wardrobe.worn&&(wardrobe.worn.visible=true);};
}
