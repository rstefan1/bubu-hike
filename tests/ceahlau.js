// Plays every mission of the Ceahlău hike with real key presses.
import {driver} from './drive.js';

export default async function(only){
  const {center,tasks,reach,landings}=await import('../trail-06/js/path.js');
  const {spots,album}=await import('../trail-06/js/signs.js');
  const {h,assert,keys,tick,hold,press,jump,wait,walk,use,step,busy,named,play}=driver({center,reach});
  // One wrong answer, which must change nothing, then the right one.
  function choose(right){
    const n=step(),wrong=h.active.targets.find(o=>!right(o));
    use(wrong);
    assert(step()===n,'Accepted '+wrong.action);
    use(h.active.targets.find(right));
  }
  const solve={
    piano(){
      const {piano}=h.active;
      while(busy()){
        const n=step(),site=piano.sites[Math.min(n,piano.sites.length-1)];
        walk({s:site.s-3.4,x:center(site.s-3.4),action:'piano'},()=>Math.abs(h.s-site.s)<4);
        wait(()=>piano.phase==='play',300,'The bird does not sing');
        const on=stone=>{
          walk({...stone,action:'stone'},()=>Math.hypot(stone.s-h.s,stone.x-h.x)<.3);
          jump();
          wait(()=>h.jump>0,3,'No jump');
          wait(()=>!h.jump,40,'No landing');
        };
        if(n===1){
          // A wrong stone only starts the song again.
          on(site.stones[0]);
          wait(()=>piano.phase!=='play',5,'A wrong stone is accepted');
          wait(()=>piano.phase==='play',300,'The song does not start again');
        }
        if(site.drum)for(let i=0;i<5;i++)on(site.stones[0]);
        else for(const k of piano.song)on(site.stones[k]);
        wait(()=>!busy()||step()===n+1,200,'Song '+n+' is refused');
      }
    },
    'brook-stones'(){
      // The stones that lead over, as [along the trail, across].
      const ways=[[[-2.2,-1.3],[-.8,-2],[.5,-1.1],[1.3,.4],[2.4,1.3]],[[-2.3,.2],[-1,1.4],[.5,2],[1.9,2.5]]];
      const still=()=>tick(14);
      for(const [n,way] of ways.entries()){
        if(n<step())continue;
        if(n&&!h.resumed)return true;
        use();
        assert(h.active.view,'No stones');
        const go=([ds,d])=>{
          const u=d-(h.x-center(h.s)),v=ds-(h.s-ford);
          h.active.view.adjust(u,.04,v);
          press();
          still();
        };
        const ford=h.s+3.7;
        for(const stone of way){
          go(stone);
          assert(Math.abs(h.s-ford-stone[0])<.05,'Not on the stone '+stone);
        }
        go([3.7,h.x-center(ford)]);
        assert(!busy()||step()===n+1,'Not over brook '+n);
        assert(h.s>ford+3,'Bubu did not reach the bank');
      }
    },
    'calm-bear'(){
      const {bear}=h.active,{spot,back}={spot:172,back:156};
      walk({s:spot-1.6,x:center(spot-1.6),action:'bears'},()=>step()===1);
      // Moving on only worries her.
      hold(['KeyS'],10);
      assert(step()===1,'She may walk near the bears');
      wait(()=>step()===2,100,'She cannot stand still');
      wait(()=>!bear.ready,60,'No rhythm');
      press();
      assert(step()===2,'Hasty words are accepted');
      for(let i=0;i<4;i++){
        wait(()=>!bear.ready,80,'No rhythm');
        wait(()=>bear.ready,80,'No rhythm');
        press();
      }
      assert(step()===3,'The bear does not listen');
      for(let i=0;i<1500&&step()===3;i++){
        const talk=bear.worry>.66||bear.cub.mode==='come'&&Math.hypot(bear.cub.s-h.s,bear.cub.x-h.x)<4;
        if(talk){keys();if(i%30===0)press();else tick();}
        else hold(['KeyS'],1);
      }
      keys();
      assert(step()===4&&h.s<back+1,'Not far enough back');
      assert(Math.cos(h.heading)<0,'Bubu turned her back on the bears');
      wait(()=>h.active.targets.length,300,'The bears do not leave');
      use();
    },
    'steady-star'(){
      const planets=[[-.45,.45],[.35,-.15],[1.05,.3]],stars=[[.15,-.5],[.85,.4],[-.55,-.4]];
      for(let n=0;n<3;n++){
        use();
        const point=([u,v])=>{
          for(let i=0;i<200;i++)h.active.view.adjust(-1,.04,-1);
          for(let i=0;i<Math.round((u*.36+.5)/.0136);i++)h.active.view.adjust(1,.04,0);
          for(let i=0;i<Math.round((v*.2+.2)/.012);i++)h.active.view.adjust(0,.04,1);
          h.view();
          press();
        };
        point(stars[n]);
        assert(h.active.focus.action!=='Mai departe','Accepted a star');
        point(planets[n]);
        assert(h.active.focus.action==='Mai departe','Planet '+n+' refused: '+h.active.message);
        press();
      }
    },
    'right-of-way'(){
      for(let n=0;n<3;n++){
        const s=landings[n];
        walk({s:s-2.4,x:center(s-2.4),action:'landing'},()=>h.s>s-2.6);
        choose(o=>o.action.includes(n?'pe margine':'Urc'));
        wait(()=>!busy()||step()===n+1,300,'The others do not pass');
      }
    }
  };
  // Note the signs of spring, wherever the task lets Bubu go.
  function gather(limit){
    const list=()=>JSON.parse(localStorage[album]||'[]');
    for(const [id,s,d] of spots){
      if(list().includes(id)||s>limit)continue;
      const near=Math.sign(d)*Math.min(Math.abs(d),reach(s)-.2),x=center(s)+near;
      walk({s,x,action:id},()=>{h.view();return list().includes(id)||Math.hypot(h.s-s,h.x-x)<.2;});
      assert(list().includes(id),'Nothing found at '+s);
    }
  }
  const last=await play(tasks,solve,{only,gather});
  if(!only&&last===tasks.length)assert(JSON.parse(localStorage[album]).length===spots.length,'A sign of spring is missing');
  return last;
}
