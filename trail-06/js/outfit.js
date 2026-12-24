import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,mat,line,cloth,paint,ball,box,cylinder,star,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hatLook,packLook} from '../../mountain/js/gear/gear.js';

// Bubu's hat and backpack, in the look chosen on the gear page.
const turned=(p,material,list)=>mesh(p,material,new T.LatheGeometry(list.map(v=>new T.Vector2(...v)),40));

function straw(){
  const map=paint(256,256,c=>{
    c.fillStyle='#e3c27a';
    c.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=16){
      c.fillStyle=(x+y)/16%2?'#f0d796':'#c9a558';
      c.fillRect(x+1,y+3,14,10);
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(8,3);
  return mat(0xffffff,map);
}
const hats={
  felt(p,main,shade){
    turned(p,main,[[.3,0],[.45,-.012],[.62,.02],[.7,.075],[.69,.095],[.6,.045],[.45,.02],[.36,.03]]);
    turned(p,main,[[.365,.01],[.36,.14],[.335,.27],[.27,.345],[.17,.335],[.08,.3],[.001,.29]]);
    turned(p,shade,[[.375,.03],[.378,.115],[.36,.12]]);
    // A flower of edelweiss, in felt.
    const flower=group(p,-.33,.085,-.21);
    flower.rotation.set(0,.98+Math.PI,0);
    for(let i=0;i<7;i++){
      const a=i/7*Math.PI*2;
      ball(flower,0xf6f4ec,.055*Math.cos(a),.055*Math.sin(a),.02,.046,.026,.014).rotation.z=a;
    }
    ball(flower,0xe0b52c,0,0,.032,.026,.026,.014);
  },
  bucket(p,main,shade){
    turned(p,main,[[.4,.02],[.385,.14],[.345,.27],[.27,.33],[.001,.345]]);
    turned(p,shade,[[.39,.05],[.5,.02],[.64,-.09],[.645,-.105],[.5,-.01],[.38,.02]]);
    turned(p,0xffffff,[[.394,.09],[.394,.102],[.385,.103]]);
  },
  cap(p,main,shade){
    turned(p,main,[[.435,-.04],[.44,.06],[.41,.18],[.33,.28],[.19,.345],[.001,.36]]);
    const peak=mesh(p,shade,new T.CylinderGeometry(.43,.43,.03,32,1,false,-.95,1.9),0,-.02,.2);
    peak.rotation.x=.16;
    ball(p,shade,0,.365,0,.04,.022,.04);
  },
  straw(p,main){
    const weave=straw();
    turned(p,weave,[[.3,0],[.5,.005],[.74,.03],[.76,.045],[.74,.05],[.5,.028],[.36,.03]]);
    turned(p,weave,[[.37,.01],[.365,.13],[.34,.25],[.26,.315],[.12,.335],[.001,.34]]);
    turned(p,main,[[.38,.03],[.381,.115],[.36,.12]]);
    for(const d of [-1,1])box(p,main,d*.05,.03,-.55,.07,.014,.32).rotation.y=d*.28;
  },
  bandana(p,main,shade){
    turned(p,main,[[.45,-.09],[.462,-.02],[.45,.1],[.39,.22],[.28,.305],[.14,.345],[.001,.355]]);
    for(let i=0;i<22;i++){
      const y=.1+.8*(i%5)/5,a=i*2.4,r=Math.sqrt(1-y*y);
      ball(p,0xffffff,.462*r*Math.cos(a),-.02+.37*y,.462*r*Math.sin(a),.024,.02,.024);
    }
    ball(p,shade,0,-.02,-.47,.075,.06,.06);
    for(const d of [-1,1]){
      const tail=box(p,shade,d*.09,-.13,-.55,.12,.025,.27);
      tail.rotation.set(-.75,d*.35,0);
    }
  }
};
function pattern(kind,main,shade){
  if(!kind||kind==='none')return mat(new T.Color(main),cloth);
  const map=paint(256,256,c=>{
    c.fillStyle=main;
    c.fillRect(0,0,256,256);
    c.fillStyle='#fff8e4d0';
    for(let i=0;i<4;i++){
      if(kind==='stripes'||kind==='checks')c.fillRect(0,i*64+20,256,22);
      if(kind==='checks')c.fillRect(i*64+20,0,22,256);
      for(let j=0;j<4;j++){
        const x=j*64+(i%2?16:48),y=i*64+32;
        if(kind==='dots'){c.beginPath();c.arc(x,y,12,0,7);c.fill();}
        if(kind==='stars'){
          c.beginPath();
          for(let k=0;k<10;k++)c.lineTo(x+Math.sin(k*Math.PI/5)*(k%2?8:19),y-Math.cos(k*Math.PI/5)*(k%2?8:19));
          c.fill();
        }
        if(kind==='mountains'){c.beginPath();c.moveTo(x-28,y+20);c.lineTo(x,y-20);c.lineTo(x+28,y+20);c.fill();}
      }
    }
  });
  return mat(0xffffff,map);
}
function charm(p,kind){
  if(!kind||kind==='none')return;
  line(p,0xc9c9c9,[[0,0,0],[.01,-.03,0],[0,-.07,0]],.009,5);
  if(kind==='edelweiss'){
    for(let i=0;i<6;i++)ball(p,0xf6f4ec,.045*Math.cos(i*1.05),-.13+.045*Math.sin(i*1.05),0,.036,.02,.014).rotation.z=i*1.05;
    ball(p,0xe0b52c,0,-.13,-.012,.022,.022,.014);
  }else if(kind==='compass'){
    cylinder(p,0xd4a017,0,-.135,0,.07,.07,.025).rotation.x=Math.PI/2;
    cylinder(p,0xfbf6e8,0,-.135,-.005,.054,.054,.03).rotation.x=Math.PI/2;
    box(p,0xd32f2f,0,-.135,-.022,.016,.08,.006).rotation.z=.6;
  }else if(kind==='bell'){
    turned(p,0xe0b52c,[[.001,-.07],[.035,-.08],[.048,-.13],[.07,-.17]]);
    ball(p,0x8a6a10,0,-.18,0,.02);
  }else for(let i=0;i<3;i++)box(p,[0x174684,0xffce22,0xde292c][i],-.045+i*.045,-.12,0,.045,.09,.012);
}
function backpack(body,look){
  const main=look?.main||'#2f8f6f',shade=look?.shade||'#22705a';
  // It lies on her back, the lid towards her head.
  const p=group(body,0,1.2,-.42),fabric=pattern(look?.pattern,main,shade),dark=mat(new T.Color(shade),cloth);
  p.rotation.x=.1;
  box(p,fabric,0,0,0,.66,.36,.66,.13);
  box(p,dark,0,.03,.27,.69,.4,.2,.09);
  box(p,dark,0,.17,-.09,.42,.14,.38,.06);
  box(p,fabric,0,.2,-.09,.35,.13,.31,.055);
  for(const d of [-1,1]){
    box(p,dark,d*.35,-.03,-.06,.13,.24,.4,.06);
    line(p,shade,[[d*.2,.19,.3],[d*.33,-.02,.46],[d*.4,-.36,.42],[d*.42,-.62,.26]],.035,14);
    box(p,0xf3e6c4,d*.17,.22,.27,.035,.02,.19);
  }
  // A rolled sleeping mat.
  const roll=cylinder(p,0x4a86c9,0,.02,-.42,.115,.115,.74);
  roll.rotation.z=Math.PI/2;
  for(const d of [-1,1]){
    cylinder(p,0x2f5f98,d*.372,.02,-.42,.07,.07,.01).rotation.z=Math.PI/2;
    cylinder(p,0xf3e6c4,d*.2,.02,-.42,.122,.122,.035).rotation.z=Math.PI/2;
  }
  const hang=group(p,.24,.1,-.55);
  charm(hang,look?.charm);
  batch(hang);
  return hang;
}

export const gear={walk:null};
export function dress(bubu){
  const head=bubu.antennae.parent,cap=group(head,0,1.03,.2),{kind,main,shade}=hatLook();
  cap.rotation.x=-.2;
  cap.scale.z=1/.75;
  hats[kind](cap,mat(new T.Color(main),cloth),mat(new T.Color(shade),cloth));
  batch(cap);
  const pack=group(bubu.body),hang=backpack(pack,packLook()),holder=hang.parent;
  holder.remove(hang);
  batch(pack);
  const swing=group(pack,.24,1.24,-.98);
  swing.add(hang);
  hang.position.set(0,0,0);
  gear.walk=(time,moving)=>{swing.rotation.set(moving?.25*Math.sin(time*9):0,0,.12*Math.sin(time*2.3)+(moving?.3*Math.sin(time*13):0));};
}
