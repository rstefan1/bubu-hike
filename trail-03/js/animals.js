import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mesh,mat,light,cloth,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';

const fur=color=>mat(color,cloth);
const black=0x17120f;

// Every animal faces +z. Its glowing eyes stay out of the batches, so the
// night can show the eyes alone before the lamp finds the body.
function eyes(root,x,y,z,r,color){
  const glow=group(root);
  const shine=light(color);
  shine.fog=false;
  for(const d of [-1,1]){
    const eye=ball(glow,shine,d*x,y,z,r,r,r*.6);
    eye.userData.size=eye.scale.clone();
  }
  return glow;
}

// Body of a four-legged animal: the pole of the sphere is the spine.
function barrel(p,material,w,h,l,y,tuck=.12){
  const geo=new T.SphereGeometry(1,detail?32:16,detail?24:12);
  geo.rotateX(Math.PI/2);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const z=pos.getZ(i),v=pos.getY(i);
    const waist=1-tuck*Math.exp(-(((z+.12)/.36)**2));
    pos.setXYZ(i,pos.getX(i)*waist,v*waist+(v<0?tuck*.5*Math.exp(-(((z+.25)/.3)**2)):0),z);
  }
  geo.computeVertexNormals();
  return ball(p,material,0,y,0,w,h,l,geo);
}
function legs(p,upper,lower,x,z,top,r,hoof){
  for(const d of [-1,1])for(const e of [-1,1]){
    const hind=e<0,knee=top*.5,bend=hind?-.13*top:.03*top;
    ball(p,upper,d*x,top*.94,e*z,r*(hind?2.3:1.9),top*.3,r*(hind?2.9:2.1));
    line(p,upper,[[d*x,top*.92,e*z],[d*x,knee,e*z+bend],[d*x,.05,e*z+bend*.25]],r,10);
    line(p,lower,[[d*x,knee*.94,e*z+bend],[d*x,.05,e*z+bend*.25]],r*1.06,6);
    ball(p,hoof,d*x,.045,e*z+bend*.25+r*.6,r*1.3,.055,r*1.9);
  }
}

function fox(p){
  const red=fur(0xd9692a),white=fur(0xf6ead7),sock=0x3a2620;
  const body=group(p);
  barrel(body,red,.17,.2,.5,.58);
  ball(body,white,0,.55,.38,.125,.17,.13);
  legs(body,red,sock,.1,.33,.52,.036,sock);
  line(body,red,[[0,.62,-.44],[.06,.5,-.7],[.16,.36,-.94],[.2,.33,-1.12]],.105,14);
  ball(body,red,.15,.37,-.9,.13,.13,.24);
  ball(body,white,.215,.33,-1.17,.085,.085,.15);
  cylinder(body,red,0,.74,.44,.1,.14,.32).rotation.x=.55;
  batch(body);
  const head=group(p,0,.92,.56);
  ball(head,red,0,0,0,.155,.135,.155);
  ball(head,white,0,-.05,.09,.1,.07,.12);
  const nose=cylinder(head,red,0,-.025,.2,.028,.085,.26);
  nose.rotation.x=Math.PI/2;
  ball(head,white,0,-.055,.19,.05,.03,.12);
  ball(head,black,0,-.02,.335,.029,.025,.023);
  for(const d of [-1,1]){
    const ear=cylinder(head,red,d*.093,.165,-.02,.006,.066,.2);
    ear.rotation.z=-d*.17;ear.scale.z=.55;
    const tip=cylinder(head,sock,d*.107,.237,-.018,.004,.027,.075);
    tip.rotation.z=-d*.17;tip.scale.z=.7;
    cylinder(head,white,d*.092,.145,.014,.004,.038,.13).rotation.z=-d*.17;
  }
  batch(head);
  return {head,eyes:eyes(head,.066,.03,.132,.024,0xc6ff7a)};
}

function owl(p){
  const brown=fur(0x9a6a3c),bark=0x5b4230,pale=fur(0xdcb988),deep=0x4d3220;
  const stump=group(p);
  cylinder(stump,bark,0,.42,0,.31,.4,.9);
  cylinder(stump,0xb98d5a,0,.875,0,.29,.31,.03);
  for(let i=0;i<5;i++)ball(stump,bark,.36*Math.cos(i*1.26),.05,.36*Math.sin(i*1.26),.19,.13,.19);
  batch(stump);
  const body=group(p,0,.9,0);
  ball(body,brown,0,.47,0,.27,.45,.25);
  ball(body,pale,0,.45,.09,.2,.35,.18);
  for(let i=0;i<20;i++){
    const row=i>>2,x=(i%4-1.5)*.085+(row%2)*.02;
    ball(body,deep,x,.27+row*.1,.262-.9*x*x-.02*Math.abs(row-2),.013,.038,.012);
  }
  for(const d of [-1,1]){
    ball(body,fur(0x74492a),d*.235,.46,-.03,.08,.38,.2).rotation.z=d*.1;
    for(let i=0;i<3;i++)ball(body,0xd6a53e,d*.1+(i-1)*.034,.025,.15,.016,.022,.06);
  }
  ball(body,fur(0x74492a),0,.13,-.2,.13,.24,.07);
  batch(body);
  const head=group(p,0,1.84,.02);
  ball(head,brown,0,0,0,.265,.215,.215);
  for(const d of [-1,1]){
    ball(head,pale,d*.105,.005,.142,.118,.127,.075);
    ball(head,deep,d*.105,.012,.186,.082,.087,.04);
    const tuft=cylinder(head,fur(0x5f3c22),d*.165,.23,0,.005,.05,.23);
    tuft.rotation.z=-d*.42;
  }
  const beak=cylinder(head,0x2e2620,0,-.055,.235,.032,.004,.1);
  beak.rotation.x=.25;
  batch(head);
  const shine=eyes(head,.105,.014,.208,.058,0xffb52e);
  for(const d of [-1,1])ball(head,black,d*.105,.014,.248,.025,.028,.012);
  return {head,eyes:shine,perch:true};
}

function hooked(p,d,points,r){
  line(p,0x241d19,points.map(([x,y,z])=>[d*x,y,z]),r,12);
}

function chamois(p){
  const coat=fur(0x7b5a3c),dark=fur(0x3a2a20),pale=fur(0xf0dfc0);
  const body=group(p);
  barrel(body,coat,.27,.33,.72,1.2,.1);
  line(body,dark,[[0,1.52,.52],[0,1.53,0],[0,1.47,-.55]],.045,10);
  legs(body,coat,dark,.16,.48,1.02,.05,0x1f1814);
  ball(body,dark,0,1.27,-.73,.05,.14,.07);
  ball(body,pale,0,1.14,-.68,.13,.15,.07);
  const neck=cylinder(body,coat,0,1.6,.72,.13,.22,.66);
  neck.rotation.x=.52;
  batch(body);
  const head=group(p,0,1.95,.93);
  ball(head,pale,0,0,0,.135,.135,.17);
  ball(head,pale,0,-.075,.19,.085,.08,.17);
  ball(head,coat,0,.075,-.02,.13,.085,.15);
  ball(head,black,0,-.07,.345,.045,.035,.03);
  for(const d of [-1,1]){
    line(head,dark,[[d*.085,.06,.06],[d*.105,0,.14],[d*.068,-.06,.28]],.028,7);
    hooked(head,d,[[.055,.1,0],[.07,.3,.03],[.085,.47,.01],[.095,.52,-.08],[.1,.44,-.14]],.019);
    ball(head,coat,d*.175,.12,-.06,.1,.045,.035).rotation.z=d*.62;
  }
  batch(head);
  return {head,eyes:eyes(head,.104,.028,.118,.03,0xa8f0ff)};
}

// The stag rests in the grass with his legs folded, antlers held high.
function stag(root){
  const p=group(root,0,-1.24,0);
  const coat=fur(0x8d5a34),dark=fur(0x5f3e28),pale=fur(0xd9bd92);
  const body=group(p);
  barrel(body,coat,.4,.48,1.08,1.98,.11);
  ball(body,pale,0,1.98,-1.0,.22,.27,.12);
  ball(body,dark,0,2.12,-1.08,.055,.16,.06);
  for(const d of [-1,1]){
    ball(body,coat,d*.36,1.62,-.52,.17,.3,.46).rotation.x=.25;
    line(body,dark,[[d*.42,1.45,-.3],[d*.5,1.33,.1],[d*.44,1.31,-.32],[d*.42,1.31,-.62]],.075,12);
    ball(body,coat,d*.27,1.66,.72,.15,.26,.24);
    line(body,dark,[[d*.3,1.55,.82],[d*.34,1.36,1.32],[d*.33,1.31,.95],[d*.33,1.31,.68]],.07,12);
    ball(body,0x211813,d*.42,1.3,-.68,.075,.06,.11);
    ball(body,0x211813,d*.33,1.3,.6,.07,.06,.11);
  }
  const neck=cylinder(body,dark,0,2.72,1.05,.19,.36,1.12);
  neck.rotation.x=.5;
  ball(body,dark,0,2.35,.93,.32,.42,.33);
  batch(body);
  const head=group(p,0,3.28,1.36);
  ball(head,coat,0,0,0,.19,.19,.25);
  ball(head,coat,0,-.1,.27,.115,.11,.25);
  ball(head,pale,0,-.17,.27,.085,.055,.2);
  ball(head,black,0,-.075,.505,.07,.05,.04);
  for(const d of [-1,1]){
    ball(head,coat,d*.28,.1,-.09,.17,.065,.05).rotation.z=d*.35;
    const horn=(points,r)=>line(head,0xa98a63,points.map(([x,y,z])=>[d*x,y,z]),r,12);
    horn([[.09,.16,-.04],[.33,.46,-.2],[.52,.88,-.24],[.44,1.35,-.12],[.31,1.62,-.02]],.034);
    horn([[.14,.22,-.07],[.2,.38,.18],[.23,.6,.3]],.024);
    horn([[.36,.52,-.21],[.5,.62,.04],[.55,.82,.14]],.024);
    horn([[.52,.92,-.24],[.72,1.05,-.12],[.78,1.27,-.05]],.022);
    horn([[.45,1.32,-.13],[.6,1.46,-.1],[.64,1.62,-.05]],.02);
  }
  batch(head);
  return {head,eyes:eyes(head,.145,.035,.175,.042,0xd9ff8a)};
}

const kinds={fox,owl,chamois,stag};
export function animal(parent,kind){
  const root=group(parent),body=group(root);
  const {head,eyes:shine,perch}=kinds[kind](body);
  root.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  // Before the lamp arrives only the eyes float in the dark.
  const parts=[];
  body.traverse(o=>{if(o.isMesh&&o.parent!==shine)parts.push(o);});
  return {
    root,shine,
    head(){
      root.updateWorldMatrix(true,true);
      return head.getWorldPosition(new T.Vector3());
    },
    show(lit){
      for(const o of parts)o.visible=lit;
      // In the dark the reflection looks wider than the eye.
      for(const eye of shine.children)eye.scale.copy(eye.userData.size).multiplyScalar(lit?1:2.5);
    },
    animate(t){
      head.rotation.y=(perch?.75:.3)*Math.sin(t*.62)*(perch?Math.abs(Math.sin(t*.31)):1);
      head.rotation.x=.05*Math.sin(t*1.7);
      shine.visible=t%3.7>.16;
      if(!perch)body.scale.y=1+.006*Math.sin(t*2.6);
    }
  };
}
