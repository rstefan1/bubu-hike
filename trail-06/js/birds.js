import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {skin,blob,limb} from '../../mountain/three/people.js';
import {ease} from './path.js';

// Four birds of the forest. Each one stands on y=0, faces +z, is about 1.2
// long before scaling and wears one skin, painted by the kind of bird.
const looks={
  cuckoo:{size:.62,tail:.42,wing:0x5f6b7a,eye:0xf2c230,beak:.17,upper:0x7c8794,
    paint(x,y,z,n,c){
      if(z>-.32&&n.y<.15&&y<.4&&n.z+.55>n.y)c.setHex(Math.sin(y*78)>.25?0x4f545c:0xf4f0e6);
      else if(z<-.42)c.setHex(Math.abs(Math.sin(z*26))>.94?0xffffff:0x3f4854);
    }},
  woodpecker:{size:.5,tail:.2,wing:0x1f1f24,eye:0x7a2a1c,beak:.26,upper:0x232328,
    paint(x,y,z,n,c){
      const side=Math.abs(x);
      if(y>.5&&z>.12&&y<.63&&side>.045)c.setHex(0xf6f1e6);
      else if(y>.55&&z<.12)c.setHex(0xd3281f);
      else if(y<.24&&z<.02&&z>-.32)c.setHex(0xd3281f);
      else if(n.z+.4*n.y<.35&&side>.09&&y>.33&&y<.5&&z<.1)c.setHex(0xf6f1e6);
      else if(z>-.05&&n.y<.35&&y<.5)c.setHex(0xe9dfca);
    }},
  tit:{size:.4,tail:.24,wing:0x5a7f9c,eye:0x111111,beak:.09,upper:0x7f9a52,
    paint(x,y,z,n,c){
      const side=Math.abs(x);
      if(y>.49&&side>.075&&y<.605&&z>.08)c.setHex(0xfdfbf2);
      else if(y>.48&&z>.0)c.setHex(0x1b1b20);
      else if(z>-.25&&n.y<.3&&y<.5)c.setHex(side<.03&&n.z>0?0x1b1b20:0xf4d332);
      else if(z<-.3)c.setHex(0x4e6f8a);
    }},
  chiffchaff:{size:.36,tail:.22,wing:0x6d6c40,eye:0x111111,beak:.08,upper:0x8b8c56,
    paint(x,y,z,n,c){
      if(y>.585&&y<.625&&z>.14)c.setHex(0xf3ecc0);
      else if(z>-.25&&n.y<.2&&y<.55)c.setHex(0xe9e2bd);
    }}
};
export function forestBird(parent,kind){
  const look=looks[kind],root=group(parent),body=group(root);
  root.scale.setScalar(look.size*1.45);
  const u=look.upper;
  skin(body,[
    limb(u,[0,.24,-.2],[0,.38,.1],.12,.165,.09),blob(u,[0,.32,-.04],[.155,.15,.24],.08),
    blob(u,[0,.555,.17],[.13,.125,.135],.1),
    blob(u,[0,.19-.1*look.tail,-.34-look.tail*.5],[.075,.028,.13+look.tail*.62],.07)
  ],[-.26,.02,-.98],[.52,.74,1.36],.86,look.paint);
  const beak=cylinder(body,kind==='tit'||kind==='woodpecker'?0x2a2a2e:0x6b5a3a,0,.55,.27+look.beak*.42,.004,.034,look.beak,8);
  beak.rotation.x=Math.PI/2;
  for(const d of [-1,1]){
    ball(body,look.eye,d*.098,.592,.235,.03,.03,.022);
    ball(body,0x0b0b0d,d*.107,.593,.246,.021,.021,.016);
    ball(body,0xffffff,d*.108,.602,.257,.007);
    line(body,0x6a5544,[[d*.06,.2,.0],[d*.065,.1,.03],[d*.065,.015,.02]],.014,6);
    for(const t of [-.05,0,.05])line(body,0x6a5544,[[d*.065,.015,.02],[d*.065+t,.012,.11]],.01,3);
  }
  const wings=[-1,1].map(d=>{
    const wing=group(body,d*.125,.42,.06);
    // Outstretched it is a flat fan of feathers.
    skin(wing,[blob(look.wing,[d*.2,0,-.04],[.21,.022,.12],.03),blob(look.wing,[d*.37,-.002,-.09],[.16,.014,.09],.05),blob(look.wing,[d*.22,-.004,-.13],[.17,.012,.09],.04)],
      [d>0?-.08:-.62,-.1,-.32],[.7,.2,.5],.7,(x,y,z,n,c)=>{
        const row=Math.sin(x*62+z*18);
        c.multiplyScalar(row>.55?.72:1);
        if(kind!=='chiffchaff'&&kind!=='cuckoo'&&z<-.03&&z>-.075&&Math.abs(x)>.08)c.setHex(0xf3f0e4);
      });
    return wing;
  });
  const parts=body.children.filter(o=>o.isMesh&&!o.material.vertexColors),fixed=group(body);
  fixed.add(...parts);
  batch(fixed);
  let last=0;
  return {root,animate(time,{fly=0,sing=0,drum=0}={}){
    wings.forEach((wing,i)=>{
      const d=i?1:-1,flap=d*(.12+.95*Math.sin(time*19));
      wing.rotation.set(-1.2*(1-fly),d*1.42*(1-fly),fly*flap-d*.12*(1-fly),'YXZ');
    });
    last+=(sing-last)*.3;
    body.rotation.x=.12*fly-.2*last*Math.abs(Math.sin(time*9))+drum*(.3+.24*Math.sin(time*46));
    body.rotation.z=(1-fly)*.05*Math.sin(time*2.1);
    body.rotation.y=(1-fly-drum)*.25*Math.sin(time*.9);
  }};
}
// From a to b in an arc, over t from 0 to 1.
export function glide(root,a,b,t,high=1){
  const k=ease(0,1,t);
  root.position.lerpVectors(a,b,k);
  root.position.y+=high*Math.sin(Math.PI*k);
  const way=new T.Vector3().subVectors(b,a);
  root.rotation.y=Math.atan2(way.x,way.z);
}
