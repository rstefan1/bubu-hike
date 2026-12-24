import {stoneSkin} from '../../mountain/three/stone.js';
import {ease,mix} from './path.js';

// Rocks carved by the wind.
const layers=(y,seed)=>.05*Math.sin(y*7+seed)+.03*Math.sin(y*17+seed*2);
const rough=(a,y,seed)=>.09*Math.sin(a*3+seed)*Math.cos(y*1.7+seed)+.05*Math.sin(a*7-y*2.3+seed)+.025*Math.sin(a*13+y*5);

// Rime on the side the wind comes from, here the west (-x).
export const west=(x,y,z,nx)=>.75*ease(.35,.85,-nx);

// One of the Babe: a thin foot of soft stone under a wide, hard hat.
export function mushroom(p,h,seed,stone,lean=0){
  const outline=[[0,.42],[.12,.33],[.36,.21],[.52,.27],[.62,.55],[.72,.64],[.84,.6],[.94,.42],[1,0]];
  const radius=v=>{
    let i=1;
    while(i<outline.length-1&&outline[i][0]<v)i++;
    const [a,r]=outline[i-1],[b,q]=outline[i];
    return mix(r,q,i===outline.length-1?1-Math.sqrt(1-((v-a)/(b-a))**2):ease(a,b,v));
  };
  return stoneSkin(p,(a,v)=>{
    const y=v*h,r=radius(v)*h*(1+rough(a,y,seed)+(v<.96?layers(y,seed):0));
    return [r*Math.cos(a)*1.12+lean*v*v,y-.25*(1-v),r*Math.sin(a)*.94];
  },{stone,frost:west});
}

// The Sphinx: from one side the outline is a head seen in profile, looking
// left (-x); from the others only a big, bare rock.
const face=[[-.5,0],[-.42,.1],[-.5,.19],[-.68,.255],[-.69,.28],[-.61,.315],[-.665,.35],[-.61,.385],[-.68,.415],[-.63,.45],[-.88,.475],[-.86,.51],[-.62,.6],[-.57,.63],[-.68,.675],[-.66,.72],[-.6,.82],[-.42,.93],[-.05,1]];
const nape=[[.74,0],[.68,.14],[.6,.32],[.66,.55],[.6,.74],[.42,.9],[-.05,1]];
const along=(list,v)=>{
  let i=1;
  while(i<list.length-1&&list[i][1]<v)i++;
  const [p,a]=list[i-1],[q,b]=list[i];
  return mix(p,q,ease(a,b,v));
};
export function sphinx(p,h,stone){
  const wide=h*.56;
  return stoneSkin(p,(a,v)=>{
    const f=along(face,v),b=along(nape,v),mid=(f+b)/2,half=(b-f)/2;
    const c=Math.cos(a),s=Math.sin(a),y=v*h;
    // The features fade away from the middle, so they show only in profile.
    const plain=mix(-.62,-.3,ease(.7,1,v)),front=c<0?mix(plain,f,Math.abs(c)**2.2):f;
    const x=c<0?mid+(mid-front)*c:mid+half*c;
    const deep=.52*Math.sqrt(Math.max(0,1-Math.max(0,v-.6)**2/.17))*(1+.12*Math.sin(v*9));
    const k=1+.5*rough(a,y,2)*Math.abs(s);
    return [x*wide,y-.3*(1-v),deep*s*wide*k];
  },{stone,nu:72,nv:90,frost:(x,y,z,nx,ny,nz)=>.55*ease(.5,.95,-nx*.4-nz*.8)});
}

// A boulder beside the trail, about 2 r wide.
export function boulder(p,r,h,seed,stone,frost){
  return stoneSkin(p,(a,v)=>{
    const y=v*h,k=Math.sqrt(Math.max(0,1-v**2.6))*(1.02-.12*Math.sin(v*4+seed));
    return [r*k*Math.cos(a)*(1+1.2*rough(a,y,seed)),y-.35*(1-v),r*k*Math.sin(a)*(1+1.2*rough(a+1,y,seed))];
  },{stone,nu:44,nv:26,frost});
}
