import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,mesh,mat,light,paint,batch,detail} from '../../mountain/three/shared/art.js?v=20261219-6';
import {crown} from '../../mountain/three/autumn.js';
import {surface} from '../../mountain/three/nature.js';
import {hoop,meter,clamp,smooth,lerp} from '../../mountain/three/play.js';
import {forestBird,glide} from './birds.js';
import {center,height} from './path.js';

// Stones that sing: a big one sounds low, a small one high. A bird sings, the
// stones light up in turn and Bubu jumps on them in the same order. Every bird
// that hears its song flies on with her, so the choir grows until the concert.
const birds=[
  {kind:'cuckoo',voice:'cuckoo',song:'Cu-cu!',beat:.5,yes:'Cucul! S-a întors din Africa în aprilie. Vine cu tine, la concert!'},
  {kind:'tit',voice:'great-tit',song:'Ți-ți-pu!',beat:.46,yes:'Pițigoiul! A stat aici toată iarna și cântă printre primii.'},
  {kind:'woodpecker',voice:'woodpecker',song:'Trrrr!',beat:.5,yes:'Ciocănitoarea! Ea bate toba pe lemn uscat, ca să arate că locul e al ei.'},
  {kind:'chiffchaff',voice:'chiffchaff',song:'Țilp-țalp!',beat:.42,yes:'Pitulicea! E mai mică decât o vrabie și s-a întors din sud în martie.'}
];
// stones: [along, across, pitch, size]. songs: the stones, by number.
const plan=[
  {s:21,side:1,stones:[[0,-1.35,548,1],[0,1.35,690,.74]],songs:[[1,0]],
    text:'Cucul cântă „cu-cu”: întâi subțire, apoi gros. Sari pe pietre în aceeași ordine!'},
  {s:35,side:-1,stones:[[0,-2.1,740,1.05],[.9,0,880,.86],[0,2.1,990,.68]],songs:[[2,2,0]],
    text:'Pițigoiul are un cântec cu trei note. Privește pietrele care se aprind, apoi sari pe ele!'},
  {s:48,side:1,drum:true,stones:[[0,0,150,1.15]],
    text:'Ciocănitoarea bate toba! Urcă pe butuc și sari de 5 ori la rând.'},
  {s:61,side:-1,stones:[[0,-1.5,880,.92],[0,1.5,1105,.68]],songs:[[1,0,1,1,0]],
    text:'Pitulicea își schimbă mereu ritmul. Ascultă bine până la capăt, apoi sari!'},
  {s:76.5,side:1,stones:[[-1.5,-2.5,392,1.1],[.7,-1.6,440,.98],[1.6,0,523,.86],[.7,1.6,587,.76],[-1.5,2.5,659,.66]],songs:[[0,2,4],[0,2,4,3,1,2]],
    text:'Concertul! Tot corul e aici. Repetă melodia, ca să cânte toți odată cu tine.'}
];
const tones=[0x3f7fd6,0x35a7a0,0x63b548,0xf0b52b,0xe8622f];
const beats=5;

function tree(p,leaf,side){
  const wood=leaf?.bark??0xa39d90;
  cylinder(p,wood,0,1.9,0,.17,.3,4.2,9);
  // The bough where the choir sits, along the trail.
  const bough=cylinder(p,wood,-side*.25,2.05,-2.15,.055,.12,4.5,8);
  bough.rotation.x=-Math.PI/2+.02;
  for(const [x,y,z,turn] of [[.5,3,.1,-.75],[-.55,3.3,0,.8]])cylinder(p,wood,x,y,z,.05,.1,1.5,6).rotation.z=turn;
  const top=group(p,0,4.4,.3);
  if(!leaf)for(let i=0;i<7;i++){
    const a=i*2.4;
    ball(top,[0x8fc04a,0xa6cf5c,0x7bb043][i%3],i?1.15*Math.cos(a):0,.25*Math.sin(i*2),i?Math.sin(a):0,1.15,.9,1.1);
  }else for(let i=0;i<5;i++){
    const o=mesh(top,leaf.leaves,leaf.plane,0,.1,0);
    o.scale.set(4.6,3.9,1);
    o.rotation.y=i*Math.PI/5;
  }
  top.traverse(o=>{o.castShadow=detail>0;});
  return top;
}
// The song in letters, rising from the bough.
function lyrics(p,text){
  const map=paint(512,128,c=>{
    c.font='bold 84px sans-serif';c.textAlign='center';
    c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#23351a';
    c.strokeText(text,256,92,480);
    c.fillStyle='#fff6cf';c.fillText(text,256,92,480);
  });
  const o=mesh(p,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1,fog:false,depthWrite:false}),new T.PlaneGeometry(2.4,.6));
  o.renderOrder=4;
  o.visible=false;
  return o;
}

export function forestPiano(f){
  let leaf=null;
  if(detail){
    const bark=surface('bark_willow');
    bark.color.setRGB(2,2.1,1.9);
    leaf={bark,leaves:crown((lit,u,v)=>[70+lit*12+u*14,48+v*22,23+lit*33]),plane:new T.PlaneGeometry()};
  }
  const last=plan.length-1;
  const sites=plan.map((o,n)=>{
    const tx=center(o.s-.6)+o.side*5,stand=group(f.root,tx,height(o.s-.6,tx),.6-o.s),top=tree(stand,leaf,o.side);
    const stones=o.stones.map(([ds,d,pitch,size],k)=>{
      const s=o.s+ds,x=center(s)+d,root=group(f.root,x,height(s,x),-s),r=.92*size+.12,rise=o.drum?.28:.17;
      const tint=new T.Color(tones[o.drum?3:Math.round(k*(tones.length-1)/Math.max(1,o.stones.length-1))]),face=mat(tint.getHex()),wave=hoop(f.root,1,tint.getHex(),.05);
      if(o.drum){
        cylinder(root,leaf?.bark??0x8a7a66,0,.02,0,r,r*1.1,.5,20);
        cylinder(root,0xe3c07e,0,.27,0,r*.93,r*.93,.04,24);
        cylinder(root,0x6b4a2a,0,.295,0,r*.34,r*.34,.012,18);
      }else{
        cylinder(root,0x8d9196,0,.03,0,r*1.03,r*1.14,.22,14);
        cylinder(root,face,0,.15,0,r*.88,r*.96,.05,26);
      }
      wave.position.set(x,height(s,x)+rise+.05,-s);
      wave.visible=false;
      return {s,x,r,pitch,rise,root,tint,face,wave,glow:0};
    });
    const slot=k=>{
      const s=o.s+.5+k*.86,x=tx-o.side*.3;
      return new T.Vector3(x,height(o.s-.6,tx)+2.14,-s);
    };
    const words=birds[n]?lyrics(f.root,birds[n].song):null;
    words?.position.set(tx-o.side*2.2,height(o.s,tx)+3.3,-o.s-1);
    return {...o,n,stones,top,slot,words,mark:f.at(o.s,0,'',.1,.4)};
  });
  // bird n waits on bough n, at the end of the row, then flies with the rest.
  const choir=birds.map(({kind},n)=>({n,bird:forestBird(f.root,kind),at:n,go:1,from:null,sing:0}));
  const again=f.hold('Mai ascultă'),bar=meter(f.root,0xf0b52b,1.5);
  const notes=Array.from({length:detail?12:7},()=>{
    const root=group(f.root),ink=light(0xffffff);
    const head=ball(root,ink,0,0,0,.13,.1,.06);
    head.rotation.z=.4;
    cylinder(root,ink,.115,.24,0,.018,.018,.5,5);
    ball(root,ink,.19,.44,0,.09,.045,.03).rotation.z=-.6;
    root.visible=false;
    return {root,ink,left:0,dx:0};
  });
  f.begin=12;
  let next=0,phase='wait',clock=0,beat=0,done=0,slips=0,was=0,drum=0,party=0,idle=0;
  const site=()=>sites[Math.min(last,f.state.step)],round=()=>Math.max(0,f.state.step-last);
  const song=()=>site().songs?.[round()]??[];
  f.piano={sites,get phase(){return phase;},get song(){return song();},get drum(){return drum;}};
  function fling(x,y,s,color,dx=0){
    const o=notes[next=(next+1)%notes.length];
    o.left=1.5;o.dx=dx;
    o.ink.color.set(color);
    o.root.position.set(x,y,.15-s);
  }
  function sound(stone,loud=1){
    stone.glow=1;
    f.sound.tone(stone.pitch);
    fling(stone.x,height(stone.s,stone.x)+.7*loud,stone.s,stone.tint,.25*Math.sin(stone.pitch));
  }
  const listen=()=>{phase='sing';clock=-.45;beat=0;done=0;idle=0;};
  function settleBirds(n){
    // Birds 0…n sit on bough n; the ones after them wait on their own.
    for(const o of choir)o.at=Math.max(o.n,Math.min(n,last));
  }
  f.refresh=()=>{
    const n=Math.min(last,f.state.step),o=sites[n];
    for(const b of choir){
      const to=Math.max(b.n,n);
      if(b.at!==to){b.from=b.bird.root.position.clone();b.go=0;b.at=to;}
    }
    phase='wait';drum=0;slips=0;
    f.set(o.text,o.drum?[]:[again],o.s+4.6,f.state.step+'/'+(last+2));
  };
  f.ready=()=>phase==='play';
  f.interact=()=>listen();
  function right(){
    const o=site();
    party=f.state.step===last+1?3:1.7;
    phase='party';
    f.sound('sparkle');
    // Now the bird itself.
    if(birds[o.n])f.sound(birds[o.n].voice,{delay:.7,pan:.4*o.side});
    if(o.n<last)f.say(birds[o.n].yes,4.5);
    else if(party<2)f.say('Minunat! Acum melodia întreagă.',2.4);
    else f.say('Ascultă! Toată pădurea cântă cu tine!',3.5);
  }
  function land(x,s){
    const o=site(),stone=o.stones.find(p=>Math.hypot(p.x-x,p.s-s)<p.r+.18);
    if(!stone)return;
    if(o.drum){
      stone.glow=1;
      idle=0;
      f.sound('tock');
      drum++;
      choir[o.n].drum=.6;
      fling(stone.x,height(s,x)+1,stone.s,0xffd24b,.3*Math.sin(drum*2));
      if(drum>=beats)right();
      return;
    }
    if(phase!=='play')return;
    sound(stone);
    idle=0;
    if(o.stones[song()[done]]===stone){
      if(++done===song().length)right();
      return;
    }
    slips++;
    f.miss(slips>1?'Nu-i nimic! Urmărește inelul alb: îți arată piatra care urmează.':'Aproape! Ascultă încă o dată melodia.');
    phase='pause';clock=0;
  }
  const guide=hoop(f.root,1,0xffffff,.05);
  f.floor=(x,s)=>{
    for(const o of sites)for(const p of o.stones)if(Math.hypot(p.x-x,p.s-s)<p.r)return p.rise;
    return 0;
  };
  f.tick=(x,s,dt)=>{
    const o=site(),far=Math.hypot(center(o.s)-x,o.s-s);
    f.animateScenery(f.time);
    // No other music near the piano.
    f.quiet=far<9;
    if(was>.05&&!f.jump&&phase!=='party')land(x,s);
    was=f.jump;
    f.back=.7;f.up=.7;
    f.goal=far>4?{s:o.s,x:center(o.s)}:{s,x};
    bar.root.visible=!!o.drum&&drum>0&&phase!=='party';
    guide.visible=false;
    clock+=dt;idle+=dt;
    if(phase==='party'){
      party-=dt;
      if(Math.floor(party*3.2)!==Math.floor((party+dt)*3.2)){
        const b=choir[Math.floor(Math.abs(party)*3.2)%Math.min(choir.length,o.n+1)];
        b.sing=.5;
        fling(b.bird.root.position.x-o.side*.3,b.bird.root.position.y+.4,-b.bird.root.position.z,tones[b.n],-o.side*.5);
        if(o.n===last)f.sound.tone([523,659,784,880][b.n]);
      }
      if(party<=0){phase='wait';f.next(last+2);}
      return;
    }
    if(o.drum){
      if(phase==='wait'&&far<7){phase='play';f.sound('woodpecker',{pan:.4*o.side});choir[o.n].drum=1.4;}
      if(idle>1.7)drum=Math.max(0,drum-dt*1.3);
      bar.root.position.set(x,height(o.s,x)+3.2,-s);
      bar.set(drum/beats);
      f.counter=f.state.step+'/'+(last+2);
      return;
    }
    if(phase==='wait'){if(far<5.2)listen();return;}
    if(far>9){phase='wait';return;}
    if(phase==='pause'){if(clock>1)listen();return;}
    if(phase==='sing'){
      const pace=birds[o.n]?.beat??.5;
      if(clock<beat*pace)return;
      if(beat<song().length){
        const singer=choir[Math.min(o.n,choir.length-1)];
        singer.sing=.35;
        if(!beat&&o.words)o.life=1.6;
        sound(o.stones[song()[beat++]],1.6);
        return;
      }
      if(clock>beat*pace+.1){phase='play';clock=0;}
      return;
    }
    // Her turn. After two slips a ring shows the next stone.
    if(slips>1){
      const p=o.stones[song()[done]];
      guide.visible=true;
      guide.position.set(p.x,height(p.s,p.x)+p.rise+.08,-p.s);
      guide.scale.setScalar(p.r*(1.06+.05*Math.sin(f.time*7)));
    }
    if(idle>10)listen();
  };
  let before=0;
  f.animateScenery=time=>{
    const dt=clamp(time-before,0,.14);
    before=time;
    for(const o of sites){
      o.top.rotation.z=.012*Math.sin(time*1.3+o.n);
      for(const p of o.stones){
        p.glow=Math.max(0,p.glow-dt*2.2);
        p.face.color.copy(p.tint).lerp(new T.Color(0xffffff),.65*p.glow);
        p.root.position.y=height(p.s,p.x)-.05*Math.sin(Math.PI*Math.min(1,p.glow*1.4));
        p.wave.visible=p.glow>0;
        p.wave.scale.setScalar(p.r*(1+.7*(1-p.glow)));
      }
      if(!o.words)continue;
      o.life=Math.max(0,(o.life??0)-dt);
      o.words.visible=o.life>0;
      const t=1-o.life/1.6;
      o.words.position.y=height(o.s,center(o.s)+o.side*5)+2.9+.8*t;
      o.words.scale.setScalar(.5+.5*smooth(0,.2,t)-.4*smooth(.8,1,t));
    }
    for(const o of notes){
      o.left=Math.max(0,o.left-dt);
      o.root.visible=o.left>0;
      if(!o.left)continue;
      o.root.position.y+=dt*1.1;
      o.root.position.x+=dt*o.dx;
      o.root.rotation.z=.25*Math.sin(time*6+o.dx*9);
      o.root.scale.setScalar(1.25*smooth(0,.35,o.left)*smooth(1.5,1.25,o.left));
    }
    for(const o of choir){
      const home=sites[o.at],to=home.slot(o.n),root=o.bird.root;
      o.go=Math.min(1,o.go+dt/2.6);
      o.sing=Math.max(0,o.sing-dt);
      o.drum=Math.max(0,(o.drum??0)-dt);
      if(o.go<1&&o.from){
        glide(root,o.from,to,o.go,1.6);
        o.bird.animate(time,{fly:1});
      }else{
        root.position.copy(to);
        root.rotation.y=-home.side*Math.PI/2+.3*Math.sin(o.n*2);
        o.bird.animate(time+o.n,{sing:o.sing>0?1:0,drum:o.drum>0?1:0});
      }
    }
  };
  f.settle=()=>{
    bar.root.visible=guide.visible=false;
    settleBirds(last);
    if(!f.time)choir.forEach(o=>{o.go=1;});
  };
}
