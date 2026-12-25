import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,line,light,mat,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hoop,puffs,clamp,smooth,chase} from '../../mountain/three/play.js';
import {touch} from '../../mountain/three/choose.js';
import {meadowFlower} from './blossoms.js';
import {center,height} from './path.js';

// Bees tell each other where the flowers are by dancing on the honeycomb.
// Up on the comb means towards the sun, and a longer dance means farther. The
// sun stands ahead of the hive, so the comb reads like a map of the meadow.
const hive={s:54,d:-1.6},near=8,far=15.5;
const turns=[-.72,0,.72];
// Which way and how far each dance points.
const dances=[[2,0],[0,1],[1,1]];
const petals=[0xf2569b,0xffd23c,0x8a5be0];

function comb(){
  const map=paint(512,448,c=>{
    c.fillStyle='#8a5312';
    c.fillRect(0,0,512,448);
    const r=17;
    for(let j=-1;j<17;j++)for(let i=-1;i<19;i++){
      const x=i*r*1.74+(j%2?r*.87:0),y=j*r*1.5+8;
      c.fillStyle=['#f4b63a','#eba528','#f8c65a','#e09a20','#ffd880'][(i*7+j*13+91)%5];
      c.beginPath();
      for(let k=0;k<6;k++)c.lineTo(x+r*.88*Math.sin(k*Math.PI/3),y+r*.88*Math.cos(k*Math.PI/3));
      c.closePath();
      c.fill();
      c.fillStyle='#ffffff38';
      c.beginPath();c.arc(x-4,y-5,3.4,0,7);c.fill();
    }
  });
  return new T.MeshBasicMaterial({map});
}
// A bee seen from above, its head towards +y.
export function bee(parent,size=1){
  const root=group(parent),body=group(root),dark=0x2b1c12,gold=0xf0a51e;
  root.scale.setScalar(size);
  ball(body,dark,0,.29,.02,.1,.09,.08);
  ball(body,0xb87a26,0,.13,.03,.125,.13,.11);
  for(let i=0;i<5;i++)ball(body,i%2?dark:gold,0,-.03-i*.085,.01,.135-.018*Math.abs(i-1.2),.062,.11-.012*i);
  for(const d of [-1,1]){
    line(body,dark,[[d*.04,.34,.05],[d*.08,.43,.07],[d*.14,.47,.05]],.011,6);
    for(let k=0;k<3;k++)line(body,dark,[[d*.08,.18-k*.08,0],[d*.2,.2-k*.11,.02],[d*.25,.13-k*.13,-.05]],.012,6);
  }
  batch(body);
  const film=new T.MeshBasicMaterial({color:0xe9f6ff,side:T.DoubleSide,transparent:!!detail,opacity:.75});
  const wings=[-1,1].map(d=>{
    const hinge=group(root,d*.06,.13,.12),wing=mesh(hinge,film,new T.CircleGeometry(1,12),d*.16,-.12,0);
    wing.scale.set(.1,.25,1);
    wing.rotation.z=d*.75;
    return {hinge,d};
  });
  return {root,flap(t,power=1){for(const {hinge,d} of wings)hinge.rotation.y=d*(.15+.7*power*Math.abs(Math.sin(t*47)));}};
}

export function beeDance(f){
  const hx=center(hive.s)+hive.d,home={s:hive.s,x:hx};
  const box1=f.at(hive.s-.75,hive.d,'Privește dansul',3.15,1.7);
  // The hive has a glass wall, so that visitors can watch the comb.
  const p=group(f.root,hx,height(hive.s,hx),-hive.s);
  for(const x of [-.75,.75])for(const z of [-.32,.32])box(p,0x6b4a2c,x,.3,z,.12,.75,.12);
  box(p,0xa8693a,0,.7,0,1.9,.12,.95);
  for(const x of [-.92,.92])box(p,0xd99a55,x,1.55,0,.13,1.7,.8);
  box(p,0xd99a55,0,1.55,-.36,1.8,1.7,.1);
  box(p,0xb87440,0,2.45,0,2.15,.16,1.05);
  box(p,0x7d4a2f,0,2.57,0,2.3,.1,1.2);
  batch(p);
  mesh(p,comb(),new T.PlaneGeometry(1.72,1.55),0,1.57,.1);
  const board=group(p,0,1.57,.16),sun=light(0xffd23c);
  // The sun on the frame reminds which way up is.
  ball(board,sun,0,.86,.05,.1,.1,.03);
  for(let k=0;k<8;k++)box(board,sun,.17*Math.sin(k*Math.PI/4),.86+.17*Math.cos(k*Math.PI/4),.05,.022,.075,.02).rotation.z=-k*Math.PI/4;
  const dancer=bee(board,.7);
  dancer.root.position.z=.09;
  const crowd=Array.from({length:9},(_,i)=>{
    const o=bee(board,.32),a=i*.7+.35;
    o.root.position.set(clamp(1.1*Math.cos(a),-.76,.76),clamp(1.1*Math.sin(a),-.67,.6),.05);
    o.root.rotation.z=a+Math.PI/2+.3*Math.sin(i*5);
    return o;
  });
  // The straight part of the dance leaves an arrow of light behind.
  const track=group(board,0,0,.07),shaft=box(track,light(0xfff6d0),0,0,0,.05,1,.012),tip=mesh(track,light(0xfff6d0),new T.CircleGeometry(.1,3),0,0,.004);
  tip.rotation.z=Math.PI/2;
  // The sun in the sky, straight ahead.
  const sky=group(f.root),blaze=light(0xffe9a0),halo=light(0xfff4cf);
  blaze.fog=halo.fog=false;
  ball(sky,halo,0,0,-1,6.6,6.6,.2);
  ball(sky,blaze,0,0,0,5,5,.2);

  const patches=turns.flatMap((a,i)=>[near,far].map((r,j)=>{
    const s=hive.s+r*Math.cos(a),x=hx+r*Math.sin(a)*(j?.9:1),d=x-center(s),o=f.at(s,d,'',1.95,1.75);
    o.way=i;o.long=j;
    const flower=meadowFlower(o.model,(i+j)%3),small=group(o.model);
    for(let k=0;k<11;k++){
      const b=k*2.4,q=.65+.55*Math.sqrt(k/11),px=q*Math.cos(b),pz=q*Math.sin(b),y=height(s-pz,x+px)-height(s,x),h=.42+.2*(k%3)/2;
      cylinder(small,0x4f8a3a,px,y+h/2,pz,.014,.02,h,5);
      for(let m=0;m<5;m++)ball(small,petals[(i+j)%3],px+.075*Math.cos(m*1.257),y+h,pz+.075*Math.sin(m*1.257),.055,.022,.055);
      ball(small,0xffc62e,px,y+h+.015,pz,.036,.028,.036);
    }
    batch(small);
    o.flower=flower;
    o.ring=hoop(o.model,1.55,0xffe27a,.05);
    o.ring.position.y=.12;
    return o;
  }));
  const swarm=Array.from({length:6},(_,i)=>({...bee(f.root,.5),i}));
  const pollen=puffs(f.root,0xffd23c,14,.06);
  let look=0,seen=false,wait=0,visited=-1;
  f.begin=47;
  f.reach=s=>3.12+9.5*smooth(50,54,s)*(1-smooth(72,76,s));
  f.solid=[{s:hive.s,x:hx,r:.95}];
  const round=()=>f.state.step>>1,goal=()=>{const d=dances[round()];return d&&patches.find(o=>o.way===d[0]&&o.long===d[1]);};
  f.bees={goal,patches,hive:box1};
  f.refresh=()=>{
    const n=f.state.step,going=n%2,count=round()+'/3';
    patches.forEach(o=>{o.ring.visible=!!going;});
    box1.action=f.view?'Am înțeles!':going?'Mai privește o dată':'Privește dansul';
    if(f.view)f.set(dances[round()][1]?'Merge drept și mult timp: floarea e departe. Încotro arată săgeata?':'Merge drept puțin timp: floarea e aproape. Încotro arată săgeata?',[box1],hive.s+22,count);
    else if(going)f.set('Aleargă la floarea arătată de albină! În sus pe fagure înseamnă înainte, spre soare.',[box1],hive.s+22,count);
    else f.set(n?'Altă albină dansează! Întoarce-te la stup.':'Albinele își spun prin dans unde sunt florile. Privește prin geamul stupului!',[box1],hive.s+22,count);
    box1.arrow.visible=!f.view;
    f.goal=going&&!f.view?{s:f.s,x:f.x}:null;
  };
  f.interact=()=>{
    if(!f.view){
      look=0;
      f.view={wide:true,exitLabel:'Lasă stupul',aim(camera){
        const portrait=camera.aspect<1,dist=portrait?5.2/Math.max(.5,camera.aspect*1.15):3.7;
        camera.position.set(hx,p.position.y+1.95,-hive.s+dist);
        camera.lookAt(hx,p.position.y+(portrait?1.7:1.75),-hive.s);
        camera.fov=44;
        camera.updateProjectionMatrix();
      }};
      f.sound('bee');
      return f.refresh();
    }
    if(look<2.4)return f.say('Mai privește puțin, până termină albina dansul.');
    f.view=null;
    if(f.state.step%2)return f.refresh();
    seen=true;
    f.next(6);
  };
  f.tick=(x,s,dt)=>{
    look+=dt;
    pollen.tick(dt);
    wait=Math.max(0,wait-dt);
    if(f.state.step%2&&!f.view&&!wait){
      const o=patches.find(o=>Math.hypot(o.s-s,o.x-x)<1.75),right=goal(),i=patches.indexOf(o);
      if(!o)visited=-1;
      else if(o===right){
        pollen.burst(o.x,o.model.position.y+1.2,-o.s,1,14);
        f.say(['Asta e floarea! Albinele vin după nectar (un suc dulce).','Bravo! Ai citit și un dans lung.','Perfect! Acum știi limba albinelor.'][round()],3);
        f.sound('bee',{gain:.7});
        f.next(6);
        wait=.5;
      }else if(i!==visited){
        visited=i;
        f.miss(o.way===right.way?(right.long?'Direcția e bună, dar floarea e mai departe!':'Direcția e bună, dar floarea e mai aproape de stup!'):
          'Aici nu vine nicio albină. Uită-te din nou la stup: încotro arată săgeata?');
      }
    }
    f.animateScenery(f.time);
  };
  f.animateScenery=time=>{
    const n=Math.min(round(),2),[way,long]=dances[n],a=turns[way],run=long?2.6:1.1,reach=long?.95:.45;
    // A straight waggling run, then a half circle back, left and right in turn.
    const loop=run+1.3,q=time%(loop*2),half=q>loop?1:-1,u=q%loop;
    let along,side=0,turn=0;
    if(u<run){along=u/run;turn=.3*Math.sin(time*38);side=.03*Math.sin(time*38);}
    else{const b=(u-run)/1.3*Math.PI;along=.5+.5*Math.cos(b);side=half*.3*Math.sin(b);turn=-half*b;}
    const y=(along-.5)*reach;
    dancer.root.position.set(y*Math.sin(a)+side*Math.cos(a),y*Math.cos(a)-side*Math.sin(a),.1);
    dancer.root.rotation.z=-a+turn;
    dancer.flap(time,u<run?.6:.1);
    track.rotation.z=-a;
    const drawn=u<run?Math.max(.02,along):1;
    shaft.scale.y=reach*drawn;
    shaft.position.y=reach*(drawn/2-.5);
    tip.position.y=reach*(drawn-.5)+.03;
    crowd.forEach((o,i)=>{o.flap(time+i,.05);o.root.position.z=.05+.006*Math.sin(time*5+i);});
    patches.forEach((o,i)=>{o.flower(time+i*2,.6);o.ring.scale.setScalar(1+.04*Math.sin(time*4+i));});
    sky.position.set(hx+2,height(f.s)+27,-f.s-150);
    // Foragers fly between the hive and the flower she found last.
    const found=round()-(f.state.step%2?0:0)-1,d=dances[Math.min(2,found)],to=d&&patches.find(o=>o.way===d[0]&&o.long===d[1]);
    swarm.forEach(({root,flap,i})=>{
      root.visible=!f.view;
      const t=time*.8+i*1.05;
      let px=hx+1.4*Math.cos(t*1.7+i),py=p.position.y+2.3+.5*Math.sin(t*2.3+i),ps=hive.s+1.1*Math.sin(t*1.9);
      if(to&&i<4){
        const k=.5-.5*Math.cos(t*.7);
        px=hx+(to.x-hx)*k+.3*Math.sin(t*5);ps=hive.s+(to.s-hive.s)*k;
        py=p.position.y+(to.model.position.y-p.position.y)*k+1.7+Math.sin(k*Math.PI)*1.1+.2*Math.sin(t*6);
      }
      const dx=px-root.position.x,dz=-ps-root.position.z;
      root.position.set(px,py,-ps);
      root.rotation.set(-Math.PI/2,0,Math.atan2(-dx,-dz),'YXZ');
      flap(time+i);
    });
  };
  f.settle=()=>{f.solid=[];sky.removeFromParent();patches.forEach(o=>{o.ring.visible=false;});f.state.step=6;};
}
