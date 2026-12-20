import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,box,line,batch,light,glow} from '../../mountain/three/shared/art.js?v=20261219-6';
import {ring} from './objects.js';
import {height,center} from './path.js';

const linen=0xfff3d9, apron=0x221f2d, red=0xb42224, amber=0xffbd3f;
const skin=0xffbf89, hair=0x4a2417;
const length=note=>note==='L'?1:.35;
const $=q=>document.querySelector(q);

// The mouthpiece is the origin. Both musicians tilt the whole instrument
// about it, with the hands attached to the shaft.
function instrument(parent,size){
  const root=group(parent),wood=group(root);
  root.scale.setScalar(size);
  const tube=(a,b,r1,r2,color)=>{
    cylinder(wood,color,0,0,(a+b)/2,r2,r1,b-a,16).rotation.x=Math.PI/2;
  };
  tube(0,2.44,.038,.155,0xc87827);
  tube(2.44,2.81,.155,.278,0xde8b33);
  for(const z of [.08,.32,.94,1.36,1.79,2.22,2.4,2.72]){
    const r=z>2.5?.26:.047+z*.048;
    tube(z,z+.045,r,r+.004,0x572a18);
  }
  tube(2.811,2.817,.248,.248,0x4c2417);
  batch(wood);
  const waves=group(root,0,0,2.84);
  const halo=glow(waves,0,0,0,1.35,0xffbb39);
  for(let i=0;i<3;i++)ring(waves,0,0,i*.22,.28+.09*i,light(amber));
  function play(t,amount,sounding){
    root.rotation.x=.29-amount*.32+Math.sin(t*5)*.021;
    waves.visible=sounding;
    waves.scale.setScalar(1+Math.sin(t*13)*.11);
    halo.material.opacity=.6+Math.sin(t*15)*.21;
  }
  return {root,play};
}

function musician(parent){
  const dress=group(parent);
  for(const d of [-1,1])ball(dress,0x452a24,d*.19,.095,.07,.17,.1,.25);
  cylinder(dress,linen,0,.79,0,.326,.59,1.27,24);
  for(const y of [.23,.29,1.41])cylinder(dress,red,0,y,0,.62-y*.2,.62-y*.2,.033);
  box(dress,apron,0,.835,.484,.75,1.16,.058).rotation.x=-.19;
  for(let i=0;i<5;i++){
    box(dress,[red,amber,linen,red,amber][i],0,.36+i*.048,.61-i*.009,.74,.024,.021);
  }
  cylinder(dress,linen,0,1.85,0,.414,.33,.92,20);
  for(const d of [-1,1]){
    ball(dress,apron,d*.27,1.9,.05,.16,.49,.34);
    for(let j=0;j<7;j++){
      ball(dress,j%2?red:amber,d*.255,1.64+j*.09,.393,.031);
    }
  }
  cylinder(dress,red,0,1.423,0,.388,.385,.196);
  cylinder(dress,amber,0,1.43,0,.39,.39,.034);
  cylinder(dress,skin,0,2.28,0,.176,.17,.44);
  ball(dress,red,0,2.84,-.093,.486,.554,.471);
  ball(dress,hair,0,2.786,.05,.448,.5,.456);
  ball(dress,skin,0,2.72,.142,.399,.43,.406);
  for(const d of [-1,1]){
    ball(dress,hair,.192*d,3.051,.319,.249,.121,.137).rotation.z=-d*.35;
    ball(dress,0x301914,.151*d,2.75,.515,.043,.061,.03);
    ball(dress,linen,.14*d,2.77,.541,.012);
    ball(dress,0xf39474,.232*d,2.637,.464,.084,.048,.029);
    ball(dress,amber,.419*d,2.557,.09,.047,.085,.046);
    for(let i=0;i<6;i++)ball(dress,i%2?amber:linen,.441*d,2.8+i*.063,.114,.032);
    line(dress,red,[[d*.35,2.62,-.09],[d*.334,2.36,-.16],[d*.245,2.06,-.32]],.116);
  }
  ball(dress,skin,0,2.66,.546,.069,.069,.085);
  ball(dress,0xbb4336,0,2.556,.535,.085,.047,.045);
  batch(dress);
  const horn=instrument(group(parent,0,2.56,.55),1);
  const arms=[];
  for(const d of [-1,1]){
    const sleeve=group(parent,d*.41,2.116,.069);
    const reach=d===1?.36:.75;
    ball(sleeve,linen,0,-.093,.177,.217,.227,.303);
    ball(sleeve,linen,0,-.15,.45,.17,.17,.24);
    const arm=group(parent,d*.41,1.966,.52);
    cylinder(arm,linen,0,.44,0,.128,.16,.94);
    cylinder(arm,red,0,.78,0,.136,.14,.065);
    arms.push({arm,d,reach});
    for(let i=0;i<3;i++){
      ball(sleeve,i===1?amber:red,0,-.14,.36+i*.06,.186,.19,.047);
    }
    ball(horn.root,skin,d*.063,-.036,reach,.117,.127,.119);
    batch(sleeve);
  }
  const hand=new T.Vector3(),up=new T.Vector3(0,1,0);
  return {play(...args){
    horn.play(...args);
    for(const {arm,d,reach} of arms){
      hand.set(d*.063,-.036,reach).applyQuaternion(horn.root.quaternion)
        .add(horn.root.parent.position).sub(arm.position);
      arm.scale.y=hand.length();
      arm.quaternion.setFromUnitVectors(up,hand.normalize());
    }
  }};
}

export function horn(f,config,bubu){
  const stage=f.at(391,2.08,'Ascultă chemarea',1.7,1.26);
  const player=group(f.root,center(391)-2.56,height(391,center(391)-2.56),-391);
  player.rotation.y=1.04;
  const teacher=musician(player);
  const mine=instrument(f.root,.63);
  const original=new T.Vector3(stage.x,stage.model.position.y+.96,-391);
  mine.root.position.copy(original);
  mine.root.rotation.y=-.54;
  const stand=group(stage.model);
  for(const d of [-1,1])box(stand,0x71431f,d*.165,.42,.12,.08,.91,.11).rotation.z=d*.29;

  const panel=$('#music'),marks=$('#notes'),buttons=panel.querySelectorAll('button');
  let phase='walk',at=0,answer='',played=0,until=0;
  let herLift=0,myLift=0;
  const call=()=>config.calls[f.state.step];
  function show(text){
    f.instruction=text;
    f.counter=(f.state.step+1)+'/'+config.calls.length;
    marks.replaceChildren();
    for(let j=0;j<call().length;j++){
      const mark=document.createElement('span');
      const n=phase==='listen'?call().slice(0,played):answer;
      mark.textContent=j>=n.length?'·':n[j]==='L'?'━':'●';
      if(j<n.length)mark.className=phase==='listen'?'heard':'sung';
      if(j===n.length-1&&phase==='listen')mark.className='current';
      marks.append(mark);
    }
    for(const button of buttons)button.disabled=phase!=='answer';
  }
  function listen(delay=.46){
    phase='listen';
    answer='';
    played=0;
    at=f.time+delay;
    show('Ascultă chemarea tulnicului…');
  }
  function respond(note){
    if(phase!=='answer')return;
    if(note==='replay')return listen();
    answer+=note;
    until=f.time+length(note);
    f.tone(262,length(note),.28);
    if(!call().startsWith(answer)){
      phase='retry';
      at=f.time+1.4;
      show('Mai ascultă o dată!');
    }else if(call()===answer){
      phase='success';
      at=f.time+1.65;
      show(f.state.step===2?'Ce frumos răsună în toată poiana!':'Bravo, Bubu! Urmează o chemare mai lungă.');
    }else show('Rândul tău! Cântă la fel.');
  }
  for(const button of buttons)button.onclick=()=>respond(button.value);
  f.refresh=()=>{
    if(phase==='walk'){
      f.set('Mergi la tulnicul de lângă femeia din poiană.',[stage],391.4);
    }else listen();
  };
  f.interact=()=>{
    stage.arrow.visible=false;
    stage.action='';
    stand.visible=false;
    panel.hidden=false;
    document.body.classList.add('duet');
    const pos=bubu.root.position;
    const axis=new T.Vector3().subVectors(pos,player.position);
    axis.y=0;
    const width=axis.length();
    axis.normalize();
    const front=new T.Vector3(-axis.z,0,axis.x);
    const middle=pos.clone().lerp(player.position,.5);
    middle.y+=1.59;
    const angle=Math.atan2(axis.x,axis.z);
    player.rotation.y=angle-.49;
    const facing=angle-Math.PI+.54;
    bubu.root.rotation.y=facing;
    mine.root.rotation.y=facing;
    mine.root.position.set(pos.x+Math.sin(facing)*.99,pos.y+.59,pos.z+Math.cos(facing)*.99);
    f.duet={
      respond,
      aim(camera){
        const dist=Math.max(innerHeight<420?8.1:7.25,(width+2.6)/camera.aspect);
        camera.position.copy(middle).addScaledVector(front,dist);
        camera.position.y+=1.03;
        camera.lookAt(middle);
        camera.fov=52;
        camera.updateProjectionMatrix();
      }
    };
    listen(.8);
  };
  f.tick=(x,s,dt)=>{
    if(phase==='listen'&&f.time>=at){
      if(played<call().length){
        const seconds=length(call()[played++]);
        f.tone(233,seconds,-.3);
        until=f.time+seconds;
        at=until+.35;
        show('Ascultă chemarea tulnicului…');
      }else{
        phase='answer';
        show('Rândul tău! Cântă la fel.');
      }
    }else if(phase==='retry'&&f.time>=at)listen();
    else if(phase==='success'&&f.time>=at){
      f.next(config.calls.length);
      return;
    }
    const she=phase==='listen',breath=f.time<until;
    const blend=1-Math.exp(-7*dt);
    herLift+=((she?1:0)-herLift)*blend;
    myLift+=((she||phase==='walk'?0:1)-myLift)*blend;
    teacher.play(f.time,herLift,she&&breath);
    mine.play(f.time,myLift,!she&&breath);
  };
  f.cleanup=()=>{
    mine.root.visible=false;
    teacher.play(f.time,0,false);
    panel.hidden=true;
    document.body.classList.remove('duet');
    for(const b of buttons)b.onclick=null;
  };
}
