// Plays every mission of the Apuseni hike with real key presses.
import {driver} from './drive.js';

const paired={gift:'apuseni-harta','leaf-boat':'apuseni-picatura',echo:'apuseni-portal',
  recycling:'apuseni-pestera',camp:'apuseni-tulnic',party:'apuseni-raza'};
export default async function(only){
  const {center,tasks,sinks}=await import('../trail-01/js/path.js');
  const {h,assert,keys,tick,hold,press,jump,wait,walk,use,step,busy,named,play}=driver({center,reach:()=>3.12,sinks});
  const go=target=>walk(target,()=>!busy()||h.active.focus===target||!h.active.targets.includes(target));
  const walkKeys=o=>[...(o.s-h.s>.15?['KeyW']:h.s-o.s>.15?['KeyS']:[]),...(o.x-h.x>.15?['KeyD']:h.x-o.x>.15?['KeyA']:[])];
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
    'leaf-boat'(){
      use();
      const {boat}=h.active,{v}=boat;
      let bumps=0,was=0;
      for(let i=0;i<1500&&busy()&&step()<4;i++){
        // Look a little ahead: ants to reach, stones to pass.
        const next=[...boat.stones.map(([s,b])=>({s,b,stone:true})),...boat.ants.filter(o=>!o.aboard&&!o.missed)]
          .filter(o=>o.s>v.s-.1&&o.s<v.s+2.6).sort((a,b)=>a.s-b.s)[0];
        const aim=!next?.stone?next?.b??.1:next.b>0?next.b-.75:next.b+.8;
        const s=v.s+.4,x=center(s)-2.4;
        keys(...(s-h.s>.2?['KeyW']:[]),...(x-h.x>.25?['KeyD']:h.x-x>.25?['KeyA']:[]));
        if(v.b+v.vb*.3>aim+.12)press();else tick();
        if(v.stuck&&!was)bumps++;
        was=v.stuck;
      }
      keys();
      assert(step()===4,'The boat does not reach the ponor');
      assert(boat.ants.filter(o=>o.aboard).length>=3,'Too few ants aboard, '+bumps+' bumps');
      wait(()=>!busy(),150,'The boat does not sink');
    },
    'trail-marks'(){
      const {crew}=h.active;
      for(let n=0;n<4;n++){
        const sign=h.active.targets[0];
        walk(sign,()=>h.active.focus===sign);
        press();
        assert(h.active.view,'The mark is not shown');
        const first=crew.left().length;
        for(let i=0;i<900&&busy()&&step()===n;i++){
          const {x,y}=crew.hand,near=c=>Math.hypot(c.x-x,c.y-y),next=crew.coat&&crew.left().sort((a,b)=>near(a)-near(b))[0];
          keys(...(next?[...(next.x-x>.05?['KeyD']:x-next.x>.05?['KeyA']:[]),...(next.y-y>.05?['KeyW']:y-next.y>.05?['KeyS']:[])]:[]));
          tick();
          if(i===5)assert(crew.left().length<first,'The brush does not paint');
        }
        keys();
        assert(!busy()||step()===n+1,'The mark '+n+' is not painted');
      }
    },
    echo(){
      use();
      const {echo}=h.active;
      tick(8);
      const face=i=>{
        for(let k=0;k<120&&Math.abs(echo.turn-echo.walls[i].turn)>.05;k++){keys(echo.turn<echo.walls[i].turn?'KeyD':'KeyA');tick();}
        keys();
        assert(echo.aimed()===i,'Cannot face the wall '+i);
      };
      face(2);
      press();tick(8);press();
      assert(step()===0,'Any time is accepted');
      for(const i of [2,0,1]){
        const n=step();
        face(i);
        press();
        tick(Math.round(echo.walls[i].seconds/.04));
        press();
        assert(step()===n+1,'The echo is not measured');
      }
      face(0);press();
      assert(!echo.flying&&h.active.view,'Any wall is the farthest');
      face(1);press();
      wait(()=>!busy(),110,'The farthest wall is not accepted');
    },
    kite(){
      const {k,gates,ahead}=h.active.kite;
      // The second ribbon hangs low, so running on without a stop must fail.
      for(let i=0,bumps=0;i<2500&&busy();i++){
        const g=gates[step()],near=h.s>g.s-ahead-3.2;
        if(k.hit>.6)bumps++;
        if(step()===2)assert(bumps,'The kite flies through rock');
        const wait=!g.over&&near&&k.h>1.7&&k.s<g.s-1.5&&(step()!==1||bumps);
        const s=h.s+1.2,x=center(s);
        keys(...(wait?[]:['KeyW',...(x-h.x>.3?['KeyD']:h.x-x>.3?['KeyA']:[])]));
        tick();
      }
      keys();
    },
    recycling(){
      use();
      const {basket}=h.active;
      tick(12);
      const shoot=i=>{
        for(let k=0;k<700;k++){
          const far=basket.need(i)-basket.turn;
          keys(...(far>.03?['KeyD']:far<-.03?['KeyA']:[]));
          if(basket.under()===i)break;
          tick();
        }
        keys();
        assert(basket.under()===i,'Cannot aim at the bin '+i);
        press();
        wait(()=>!busy()||!basket.flying,80,'The thing never lands');
      };
      shoot(0);
      assert(step()===1,'Wrong bin accepted');
      for(let n=1;n<=6;n++){
        shoot(basket.rubbish[n-1].bin);
        assert(!busy()||step()===n+1,'The bin '+n+' does not count');
        tick(8);
      }
    },
    hide(){
      const {hide}=h.active,{at,caps,home,radius}=hide;
      // Straight into the light first: she is found and goes back.
      for(let i=0;i<900&&!hide.caught;i++){
        keys(...(Math.abs(at.s-h.s)>.2&&h.s<at.s?['KeyW']:[]),...(at.x-h.x>.2?['KeyD']:h.x-at.x>.2?['KeyA']:[]));
        tick();
        assert(!step(),'She got through the light');
      }
      keys();
      tick(40);
      for(let n=0;n<caps.length;n++){
        const goal=home(n),before=hide.caught;
        for(let i=0;i<4000&&busy()&&step()===n;i++){
          // Keep away from the light and head for the toadstool.
          const list=[];
          const ds=goal.s-h.s,dx=goal.x-h.x;
          let best=null;
          for(const code of [[],['KeyW'],['KeyW','KeyA'],['KeyW','KeyD'],['KeyA'],['KeyD'],['KeyS']]){
            const v=code.includes('KeyW')?1:code.includes('KeyS')?-1:0,u=code.includes('KeyD')?1:code.includes('KeyA')?-1:0,l=Math.hypot(u,v)||1;
            const s=h.s+v/l*1.4,x=h.x+u/l*1.4;
            if(Math.abs(x-center(s))>3)continue;
            const near=Math.hypot(s-at.s,x-at.x),covered=[n,n-1].some(k=>k>=0&&Math.hypot(home(k).s-s,home(k).x-x)<1.2)||!n&&s<316.5;
            const cost=Math.hypot(goal.s-s,goal.x-x)+(covered?0:near<radius+1.7?9*(radius+1.7-near):0);
            if(!best||cost<best[0])best=[cost,code];
          }
          list.push(...best[1]);
          keys(...(ds||dx?list:[]));
          tick();
        }
        keys();
        assert(!busy()||step()===n+1,'Toadstool '+n+' is out of reach, found '+(hide.caught-before)+' times');
      }
      return !only&&!h.resumed;
    },
    camp(){
      use();use(h.active.targets[1]);use();
      assert(named('sacul'),'Wrong final camp task');
      use();
    },
    'firefly-train'(){
      const {train}=h.active;
      for(let n=0;n<8;n++){
        for(let i=0;i<1500&&step()===n;i++){
          const o=train.first(),far=Math.hypot(o.s-h.s,o.x-h.x);
          if(o.move==='shy'&&far<4.6){keys();tick();continue;}
          keys(...(far>.35?walkKeys(o):[]));
          if(far<.9&&o.h>2.1&&!h.jump)jump();
          tick();
        }
        keys();
        assert(step()===n+1,'The firefly '+n+' does not join');
      }
      for(let i=0;i<400&&busy();i++){keys(...walkKeys({s:h.s+1.2,x:center(h.s+1.2)}));tick();}
      keys();
    },
    party(){use();for(let k=0;k<140&&busy();k++)tick();}
  };
  return play(tasks,solve,{only,paired});
}
