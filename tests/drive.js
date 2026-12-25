// What every hike test needs: keys, walking, and a run through all the tasks.
// The page exposes the simulation as window.hikeTest (see hike.py).
const frame=.04;

export function driver({center,reach,sinks=[]}){
  const h=window.hikeTest,down=new Set();
  // The card every visit starts with.
  document.querySelector('#overlay:not([hidden]) .primary')?.click();
  const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
  function assert(ok,detail){
    if(!ok)throw Error('Mission '+h.index+' at '+h.s.toFixed(2)+', '+(h.x-center(h.s)).toFixed(2)+': '+detail);
  }
  // Holds these keys from now on, and no others.
  function keys(...codes){
    for(const code of [...down])if(!codes.includes(code)){down.delete(code);send('keyup',code);}
    for(const code of codes)if(!down.has(code)){down.add(code);send('keydown',code);}
  }
  const tick=(n=1)=>{for(let i=0;i<n;i++)h.update(frame);};
  function hold(codes,frames){
    keys(...codes);
    tick(frames);
    keys();
    assert(Math.abs(h.x-center(h.s))<(h.active?.reach?.(h.s)??reach(h.s))+.01,'Bubu left the path');
  }
  function tap(code){send('keydown',code);send('keyup',code);}
  function press(){tap('KeyE');if(h.active)tick();}
  const jump=()=>tap('Space');
  function wait(done,frames,detail){
    for(let i=0;i<frames;i++){if(done())return;tick();}
    assert(done(),detail);
  }
  // The keys towards a point, or none when she is there.
  function toward(s,x,near=.12){
    const ds=s-h.s,dx=x-h.x,list=[];
    if(Math.abs(ds)>near)list.push(ds>0?'KeyW':'KeyS');
    if(Math.abs(dx)>near)list.push(dx>0?'KeyD':'KeyA');
    return list;
  }
  function walk(target,done=()=>Math.hypot(target.s-h.s,target.x-h.x)<.25,frames=1500){
    let side=0,last=null;
    for(let i=0;i<frames;i++){
      if(done()){keys();return;}
      const far=target.s-h.s;
      let {s,x}=target;
      if(Math.abs(far)>2){s=h.s+Math.sign(far)*1.2;x=center(s);}
      // Walk round a rock that stands between her and the target.
      const rock=sinks.find(o=>{
        // Far away she follows the bends, so only the next steps count.
        const ds=Math.abs(far)>4?Math.sign(far)*3:far,dx=(Math.abs(far)>4?center(h.s+ds):target.x)-h.x,l=Math.hypot(ds,dx)||1;
        const t=Math.min(l,Math.max(0,((o.s-h.s)*ds+(o.x-h.x)*dx)/l));
        return t>.05&&Math.hypot(h.s+ds*t/l-o.s,h.x+dx*t/l-o.x)<1.5&&Math.hypot(o.s-h.s,o.x-h.x)<3;
      });
      if(rock&&rock!==last){last=rock;side=0;}
      if(rock){
        const u=h.s-rock.s,v=h.x-rock.x;
        side||=Math.sign(u*(center(rock.s)-rock.x)-v*.001)||1;
        const a=Math.atan2(v,u)+side*.45;
        s=rock.s+1.75*Math.cos(a);x=rock.x+1.75*Math.sin(a);
        if(Math.abs(x-center(s))>reach(s)-.1)side=-side;
      }
      const list=toward(s,x);
      assert(list.length||done(),'No way to '+target.action);
      keys(...list);
      tick();
    }
    keys();
    assert(false,'Cannot reach '+target.action+' at '+target.s);
  }
  function use(target=h.active.targets[0]){
    const before=h.index;
    walk(target,()=>h.index!==before||h.active.focus===target);
    press();
  }
  const step=()=>h.active?.state?.step,over=()=>!document.querySelector('#overlay').hidden;
  // Whether the mission being solved still goes on.
  let begun=0;
  const busy=()=>!!h.active&&h.index===begun&&!over();
  const named=text=>h.active.targets.find(o=>o.action.includes(text));
  async function until(fn){
    for(let i=0;i<400;i++){
      if(fn())return;
      await new Promise(resolve=>setTimeout(resolve,25));
    }
    assert(false,'Stop timeout '+fn);
  }
  async function stop(task){
    const sign=h.active.targets[0];
    walk(sign,()=>h.active.focus===sign);
    press();
    const frame=document.querySelector('iframe').contentWindow;
    const button=id=>frame.document.querySelector(id);
    await until(()=>button('#briefing')?.classList.contains('is-visible'));
    assert(frame.stopMission.id===task.config.id,'Wrong mission');
    if(task.config.tip)assert(button('#tip').textContent===task.config.tip,'Missing tip');
    button('#btnBriefingOk').click();
    await new Promise(resolve=>setTimeout(resolve,150));
    // Exercise the real director and result UI without solving each 2D puzzle.
    frame.stopMission.complete(3,'Bravo!');
    await until(()=>button('#missionResult').classList.contains('is-visible'));
    button('#btnResultNext').click();
    await until(()=>!document.querySelector('iframe'));
  }
  // Plays on from the saved place. A solver that returns true leaves the
  // hike there, to be resumed. With only, it plays the one practice mission.
  // A paired stop has no star of its own: it opens the mission of that type.
  async function play(tasks,solve,{gather=()=>{},only=false,paired={}}={}){
    if(only){
      const {type}=tasks[h.index];
      h.resumed=true;
      begun=h.index;
      solve[type]();
      keys();
      assert(over(),'Did not finish '+type);
      return h.index;
    }
    for(const [i,task] of tasks.entries()){
      if(i<h.index)continue;
      begun=i;
      assert(i===h.index,'Previous mission did not finish');
      if(task.type==='station'){
        press();
        assert(!document.querySelector('iframe'),'Opened away from sign');
        gather(h.active.targets[0].s);
        await stop(task);
        assert(h.index===i+1,'Did not finish the stop');
        continue;
      }
      if(h.active.title)await stop({config:{id:paired[task.type]}});
      if(solve[task.type]()){keys();return h.index;}
      keys();
      h.view();
      assert(h.index===i+1,'Did not finish '+task.type);
    }
    return h.index;
  }
  return {h,assert,send,keys,tick,hold,tap,press,jump,wait,toward,walk,use,step,busy,named,until,stop,play,center,reach};
}
