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
  function press(seconds=0){
    // Use real key handlers, including the duration of a tulnic note.
    const now=performance.now.bind(performance);
    send('keydown','KeyE');
    performance.now=()=>now()+seconds*1000;
    try{send('keyup','KeyE');}finally{delete performance.now;}
    if(h.active)h.update(.04);
  }
  function go(target){
    assert(target,'Target missing');
    const before=h.index;
    for(let i=0;i<700;i++){
      if(h.index!==before||h.active.focus===target)return;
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
  for(const [i,task] of tasks.entries()){
    assert(h.index===i,'Previous mission did not finish');
    const start=h.s;
    wait(.4);
    assert(h.s===start,'Bubu moved without input');
    send('keydown','Space');
    h.update(.03);
    assert(h.jump>0,'No jump');
    send('keyup','Space');
    wait(1);
    switch(task.type){
      case 'map':
        press();
        assert(h.active.state.step===0,'Interaction out of reach');
        for(let j=0;j<4;j++)use();
        break;
      case 'blueberries':
        side(1);
        assert(h.active.state.step===0,'Collected green berries');
        for(const d of [-1,1,1,-1])side(d);
        break;
      case 'compass':
        use();use();side(-1);side(1);
        break;
      case 'drop-path':
      case 'cables':
        for(let j=0;j<4;j++)use();
        break;
      case 'trekking-poles':
        for(let j=0;j<4;j++)use();
        break;
      case 'dolines':
        for(let j=0;j<3;j++){use();wait(1.6);}
        break;
      case 'portal-photo':
        use();
        press();
        assert(h.active.view,'Too close to fit the portal');
        send('keydown','KeyS');
        wait(1.3);
        send('keyup','KeyS');
        press();
        break;
      case 'cave-memory': {
        const stones=[...h.active.targets];
        const order=h.active.state.order;
        use(stones[0]);
        use(stones[order.findIndex(k=>k!==order[0])]);
        wait(2.2);
        for(let j=0;j<4;j++){
          use(stones[order.indexOf(j)]);
          use(stones[order.lastIndexOf(j)]);
        }
        break;
      }
      case 'mud-tracks':
        for(const {animal} of task.config.tracks){
          use();
          use(h.active.targets.find(o=>o.id===animal));
        }
        break;
      case 'serpentine':
        for(let j=0;j<5;j++){
          const gate=h.active.targets[0];
          // Walk through the gate, without using E.
          go(gate);
          const direction=h.x<gate.x?'KeyD':'KeyA';
          send('keydown','KeyW');
          if(Math.abs(h.x-gate.x)>.58)send('keydown',direction);
          for(let k=0;k<12&&h.index===i&&h.active.targets[0]===gate;k++){
            if(Math.abs(h.x-gate.x)<.35)send('keyup',direction);
            h.update(.04);
          }
          send('keyup','KeyW');
          send('keyup',direction);
          assert(h.index!==i||h.active.targets[0]!==gate,'Missed gate');
        }
        break;
      case 'tulnic':
        for(const call of task.config.calls){
          use();
          wait(7);
          for(const note of call)press(note==='L'?.6:0);
        }
        break;
      case 'storm':
        side(-1);side(1);
        break;
      case 'sunbeam':
        for(let j=0;j<4;j++)use();
        wait(2);
        break;
    }
    assert(h.index===i+1,task.type+' unfinished');
  }
  return h.index;
}
