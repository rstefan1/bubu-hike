import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,line,mesh,mat,cloth,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {board} from '../../mountain/three/choose.js';
import {lump} from '../../mountain/three/winter.js';
import {person} from '../../mountain/three/people.js';
import {center,height,clamp,stops} from './path.js';

// A girl has a white patch on her cheek, the first sign of frostbite. Bubu
// covers it, warms it gently and leads her and her father to the hut.
const door=stops[4]-5,spot=300;
function wool(p){
  const red=mat(0xd7372d,cloth),pale=mat(0xfff1d2,cloth);
  for(let i=0;i<7;i++){
    const a=i*.42,part=box(p,i%3===2?pale:red,-.34+i*.115,.44+.05*Math.sin(i*1.4),.08*Math.sin(a*2),.13,.09,.34,.03);
    part.rotation.z=.18*Math.cos(i*1.4);
  }
  for(let i=0;i<5;i++)line(p,red,[[.42,.42,-.13+i*.065],[.5,.36,-.13+i*.065],[.53,.27,-.13+i*.065]],.012,4);
}
function mitten(p){
  const blue=mat(0x3568ad,cloth);
  const hand=ball(p,blue,0,.47,0,.19,.1,.27);
  hand.rotation.y=.4;
  ball(p,blue,.2,.46,.06,.08,.07,.14).rotation.y=-.5;
  box(p,0xfff1d2,-.1,.47,.24,.3,.14,.1,.03).rotation.y=.4;
  for(let i=0;i<5;i++)ball(p,mat(0x8fd0ff,null,.9),-.2+i*.1,.33-.05*(i%2),.12+.05*Math.sin(i),.022,.045,.022);
}
export function frostnip(f){
  const family=group(f.root),look=f.at(spot,-1.9,'Privește obrazul',1.75,1.7);
  const girl=person(family,{size:.74,jacket:0xe0528a,trim:0xffd9e6,trousers:0x584a86,boots:0x7a4a2e,hat:0x7b57b8,hair:0x8a4f22,braids:true});
  const father=person(family,{size:1.02,jacket:0x2f7d6b,trim:0xf0c04a,trousers:0x343f4f,hat:0x274f8c,hair:0x3b2a20,beard:true,mitts:0x3a3f47});
  const {head}=girl;
  const patch=ball(head,new T.MeshLambertMaterial({color:0xfdfefe}),.077,.089,.115,.034,.03,.016);
  patch.rotation.set(0,.62,.2);
  const blush=ball(head,new T.MeshLambertMaterial({color:0xf29a8c}),-.077,.089,.114,.026,.022,.012);
  blush.rotation.set(0,-.62,-.2);
  const shawl=group(girl.root);
  shawl.scale.setScalar(.74);
  const ring=mesh(shawl,mat(0xd7372d,cloth),new T.TorusGeometry(.13,.058,10,26),0,1.475,.03);
  ring.rotation.x=Math.PI/2-.12;
  ring.scale.z=1.35;
  box(shawl,mat(0xd7372d,cloth),.1,1.27,.17,.11,.36,.05,.02).rotation.x=-.08;

  const things=['Fularul','Zăpadă','Mănușa udă'].map((name,i)=>{
    const o=f.at(spot+4,(i-1)*2.45,'Dă-i '+name.toLowerCase(),1.25,1.1),p=group(o.model);
    ball(p,0xeaf1fb,0,.05,0,.62,.3,.55,lump(i+2,1,.12));
    if(!i)wool(p);
    else if(i===1)for(const [x,y,z,r] of [[-.16,.42,.05,.15],[.15,.41,.1,.14],[0,.42,-.16,.13],[0,.6,.02,.14]])ball(p,0xffffff,x,y,z,r);
    else mitten(p);
    batch(p);
    o.correct=!i;
    o.why=i===1?'Niciodată cu zăpadă! Răcește și mai tare și zgârie pielea înghețată.':'Mănușa e udă, iar pielea udă îngheață și mai repede. Caută ceva cald și uscat.';
    return o;
  });
  const ways=['Frecăm tare','Mână caldă','Cu gheață'].map((text,i)=>{
    const o=f.at(spot+8,(i-1)*2.6,text,2.1,1.15);
    o.correct=i===1;
    o.why=i?'Gheața răcește pielea și mai tare. Are nevoie de căldură, încet.':'Pielea înghețată se rănește ușor când o freci. O încălzim fără să frecăm.';
    board(o.model,text,0x7a4a2a,2.2);
    return o;
  });
  const goal=f.at(door,0,'Intrați la cald',1.6,2.1);
  // The girl walks on Bubu's left, her father on the right.
  const walkers=[{who:girl,d:-1.9,rest:-1.9,turn:.55},{who:father,d:2.15,rest:-3,turn:.8}].map(o=>({...o,s:spot+(o.who===father?.75:0),at:o.rest,step:0}));
  let gap=0;
  if(f.state.step>2)walkers.forEach(o=>{o.s=null;});

  f.refresh=()=>{
    const n=f.state.step;
    for(const o of things)o.model.visible=n===1;
    for(const o of ways)o.model.visible=n===2;
    shawl.visible=n>1;
    patch.material.color.setHex(n>2?0xf4a596:n>1?0xf9ddd2:0xfdfefe);
    look.action=f.view?'Am văzut pata':'Privește obrazul';
    if(!n)f.set(f.view?'Pata albă e pielea care începe să înghețe. Fetița nici n-o mai simte!':'O fetiță și tatăl ei s-au oprit. Ceva e în neregulă cu obrazul ei.',[look],spot+1.4,'0/4');
    else if(n===1)f.set('Vântul taie! Cu ce îi acoperim obrazul?',things,spot+5.2,'1/4');
    else if(n===2)f.set('Obrazul e acoperit. Cum îl încălzim?',ways,spot+9.2,'2/4');
    else f.set('Obrazul se înroșește! Du‑i la cabană, la un ceai cald. Nu-i lăsa în urmă.',[goal],door+1,'3/4');
    look.arrow.visible=!n&&!f.view;
  };
  f.interact=o=>{
    const n=f.state.step;
    if(!n){
      if(!f.view){
        f.view={wide:true,exitLabel:'Înapoi pe potecă',aim(camera){
          const at=head.localToWorld(new T.Vector3(0,.09,0)),eye=head.localToWorld(new T.Vector3(.42,.16,1.15*Math.max(1,.8/camera.aspect)));
          camera.position.copy(eye);
          camera.lookAt(at);
        }};
        f.tone(480,.1);
        return f.refresh();
      }
      f.view=null;
      return f.next(4);
    }
    if(n<3){
      if(!o.correct)return f.miss(o.why);
      f.next(4);
      return f.say(n===1?'Da! Fularul ferește obrazul de vânt.':'Așa! O mână caldă, ținută ușor, încălzește pielea.',2.4);
    }
    f.next(4);
  };
  f.ready=o=>o!==goal||gap<5;
  f.tick=(x,s,dt)=>{
    const lead=f.state.step>2;
    f.pace=lead?.82:1;
    gap=0;
    for(const o of walkers){
      o.s??=Math.max(spot,s-1.5);
      const target=lead?s+(o.who===girl?.35:.1):o.s;
      const run=lead?clamp(target-o.s,-1,3.7*dt):0,before=o.s;
      if(lead&&run>0)o.s+=run;
      o.at+=((lead?o.d:o.rest)-o.at)*(1-Math.exp(-dt*1.6));
      const moving=Math.min(1,(o.s-before)/Math.max(dt,.001)/2.5);
      o.step+=(moving-o.step)*(1-Math.exp(-dt*8));
      const px=center(o.s)+o.at;
      o.who.root.position.set(px,height(o.s,px)-.02,-o.s);
      const turn=lead?o.step>.2?Math.PI:Math.atan2(x-px,o.s-s):o.turn,now=o.who.root.rotation;
      const way=turn-now.y;
      now.y+=Math.atan2(Math.sin(way),Math.cos(way))*(1-Math.exp(-dt*6));
      o.who.animate(f.time+(o.who===girl?0:.4),o.step,lead&&s-o.s>3.4&&o.who===girl?1:0);
      gap=Math.max(gap,s-o.s);
    }
    if(!lead)return;
    f.limit=Math.min(door+1,Math.max(spot+9,Math.min(...walkers.map(o=>o.s))+8));
    if(gap>4.6)f.say('Așteaptă-i! Fetița merge mai încet.',.4);
  };
  f.settle=()=>{
    f.view=null;
    for(const o of [...things,...ways])o.model.visible=false;
    shawl.visible=true;
    patch.material.color.setHex(0xf29a8c);
    if(!f.time)walkers.forEach(o=>{o.s=stops[4]+4;});
    walkers.forEach((o,i)=>{o.from=[o.s??door,o.at];o.to=[stops[4]+3.6+i*.8,i?-4.1:-2.9];});
  };
  let began=null;
  f.animateScenery=time=>{
    // They go on to the door of the hut and wave.
    began??=time;
    const t=f.time?clamp((time-began)/3.2,0,1):1;
    for(const o of walkers){
      const s=o.from[0]+(o.to[0]-o.from[0])*t,x=center(s)+o.from[1]+(o.to[1]-o.from[1])*t;
      o.who.root.position.set(x,height(s,x)-.02,-s);
      o.who.root.rotation.y=t<1?Math.PI:.45;
      o.who.animate(time,t<1?1:0,t===1&&o.who===girl?1:0);
    }
  };
}
