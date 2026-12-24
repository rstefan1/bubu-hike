import {group,ball,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {skin,blob,limb} from '../../mountain/three/people.js';

// A brown bear of the Carpathians, on all fours: about 1 m at the shoulder.
// It stands on y=0 and faces +z. A cub still wears its pale collar.
const wave=(x,y,z)=>Math.sin(x*21+z*13)*Math.cos(y*19-z*9)*.6+Math.sin(z*31+y*27-x*17)*.4;
export function bear(parent,{cub=false}={}){
  const root=group(parent),body=group(root),coat=cub?0x7a5230:0x6b4527,leg=cub?0x4d3320:0x3c2718;
  const fur=(x,y,z,n,c)=>{
    c.multiplyScalar(.92+.09*wave(x,y,z)+.12*n.y);
    if(cub&&z>.46&&z<.62)c.setHex(0xc7a47a);
  };
  const fine=cub?1.5:1.7;
  skin(body,[
    blob(coat,[0,.84,-.08],[.33,.33,.66],.12),blob(coat,[0,.9,-.52],[.33,.34,.36],.14),
    blob(coat,[0,1.04,.32],[.26,.25,.32],.14),blob(coat,[0,.8,.44],[.29,.32,.3],.12),
    limb(coat,[0,.98,.55],[0,1.02,.86],.24,.19,.12),blob(coat,[0,.93,-.88],[.07,.07,.07],.08)
  ],[-.48,.3,-1.08],[.96,1.14,2.2],fine,fur);
  const head=group(body,0,1.03,.92);
  skin(head,[
    blob(coat,[0,.02,.06],[.18,.175,.2],.06),blob(coat,[0,.09,.04],[.15,.12,.15],.05),
    limb(0xa9825a,[0,-.03,.2],[0,-.055,.37],.09,.07,.06),
    ...[-1,1].flatMap(d=>[blob(coat,[d*.15,.18,-.01],[.062,.07,.036],.04),blob(coat,[d*.1,-.04,.08],[.09,.1,.11],.05)])
  ],[-.28,-.24,-.22],[.56,.56,.74],.95,(x,y,z,n,c)=>c.multiplyScalar(.92+.14*wave(x,y,z)));
  const face=group(head);
  ball(face,0x14100e,0,-.02,.435,.042,.033,.028);
  for(const d of [-1,1]){
    ball(face,0x14100e,d*.085,.055,.212,.022,.024,.018);
    ball(face,0xffffff,d*.085+.006,.064,.228,.006);
  }
  batch(face);
  const legs=[[-1,.42],[1,.42],[-1,-.55],[1,-.55]].map(([d,z],i)=>{
    const p=group(body,d*.19,.78,z),back=i>1;
    skin(p,[limb(coat,[0,0,0],[0,-.36,back?-.05:.02],back?.19:.155,.115,.08),limb(leg,[0,-.36,back?-.05:.02],[0,-.66,0],.115,.095,.06),
      blob(leg,[0,-.715,.07],[.105,.065,.165],.06)],[-.26,-.86,-.28],[.52,1.12,.6],1.5,(x,y,z,n,c)=>c.multiplyScalar(.92+.15*wave(x,y+i,z)));
    return p;
  });
  root.scale.setScalar(cub?.46:1.05);
  return {root,animate(time,{walk=0,graze=0,sit=0}={}){
    const pace=time*(cub?8:4.6);
    legs.forEach((p,i)=>{p.rotation.x=walk*.5*Math.sin(pace+[0,Math.PI,Math.PI*1.5,Math.PI/2][i])-sit*(i>1?1.15:0);});
    body.position.y=.03*walk*Math.abs(Math.sin(pace))-.3*sit;
    body.rotation.x=.2*graze-.42*sit;
    head.rotation.x=.6*graze+.35*sit+.06*Math.sin(time*2.1)*graze;
    head.position.set(0,1.03-.17*graze,.92-.03*graze);
    head.rotation.y=(1-graze)*.12*Math.sin(time*.9);
  }};
}
