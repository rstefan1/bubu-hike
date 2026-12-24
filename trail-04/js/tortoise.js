import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mat,paint,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {center,height} from './path.js';

// Hermann's tortoise: a high yellow shell with black blotches.
function tortoise(parent){
  const root=group(parent),body=group(root);
  const map=paint(512,256,c=>{
    c.fillStyle='#c9a53f';
    c.fillRect(0,0,512,256);
    for(let row=0;row<4;row++)for(let i=0;i<10;i++){
      const w=51.2,x=(i+(row%2?.5:0))*w,y=row*44-14;
      const g=c.createRadialGradient(x+w/2,y+24,2,x+w/2,y+24,30);
      g.addColorStop(0,'#e0c25a');g.addColorStop(.62,'#b8902f');g.addColorStop(1,'#5b4218');
      for(const at of [x,x-512]){
        c.save();c.translate(at-x,0);
        c.fillStyle=g;c.fillRect(x+1.5,y+1.5,w-3,41);
        c.fillStyle='#2b2113';
        c.beginPath();c.ellipse(x+w*.34,y+26,8,13,.4,0,7);c.fill();
        c.beginPath();c.ellipse(x+w*.72,y+17,6,9,-.5,0,7);c.fill();
        c.restore();
      }
    }
    c.fillStyle='#6b4f20';c.fillRect(0,150,512,8);
  });
  const dome=new T.SphereGeometry(1,28,18);
  ball(body,mat(0xffffff,map),0,.3,0,.47,.41,.56,dome);
  ball(body,0x8f7330,0,.27,0,.52,.1,.61,dome);
  ball(body,0xb59a4e,0,.21,0,.42,.1,.5,dome);
  const skin=0x77693f,dark=0x4b4229;
  const neck=group(root,0,.27,.44);
  ball(neck,skin,0,0,.1,.09,.09,.17);
  ball(neck,skin,0,.045,.29,.115,.1,.135);
  ball(neck,0x9a8a55,0,.005,.345,.085,.055,.09);
  for(const d of [-1,1]){
    ball(neck,0x14100a,d*.088,.075,.345,.026,.028,.026);
    ball(neck,0xffffff,d*.1,.086,.362,.007);
  }
  const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([d,e])=>{
    const leg=group(root,d*.36,.2,e*.36);
    ball(leg,skin,d*.05,-.06,0,.115,.15,.12);
    ball(leg,dark,d*.07,-.17,.05,.1,.05,.12);
    for(let i=-1;i<2;i++)ball(leg,0xd8cba0,d*.07+i*.05,-.18,.16,.017,.017,.03);
    return leg;
  });
  ball(root,skin,0,.19,-.6,.04,.04,.09);
  // out: 0 hidden in the shell, 1 looking around. step moves the legs.
  return {root,animate(time,out,step){
    neck.position.z=.2+.24*out;
    neck.scale.setScalar(.6+.4*out);
    neck.rotation.set(-.12*out+.05*Math.sin(time*2),.3*out*Math.sin(time*.9)*(1-step),0);
    body.position.y=-.09*(1-out)+.012*step*Math.sin(time*9);
    legs.forEach((leg,i)=>{
      const phase=time*5+(i===0||i===3?0:Math.PI);
      leg.scale.setScalar(.45+.55*out);
      leg.rotation.x=.45*step*Math.sin(phase);
      leg.position.y=.2-.04*(1-out)+.04*step*Math.max(0,Math.cos(phase));
    });
  }};
}

// Prints in the dust: flat, dark, one strip along the trail.
function prints(p,kind){
  const dust=0xcbb28c,mark=0x5a4129;
  ball(p,dust,0,-.005,0,.72,.045,1.75);
  for(let i=0;i<7;i++){
    const z=1.45-i*.48,side=i%2?1:-1;
    if(kind==='tortoise'){
      for(const d of [-1,1]){
        ball(p,mark,d*.38,.035,z+d*.1,.12,.02,.085);
        for(let k=-1;k<2;k++)ball(p,mark,d*.38+k*.06,.035,z+d*.1-.12,.022,.018,.035);
      }
      ball(p,0x9b7d58,0,.036,z,.17,.012,.2);
    }else if(kind==='fox'){
      ball(p,mark,side*.12,.035,z,.085,.02,.075);
      for(let k=0;k<4;k++)ball(p,mark,side*.12+(k-1.5)*.062,.035,z-.13+.03*Math.abs(k-1.5),.028,.018,.043);
    }else if(kind==='bird'){
      for(const a of [-.6,0,.6,Math.PI]){
        const o=ball(p,mark,side*.16-Math.sin(a)*.09,.035,z-Math.cos(a)*.09,.018,.018,.1);
        o.rotation.y=a;
      }
    }else for(const d of [-1,1])ball(p,mark,side*.16+d*.055,.035,z,.045,.02,.11).rotation.y=d*.12;
  }
  batch(p);
}

const rows=[[125,1,'fox'],[133,0,'bird'],[141,0,'boar']];
const wrong={
  fox:'Pernuțe cu gheare, puse una în fața alteia: pe aici a trecut o vulpe.',
  bird:'Trei degete în față și unul în spate: e urma unei păsări.',
  boar:'Două copite alăturate: pe aici a trecut un mistreț.'
};
export function tortoisePath(f){
  const pairs=rows.map(([s,right,other])=>[-2.1,2.1].map((d,j)=>{
    const o=f.at(s,d,'Cercetează urma',1.15,1.5);
    o.correct=j===right;
    o.other=other;
    prints(o.model,o.correct?'tortoise':other);
    return o;
  }));
  const S=152,from=-1.5,to=3.05,stop=f.at(S,from,'',1.35,0);
  const pet=tortoise(stop.model);
  pet.root.rotation.y=Math.PI/2;
  pet.root.scale.setScalar(1.3);
  let calm=0,gone=0,out=0,step=0;
  const place=()=>{
    const x=center(S)+from+(to-from)*gone;
    stop.x=x;
    stop.model.position.set(x,Math.min(height(S,x-.3),height(S,x+.3))+.02,-S);
  };
  f.refresh=()=>{
    const n=f.state.step;
    pairs.forEach((row,i)=>row.forEach(o=>{o.model.visible=i===n||i<n&&o.correct;}));
    stop.model.visible=n>=2;
    if(n<3)f.set(['Cineva a trecut pe potecă. Caută urma țestoasei: lăbuțe scurte pe margini și dâra carapacei la mijloc.',
      'Mergi pe urma ei. Care e urma țestoasei?','Încă o urmă și ajungem la ea!'][n],pairs[n],pairs[n][0].s+.6,n+'/4');
    else f.set('',[stop],S-3.4,'3/4');
  };
  f.interact=o=>{
    if(!o.correct)return f.miss(wrong[o.other]);
    f.next(4);
  };
  f.tick=(x,s,dt)=>{
    const near=f.state.step===3&&S-s<7.5;
    if(near){
      if(f.moving){
        if(calm>.8)f.say('S-a speriat și și-a tras capul în carapace. Stai pe loc.',2.4);
        calm=0;
      }else calm+=dt;
      f.guide='';
      f.instruction=calm<1.3?'Țestoasa e ocrotită: nu o atingem. Stai nemișcată, ca să prindă curaj.':
        'Bravo! A scos capul și merge spre stânci. Mai așteaptă puțin.';
      f.counter=Math.round(gone*100)+'%';
    }else if(f.state.step===3)f.instruction='Uite țestoasa, chiar pe potecă! Apropie-te încet.';
    out+=((calm>.9?1:near?0:.75)-out)*(1-Math.exp(-5*dt));
    const walking=calm>1.6;
    step+=((walking?1:0)-step)*(1-Math.exp(-6*dt));
    if(walking)gone=Math.min(1,gone+dt*.15);
    place();
    pet.animate(f.time,out,step);
    if(gone===1&&f.state.step===3)f.next(4);
  };
  place();
  pet.animate(0,.7,0);
  f.settle=()=>{
    gone=1;
    place();
    stop.model.visible=true;
    pairs.forEach(row=>row.forEach(o=>{o.model.visible=o.correct;}));
  };
  f.animateScenery=time=>pet.animate(time,1,0);
}
