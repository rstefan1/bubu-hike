async ()=>{
  const {center,tasks,reach,tunnels}=await import('./js/path.js');
  const {right}=await import('./js/beech.js');
  const {spots,album}=await import('./js/tomita.js');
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
  function walk(target,done){
    for(let i=0;i<900;i++){
      if(done())return;
      const ds=target.s-h.s;
      const aim=Math.abs(ds)>2?center(h.s+Math.sign(ds)*.4):target.x;
      const dx=aim-h.x,keys=[];
      if(Math.abs(ds)>.11)keys.push(ds>0?'KeyW':'KeyS');
      if(Math.abs(dx)>.12)keys.push(dx>0?'KeyD':'KeyA');
      assert(keys.length,'No way to '+target.action);
      hold(keys,1);
    }
    throw Error('Cannot reach '+target.action+' at '+target.s+' from '+h.s.toFixed(2));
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
  const step=()=>h.active.state.step;
  const solve={
    'leaf-key'(){
      // [has lobes, second answer] for beech, maple, hornbeam and oak.
      const keys=[[false,false],[true,false],[false,true],[true,true]];
      for(let i=Math.floor(step()/3);i<4;i++){
        if(step()%3===0){
          use();
          assert(h.active.view&&step()===3*i,'The leaf is not shown up close');
          press();
          if(!i&&!h.resumed)return true;
        }
        for(const answer of keys[i]){
          const n=step(),doors=h.active.targets;
          use(doors.find(o=>o.yes!==answer));
          assert(step()===n,'Accepted a wrong answer for leaf '+i);
          use(doors.find(o=>o.yes===answer));
        }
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
  for(const [i,task] of tasks.entries()){
    if(i<h.index)continue;
    assert(i===h.index,'Previous mission did not finish');
    if(task.type==='station'){
      press();
      assert(!document.querySelector('iframe'),'Opened away from sign');
      const sign=h.active.targets[0];
      meet(sign.s);
      walk(sign,()=>h.active.focus===sign);
      press();
      const frame=document.querySelector('iframe').contentWindow;
      const button=id=>frame.document.querySelector(id);
      await until(()=>button('#briefing')?.classList.contains('is-visible'));
      assert(frame.stopMission.id===task.config.id,'Wrong mission');
      assert(button('#tip').textContent===task.config.tip,'Missing tip');
      button('#btnBriefingOk').click();
      await new Promise(resolve=>setTimeout(resolve,150));
      if(i===tasks.length-1)assert(frame.stopMission.found>0,'Tomiță was not counted');
      // Exercise the real director and result UI without solving each 2D puzzle.
      frame.stopMission.complete(3,'Bravo!');
      await until(()=>button('#missionResult').classList.contains('is-visible'));
      button('#btnResultNext').click();
      await until(()=>!document.querySelector('iframe'));
    }else if(solve[task.type]())return h.index;
    h.view();
    assert(h.index===i+1,'Did not finish '+task.type);
  }
  assert(tunnels.length===2,'Tunnels');
  return h.index;
}
