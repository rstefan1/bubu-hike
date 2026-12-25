import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,line} from '../../mountain/three/shared/art.js?v=20261219-6';
import {clamp} from './path.js';

const teal=0x095767,steel=0xa7c0c6;
const body=[[.285,.065],[.31,.1],[.31,.97],[.3,1.015],[.26,1.075],[.146,1.145],[.14,1.25]];
const level=amount=>.115+.96*amount;
function bottle(parent){
  const p=group(parent);
  const surface=new T.LatheGeometry(body.map(([r,y])=>new T.Vector2(r,y)),40);
  // A pale inner wall behind the liquid is also visible in the software
  // renderer, where transparent materials are drawn as opaque triangles.
  mesh(p,0xb4e4ea,surface.clone().scale(.96,1,.96),0,0,-.045);
  const shell=mesh(p,new T.MeshPhongMaterial({
    color:0x9be6ef,transparent:true,opacity:.18,depthWrite:false,shininess:85
  }),surface);
  cylinder(p,teal,0,.066,0,.324,.298,.132,36);
  cylinder(p,steel,0,.131,0,.316,.319,.028,36);
  for(const y of [1.166,1.207,1.248])cylinder(p,teal,0,y,0,.162,.162,.025,32);
  cylinder(p,0x183540,0,1.264,0,.12,.12,.012,28);
  const cap=group(p,.47,1.056,.03);
  cap.rotation.z=-1.05;
  cylinder(cap,teal,0,0,0,.18,.18,.154,32);
  cylinder(cap,0xff9633,0,-.056,0,.183,.183,.036,32);
  for(let i=0;i<20;i++){
    const a=2*Math.PI*i/20;
    cylinder(cap,0x187687,.176*Math.cos(a),.02,.176*Math.sin(a),.009,.009,.093,5);
  }
  line(p,teal,[[.14,1.18,0],[.34,1.29,0],[.5,1.25,0],[.49,1.09,0]],.027);
  const white=light(0xe5ffff);
  for(const side of [-1,1]){
    line(p,white,body.slice(1,-1).map(([r,y])=>[side*r*.93,y,r*.38]),.009);
    box(p,white,side*.241,.77,.207,.014,.28,.009);
  }
  const green=light(0x49e965);
  for(let i=1;i<=9;i++){
    const y=level(i/10);
    box(p,teal,-.132,y,.305,.107,.013,.012);
    if(i===6||i===9)box(p,green,0,y,.32,.38,.014,.012);
  }
  box(p,teal,.146,level(.75),.284,.069,.317,.025);
  box(p,green,.146,level(.75),.303,.042,.29,.02);
  const liquid=cylinder(p,light(0x0788d3),0,0,0,.3,.3,1,40);
  const meniscus=cylinder(p,light(0x61eaff),0,0,0,.303,.303,.017,40);
  const bubbles=Array.from({length:11},()=>ball(p,white,0,0,0,.014));
  return {p,update(fill,time,flowing){
    const y=level(fill);
    liquid.visible=meniscus.visible=fill>0;
    liquid.scale.y=y-level(0);
    liquid.position.y=(y+level(0))/2;
    meniscus.position.y=y;
    meniscus.rotation.z=flowing?.017*Math.sin(time*16):0;
    bubbles.forEach((b,i)=>{
      b.visible=flowing&&fill>.045;
      b.position.set(.13*Math.sin(i*7+time),.13+(y-.15)*((time*.97+i*.38)%1),.26);
    });
  },shell};
}

export function spring(f){
  const tap=f.at(305,-2.5,'Așază bidonul',2.8);
  const p=tap.model;
  for(let i=0;i<5;i++)ball(p,0x78797e,0,.28+i*.41,-.43,.94-i*.09,.41,.42);
  box(p,0x6a7074,0,.123,.53,1.65,.27,1.14,.11);
  const pipe=0x99562c;
  line(p,pipe,[[0,2.1,-.28],[0,2.1,.38],[0,2.06,.65],[0,1.88,.69]],.091);
  cylinder(p,steel,0,1.876,.69,.109,.109,.085,24);
  cylinder(p,pipe,0,2.21,.17,.045,.045,.22);
  box(p,0xbf3624,0,2.33,.17,.46,.085,.081,.03);
  const stream=cylinder(p,light(0x73ddff),0,1.67,.69,.053,.038,.34);
  const flask=bottle(p);
  const end=new T.Vector3(0,.256,.69),start=new T.Vector3();
  let fill=0,phase='walk',elapsed=0,zoom=0;
  let playerX,playerS;
  const closeup={
    closeup:true,
    exitLabel:'Înapoi la izvor',
    aim(camera,webgl){
      flask.shell.visible=webgl;
      const target=new T.Vector3(tap.x,p.position.y+1.06,-tap.s+.69);
      const distance=2.65/(2*Math.tan(camera.fov*Math.PI/360));
      const position=target.clone().add(new T.Vector3(.08,.14,distance));
      const rotation=new T.Matrix4().lookAt(position,target,camera.up);
      camera.position.lerp(position,zoom);
      camera.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(rotation),zoom);
    }
  };
  function change(next){
    phase=next;
    elapsed=0;
    f.refresh();
  }
  f.refresh=()=>{
    if(!f.view){phase='walk';zoom=fill=0;}
    const [action,text]={
      walk:['Așază bidonul','Mergi la izvor și așază bidonul sub țeavă.'],
      placing:['','Bubu așază bidonul.'],
      ready:['Pornește apa','Umple bidonul până în zona verde.'],
      running:['Oprește apa','Oprește apa între 60% și 90%.'],
      done:['','Gata! Bubu ia bidonul.']
    }[phase];
    tap.action=action;
    f.set(text,[tap],305);
    tap.arrow.visible=!f.view;
    flask.p.visible=!!f.view;
    stream.visible=phase==='running';
  };
  f.tick=(x,s,dt)=>{
    playerX=x;playerS=s;
    elapsed+=dt;
    if(phase==='placing'){
      const u=clamp(elapsed/.95,0,1);
      zoom=u*u*(3-2*u);
      flask.p.position.lerpVectors(start,end,zoom);
      flask.p.position.y+=.32*Math.sin(u*Math.PI);
      flask.p.rotation.z=.24*(1-zoom);
      if(u===1){f.sound('tock');change('ready');}
    }else if(phase==='running'){
      fill+=dt*.25;
      // The fuller the can, the higher it sings.
      f.sound.hold('loop-pour',.55,.85+.5*fill);
      if(fill>1){
        fill=0;
        change('ready');
        f.sound('splash');
        f.miss('A dat pe afară. Încearcă din nou!');
      }
    }else if(phase==='done'){
      const u=clamp((elapsed-.55)/.75,0,1);
      zoom=1-u*u*(3-2*u);
      flask.p.position.lerpVectors(start,end,zoom);
      if(u===1)return f.next(1);
    }
    closeup.showPlayer=zoom<.48;
    flask.update(fill,f.time,phase==='running');
    f.counter=f.view?Math.floor(fill*100)+'%':'';
  };
  f.interact=()=>{
    if(phase==='walk'){
      start.set(playerX-tap.x+.56,.71,tap.s-playerS);
      f.view=closeup;
      change('placing');
    }else if(phase==='ready')change('running');
    else if(phase==='running'){
      if(fill>=.6&&fill<.91){f.sound('sparkle');change('done');}
      else if(fill<.6)f.miss('Mai lasă apa să curgă puțin.');
      else{
        fill=0;
        change('ready');
        f.miss('Ai trecut de zona verde. Mai încearcă!');
      }
    }
  };
  f.settle=()=>{stream.visible=flask.p.visible=false;};
}
