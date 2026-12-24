import * as T from './vendor/three.module.min.js';
import {group,box,ball,mesh,light,paint,detail} from './shared/art.js?v=20261219-6';

// Small things the active missions share: puffs of snow, water or dust, a
// meter that floats over somebody's head and marks on the ground.
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// Closes the gap to a goal at the same rate on any device.
export const chase=(value,goal,rate,dt)=>value+(goal-value)*(1-Math.exp(-rate*dt));
export const turnTo=(root,angle,rate,dt)=>{
  const way=angle-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(way),Math.cos(way))*(1-Math.exp(-rate*dt));
};

export function puffs(parent,color,count=22,size=.13){
  const material=light(color),grain=new T.IcosahedronGeometry(1,0),n=detail?count:Math.ceil(count/2);
  const list=Array.from({length:n},()=>{
    const o=ball(parent,material,0,0,0,size,size,size,grain);
    o.visible=false;
    return {o,left:0,life:1,v:new T.Vector3()};
  });
  let next=0;
  return {
    burst(x,y,z,power=1,amount=n){
      for(let i=0;i<amount;i++){
        const p=list[next=(next+1)%n],a=next*2.4,r=.5+.5*((next*7)%5)/5;
        p.left=p.life=.55+.35*((next*3)%4)/4;
        p.o.position.set(x+.2*Math.cos(a),y+.05,z+.2*Math.sin(a));
        p.v.set(Math.cos(a)*r*1.9*power,(1.7+1.5*r)*power,Math.sin(a)*r*1.9*power);
      }
    },
    tick(dt){
      for(const p of list){
        p.left=Math.max(0,p.left-dt);
        p.o.visible=p.left>0;
        if(!p.left)continue;
        p.v.y-=7.5*dt;
        p.o.position.addScaledVector(p.v,dt);
        p.o.scale.setScalar(size*(.35+.65*p.left/p.life));
      }
    }
  };
}

// A bar in a dark frame, always turned to the camera behind Bubu.
export function meter(parent,color=0x58c56a,w=1.7){
  const root=group(parent);
  box(root,light(0x17332c),0,0,0,w+.14,.3,.05);
  box(root,light(0xf5edd2),0,0,.03,w+.04,.2,.02);
  const fill=box(root,light(color),0,0,.05,w,.16,.02);
  return {root,fill,set(value,tint){
    const v=clamp(value,0,1);
    fill.visible=v>.004;
    fill.scale.x=w*v;
    fill.position.x=-w*(1-v)/2;
    if(tint!==undefined)fill.material.color.set(tint);
  }};
}

// A flat ring on the ground, a little above it.
export function hoop(parent,r,color,thick=.05){
  const o=mesh(parent,light(color),new T.TorusGeometry(r,thick,6,detail?48:28));
  o.rotation.x=-Math.PI/2;
  return o;
}
// A soft round patch: a shadow, a sunny spot, a hole. The simple renderer has
// no transparency, so there the colour itself is paler.
export function patch(parent,color,w,d=w,opacity=.5,ground=0xb59a78){
  const material=detail?new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}):
    light(new T.Color(color).lerp(new T.Color(ground),1-opacity));
  const o=mesh(parent,material,new T.CircleGeometry(1,detail?36:18));
  o.rotation.x=-Math.PI/2;
  o.scale.set(w,d,1);
  return o;
}
// A picture that hangs in the air and faces the hiker.
export function plate(parent,w,h,draw,px=256){
  const map=paint(px,Math.round(px*h/w),draw);
  return mesh(parent,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.02}),new T.PlaneGeometry(w,h));
}
