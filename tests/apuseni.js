// Plays every mission of the Apuseni hike with real key presses.
import {driver} from './drive.js';

const paired={gift:'apuseni-harta',dandelions:'apuseni-picatura',birds:'apuseni-portal',
  recycling:'apuseni-pestera',camp:'apuseni-tulnic',party:'apuseni-raza'};
export default async function(only){
  const {center,tasks,sinks}=await import('../trail-01/js/path.js');
  const {h,assert,keys,tick,hold,press,jump,wait,walk,use,step,busy,named,play}=driver({center,reach:()=>3.12,sinks});
  const side=d=>use(h.active.targets.find(o=>Math.sign(o.d)===d));
  const go=target=>walk(target,()=>!busy()||h.active.focus===target||!h.active.targets.includes(target));
  const solve={
    gift(){
      press();
      assert(!step(),'Opened from afar');
      use();use();
    },
    sparkles(){for(let i=0;i<4;i++){go(h.active.targets[0]);jump();if(busy())tick(25);}},
    'bee-dance'(){
      const {bees}=h.active;
      for(let n=0;n<3;n++){
        use(bees.hive);
        press();
        assert(h.active.view,'The dance is not watched to its end');
        tick(65);press();
        assert(step()===2*n+1,'The dance is not understood');
        const right=bees.goal(),wrong=bees.patches.find(o=>o.way===right.way&&o!==right),hive=h.active.solid[0];
        const run=o=>{
          // Round the hive first, then straight over the meadow.
          for(let i=0;i<400&&busy()&&step()===2*n+1&&Math.hypot(o.s-h.s,o.x-h.x)>1.3;i++){
            const close=h.s<hive.s+1.2,s=close?hive.s+(Math.abs(h.x-hive.x)>1.4?2:-1.6):o.s,x=close?hive.x+1.9:o.x;
            keys(...(s-h.s>.1?['KeyW']:h.s-s>.1?['KeyS']:[]),...(x-h.x>.2?['KeyD']:h.x-x>.2?['KeyA']:[]));
            tick();
          }
          keys();
        };
        if(!n&&right.long){run(wrong);assert(step()===1,'Any flower is accepted');}
        run(right);
        assert(!busy()||step()===2*n+2,'The flower is not found');
      }
    },
    dandelions(){for(let i=0;i<3;i++){use();for(let k=0;k<55&&busy();k++)tick();}},
    blue(){for(const d of [-1,1,1,-1])side(d);},
    birds(){use();press();for(const code of ['KeyA','KeyD']){keys(code);tick(60);keys();press();}},
    kite(){for(let i=0;i<4;i++)go(h.active.targets[0]);},
    recycling(){
      use();side(-1);
      assert(step()===1,'Wrong bin accepted');
      side(1);use();side(-1);use();side(1);
    },
    peek(){for(const d of [1,-1,-1])side(d);return !only&&!h.resumed;},
    camp(){
      use();use(h.active.targets[1]);use();
      assert(named('sacul'),'Wrong final camp task');
      use();
    },
    yellow(){for(const d of [1,-1,1])side(d);},
    party(){use();for(let k=0;k<140&&busy();k++)tick();}
  };
  return play(tasks,solve,{only,paired});
}
