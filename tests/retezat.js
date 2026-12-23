async ()=>{
  const {center,tasks}=await import('./js/path.js');
  const h=window.hikeTest;
  const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
  function assert(ok,detail){
    if(!ok)throw Error('Mission '+h.index+' at '+h.s.toFixed(2)+': '+detail);
  }
  function hold(codes,frames){
    for(const code of codes)send('keydown',code);
    for(let i=0;i<frames;i++)h.update(.04);
    for(const code of codes)send('keyup',code);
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
    throw Error('Cannot reach '+target.action+' at '+target.s);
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
    vegetation(){
      for(let i=step();i<4;i++){
        const beds=h.active.targets,right=beds.find(o=>o.correct);
        use(beds.find(o=>!o.correct));
        assert(step()===i,'Accepted a plant from another belt');
        assert(right.action===['Fag','Molid','Jneapăn','Pajiște alpină'][i],'Wrong plant '+right.action);
        use(right);
        if(!i&&!h.resumed)return true;
      }
    },
    search(){
      for(let i=0;i<3;i++){
        use();
        assert(h.dog.errand,'Bujor was not sent');
        const stones=h.active.targets;
        use(stones[1]);
        assert(step()===2*i+1,'Accepted an empty stone');
        // Let him run there: he must sit at the right stone.
        for(let k=0;k<54;k++){h.update(.12);h.view();}
        const near=stones.map(o=>Math.hypot(o.x-h.dog.x,o.s-h.dog.s));
        assert(near[0]===Math.min(...near)&&near[0]<2.6,'Bujor points elsewhere '+near);
        use(stones[0]);
      }
      assert(!h.dog.errand,'Bujor was not called back');
    },
    edelweiss(){
      for(const side of [0,1,-1]){
        const n=step();
        use();
        const {view}=h.active;
        assert(view,'No magnifier');
        view.adjust(-1,9);
        if(side<0){view.adjust(1,9);}
        press();
        assert(step()===n,'Accepted another flower');
        view.adjust(-1,9);
        view.adjust(1,(1.334+side*1.16)/1.7);
        press();
        assert(h.index===6||!h.active.view||h.active.state.step!==n,'Photo refused');
      }
    },
    stars(){
      const shapes=[[15,15,[[.6,0],[.5,.38],[.44,.68],[.36,1],[0,.18],[1,.58]]],
        [12,14,[[.1,0],[.3,.38],[.9,.45],[.75,1],[.2,.92]]],
        [23,13,[[0,.12],[.2,0],[.37,.1],[.53,.28],[.56,.72],[1,.8],[.95,.3]]]];
      for(const [wide,tall,list] of shapes){
        use();
        const {view}=h.active,n=step();
        const move=([x,y])=>{
          view.adjust(-1,9,-1);
          view.adjust(1,((x-.5)*wide+13)/11,0);
          view.adjust(0,((.5-y)*tall+9)/11,1);
        };
        move(list[2]);
        press();
        assert(h.active.message.includes('steaua 1'),'Joined a star too early');
        // The first star is touched on the screen, the others joined with E.
        h.view();
        const [x,y]=h.starOnScreen(((list[0][0]-.5)*wide),((.5-list[0][1])*tall));
        document.querySelector('#world').dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y}));
        h.update(.04);
        assert(h.active.message.includes('steaua 2'),'Touch did not join a star');
        for(const point of list.slice(1)){move(point);press();}
        assert(step()===n&&h.active.focus.action==='Mai departe','Constellation incomplete');
        press();
      }
    },
    'night-eyes'(){
      for(const key of ['KeyD','KeyA','KeyD','KeyA']){
        const n=step(),target=h.active.targets[0];
        walk({...target,s:target.s-.6},()=>h.s>=target.s-.8);
        assert(!h.active.focus,'Animal greeted in the dark');
        for(let i=0;i<60&&!h.active.focus;i++)hold(i%3?['KeyW',key]:['KeyW'],1);
        assert(h.active.focus,'Lamp did not find the animal');
        press();
        assert(h.index===10||step()===n+1,'Greeting ignored');
      }
    },
    scree(){
      for(let i=0;i<4;i++){
        const row=h.active.targets;
        use(row.find(o=>!o.correct));
        assert(step()===i,'Accepted a loose stone');
        use(row.find(o=>o.correct));
      }
      assert(!h.dog.heel,'Bujor still walks behind');
    }
  };
  for(const [i,task] of tasks.entries()){
    if(i<h.index)continue;
    assert(i===h.index,'Previous mission did not finish');
    if(task.type==='station'){
      press();
      assert(!document.querySelector('iframe'),'Opened away from sign');
      const sign=h.active.targets[0];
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
  return h.index;
}
