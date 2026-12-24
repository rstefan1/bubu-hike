async ()=>{
  const {center,tasks,reach,cliff,sinks}=await import('./js/path.js');
  const {parts,album}=await import('./js/snowman.js');
  const h=window.hikeTest;
  const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
  function assert(ok,detail){
    if(!ok)throw Error('Mission '+h.index+' at '+h.s.toFixed(2)+': '+detail);
  }
  function hold(codes,frames){
    for(const code of codes)send('keydown',code);
    for(let i=0;i<frames;i++)h.update(.04);
    for(const code of codes)send('keyup',code);
    assert(Math.abs(h.x-center(h.s))<reach(h.s)+.01,'Bubu left the path');
  }
  function press(){
    send('keydown','KeyE');
    send('keyup','KeyE');
    if(h.active)h.update(.04);
  }
  const wait=(done,frames,detail)=>{
    for(let i=0;i<frames;i++){if(done())return;h.update(.04);}
    assert(done(),detail);
  };
  function walk(target,done){
    let side=0;
    for(let i=0;i<1500;i++){
      if(done())return;
      const far=target.s-h.s;
      let s=target.s,x=target.x;
      if(Math.abs(far)>2){s=h.s+Math.sign(far)*1.2;x=center(s);}
      // Walk round a rock that stands between her and the target.
      const rock=sinks.find(o=>{
        const ds=target.s-h.s,dx=(Math.abs(far)>4?center(target.s):target.x)-h.x,l=Math.hypot(ds,dx)||1;
        const t=Math.min(l,Math.max(0,((o.s-h.s)*ds+(o.x-h.x)*dx)/l));
        return t>.05&&Math.hypot(h.s+ds*t/l-o.s,h.x+dx*t/l-o.x)<1.5&&Math.hypot(o.s-h.s,o.x-h.x)<3;
      });
      if(rock){
        const u=h.s-rock.s,v=h.x-rock.x,r=Math.hypot(u,v);
        // The side towards the middle of the trail has more room.
        side||=Math.sign(u*(center(rock.s)-rock.x)-v*.001)||1;
        const a=Math.atan2(v,u)+side*.45;
        s=rock.s+1.75*Math.cos(a);x=rock.x+1.75*Math.sin(a);
        if(Math.abs(x-center(s))>reach(s)-.1)side=-side;
      }
      const ds=s-h.s,dx=x-h.x,keys=[];
      if(Math.abs(ds)>.11)keys.push(ds>0?'KeyW':'KeyS');
      if(Math.abs(dx)>.12)keys.push(dx>0?'KeyD':'KeyA');
      assert(keys.length,'No way to '+target.action);
      hold(keys,1);
    }
    throw Error('Cannot reach '+target.action+' at '+target.s+' from '+h.s.toFixed(2)+', '+(h.x-center(h.s)).toFixed(2));
  }
  function use(target=h.active.targets[0]){
    const before=h.index;
    walk(target,()=>h.index!==before||h.active.focus===target);
    press();
  }
  async function until(fn){
    for(let i=0;i<200;i++){
      if(fn())return;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    assert(false,'Stop timeout '+fn);
  }
  const step=()=>h.active.state.step,named=text=>h.active.targets.find(o=>o.action.includes(text));
  // One wrong answer, which must change nothing, then the right one.
  function choose(right){
    const n=step(),wrong=h.active.targets.find(o=>!right(o));
    use(wrong);
    assert(step()===n,'Accepted '+wrong.action);
    use(h.active.targets.find(right));
  }
  const solve={
    'cable-car'(){
      if(!step()){
        gather(cliff.from);
        for(let i=0;i<200;i++)hold(['KeyW'],1);
        assert(h.s<cliff.from,'Bubu walked under the cable car');
        use();
      }
      let last=32;
      for(let n=step();n<4;n++){
        assert(h.active.view?.locked,'Bubu is not in the cabin');
        wait(()=>h.active.focus,700,'The cabin does not stop');
        assert(n===1||h.s>last+3,'The cabin does not climb');
        last=h.s;
        press();
        assert(step()===n+1,'Reading '+n+' refused');
        if(n===1&&!h.resumed)return true;
      }
      press();
      assert(step()===4&&h.active.message.includes('Mai frig'),'Accepted 0 degrees');
      send('keydown','ArrowDown');
      wait(()=>named('−5 °C'),80,'The arrow does not move');
      send('keyup','ArrowDown');
      press();
      wait(()=>h.index===2,700,'The cabin did not arrive');
      assert(h.s>cliff.to,'Bubu did not reach the plateau');
    },
    rime(){
      for(let i=0;i<3;i++){
        choose(o=>o.windy);
        choose(o=>!o.windy);
        const now=2*i+2;
        wait(()=>h.index!==3||step()===now,120,'The gust does not end');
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
  for(const [i,task] of tasks.entries()){
    if(i<h.index)continue;
    assert(i===h.index,'Previous mission did not finish');
    if(task.type==='station'){
      press();
      assert(!document.querySelector('iframe'),'Opened away from sign');
      const sign=h.active.targets[0];
      gather(sign.s);
      walk(sign,()=>h.active.focus===sign);
      press();
      const frame=document.querySelector('iframe').contentWindow;
      const button=id=>frame.document.querySelector(id);
      await until(()=>button('#briefing')?.classList.contains('is-visible'));
      assert(frame.stopMission.id===task.config.id,'Wrong mission');
      assert(button('#tip').textContent===task.config.tip,'Missing tip');
      button('#btnBriefingOk').click();
      await new Promise(resolve=>setTimeout(resolve,150));
      // Exercise the real director and result UI without solving each 2D puzzle.
      frame.stopMission.complete(3,'Bravo!');
      await until(()=>button('#missionResult').classList.contains('is-visible'));
      button('#btnResultNext').click();
      await until(()=>!document.querySelector('iframe'));
    }else if(solve[task.type]())return h.index;
    h.view();
    assert(h.index===i+1,'Did not finish '+task.type);
  }
  assert(JSON.parse(localStorage[album]).length===parts.length,'The snowman misses a part');
  return h.index;
}
