import {car,hang,shareAt,floor,onScale,scale} from './cableway.js';
import {touch} from '../../mountain/three/choose.js';
import {center,clamp,mix,docks} from './path.js';

// The cable car climbs for real. It stops at three heights, where Bubu reads
// the thermometer, and before the last stretch she guesses how cold it is at
// Babele. The cabin always waits for her.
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

export function cableRide(f){
  const [low,high]=docks;
  const door=f.at(low.s,low.d+1.9,'Urcă în telecabină',2.9,1.6);
  let guess=0,speed=0,swing=0,arriving=0,leave=0,landed=false;
  car.dots.clear();
  // The cabin waits where the last reading was taken.
  let u=f.state.step>1?marks[Math.min(f.state.step,4)-2].u:0;
  for(let i=0;i<Math.min(3,f.state.step-1);i++)car.dot(marks[i].metres,marks[i].degrees);
  car.move(u);
  car.show(cold(u));

  const goal=()=>f.state.step<4?marks[f.state.step-1].u:arriving?1:marks[2].u;
  const waiting=()=>Math.abs(goal()-u)<1e-4&&!arriving;
  function board(){
    const at=hang(u);
    f.carry={s:at.s,x:at.x-.12,y:at.y+floor,turn:Math.PI};
    f.view={
      wide:true,showPlayer:true,locked:true,
      adjust(dx,dt,dy){
        if(f.state.step!==4||!waiting())return;
        guess=clamp(guess+(dy||dx)*dt*5,scale.min,scale.max);
      },
      tap(x,y,camera){
        if(f.state.step!==4||!waiting())return;
        // Touching the thermometer sets the arrow there.
        const eye=camera.position.clone(),way=eye.clone().set(x,y,.5).unproject(camera).sub(eye);
        const {root}=car.meter,wall=root.getWorldPosition(eye.clone()),t=(wall.z-camera.position.z)/way.z;
        const h=camera.position.y+way.y*t-wall.y;
        if(Math.abs(camera.position.x+way.x*t-wall.x)<.7)guess=clamp(scale.min+(h-scale.foot)/scale.tall*(scale.max-scale.min),scale.min,scale.max);
      },
      aim(camera){
        const far=camera.aspect<.8?6.4:4.5,{x,y,z}=car.cabin.position;
        camera.position.set(x+.1+.4*Math.sin(f.time*.4),y+2.4,z+far);
        camera.lookAt(x,y+1.55,z-1.3);
      }
    };
  }
  f.refresh=()=>{
    const n=f.state.step;
    if(n&&!f.view)board();
    const n1=Math.max(0,n-1);
    if(!n)return f.set('Telecabina urcă la Babele. Mergi la ușa ei.',[door],27.5);
    door.arrow.visible=false;
    const ready=waiting();
    f.set(n===4?arriving?'Telecabina ajunge la Babele. Uită-te la termometru!':
        touch?'La Babele, la 2200 m, cât va fi? Urmează linia de pe grafic și atinge termometrul.':'La Babele, la 2200 m, cât va fi? Urmează linia de pe grafic și mută săgeata cu ↑ ↓.':
      ready?'Suntem la '+marks[n-1].metres+' m. Citește termometrul.':'Cu cât urcăm mai sus, cu atât e mai frig.',ready?[door]:[],95,n1+'/4');
    door.arrow.visible=false;
  };
  f.interact=()=>{
    const n=f.state.step;
    if(!n){
      f.state.step=1;
      board();
      return f.changed(520);
    }
    if(!waiting())return;
    if(n<4){
      const {metres,degrees}=marks[n-1];
      car.dot(metres,degrees);
      f.state.step++;
      f.changed(700);
      return f.say(n<3?'La '+metres+' m sunt '+say(degrees)+'. Punctul e pe grafic!':'La 2000 m sunt '+say(degrees)+'. La fiecare 500 m, cu 3 grade mai puțin!',3.6);
    }
    const t=Math.round(guess);
    if(Math.abs(t-top.degrees)>1)return f.miss(t>top.degrees?'Mai frig de atât! La 2000 m erau deja −4 °C și mai urcăm puțin.':'Nu chiar așa de frig. Mai urcăm doar 200 m peste cei 2000.');
    arriving=1;
    f.changed(780);
  };
  let shown='';
  f.tick=(_,__,dt)=>{
    if(!f.state.step)return;
    // One frame on the snow at Babele, then the next mission takes over.
    if(landed)return f.next(f.state.step+1);
    // The menu never leaves her hanging above the valley.
    if(!f.view)board();
    const left=goal()-u,ease=Math.min(1,Math.abs(left)*22+.03);
    speed+=((left>0?.105*ease:0)-speed)*(1-Math.exp(-dt*3));
    const before=u;
    u=Math.min(goal(),u+speed*dt);
    if(u===goal()&&before!==u)swing=.05;
    swing*=Math.exp(-dt*.9);
    const at=car.move(u,true);
    car.cabin.rotation.x=swing*Math.sin(f.time*3.1);
    car.show(cold(u));
    Object.assign(f.carry,{s:at.s,x:at.x-.12,y:at.y+floor});
    // She stands at the readings, wherever the cabin hangs.
    Object.assign(door,{s:at.s,x:f.carry.x});
    const {guess:arrow}=car.meter;
    arrow.visible=f.state.step===4&&!arriving;
    arrow.position.y=onScale(Math.round(guess));
    door.action=f.state.step===4?'Cred că sunt '+say(Math.round(guess)):'Citește termometrul';
    const now=[waiting(),arriving].join();
    if(now!==shown){shown=now;f.refresh();}
    if(arriving&&u===1&&arriving!==2){
      arriving=2;
      car.dot(top.metres,top.degrees,0x2fa35a);
      f.tone(660,.3);
      f.say('Am ajuns! La Babele sunt −5 °C.',3);
      leave=f.time+2.4;
    }
    if(leave&&f.time>leave){
      landed=true;
      const s=high.s+.4;
      f.carry={s,x:center(s)-1.4,turn:Math.PI*1.25};
    }
  };
  f.settle=()=>{
    car.move(1);
    car.cabin.rotation.x=0;
    car.show(top.degrees);
    car.meter.guess.visible=false;
    if(!car.dots.children.length){
      for(const {metres,degrees} of marks)car.dot(metres,degrees);
      car.dot(top.metres,top.degrees,0x2fa35a);
    }
    f.view=null;
  };
}
