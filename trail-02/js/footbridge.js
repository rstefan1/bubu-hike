import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,box,cylinder,line,light,mat,paint,batch,random} from '../../mountain/three/shared/art.js?v=20261219-6';
import {hoop,puffs,clamp,smooth,chase} from '../../mountain/three/play.js';
import {center,height,bridge} from './path.js';

// The spring flood took some boards of the footbridge. Each gap has its own
// width. Bubu carries over the board that fits and drives in its nails.
const pace=.4,long=3.3,top=.062;
const gaps=[{z:2.2,w:.8},{z:.4,w:.4},{z:-2.4,w:1.2}];
const lying=[[425.9,1],[427.3,.4],[428.8,1.2],[430.3,.6],[431.7,.8]];
const total=gaps.length*2;

function timber(tones){
  const map=paint(512,128,c=>{
    c.fillStyle=tones[0];c.fillRect(0,0,512,128);
    for(let i=0;i<90;i++){
      const y=random()*128,h=6*random();
      c.strokeStyle=i%3?tones[1]:tones[2];c.globalAlpha=.25+.4*random();c.lineWidth=.8+1.6*random();
      c.beginPath();c.moveTo(0,y);c.bezierCurveTo(150,y+h,340,y-h,512,y+h*.5);c.stroke();
    }
    c.globalAlpha=1;
    for(let i=0;i<5;i++){
      const x=40+random()*430,y=20+random()*88;
      for(let k=4;k>0;k--){c.fillStyle=k%2?tones[2]:tones[1];c.beginPath();c.ellipse(x,y,k*4.5,k*2.2,0,0,7);c.fill();}
    }
  });
  return mat(0xffffff,map);
}

export function footbridge(f){
  const s0=bridge.s,cx=center(s0),y0=height(s0);
  const deck=group(f.root,cx,y0,-s0);
  const turn=deck.rotation.y=-Math.atan((center(s0+4)-center(s0-4))/8);
  const old=timber(['#b98a56','#8d6236','#6f4a28']),fresh=timber(['#e5b878','#c48f4d','#a87238']),bark=mat(0x6d4527);
  // The place of a point of the deck on the trail.
  const spot=(x,z)=>({x:cx+x*Math.cos(turn)+z*Math.sin(turn),s:s0-(z*Math.cos(turn)-x*Math.sin(turn))});
  const water=group(deck);
  box(water,0x2d93ab,0,-.52,0,30,.1,6);
  const foam=Array.from({length:22},(_,i)=>{
    const o=box(deck,i%3?light(0xbfe9ee):light(0xffffff),0,-.462,-2.5+5*((i*7)%22)/22,.35+.5*random(),.012,.05);
    return {o,x:random()*26-13,v:1.5+random()*1.3};
  });
  const frame=group(deck);
  for(const d of [-1,1]){
    const beam=cylinder(frame,bark,d*1.32,-.16,0,.15,.15,8.6,12);
    beam.rotation.x=Math.PI/2;
    for(const z of [-3.7,-1.25,1.25,3.7]){cylinder(frame,bark,d*1.6,.42,z,.055,.065,1.15,8);ball(frame,bark,d*1.6,1,z,.075,.05,.075);}
    line(frame,bark,[[d*1.6,.94,-3.75],[d*1.6,.9,0],[d*1.6,.94,3.75]],.045,12);
    for(const [z,r] of [[4.2,.5],[-4.25,.55],[3.6,.32]])ball(frame,0x8b8f92,d*(2.15+r*.4),-.12,z,r,r*.6,r*.8);
  }
  for(let i=-10;i<=10;i++){
    const z=i*pace;
    if(gaps.some(g=>Math.abs(z-g.z)<g.w/2))continue;
    const o=box(frame,old,.03*Math.sin(i*4),.012,z,long+.08*Math.sin(i*2.3),.1,pace-.025);
    o.rotation.y=.008*Math.sin(i*3);
    for(const d of [-1,1])ball(frame,0x4b4f57,d*1.32,.066,z,.024,.012,.024);
  }
  batch(frame);
  const boards=lying.map(([s,w],k)=>{
    const o=f.at(s,-2.75,'Ia scândura',.75,.72),body=group(f.root),plank=box(body,fresh,0,0,0,long,.1,w-.03,.012);
    plank.castShadow=true;
    return {...o,spot:o,w,body,k,turn:.05*Math.sin(k*2.4)};
  });
  const fits=gaps.map(g=>boards.find(b=>b.w===g.w));
  const nails=gaps.map(g=>[-1,1].map(d=>{
    const o=group(deck,d*1.32,top,g.z);
    cylinder(o,0x9ba3ad,0,.13,0,.016,.016,.26,8);
    cylinder(o,0x7d858f,0,.265,0,.05,.05,.018,14);
    o.visible=false;
    return o;
  }));
  const hammer=group(deck),grip=group(hammer);
  cylinder(grip,0xb5783c,0,0,.42,.032,.04,.84,10).rotation.x=Math.PI/2;
  box(grip,0x4d535e,0,0,0,.13,.34,.13,.02);
  ball(grip,0x4d535e,0,.2,0,.05,.09,.05);
  batch(hammer);
  // A mark slides over the bar: strike while it is in the green.
  const bar=group(f.root);
  box(bar,light(0x17332c),0,0,0,1.74,.3,.05);
  box(bar,light(0xf3e7c4),0,0,.03,1.62,.18,.02);
  box(bar,light(0x46b85a),0,0,.045,.52,.18,.02);
  const mark=box(bar,light(0xd2342b),0,0,.06,.055,.3,.03);
  const splash=puffs(f.root,0xd6f2f6,18,.08),chips=puffs(f.root,0xe8c58c,8,.035);
  const ring=hoop(f.root,.62,0xffd24b,.035);
  let held=null,time=0,hits=0,swing=0,fall=null,slide=0,bent=0,sway=0,told=0;
  const gap=()=>gaps[Math.min(gaps.length-1,f.state.step>>1)],nailing=()=>f.state.step%2===1;
  f.begin=421.5;
  f.bridge={boards,gaps,fits,get held(){return held;},get mark(){return Math.abs(slide);},get falling(){return !!fall;}};
  const edge=f.at(s0,0,'Pune scândura',1.1,1.15);
  const stow=b=>{b.body.position.set(b.x,height(b.s,b.x)+.06,-b.s);b.body.rotation.set(0,b.turn,0);};
  const fix=(b,g)=>{const p=spot(0,g.z);b.body.position.set(p.x,y0+.012,-p.s);b.body.rotation.set(0,turn,0);};
  f.refresh=()=>{
    const n=f.state.step,g=gap(),at=spot(0,g.z),front=at.s-g.w/2;
    boards.forEach(b=>{
      const i=fits.indexOf(b);
      if(i>=0&&i<(n+1>>1))fix(b,gaps[i]);
      else if(b!==held&&b!==fall?.b)stow(b);
    });
    nails.forEach((pair,i)=>pair.forEach((o,k)=>{
      const deep=i<n>>1?2:i===n>>1&&nailing()?clamp(hits-k*2,0,2):-1;
      o.visible=deep>=0;
      o.position.y=top-.125*Math.max(0,deep);
      if(deep===2)o.rotation.z=0;
    }));
    Object.assign(edge,{s:front-.75,x:center(front-.75)});
    edge.model.position.set(edge.x,y0,-edge.s);
    edge.radius=nailing()?4:1.15;
    const count=(n>>1)+'/'+gaps.length;
    if(nailing()){
      f.view??=look();
      f.goal=null;
      edge.action='Lovește';
      f.set('Bate cuiele! Lovește când semnul roșu ajunge pe verde.',[edge],front-.6,count);
      edge.arrow.visible=false;
      return;
    }
    edge.action='Pune scândura';
    if(held)f.set('Du scândura la gol și pune-o.',[edge],front-.6,count);
    else f.set(['Lipsesc scânduri! Uită-te cât de lat e golul. Apoi ia de pe iarbă o scândură la fel de lată.','Al doilea gol are altă lățime. Alege scândura potrivită.','Ultimul gol e cel mai lat. Care scândură îl acoperă?'][Math.min(2,n>>1)],boards.filter(b=>!(fits.indexOf(b)>=0&&fits.indexOf(b)<n>>1)).map(b=>b.spot),front-.6,count);
    for(const b of boards)b.spot.arrow.visible=false;
  };
  function look(){
    const eye=new T.Vector3(),to=new T.Vector3(),from=new T.Vector3(),g=gap(),at=spot(0,g.z),past=at.s+g.w/2+.78;
    let u=0,start=null;
    hits=0;time=0;
    // She kneels beyond the board and looks back at it.
    f.put(past,spot(0,g.z-g.w/2-.78).x,-turn);
    return {
      wide:true,showPlayer:true,exitLabel:'Lasă ciocanul',leap:strike,
      adjust(dx,dt){u=Math.min(1,u+dt*1.6);},
      aim(camera){
        start??=camera.position.clone();
        const tall=camera.aspect<.82;
        eye.set(at.x+.25,y0+(tall?3.5:2.5),-at.s+(tall?5.6:3.7));
        to.set(at.x,y0+(tall?.75:.6),-at.s);
        from.copy(start).lerp(eye,smooth(0,1,u));
        camera.position.copy(from);
        camera.lookAt(to);
      }
    };
  }
  function strike(){
    if(!nailing()||swing>0||bent>0)return;
    swing=.001;
    const nail=nails[f.state.step>>1][hits>>1];
    if(Math.abs(slide)>.34){
      bent=1.1;
      nail.rotation.z=(slide>0?-1:1)*.55;
      f.tone(150,.25,110);
      f.say(slide>0?'Prea târziu: cuiul s-a strâmbat. Îl îndrept, încearcă iar!':'Prea devreme: cuiul s-a strâmbat. Îl îndrept, încearcă iar!',2.2);
      return;
    }
    hits++;
    nail.position.y=top-.125*(hits%2||2);
    nail.rotation.z=0;
    f.tone(hits%2?620:760,.08,420);
    const p=nail.getWorldPosition(new T.Vector3());
    chips.burst(p.x,p.y+.05,p.z,.4,5);
  }
  f.interact=o=>{
    if(nailing())return strike();
    if(o!==edge){
      held=boards.find(b=>b.spot===o);
      sway=0;
      return f.changed(500);
    }
    const g=gap(),b=held;
    held=null;
    if(b.w===g.w){f.tone(330,.12,220);f.next(total,560);return;}
    // Too narrow: it drops through. Too wide: it does not go in.
    fall={b,time:0,narrow:b.w<g.w,at:spot(0,g.z)};
    f.miss(fall.narrow?'Prea îngustă! A căzut prin gol, în apă. Caută una mai lată.':'Prea lată! Nu intră în gol. Caută una mai îngustă.');
    f.refresh();
  };
  f.tick=(x,s,dt)=>{
    time+=dt;
    splash.tick(dt);chips.tick(dt);
    flow(dt);
    const g=gap();
    hammer.visible=bar.visible=nailing();
    f.back=.8;f.up=.7;
    ring.visible=!nailing()&&!fall;
    if(fall){
      const {b,narrow,at}=fall,before=fall.time,u=fall.time+=dt;
      if(narrow){
        b.body.position.set(at.x+Math.max(0,u-.6)*2.4,Math.max(y0-.42,y0+.7-4.2*u*u)+.02*Math.sin(u*7),-at.s);
        b.body.rotation.set(.5*Math.max(0,.6-u),turn+.3*u,0);
        if(before<.5&&u>=.5){splash.burst(at.x,y0-.4,-at.s,1,16);f.tone(260,.3,120);}
      }else{
        b.body.position.set(at.x,y0+.13+Math.max(0,.55-2.4*u*u),-at.s);
        b.body.rotation.set(.07*Math.sin(u*16)*Math.max(0,1.2-u),turn,0);
      }
      if(u>1.7){fall=null;stow(b);f.say(narrow?'Am pescuit-o și am pus-o la loc. Compară lățimile!':'Am pus-o la loc. Compară lățimile!',2.2);f.refresh();}
    }
    if(held){
      const a=f.heading,y=height(s,x);
      sway=chase(sway,f.moving?.05*Math.sin(f.time*13):0,8,dt);
      // She carries it on her back, along the way she walks.
      held.body.position.set(x-.1*Math.sin(a),y+1.52+f.jump,-s-.1*Math.cos(a));
      held.body.rotation.set(0,a+Math.PI/2+sway,sway*.6);
    }
    if(!nailing()){
      const aim=held?edge:null;
      ring.visible=!!aim&&!fall;
      if(aim){ring.position.set(aim.x,height(aim.s,aim.x)+.09,-aim.s);ring.scale.setScalar(1+.07*Math.sin(f.time*5));}
      f.goal=held?{s:edge.s,x:edge.x}:null;
      // From the edge she sees how wide the gap is.
      if(!held&&!fall&&Math.abs(s-edge.s)<.8&&f.time>told){told=f.time+7;f.say(['Golul e cam cât două scânduri vechi.','Golul e cât o singură scândură veche.','Golul e cât trei scânduri vechi.'][f.state.step>>1],2.6);}
      return;
    }
    // Hammer time: the mark goes left and right.
    slide=Math.sin(time*(2.5+.35*(f.state.step>>1))-1.3);
    if(bent>0){bent-=dt;if(bent<=0)nails[f.state.step>>1][Math.min(1,hits>>1)].rotation.z=0;}
    const side=Math.min(1,hits>>1),z=g.z,nail=nails[f.state.step>>1][side];
    if(swing>0){swing+=dt/.34;if(swing>=1){swing=0;if(hits>=4){hits=0;f.view=null;dispatchEvent(new Event('resize'));f.say(['Ține! Mai sunt două goluri.','Bravo! Încă unul.','Podețul e gata! Poți trece.'][f.state.step>>1],2.4);return f.next(total,[587,698,880][f.state.step>>1]);}}}
    const down=swing>0?Math.sin(Math.min(1,swing)*Math.PI):0;
    hammer.position.set(chase(hammer.position.x,side?1.32:-1.32,9,dt),nail.position.y+.44+.1,z);
    grip.rotation.x=.8*(1-clamp(down,0,1))+.02*Math.sin(f.time*4);
    grip.position.set(0,.34*(1-clamp(down,0,1))-.09,0);
    const p=spot(0,z);
    bar.position.set(p.x,y0+1.92,-p.s+.35);
    mark.position.x=slide*.78;
  };
  function flow(dt){
    for(const q of foam){q.x+=q.v*dt;if(q.x>13)q.x=-13;q.o.position.x=q.x;}
  }
  let last=0;
  f.animateScenery=t=>{flow(clamp(t-last,0,.14));last=t;};
  f.settle=()=>{
    boards.forEach(b=>{const i=fits.indexOf(b);if(i>=0)fix(b,gaps[i]);else stow(b);});
    nails.flat().forEach(o=>{o.visible=true;o.position.y=top-.25;o.rotation.z=0;});
    hammer.visible=bar.visible=ring.visible=false;
  };
}
