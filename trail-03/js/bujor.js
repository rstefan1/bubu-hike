import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,line,mesh,mat,paint,light,cloth,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {gear} from '../../mountain/js/gear/gear.js';
import {breedOf} from '../../mountain/js/hiker/dog-breeds.js';
import {center,height,clamp,stops} from './path.js';

// Missions talk to the dog through this object: errand sends him to a
// place, heel keeps him behind Bubu, happy makes him wag his tail for that many seconds.
export const bujor={errand:null,heel:false,happy:0,x:0,s:0};

const thigh=.43,shin=.45;

// The pole of the sphere points along the spine: across the canvas goes
// around the body (the back at 3/4), down the canvas from chest to rump.
function coat(breed){
  const {pattern,coat,dark,pale,fluffy}=breed;
  return paint(512,512,(c,w,h)=>{
    c.fillStyle=coat;
    c.fillRect(0,0,w,h);
    const back=w*.75,belly=w*.25;
    if(pattern==='saddle'||pattern==='blanket'){
      const wide=pattern==='saddle'?82:128;
      c.fillStyle=dark;
      c.beginPath();
      c.ellipse(back,h*.56,wide,h*.4,0,0,Math.PI*2);
      c.fill();
    }
    if(pattern==='patches'){
      c.fillStyle=dark;
      for(const [x,y,a,b] of [[back+45,h*.67,82,66],[back-68,h*.36,62,43]]){
        c.beginPath();
        c.ellipse(x,y,a,b,.3,0,Math.PI*2);
        c.fill();
      }
    }
    if(pattern!=='none'||pale!==coat){
      c.fillStyle=pale;
      c.beginPath();
      c.ellipse(belly,h*.42,pattern==='saddle'?46:62,h*.5,0,0,Math.PI*2);
      c.fill();
    }
    if(pattern==='spots'){
      c.fillStyle=dark;
      for(let i=0;i<46;i++){
        c.beginPath();
        c.ellipse((i*197+31)%w,h*.14+(i*83)%(h*.74),13+i%4*4,10+i%3*3,i,0,Math.PI*2);
        c.fill();
      }
    }
    // Short strokes along the spine read as fur.
    let seed=41;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<(fluffy?2600:1300);i++){
      const x=rand()*w,y=rand()*h,l=(fluffy?17:8)*(.5+rand());
      c.strokeStyle=i%2?'#fff3d41c':'#1d120b24';
      c.lineWidth=1+rand()*1.6;
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+(rand()-.5)*7,y+l);
      c.stroke();
    }
  });
}

function trunk(fluffy){
  const geo=new T.SphereGeometry(1,detail?44:22,detail?32:16);
  geo.rotateX(Math.PI/2);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    // A deep chest, a tucked belly and a rounded croup.
    const chest=Math.exp(-(((z-.42)/.42)**2)),croup=Math.exp(-(((z+.62)/.34)**2));
    const girth=.86+.16*chest+.1*croup;
    const curl=fluffy?1+.035*Math.sin(17*z+5*x)*Math.cos(13*x+9*y):1;
    p.setXYZ(i,x*.345*girth*curl,(y*.375*girth-(y<0?.075*chest-.05*croup-.035:0))*curl,z*.92);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createBujor(scene){
  const breed=breedOf(gear().dog);
  const fur=color=>mat(new T.Color(color),cloth);
  const main=fur(breed.coat),dark=fur(breed.dark),pale=fur(breed.pale),ear=fur(breed.earColor);
  const lower=breed.legs==='pale'?pale:main,black=mat(0x1b1614,null,.3);
  const root=group(scene);
  root.name='bujor';
  root.scale.setScalar(breed.size);
  const torso=group(root,0,1.08,.42);
  mesh(torso,mat(0xffffff,coat(breed)),trunk(breed.fluffy),0,0,-.42);
  if(breed.fluffy){
    const ruff=breed.collar?pale:main;
    ball(torso,ruff,0,.1,.31,.35,.4,.31);
    ball(torso,breed.collar||breed.pattern==='saddle'?pale:main,0,-.13,.37,.25,.31,.23);
  }

  // The neck turns at the shoulders, the head at its top.
  const neck=group(torso,0,.13,.3);
  cylinder(neck,main,0,.2,.12,.19,.27,.56).rotation.x=.5;
  const head=group(neck,0,.5,.3);
  const husky=breed.face==='husky',masked=breed.face==='mask';
  ball(head,husky?pale:main,0,0,0,.235,.22,.255);
  if(husky)ball(head,main,0,.045,-.035,.24,.205,.25);
  const snout=masked?(breed.pattern==='blanket'?dark:mat(0x2e2a26,cloth)):husky||breed.face==='blaze'?pale:main;
  ball(head,snout,0,-.065,.26,.122,.105,.225);
  ball(head,snout,0,-.135,.21,.1,.06,.18);
  if(breed.face==='blaze')ball(head,pale,0,.075,.125,.06,.15,.155);
  ball(head,black,0,-.022,.478,.05,.041,.036);
  const tongue=ball(head,0xd9707a,0,-.19,.32,.05,.018,.105);
  const eyes=light(breed.eye);
  for(const d of [-1,1]){
    ball(head,black,d*.112,.047,.2,.044,.047,.034);
    ball(head,eyes,d*.117,.048,.222,.026,.029,.018);
    ball(head,0xffffff,d*.11,.063,.239,.0095);
    if(!masked)ball(head,main,d*.106,.108,.183,.055,.025,.04);
    const hinge=group(head,d*.172,.13,-.035);
    if(breed.ear==='erect'||breed.ear==='tipped'){
      const tall=breed.ear==='erect'?.31:.19;
      const o=cylinder(hinge,ear,0,tall/2,0,.012,.095,tall);
      o.scale.z=.48;
      if(breed.ear==='erect')cylinder(hinge,0xc58c7c,0,tall*.44,.03,.008,.058,tall*.72).scale.z=.3;
      else ball(hinge,ear,d*.02,tall,.075,.05,.03,.09);
      hinge.rotation.z=-d*.2;
    }else{
      const long=breed.ear==='floppy'?.215:.15;
      ball(hinge,ear,d*.045,-long*.62,.02,.045,long,.105).rotation.z=d*.24;
    }
  }
  const lids=[-1,1].map(d=>ball(head,main,d*.114,.05,.214,.05,.053,.04));

  const tail=group(torso,0,.13,-1.27);
  const curve={
    curl:[[0,0,0],[0,.24,-.16],[0,.45,-.03],[.04,.42,.2],[.07,.24,.21]],
    whip:[[0,0,0],[0,.1,-.24],[0,.29,-.44],[0,.52,-.53]],
    otter:[[0,0,0],[0,-.06,-.27],[0,-.1,-.53],[0,-.09,-.72]],
    sabre:[[0,0,0],[0,-.14,-.2],[0,-.42,-.32],[0,-.62,-.47],[0,-.65,-.6]],
    feather:[[0,0,0],[0,-.1,-.24],[0,-.27,-.45],[0,-.28,-.7]]
  }[breed.tail];
  const thin=breed.tail==='whip';
  line(tail,main,curve,thin?.045:.085,18);
  if(breed.fluffy)curve.slice(1).forEach(([x,y,z],i)=>ball(tail,i%2&&breed.pattern==='saddle'?dark:main,x,y,z,.105+.02*i,.12+.02*i,.15));
  const tip=curve.at(-1);
  ball(tail,breed.tailTip?pale:main,...tip,thin?.05:.11,thin?.075:.12,thin?.05:.12);

  const legs=[[-1,.36],[1,.36],[-1,-1.06],[1,-1.06]].map(([d,z],i)=>{
    const hind=i>1,upper=group(root),under=group(root),paw=group(root);
    ball(upper,main,0,-.1,0,hind?.155:.12,hind?.28:.23,hind?.22:.15);
    cylinder(upper,main,0,-thigh/2,0,hind?.125:.098,.075,thigh);
    ball(under,lower,0,0,0,.078);
    cylinder(under,lower,0,-shin/2,0,.074,.06,shin);
    ball(paw,lower,0,-.005,.05,.095,.066,.14);
    for(const k of [-1,0,1])ball(paw,lower,k*.052,-.018,.16,.036,.04,.045);
    return {upper,under,paw,d:d*.2,z,hind,phase:(i===0||i===3)?0:Math.PI};
  });
  for(const p of [torso,tail,...legs.flatMap(({upper,under,paw})=>[upper,under,paw])]){
    if(p===torso){
      torso.remove(neck,tail);
      batch(torso);
      torso.add(neck,tail);
    }else batch(p);
  }
  root.traverse(o=>{if(o.isMesh)o.castShadow=true;});

  let ready=false,last=0,side=-1,angle=Math.PI,walk=0,sit=0,nose=0,still=0,phase=0;
  const lerp=(a,b,t)=>a+(b-a)*t;

  function pose(time,slope){
    const hop=Math.abs(Math.sin(phase))*.035*walk;
    torso.position.y=1.08+hop;
    torso.rotation.x=lerp(-slope,-.62,sit);
    const wag=bujor.happy>0?Math.sin(time*19)*.75:Math.sin(time*3)*.16;
    tail.rotation.set(sit*.75,wag,0);
    neck.rotation.x=lerp(lerp(.12,.42,sit),1.52,nose)+.05*Math.sin(phase*2)*walk;
    head.rotation.set(lerp(-.1,-.2,nose)+(nose>.5?.09*Math.sin(time*11):0),nose>.4?.24*Math.sin(time*2.6):.26*Math.sin(time*.8)*(1-walk),0);
    tongue.visible=nose<.3&&(walk>.3||Math.sin(time*.31)>-.2);
    tongue.position.y=-.19+.012*Math.sin(time*12);
    const blink=time%4.1<.13;
    lids.forEach(o=>{o.visible=blink;});
    const cos=Math.cos(torso.rotation.x),sin=Math.sin(torso.rotation.x);
    for(const leg of legs){
      const along=leg.z-.42,drop=leg.hind?-.2:-.24;
      const hip=[torso.position.y+drop*cos-along*sin,.42+drop*sin+along*cos];
      const swing=phase+leg.phase;
      const reach=leg.z+Math.cos(swing)*.3*walk+(leg.hind?sit*.52:sit*.03);
      const ground=floor(leg.d,reach);
      const foot=[ground+.075+Math.max(0,-Math.sin(swing))*.17*walk,reach];
      const dy=foot[0]-hip[0],dz=foot[1]-hip[1];
      const far=clamp(Math.hypot(dy,dz),.08,thigh+shin-.006);
      const line=Math.atan2(dz,-dy);
      const bend=Math.acos(clamp((thigh**2+far**2-shin**2)/(2*thigh*far),-1,1));
      const up=line+(leg.hind?bend:-bend);
      const knee=[hip[0]-thigh*Math.cos(up),hip[1]+thigh*Math.sin(up)];
      const down=Math.atan2(foot[1]-knee[1],knee[0]-foot[0]);
      leg.upper.position.set(leg.d,...hip);
      leg.upper.rotation.x=-up;
      leg.under.position.set(leg.d,...knee);
      leg.under.rotation.x=-down;
      leg.paw.position.set(leg.d,...foot);
    }
  }
  function floor(u,v){
    const k=breed.size,dx=k*(u*Math.cos(angle)+v*Math.sin(angle)),dz=k*(v*Math.cos(angle)-u*Math.sin(angle));
    return clamp((height(bujor.s-dz,bujor.x+dx)-root.position.y)/k,-.35,.35);
  }

  return ({s,x,heading,moving,time,portrait,viewing})=>{
    const dt=clamp(time-last,0,.14);
    last=time;
    bujor.happy=Math.max(0,bujor.happy-dt);
    const lane=x-center(s);
    if(lane<-1)side=1;
    else if(lane>1)side=-1;
    const beside=portrait?1.5:1.95;
    const goal={s:s+(bujor.heel?-2:moving?1:-.45),x:x+side*beside};
    if(bujor.errand)Object.assign(goal,bujor.errand);
    else{
      // Pass behind Bubu, never through her.
      if(Math.abs(bujor.s-s)<1.9&&(bujor.x-x)*side<.9){goal.s=s-2.3;}
      goal.s=clamp(goal.s,0,stops.at(-1)+1);
      goal.x=clamp(goal.x,center(goal.s)-3.5,center(goal.s)+3.5);
    }
    if(!ready||Math.hypot(bujor.s-s,bujor.x-x)>42){
      ready=true;
      bujor.s=goal.s;
      bujor.x=goal.x;
    }
    const ds=goal.s-bujor.s,dx=goal.x-bujor.x,far=Math.hypot(ds,dx);
    const pace=far<.12?0:Math.min(far*3.8,bujor.errand?6.6:8.6);
    if(pace){
      bujor.s+=ds/far*Math.min(far,pace*dt);
      bujor.x+=dx/far*Math.min(far,pace*dt);
    }
    const running=pace>.9;
    const face=running?Math.atan2(dx,-ds):bujor.errand?.face??heading;
    const turn=face-angle;
    angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    still=running?0:still+dt;
    const ease=k=>1-Math.exp(-k*dt);
    walk+=(clamp(pace/3.4,0,1)-walk)*ease(9);
    sit+=((still>(bujor.errand?.4:1.6)?1:0)-sit)*ease(running?14:4.5);
    nose+=((bujor.errand&&running?1:0)-nose)*ease(6);
    phase+=dt*(6+pace*1.25);
    root.visible=!viewing;
    root.position.set(bujor.x,height(bujor.s,bujor.x),-bujor.s);
    root.rotation.y=angle;
    const ahead=.7;
    const slope=Math.atan((height(bujor.s-Math.cos(angle)*ahead,bujor.x+Math.sin(angle)*ahead)
      -height(bujor.s+Math.cos(angle)*ahead,bujor.x-Math.sin(angle)*ahead))/(2*ahead));
    pose(time,slope);
  };
}
