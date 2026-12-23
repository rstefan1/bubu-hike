import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mat,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';

// Small seeded sequence: a plant looks the same wherever it is planted.
function sequence(seed){
  return ()=>((seed=seed*16807%2147483647)/2147483647);
}

export function beech(p){
  const rand=sequence(31),bark=0x9b968e,leaves=[0x6fae35,0x86c244,0x5a982d];
  line(p,bark,[[0,-.1,0],[.03,.6,0],[-.04,1.3,.02],[.02,2.05,0]],.085,14);
  for(let i=0;i<7;i++){
    const a=i*2.4,y=.95+i*.17,r=.62-i*.035;
    line(p,bark,[[0,y-.16,0],[Math.cos(a)*r*.5,y+.07,Math.sin(a)*r*.5],[Math.cos(a)*r,y+.22,Math.sin(a)*r]],.028,8);
  }
  // Broad pointed leaves stand out from a soft inner crown.
  const leaf=new T.OctahedronGeometry(1,0);
  for(let i=0;i<9;i++){
    const a=i*2.4,r=i?.4:0;
    ball(p,leaves[2],Math.cos(a)*r,1.52+(i%3)*.27,Math.sin(a)*r,.4,.34,.4);
  }
  for(let i=0;i<(detail?210:80);i++){
    const y=1-2*(i+.5)/(detail?210:80),r=Math.sqrt(1-y*y),a=i*2.39996;
    const o=ball(p,leaves[i%3],Math.cos(a)*r*.79,1.79+y*.72,Math.sin(a)*r*.79,.115,.014,.075,leaf);
    o.rotation.set(rand()*1.4-.7,-a+rand(),rand()*1.6-.8);
  }
  batch(p);
}

export function spruceSapling(p){
  const greens=[0x24573a,0x2f6b43,0x1f4a33];
  cylinder(p,0x6a4830,0,.9,0,.03,.1,2);
  const needle=new T.ConeGeometry(1,1,4);
  const tiers=detail?11:7;
  for(let i=0;i<tiers;i++){
    const t=i/(tiers-1),y=.42+t*1.85,r=.93*(1-t)**.85+.09;
    ball(p,greens[2],0,y,0,r*.5,.13,r*.5);
    const n=Math.round(7+(1-t)*7);
    for(let k=0;k<n;k++){
      const a=k*Math.PI*2/n+i*.7;
      const twig=group(p,Math.cos(a)*r*.5,y-r*.13,Math.sin(a)*r*.5);
      twig.rotation.set(0,-a,-Math.PI/2-.33);
      ball(twig,greens[(i+k)%3],0,0,0,.105,r*1.05,.05,needle);
    }
  }
  ball(p,greens[1],0,2.5,0,.055,.42,.055,needle);
  batch(p);
}

const pine=[0x2d6238,0x3b7a44,0x245030];
// The bushes of the slopes are repeated by the hundred: rich=false keeps
// their outline with a fraction of the triangles.
export function dwarfPine(p,rich=true){
  const rand=sequence(17),stems=rich?9:6;
  const needle=new T.ConeGeometry(1,1,rich?4:3,1,!rich),core=new T.OctahedronGeometry(1,0);
  for(let i=0;i<stems;i++){
    const a=i*2.4,l=.8+rand()*.42,h=.42+rand()*.42;
    const tip=[Math.cos(a)*l,h,Math.sin(a)*l];
    if(rich)line(p,0x694a35,[[0,.02,0],[tip[0]*.55,.1,tip[2]*.55],[tip[0]*.93,h*.5,tip[2]*.93],tip],.04,9);
    for(let j=0;j<3;j++){
      const at=1-j*.27,x=tip[0]*(.62+.38*at),z=tip[2]*(.62+.38*at),y=h*at+.05;
      const tuft=rich?(detail?13:6):8;
      if(rich)ball(p,pine[2],x,y,z,.13,.15,.13);
      else ball(p,pine[2],x,y-.05,z,.27,.25,.27,core);
      for(let k=0;k<tuft;k++){
        const b=k*2.4,lean=.35+.9*(k/tuft);
        const spray=group(p,x,y,z);
        spray.rotation.set(lean*Math.sin(b),0,-lean*Math.cos(b));
        ball(spray,pine[k%3],0,.17,0,rich?.034:.05,.39,rich?.034:.05,needle);
      }
    }
    if(rich&&i%3===0)ball(p,0x8a5b36,tip[0]*.9,h*.8,tip[2]*.9,.05,.08,.05);
  }
  batch(p);
}

export function alpineMeadow(p){
  const rand=sequence(53),blade=new T.ConeGeometry(1,1,3);
  const greens=[0x7da541,0x95b84d,0x628c37],petals=[0xffd23d,0x3f62e8,0xf46ea6,0xffffff];
  ball(p,0x6c8b3a,0,-.03,0,.96,.11,.82);
  for(let i=0;i<(detail?190:70);i++){
    const a=i*2.4,r=.92*Math.sqrt(rand()),h=.2+rand()*.32;
    const o=ball(p,greens[i%3],Math.cos(a)*r,h*.5,Math.sin(a)*r*.86,.017,h,.017,blade);
    o.rotation.set(rand()*.6-.3,0,rand()*.6-.3);
  }
  for(let i=0;i<15;i++){
    const a=i*2.4+1,r=.8*Math.sqrt((i+.5)/15),x=Math.cos(a)*r,z=Math.sin(a)*r*.86,h=.36+rand()*.22;
    cylinder(p,greens[2],x,h/2,z,.009,.011,h,5);
    for(let k=0;k<5;k++){
      const b=k*Math.PI*.4;
      ball(p,petals[i%4],x+.058*Math.cos(b),h,z+.058*Math.sin(b),.05,.022,.05);
    }
    ball(p,i%4?0xffc62b:0xd9791d,x,h+.018,z,.03);
  }
  batch(p);
}

// The three white flowers of the ledges, all built to be seen up close.
const wool=mat(0xf1f1e6),down=mat(0xd9ddd0),sage=0x8fa283;
export function edelweiss(p){
  cylinder(p,sage,0,.3,0,.022,.03,.62);
  for(let i=0;i<6;i++){
    const o=ball(p,sage,.1*Math.cos(i*2.4),.1+i*.065,.1*Math.sin(i*2.4),.13,.018,.036);
    o.rotation.set(0,-i*2.4,.5);
  }
  const head=group(p,0,.62,.02);
  head.rotation.x=1.02;
  // Two rings of uneven woolly points round a cluster of small yellow heads.
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7+.1,long=i%2?.29:.4+.035*Math.sin(i*2.3);
    const ray=group(head,0,i%2?.028:0,0);
    ray.rotation.y=a;
    ball(ray,i%2?wool:down,long*.56,0,0,long*.52,.03,.07);
    ball(ray,wool,long*.5,.018,0,long*.43,.025,.045);
    for(let k=0;k<4;k++)ball(ray,wool,long*(.25+k*.2),.034,(k%2?1:-1)*.03,.034,.018,.021);
  }
  for(let i=0;i<7;i++){
    const a=i*Math.PI/3,r=i===6?0:.092;
    ball(head,0xe9d58a,r*Math.cos(a),.07,r*Math.sin(a),.052,.04,.052);
    for(let k=0;k<5;k++)ball(head,0xf0b72f,r*Math.cos(a)+.026*Math.cos(k*1.26),.106,r*Math.sin(a)+.026*Math.sin(k*1.26),.0135);
  }
  batch(p);
}
export function daisy(p){
  cylinder(p,0x4f8636,0,.33,0,.018,.024,.68);
  for(let i=0;i<4;i++)ball(p,0x4f8636,.11*Math.cos(i*2.4),.08+i*.06,.11*Math.sin(i*2.4),.13,.02,.045).rotation.y=-i*2.4;
  const head=group(p,0,.68,.02);
  head.rotation.x=1.02;
  for(let i=0;i<20;i++){
    const ray=group(head);
    ray.rotation.y=i*Math.PI/10;
    ball(ray,0xffffff,.25,0,0,.155,.015,.036);
  }
  ball(head,0xffc21e,0,.025,0,.125,.065,.125);
  for(let i=0;i<26;i++){
    const r=.105*Math.sqrt(i/26);
    ball(head,0xee9d14,r*Math.cos(i*2.4),.083-r*.25,r*Math.sin(i*2.4),.012);
  }
  batch(p);
}
export function yarrow(p){
  const green=0x5f8a4a;
  cylinder(p,green,0,.26,0,.021,.028,.54);
  for(let i=0;i<6;i++){
    const a=i*2.4,feather=group(p,0,.08+i*.06,0);
    feather.rotation.y=-a;
    for(let k=1;k<6;k++)for(const d of [-1,1])ball(feather,green,k*.042,0,d*.022,.024,.006,.026).rotation.y=d*.6;
  }
  for(let i=0;i<19;i++){
    const a=i*2.4,r=.31*Math.sqrt(i/19),x=r*Math.cos(a),z=r*Math.sin(a)*.8,y=.7-r*.18;
    line(p,green,[[0,.48,0],[x*.6,.58,z*.6],[x,y,z]],.009,5);
    for(let k=0;k<5;k++)ball(p,0xffffff,x+.034*Math.cos(k*1.26),y+.02,z+.034*Math.sin(k*1.26)+.012,.027,.021,.027);
    ball(p,0xe8dba4,x,y+.036,z+.012,.017);
  }
  batch(p);
}
