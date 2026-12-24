async ()=>{
  const {center,tasks,reach,landings}=await import('./js/path.js');
  const {spots,album}=await import('./js/signs.js');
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
    for(let i=0;i<1500;i++){
      if(done())return;
      const far=target.s-h.s;
      let s=target.s,x=target.x;
      if(Math.abs(far)>2){s=h.s+Math.sign(far)*1.2;x=center(s);}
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
    birdsong(){
      for(let n=0;n<4;n++){
        use();
        const at=h.active.targets;
        use(at.find(o=>o.which!==undefined&&o.which!==n));
        assert(step()===n,'Accepted the wrong bird');
        use(at.find(o=>o.which===n));
        wait(()=>h.index!==1||step()===n+1,130,'The bird does not come out');
      }
    },
    'brook-stones'(){
      // The stones that lead over, as [along the trail, across].
      const ways=[[[-2.2,-1.3],[-.8,-2],[.5,-1.1],[1.3,.4],[2.4,1.3]],[[-2.3,.2],[-1,1.4],[.5,2],[1.9,2.5]]];
      const still=()=>{for(let i=0;i<14;i++)h.update(.04);};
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
        const before=h.index;
        go([3.7,h.x-center(ford)]);
        assert(h.index>before||step()===n+1,'Not over brook '+n);
        assert(h.s>ford+3,'Bubu did not reach the bank');
      }
    },
    bear(){
      use();
      assert(h.active.view&&!step(),'No binoculars');
      press();
      choose(o=>!o.why);
      const s=h.s;
      hold(['KeyS'],10);
      assert(h.s<s&&Math.cos(h.heading)<-.4,'Bubu turned her back on the bears');
      walk(h.active.targets[0],()=>step()===3);
      use();
      press();
      assert(step()===3&&h.active.view,'Accepted the waterfall');
      h.active.view.adjust(1,.04,0);
      h.update(.04);
      press();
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
        wait(()=>h.index!==8||step()===n+1,300,'The others do not pass');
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
  assert(JSON.parse(localStorage[album]).length===spots.length,'A sign of spring is missing');
  return h.index;
}
