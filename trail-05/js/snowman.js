import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,light,star,fade,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {wardrobe} from './outfit.js';
import {weather} from './light.js';
import {center,height,fresh,cliff} from './path.js';

// What Bubu gathers for her snowman, only things of nature. The last stop
// builds it from them (see snowflake-mission.js).
export const album='hike/trail-05/platou/snowman';
export const parts=[
  [18,3.5,'cone','un con de molid, pentru nas','Conurile de molid cad întregi, cele de brad se desfac sus, în copac.'],
  [101,-3.7,'ball','un bulgăre mare','Zăpada umedă, aproape de 0 °C, se lipește cel mai bine.'],
  [117,-3.8,'pebble','o pietricică pentru un ochi','Pietrele platoului sunt pietricele vechi, lipite între ele.'],
  [155,3.7,'twig','o crenguță căzută, pentru o mână','Luăm doar crenguțe căzute: jneapănul crește foarte încet.'],
  [187,3.6,'ball','încă un bulgăre','Zăpada proaspătă are mult aer. Ține de cald șoarecilor de sub ea.'],
  [233,-3.7,'pebble','pietricica pentru celălalt ochi','Vântul spulberă zăpada, și atunci se văd pietrele.'],
  [269,3.6,'ball','bulgărele pentru cap','Zăpada scârțâie când e foarte frig: fulgii se rup sub talpă.'],
  [291,-3.6,'buttons','pietricele pentru nasturi','Fiecare fulg are șase brațe, dar nu găsești doi la fel.'],
  [277,-3.6,'twig','încă o crenguță','Zăpada e o pătură: sub ea iarba stă la adăpost de ger.']
];
function model(p,kind){
  ball(p,0xeef4fd,0,.02,0,.55,.24,.5,lump(5,1,.12));
  if(kind==='ball'){
    ball(p,0xffffff,0,.6,0,.44,.42,.44,lump(2,2,.05));
    for(let i=0;i<4;i++)ball(p,0xd4e1f3,-.55-i*.3,.03,.12+i*.07,.2,.05,.24-i*.03);
  }else if(kind==='pebble')ball(p,0x343a44,0,.34,0,.19,.14,.16,lump(3,1,.1));
  else if(kind==='buttons')for(let i=0;i<3;i++)ball(p,[0x343a44,0x4a4f59,0x3d3530][i],-.24+i*.24,.31,.05*(i%2),.12,.08,.11,lump(i,1,.1));
  else if(kind==='cone'){
    const cone=group(p,0,.36,0);
    cone.rotation.set(0,.5,1.35);
    for(let i=0;i<11;i++){
      const t=i/10,r=.13*Math.sin(Math.PI*(.14+.8*t))**.8;
      for(let k=0;k<7;k++){
        const a=k/7*Math.PI*2+i*.45,scale=ball(cone,i%2?0x9a6232:0x7d4b24,r*Math.cos(a),-.34+t*.68,r*Math.sin(a),.05,.062,.032);
        scale.rotation.set(0,-a+Math.PI/2,0);
      }
    }
  }else{
    line(p,0x6b4a2a,[[-.62,.3,.05],[-.1,.36,0],[.25,.34,-.04],[.62,.42,0]],.034,14);
    for(const [x,z] of [[.62,0],[.36,-.24],[-.3,.24]]){
      line(p,0x6b4a2a,[[x*.55,.34,z*.3],[x*.9,.37,z*.8],[x,.41,z]],.02,6);
      for(let i=0;i<12;i++){
        const a=i*2.4,o=cylinder(p,i%2?0x2f6a48:0x3d7d52,x+.05*Math.cos(a),.42+.04*Math.sin(a*2),z+.05*Math.sin(a),.002,.011,.2,4);
        o.rotation.set(1.1*Math.sin(a),0,-1.1*Math.cos(a));
      }
    }
  }
}
// The prints she leaves: a ring of flat quads, the oldest one moves ahead.
function trailOfPrints(scene){
  const count=54,points=new Float32Array(count*12),uv=[],faces=[];
  for(let i=0;i<count;i++){
    uv.push(0,0,1,0,1,1,0,1);
    faces.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3);
  }
  const geo=new T.BufferGeometry(),place=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',place);
  geo.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:count*12},(_,i)=>i%3===1?1:0),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);
  const material=detail?new T.MeshBasicMaterial({map:fade,color:0x5f7db4,transparent:true,opacity:.62,depthWrite:false}):light(0xb4c5e0);
  const mesh=new T.Mesh(geo,material);
  mesh.frustumCulled=false;
  scene.add(mesh);
  let next=0,px=null,ps=0,side=1;
  return (s,x,heading)=>{
    if(px===null||Math.hypot(x-px,s-ps)>2.5){px=x;ps=s;return;}
    if(Math.hypot(x-px,s-ps)<.52)return;
    px=x;ps=s;side=-side;
    const shoes=wardrobe.shoes?.[0].visible,soft=1+.5*fresh(s)*(shoes?0:1);
    const w=(shoes?.27:.17)*soft*(detail?1.35:1),l=(shoes?.74:.25)*soft*(detail?1.35:1),fx=Math.sin(heading),fz=Math.cos(heading);
    const cx=x+side*.36*fz,cz=-s-side*.36*fx;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],k)=>{
      const wx=cx+u*w*-fz+v*l*fx,wz=cz+u*w*fx+v*l*fz;
      points.set([wx,height(-wz,wx)+.05,wz],(next*4+k)*3);
    });
    next=(next+1)%count;
    place.needsUpdate=true;
  };
}

export function createCompany(scene){
  const preview=new URLSearchParams(location.search).has('preview');
  let found=[];
  try{
    const kept=JSON.parse(localStorage.getItem(album+'/places')),hike=JSON.parse(localStorage.getItem('hike/trail-05/platou'));
    // A new hike starts a new snowman.
    if(hike?.index&&Array.isArray(kept))found=kept;
    else if(!preview)for(const key of [album,album+'/places'])localStorage.removeItem(key);
  }catch{}
  const gold=light(0xffb01f);
  const items=parts.map(([s,d,kind])=>{
    const x=center(s)+d,p=group(scene,x,height(s,x),-s),thing=group(p);
    model(thing,kind);
    batch(thing);
    thing.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=detail>0;});
    const high=kind==='ball'?1.5:1.05,mark=star(p,gold,0,high,0,.16);
    p.scale.setScalar(1.12);
    return {s,x,p,thing,mark,high,left:0};
  });
  const step=trailOfPrints(scene);
  let last=0;
  return ({s,x,heading,moving,time,viewing,sound,say})=>{
    const dt=Math.min(.14,Math.max(0,time-last));
    last=time;
    wardrobe.walk?.(time,moving,weather.gust);
    if(!viewing&&(s<cliff.from||s>cliff.to))step(s,x,heading);
    items.forEach((o,i)=>{
      const taken=found.includes(i);
      o.p.visible=Math.abs(o.s-s)<58&&(!taken||o.left>0);
      if(!o.p.visible)return;
      o.mark.visible=!taken;
      o.mark.rotation.y=time*2;
      o.mark.position.y=o.high+.07*Math.sin(time*4);
      if(taken){
        // It hops into her backpack.
        o.left=Math.max(0,o.left-dt);
        const t=1-o.left/.7;
        o.thing.position.set((x-o.x)*t,1.3*Math.sin(t*Math.PI*.8),(o.s-s)*t);
        o.thing.scale.setScalar(1-.85*t);
        return;
      }
      if(viewing||Math.hypot(x-o.x,s-o.s)>1.95)return;
      found.push(i);
      sound('sparkle');
      o.left=.7;
      if(!preview)try{
        localStorage.setItem(album,JSON.stringify(found.map(k=>parts[k][2])));
        localStorage.setItem(album+'/places',JSON.stringify(found));
      }catch{}
      const [,,,name,fact]=parts[i];
      say('Pentru omul de zăpadă: '+name+' ('+found.length+' din '+parts.length+')! '+fact,5.5);
    });
  };
}
