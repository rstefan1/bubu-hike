import * as T from './vendor/three.module.min.js';
import {group,mesh,light} from './shared/art.js?v=20261219-6';

// Interactions live at fixed world coordinates. Distances use the player's
// actual position, so walking along the middle cannot collect both verges.
// She reaches an object from a little farther than the edge of its radius.
export const arm=.35;
export function field({center,height}, scene, state, tone, save, complete) {
  const root=group(scene);
  const gold=light(0xffd24b);
  const pointer=new T.ConeGeometry(.19,.28,5);
  const objects=[];
  let targets=[],message='',until=0,clock=0,focus=null;
  const f={
    root,state,tone,limit:0,instruction:'',counter:'',tick:null,view:null,ready:null,heading:Math.PI,
    get time(){return clock;},
    get focus(){return focus;},
    get targets(){return targets;},
    get message(){return until>clock?message:f.instruction;},
    at(s,d,action,top=1.3,radius=1.72){
      const x=center(s)+d;
      const model=group(root,x,height(s,x),-s);
      const arrow=mesh(model,gold,pointer,0,top,0);
      arrow.rotation.z=Math.PI;
      arrow.visible=false;
      const item={s,x,d,model,arrow,action,top,radius};
      objects.push(item);
      return item;
    },
    set(text,items,limit,counter=''){
      f.instruction=text;
      f.limit=limit;
      f.counter=counter;
      targets=items;
      focus=null;
      for(const o of objects)o.arrow.visible=items.includes(o);
    },
    say(text,seconds=2.2){
      message=text;
      until=clock+seconds;
    },
    miss(text){
      tone(185);
      f.say(text);
    },
    changed(note=660){
      until=0;
      focus=null;
      if(note)tone(note);
      f.refresh();
      save();
    },
    next(total,note){
      state.step++;
      if(state.step===total)complete();
      else f.changed(note);
    },
    update(x,s,dt,jump=0,moving=false,heading=Math.PI){
      f.heading=heading;
      f.jump=jump;
      f.moving=moving;
      clock+=dt;
      let nearest=null,dist=Infinity;
      focus=null;
      for(const o of targets){
        const distance=Math.hypot(o.x-x,o.s-s);
        if(distance<dist){
          dist=distance;
          nearest=o;
        }
        o.arrow.position.y=o.top+.09*Math.sin(clock*4);
        o.arrow.rotation.y=clock*2;
      }
      if(nearest&&dist<=nearest.radius+arm&&(!f.ready||f.ready(nearest,x,s)))focus=nearest;
      for(const o of targets)o.arrow.scale.setScalar(o===focus?1.38:1);
      const direction=!nearest||focus?'':nearest.s<s-1?'↓':
        nearest.s-s<1?(nearest.x<x?'←':'→'):nearest.x<x-1?'↖':nearest.x>x+1?'↗':'↑';
      f.guide=direction?direction+' '+Math.ceil(dist)+' m':'';
      f.tick?.(x,s,dt);
    },
    use(){
      if(!focus)return;
      until=0;
      f.interact(focus);
    },
    retire(){
      for(const o of objects)o.arrow.removeFromParent();
      pointer.dispose();
      gold.dispose();
      f.settle?.();
    },
    dispose(){
      root.removeFromParent();
      const resources=new Set([pointer,gold]);
      root.traverse(o=>{
        if(!o.isMesh&&!o.isSprite)return;
        if(o.isMesh)resources.add(o.geometry);
        if(o.isMesh&&o.material.map?.isCanvasTexture)resources.add(o.material.map);
        resources.add(o.material);
      });
      for(const r of resources)r.dispose();
    }
  };
  return f;
}
