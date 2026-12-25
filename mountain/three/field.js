import * as T from './vendor/three.module.min.js';
import {group,mesh,light} from './shared/art.js?v=20261219-6';

// Interactions live at fixed world coordinates. Distances use the player's
// actual position, so walking along the middle cannot collect both verges.
// She reaches an object from a little farther than the edge of its radius.
export const arm=.35;
// Finished places are rebuilt without a sound.
const hush=Object.assign(()=>{},{tone(){},hold(){},step(){}});
export function field({center,height}, scene, state, sound=hush, save, complete) {
  const root=group(scene);
  const gold=light(0xffd24b);
  const pointer=new T.ConeGeometry(.19,.28,5);
  const objects=[];
  let targets=[],message='',until=0,clock=0,focus=null;
  const f={
    root,state,sound,limit:0,instruction:'',counter:'',tick:null,view:null,ready:null,heading:Math.PI,
    // Where she is, and where the guide leads when it is not the nearest target.
    x:center(0),s:0,goal:null,
    // Where a practice run starts, if not just before the first target.
    begin:undefined,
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
    // Moves her at once, for a slip or a splash.
    put(s,x,turn){f.carry={s,x,turn,once:true};},
    // An action that follows her, so the button stays at hand.
    hold(action){
      const o=f.at(0,0,action,0,9);
      o.follow=true;
      o.arrow.scale.setScalar(0);
      return o;
    },
    miss(text){
      sound('oops');
      f.say(text);
    },
    // Every step done is a note higher than the last, unless the mission has a
    // sound of its own for it (its name, or '' for none).
    changed(cue){
      until=0;
      focus=null;
      if(cue)sound(cue);
      else if(cue===undefined)sound.step(state.step);
      f.refresh();
      save();
    },
    next(total,cue){
      state.step++;
      if(state.step===total)complete();
      else f.changed(cue);
    },
    update(x,s,dt,jump=0,moving=false,heading=Math.PI){
      f.heading=heading;
      f.jump=jump;
      f.moving=moving;
      f.x=x;f.s=s;
      clock+=dt;
      let nearest=null,dist=Infinity;
      focus=null;
      for(const o of targets){
        if(o.follow){o.x=x;o.s=s;o.model.position.set(x,height(s,x),-s);}
        const distance=Math.hypot(o.x-x,o.s-s);
        if(distance<dist){
          dist=distance;
          nearest=o;
        }
        o.arrow.position.y=o.top+.09*Math.sin(clock*4);
        o.arrow.rotation.y=clock*2;
      }
      if(nearest&&dist<=nearest.radius+arm&&(!f.ready||f.ready(nearest,x,s)))focus=nearest;
      for(const o of targets)o.arrow.scale.setScalar(o.follow?0:o===focus?1.38:1);
      const lead=f.goal??(focus?null:nearest),far=lead?Math.hypot(lead.x-x,lead.s-s):0;
      const direction=!lead||far<.6?'':lead.s<s-1?'↓':
        lead.s-s<1?(lead.x<x?'←':'→'):lead.x<x-1?'↖':lead.x>x+1?'↗':'↑';
      f.guide=direction?direction+' '+Math.ceil(far)+' m':'';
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
