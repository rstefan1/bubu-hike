async ()=>{
  const {center,tasks}=await import('./js/path.js');
  const h=window.hikeTest;
  const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
  function assert(ok,detail){
    if(!ok)throw Error('Mission '+h.index+' at '+h.s.toFixed(2)+': '+detail);
  }
  function wait(seconds){
    for(let i=0;i<seconds*25;i++)h.update(.04);
  }
  function press(){
    send('keydown','KeyE');
    send('keyup','KeyE');
    if(h.active)h.update(.04);
  }
  function go(target){
    assert(target,'Target missing');
    const before=h.index;
    for(let i=0;i<700;i++){
      if(h.index!==before||h.active.focus===target||!h.active.targets.includes(target))return;
      const ds=target.s-h.s;
      const aim=Math.abs(ds)>2?center(h.s+Math.sign(ds)*.4):target.x;
      const dx=aim-h.x;
      const keys=[];
      if(Math.abs(ds)>.11)keys.push(ds>0?'KeyW':'KeyS');
      if(Math.abs(dx)>.12)keys.push(dx>0?'KeyD':'KeyA');
      assert(keys.length,'No focus for '+target.action);
      for(const k of keys)send('keydown',k);
      h.update(.04);
      for(const k of keys)send('keyup',k);
    }
    throw Error('Cannot reach '+target.action+' at '+target.s);
  }
  function use(target=h.active.targets[0]){
    go(target);
    press();
  }
  async function until(fn){
    for(let i=0;i<200;i++){
      if(fn())return;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    assert(false,'Stop timeout '+fn);
  }
  async function open(task){
    press();
    const frame=document.querySelector('iframe').contentWindow;
    const button=id=>frame.document.querySelector(id);
    await until(()=>button('#briefing')?.classList.contains('is-visible'));
    assert(frame.stopMission.id===task.config.id,'Wrong mission');
    button('#btnBriefingOk').click();
    await new Promise(resolve=>setTimeout(resolve,150));
    return {frame,button};
  }
  for(const [i,task] of tasks.entries()){
    if(i<h.index)continue;
    assert(i===h.index,'Previous mission did not finish');
    if(task.type==='station'){
      press();
      assert(!document.querySelector('iframe'),'Opened away from sign');
      go(h.active.targets[0]);
      h.view();
      const sign=h.active.targets[0];
      assert(h.pointer.visible&&h.pointer.position.x===sign.x&&h.pointer.position.y>sign.y+1.5,
        'Missing yellow pointer above sign');
      if(!i){
        const {button}=await open(task);
        button('#pause').click();
        button('#btnExit').click();
        await until(()=>!document.querySelector('iframe'));
        assert(h.index===0,'Exit advanced the hike');
      }
      const {frame,button}=await open(task);
      // Exercise the real director and result UI without solving each 2D puzzle.
      frame.stopMission.complete(3,'Bravo!');
      await until(()=>button('#missionResult').classList.contains('is-visible'));
      button('#btnResultNext').click();
      await until(()=>!document.querySelector('iframe'));
      h.view();
      assert(!h.pointer.visible,'Pointer remained after finishing stop');
    }else if(task.type==='windy-hat'){
      for(let j=0;j<3;j++){
        go(h.active.targets[0]);
        send('keydown','Space');send('keyup','Space');
        wait(1);
      }
    }else if(task.type==='marmots'){
      for(const [j,key] of ['KeyA','KeyD','KeyA'].entries()){
        use();
        press();
        assert(h.active.view&&h.active.state.step===j,'Photo accepted outside frame');
        send('keydown',key);
        wait(.68);
        send('keyup',key);
        press();
        assert(!h.active.view,'Camera still active');
      }
    }else if(task.type==='spring'){
      use();
      wait(1.2);
      assert(h.active.view?.closeup,'No bottle close-up');
      press();
      wait(4.4);
      assert(h.active.counter==='0%','Overflow did not reset the bottle');
      press();
      wait(2.8);
      press();
      wait(1.5);
    }else if(task.type==='arrival-clock'||task.type==='footbridge'){
      for(let j=0;j<8;j++)use();
      if(task.type==='arrival-clock'){
        assert(h.active.message.includes('15:10')&&h.active.counter.includes('16:30'),'Clock times unclear');
        use(h.active.targets[1]);
      }
    }else{
      const solutions={fog:[0,1,1,0],herbarium:[1,0,0,1],sheepfold:[1,1,1,0]};
      for(let j=h.active.state.step;j<solutions[task.type].length;j++){
        const right=solutions[task.type][j];
        if(!j){
          use(h.active.targets[1-right]);
          assert(h.active.state.step===0,'Accepted incorrect choice');
        }
        use(h.active.targets[right]);
        if(task.type==='fog'&&!j)return h.index;
      }
    }
    assert(h.index===i+1,'Did not finish '+task.type);
  }
  return h.index;
}
