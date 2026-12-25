import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mesh,line,light,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {lump} from '../../mountain/three/winter.js';
import {touch} from '../../mountain/three/choose.js';
import {center,height,fords,surface,clamp,ease,mix} from './path.js';

// Two brooks without a bridge. One step reaches 1.85 m, from the middle of a
// stone to the middle of the next. The stones are [along the trail, across].
// On each brook one line of stones leads over and another one ends midway.
const reach=1.85,bank=3.7;
const layouts=[
  [[-2.2,-1.3],[-2.1,1.1],[-.7,2.1],[-.8,-2],[.5,-1.1],[1.3,.4],[2.4,1.3],[0,2.4],[2.5,-1.4]],
  [[-2.3,.2],[-1,1.4],[-1,-.9],[.5,2],[1.9,2.5],[.3,-1.9],[1.6,-2.4],[1.9,-.4]]
];
const rise=.17;

export function brookStones(f){
  const gold=light(0xffd24b),foam=light(0xe9f8f7);
  const sites=fords.map((ford,n)=>{
    const home=f.at(ford.s-bank,0,'Treci pe pietre',1.6,1.5),x=center(ford.s);
    const root=group(f.root,x,0,-ford.s);
    const stones=layouts[n].map(([ds,d],i)=>{
      const y=surface(ford,d),r=.43+.05*(i%3),o=group(root,d,y,-ds);
      ball(o,i%2?0xa39d92:0x918c84,0,-.16,0,r,.34,r*.92,lump(i+n*9,2,.13)).rotation.y=i*1.9;
      ball(o,0xb8b2a5,.02,.09,0,r*.72,.09,r*.66,lump(i+3,2,.1)).rotation.y=i;
      // The water parts around it, from left to right.
      for(const a of [-1,1])line(o,foam,[[-r*1.08,.02,0],[-r*.2,.02,a*r*1.05],[r*1.2,.02,a*r*1.1],[r*2.3,.02,a*r*.8]],.03,12);
      return {ds,d,y:y+rise,i};
    });
    batch(root);
    return {ford,home,x,stones};
  });
  const near={ds:-bank,d:0,bank:-1},far={ds:bank,d:0,bank:1};
  const ring=mesh(f.root,gold,new T.TorusGeometry(reach,.035,6,56));
  ring.rotation.x=Math.PI/2;
  // The arrow shows even when Bubu stands before it.
  const sign=light(0xffd24b),mark=mesh(f.root,sign,new T.ConeGeometry(.2,.32,5));
  sign.depthTest=false;
  mark.renderOrder=5;
  mark.rotation.z=Math.PI;
  ring.visible=mark.visible=false;
  let at=null,pick=null,move=0,from=null,seen=new Set();
  const site=()=>sites[Math.min(1,f.state.step)];
  const place=o=>{
    const {ford,x}=site();
    return {x:x+o.d,s:ford.s+o.ds,y:o.bank?null:o.y};
  };
  // A bank may be reached at any point, so it is as near as its edge.
  const gap=(a,b)=>a.bank||b.bank?Math.abs(a.ds-b.ds):Math.hypot(a.ds-b.ds,a.d-b.d);
  const spots=()=>[...site().stones,{...near,d:clamp(at.d,-2.6,2.6)},{...far,d:clamp(at.d,-2.6,2.6)}].filter(o=>gap(o,at)>.05);
  const ground=o=>{const p=place(o);return p.y??height(p.s,p.x);};

  // The nearest stone in the direction she is asked to look.
  function toward(dx,dy){
    let best=null,score=Infinity;
    for(const o of spots()){
      const u=o.d-at.d,v=o.ds-at.ds,l=Math.hypot(u,v),cos=(u*dx+v*dy)/l/Math.hypot(dx,dy);
      if(cos<.45||l>reach*1.9)continue;
      const value=l*(1+1.6*(1-cos));
      if(value<score){score=value;best=o;}
    }
    return best;
  }
  function begin(){
    at={...near,d:clamp(f.px-site().x,-2.6,2.6)};
    seen=new Set();
    move=0;
    pick=spots().filter(s=>!s.bank).sort((a,b)=>gap(a,at)-gap(b,at))[0];
    f.view={
      showPlayer:true,closeup:false,wide:true,exitLabel:'Înapoi pe mal',
      adjust(dx,dt,dy){if(!move&&Math.hypot(dx,dy)>.45)pick=toward(dx,dy)||pick;},
      tap(x,y,camera){
        if(move)return;
        let best=null,dist=.2;
        for(const o of spots()){
          const p=place(o),v=new T.Vector3(p.x,ground(o)+.1,-p.s).project(camera);
          const d=Math.hypot((v.x-x)*Math.min(1,camera.aspect),(v.y-y)*Math.min(1,1/camera.aspect));
          if(d<dist){dist=d;best=o;}
        }
        if(best){pick=best;step();}
      },
      aim(camera){
        const {ford,x}=site(),y=ford.y,portrait=camera.aspect<.86,here=f.carry||place(at);
        camera.position.set(mix(x,here.x,.4),y+(portrait?8.8:7.4),-mix(ford.s-1,here.s,.4)+(portrait?6:5.2));
        camera.lookAt(mix(x,here.x,.4),y,-mix(ford.s+.5,here.s,.35));
      }
    };
  }
  function step(){
    if(gap(at,pick)>reach){
      f.miss('Prea departe pentru un pas! Alege o piatră din cerc.');
      return;
    }
    from=at;
    at=pick;
    move=.001;
    f.sound('jump',{gain:.6});f.sound(at.bank?'step-grass':'step-rock',{gain:2,delay:.25});
  }
  function arrive(){
    move=0;
    if(at.bank===1){
      f.view=null;f.carry=null;
      ring.visible=mark.visible=false;
      return f.next(2);
    }
    if(at.bank===-1&&seen.size){
      f.say('Înapoi pe mal. Caută alt drum printre pietre.',3);
      seen=new Set();
    }
    if(!at.bank)seen.add(at.i);
    const next=spots().filter(o=>gap(o,at)<=reach),ahead=next.filter(o=>o.bank===1||!o.bank&&!seen.has(o.i));
    if(!ahead.length&&!at.bank)f.say('Fundătură: de aici nu ajungi la altă piatră nouă. Calcă înapoi și caută alt drum.',4.5);
    // Straight ahead, even too far for a step: the way is hers to find.
    pick=toward(0,1)||next[0];
  }
  f.refresh=()=>{
    const n=f.state.step,{home,ford}=site();
    f.set(f.view?(touch?'Cercul arată cât ajunge un pas. Atinge o piatră din cerc.':'Cercul arată cât ajunge un pas. Alege piatra cu săgețile, apoi E.'):
      n?'Încă un pârâu fără pod! Apropie-te de mal.':'Zăpada topită a umflat pârâul, iar pod nu e. Apropie-te de mal.',[home],ford.s-bank,n+'/2');
    home.arrow.visible=!f.view;
    home.action=f.view?'Calcă':'Treci pe pietre';
  };
  f.interact=()=>{
    if(f.view){if(!move)step();return;}
    begin();
    f.refresh();
  };
  // While she crosses, the button stays with her.
  f.tick=(x,s,dt)=>{
    f.px=x;
    const {home}=site();
    if(!f.view){
      if(f.carry){
        // Left from the menu: she is back on the bank.
        f.carry=null;
        ring.visible=mark.visible=false;
      }
      home.radius=1.5;
      home.x=center(home.s);
      return;
    }
    home.radius=99;
    let p=place(at),y=ground(at),turn=f.carry?.turn??Math.PI;
    if(move){
      move=Math.min(1,move+dt/.42);
      const a=place(from),k=ease(0,1,move);
      turn=Math.atan2(p.x-a.x,-(p.s-a.s));
      y=mix(ground(from),y,k)+.14*Math.sin(Math.PI*k);
      p={x:mix(a.x,p.x,k),s:mix(a.s,p.s,k)};
    }
    f.carry={x:p.x,s:p.s,y,turn};
    const {ford}=site();
    ring.visible=!move;
    ring.position.set(p.x,Math.max(ford.y,surface(ford,p.x-site().x))+.09,-p.s);
    mark.visible=!move;
    if(!move){
      const q=place(pick);
      mark.position.set(q.x,ground(pick)+.62+.07*Math.sin(f.time*5),-q.s);
      mark.rotation.y=f.time*2;
    }
    if(move===1)arrive();
  };
  f.settle=()=>{ring.removeFromParent();mark.removeFromParent();};
}
