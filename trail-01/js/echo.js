import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,light} from '../../mountain/three/shared/art.js?v=20261219-6';
import {plate,puffs,chase,clamp} from '../../mountain/three/play.js';
import {center,height} from './path.js';
import {balcony,walls,across} from './chasm.js';

// Bubu shouts from the balcony and sees the sound fly to a wall and back. The
// longer it takes, the farther the wall. She stops the clock herself.
const slack=.36,near=.2;
const names=['o secundă','2 secunde','3 secunde'];
export const heading=turn=>Math.atan2(-Math.cos(turn),-Math.sin(turn));

export function echo(f){
  const o=f.at(balcony.s,balcony.d,'Strigă din balcon',2.6,1.9);
  const x0=center(balcony.s)+balcony.d,y0=height(balcony.s,x0);
  const plain=color=>{const m=light(color);m.fog=false;return m;};
  const paint=plain(0xffd23c),waves=[0,1,2].map(k=>mesh(f.root,paint,new T.TorusGeometry(1,.045+.02*k,6,40)));
  // Where the shout will go.
  const aim=group(f.root),dash=plain(0xfff3b0);
  for(let i=0;i<4;i++)mesh(aim,dash,new T.TorusGeometry(.13+.07*i,.017+.003*i,5,28),0,0,1.2+.75*i);
  const flag=mesh(f.root,plain(0xffd24b),new T.ConeGeometry(1,1.7,5));
  flag.rotation.z=Math.PI;
  const tags=walls.map(w=>{
    const k=w.seconds,at=across(w.turn,w.far*.86,w.tall*.36+.8),p=group(f.root,at.x,at.y,at.z);
    p.rotation.y=Math.PI/2-w.turn;
    const sign=plate(p,5.2*k**.92,2.1*k**.92,c=>{
      c.fillStyle='#12322b';
      c.beginPath();c.roundRect(4,4,304,118,26);c.fill();
      c.strokeStyle='#ffd23c';c.lineWidth=6;c.stroke();
      c.fillStyle='#fff6d6';c.font='bold 58px sans-serif';c.textAlign='center';
      c.fillText(k===1?'1 secundă':k+' secunde',156,82,280);
    },312);
    sign.material.fog=false;
    return p;
  });
  const dust=puffs(f.root,0xffffff,14,.5);
  let turn=.42,goal=null,flying=null,cheer=0,lead=0,ready=0,ticked=0,bang=false;
  f.begin=199;
  const heard=i=>!!((f.state.heard||0)&(1<<i));
  const aimed=()=>walls.findIndex(w=>Math.abs(w.turn-turn)<near);
  f.echo={walls,aimed,heard,get turn(){return turn;},get flying(){return flying;}};
  f.refresh=()=>{
    const n=f.state.step;
    f.set(!f.view?'Vino la balustrada din stânga. Cât de departe sunt pereții de stâncă? Întreabă-i cu un strigăt!':
      n===3?'Cu cât ecoul vine mai târziu, cu atât peretele e mai departe. Arată peretele cel mai îndepărtat!':
      'Întoarce-te cu ← → sau cu joystickul spre un perete, apoi strigă!',[o],balcony.s,Math.min(n,3)+'/3');
    o.arrow.visible=!f.view;
    label();
  };
  function label(){
    o.action=cheer?'':!f.view?'Strigă din balcon':flying?'Stop!':f.state.step===3?'Acesta e cel mai departe!':'Strigă!';
  }
  function shout(){
    const i=aimed();
    if(i>=0&&heard(i))return f.say('Peretele acesta l-ai măsurat deja. Întoarce-te spre altul!');
    flying={i,turn:i<0?turn:walls[i].turn,t:0,total:i<0?2.2:walls[i].seconds};
    ticked=0;bang=false;
    f.instruction='Privește cercurile! Apasă Stop exact când se întorc la Bubu.';
    f.say('„Ehe-heeei!”',1.1);
    f.sound('shout');
    label();
  }
  function stop(){
    const {i,t,total}=flying;
    if(i<0)return;
    if(t<total-slack){
      flying=null;
      f.miss('Prea devreme! Sunetul era încă pe drum. Așteaptă până se întorc cercurile la Bubu.');
      f.refresh();
    }else{
      flying=null;
      f.state.heard=(f.state.heard||0)|(1<<i);
      f.say('Ecoul a venit după '+names[walls[i].seconds-1]+'!',2.6);
      if(f.state.step===2)goal=walls[1].turn-.27;
      f.next(5);
    }
    label();
  }
  f.interact=()=>{
    if(cheer)return;
    if(!f.view){
      ready=f.time+.25;
      f.view={wide:true,showPlayer:true,exitLabel:'Pleacă de la balustradă',
        adjust(dx,dt){
          if(flying||cheer)return;
          if(dx)goal=null;
          if(goal!==null){turn=chase(turn,goal,5,dt);if(Math.abs(turn-goal)<.01)goal=null;}
          turn=clamp(turn+dx*dt*.85,-.78,.8);
        },
        tap(nx,ny,camera){
          const at=new T.Vector3(nx,ny,.5).unproject(camera).sub(camera.position);
          goal=clamp(Math.atan2(-at.z,-at.x),-.78,.8);
        },
        aim(camera){
          // Behind Bubu, turning with her but a little less.
          const portrait=camera.aspect<.86,a=lead*(portrait?1:.82),back=portrait?5.6:4.9;
          camera.position.set(x0+back*Math.cos(a),y0+3.05,-balcony.s+back*Math.sin(a));
          const at=across(a,20,portrait?1.4:2.6);
          camera.lookAt(at);
          camera.fov=portrait?64:50;
          camera.updateProjectionMatrix();
        }};
      return f.refresh();
    }
    if(flying)return stop();
    if(f.time<ready)return;
    if(f.state.step<3)return shout();
    const i=aimed();
    if(i<0)return f.say('Întoarce-te spre unul dintre pereți.');
    if(walls[i].seconds<3)return f.miss('Aici ecoul s-a întors după '+names[walls[i].seconds-1]+'. Caută peretele cu ecoul cel mai târziu!');
    cheer=f.time+3.4;
    f.flock.burst=f.time;
    f.sound('sparkle');f.sound('wings',{far:.3});
    f.say('Da! Drumul cel mai lung e spre peretele din mijloc. Ai speriat puțin păsările!',3.4);
    label();
  };
  f.tick=(x,s,dt)=>{
    dust.tick(dt);
    // Only the echo is heard here.
    f.quiet=!!f.view;
    lead=chase(lead,flying?flying.turn:turn,6,dt);
    if(f.view){
      f.put(balcony.s,x0,heading(lead));
      f.goal={s,x};
    }else f.goal=null;
    if(cheer&&f.time>cheer){
      cheer=0;f.view=null;
      return f.next(4);
    }
    if(flying){
      flying.t+=dt;
      const {i,t,total}=flying;
      if(Math.floor(t)>ticked&&t<total-.1){ticked=Math.floor(t);f.sound('tick');}
      f.counter=Math.min(t,total).toFixed(1).replace('.',',')+' s';
      if(i>=0&&!bang&&t>=total/2){
        bang=true;
        const h=walls[i].hit;
        dust.burst(h.x+1,h.y,h.z,1.4*walls[i].seconds,8);
      }
      if(i>=0&&t>=total&&!flying.back){flying.back=true;f.sound('shout',{gain:.5,far:.55,pan:.7*Math.cos(walls[i].turn)});f.say('„…ehe-heeei!”',.7);}
      if(t>total+slack){
        flying=null;
        f.refresh();
        f.miss(i<0?'Nu s-a întors nimic: acolo nu e niciun perete. Întoarce-te spre o stâncă!':
          'Ecoul s-a întors, dar cronometrul mergea încă. Apasă Stop chiar când ajung cercurile la Bubu!');
        label();
      }
    }
    pose();
  };
  function pose(){
    const t=f.time;
    waves.forEach((w,k)=>{
      w.visible=false;
      if(!flying)return;
      const half=flying.total/2,far=flying.i<0?60:walls[flying.i].far*.95,age=flying.t-k*.09;
      if(age<0||flying.i<0&&age>half*2)return;
      const out=flying.i<0||age<half,q=flying.i<0?age/(half*2):out?age/half:2-age/half;
      if(q<0)return;
      w.visible=true;
      if(!k)paint.color.set(out?0xffd23c:0x3fe0ff);
      const up=1.35+q*(flying.i<0?6:walls[flying.i].hit.y-y0-1.35);
      w.position.copy(across(flying.turn,.8+q*far,up));
      w.rotation.set(0,Math.PI/2-flying.turn,0);
      w.scale.setScalar((.35+.075*far*q)*(1-.16*k));
    });
    const i=f.view&&!flying&&!cheer?aimed():-1;
    aim.visible=!!f.view&&!flying&&!cheer;
    aim.position.set(x0,y0+1.35,-balcony.s);
    aim.rotation.y=heading(turn);
    aim.children.forEach((r,k)=>r.scale.setScalar(1+.12*Math.sin(t*6-k)));
    flag.visible=i>=0;
    if(i>=0){
      const w=walls[i],k=w.seconds;
      flag.position.copy(across(w.turn,w.far*.9,w.tall+3.1*k+.35*k*Math.sin(t*4)));
      flag.scale.setScalar(.75*k);
      flag.rotation.y=t*2;
    }
    tags.forEach((p,j)=>{p.visible=!!f.view&&heard(j)&&!cheer;});
  }
  f.settle=()=>{tags.concat(waves,aim,flag).forEach(p=>{p.visible=false;});};
}
