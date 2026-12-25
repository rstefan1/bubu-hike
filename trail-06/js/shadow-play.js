import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,mesh,light,mat,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {person} from '../../mountain/three/people.js';
import {chase,clamp,smooth,puffs} from '../../mountain/three/play.js';
import {center,height} from './path.js';

// At night the hut keeper hangs a sheet over the trail and lights a lantern.
// Bubu carries cardboard figures between the two. Near the light a shadow is
// big, far from it small. Four shadows tell the legend of Baba Dochia.
const lamp={s:243,up:1.7},sheet={s:257.5,w:7.8,low:.75,high:5.15};
const card=.82,held=2.12;

/* ------------------------------------------------------- cardboard figures */

// Closed outlines, turned counter-clockwise, about 1 high round the middle.
const oval=(x,y,w,h,n=22,wavy=0,k=9)=>Array.from({length:n},(_,i)=>{
  const a=i/n*Math.PI*2,r=1+wavy*Math.sin(a*k);
  return [x+w*r*Math.cos(a),y+h*r*Math.sin(a)];
});
const slab=(x,y,w,h)=>[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h]];
const figures={
  sheep:[oval(-.04,.06,.47,.3,54,.06,9),oval(.5,.2,.16,.13),oval(.4,.27,.1,.045),slab(-.3,-.34,.045,.17),slab(-.14,-.36,.045,.17),slab(.12,-.36,.045,.17),slab(.27,-.34,.045,.17)],
  dochia:[
    [[-.36,-.5],[.3,-.5],[.27,-.3],[.31,-.29],[.24,-.1],[.28,-.09],[.19,.08],[.17,.2],[-.17,.2],[-.2,.08],[-.31,-.09],[-.26,-.1],[-.36,-.29],[-.32,-.3]],
    oval(.02,.33,.15,.17),[[-.14,.24],[.0,.2],[.17,.26],[.13,.34],[-.13,.4],[-.2,.28]],
    [[.12,.12],[.18,.02],[.47,.06],[.47,.12]],slab(.46,-.08,.022,.44)
  ],
  storm:[oval(-.32,.16,.26,.2),oval(-.02,.24,.32,.27),oval(.33,.15,.25,.19),[[-.52,0],[.54,0],[.54,.16],[-.52,.16]],
    ...[[-.4,-.16],[-.14,-.26],[.12,-.15],[.38,-.28],[-.32,-.42],[0,-.46],[.26,-.44]].map(([x,y])=>oval(x,y,.052,.052,12,.3,6))],
  stone:[[[-.5,-.5],[.5,-.5],[.44,-.2],[.3,-.08],[.25,.1],[.3,.24],[.17,.42],[0,.5],[-.14,.42],[-.2,.24],[-.13,.1],[-.26,-.02],[-.36,-.2]],
    [[.4,-.5],[.86,-.5],[.82,-.3],[.68,-.22],[.52,-.27]]]
};
function cutout(p,loops,material,grow=0){
  const shapes=loops.map(list=>{
    const n=list.length,out=list.map(([x,y],i)=>{
      if(!grow)return new T.Vector2(x,y);
      const [ax,ay]=list[(i+n-1)%n],[bx,by]=list[(i+1)%n],l=Math.hypot(bx-ax,by-ay)||1;
      return new T.Vector2(x+(by-ay)/l*grow,y-(bx-ax)/l*grow);
    });
    return new T.Shape(out);
  });
  return mesh(p,material,new T.ShapeGeometry(shapes));
}
// size: how much larger than the card; x: across the sheet.
const scenes=[
  {figure:'sheep',size:1.75,x:-2.35,name:'oiței',story:'„A fost odată Baba Dochia, care a urcat cu oile pe munte, la început de martie.”'},
  {figure:'dochia',size:2.9,x:-.1,name:'Babei Dochia',story:'„Era îmbrăcată cu nouă cojoace, unul peste altul.”'},
  {figure:'storm',size:3.7,x:1.6,name:'furtunii',story:'„Dar a venit gerul, cu vânt și cu zăpadă!”'},
  {figure:'stone',size:2.2,x:2.3,name:'stâncii',story:'„Baba și oile au înghețat și s-au prefăcut în stânci. Le vezi și azi, lângă cabană!”'}
];

export function shadowPlay(f){
  const lx=center(lamp.s)-1.4,ly=height(lamp.s,lx),sx=center(sheet.s),sy=height(sheet.s,sx),deep=sheet.s-lamp.s;
  const cloth=light(0xfff0cf),gold=light(0xe07f0c),ink=light(0x3a2f4e),old=light(0xb29a86);
  const stage=group(f.root,sx,sy,-sheet.s);
  for(const d of [-1,1]){
    cylinder(stage,0x6b4a2c,d*(sheet.w/2+.2),2.6,-.05,.08,.11,5.6,9);
    ball(stage,0x8a857c,d*(sheet.w/2+.2),0,-.05,.42,.24,.36);
  }
  const pole=cylinder(stage,0x8a5d36,0,sheet.high+.09,-.05,.06,.06,sheet.w+.9,9);
  pole.rotation.z=Math.PI/2;
  batch(stage);
  // Everything on the cloth rolls up with it, towards the pole.
  const roll=group(stage,0,sheet.high,0),screen=group(roll,0,-sheet.high,0);
  mesh(screen,cloth,new T.PlaneGeometry(sheet.w,sheet.high-sheet.low),0,(sheet.high+sheet.low)/2,0);
  box(screen,0xd9bd8c,0,sheet.low+.03,0,sheet.w,.07,.05);
  const up=size=>ly-sy+lamp.up+(held-lamp.up)*size;
  const parts=scenes.map((o,i)=>{
    const loops=figures[o.figure],size=o.size*card,rim=group(screen,o.x,up(o.size),.03),done=group(screen,o.x,up(o.size),.02+.012*i);
    cutout(rim,loops,gold,.12/o.size);
    cutout(rim,loops,cloth).position.z=.02;
    cutout(done,loops,old);
    rim.scale.set(size,size,1);
    done.scale.set(size,size,1);
    const shade=group(screen,0,0,.075);
    const dark=cutout(shade,loops,ink),flat=dark.geometry.attributes.position;
    dark.frustumCulled=false;
    const hand=group(f.root);
    cutout(hand,loops,light(0x8a5d36)).scale.setScalar(card);
    cylinder(hand,0xd9bd8c,0,-.75,-.02,.02,.02,1);
    return {...o,rim,done,shade,hand,flat,whole:flat.array.slice(),y:up(o.size)};
  });
  // The lantern stands on a stump, beside the way to the first figure.
  const post=group(f.root,lx,ly,-lamp.s);
  cylinder(post,0x6b4a2c,0,.62,0,.2,.27,1.25,12);
  cylinder(post,0x23282c,0,1.3,0,.17,.2,.09,12);
  cylinder(post,0x23282c,0,1.99,0,.05,.2,.16,12);
  for(let i=0;i<4;i++)cylinder(post,0x23282c,.16*Math.cos(i*1.57+.78),1.63,.16*Math.sin(i*1.57+.78),.014,.014,.6,5);
  batch(post);
  const flame=ball(post,light(0xffd777),0,1.62,0,.12,.19,.12);
  f.solid=[{s:lamp.s,x:lx,r:.3}];
  const first=f.at(lamp.s+1.2,1.7,'Ia oița de carton',1.7,1.6);
  ball(first.model,0x8a857c,0,.1,0,.55,.26,.45);
  const waiting=group(first.model,0,.8,0);
  cutout(waiting,figures.sheep,light(0x8a5d36)).scale.setScalar(card);
  // The audience, and the keeper who tells the story.
  const crowd=[
    [{size:1.02,jacket:0x7d4a2f,trim:0xe0c08a,trousers:0x3f4a3a,boots:0x4a3222,hat:0x2f5f4a,cap:0x2f5f4a,hair:0x6a5a4a,beard:true},sheet.s-1.6,-4.9,2.4],
    [{size:.76,jacket:0x2f7fb8,trim:0xffe08a,hat:0xd7372d,hair:0x3a2416},sheet.s-6,4.5,2.75],
    [{size:.7,jacket:0xc4507f,trim:0xfff0c8,hat:0x5a9a4a,hair:0xd9a441,braids:true},sheet.s-7.1,4.7,2.85]
  ].map(([look,s,d,turn])=>{
    const who=person(f.root,look),x=center(s)+d;
    who.root.position.set(x,height(s,x)-.02,-s);
    who.root.rotation.y=turn;
    return who;
  });
  const sparks=puffs(f.root,0xffe08a,16,.06);
  let hold=0,play=0,rolled=f.state.step>scenes.length?1:0,ox=lx,os=lamp.s+3,size=1,across=0;
  f.begin=234;
  f.shadow={scenes:parts,lamp:{...lamp,x:lx},sheet:{...sheet,x:sx},get size(){return size;},get x(){return across;},
    // Where to stand for a scene.
    stand(o){const s=lamp.s+deep/o.size;return {s,x:lx+(sx+o.x-lx)/o.size};}};
  // Only the part that falls on the cloth is seen.
  const trim=({flat,whole,shade})=>{
    const k=shade.scale.x,{x,y}=shade.position,w=sheet.w/2;
    for(let i=0;i<whole.length;i+=3){
      flat.array[i]=(clamp(whole[i]*k+x,-w,w)-x)/k;
      flat.array[i+1]=(clamp(whole[i+1]*k+y,sheet.low,sheet.high)-y)/k;
    }
    flat.needsUpdate=true;
  };
  const scene=()=>f.state.step-1;
  const say=n=>f.set('Umple conturul auriu cu umbra '+scenes[n].name+'. Aproape de felinar, umbra crește!',[],sheet.s-2.2,n+'/4');
  f.refresh=()=>{
    const n=scene();
    hold=play=0;
    waiting.visible=n<0;
    parts.forEach((o,i)=>{
      o.rim.visible=i===n;
      o.done.visible=i<n;
      o.shade.visible=o.hand.visible=i===n;
    });
    if(n<0)f.set('Cabanierul a întins un cearșaf și a aprins un felinar: în seara asta e teatru de umbre! Ia oița de carton.',[first],lamp.s+3,'');
    else if(n<4)say(n);
  };
  f.interact=()=>{f.sound('cloth');f.next(5);};
  f.tick=(x,s,dt)=>{
    const n=scene(),t=f.time;
    f.back=2.5;f.up=1.35;
    sparks.tick(dt);
    f.animateScenery(t);
    if(n<0||n>3)return;
    const o=parts[n],d=Math.max(1.9,s-lamp.s),lit=s>lamp.s+1.2;
    f.goal={s,x};
    f.face=Math.PI;
    f.pace=.62;
    o.hand.position.set(x,height(s,x)+held,.06-s);
    o.hand.rotation.z=.05*Math.sin(t*3);
    if(play){
      // The scene comes alive for a moment.
      play=Math.max(0,play-dt);
      const w=Math.sin(play*7)*smooth(0,.6,play);
      if(n===0)o.shade.position.y=o.y+.16*Math.abs(w);
      else if(n===2)o.shade.position.x=o.x+.22*w;
      else o.shade.rotation.z=n===1?.07*w:0;
      f.pace=0;
      if(!play){o.shade.rotation.z=0;f.next(5);}
      return;
    }
    size=deep/d;
    across=lx+(x-lx)*size-sx;
    o.shade.visible=lit;
    o.shade.position.x=across;
    o.shade.position.y=up(size);
    o.shade.scale.set(size*card,size*card,1);
    trim(o);
    const grow=size/o.size-1,side=across-o.x,fits=lit&&Math.abs(grow)<.12&&Math.abs(side)<.2*o.size;
    f.instruction=!lit?'Treci între felinar și cearșaf, ca să apară umbra.':
      fits?'Așa! Stai pe loc o clipă…':
      Math.abs(grow)>=.12?grow<0?'Umbra e prea mică. Dă-te înapoi, mai aproape de felinar!':'Umbra e prea mare. Mergi înainte, mai departe de felinar!':
      side<0?'Mărimea e bună! Mută-te puțin la dreapta.':'Mărimea e bună! Mută-te puțin la stânga.';
    hold=fits&&!f.moving?hold+dt:0;
    gold.color.setHex(fits?0x3f9e3c:0xe07f0c);
    if(hold<.7)return;
    // It clicks into place.
    play=2.8;
    o.shade.position.set(o.x,o.y,.075);
    o.shade.scale.set(o.size*card,o.size*card,1);
    trim(o);
    f.sound('sparkle');
    // The sheep bleats, the storm blows, the stone falls into place.
    f.sound(['sheep','cloth','gust','stone'][n],{delay:.6});
    f.say(o.story,5);
    sparks.burst(sx+o.x,sy+o.y,.2-sheet.s,1.3,12);
  };
  let before=0;
  f.animateScenery=time=>{
    const dt=clamp(time-before,0,.14),k=1+.12*Math.sin(time*11)+.07*Math.sin(time*17.3);
    before=time;
    flame.scale.set(.12*k,.19*k,.12*k);
    rolled=chase(rolled,scene()>3?1:0,1.5,dt);
    roll.scale.y=Math.max(.02,1-rolled);
    screen.position.x=.02*Math.sin(time*.9);
    const cheer=play>0||scene()>3&&time%8<2;
    crowd.forEach((who,i)=>who.animate(time+i,0,cheer&&i?1:0));
  };
  f.settle=()=>{
    f.solid=[];f.face=undefined;
    waiting.visible=false;
    parts.forEach(o=>{o.rim.visible=o.shade.visible=o.hand.visible=false;o.done.visible=true;});
    if(!f.time)f.state.step=5;
    if(!f.time)rolled=1;
  };
}
