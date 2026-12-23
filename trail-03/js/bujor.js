import {center,height,clamp,stops} from './path.js';
import {detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {shepherd} from './shepherd.js';

// Missions talk to the dog through this object: errand sends him to a
// place, heel keeps him behind Bubu, happy makes him wag his tail for that many seconds.
export const bujor={errand:null,heel:false,happy:0,x:0,s:0};

export function createBujor(scene){
  const {root,move}=shepherd(scene,detail===0,detail===2);
  let ready=false,last=0,side=-1,angle=Math.PI,walk=0,sit=0,nose=0,still=0,phase=0,stride=.3,look=0;

  function floor(u,v){
    const dx=u*Math.cos(angle)+v*Math.sin(angle),dz=v*Math.cos(angle)-u*Math.sin(angle);
    return clamp(height(bujor.s-dz,bujor.x+dx)-root.position.y,-.35,.35);
  }

  return ({s,x,heading,moving,time,portrait,viewing})=>{
    const dt=clamp(time-last,0,.14);
    last=time;
    bujor.happy=Math.max(0,bujor.happy-dt);
    const lane=x-center(s);
    if(lane<-1)side=1;
    else if(lane>1)side=-1;
    const beside=portrait?1.5:1.95;
    const goal={s:s+(bujor.heel?-2:moving?1:-.45),x:x+side*beside};
    if(bujor.errand)Object.assign(goal,bujor.errand);
    else{
      // Pass behind Bubu, never through her.
      if(Math.abs(bujor.s-s)<1.9&&(bujor.x-x)*side<.9){goal.s=s-2.3;}
      goal.s=clamp(goal.s,0,stops.at(-1)+1);
      goal.x=clamp(goal.x,center(goal.s)-3.5,center(goal.s)+3.5);
    }
    if(!ready||Math.hypot(bujor.s-s,bujor.x-x)>42){
      ready=true;
      bujor.s=goal.s;
      bujor.x=goal.x;
    }
    const ds=goal.s-bujor.s,dx=goal.x-bujor.x,far=Math.hypot(ds,dx);
    const pace=far<.12?0:Math.min(far*3.8,bujor.errand?6.6:8.6);
    if(pace){
      bujor.s+=ds/far*Math.min(far,pace*dt);
      bujor.x+=dx/far*Math.min(far,pace*dt);
    }
    const running=pace>.9;
    const face=running?Math.atan2(dx,-ds):bujor.errand?.face??heading;
    const turn=face-angle;
    angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    still=running?0:still+dt;
    const ease=k=>1-Math.exp(-k*dt);
    // Longer steps at a run; the paws keep pace with the ground.
    stride+=(clamp(.3+pace*.045,.3,.62)-stride)*ease(8);
    phase+=dt*1.38*pace/stride;
    walk+=(clamp(pace/3.4,0,1)-walk)*ease(9);
    sit+=((still>(bujor.errand?.4:1.6)?1:0)-sit)*ease(running?14:4.5);
    nose+=((bujor.errand&&running?1:0)-nose)*ease(6);
    root.visible=!viewing;
    root.position.set(bujor.x,height(bujor.s,bujor.x),-bujor.s);
    root.rotation.y=angle;
    const ahead=.7;
    const slope=Math.atan((height(bujor.s-Math.cos(angle)*ahead,bujor.x+Math.sin(angle)*ahead)
      -height(bujor.s+Math.cos(angle)*ahead,bujor.x-Math.sin(angle)*ahead))/(2*ahead));
    // Standing still, he looks up at Bubu from time to time.
    const to=Math.atan2(x-bujor.x,bujor.s-s)-angle;
    const glance=clamp(Math.atan2(Math.sin(to),Math.cos(to)),-.95,.95)*(Math.sin(time*.45)>-.35?1:0);
    look+=((running?0:glance)-look)*ease(3.5);
    move({time,phase,walk,stride,sit,sniff:nose,slope,look,lift:clamp(sit*.6+(bujor.happy>0?.4:0),0,1)*(1-nose),
      wag:bujor.happy>0?1:.16+.1*sit,pant:nose<.3&&(walk>.3||Math.sin(time*.31)>-.2)?1:0,
      blink:time%4.1<.13,floor});
  };
}
