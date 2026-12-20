import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,ball,line,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {butterfly} from './butterflies.js';

const flowers=[
  {count:5,width:.254,root:'#af1543',tip:'#ff8bac'},
  {count:19,width:.063,root:'#e9c786',tip:'#fffffb'},
  {count:26,width:.049,root:'#632192',tip:'#c191ff'}
];

// A curved sheet with a raised rim. Local +Y runs from the base to the tip.
function blade(width,length,leaf=false){
  const geo=new T.PlaneGeometry(1,1,6,detail?14:9);
  const {position,uv}=geo.attributes;
  for(let j=0;j<position.count;j++){
    const t=uv.getY(j),u=uv.getX(j)*2-1;
    const edge=Math.sin(Math.PI*t)**(leaf?.94:.54);
    const w=width*edge*(leaf?1:.55+.64*t);
    const arch=leaf?.104*Math.sin(Math.PI*t):.086*t*t;
    position.setXYZ(j,u*w,t*length,arch+Math.abs(u)*w*.36);
  }
  geo.computeVertexNormals();
  return geo;
}

function tissue(root,tip,leaf=false){
  const map=paint(96,192,c=>{
    const tint=c.createLinearGradient(0,192,0,0);
    tint.addColorStop(0,root);
    tint.addColorStop(.82,tip);
    c.fillStyle=tint;
    c.fillRect(0,0,96,192);
    c.strokeStyle=leaf?'#d8fb8277':'#ffffff53';
    for(let i=1;i<=8;i++){
      c.beginPath();
      c.moveTo(48,leaf?i*21:192);
      if(leaf){
        c.lineTo(0,i*21-44);
        c.moveTo(48,i*21);
        c.lineTo(96,i*21-44);
      }else c.quadraticCurveTo(i*11,123,i*11,0);
      c.stroke();
    }
    if(leaf)c.fillRect(46,0,4,192);
  });
  return new T.MeshLambertMaterial({map,side:T.DoubleSide});
}

export function leaves(parent,rosette=false){
  const leaf=blade(.101,rosette?.6:.46,true);
  const green=tissue('#215521','#77b635',true);
  for(let k=0;k<(rosette?8:4);k++){
    const angle=rosette?k*Math.PI/4:(k%2?1:-1)*1.25;
    const base=group(parent,0,rosette?.07:.18+k*.166,0);
    if(rosette)base.rotation.y=angle;
    const item=mesh(base,green,leaf,0,0,0);
    item.rotation.set(rosette?1.12+.16*Math.cos(k*3):-.28,.12,rosette?0:angle,'ZXY');
    item.scale.setScalar(1-.09*(k%4));
  }
}

export function meadowFlower(parent,i){
  const plant=group(parent),stalk=group(plant);
  const {count,width,root,tip}=flowers[i];
  const petal=blade(width,.41);
  const silk=tissue(root,tip);
  const pollen=new T.IcosahedronGeometry(1,0);
  function bloom(x,h,z,scale,tilt){
    line(stalk,0x467c2a,[[0,0,0],[-.04+x*.21,h*.45,z*.31],[x,h,z]],.022*scale,9);
    const face=group(stalk,x,h,z);
    face.rotation.set(-.6,tilt,.25);
    face.scale.setScalar(scale);
    ball(face,0x648626,0,0,-.055,.16,.16,.09);
    for(let j=0;j<count;j++){
      const ray=group(face);
      ray.rotation.z=j*Math.PI*2/count;
      const pet=mesh(ray,silk,petal,0,.074,0);
      pet.rotation.x=.14*Math.sin(j*4)-.09;
      pet.scale.y=.94+.085*Math.cos(j*2.7);
    }
    ball(face,0xdf7815,0,0,.052,.147,.147,.078);
    for(let j=0;j<42;j++){
      const a=j*2.4,r=.139*Math.sqrt(j/42);
      ball(face,j%3?0xffc326:0xffe066,r*Math.cos(a),r*Math.sin(a),
        .142-.054*j/42,.021,.023,.032,pollen);
    }
  }
  bloom(0,1.1,0,1,0);
  bloom(-.49,.643,-.095,.48,-.41);
  line(stalk,0x447820,[[0,.03,0],[.28,.36,.065],[.448,.73,.01]],.016,9);
  ball(stalk,0x538329,.45,.745,0,.077,.113,.082).rotation.z=-.42;
  ball(stalk,silk,.48,.809,0,.059,.079,.061).rotation.z=-.42;
  leaves(stalk);
  batch(stalk);
  const flap=butterfly(plant,i);
  return (t,air)=>{
    plant.rotation.z=.049*Math.sin(1.7*t+i)+.017*Math.sin(t*3.1);
    flap(t,air);
  };
}
