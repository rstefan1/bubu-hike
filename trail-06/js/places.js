import * as T from '../../mountain/three/vendor/three.module.min.js';
import {signpost} from '../../mountain/three/sign.js';
import {animal} from '../../mountain/three/animals.js';
import {group,mesh,box,cylinder,ball,line,batch,light,fade,paint,random,shadow} from '../../mountain/three/shared/art.js?v=20261219-6';
import {marker,cabin,label,summit} from '../../mountain/three/landmarks.js';
import {stoneSkin,conglomerate} from '../../mountain/three/stone.js';
import {ripples,river,streaks,strip} from '../../mountain/three/water.js';
import {center,height,terrainHeight,road,stops,stations,altitude,brook,fall,fords,surface,stairs,landings,reach,ease,mix} from './path.js';

const red=0xd22922,wood=0x7a4a2a,plank=0xa8764a,steel=0x59646b;
export const stopSigns=stops.map((s,i)=>{
  const d=2.55,x=center(s)+d;
  return {s,d,x,y:height(s,x)+1.55,action:stations[i].short};
});

/* --------------------------------------------------------------- towers */

// A tower of conglomerate: hard layers stand out, soft ones are worn away.
function tower(p,h,r,seed,stone,{lean=0,head=0,thin=1}={}){
  return stoneSkin(p,(a,v)=>{
    const y=v*h,tilt=y+.35*thin*Math.sin(a+seed),ledge=.1*Math.sin(tilt*1.7/thin+seed+Math.sin(tilt*.9/thin))+.035*Math.sin(tilt*4.3/thin+seed*2.3);
    // Deep cracks run from the top to the foot.
    const crack=-.17*Math.max(0,Math.sin(a*3+seed+.5*Math.sin(y*.5/thin)))**6-.1*Math.max(0,Math.sin(a*7-seed+.4*Math.sin(y*.9/thin)))**8;
    const rough=crack+.13*Math.sin(a*2+seed+y*.25/thin)+.06*Math.sin(a*5-y*.6/thin+seed)+.03*Math.sin(a*11+y*1.9/thin);
    const neck=head?1-.34*Math.exp(-(((v-head)/.09)**2)):1;
    const k=r*Math.sqrt(Math.max(0,1-v**7))*(1.16-.42*v)*neck*(1+ledge+rough);
    return [k*Math.cos(a)+lean*v*v,y-.05*h*(1-v),k*Math.sin(a)*.86];
  },{stone,nu:60,nv:Math.min(84,30+Math.round(h*3)),frost:()=>-1});
}

/* ------------------------------------------------------------ waterfall */

// The Duruitoarea falls in two steps. u runs across the cliff, v goes up.
const tall=fall.top,ledge=.44;
function cliff(u,v){
  const lower=v<ledge,t=lower?v/ledge:(v-ledge)/(1-ledge);
  // Most of the height is steep, then a shelf leads back to the next step.
  const rise=lower?ease(0,.8,t)*.85+.15*t:t,back=lower?ease(.74,1,t):0;
  const y=(lower?rise*ledge:ledge+t*(1-ledge))*tall;
  const rough=.42*Math.sin(u*9+y*.7)*Math.cos(y*1.3-u*4)+.2*Math.sin(u*23+y*2.1)+.13*Math.sin(y*4.6+u*7);
  const chute=Math.exp(-((u/.2)**2));
  const z=(lower?mix(3.4,2.6,t)-2.5*back:mix(.1,-1.5,t))+rough*(1-.5*chute)-.7*chute-.9*u*u-7*Math.abs(u)**7;
  return [u*12,y,z];
}
function falls(p,map,economy){
  const c=new T.Color(),grey=new T.Color(0xb9b2a4),dark=new T.Color(0x6d675d),moss=new T.Color(0x6b8f3c);
  const stone=economy?new T.MeshLambertMaterial({vertexColors:true}):conglomerate();
  strip(p,stone,economy?28:84,economy?34:96,(a,v)=>{
    const u=a*2-1,xyz=cliff(u,v),wet=Math.exp(-((u/.33)**2));
    c.copy(grey).lerp(dark,.35+.35*Math.sin(xyz[1]*2.1+u*5)).lerp(moss,.75*ease(.25,.8,Math.sin(u*17+v*9)*Math.cos(v*31+u*6)+.35*wet));
    c.multiplyScalar((economy?.8:1.35)*(1-.3*wet));
    if(!v)xyz[1]=-1.5;
    return {xyz,st:[xyz[0]*.3,xyz[1]*.3+xyz[2]*.17],color:c};
  },true);
  const water=economy?light(0xdff2f5):new T.MeshLambertMaterial({map,emissive:0x4a6467});
  // [middle, half width, from, to]: one strong chute, thin threads beside it.
  for(const [middle,half,from,to] of [[0,.085,ledge*.97,1],[0,.15,0,ledge],[-.15,.03,.02,ledge],[.17,.035,.02,ledge],[.115,.02,ledge,1],[-.27,.016,0,ledge*.9],[.31,.014,0,ledge*.92]])
    strip(p,water,economy?3:8,economy?16:52,(a,b)=>{
      const v=mix(from,to,b),spread=1+.35*(1-b)+.14*Math.sin(v*40+middle*50),u=middle+(a*2-1)*half*spread+.012*Math.sin(v*17+middle*9);
      const [x,y,z]=cliff(u,v);
      return {xyz:[x,y+.04,z+.22+.24*(1-(a*2-1)**2)],st:[u*3.2,y*.13]};
    });
  const foam=[],white=light(0xf4ffff);
  for(let i=0;i<13;i++)foam.push(ball(p,white,(i-6)*.42,.12,4.2+.35*Math.sin(i*2)-.02*(i-6)**2,.42,.12,.38));
  for(let i=0;i<7;i++)foam.push(ball(p,white,(i-3)*.42,ledge*tall+.1,.75+.12*Math.sin(i*3),.3,.12,.24));
  return foam;
}

/* --------------------------------------------------------------- stairs */

function stairway(place,whole){
  const {from,to}=stairs,yaw=s=>-Math.atan(center(s+.5)-center(s-.5));
  for(let start=from;start<to;start+=15){
    const p=whole(start+7.5);
    for(let s=start;s<Math.min(to,start+15);s+=.44){
      const wide=reach(s)*2+.25,x=center(s),y=road(s);
      if(wide>5){
        // A landing of long planks, where hikers can pass each other.
        const b=box(p,Math.round(s/.44)%3?plank:0x94643b,x,y-.02,-s,wide,.12,.42);
        b.rotation.y=yaw(s);
        continue;
      }
      const b=box(p,Math.round(s/.44)%4?plank:0x94643b,x,y-.02,-s,wide,.1,.36);
      b.rotation.y=yaw(s);
      box(p,0x5d3a22,x,y-.13,-s-.17,wide-.1,.2,.05).rotation.y=yaw(s);
    }
  }
  // Handrails, open at the landings.
  for(const side of [-1,1]){
    let run=[];
    const flush=()=>{
      if(run.length>1){
        const mid=run[Math.floor(run.length/2)],p=whole(-mid[2]);
        for(const [x,y,z] of run)box(p,wood,x,y-.52,z,.11,1.12,.11);
        for(const drop of [0,.42])line(p,drop?0x8d5a34:wood,run.map(([x,y,z])=>[x,y-drop,z]),drop?.032:.05,run.length*3);
      }
      run=[];
    };
    for(let s=from;s<=to+.1;s+=1.5){
      const d=side*(reach(s)+.2);
      if(Math.abs(d)>1.9){flush();continue;}
      run.push([center(s)+d,road(s)+1,-s]);
      if(run.length>8){const last=run.at(-1);flush();run.push(last);}
    }
    flush();
  }
}

/* ------------------------------------------------------------ buildings */

function visitorCentre(p){
  cabin(p,'Parcul Ceahlău',0xb8b2a6,0xead9b8,0xdcc79f);
  p.rotation.y=-.72;
  p.scale.setScalar(.86);
  // Benches, flower boxes and a map of the park beside the door.
  for(const a of [-1,1]){
    box(p,wood,a*1.94,1.62,2.72,1.5,.26,.3);
    for(let i=0;i<9;i++)ball(p,[0xe8433a,0xffd132,0xffffff][i%3],a*1.94-.6+i*.15,1.82+.03*(i%2),2.76,.075);
  }
  const map=group(p,4.6,0,3.6);
  map.rotation.y=.35;
  for(const d of [-1,1])box(map,wood,d*.95,1,0,.12,2,.12);
  box(map,wood,0,2.12,0,2.4,.12,.4);
  const chart=paint(512,384,c=>{
    c.fillStyle='#e9e2c4';c.fillRect(0,0,512,384);
    for(let i=0;i<6;i++){
      c.fillStyle=['#cfdca4','#b9cf8c','#d9cf9a','#cdb584','#b99c74','#a68a6a'][i];
      c.beginPath();c.ellipse(270+i*6,200-i*5,215-i*36,150-i*25,.2,0,7);c.fill();
    }
    c.strokeStyle='#d22922';c.lineWidth=7;c.setLineDash([16,9]);
    c.beginPath();c.moveTo(60,330);c.quadraticCurveTo(140,240,210,250);c.quadraticCurveTo(300,250,292,170);c.stroke();
    c.setLineDash([]);
    c.strokeStyle='#4a92c8';c.lineWidth=5;
    c.beginPath();c.moveTo(60,350);c.quadraticCurveTo(150,300,215,262);c.stroke();
  });
  mesh(map,new T.MeshBasicMaterial({map:chart}),new T.PlaneGeometry(1.75,1.3),0,1.3,.02);
  box(map,0x5d3a22,0,1.3,-.03,1.86,1.42,.06);
}
function hut(p){
  cabin(p,'Cabana Dochia',0xa9a49b,0x9a5a30,0x83451f);
  p.rotation.y=-.62;
  p.scale.setScalar(1.12);
  // Lamps are lit for those who set off before dawn.
  for(const a of [-1,1])for(const b of [-1,1])for(const d of [-1,1])box(p,light(0xffcf73),a*1.94+b*.29,2.52+d*.32,2.65,.46,.52,.03);
  for(let i=0;i<26;i++)cylinder(p,i%3?0xb98a58:0xd6ab72,-4.1+(i%7)*.02,.2+Math.floor(i/7)*.24,1.4-(i%7)*.25-(Math.floor(i/7)%2)*.12,.12,.12,1.1,7).rotation.z=Math.PI/2;
  const seat=group(p,3.4,0,4.4);
  box(seat,plank,0,.48,0,1.9,.09,.42);
  box(seat,plank,0,.86,-.24,1.9,.3,.07);
  for(const d of [-1,1])box(seat,wood,d*.75,.24,0,.12,.48,.36);
}
// The weather station near the summit has worked for many decades.
function weatherStation(p){
  for(const [x,z] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])box(p,0xe9ecec,x,.6,z,.07,1.2,.07);
  box(p,0xf7f8f6,0,1.5,0,.85,.75,.8);
  for(let i=0;i<6;i++)box(p,0xd5dada,0,1.22+i*.11,.41,.76,.025,.03);
  box(p,0xf7f8f6,0,1.94,0,1.05,.08,1);
  cylinder(p,steel,1.5,2.4,0,.04,.06,5);
  for(let i=0;i<3;i++){
    const a=i*2.1;
    line(p,steel,[[1.5,4.85,0],[1.5+.3*Math.cos(a),4.85,.3*Math.sin(a)]],.02,3);
    ball(p,0x39434c,1.5+.34*Math.cos(a),4.85,.34*Math.sin(a),.09);
  }
}

export function places(scene,economy){
  const models=[],rock=economy?null:conglomerate();
  function place(s,d,near=80){
    const x=center(s)+d,p=group(scene,x,height(s,x),-s);
    models.push([s,p,near]);
    return p;
  }
  const whole=(s,near=80)=>{const p=group(scene);models.push([s,p,near]);return p;};
  const signs=stopSigns.map(({s,d,action},i)=>{
    const p=place(s,d);
    signpost(p,action,i<2&&'cross',red);
    return p;
  });
  visitorCentre(place(9,12.4));
  const home=place(216,12.6,104);
  hut(home);

  /* Baba Dochia and her sheep, turned to stone beside the hut. */
  const old=place(213,-10.5);
  tower(old,6.4,1.9,2,rock,{head:.74,lean:.5});
  for(const [x,z,h,seed] of [[-3.4,1.6,2.1,5],[-4.6,-1.4,1.7,8],[-2.2,3.6,1.4,1],[-6.3,.9,1.9,3],[-5.4,3.2,1.2,6]])
    tower(group(old,x,height(213-z,old.position.x+x)-old.position.y-.1,z),h,h*.52,seed,rock,{thin:.6});
  /* Panaghia, the tall tower, and others along the crest. */
  const panaghia=place(293,-15.5,120);
  tower(panaghia,20,4.3,4,rock,{head:.8});
  tower(group(panaghia,-5.6,-1.5,2.8),11,2.6,7,rock,{lean:-.6});
  for(const [s,d,h,r,seed] of [[236,-13.5,8,2.2,3],[249,14.5,9.5,2.4,6],[262,-17,12,2.9,1],[271,13,6.5,2,9],[305,14,7,2.1,2],[322,-15,10,2.5,5],[338,14.5,8.5,2.2,8]])
    tower(place(s,d,96),h,r,seed,rock,{head:seed%2?.72:0});

  /* The Rupturii brook, the pool and the two fords. */
  const flow=economy?null:ripples(),water=color=>economy?new T.MeshLambertMaterial({color}):new T.MeshPhongMaterial({color,map:flow,shininess:70,specular:0x4c5f60});
  const stream=water(0x4a8f95);
  river({from:brook.from,to:101,off:s=>brook.x(s)-center(s),y:brook.y,half:brook.half},stream,models,scene,center);
  const end=group(scene,fall.x,brook.y(100),-fall.s+1);
  models.push([fall.s,end,104]);
  const spray=economy?null:streaks(),foam=falls(end,spray,economy);
  ball(end,stream,0,-.28,3.9,5.1,.3,4.7,new T.SphereGeometry(1,32,8));
  // Boulders in the brook, each with white water around it.
  const white=light(0xe9f8f7);
  for(let s=-14;s<92;s+=5.5+random()*5){
    const p=whole(s,64),x=brook.x(s)+(random()-.5)*2.4,y=brook.y(s),r=.35+random()*.55;
    const o=group(p,x,y-.12,-s);
    ball(o,economy?0x8d8b84:0xa5a196,0,.05,0,r,r*.75,r*.9,new T.DodecahedronGeometry(1,1)).rotation.y=s;
    for(const a of [-1,1])line(o,white,[[0,.14,-r*1.12],[a*r*1.1,.14,-r*.2],[a*r*1.15,.14,r*1.3],[a*r*.9,.14,r*2.6]],.045,12);
  }
  for(const ford of fords){
    const p=whole(ford.s),half=ford.half+1.6;
    strip(p,stream,6,34,(a,b)=>{
      // Down the slope, from left to right.
      const d=mix(-26,24,b),s=ford.s+half-2*half*a;
      return {xyz:[center(ford.s)+d,surface(ford,d),-s],st:[a*1.1,-d*.09]};
    });
  }

  // Marks on posts, the red cross to the hut and the red band from there on.
  for(const [i,s] of [20,36.5,52,68,86,102,116,136,157,172,188,204,226,240,254,268,282,349].entries()){
    const p=place(s,i%2?3.75:-3.75,60);
    marker(p,s<208&&'cross',red);
    p.scale.setScalar(.86);
  }
  stairway(place,whole);
  summit(place(359.5,-2.9),altitude(stops.at(-1)));
  weatherStation(place(363,4.6));

  for(const [,model] of models){
    if(!model.isGroup)continue;
    // Painted stone and moving foam stay out of the merged details.
    const apart=[];
    model.traverse(o=>{if(o.isMesh&&o.material.vertexColors||foam.includes(o))apart.push(o);});
    model.updateWorldMatrix(true,true);
    for(const o of apart)model.attach(o);
    model.remove(...apart);
    batch(model);
    if(apart.length)model.add(...apart);
    if(!economy)model.traverse(o=>{if(o.isMesh&&(!o.material.map?.isCanvasTexture||o.material.vertexColors))o.castShadow=o.receiveShadow=true;});
  }

  /* The mist over the pool, and smoke from the hut. */
  const puffs=(parent,n,color)=>economy?[]:Array.from({length:n},()=>{
    const puff=new T.Sprite(new T.SpriteMaterial({map:fade,color,transparent:true,depthWrite:false}));
    parent.add(puff);
    return puff;
  });
  const mist=puffs(end,14,0xeaf6fa),smoke=puffs(home,8,0xb9bfd0);
  /* Chamois on the rocks below the towers. */
  const herd=[[318,-12.5,0],[322,-14,1.3],[327,-12.8,2.2],[186,-24,.7]].map(([s,d,phase])=>{
    const goat=animal(scene,'chamois');
    goat.root.traverse(o=>{if(o.isMesh)o.castShadow=!economy;});
    return {goat,s,d,phase};
  });

  const pointer=mesh(scene,light(0xffb01f),new T.ConeGeometry(.255,.39,5));
  pointer.name='stop-pointer';
  pointer.rotation.z=Math.PI;
  return (s,time,sign)=>{
    pointer.visible=!!sign&&sign.s-s<70;
    if(pointer.visible){
      pointer.position.set(sign.x,height(sign.s,sign.x)+3.53+.09*Math.sin(time*4),-sign.s);
      pointer.rotation.y=time*2;
    }
    for(const [at,model,near] of models)model.visible=Math.abs(at-s)<(near??80);
    signs.forEach((post,i)=>{post.visible=stops[i]>=s-.65&&stops[i]<s+70;});
    if(flow)flow.offset.y=time*.22%1;
    if(end.visible){
      if(spray)spray.offset.y=time*.85%1;
      foam.forEach((o,i)=>{o.scale.y=.12+.05*Math.sin(time*6+i*2);});
      mist.forEach((puff,i)=>{
        const t=(time*.16+i/mist.length)%1,a=i*2.4;
        puff.position.set(1.9*Math.cos(a)*(.5+t),(i%4?.5:ledge*tall+.4)+t*3.4,(i%4?4.6:1.6)+1.2*Math.sin(a)*t);
        puff.scale.setScalar(1.6+3.4*t);
        puff.material.opacity=.3*Math.sin(Math.PI*t);
      });
    }
    if(home.visible)smoke.forEach((puff,i)=>{
      const t=(time*.13+i/smoke.length)%1;
      puff.position.set(-2+t*2.6+.2*Math.sin(time+i),7.2+t*5,-1-t*.6);
      puff.scale.setScalar(.6+2.6*t);
      puff.material.opacity=.4*Math.sin(Math.PI*Math.min(1,t*1.4+.06))**.7*(1-t);
    });
    for(const {goat,s:from,d,phase} of herd){
      const {root}=goat;
      root.visible=Math.abs(from-s)<62;
      if(!root.visible)continue;
      const beat=((time*.06+phase*.17)%1+1)%1,run=ease(.1,.3,beat)-ease(.6,.8,beat),moving=beat>.1&&beat<.3||beat>.6&&beat<.8;
      const at=from+5*run,x=center(at)+d,leap=moving?Math.abs(Math.sin(time*5+phase)):0;
      root.position.set(x,terrainHeight(at,x)-.05+.4*leap,-at);
      root.rotation.set(0,beat>.45&&beat<.85?-.1:Math.PI-.15,0);
      goat.animate(time+phase*3);
    }
  };
}
