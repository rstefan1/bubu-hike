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
    assert(Math.abs(target.d)>=2.5,'Objective on the path');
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
  function side(d){
    use(h.active.targets.find(o=>Math.sign(o.d)===d));
  }
  const stops=new Map([
    ['gift','apuseni-harta'],['dandelions','apuseni-picatura'],['birds','apuseni-portal'],
    ['recycling','apuseni-pestera'],['camp','apuseni-tulnic'],['party','apuseni-raza']
  ]);
  for(const [i,task] of tasks.entries()){
    assert(h.index===i,'Previous mission did not finish');
    assert(!!h.active.title===stops.has(task.type),'Unexpected or missing stop');
    if(h.active.title){
      const title=h.active.title;
      press();
      assert(!document.querySelector('iframe'),'Opened away from sign');
      go(h.active.targets[0]);
      assert(h.active.focus,'Missing stop '+title);
      press();
      const until=async fn=>{
        for(let j=0;j<150;j++){
          if(fn())return;
          await new Promise(resolve=>setTimeout(resolve,80));
        }
        throw Error('Stop timeout '+title);
      };
      const frame=document.querySelector('iframe').contentWindow;
      const button=id=>frame.document.querySelector(id);
      await until(()=>button('#briefing')?.classList.contains('is-visible'));
      assert(!button('#hudTrack')&&button('#stopName').textContent===h.active.focus.action,'Wrong stop HUD');
      assert(frame.stopMission.id===stops.get(task.type),'Wrong stop');
      button('#btnBriefingOk').click();
      frame.stopMission.complete(3,'Bravo!');
      await until(()=>button('#missionResult').classList.contains('is-visible'));
      button('#btnResultNext').click();
      await until(()=>!document.querySelector('iframe'));
    }
    const start=h.s;
    wait(.4);
    assert(h.s===start,'Bubu moved without input');
    send('keydown','Space');
    h.update(.03);
    assert(h.jump>0,'No jump');
    send('keyup','Space');
    wait(1);
    switch(task.type){
      case 'gift':
        press();
        assert(!h.active.state.step,'Opened from afar');
        use();use();
        break;
      case 'sparkles':
        for(let j=0;j<4;j++){
          go(h.active.targets[0]);
          send('keydown','Space');send('keyup','Space');
          wait(1);
        }
        break;
      case 'wings':
        for(let j=0;j<3;j++){
          go(h.active.targets[0]);
          wait(2.2);
        }
        break;
      case 'wheel':
        side(-1);
        assert(h.active.state.step===1,'Missing paddle');
        side(1);
        wait(2);
        break;
      case 'dandelions':
        for(const [i,d] of [-1,1,-1].entries()){
          const plant=h.active.targets[0];
          assert(plant.action==='Suflă','Missing blow prompt');
          side(d);
          press();
          assert(h.active.counter===(i+1)+'/3','Each plant counts once');
          wait(2.2);
          assert(!plant.puff.visible,'Seeds did not disperse');
        }
        break;
      case 'blue':
      case 'yellow':
        use(h.active.targets.find(o=>!o.correct));
        assert(!h.active.state.step,'Wrong marker');
        for(const d of task.type==='blue'?[-1,1,1,-1]:[1,-1,1])side(d);
        break;
      case 'birds':
        use();
        press();press();
        assert(h.active.state.step===1,'Same bird counted twice');
        for(const code of ['KeyA','KeyD']){
          send('keydown',code);wait(2.4);send('keyup',code);press();
        }
        break;
      case 'kite':
        for(let j=0;j<4;j++)go(h.active.targets[0]);
        break;
      case 'recycling':
        use();
        side(-1);
        assert(h.active.state.step===1,'Wrong bin accepted');
        side(1);
        use();side(-1);
        use();side(1);
        break;
      case 'peek':
        for(const d of [-1,1,-1,-1])side(d);
        break;
      case 'owls':
        go(h.active.targets[0]);
        assert(!h.active.targets.length,'Owl demonstration did not start');
        wait(4);
        side(1);
        assert(!h.active.state.step,'Wrong owl accepted');
        for(const d of [-1,1,1,-1])side(d);
        break;
      case 'camp':
        use();use(h.active.targets[1]);use();
        assert(h.active.targets[0].action==='Întinde sacul de dormit','Wrong final camp task');
        use();
        break;
      case 'party':
        use();wait(5.2);
        break;
      default: throw Error(task.type);
    }
    assert(h.index===i+1,task.type+' unfinished');
  }
  return h.index;
}
