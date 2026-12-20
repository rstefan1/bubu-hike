import * as T from './vendor/three.module.min.js';
import {group,box,mesh,paint} from './shared/art.js?v=20261219-6';

// A tilted, pickable model between the instruction and control rows.
// Local +Z points out of the table. The playable surface is 10 by 6.
export function table(){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-5.6,5.6,3.55,-3.55,.1,80);
  camera.position.z=20;
  const sun=new T.DirectionalLight(0xffefd9,2.1);
  sun.position.set(-5,9,6);
  scene.add(sun,new T.HemisphereLight(0xffffff,0xacc8dd,1.9));
  const frame=group(scene);
  frame.rotation.x=-.26;
  box(frame,0x9b622f,0,0,-.45,10.6,6.6,.64,.27);
  box(frame,0xf0cd88,0,0,-.22,10.44,6.46,.32,.16);
  const surface=box(frame,0x286453,0,0,-.1,10.22,6.24,.2,.1);
  const root=group(frame);
  const ray=new T.Raycaster(), point=new T.Vector2();
  const owned=new Set();
  function label(parent,text,x,y,z,width=2,color='#fff9df'){
    const map=paint(512,128,c=>{
      c.font='800 86px system-ui';
      c.fillStyle=color;
      c.textAlign='center';
      c.fillText(text,256,96,490);
    });
    owned.add(map);
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    owned.add(mat);
    return mesh(parent,mat,new T.PlaneGeometry(width,width/4),x,y,z);
  }
  function clear(){
    root.traverse(o=>{if(o.geometry)o.geometry.dispose();});
    root.clear();
    for(const obj of owned)obj.dispose();
    owned.clear();
  }
  let left=0,top=0,w=1,h=1;
  function render(renderer){
    const y=document.querySelector('#brief').getBoundingClientRect().bottom;
    const bottom=document.querySelector('#actions').getBoundingClientRect().top;
    h=Math.min(560,bottom-y,innerWidth/1.58);
    w=h*1.58;
    top=Math.max(y,Math.min((innerHeight-h)/2,bottom-h));
    left=(innerWidth-w)/2;
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.setViewport(left,innerHeight-top-h,w,h);
    renderer.render(scene,camera);
    renderer.setViewport(0,0,innerWidth,innerHeight);
    renderer.autoClear=true;
  }
  function pick(e){
    point.set((e.clientX-left)/w*2-1,1-(e.clientY-top)/h*2);
    ray.setFromCamera(point,camera);
    for(const hit of ray.intersectObject(root,true)){
      for(let o=hit.object;o;o=o.parent){
        if(o.userData.tap){o.userData.tap();return;}
      }
    }
  }
  function dispose(){
    clear();
    frame.traverse(o=>o.geometry?.dispose());
  }
  return {root,label,pick,render,dispose,clear,surface};
}
