import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,paint,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {greatBeech} from '../../mountain/three/autumn.js';
import {board,touch} from '../../mountain/three/choose.js';
import {center,height,terrainHeight,clamp} from './path.js';

// The foresters' trick: a stick as long as your arm, held upright, covers
// the whole tree when you stand as far from it as the tree is tall.
const tall=24,S=424,side=-6.2,arm=.9;
const tree={s:S,x:center(S)+side};
const line=s=>center(s)-.5;
const distance=s=>Math.hypot(line(s)-tree.x,s-S);
// Where the stick just covers it.
export const right=(()=>{let s=S-8;while(distance(s)<tall)s-=.05;return s;})();

function flag(p,n){
  cylinder(p,0xf4ead2,0,.5,0,.028,.028,1.05,6);
  const map=paint(128,96,c=>{
    c.fillStyle=n===tall?'#ffd24b':'#d22922';c.fillRect(0,0,128,96);
    c.fillStyle=n===tall?'#3a2412':'#fff';c.font='bold 66px sans-serif';c.textAlign='center';c.fillText(String(n),64,72);
  });
  mesh(p,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(.66,.48),.33,.82,.02);
}

export function beechHeight(f){
  const ground=Math.min(...[-.6,.6].flatMap(d=>[terrainHeight(S,tree.x+d),terrainHeight(S+d,tree.x)]));
  const giant=group(f.root,tree.x,ground,-S);
  greatBeech(giant,tall,!detail);
  const o=f.at(414,-1.7,'Ridică bățul',1.75,1.7);
  const post=o.model;
  cylinder(post,0x8c5d36,0,.62,0,.035,.045,1.25,8);
  ball(post,0xffc84a,0,1.27,0,.06);
  // The stick in her hand, drawn at arm's length in front of the eye.
  const stick=group(f.root);
  box(stick,0x9a6233,0,arm/2,0,.032,arm,.032);
  const tip=light(0xffd24b);
  for(const y of [.008,arm-.008])box(stick,tip,0,y,0,.085,.016,.04);
  const flags=group(f.root);
  for(let n=4;n<=tall;n+=4){
    const t=n/tall,s=S+(right-S)*t,x=tree.x+(line(right)-tree.x)*t;
    flag(group(flags,x,terrainHeight(s,x),-s),n);
  }
  const answers=['12 m','24 m','36 m'].map((text,i)=>{
    const a=f.at(431,(i-1)*2.6,text,2.3,1.25);
    a.correct=i===1;
    board(a.model,text,0x7a4a2a,2);
    return a;
  });
  let at=S-13;
  const eye=()=>new T.Vector3(line(at),height(at,line(at))+1.55,-at);
  function look(){
    at=S-13;
    f.view={
      wide:true,exitLabel:'Lasă bățul',
      adjust(_,dt,dy){at=clamp(at+dy*dt*5.2,S-31,S-9);},
      tap(x,y){at=clamp(at+(y<0?-1.5:1.5),S-31,S-9);},
      aim(camera){
        const from=eye(),d=Math.hypot(tree.x-from.x,-S-from.z);
        const way=new T.Vector3((tree.x-from.x)/d,0,(-S-from.z)/d);
        const slope=(ground-from.y)/d;
        stick.position.copy(from).addScaledVector(way,arm);
        stick.position.y=from.y+slope*arm;
        // A little to the right of the trunk, so both ends can be compared.
        stick.position.addScaledVector(new T.Vector3(-way.z,0,way.x),.045);
        stick.rotation.y=Math.atan2(-way.x,-way.z);
        camera.position.copy(from);
        const up=Math.atan(slope),top=Math.atan(slope+tall/d);
        const middle=(up+top)/2+.05;
        camera.lookAt(from.x+way.x,from.y+Math.tan(middle),from.z+way.z);
        camera.fov=78;
        camera.updateProjectionMatrix();
      }
    };
  }
  f.refresh=()=>{
    const n=f.state.step;
    stick.visible=!!f.view;
    flags.visible=n>0;
    post.visible=!n;
    answers.forEach(a=>{a.model.visible=n>0;});
    if(n)return f.set('Fagul e la fel de înalt cât de departe a stat Bubu. Citește steagul auriu. Cât are fagul?',answers,431,'1/2');
    o.action=f.view?'Bățul acoperă fagul':'Ridică bățul';
    f.set(f.view?(touch?'Trage joystickul în jos':'Dă-te înapoi cu ↓')+' până când bățul acoperă tot fagul, de la rădăcină până în vârf.':
      'Cât de înalt e fagul cel mare? Îl măsurăm fără să ne urcăm în el, doar cu un băț.',[o],o.s+1,'0/2');
    o.arrow.visible=!f.view;
  };
  f.interact=a=>{
    if(f.state.step){
      if(!a.correct)return f.miss('Uită-te înapoi, la steagul auriu: acolo a stat Bubu când bățul a acoperit fagul.');
      return f.next(2);
    }
    if(!f.view){
      look();
      f.tone(480,.1);
      return f.refresh();
    }
    const d=distance(at);
    if(d<tall-1.5)return f.miss('Fagul se vede mai înalt decât bățul. Dă-te mai înapoi ↓');
    if(d>tall+1.5)return f.miss('Acum bățul trece de vârful fagului. Vino mai în față ↑');
    f.view=null;
    f.next(2);
    f.say('Bravo! Am pus steaguri de la fag până la locul lui Bubu. Citește-l pe cel auriu.',4.5);
  };
  f.settle=()=>{
    stick.visible=post.visible=false;
    flags.visible=true;
    answers.forEach(a=>{a.model.visible=a.correct;});
  };
}
