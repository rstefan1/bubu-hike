// Plays every mission of the Parâng hike with real key presses.
import {driver} from './drive.js';

export default async function(only){
  const {center,tasks,reach=()=>3.12}=await import('../trail-02/js/path.js');
  const {h,assert,keys,tick,hold,press,jump,wait,toward,walk,use,step,busy,play}=driver({center,reach});
  const solve={
    cairns(){
      while(busy()){
        const {cairns}=h.active,n=step(),o=cairns.all[n];
        walk(o.at,()=>cairns.carried);
        use();
        wait(()=>cairns.phase==='hold',5,'No stone in hand');
        if(!n){
          // Off balance it slides down and nothing is lost.
          press();
          assert(cairns.phase==='slide','An unsteady stone stays');
          wait(()=>cairns.phase==='hold',60,'The stone does not come back');
        }
        for(let i=0;i<400&&step()===n&&busy();i++){
          const off=cairns.off;
          keys(...(Math.abs(off)>.03?[off>0?'KeyA':'KeyD']:[]));
          if(Math.abs(off)<.05&&Math.abs(cairns.gust)<.03&&cairns.phase==='hold')press();
          tick();
        }
        keys();
        assert(!busy()||step()===n+1,'Stone '+n+' does not stay');
      }
    },
    photographer(){
      while(busy()){
        const {photo}=h.active,n=step(),r=photo.rounds[n],o=photo.beds[n][r.right];
        if(!n){use(photo.beds[0][0]);assert(!h.active.view,'The wrong flower opens the camera');}
        use(o);
        assert(h.active.view,'No camera');
        press();
        assert(step()===n,'A blurred picture is accepted');
        for(let i=0;i<700&&step()===n&&busy();i++){
          const list=[];
          if(Math.abs(photo.far-r.best)>.05)list.push(photo.far>r.best?'KeyW':'KeyS');
          if(Math.abs(photo.pan)>.05)list.push(photo.pan>0?'KeyA':'KeyD');
          keys(...list);
          if(!list.length&&(!r.windy||Math.abs(photo.sway)<.05)&&(!r.guest||photo.sat))press();
          tick();
        }
        keys();
        assert(!busy()||step()===n+1,'No picture of '+r.name);
      }
    },
    'windy-hat'(){
      for(let i=0;i<4500&&busy();i++){
        const {hat}=h.active,ahead=(h.s-hat.s)*hat.way;
        if(hat.phase==='worn')keys(...toward(h.s+2,center(h.s+1)));
        else if(hat.phase==='lift'){
          keys(...toward(h.s,hat.x,.3));
          if(Math.hypot(h.s-hat.s,h.x-hat.x)<.9&&hat.h>1.5&&!h.jump)jump();
        }else if(hat.way>0&&ahead<2.4&&hat.phase!=='held'){
          // Past the hat on the free side, then in front of it.
          const side=Math.sign(center(hat.s)-hat.x)||1,beside=ahead>-3&&ahead<1.2;
          keys(...toward(h.s+2,beside?center(h.s+1)+side*2.2:center(h.s+1)));
        }else keys();
        tick();
      }
      keys();
    },
    sheepfold(){
      const {fold}=h.active;
      const calm=()=>{
        // Stand still, then step back out of the ring.
        keys();
        wait(()=>fold.phase==='back',120,'The dog does not calm down');
        for(let i=0;i<300&&fold.phase==='back';i++){
          const {at}=fold.foe,l=Math.hypot(h.s-at.s,h.x-at.x);
          keys(...toward(h.s+(h.s-at.s)/l,h.x+(h.x-at.x)/l,.2));
          tick();
        }
        keys();
        assert(fold.phase==='free','She does not get out of the ring');
      };
      const first=fold.flocks[0].at;
      for(let i=0;i<400&&fold.phase!=='guard';i++){keys(...toward(first.s,first.x));tick();}
      assert(fold.phase==='guard','The dog does not defend the ring');
      calm();
      for(let i=0;i<4000&&busy();i++){
        if(fold.phase==='guard')calm();
        if(fold.phase==='lamb'){keys();tick();continue;}
        if(step()===3)break;
        const flock=fold.flocks[step()?1:0],r=fold.ring+1,{s,x}=flock.at;
        const free=x>center(s)?-1:1,room=free>0?center(s)+7-(x+r):x-r-(center(s)-7);
        // Wait well before the ring while it covers the way.
        const side=x+free*(r+.25),off=h.s-s;
        if(off<-r-.6)keys(...(off<-r-2.2||Math.abs(h.x-side)<.4&&room>-.2?toward(h.s+2,side,.25):toward(h.s,side,.25)));
        else if(off<r)keys(...toward(h.s+2,Math.abs(h.x-x)<r?side:h.x,.2));
        else keys(...toward(h.s+2,center(h.s+2)));
        tick();
      }
      keys();
      use();
      wait(()=>!busy(),120,'The shepherd does not answer');
    },
    spring(){
      use();
      tick(30);
      assert(h.active.view?.closeup,'No bottle close-up');
      press();
      tick(110);
      assert(h.active.counter==='0%','Overflow did not reset the bottle');
      press();
      tick(70);
      press();
      tick(38);
    },
    marmots(){
      for(const [j,key] of ['KeyA','KeyD','KeyA'].entries()){
        use();
        press();
        assert(h.active.view&&step()===j,'Photo accepted outside frame');
        keys(key);
        tick(17);
        keys();
        press();
        assert(!h.active?.view,'Camera still active');
      }
    },
    'arrival-clock'(){
      const {clock}=h.active,s0=414.6,x0=center(414.6),r=clock.hand-.7;
      const at=a=>({s:s0+r*Math.cos(a),x:x0+r*Math.sin(a)});
      for(let i=0;i<4000&&busy();i++){
        const n=step(),left=clock.goals[n]-clock.t,a=clock.t%60/60*Math.PI*2,b=Math.atan2(h.x-x0,h.s-s0);
        const off=Math.atan2(Math.sin(b-a),Math.cos(b-a)),far=Math.hypot(h.x-x0,h.s-s0);
        if(Math.abs(left)<1.6){keys();tick();continue;}
        // Behind the hand she pushes it, walking along the circle.
        let aim=at(b+.28);
        if(off>0&&off<2.9||far<r-1.2||far>r+.9)aim=Math.abs(off)>.4||off<0?at(far>r+.9||far<r-1.2?a-.5:b+.3):at(b+.4);
        keys(...toward(aim.s,aim.x,.1));
        tick();
      }
      keys();
    },
    footbridge(){
      const {bridge}=h.active;
      const lay=b=>{
        use(b.spot);
        assert(bridge.held===b,'The board stays on the grass');
        const edge=h.active.targets[0];
        walk(edge,()=>h.active.focus===edge&&Math.abs(h.x-edge.x)<.5);
        press();
      };
      if(!step())for(const b of [bridge.boards[1],bridge.boards[2]]){
        // Too narrow, then too wide.
        lay(b);
        assert(step()===0&&bridge.falling,'A wrong board is accepted');
        wait(()=>!bridge.falling,60,'The board does not come back');
      }
      while(busy()){
        const n=step();
        if(n%2===0)lay(bridge.fits[n/2]);
        assert(h.active.view,'No hammer');
        for(let i=0;i<900&&busy()&&step()===n+1-n%2;i++){if(bridge.mark<.15)press();tick();}
        assert(!busy()||step()===n+2-n%2,'The nails are not driven in');
      }
    }
  };
  // Leaves the hike once, in the middle, to resume it from the save.
  const leave=solve.spring;
  solve.spring=()=>{if(!only&&!h.resumed)return true;leave();};
  return play(tasks,solve,{only});
}
