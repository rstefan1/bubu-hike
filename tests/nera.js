import {center,tasks,reach} from '../trail-04/js/path.js';
import {right} from '../trail-04/js/beech.js';
import {spots,album} from '../trail-04/js/tomita.js';
import {driver} from './drive.js';

export default async function(only){
  const {h,assert,hold,press,walk,use,step,play,keys,tick,toward,busy}=driver({center,reach});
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
      for(let i=0;i<3;i++){
        const tracks=h.active.targets;
        use(tracks.find(o=>!o.correct));
        assert(step()===i,'Accepted the tracks of another animal');
        use(tracks.find(o=>o.correct));
      }
      const pet=h.active.targets[0];
      walk({s:pet.s-4.5,x:center(pet.s-4.5)},()=>h.s>pet.s-5);
      const x=pet.x;
      for(let i=0;i<20;i++)hold(['KeyS'],1),hold(['KeyW'],1);
      assert(pet.x===x,'The tortoise walked while Bubu moved');
      for(let i=0;i<300&&h.index===3;i++)h.update(.04);
      assert(pet.x>x+3,'The tortoise did not reach the rocks');
    },
    mushroom(){
      use();
      const {view}=h.active;
      assert(view,'No mushrooms');
      const pick=n=>{view.adjust(0,9,1);view.adjust(0,n/3.4,-1);h.update(.04);press();};
      pick(3);
      assert(step()===0&&h.active.message.includes('Piciorul e la fel'),'Accepted the stem');
      pick(0);pick(0);
      assert(step()===1,'Counted the cap twice');
      pick(4);
      assert(step()===1&&h.active.message.includes('ascund'),'Saw the cup through the leaves');
      view.adjust(1,1.5,0);
      pick(4);pick(1);
      assert(step()===3,'Differences refused');
      pick(2);
    },
    jay(){
      const watch=()=>{
        assert(h.active.view,'No view of the jay');
        for(let i=0;i<400&&h.active.view;i++)h.update(.04);
        assert(!h.active.view,'The jay never flies away');
      };
      use();
      assert(step()===0,'Skipped the jay');
      watch();
      assert(step()===1&&h.active.targets.length===6,'No heaps');
      use(h.active.targets.find(o=>!o.hidden));
      assert(step()===1&&h.active.targets.at(-1).action==='Mai privește o dată','No second look');
      use(h.active.targets.at(-1));
      watch();
      for(let i=1;i<5;i++)use(h.active.targets.find(o=>o.hidden));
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
