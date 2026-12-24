import * as T from '../../mountain/three/vendor/three.module.min.js';
import {plant,bumblebee} from './flora.js';
import {chase,clamp,smooth} from '../../mountain/three/play.js';
import {center,height,flowerbeds} from './path.js';

// Bubu looks for a flower by its clue, then takes its picture. The picture is
// sharp from one distance only, so she steps closer or back.
const rounds=[
  {name:'Smirdarul',clue:'Caută un tufiș mic, cu ciorchini de flori roz.',plants:['daisy','smirdar','gentian'],right:1,best:1.75,start:3.1,start2:-.5},
  {name:'Ghințura',clue:'Caută o floare scundă, ca o pâlnie albastră deschisă spre cer.',plants:['gentian','bellflower','dandelion'],right:0,best:1.5,start:.85,start2:.42},
  {name:'Clopoțelul',clue:'Caută florile mov care atârnă cu gura în jos.',plants:['gentian','arnica','bellflower'],right:2,best:1.4,start:2.7,start2:-.4,windy:true},
  {name:'Arnica',clue:'Caută un soare galben, cu petale lungi, pe o tulpină înaltă.',plants:['dandelion','arnica','daisy'],right:1,best:1.5,start:.75,start2:.45,guest:true}
];
const wrong={
  daisy:'Asta e margareta, cu petale albe.',smirdar:'Ăsta e smirdarul, un tufiș cu flori roz.',
  gentian:'Asta e ghințura: pâlnia ei stă cu gura în sus.',bellflower:'Ăștia sunt clopoțeii: atârnă cu gura în jos.',
  dandelion:'Asta e păpădia: are tulpina scurtă și floarea ca un pompon.',arnica:'Asta e arnica, galbenă și înaltă.'
};
const tops={smirdar:.42,gentian:.3,bellflower:.42,arnica:.5};

export function photographer(f){
  const canvas=document.querySelector('#world');
  const beds=rounds.map((r,n)=>r.plants.map((kind,k)=>{
    const {s,d}=flowerbeds[n*3+k],o=f.at(s,d,'Fotografiază',1.15,1.35);
    o.kind=kind;
    o.plant=plant(o.model,kind);
    o.plant.rotation.y=n+k*1.7;
    return o;
  }));
  const bee=bumblebee(f.root);
  bee.root.visible=false;
  let far=0,pan=0,flash=0,sway=0,sat=0,taken=null,drawn='';
  const rest=new T.Vector3();
  f.begin=86;
  f.photo={rounds,beds,get far(){return far;},get pan(){return pan;},get sway(){return sway;},get sat(){return sat;}};
  const paint=text=>{if(text!==drawn){drawn=text;canvas.style.filter=text;canvas.style.transform=text.startsWith('blur')?'scale(1.05)':'';}};
  const now=()=>rounds[Math.min(f.state.step,3)],subject=()=>beds[Math.min(f.state.step,3)][now().right];
  f.refresh=()=>{
    const n=f.state.step,r=now(),row=beds[n];
    if(!f.view)paint('');
    if(f.view){
      f.goal=null;
      subject().action='Fă poza';
      f.set(r.windy?'↑ ↓ apropie sau depărtează aparatul. Fă poza când vântul se oprește!':r.guest?'Potrivește poza cu săgețile. Așteaptă să se așeze bondarul pe floare!':
        '↑ te apropii, ↓ te depărtezi, până când floarea se vede clar. ← → o aduci în cerc.',[subject()],subject().s+4,n+'/4');
      subject().arrow.visible=false;
      return;
    }
    for(const o of row)o.action='Privește floarea';
    f.set(r.name+': '+r.clue[0].toLowerCase()+r.clue.slice(1),row,row[2].s+3.5,n+'/4');
    // She has to find it herself.
    for(const o of row)o.arrow.visible=false;
    f.goal={s:row[1].s,x:center(row[1].s)};
  };
  function open(){
    const r=now(),o=subject();
    far=r.start;pan=r.start2;taken=null;flash=0;sat=0;
    const side=Math.sign(o.d),y=height(o.s,o.x),eye=new T.Vector3(),look=new T.Vector3(),top=tops[o.kind];
    f.view={
      exitLabel:'Lasă aparatul foto',
      adjust(dx,dt,dy){
        if(taken!==null)return;
        far=clamp(far-dy*dt*1.15,.55,3.3);
        pan=clamp(pan+dx*dt*.75,-.8,.8);
      },
      aim(camera){
        // From the trail, a little above the flower.
        camera.fov=clamp(34/Math.sqrt(camera.aspect),30,52);
        camera.updateProjectionMatrix();
        const a=.75,ex=-side*Math.sin(a)*far,ez=Math.cos(a)*far;
        const px=Math.cos(a)*pan,pz=side*Math.sin(a)*pan;
        eye.set(o.x+ex+px*.4,y+top+.09+far*.3,-o.s+ez+pz*.4);
        eye.y=Math.max(eye.y,height(-eye.z,eye.x)+.28);
        look.set(o.x+px,y+top*.86,-o.s+pz);
        camera.position.copy(eye);
        camera.lookAt(look);
      }
    };
    f.refresh();
  }
  f.interact=o=>{
    if(!f.view){
      if(o!==subject())return f.miss(wrong[o.kind]+' Mai caută!');
      return open();
    }
    if(taken!==null)return;
    const r=now(),off=far-r.best;
    if(Math.abs(pan)>.17)return f.miss('Floarea nu e în cerc. Mută aparatul spre '+(pan>0?'stânga ←':'dreapta →'));
    if(Math.abs(off)>.2)return f.miss(off>0?'Poza e neclară: ești prea departe. Apropie-te ↑':'Poza e neclară: ești prea aproape. Dă-te înapoi ↓');
    if(r.windy&&Math.abs(sway)>.12)return f.miss('Poza a ieșit mișcată. Așteaptă să se oprească vântul!');
    if(r.guest&&!sat)return f.miss('Bondarul încă zboară. Așteaptă să se așeze!');
    taken=0;flash=1;
    f.tone(1250,.06);
  };
  function visit(time,dt){
    // It circles for a while, then sits on the flower for a few seconds.
    const o=beds[3][rounds[3].right],turn=time%7.5,down=smooth(3,3.8,turn)*(1-smooth(6.7,7.3,turn));
    o.plant.updateWorldMatrix(true,false);
    o.plant.localToWorld(rest.copy(o.plant.userData.top));
    const a=time*2.6;
    bee.root.position.set(rest.x+(1-down)*.42*Math.cos(a),rest.y+(1-down)*(.16+.09*Math.sin(time*5)),rest.z+(1-down)*.34*Math.sin(a));
    bee.root.rotation.y=down>.9?.9:-a;
    bee.fly(time,down<.98);
    sat=down>.98?1:0;
  }
  f.tick=(x,s,dt)=>{
    const r=now(),o=subject();
    // A breeze comes and goes over the crest.
    const gust=r.windy?Math.max(0,Math.sin(f.time*1.35))**.7:.12;
    sway=chase(sway,gust*.42*Math.sin(f.time*4.3),9,dt);
    o.plant.rotation.z=sway*.55;
    o.plant.rotation.x=sway*.2;
    bee.root.visible=f.state.step>=3;
    if(bee.root.visible)visit(f.time,dt);
    if(!f.view){
      const near=beds[f.state.step].find(q=>Math.hypot(q.s-s,q.x-x)<2.3);
      if(near)f.goal={s:near.s,x:near.x};
      else{const next=beds[f.state.step].find(q=>q.s>s)??subject();f.goal={s:next.s,x:center(next.s)};}
      return;
    }
    if(taken===null){
      const blur=Math.max(0,Math.abs(far-r.best)-.12)*8+(r.windy?Math.abs(sway)*3:0);
      return paint(blur<.3?'':'blur('+Math.min(11,blur).toFixed(1)+'px)');
    }
    taken+=dt;
    flash=chase(flash,0,5,dt);
    paint(flash<.03?'':'brightness('+(1+2.4*flash).toFixed(2)+')');
    if(taken<1)return;
    o.plant.rotation.set(0,o.plant.rotation.y,0);
    f.view=null;taken=null;
    paint('');
    dispatchEvent(new Event('resize'));
    f.say(['Ce poză clară! Smirdarul crește doar sus, deasupra pădurii.','Clic! Bondarii intră cu totul în pâlnia ei.','Clic! Clopoțeii stau drepți doar când tace vântul.','Clic! Și bondarul a ieșit în poză!'][f.state.step],3.2);
    f.next(4,[587,659,784,880][f.state.step]);
  };
  f.settle=()=>{paint('');bee.root.visible=true;};
  let last=0;
  f.animateScenery=time=>{visit(time,time-last);last=time;};
}
