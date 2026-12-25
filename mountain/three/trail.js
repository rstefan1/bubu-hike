import * as T from './vendor/three.module.min.js';
import {beginScene,shadow} from './shared/art.js?v=20261219-6';
import {createBubu} from './shared/bubu.js';
import {FrameMonitor,steps,weak,range,pixelRatio} from './shared/quality.js';
import {horizon,landscape,simpleLandscape} from './nature.js';
import {softwareRenderer} from './software.js';
import {arm} from './field.js';
import {createTrailAudio} from '../js/audio/trail-audio.js';

export function startTrail({
  path,places,stopSigns,challenge,keepScenery,chapters,key,region,
  finishTitle,invitation,stationFor,companion,follower,atmosphere,outfit,sounds,
  land={detailed:landscape,simple:simpleLandscape}
}){
  const {tasks,center,height,altitude,clamp,stops,sinks=[],reach=()=>3.12}=path;
  const $=q=>document.querySelector(q);
  const canvas=$('#world'), overlay=$('#overlay'), walk=$('#walk'), pad=$('#pad');
  const chapterStarts=chapters.map(({from})=>stops[path.stations.findIndex(o=>o.id===from)]);
  const params=new URLSearchParams(location.search);
  const preview=tasks.findIndex(t=>t.type===params.get('preview'));
  // The 2D mission of a stop, open over the trail, and whether it needs silence.
  let stopFrame=null,stopQuiet=false;
  let state={step:0},index=0, s=0, x=center(0), muted=false;
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(preview<0&&data && Number.isInteger(data.index) && data.index>=0 && data.index<=tasks.length){
      index=data.index;
      // A mission changed since it was saved starts over. Its stop stays done.
      const {field:kept}=data;
      if(kept)state=kept.type===tasks[index]?.type?kept:{step:0,...(kept.stopDone?{stopDone:true}:{})};
      s=clamp(Number(data.s)||0,0,stops[stops.length-1]);
      x=clamp(Number(data.x)||0,center(s)-3,center(s)+3);
      muted=!!data.muted;
    }
  }catch{}
  if(preview>=0){
    index=preview;
    $('#score').hidden=true;
    $('#route small').firstChild.textContent='PROBĂ ';
  }
  function save(){
    if(preview>=0)return;
    const stars=tasks.slice(0,index).map(m=>[m.config.id,1]);
    try{localStorage.setItem(key,JSON.stringify({index,s,x,muted,field:{...state,type:tasks[index]?.type},state:{stars},finished:index===tasks.length}));}catch{}
  }
  function dialog(title,text,actions){
    reset();
    overlay.hidden=false;
    const panel=$('article');
    panel.replaceChildren();
    for(const [tag,content] of [['small',region],['h1',title],['p',text]]){
      if(!content)continue;
      const el=document.createElement(tag);
      el.textContent=content;
      panel.append(el);
    }
    actions.forEach(([name,fn],i)=>{
      const el=document.createElement('button');
      el.textContent=name;
      if(!i)el.className='primary';
      el.onclick=()=>{overlay.hidden=true;fn();};
      panel.append(el);
    });
    panel.querySelector('button').focus({preventScroll:true});
  }

  const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,1,.08,300);
  const small=matchMedia('(any-pointer:coarse)').matches;
  let mode=params.get('quality');
  if(!mode){
    try{mode=localStorage.getItem(key+'/quality');}catch{}
  }
  const low=mode==='low'||(mode!=='high'&&weak(navigator));
  const context=mode==='cpu'?null:canvas.getContext('webgl2',{antialias:!small&&!low,alpha:false});
  const economy=low||!context;
  const renderer=context?new T.WebGLRenderer({canvas,context}):softwareRenderer(canvas);
  if(context){
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.shadowMap.enabled=!low;
  }
  // A laptop with a touch screen is still a laptop.
  const levels=range({gpu:!!context,economy,small:matchMedia('(pointer:coarse)').matches,high:mode==='high'});
  const monitor=new FrameMonitor(levels);
  // Loading and compiling the scene slows down the first seconds on any device.
  monitor.reset(4);
  let step=levels.start;
  function resize(){
    const w=innerWidth,h=innerHeight;
    renderer.setPixelRatio(pixelRatio(steps[step],w,h,devicePixelRatio));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=clamp(52/Math.sqrt(camera.aspect),49,73);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize);
  resize();
  beginScene(economy?0:small?1:2);
  scene.background=new T.Color(0xade0ff);
  scene.fog=new T.FogExp2(0xc3dbec,.021);
  const sun=new T.DirectionalLight(0xffedc4,2.38);
  // Switch the light, not the shadow map: that would leave the last shadows on the ground.
  sun.castShadow=!!steps[step].rich;
  sun.shadow.mapSize.setScalar(small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:68});
  sun.shadow.normalBias=.033;
  sun.shadow.bias=-.00022;
  const skyLight=new T.HemisphereLight(0xe4f3ff,0xffddb4,1.58);
  scene.add(skyLight,sun,sun.target);
  const updatePlaces=places(scene,economy);
  const scenery=preview<0 ? tasks.slice(0,index).map(task=>keepScenery(scene,task)).filter(Boolean) : [];
  const dome=economy?null:horizon(scene);
  const terrain=economy?land.simple(scene,path):land.detailed(scene,path,small);
  const bubu=createBubu(scene);
  bubu.root.rotation.y=Math.PI;
  outfit?.(bubu,{started:index>0||preview>=0});
  bubu.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  const fly=companion?.(scene);
  const follow=follower?.(scene);
  const relight=atmosphere?.({scene,sun,skyLight,dome,renderer,walker:bubu.root});
  const shade=shadow(scene,0,0,0,1.95,2.4,.74);
  const action=$('#start');
  const keys=new Set(), stick=new T.Vector2();
  let yaw=0,pitch=0,look=null,pointer=null,jump=0,vy=0,active=null,time=0;
  let paced=0;
  let moving=false,noticeUntil=0,notice='',lift=0;
  let pan=0,raised=0,back=0,up=0,tilt=0;
  const directions=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  function reset(){
    stick.set(0,0);
    pad.firstElementChild.style.transform='';
    look=pointer=null;
    keys.clear();
  }
  function leap(){
    if(!overlay.hidden)return;
    if(active?.view)return active.view.leap?.();
    if(!jump&&!active?.grounded){vy=5.8;audio.sound('jump');}
  }
  window.addEventListener('keydown',e=>{
    if(stopFrame)return;
    if(e.code==='Escape'&&!e.repeat && overlay.hidden)menu();
    if(!overlay.hidden)return;
    if(directions.includes(e.code)){
      e.preventDefault();
      if(!e.repeat)keys.add(e.code);
    }
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)leap();}
    if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)press();}
  });
  window.addEventListener('keyup',e=>{
    keys.delete(e.code);
  });
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',save);
  // The time away is not a slow frame, and any device is slow while the page wakes up.
  let returned=false;
  document.addEventListener('visibilitychange',()=>{reset();save();monitor.reset(4);returned=true;});
  function joystick(e){
    if(e.pointerId!==pointer)return;
    const {left,top,width}=pad.getBoundingClientRect(),r=width/2;
    stick.set(e.clientX-left-r,e.clientY-top-r).divideScalar(.7*r).clampLength(0,1);
    pad.firstElementChild.style.transform='translate('+stick.x*r*.58+'px,'+stick.y*r*.58+'px)';
  }
  pad.onpointerdown=e=>{pointer=e.pointerId;pad.setPointerCapture(pointer);joystick(e);};
  pad.onpointermove=joystick;
  pad.onlostpointercapture=()=>{pointer=null;stick.set(0,0);pad.firstElementChild.style.transform='';};
  $('#jump').onpointerdown=leap;
  canvas.onpointerdown=e=>{
    if(active?.view){
      if(active.view.tap&&overlay.hidden)active.view.tap(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,camera);
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    look=[e.clientX,e.clientY,yaw,pitch];
  };
  canvas.onpointermove=e=>{
    if(!look)return;
    yaw=clamp(look[2]+(look[0]-e.clientX)*.006,-1.23,1.23);
    pitch=clamp(look[3]+(e.clientY-look[1])*.006,-.23,.52);
  };
  canvas.onlostpointercapture=()=>{look=null;};
  const audio=createTrailAudio(sounds,muted),{sound}=audio;
  function toggleSound(){
    muted=!muted;
    $('#sound').textContent=muted?'×':'♫';
    audio.setMuted(muted);
    save();
  }
  $('#sound').textContent=muted?'×':'♫';
  $('#sound').onclick=toggleSound;
  document.addEventListener('click',e=>{if(e.target.closest?.('button'))sound('click');});
  function full(){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }
  $('#full').onclick=full;
  const home=['Trasee',()=>{save();location.href='../';}];
  const returnToHike=['Înapoi la drumeție',()=>{
    const url=new URL(location.href);
    url.searchParams.delete('preview');
    location.replace(url);
  }];
  const replay=['Repetă misiunea',()=>location.reload()];
  const restart=preview>=0?replay:['De la început',()=>dialog('Reiei traseul?', 'Stelele acestei drumeții se vor reseta.',[
    ['Înapoi',menu],['Reîncepe',()=>{index=s=0;state={step:0};x=center(0);save();location.reload();}]
  ])];
  function quality(value){
    save();
    try{
      if(value)localStorage.setItem(key+'/quality',value);
      else localStorage.removeItem(key+'/quality');
    }catch{}
    const url=new URL(location.href);
    if(value)url.searchParams.set('quality',value);
    else url.searchParams.delete('quality');
    location.replace(url);
  }
  const noGpu='Browserul nu lasă jocul să folosească placa video (WebGL 2), așa că peisajul e desenat mai simplu. Poți juca și așa. '+
    'Pentru peisajul detaliat, închide de tot browserul și deschide-l din nou. Dacă nu ajută, roagă un adult să pornească accelerarea hardware din setările browserului.';
  // Say once per visit why the scenery is simple, unless it was asked for.
  function explainGraphics(){
    if(context||mode==='cpu')return;
    try{
      if(sessionStorage.getItem('hike/no-gpu'))return;
      sessionStorage.setItem('hike/no-gpu','1');
    }catch{return;}
    dialog('Peisaj simplificat',noGpu,[['Continuă',()=>{}]]);
  }
  // The card every visit starts with. Its button lets the browser play sound:
  // without a touch on this page, some keep it silent.
  function welcome(){
    const go=()=>{audio.begin();explainGraphics();};
    if(preview>=0)return dialog(tasks[index].config.title,'',[['Hai să ne jucăm!',go],returnToHike]);
    const {title,teaser}=chapterNow();
    if(!index&&s<1)dialog(title,teaser,[['Hai la drum!',go],home]);
    else dialog(title,'Bubu te așteaptă pe potecă. Mergeți mai departe de unde ați rămas!',[['Mergem mai departe!',go],home]);
  }
  const chapterNow=()=>chapters[Math.max(0,chapterStarts.filter(start=>s>=start).length-1)];
  function menu(){
    if(index===tasks.length)return finish();
    dialog(chapterNow().title,'Mișc-o pe Bubu cu WASD, săgețile sau joystickul. Sari cu Space sau ↥. Apropie-te de obiectele marcate. Apasă E sau butonul auriu. Stelele deschid jurnalul.',[
      ['Continuă',()=>{}],
      ['Grafică',()=>dialog('Grafică',context?'Acum vezi grafica '+(low?'economică':'detaliată')+'. Alege cât de detaliată să fie poteca. Progresul rămâne salvat.':noGpu,[
        ['Înapoi',menu],['Automată',()=>quality(null)],['Economică',()=>quality('low')],
        ...(context?[['Detaliată',()=>quality('high')]]:[])
      ])],
      [muted?'Pornește sunetul':'Oprește sunetul',()=>{toggleSound();menu();}],
      ...(document.fullscreenEnabled?[[document.fullscreenElement?'Ieși din ecran complet':'Ecran complet',full]]:[]),
      ...(active?.view&&!active.view.locked?[[active.view.exitLabel||'Lasă binoclul',()=>{active.view=null;active.refresh();resize();}]]:[]),restart,preview>=0?returnToHike:home
    ]);
  }
  $('#pause').onclick=menu;
  function finish(){
    dialog(finishTitle, 'Ai strâns toate cele '+tasks.length+' stele! '+invitation,[home,['Jurnal',()=>journal(index-1)],restart]);
  }
  function journal(i){
    if(!index)return dialog('Jurnalul lui Bubu','Aici vei găsi ce descoperi pe potecă.',[['Continuă',()=>{}]]);
    const entry=tasks[i].config;
    dialog(entry.title,entry.fact,[
      ['Continuă',()=>{if(index===tasks.length)finish();}],
      ...(i?[['←',()=>journal(i-1)]]:[]),
      ...(i<index-1?[['→',()=>journal(i+1)]]:[])
    ]);
  }
  $('#score').onclick=()=>journal(index-1);

  function stationWalk(i){
    const station=path.stations[i],sign=stopSigns[i];
    return {
      sign,title:station.name,limit:sign.s,targets:[sign],
      update(x,s){
        const distance=Math.hypot(x-sign.x,s-sign.s);
        this.focus=distance<=1.05+arm?sign:null;
        this.guide=this.focus?'':(sign.s-s<1?'→ ':'↗ ')+Math.ceil(distance)+' m';
        this.message=this.focus?(small?'Atinge numele popasului.':'Apasă E pentru misiunea popasului.'):'Mergi la plăcuța din dreapta.';
      },
      use(){
        reset();
        save();
        stopFrame=document.createElement('iframe');
        stopFrame.title=station.name;
        stopFrame.src='stop.html?from='+station.id+'&muted='+Number(muted);
        document.body.append(stopFrame);
        stopFrame.focus();
      }
    };
  }
  window.addEventListener('message',event=>{
    if(!stopFrame||event.source!==stopFrame.contentWindow||event.origin!==location.origin)return;
    if(event.data==='stop-sound'){toggleSound();return;}
    if(event.data==='stop-quiet'){stopQuiet=true;return;}
    if(event.data?.duck){audio.duck(event.data.duck);return;}
    if(!['stop-done','stop-back'].includes(event.data))return;
    stopFrame.remove();
    stopFrame=null;
    stopQuiet=false;
    monitor.reset(4);
    window.focus();
    if(event.data==='stop-done'){
      // A standalone stop earns its own star. A stop paired with a field
      // activity shares that activity's save and star (Apuseni).
      if(tasks[index].type==='station')return complete();
      state.stopDone=true;
      save();
      loadMission();
    }
  });

  function loadMission(){
    audio.at({s,x});
    audio.prepare(tasks[index].type);
    const stop=stationFor(tasks[index]);
    if(stop>=0&&(tasks[index].type==='station'||(preview<0&&!state.stopDone))){
      active=stationWalk(stop);
      if(preview>=0){s=active.limit-4;x=center(s);}
      if(s>active.limit){s=active.limit;x=center(s);}
      active.update(x,s);
      return;
    }
    active=challenge(scene,tasks[index],state,sound,save,complete);
    if(preview>=0){
      s=active.begin??Math.max(0,Math.min(...active.targets.map(o=>o.s))-4);
      x=center(s);
    }else if(s>active.limit){s=active.limit;x=center(s);}
    active.update(x,s,0);
  }
  function complete(){
    reset();
    if(active.view)resize();
    const updateScenery=keepScenery(scene,tasks[index],active);
    if(updateScenery)scenery.push(updateScenery);
    active=null;
    notice='★ '+tasks[index].config.title;
    if(preview>=0){
      audio.won();
      dialog(notice,tasks[index].config.fact,[replay,returnToHike]);
      return;
    }
    noticeUntil=time+2.35;
    // The mission of a stop has had its own fanfare.
    if(tasks[index].type==='station')sound('sparkle');
    else if(index===tasks.length-1)audio.finished();
    else audio.won();
    index++;
    state={step:0};
    save();
    $('#score b').textContent=index;
    if(index===tasks.length)finish();
    else loadMission();
  }
  function press(){
    if(stopFrame||!overlay.hidden||!active?.focus?.action)return;
    noticeUntil=0;
    const wasViewing=!!active.view;
    active.use();
    if(wasViewing&&active&&!active.view)resize();
    // Keys held on the trail must not steer what a new view shows.
    if(active?.view&&!wasViewing){
      reset();
      jump=vy=0;
    }
  }
  action.onclick=press;
  if(small)$('#hint').textContent='Mișcă joystickul · Atinge butonul auriu lângă obiecte';
  $('#hint').hidden=preview>=0||s>1;
  overlay.hidden=true;
  if(index===tasks.length)finish();
  else{
    loadMission();
    welcome();
  }

  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
  let lastHud='';
  // What a companion says goes under the panel. It must never hide where to
  // go next, or what to do there.
  const speech=document.createElement('div');
  speech.id='speech';
  speech.hidden=true;
  speech.setAttribute('aria-live','polite');
  $('#route').append(speech);
  // A mission may open more ground, put things in the way or raise the floor.
  const floorAt=(x,s)=>active?.floor?.(x,s)??0;
  function onTrail(nx,ns){
    // When the open ground closes after a mission, she may still walk back in.
    const off=Math.abs(nx-center(ns));
    if(off>=(active?.reach?.(ns)??reach(ns))&&off>=Math.abs(x-center(s)))return false;
    if(floorAt(nx,ns)-raised>jump+.3)return false;
    // Something that moved onto her lets her step away.
    return [...sinks,...(active?.solid??[])].every(o=>{
      const far=Math.hypot(nx-o.x,ns-o.s);
      return far>o.r+.32||far>Math.hypot(x-o.x,s-o.s);
    });
  }
  function turn(heading,dt){
    const angle=heading-bubu.root.rotation.y;
    bubu.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-14*dt));
  }
  function update(dt){
    if(!active||!overlay.hidden)return;
    const prevS=s,prevX=x;
    const dir=new T.Vector2(pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+stick.x,
      pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')-stick.y).clampLength(0,1);
    active.input=dir.clone();
    if(active.view)active.view.adjust?.(dir.x,dt,dir.y);
    else if(!active.celebrating&&dir.length()>.12){
      dir.rotateAround(new T.Vector2(),yaw);
      // Deep snow or slower company may hold her back.
      const pace=dt*5.7*(active.pace??1),ds=dir.y*pace,dx=dir.x*pace;
      const target=clamp(s+ds,0,active.limit);
      // Slide along the verge when holding forward on a bend.
      if(onTrail(x+dx,target)){s=target;x+=dx;}
      else if(onTrail(x,target))s=target;
      else if(ds&&(Math.abs(dx)<Math.abs(ds)*.5||dx*(x-center(target))>0)){
        const inward=x+Math.sign(center(target)-x)*Math.abs(ds);
        if(onTrail(inward,target)){x=inward;s=target;}
      }else if(onTrail(x+dx,s))x+=dx;
      if(active.face===undefined)turn(Math.atan2(dir.x,-dir.y),dt);
    }
    // She may have to keep facing something, even as she steps back.
    if(active.face!==undefined)turn(active.face,dt*.4);
    const moved=s!==prevS||x!==prevX;
    if(moving&&!moved)save();
    moving=moved;
    if(moved)$('#hint').hidden=true;
    // Stepping off something high, she falls from there.
    const floor=floorAt(x,s);
    jump=Math.max(0,jump+raised-floor);
    raised=floor;
    vy-=15*dt;
    const flying=jump>.12;
    jump=Math.max(0,jump+vy*dt);
    if(!jump)vy=0;
    if(!jump&&flying&&!active.view){sound('land');audio.footstep();}
    // One sound for every time her feet meet the ground (see animate in bubu.js).
    const pace=Math.floor(time*13/Math.PI);
    if(moved&&!jump&&!active.view&&pace!==paced)audio.footstep();
    paced=pace;
    // Her gaze goes back to the trail, or to what the mission is about.
    if(!look){
      const ease=1-Math.exp(-dt*3),[side,up]=active.gaze??[0,0];
      yaw+=(side-yaw)*ease;
      pitch+=(up-pitch)*ease;
    }
    active.update(x,s,dt,jump,moving,bubu.root.rotation.y);
    if(!active)return;
    // A vehicle takes her along.
    if(active.carry){
      ({s,x}=active.carry);
      bubu.root.rotation.y=active.carry.turn??bubu.root.rotation.y;
      if(active.carry.once)active.carry=null;
      else moving=!!active.carry.walk;
    }
    const nearby=active.focus?.action||'';
    const close=active.targets.some(o=>Math.abs(o.s-s)<6);
    // On a narrow display frame both sides of the activity, even when
    // Bubu approaches from the opposite verge.
    let framing=0;
    if(camera.aspect<.82&&close){
      const visible=active.targets.filter(o=>Math.abs(o.s-s)<6);
      const middle=visible.reduce((sum,o)=>sum+(o.lookX??o.x),0)/visible.length;
      framing=clamp((middle-x)*.58,-2.25,2.25);
    }
    pan+=(framing-pan)*(1-Math.exp(-dt*6));
    const desired=close?(active.targets.length>1?3.4:1.75):0;
    lift+=(desired-lift)*(1-Math.exp(-dt*5));
    // The camera may stand farther back or higher for a wide place.
    back+=((active.back??0)-back)*(1-Math.exp(-dt*3));
    up+=((active.up??0)-up)*(1-Math.exp(-dt*3));
    // Or look higher, at something in the air.
    tilt+=((active.tilt??0)-tilt)*(1-Math.exp(-dt*3));
    const title=active.title||tasks[index].config.title;
    const info=active.instruction??active.message;
    const said=active.message!==info?active.message:time<noticeUntil?notice:'';
    const heading=[title,active.counter,active.guide].filter(Boolean).join(' · ');
    const hud=[heading,info,said,nearby,Math.round(altitude(s)),!!active.view,!!active.view?.leap].join('/');
    if(hud!==lastHud){
      lastHud=hud;
      action.classList.toggle('sign',!!active.title);
      if(!active.title)action.removeAttribute('style');
      action.hidden=!nearby;
      action.textContent=(small?'':'E · ')+nearby;
      $('#alt').textContent=Math.round(altitude(s))+' m';
      $('#next').textContent=heading;
      $('#tip').textContent=info;
      speech.textContent=said;
      speech.hidden=!said;
      $('#track i').style.width=s/stops[stops.length-1]*100+'%';
      $('#score b').textContent=index;
      $('#finder').hidden=!active.view||!!active.view.closeup||!!active.view.wide;
      pad.hidden=!!active.view?.closeup;
      action.classList.toggle('closeup',!!active.view?.closeup);
      $('#jump').hidden=!!active.view&&!active.view.leap;
    }
  }

  function view(){
    const y=active?.carry?.y??height(s,x)+raised;
    bubu.root.visible=shade.visible=!active?.view||!!active.view.showPlayer;
    const type=tasks[index]?.type;
    const visible=!active?.view&&(type!=='gift'||state.step>0);
    // Stay within the portrait frame when the camera turns to the left verge.
    const offset=clamp(1.29+pan*.43,.48,1.29);
    // A mission may give the companion a place of its own.
    const [cx,cy,cz]=active?.mate??[x+offset,y+2.42,-s+.28];
    fly?.(visible,cx,cy,cz,time);
    bubu.root.position.set(x,y+jump-(active?.sink||0),-s);
    bubu.animate(time,moving?1:0,jump>0);
    follow?.({s,x,heading:bubu.root.rotation.y,moving,time,portrait:camera.aspect<.82,viewing:!!active?.view,sound,
      say(text,seconds=3.4){notice=text;noticeUntil=time+seconds;}});
    shade.position.set(x,y+.062,-s);
    shade.rotation.x=-Math.PI/2+Math.atan((height(s+.4,x)-height(s-.4,x))/.8);
    // A view may travel along the trail while she stays where she is.
    const eye=active?.view?.at??{s,x};
    terrain(eye.s,!!steps[step].rich);
    sun.target.position.set(eye.x,eye.s===s?y:height(eye.s,eye.x),-eye.s-5);
    sun.position.copy(sun.target.position).add(new T.Vector3(-15,22,-9));
    // Pull back to keep verge objects below the instruction panel.
    const dist=(camera.aspect<.86?6.7:6.25)+lift*.62+back;
    const rise=(height(s+4)-height(s))*.55;
    camera.position.set(x-dist*Math.sin(yaw),y+2.94+lift+up+pitch*3-rise+jump*.35,-s+dist*Math.cos(yaw));
    // Check the whole sight line on a steep descent, including crests
    // between the camera and Bubu.
    for(let i=1;i<=8;i++){
      const t=i/8;
      const floor=height(s-dist*t*Math.cos(yaw),x-dist*t*Math.sin(yaw));
      camera.position.y=Math.max(camera.position.y,y+(floor-y)/t+1.05);
    }
    path.confine?.(camera.position);
    const framingHeight=camera.aspect>=.86?lift*.23:0;
    camera.lookAt(x+pan,y+1.57+framingHeight+tilt+jump*.35,-s);
    if(active?.celebrating){
      const c=center(stops.at(-1))-3.35,h=height(stops.at(-1));
      camera.position.set(c,h+2.7,10-stops.at(-1));
      camera.lookAt(c,h+2.75,-2-stops.at(-1));
    }
    active?.view?.aim(camera,!!context);
    // It may also show another hour than the one on the trail.
    relight?.(eye.light??eye.s,time,camera);

    if(dome)dome.position.copy(camera.position);
    updatePlaces(eye.s,time,active?.sign);
    for(const updateScenery of scenery)updateScenery(eye.s,time);
    renderer.render(scene,camera);
    if(active?.title&&active.focus){
      const sign=active.focus;
      const pos=new T.Vector3(sign.x,sign.y,.1-sign.s).project(camera);
      action.style.left=(1+pos.x)*50+'%';
      action.style.top=(1-pos.y)*50+'%';
    }
  }
  let last=performance.now(),lastDraw=0;
  function frame(now){
    audio.at({s,x,quiet:!!active?.quiet||stopQuiet,under:!overlay.hidden,stop:!!stopFrame,light:active?.view?.at?.light});
    if(document.hidden||stopFrame||returned){returned=false;last=now;requestAnimationFrame(frame);return;}
    // The first frame may carry a time from before the page was ready.
    const delta=Math.max(0,(now-last)/1000),dt=Math.min(.14,delta);
    last=now;
    const next=!overlay.hidden?step:monitor.sample(delta,step);
    if(next!==step){step=next;sun.castShadow=!!steps[step].rich;resize();}
    if(overlay.hidden){
      time+=dt;
      update(dt);
    }
    // Throttle drawing behind the pause menu.
    if(overlay.hidden||now-lastDraw>120){
      view();
      lastDraw=now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
