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
    snowballs(){
      const {snowball:o,holes}=h.active;
      if(!step())use();
      for(let n=step()-1;n<3;n=busy()?step()-1:3){
        const hole=holes[n];
        // Back and forth in lanes that no ball has used, then into the gap.
        const lanes=[[214,2.9-n*1.5],[193,2.1-n*1.5]],aim=lanes.map(([s,d])=>({s,x:center(s)+d}));
        let k=0,round=0;
        for(let i=0;i<2500&&busy()&&step()===n+1;i++){
          const ready=o.r>=hole.r,goal=ready?{s:hole.s,x:hole.x}:aim[k%2];
          if(!ready&&Math.hypot(goal.s-o.s,goal.x-o.x)<1.2)k++;
          const dx=goal.x-o.x,ds=goal.s-o.s,l=Math.hypot(dx,ds)||1,far=Math.hypot(o.x-h.x,o.s-h.s);
          // Circle the ball until it lies between her and the goal, then push.
          const at=Math.atan2(h.x-o.x,h.s-o.s),want=Math.atan2(-dx,-ds),turn=Math.atan2(Math.sin(want-at),Math.cos(want-at));
          if(Math.abs(turn)<(round?.25:.6)){round=0;keys(...toward(h.s+ds/l*2,h.x+dx/l*2,.75));}
          else{
            const orbit=way=>{const q=at+way*.6,gap=o.r+1.05;return {x:o.x+Math.sin(q)*gap,s:o.s+Math.cos(q)*gap};};
            const out=p=>p.s>217||Math.abs(p.x-center(p.s)-1)>4.7;
            round||=Math.sign(turn);
            if(out(orbit(round)))round=-round;
            const to=orbit(round);
            keys(...toward(to.s,to.x,.12));
          }
          tick();
        }
        assert(!busy()||step()===n+2,'Gap '+n+' is still open, ball '+[o.s,o.x-center(o.s),o.r].map(v=>v.toFixed(2)));
      }
    },
    beacon(){
      const {finds}=h.active.beacon;
      use();
      // Too early, the probe finds nothing.
      press();
      hold([],35);
      assert(step()===1,'The probe hits from afar');
      for(let n=0;n<3;n++){
        walk({...finds[n],action:'buried pack'},()=>Math.hypot(finds[n].s-h.s,finds[n].x-h.x)<.6);
        assert(busy()&&step()===n+1,'Wrong step');
        wait(()=>h.active.focus,60,'No probe at hand');
        press();
        wait(()=>!busy()||step()===n+2,400,'The dog does not dig out pack '+n);
      }
    },
    sledge(){
      use();
      assert(h.active.view&&!step(),'The cheek is not shown up close');
      press();
      use();
      const {ride,gates,rocks}=h.active;
      tick(10);
      // Off the line on purpose, once: it slows down but goes on.
      for(let i=0;i<2500&&busy();i++){
        const next=gates.find(o=>o.s>ride.s+.5)??{s:ride.s+9,x:center(ride.s+9)};
        const rock=rocks.find(o=>!o.hit&&o.s>ride.s&&o.s<Math.min(next.s,ride.s+9)&&Math.abs(o.x-ride.x)<o.r+1);
        const want=rock?rock.x+Math.sign(ride.x-rock.x||1)*(rock.r+1.4):ride.x+(next.x-ride.x)*Math.min(1,5/(next.s-ride.s+.1));
        const turn=want-ride.x-ride.a*2.2;
        keys(...turn>.25?['KeyD']:turn<-.25?['KeyA']:[]);
        tick();
      }
      keys();
      assert(ride.passed>=6,'Only '+ride.passed+' gates');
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
