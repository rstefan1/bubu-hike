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
    sheepfold(){for(const right of [1,1,1,0])use(h.active.targets[right]);},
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
    'arrival-clock'(){for(let j=0;j<8;j++)use();use(h.active.targets[1]);},
    footbridge(){for(let j=0;j<8;j++)use();}
  };
  // Leaves the hike once, in the middle, to resume it from the save.
  const leave=solve.spring;
  solve.spring=()=>{if(!only&&!h.resumed)return true;leave();};
  return play(tasks,solve,{only});
}
