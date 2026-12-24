// Plays every mission of the Ceahlău hike with real key presses.
import {driver} from './drive.js';

export default async function(only){
  const {center,tasks,reach,landings}=await import('../trail-06/js/path.js');
  const {spots,album}=await import('../trail-06/js/signs.js');
  const {h,assert,keys,tick,hold,press,jump,wait,walk,use,step,busy,named,play}=driver({center,reach});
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
    'shadow-play'(){
      use();
      const {shadow}=h.active;
      for(let n=0;n<4;n++){
        const o=shadow.scenes[n];
        // The wrong size does not count.
        if(n===1){hold([],30);assert(step()===2,'The wrong size is accepted');}
        walk({...shadow.stand(o),action:'scene '+n},()=>Math.abs(shadow.size/o.size-1)<.07&&Math.abs(shadow.x-o.x)<.15*o.size);
        wait(()=>!busy()||step()===n+2,130,'Shadow '+n+' does not fit');
      }
    },
    'sunrise-race'(){
      use();
      const {race}=h.active;
      // Without a pause she runs out of breath, and nothing is lost.
      let tired=false;
      for(let n=1;n<4;n++){
        const at=landings[n-1],item=race.things[n-2];
        for(let i=0;i<900&&step()===n;i++){
          const on=h.s<at-.6;
          if(n===2&&race.resting)tired=true;
          if(!on||race.resting||race.air<.18&&n!==2){keys();for(let k=0;k<(on?20:1);k++)tick();continue;}
          const side=item&&!item.got&&item.fallen&&h.s<item.s?item.x:center(h.s+1);
          keys('KeyW',...(side-h.x>.25?['KeyD']:h.x-side>.25?['KeyA']:[]));
          tick();
        }
        keys();
        assert(step()===n+1,'Landing '+n+' is not reached');
      }
      assert(race.things.filter(o=>o.got).length>0,'Nothing of his is found');
      assert(tired,'She never runs out of breath');
      for(let i=0;i<400&&h.s<339.4;i++){if(race.air<.2){keys();for(let k=0;k<30;k++)tick();}else hold(['KeyW'],1);}
      wait(()=>race.luca.walk<.1,200,'He does not stop');
      use();
      for(let i=0;i<500&&busy();i++)hold(['KeyW'],1);
      keys();
      assert(!busy(),'The top is not reached');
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
