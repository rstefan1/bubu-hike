import {center,tasks,reach} from '../trail-04/js/path.js';
import {right} from '../trail-04/js/beech.js';
import {spots,album} from '../trail-04/js/tomita.js';
import {driver} from './drive.js';

export default async function(only){
  const {h,assert,hold,press,walk,use,step,play,keys,tick,toward,busy,wait,jump}=driver({center,reach});
  const solve={
    'leaf-rain'(){
      let missed=step()>0;
      while(busy()){
        const n=step(),kind=h.active.wanted,at=h.active.targets[0];
        if(h.s<at.s-4)walk({s:at.s-3,x:center(at.s-3)});
        const flying=h.active.leaves.filter(o=>o.model.visible&&o.up>.4&&(o.kind===kind)===missed);
        const leaf=flying.sort((a,b)=>a.up-b.up)[0];
        keys(...(leaf?toward(leaf.s,leaf.x,.2):[]));
        tick();
        if(!missed&&h.active.message.startsWith('Asta e')){
          assert(step()===n,'Caught the leaf of another tree');
          missed=true;
        }
        if(step()===1&&!h.resumed)return true;
      }
    },
    tortoise(){
      const {pet,boughs}=h.active;
      // She waits in the shade until the first bough is gone.
      walk({s:boughs[0].s-4,x:center(boughs[0].s-4)});
      tick(200);
      assert(step()===0&&pet.s<boughs[0].s+1,'The tortoise walked through the shade');
      for(const o of boughs)
        for(let i=0;i<400&&!o.off;i++){
          // Stand beside it, then push it across.
          const side=o.x>center(o.s)?-1:1,beside=(h.x-o.x)*side>.2;
          keys(...(beside||Math.abs(h.s-o.s)<.3?toward(o.s,o.x):toward(o.s,o.x+side*1.9)));
          tick();
        }
      assert(boughs.every(o=>o.off),'A bough does not move');
      keys();
      wait(()=>!busy(),1200,'The tortoise did not arrive');
    },
    stag(){
      const {deer}=h.active,at=()=>h.active.targets[0];
      walk({s:220,x:center(220)});
      // Walking while it looks sends her back.
      wait(()=>deer.mode==='look',300,'The stag never looks up');
      hold(['KeyW'],14);
      assert(h.active.message.includes('Te-a zărit'),'The stag did not notice her');
      wait(()=>!h.active.carry,60,'She did not step back');
      assert(step()===0&&h.s<220.1,'She kept her place');
      for(let i=0;i<4000&&busy()&&deer.mode!=='end';i++){
        const {s,x}=at();
        keys(...(deer.mode==='graze'?toward(s,x):[]));
        if(h.s>230&&h.s<248&&deer.mode==='graze'&&!(i%9))jump();
        tick();
      }
      keys();
      wait(()=>!busy(),200,'The stag does not call');
    },
    'jay-flight'(){
      const {fly,fields,planted,snacks}=h.active,steer=(x,alt)=>keys(...[
        x-fly.x>.25?'KeyD':fly.x-x>.25?'KeyA':'',alt-fly.alt>.25?'KeyW':fly.alt-alt>.25?'KeyS':''].filter(Boolean));
      use();
      assert(h.active.view,'The jay does not fly');
      press();
      tick(40);
      assert(planted.size===0&&h.active.message.includes('Pe lângă'),'An acorn grew outside a clearing');
      for(let i=0;i<4000&&planted.size<5;i++){
        // The next thing ahead: an acorn, or a clearing if she has one.
        const land=fly.s+3.7*Math.sqrt(2*fly.alt/8.5);
        const field=fields.find(o=>!planted.has(o.i)&&o.s>land-.6),snack=snacks.find(o=>o.left&&o.s>fly.s);
        const goal=field&&fly.load&&(!snack||field.s-land<snack.s-fly.s+1)?{x:field.x,up:3}:snack??{x:center(fly.s),up:3};
        steer(goal.x,goal.up);
        if(field&&fly.load&&Math.hypot(field.s-land,field.x-fly.x)<1.2){keys();press();tick(12);}
        else tick();
      }
      keys();
      assert(step()===5&&!h.active.view,'The clearings are not planted');
      walk({s:342,x:center(342)},()=>!busy()||h.s>341.5);
      wait(()=>!busy(),100,'The oaks do not grow');
    },
    'tree-height'(){
      use();
      const {view}=h.active;
      assert(view,'No stick');
      press();
      assert(step()===0&&h.active.message.includes('înapoi'),'Measured from too near');
      view.adjust(0,(424-13-right)/5.2,-1);
      press();
      assert(step()===1&&!h.active.view,'Measure refused');
      const answers=h.active.targets;
      use(answers[2]);
      assert(step()===1,'Accepted a wrong height');
      use(answers.find(o=>o.correct));
    }
  };
  // Look for Tomiță from the verge, wherever the task lets Bubu go.
  function meet(limit){
    const list=()=>JSON.parse(localStorage[album]||'[]').length;
    for(const [s,d] of spots){
      if(s<h.s-1||s>limit)continue;
      const n=list(),near=Math.sign(d)*Math.min(Math.abs(d),reach(s)-.2);
      const x=center(s)+near;
      walk({s,x,action:'Tomiță'},()=>{h.view();return list()>n||Math.hypot(h.s-s,h.x-x)<.2;});
      // He may still be on his way from the last place.
      for(let i=0;i<120&&list()===n;i++){h.update(.04);h.view();}
      assert(list()===n+1,'Tomiță was not found at '+s);
    }
  }
  return play(tasks,solve,{only,gather:meet});
}
