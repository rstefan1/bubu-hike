import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,box,cylinder,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {drawLeaf} from '../../mountain/js/missions/leaf-key-mission.js';
import {puffs,patch,chase,clamp} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// The wind shakes the trees. Bubu runs under the leaf she is asked for and
// catches it for her herbarium, a page on a stand at the end of each clearing.
const trees=[
  {kind:'maple',name:'ARȚAR',ask:'Prinde frunza de arțar: are colți ascuțiți, ca o mână cu degetele desfăcute.',
    is:'Asta e de arțar: are colți ascuțiți.',done:'Semințele de arțar cad învârtindu-se, ca niște elice.'},
  {kind:'oak',name:'STEJAR',ask:'Prinde frunza de stejar: marginea ei face valuri mari și rotunde.',
    is:'Asta e de stejar: are valuri rotunde.',done:'Din ghindele stejarului cresc alți stejari.'},
  {kind:'beech',name:'FAG',ask:'Prinde frunza de fag: marginea ei e netedă, fără dinți.',
    is:'Asta e de fag: are marginea netedă.',done:'Fructele fagului se numesc jir. Veverițelor le plac mult.'},
  {kind:'hornbeam',name:'CARPEN',ask:'Prinde frunza de carpen: are dinți mici pe margine, ca un fierăstrău.',
    is:'Asta e de carpen: are dinți mici pe margine.',done:'Carpenul are unul dintre cele mai tari lemne din pădure.'}
];
// The order the leaves come in for each tree: 0 is the one she needs.
const mix=[[2,0,1,3,0],[3,0,2,0,1],[1,3,0,3,0],[2,1,2,0,2,0]];
const starts=[13,30,47,64],long=9,top=6.6;
const spots=[[-1.9,3],[1.7,5.4],[-.4,1.8],[2.2,3.4],[-2.2,6.2],[.5,7],[1.1,2.4],[-1.2,5]];

export function leafRain(f){
  const plane=new T.PlaneGeometry(1,1);
  const skins=trees.map(({kind})=>new T.MeshBasicMaterial({map:paint(384,384,c=>drawLeaf(c,kind,192,188,345)),alphaTest:.5}));
  const shapes=trees.map(({kind})=>new T.MeshBasicMaterial({alphaTest:.5,map:paint(256,256,c=>{
    drawLeaf(c,kind,128,125,230);
    c.globalCompositeOperation='source-in';
    c.fillStyle='#c9b991';c.fillRect(0,0,256,256);
  })}));
  const dust=puffs(f.root,0xe9b04a,18,.09);
  const pages=starts.map((s,i)=>{
    const spot=f.at(s+long/2,0,'',.4,long/2);
    const d=i%2?3.6:-3.6,at=s+long+1.2,x=center(at)+d,stand=group(f.root,x,height(at,x),-at);
    stand.rotation.y=-d*.09;
    for(const u of [-.8,.8])cylinder(stand,0x6b4428,u,.75,-.06,.05,.07,1.6,8);
    const page=group(stand,0,1.62,0);
    page.rotation.x=-.2;
    box(page,0x7a4a2a,0,0,-.05,2.5,1.72,.08);
    box(page,0xfff6df,0,0,0,2.32,1.54,.04);
    mesh(page,new T.MeshBasicMaterial({map:paint(512,96,c=>{
      c.fillStyle='#fff6df';c.fillRect(0,0,512,96);
      c.fillStyle='#4a2e18';c.font='bold 66px sans-serif';c.textAlign='center';c.fillText(trees[i].name,256,70);
    })}),new T.PlaneGeometry(1.5,.28),0,-.58,.03);
    const slots=[-1,1].map(u=>{
      const empty=mesh(page,shapes[i],plane,u*.55,.17,.03),full=mesh(page,skins[i],plane,u*.55,.17,.04);
      empty.rotation.z=full.rotation.z=-u*.16;
      empty.scale.setScalar(1.02);full.scale.setScalar(1.08);
      return full;
    });
    return {s,spot,stand,slots};
  });
  const leaves=Array.from({length:5},()=>{
    const model=group(f.root),shade=patch(f.root,0x6b4a2c,.5,.5,.5);
    const faces=skins.map(skin=>mesh(model,skin,plane));
    model.scale.setScalar(1.35);
    model.visible=shade.visible=false;
    return {model,shade,faces,up:0,x:0,s:0,kind:0};
  });
  let clock=0,drop=0,spot=0,home=null;
  f.leaves=leaves;
  const round=()=>f.state.step>>1;
  f.refresh=()=>{
    const n=round();
    pages.forEach(({slots},i)=>slots.forEach((o,j)=>{o.visible=2*i+j<f.state.step;}));
    f.set(trees[n].ask,[pages[n].spot],starts[n]+long,f.state.step+'/8');
    pages[n].spot.arrow.visible=false;
    f.wanted=n;
  };
  function shake(n){
    const leaf=leaves.find(o=>!o.model.visible);
    if(!leaf)return;
    const order=mix[n],[d,ahead]=spots[spot++%spots.length];
    leaf.kind=(n+order[drop++%order.length])%4;
    leaf.s=starts[n]+ahead+.5;
    leaf.home=center(leaf.s)+d*.92;
    leaf.x=leaf.home;
    leaf.up=top;
    leaf.phase=drop*1.7;
    leaf.faces.forEach((o,i)=>{o.visible=i===leaf.kind;});
    leaf.model.visible=leaf.shade.visible=true;
  }
  const drops=leaf=>{leaf.model.visible=leaf.shade.visible=false;};
  f.tick=(x,s,dt)=>{
    const n=round(),here=s>starts[n]-1;
    f.back=here?3.4:0;
    f.up=here?-1.9:0;
    dust.tick(dt);
    if(home){
      // The leaf she caught flies to its place on the page.
      home.t=Math.min(1,home.t+dt*1.5);
      home.leaf.model.position.lerpVectors(home.from,home.to,home.t);
      home.leaf.model.position.y+=1.5*Math.sin(home.t*Math.PI);
      if(home.t<1)return;
      drops(home.leaf);
      home=null;
      const done=f.state.step%2,{done:told}=trees[n];
      f.next(8);
      if(done&&f.state.step<8){
        leaves.forEach(drops);
        clock=0;
        f.say(told,4.5);
      }
      return;
    }
    if(!here)return;
    clock-=dt;
    if(clock<=0){
      shake(n);
      clock=[1.15,1.05,1,.9][n];
      if(!(drop%4))f.sound('gust',{gain:.4,far:.3});
    }
    for(const leaf of leaves){
      if(!leaf.model.visible)continue;
      leaf.up-=dt*(1.45+.17*n);
      const sway=Math.sin(f.time*1.7+leaf.phase),ground=height(leaf.s,leaf.x);
      leaf.x=clamp(leaf.home+sway*(.35+.22*n),center(leaf.s)-2.8,center(leaf.s)+2.8);
      leaf.model.position.set(leaf.x,ground+leaf.up,-leaf.s);
      leaf.model.rotation.set(-.12+.25*Math.sin(f.time*2.3+leaf.phase),0,sway*.45);
      leaf.shade.position.set(leaf.x,ground+.05,-leaf.s);
      leaf.shade.scale.setScalar(.25+.5*(1-leaf.up/top));
      const reach=leaf.up-f.jump;
      if(reach<1.75&&reach>.2&&Math.hypot(leaf.x-x,(leaf.s-s)*.85)<1){
        if(leaf.kind===n){
          const slot=pages[n].slots[f.state.step%2];
          leaf.shade.visible=false;
          home={leaf,t:0,from:leaf.model.position.clone(),to:slot.getWorldPosition(new T.Vector3())};
          f.sound('rustle');
          return;
        }
        dust.burst(leaf.x,ground+1.4,-leaf.s,.7);
        drops(leaf);
        f.miss(trees[leaf.kind].is+' Caută pe pagină cum arată cea de '+trees[n].name.toLowerCase()+'.');
      }else if(leaf.up<.12)drops(leaf);
    }
  };
  f.interact=()=>{};
  f.settle=()=>{
    leaves.forEach(drops);
    pages.forEach(({slots})=>slots.forEach(o=>{o.visible=true;}));
  };
}
