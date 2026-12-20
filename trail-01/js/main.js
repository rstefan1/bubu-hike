import * as T from '../../mountain/three/vendor/three.module.min.js';
import {beginScene,shadow} from '../../mountain/three/shared/art.js?v=20261219-6';
import {createBubu} from '../../mountain/three/shared/bubu.js';
import {FrameMonitor,startingProfile,profiles,steps} from '../../mountain/three/shared/quality.js';
import {horizon,landscape,simpleLandscape} from '../../mountain/three/nature.js';
import * as path from './path.js';
import {softwareRenderer} from '../../mountain/three/software.js';
import {places} from './places.js';
import {APUSENI_CHAPTERS} from './chapters-data.js';
import {tulnicNote} from '../../mountain/js/audio/hike-sounds.js';
import {challenge} from './missions.js';

const {tasks,center,height,altitude,clamp,stops,sinks}=path;
const $=q=>document.querySelector(q);
const canvas=$('#world'), overlay=$('#overlay'), walk=$('#walk'), pad=$('#pad');
const key='hike/trail-01/3d';
const params=new URLSearchParams(location.search);
const preview=tasks.findIndex(t=>t.type===params.get('preview'));
let state={step:0},index=0, s=0, x=center(0), muted=false;
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(preview<0&&data && Number.isInteger(data.index) && data.index>=0 && data.index<=tasks.length){
    index=data.index;
    if(data.field)state=data.field;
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
  try{localStorage.setItem(key,JSON.stringify({index,s,x,muted,field:state,state:{stars},finished:index===tasks.length}));}catch{}
}
function dialog(title,text,actions){
  reset();
  overlay.hidden=false;
  const panel=$('article');
  panel.replaceChildren();
  for(const [tag,content] of [['small','MUNȚII APUSENI'],['h1',title],['p',text]]){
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
const low=mode==='low'||(mode!=='high'&&!startingProfile(navigator));
const context=mode==='cpu'?null:canvas.getContext('webgl2',{antialias:!small&&!low,alpha:false});
const economy=low||!context;
const renderer=context?new T.WebGLRenderer({canvas,context}):softwareRenderer(canvas);
if(context)renderer.shadowMap.type=T.PCFShadowMap;
const monitor=new FrameMonitor(economy?2:4);
let step=economy?2:small?3:4;
function resize(){
  const w=innerWidth,h=innerHeight,{profile,scale}=steps[step], limits=profiles[profile];
  if(context)renderer.shadowMap.enabled=step>2;
  renderer.setPixelRatio(Math.min(devicePixelRatio,limits.ratio,Math.sqrt(limits.pixels/w/h))*scale);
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
sun.castShadow=true;
sun.shadow.mapSize.setScalar(small?1024:2048);
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:68});
sun.shadow.normalBias=.033;
sun.shadow.bias=-.00022;
const skyLight=new T.HemisphereLight(0xe4f3ff,0xffddb4,1.58);
scene.add(skyLight,sun,sun.target);
const updatePlaces=places(scene,economy);
const dome=economy?null:horizon(scene);
const terrain=economy?simpleLandscape(scene,path):landscape(scene,path,small);
const bubu=createBubu(scene);
bubu.root.rotation.y=Math.PI;
bubu.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
const shade=shadow(scene,0,0,0,1.95,2.4,.74);
const action=$('#start');
const keys=new Set(), stick=new T.Vector2();
let yaw=0,pitch=0,look=null,pointer=null,jump=0,vy=0,active=null,time=0;
let moving=false,noticeUntil=0,notice='',lift=0;
let previous=null,leaveAt=0,pan=0;
const directions=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function reset(){
  stick.set(0,0);
  pad.firstElementChild.style.transform='';
  look=pointer=null;
  keys.clear();
}
function leap(){
  if(overlay.hidden&&!active?.view&&!active?.sheltered&&!jump){vy=5.8;tone(392,.12);}
}
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!e.repeat && overlay.hidden)menu();
  if(!overlay.hidden)return;
  if(active?.duet){
    const note={Digit1:'L',Digit2:'S',Numpad1:'L',Numpad2:'S',KeyR:'replay'}[e.code];
    if(note&&!e.repeat)active.duet.respond(note);
    return;
  }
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
document.addEventListener('visibilitychange',()=>{reset();save();});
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
  if(active?.view||active?.duet)return;
  canvas.setPointerCapture(e.pointerId);
  look=[e.clientX,e.clientY,yaw,pitch];
};
canvas.onpointermove=e=>{
  if(!look)return;
  yaw=clamp(look[2]+(look[0]-e.clientX)*.006,-1.23,1.23);
  pitch=clamp(look[3]+(e.clientY-look[1])*.006,-.23,.52);
};
canvas.onlostpointercapture=()=>{look=null;};
let audio;
function enableSound(){
  if(muted||!window.AudioContext)return;
  if(!audio)audio=new AudioContext();
  audio.resume();
}
function tone(freq,duration=.17,pan){
  enableSound();
  if(!audio||muted)return;
  if(pan!==undefined){
    const voice=(level,side)=>{
      const gain=audio.createGain();
      gain.gain.value=level;
      if(audio.createStereoPanner){
        const panner=audio.createStereoPanner();
        panner.pan.value=side;
        gain.connect(panner).connect(audio.destination);
      }else gain.connect(audio.destination);
      return gain;
    };
    return tulnicNote({ctx:audio,ready:true,voice},duration,freq,pan);
  }
  const t=audio.currentTime, osc=audio.createOscillator(),gain=audio.createGain();
  osc.type='triangle';
  osc.frequency.value=freq;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.14,t+.025);
  gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start();osc.stop(t+duration);
}
function sound(){
  muted=!muted;
  $('#sound').textContent=muted?'×':'♫';
  tone(540);save();
}
$('#sound').textContent=muted?'×':'♫';
$('#sound').onclick=sound;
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
function menu(){
  if(index===tasks.length)return finish();
  dialog(APUSENI_CHAPTERS[index>8?1:0].title,'Mișc-o pe Bubu cu WASD, săgețile sau joystickul. Sari cu Space sau ↥. Apropie-te de obiectele marcate. Apasă E sau butonul auriu. Stelele deschid jurnalul.',[
    ['Continuă',()=>{}],
    ['Grafică',()=>dialog('Grafică',context?'Alege cât de detaliată să fie poteca. Progresul rămâne salvat.':'Bubu folosește grafica simplă pentru a rula fără WebGL 2.',[
      ['Înapoi',menu],['Automată',()=>quality(null)],['Economică',()=>quality('low')],
      ...(context?[['Detaliată',()=>quality('high')]]:[])
    ])],
    [muted?'Pornește sunetul':'Oprește sunetul',()=>{sound();menu();}],
    ...(document.fullscreenEnabled?[[document.fullscreenElement?'Ieși din ecran complet':'Ecran complet',full]]:[]),
    ...(active?.view?[['Lasă aparatul',()=>{active.view=null;active.refresh();resize();}]]:[]),restart,preview>=0?returnToHike:home
  ]);
}
$('#pause').onclick=menu;
function finish(){
  dialog('Ai ajuns la Focul Viu!', 'Ai câștigat toate cele 14 stele și ai descoperit lumea de sub munte.',[home,['Jurnal',()=>journal(index-1)],restart]);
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

function loadMission(){
  active=challenge(scene,bubu,tasks[index],state,tone,save,complete);
  // A save from the previous release could be past the first new objective.
  if(preview>=0){
    s=Math.max(0,Math.min(...active.targets.map(o=>o.s))-4);
    x=center(s);
  }else if(s>active.limit){s=active.limit;x=center(s);}
  active.update(x,s,0);
}
function complete(){
  reset();
  if(active.view||active.duet)resize();
  walk.hidden=false;
  // Keep the recently visited spot until it is behind the chase camera.
  // Never keep more than one previous mission on low-memory devices.
  previous?.dispose();
  active.retire();
  previous=active;
  leaveAt=Math.max(s,active.limit)+12;
  active=null;
  notice='★ '+tasks[index].config.title;
  if(preview>=0){
    tone(880,.52);
    dialog(notice,tasks[index].config.fact,[replay,returnToHike]);
    return;
  }
  noticeUntil=time+2.35;
  index++;
  state={step:0};
  tone(880,.52);
  save();
  $('#score b').textContent=index;
  if(index===tasks.length)finish();
  else loadMission();
}
function press(){
  if(!overlay.hidden||!active?.focus?.action)return;
  noticeUntil=0;
  enableSound();
  active.use();
  if(active?.duet){
    reset();
    walk.hidden=true;
    jump=vy=0;
  }
}
action.onclick=press;
if(small)$('#hint').textContent='Mișcă joystickul · Atinge butonul auriu lângă obiecte';
$('#hint').hidden=preview>=0||s>1;
overlay.hidden=true;
if(index===tasks.length)finish();
else loadMission();

const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
let lastHud='';
function onTrail(x,s){
  if(Math.abs(x-center(s))>=3.12)return false;
  return s<150||s>190||sinks.every(o=>Math.hypot(x-o.x,s-o.s)>o.r+.32);
}
function update(dt){
  if(!active||!overlay.hidden)return;
  const prevS=s,prevX=x;
  const dir=new T.Vector2(pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+stick.x,
    pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')-stick.y).clampLength(0,1);
  if(active.view)active.view.adjust(dir.y,dt);
  else if(!active.duet&&!active.sheltered&&dir.length()>.12){
    dir.rotateAround(new T.Vector2(),yaw);
    const ds=dir.y*dt*5.7,dx=dir.x*dt*5.7;
    const target=clamp(s+ds,0,active.limit);
    // Reject a move into the verge without steering the player along the track.
    if(onTrail(x+dx,target)){s=target;x+=dx;}
    else if(onTrail(x+dx,s))x+=dx;
    else if(onTrail(x,target))s=target;
    const angle=Math.atan2(dir.x,-dir.y)-bubu.root.rotation.y;
    bubu.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-14*dt));
  }
  if(previous&&s>leaveAt){
    previous.dispose();
    previous=null;
  }
  const moved=s!==prevS||x!==prevX;
  if(moving&&!moved)save();
  moving=moved;
  if(moved)$('#hint').hidden=true;
  vy-=15*dt;
  jump=Math.max(0,jump+vy*dt);
  if(!jump)vy=0;
  if(!look){yaw*=Math.exp(-dt*3);pitch*=Math.exp(-dt*3);}
  active.update(x,s,dt);
  if(!active)return;
  const nearby=active.focus?.action||'';
  const close=active.targets.some(o=>Math.abs(o.s-s)<6);
  // On a narrow display frame both sides of the activity, even when
  // Bubu approaches from the opposite verge.
  let framing=0;
  if(camera.aspect<.82&&close){
    const visible=active.targets.filter(o=>Math.abs(o.s-s)<6);
    const middle=tasks[index].type==='tulnic'?center(391):
      visible.reduce((sum,o)=>sum+o.x,0)/visible.length;
    framing=clamp((middle-x)*.39,-1.34,1.34);
  }
  pan+=(framing-pan)*(1-Math.exp(-dt*6));
  const desired=active.overlook?3.5:active.inGallery?-.62:close?1.32:0;
  lift+=(desired-lift)*(1-Math.exp(-dt*5));
  const title=tasks[index].config.title;
  const info=time<noticeUntil&&!active.focus?notice:active.message;
  const hud=[title,active.guide,active.counter,info,nearby,Math.round(altitude(s)),!!active.view].join('/');
  if(hud!==lastHud){
    lastHud=hud;
    action.hidden=!nearby;
    action.textContent='E · '+nearby;
    $('#alt').textContent=Math.round(altitude(s))+' m';
    $('#next').textContent=[title,active.counter,active.guide].filter(Boolean).join(' · ');
    $('#tip').textContent=info;
    $('#track i').style.width=s/stops[stops.length-1]*100+'%';
    $('#score b').textContent=index;
    $('#finder').hidden=!active.view;
    $('#jump').hidden=!!active.view;
  }
}

function view(){
  const y=height(s,x);
  bubu.root.visible=shade.visible=!active?.sheltered;
  bubu.root.position.set(x,y+jump,-s);
  bubu.animate(time,moving?1:0,jump>0);
  shade.position.set(x,y+.062,-s);
  shade.rotation.x=-Math.PI/2+Math.atan((height(s+.4,x)-height(s-.4,x))/.8);
  terrain(active?.view?288:s,step);
  sun.target.position.set(x,y,-s-5);
  sun.position.copy(sun.target.position).add(new T.Vector3(-15,22,-9));
  const dist=camera.aspect<.86?6.7:6.25;
  const rise=(height(s+4)-height(s))*.55;
  camera.position.set(x-dist*Math.sin(yaw),y+2.94+lift+pitch*3-rise+jump*.35,-s+dist*Math.cos(yaw));
  // Check the whole sight line on a steep descent, including crests
  // between the camera and Bubu.
  for(let i=1;i<=8;i++){
    const t=i/8;
    const floor=height(s-dist*t*Math.cos(yaw),x-dist*t*Math.sin(yaw));
    camera.position.y=Math.max(camera.position.y,y+(floor-y)/t+1.05);
  }
  camera.lookAt(x+pan,y+(active?.inGallery?1.99:1.57)+jump*.35,-s);
  active?.view?.aim(camera);
  active?.duet?.aim(camera);
  if(dome)dome.position.copy(camera.position);
  updatePlaces(active?.view?301:s);
  renderer.render(scene,camera);
}
let last=performance.now(),lastDraw=0;
function frame(now){
  if(document.hidden){last=now;requestAnimationFrame(frame);return;}
  const delta=(now-last)/1000,dt=Math.min(.14,delta);
  last=now;
  const next=!overlay.hidden?step:monitor.sample(delta,step);
  if(next!==step){step=next;resize();}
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
