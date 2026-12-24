import {clamp} from './play.js';
import {detail} from './shared/art.js?v=20261219-6';
import {shepherd} from './shepherd.js';

// A dog that walks beside Bubu. Missions talk to it through the object dog:
// {errand:null,heel:false,happy:0,dig:false,x:0,s:0}. errand sends it to a
// place, nose to the ground unless it has run, heel keeps it behind Bubu, dig
// makes it dig there and happy makes it wag its tail for that many seconds. A
// mission that leads it from a view of its own sets shown.
export function createDog(scene,{center,height,stops},dog,build){
  const {root,move}=shepherd(scene,detail===0,detail===2,build),size=build?.size??1;
  root.scale.setScalar(size);
  let ready=false,last=0,side=-1,angle=Math.PI,walk=0,sit=0,nose=0,still=0,phase=0,stride=.3,look=0;

  function floor(u,v){
    const dx=(u*Math.cos(angle)+v*Math.sin(angle))*size,dz=(v*Math.cos(angle)-u*Math.sin(angle))*size;
    return clamp((height(dog.s-dz,dog.x+dx)-root.position.y)/size,-.35,.35);
  }

  return ({s,x,heading,moving,time,portrait,viewing})=>{
    const dt=clamp(time-last,0,.14);
    last=time;
    dog.happy=Math.max(0,dog.happy-dt);
    const lane=x-center(s);
    if(lane<-1)side=1;
    else if(lane>1)side=-1;
    const beside=portrait?1.5:1.95;
    const goal={s:s+(dog.heel?-2:moving?1:-.45),x:x+side*beside};
    if(dog.errand)Object.assign(goal,dog.errand);
    else{
      // Pass behind Bubu, never through her.
      if(Math.abs(dog.s-s)<1.9&&(dog.x-x)*side<.9){goal.s=s-2.3;}
      goal.s=clamp(goal.s,0,stops.at(-1)+1);
      goal.x=clamp(goal.x,center(goal.s)-3.5,center(goal.s)+3.5);
    }
    if(!ready||Math.hypot(dog.s-s,dog.x-x)>42){
      ready=true;
      dog.s=goal.s;
      dog.x=goal.x;
    }
    const ds=goal.s-dog.s,dx=goal.x-dog.x,far=Math.hypot(ds,dx);
    const pace=far<.12?0:Math.min(far*3.8,dog.errand?6.6:8.6);
    if(pace){
      dog.s+=ds/far*Math.min(far,pace*dt);
      dog.x+=dx/far*Math.min(far,pace*dt);
    }
    const running=pace>.9;
    const face=running?Math.atan2(dx,-ds):dog.errand?.face??heading;
    const turn=face-angle;
    angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    still=running?0:still+dt;
    const ease=k=>1-Math.exp(-k*dt);
    // Longer steps at a run; the paws keep pace with the ground.
    stride+=(clamp(.3+pace*.045,.3,.62)-stride)*ease(8);
    phase+=dt*1.38*pace/stride/size;
    if(dog.dig)phase+=dt*15;
    walk+=((dog.dig?.75:clamp(pace/3.4,0,1))-walk)*ease(9);
    sit+=((!dog.dig&&still>(dog.errand?.4:1.6)?1:0)-sit)*ease(running?14:4.5);
    nose+=((dog.dig||dog.errand&&running&&!dog.errand.run?1:0)-nose)*ease(6);
    root.visible=!viewing||!!dog.shown;
    root.position.set(dog.x,height(dog.s,dog.x),-dog.s);
    root.rotation.y=angle;
    const ahead=.7*size;
    const slope=Math.atan((height(dog.s-Math.cos(angle)*ahead,dog.x+Math.sin(angle)*ahead)
      -height(dog.s+Math.cos(angle)*ahead,dog.x-Math.sin(angle)*ahead))/(2*ahead));
    // Standing still, he looks up at Bubu from time to time.
    const to=Math.atan2(x-dog.x,dog.s-s)-angle;
    const glance=clamp(Math.atan2(Math.sin(to),Math.cos(to)),-.95,.95)*(Math.sin(time*.45)>-.35?1:0);
    look+=((running?0:glance)-look)*ease(3.5);
    move({time,phase,walk,stride,sit,sniff:nose,slope,look,lift:clamp(sit*.6+(dog.happy>0?.4:0),0,1)*(1-nose),
      wag:dog.happy>0?1:.16+.1*sit,pant:nose<.3&&(walk>.3||Math.sin(time*.31)>-.2)?1:0,
      blink:time%4.1<.13,floor});
  };
}
