import {center,tasks,reach,cliff,sinks} from '../trail-05/js/path.js';
import {parts,album} from '../trail-05/js/snowman.js';
import {driver} from './drive.js';

export default async function(only){
  const {h,assert,send,keys,tick,hold,press,wait,walk,use,step,busy,named,toward,play}=driver({center,reach,sinks});
  // One wrong answer, which must change nothing, then the right one.
  function choose(right){
    const n=step(),wrong=h.active.targets.find(o=>!right(o));
    use(wrong);
    assert(step()===n,'Accepted '+wrong.action);
    use(h.active.targets.find(right));
  }
  const solve={
    'cable-car'(){
      const {sway}=h.active,{load,crates}=sway,side=k=>h.active.targets.find(o=>o.side===k);
      if(!step()){
        if(!only)gather(cliff.from);
        for(let i=0;i<200;i++)hold(['KeyW'],1);
        assert(h.s<cliff.from,'Bubu walked under the cable car');
        // The two heavy ones on the left: the cabin must not start.
        const put=(i,k)=>{use(crates[i].spot);use(side(k));};
        for(const i of [0,1,2,3,4])put(i,i<2?-1:1);
        tick(60);
        assert(sway.tilt>.04&&!named('Pornește'),'The cabin starts out of balance');
        for(let n=0;n<12&&!named('Pornește');n++){
          const sum=k=>crates.reduce((v,o)=>v+(load[o.i]===k?o.kg:0),0),heavy=sum(-1)>sum(1)?-1:1;
          use(side(heavy));use(side(-heavy));
        }
        assert(named('Pornește'),'Never balanced: '+load);
        press();
      }
      assert(h.active.view?.locked,'Bubu is not in the cabin');
      for(let i=0;i<3000&&busy();i++){
        const {tilt,lean}=h.active.sway,goal=Math.max(-.95,Math.min(.95,tilt*12));
        keys(...(goal-lean>.1?['KeyD']:lean-goal>.1?['KeyA']:[]));
        tick();
        if(step()===2&&!h.resumed)return true;
      }
      assert(h.s>cliff.to,'Bubu did not reach the plateau');
    },
    gusts(){
      const {wind}=h.active,{crags,lee}=wind;
      // In the open, the gust throws her back.
      walk({s:113,x:center(113)});
      wait(()=>wind.phase==='blow',200,'No gust');
      const from=h.x;
      wait(()=>wind.phase==='calm',100,'The gust does not end');
      assert(h.x>from+2&&step()===0,'The gust did not move her');
      for(let i=0;i<4000&&busy();i++){
        const n=step(),o=crags[n],there=o&&lee(o),near=crags.find(c=>Math.hypot(lee(c).s-h.s,lee(c).x-h.x)<.5);
        const {s,x}=there??{s:175,x:center(175)};
        if(wind.phase==='blow'||wind.phase==='warn'&&near)keys();
        else{
          // Round a rock that stands in front of her, not through it.
          const rock=crags.find(c=>c.s>h.s-.4&&c.s<h.s+2.2&&s>c.s+1&&Math.abs(h.x-center(c.s)-c.d)<1.5);
          keys(...rock?[h.x>center(rock.s)+rock.d?'KeyD':'KeyA']:toward(s,x,.15));
        }
        tick();
      }
    },
    snowshoes(){
      const time=target=>{const t=h.time;walk(target,()=>h.s>=target.s-.2);return h.time-t;};
      const slow=time({s:h.active.targets[0].s-2,x:center(h.active.targets[0].s-2)});
      use();
      assert(h.active.view,'No snowshoe');
      const pick=(dir,name)=>{for(let i=0;i<60&&!named(name);i++)h.active.view.adjust(dir,.04,0),h.update(.04);assert(named(name),'No '+name);press();};
      pick(1,'călcâi');
      assert(step()===1,'Strapped an empty snowshoe');
      pick(-1,'bocancul');
      pick(1,'călcâi');
      assert(step()===2,'Heel strap before the front one');
      pick(-1,'față');
      pick(1,'călcâi');
      assert(step()===4&&!h.active.view,'The snowshoes are not on');
      const s=h.s,t=h.time;
      hold(['KeyW'],25);
      assert((h.s-s)/(h.time-t)>4&&slow>1,'Still slow on snowshoes');
      use();
      assert(h.active.view,'No prints');
      press();
      choose(o=>o.correct);
    },
    sundial(){
      choose(o=>o.hour===10.5);
      use();
      assert(h.active.view,'No sky');
      for(let i=0;i<12&&step()===1;i++)press();
      assert(step()===2,'The sun never sets');
      choose(o=>o.correct);
    },
    frostnip(){
      use();
      assert(h.active.view&&!step(),'The cheek is not shown up close');
      press();
      choose(o=>o.correct);
      choose(o=>o.correct);
      // She cannot run ahead: the trail ends where the girl can follow.
      const goal=h.active.targets[0];
      walk(goal,()=>goal.s-h.s<1);
      wait(()=>h.active.focus===goal,100,'The family did not come');
      press();
    }
  };
  // Pick up the parts of the snowman, wherever the task lets Bubu go.
  function gather(limit){
    const list=()=>JSON.parse(localStorage[album]||'[]').length;
    const places=()=>JSON.parse(localStorage[album+'/places']||'[]');
    for(const [i,[s,d]] of parts.entries()){
      // She may go back for a part, but not under the cable car.
      if(places().includes(i)||s>limit||(s>cliff.from)!==(h.s>cliff.from))continue;
      const n=list(),near=Math.sign(d)*Math.min(Math.abs(d),reach(s)-.2),x=center(s)+near;
      walk({s,x,action:'snowman part'},()=>{h.view();return list()>n||Math.hypot(h.s-s,h.x-x)<.2;});
      assert(list()===n+1,'Nothing found at '+s);
    }
  }
  const last=await play(tasks,solve,{only,gather});
  if(!only&&last===tasks.length)assert(JSON.parse(localStorage[album]).length===parts.length,'The snowman misses a part');
  return last;
}
