import {box,cylinder,light,star} from '../../mountain/three/shared/art.js?v=20261219-6';
import {wood} from './objects.js';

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
