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
    herbarium(){
      for(const [j,right] of [1,0,0,1].entries()){if(!j)use(h.active.targets[1-right]);use(h.active.targets[right]);}
    },
    'windy-hat'(){
      for(let j=0;j<3;j++){walk(h.active.targets[0],()=>h.active.focus);jump();tick(25);}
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
