import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,mesh,mat,light,star,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {skin,blob} from '../../mountain/three/people.js';
import {signById} from '../../mountain/js/missions/spring-signs-friend.js';
import {gear} from './outfit.js';
import {center,height} from './path.js';

// The signs of spring that Bubu notes on her way. The last stop shows them on
// one page (see mountain-shadow-mission.js). They stay where they grow.
const hike='hike/trail-06/toaca';
export const album=hike+'/spring';
export const spots=[
  ['squill',14,-3.2],['brimstone',35,-3.2],['beech-buds',42,3.2],['fern',58.3,-3.2],['catkins',89.5,-3.1],['bee',98,3.2],
  ['frogspawn',134,3],['globeflower',139.5,-3.1],['melting',156,3.1],['snowdrops',161,-3.1],['crocus',182,3.1],['icicle',232,-3.2]
];
const green=0x4f8a3a,pale=0x8fbf52;
const leaf=(p,x,z,turn,l=.3,color=green,lean=.5)=>{
  const o=ball(p,color,x+.5*l*lean*Math.sin(turn),l*.5,z+.5*l*lean*Math.cos(turn),.028,l*.55,.012);
  o.rotation.set(lean*Math.cos(turn),turn,-lean*Math.sin(turn));
  return o;
};
const around=(n,r,f)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.4)/n);f(q*Math.cos(a),q*Math.sin(a),i,a);}};
// A flower with n petals, open to the side it is turned to.
function bloom(p,x,y,z,r,color,n=6,heart=0xf2c230,cup=.35,turn=0,tip=.5){
  const o=group(p,x,y,z);
  o.rotation.set(tip,turn,0,'YXZ');
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2,q=group(o);
    q.rotation.y=a;
    const petal=ball(q,color,0,r*.35*cup+.01,r*.55,r*.3,r*.09,r*.55);
    petal.rotation.x=-cup;
  }
  if(heart!==null)ball(o,heart,0,r*.16,0,r*.2,r*.14,r*.2);
  return o;
}
const models={
  squill(p){
    around(9,.5,(x,z,i,a)=>{
      const h=.28+.05*(i%3);
      for(const d of [-1,1])leaf(p,x,z,a+d*1.2,.26,green,.6);
      line(p,0x5a6f3a,[[x,0,z],[x+.02,h*.6,z],[x+.03*Math.cos(a),h,z]],.012,5);
      for(let k=0;k<3;k++)bloom(p,x+.05*Math.cos(k*2.1+a),h-.05*k,z+.05*Math.sin(k*2.1+a),.075,0x4d6fe0,6,0x2b3fa0,.2,k*2.1,.7);
    });
  },
  brimstone(p){
    around(5,.36,(x,z,i,a)=>{
      leaf(p,x,z,a,.22,green,.8);
      line(p,green,[[x,0,z],[x,.24,z]],.012,3);
      bloom(p,x,.25,z,.09,0xf6e06a,5,0xe0a52c,.2,a,.3);
    });
    const fly=group(p,0,.75,.05);
    skin(fly,[blob(0xdfe3b0,[0,0,0],[.022,.024,.12],.02),blob(0xb8b98a,[0,.006,.11],[.024,.024,.03],.02)],[-.06,-.06,-.18],[.12,.12,.38],.4);
    const shape=new T.Shape();
    shape.moveTo(0,.07);shape.quadraticCurveTo(.16,.2,.3,.17);shape.quadraticCurveTo(.25,.03,.2,-.02);
    shape.quadraticCurveTo(.23,-.12,.15,-.18);shape.quadraticCurveTo(.05,-.16,0,-.05);
    const geo=new T.ShapeGeometry(shape,8);
    geo.rotateX(Math.PI/2);
    const yellow=new T.MeshLambertMaterial({color:0xf3f05a,side:T.DoubleSide}),spot=light(0xe08a2c);
    fly.userData.live=true;
    fly.wings=[-1,1].map(d=>{
      const w=group(fly);
      const o=mesh(w,yellow,geo);
      o.scale.x=d;
      ball(w,spot,d*.17,.004,.05,.014,.004,.014);
      ball(w,spot,d*.14,.004,-.1,.014,.004,.014);
      return w;
    });
    return time=>{
      fly.position.set(.18*Math.sin(time*.9),.72+.12*Math.sin(time*1.7),.05+.16*Math.cos(time*.7));
      fly.rotation.y=time*.4;
      fly.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.35+.75*Math.sin(time*11));});
    };
  },
  'beech-buds'(p){
    line(p,0x8f887c,[[0,0,0],[.04,.5,.02],[-.05,1.0,0],[.02,1.45,.02]],.035,14);
    for(let i=0;i<7;i++){
      const y=.45+i*.15,a=i*2.4,l=.42-.03*i,x=l*Math.cos(a),z=l*Math.sin(a);
      line(p,0x8f887c,[[0,y,0],[x*.6,y+.1,z*.6],[x,y+.22,z]],.014,6);
      // Long pointed buds, some of them already open.
      const bud=ball(p,0xb27a45,x,y+.28,z,.022,.085,.022);
      bud.rotation.set(.3*Math.sin(a),0,-.3*Math.cos(a));
      if(i%3)for(let k=0;k<4;k++){
        const o=ball(p,k%2?0xb8de6a:0x9fce54,x+.09*Math.cos(k*1.57+a),y+.3+.03*(k%2),z+.09*Math.sin(k*1.57+a),.1,.012,.06);
        o.rotation.set(.2,-k*1.57-a,.35);
      }
    }
  },
  fern(p){
    for(let i=0;i<6;i++){
      const a=i*1.05,h=.55+.12*(i%3),points=[];
      for(let k=0;k<=8;k++)points.push([(.05+.12*(k/8)**2)*Math.cos(a),h*k/8,(.05+.12*(k/8)**2)*Math.sin(a)]);
      // The tip is still rolled up like a snail.
      const [tx,ty,tz]=points.at(-1);
      for(let k=1;k<=12;k++){
        const t=k*.62,r=.1*(1-k/15);
        points.push([tx+(.1-r*Math.cos(t))*Math.cos(a),ty+r*Math.sin(t),tz+(.1-r*Math.cos(t))*Math.sin(a)]);
      }
      line(p,i%2?pale:0x76a83f,points,.024,46);
      for(let k=2;k<8;k++)for(const d of [-1,1]){
        const [x,y,z]=points[k],o=ball(p,pale,x-d*.045*Math.sin(a),y,z+d*.045*Math.cos(a),.05,.012,.022);
        o.rotation.set(0,-a+Math.PI/2,d*.6);
      }
    }
    around(7,.4,(x,z,i,a)=>{ball(p,0x9a6b3c,x,.03,z,.11,.015,.07).rotation.y=a;});
  },
  catkins(p){
    for(let i=0;i<7;i++){
      const a=i*.9,h=1.0+.13*(i%3),x=.42*Math.cos(a),z=.3*Math.sin(a);
      line(p,0x8a5a34,[[0,0,0],[x*.35,h*.5,z*.35],[x,h,z]],.02,10);
      for(let k=0;k<5;k++){
        const t=.45+k*.13,b=a+k*2.2,px=x*t*t+.05*Math.cos(b),pz=z*t*t+.05*Math.sin(b);
        const soft=ball(p,k%2?0xe9e6da:0xf3ecc0,px,h*t+.03,pz,.038,.062,.038);
        soft.rotation.set(.4*Math.sin(b),0,-.4*Math.cos(b));
      }
    }
  },
  bee(p){
    around(4,.34,(x,z,i,a)=>{
      for(let k=0;k<4;k++)leaf(p,x,z,a+k*1.57,.2,green,1);
      line(p,pale,[[x,0,z],[x,.26+.05*i,z]],.016,3);
      const y=.28+.05*i;
      for(let k=0;k<16;k++)ball(p,k%2?0xffd22e:0xf5b81c,x+.075*Math.cos(k*2.4)*Math.sqrt(k/16),y,z+.075*Math.sin(k*2.4)*Math.sqrt(k/16),.03,.016,.03);
    });
    const fly=group(p,0,.62,0);
    fly.userData.live=true;
    skin(fly,[blob(0xe8a52a,[0,0,-.075],[.06,.058,.1],.04),blob(0xb98a4a,[0,.012,.05],[.055,.055,.055],.03),blob(0x2a2019,[0,0,.12],[.038,.04,.034],.02)],
      [-.12,-.12,-.24],[.24,.24,.44],.4,(x,y,z,n,c)=>{if(z<.0&&Math.sin(z*105)>.15)c.setHex(0x2a2019);});
    const wings=[-1,1].map(d=>{
      const w=group(fly,0,.05,.03);
      ball(w,0xe6f1f6,d*.09,.02,-.03,.085,.006,.045).rotation.y=d*.5;
      return w;
    });
    return time=>{
      fly.position.set(.24*Math.sin(time*1.1),.58+.05*Math.sin(time*3.1),.2*Math.sin(time*1.6));
      fly.rotation.y=time*1.1;
      wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.3+.6*Math.sin(time*42));});
    };
  },
  frogspawn(p){
    ball(p,0x3f6f78,0,.015,0,.85,.03,.62,new T.SphereGeometry(1,26,8));
    around(16,1,(x,z,i,a)=>{ball(p,i%2?0x8f897e:0xa8a296,.9*Math.cos(a),.03,.66*Math.sin(a),.13,.08,.11).rotation.y=a;});
    const jelly=mat(0xbcd3d4,null,.8);
    around(34,.4,(x,z,i)=>{
      const y=.055+.02*(i%3);
      ball(p,jelly,x,y,z*.8,.052,.045,.052);
      ball(p,0x1b1a18,x,y+.036,z*.8,.02,.014,.02);
    });
  },
  globeflower(p){
    around(8,.42,(x,z,i,a)=>{
      const h=.36+.06*(i%3);
      for(let k=0;k<3;k++)leaf(p,x,z,a+k*2.1,.24,0x3f7a34,.9);
      line(p,0x5a8a3a,[[x,0,z],[x+.02,h,z]],.014,4);
      const o=group(p,x+.02,h+.05,z);
      // Round like a ball, the petals closed over each other.
      ball(o,0xffcf1f,0,0,0,.085,.08,.085);
      for(let k=0;k<6;k++)ball(o,k%2?0xffdd4a:0xf5bd12,.045*Math.cos(k*1.05),.012,.045*Math.sin(k*1.05),.05,.07,.05);
    });
  },
  melting(p){
    ball(p,0xf4f8ff,.1,.02,-.05,.8,.2,.55,lump(5,2,.12));
    ball(p,0xdce8f6,-.45,.0,.15,.42,.1,.34,lump(8,2,.14));
    ball(p,0x6fb2c4,.15,.02,.56,.62,.018,.16,new T.SphereGeometry(1,20,6));
    around(6,.4,(x,z,i,a)=>leaf(p,x-.5,z+.42,a,.16,pale,.5));
    const drops=Array.from({length:4},(_,i)=>{const o=group(p);o.userData.live=true;ball(o,0xa8dcec,0,0,0,.022,.034,.022);o.i=i;return o;});
    return time=>drops.forEach(o=>{
      const t=(time*.6+o.i*.27)%1;
      o.position.set(-.3+o.i*.27,.13-.12*t*t,.42+.05*t);
      o.scale.setScalar(.5+.6*t);
    });
  },
  snowdrops(p){
    ball(p,0xf4f8ff,0,-.02,0,.7,.13,.55,lump(3,2,.12));
    around(9,.42,(x,z,i,a)=>{
      const h=.36+.05*(i%3);
      for(const d of [-1,1])leaf(p,x,z,a+d,.26,0x4a8a5a,.45);
      line(p,0x6a9a4a,[[x,.05,z],[x,h,z],[x+.05*Math.cos(a),h+.03,z+.05*Math.sin(a)],[x+.09*Math.cos(a),h-.03,z+.09*Math.sin(a)]],.011,8);
      const bell=group(p,x+.09*Math.cos(a),h-.05,z+.09*Math.sin(a));
      ball(bell,0x7fb04a,0,.012,0,.024,.026,.024);
      for(let k=0;k<3;k++){
        const o=ball(bell,0xffffff,.032*Math.cos(k*2.1),-.055,.032*Math.sin(k*2.1),.03,.06,.03);
        o.rotation.set(-.35*Math.sin(k*2.1),0,.35*Math.cos(k*2.1));
      }
    });
  },
  crocus(p){
    around(11,.5,(x,z,i,a)=>{
      const h=.16+.04*(i%3),color=i%4?0x9a62d8:0xf6f2ff;
      for(let k=0;k<3;k++)leaf(p,x,z,a+k*2.1,.18,green,.7);
      cylinder(p,0xe6dcf4,x,h*.5,z,.016,.014,h,6);
      const o=group(p,x,h,z);
      for(let k=0;k<6;k++){
        const b=k*1.05,q=ball(o,color,.04*Math.cos(b),.075,.04*Math.sin(b),.034,.085,.034);
        q.rotation.set(.28*Math.sin(b),0,-.28*Math.cos(b));
      }
      ball(o,0xf08a1c,0,.1,0,.014,.05,.014);
    });
  },
  icicle(p){
    ball(p,0x8f8a83,0,.42,-.2,.7,.62,.45,lump(6,2,.2));
    ball(p,0xf2f7ff,.02,.93,-.12,.66,.13,.42,lump(4,2,.12));
    const ice=mat(0xbfe2f6,null,.9);
    for(let i=0;i<8;i++){
      const l=.22+.16*Math.sin(i*2.3)**2;
      cylinder(p,ice,-.5+i*.145,.86-l/2,.25+.04*Math.sin(i*1.9),.04,.004,l,7);
    }
    ball(p,0x9cc7dc,0,.015,.36,.4,.015,.14);
    const drop=group(p);
    drop.userData.live=true;
    ball(drop,0xd6f1ff,0,0,0,.022,.034,.022);
    return time=>{
      const t=(time*.55)%1,i=Math.floor(time*.55)%8;
      drop.position.set(-.5+i*.145,.5-.48*Math.max(0,t*1.4-.4)**2,.27);
      drop.scale.setScalar(.4+.7*Math.min(1,t*2.5));
    };
  }
};

export function springSigns(scene){
  const preview=new URLSearchParams(location.search).has('preview');
  let found=[];
  try{
    const kept=JSON.parse(localStorage.getItem(album)),saved=JSON.parse(localStorage.getItem(hike));
    // A new hike starts a new page.
    if(saved?.index&&Array.isArray(kept))found=kept.filter(id=>models[id]);
    else if(!preview)localStorage.removeItem(album);
  }catch{}
  const gold=light(0xffb01f);
  const items=spots.map(([id,s,d])=>{
    const x=center(s)+d,p=group(scene,x,height(s,x),-s),still=group(p),live=models[id](still);
    const moving=still.children.filter(o=>o.userData.live);
    still.remove(...moving);
    batch(still);
    if(moving.length)still.add(...moving);
    still.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=detail>0;});
    const high={'beech-buds':1.95,catkins:1.65,icicle:1.45,brimstone:1.35,fern:1.15,bee:1.1}[id]||.85,mark=star(p,gold,0,high,0,.16);
    p.scale.setScalar(1.25);
    return {id,s,x,p,mark,high,live,up:0};
  });
  let last=0;
  return ({s,x,moving,time,viewing,sound,say})=>{
    const dt=Math.min(.14,Math.max(0,time-last));
    last=time;
    gear.walk?.(time,moving);
    for(const o of items){
      o.p.visible=Math.abs(o.s-s)<52;
      if(!o.p.visible)continue;
      o.live?.(time);
      const noted=found.includes(o.id);
      if(noted)o.up=Math.min(1,o.up+dt/.9);
      o.mark.visible=!noted||o.up>0&&o.up<1;
      o.mark.rotation.y=time*(noted?9:2);
      o.mark.position.y=o.high+.07*Math.sin(time*4)+1.4*o.up;
      o.mark.scale.setScalar(1-.8*o.up);
      if(noted||viewing||Math.hypot(x-o.x,s-o.s)>2)continue;
      found.push(o.id);
      sound('sparkle');
      if(!preview)try{localStorage.setItem(album,JSON.stringify(found));}catch{}
      const {name,fact}=signById(o.id);
      say('Semn de primăvară '+found.length+' din '+spots.length+': '+name+'! '+fact,6.5);
    }
  };
}
