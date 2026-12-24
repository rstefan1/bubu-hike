import {group,box,cylinder,light,mesh,line,star} from '../../mountain/three/shared/art.js?v=20261219-6';
import * as T from '../../mountain/three/vendor/three.module.min.js';
import {gold,wood,pink,mint,cream,ring} from './objects.js';
import {center,height,clamp} from './path.js';

const blue=0x1253cc,yellow=0xffbb03;
function marker(p,color,stripe){
  cylinder(p,wood,0,.83,0,.088,.13,1.92);
  box(p,0xffffff,0,1.46,0,.96,.96,.15,.06);
  if(stripe)box(p,color,0,1.46,.09,.26,.84,.04);
  else cylinder(p,color,0,1.46,.09,.32,.32,.04,24).rotation.x=Math.PI/2;
}

export function marks(f,last){
  const color=last?yellow:blue,name=last?'galben':'albastru';
  const distances=last?[407,422,441]:[113,137,161,187];
  const rows=distances.map((s,i)=>{
    const correct=(last?[1,0,1]:[0,1,1,0])[i];
    return [-2.55,2.55].map((d,j)=>{
      const o=f.at(s,d,'Verifică',2.34,1.43);
      o.correct=j===correct;
      o.stripe=!o.correct&&i%2===1;
      marker(o.model,o.correct||o.stripe?color:last?blue:0xe83126,o.stripe);
      o.check=star(o.model,light(0xffed59),0,2.25,0,.26);
      return o;
    });
  });
  f.settle=()=>rows.flat().forEach(o=>{
    if(!o.correct)o.model.removeFromParent();
    o.check.removeFromParent();
  });
  f.refresh=()=>{
    const n=f.state.step;
    rows.forEach((row,i)=>row.forEach(o=>{
      o.check.visible=i<n&&o.correct;
      o.model.visible=i>=n||o.correct;
    }));
    const hint=last?(n?'Îți amintești semnul spre Focul Viu?':'De la Glăvoi urmăm punctul galben pe alb.'):
      'Caută punctul '+name+' pe alb.';
    f.set(hint,
      rows[n],distances[n],n+'/'+rows.length);
  };
  f.interact=o=>{
    if(!o.correct){
      f.miss(o.stripe?'Culoarea e bună! Caută un punct, nu o bandă.':'E rotund! Caută punctul '+name+'.');
      return;
    }
    rows[f.state.step].find(other=>other!==o).model.visible=false;
    o.check.visible=true;
    f.next(rows.length);
  };
}

// The kite tracks Bubu sideways. Each tail ribbon is earned by flying
// above a patch of wind, with no speed or timing requirement.
export function kite(f){
  const p=group(f.root);
  for(let i=0;i<4;i++){
    const a=group(p);
    a.rotation.z=i*Math.PI/2;
    const shape=new T.Shape();
    shape.moveTo(0,0);shape.lineTo(.71,0);shape.lineTo(0,.71);
    mesh(a,[pink,gold,mint,cream][i],new T.ShapeGeometry(shape),0,0,0);
  }
  const tails=[0,1,2,3].map(i=>{
    const ribbon=group(p,0,-.8-.22*i,0);
    box(ribbon,i%2?pink:gold,0,0,0,.36,.12,.04);
    return ribbon;
  });
  const string=box(p,cream,0,0,0,.022,.022,1);
  const gusts=[2.65,-2.65,2.65,-2.65].map((d,i)=>{
    const o=f.at(223+18*i,d,'',2.35,1.2);
    for(let j=0;j<3;j++){
      const y=.65+j*.48;
      line(o.model,light(0x72ffff),[[-.67,y,0],[.45,y,0],[.57,y+.19,0],[.33,y+.24,0]],.045);
    }
    return o;
  });
  f.refresh=()=>{
    const n=f.state.step;
    tails.forEach((r,i)=>r.visible=i<n);
    gusts.forEach((o,i)=>o.model.visible=i>=n);
    f.set('Treci prin vârtejurile turcoaz ca să lungești coada zmeului.',[gusts[n]],gusts[n].s,n+'/4');
  };
  f.tick=(x,s)=>{
    p.position.set(center(s+3)+Math.sign(gusts[f.state.step].d)*(3+.36*Math.sin(f.time*2)),height(s,x)+3.28,-s-3);
    p.rotation.z=.24*Math.sin(f.time*2);
    const end=p.worldToLocal(new T.Vector3(x,height(s,x)+1.4,-s));
    string.position.copy(end).multiplyScalar(.5);
    string.scale.z=end.length();
    string.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),end.normalize());
    if(f.focus){
      f.focus.model.visible=false;
      f.next(4);
    }
  };
}
