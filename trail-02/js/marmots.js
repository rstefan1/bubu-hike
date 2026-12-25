import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,cylinder,box,line,batch} from '../../mountain/three/shared/art.js?v=20261219-6';
import {center,height,clamp} from './path.js';

function marmot(parent,i){
  const fur=[0x925930,0xb78050,0x76513a][i],dark=0x422c21,cream=0xe1b783;
  const body=group(parent);
  line(body,dark,[[0,.27,0],[-.35,.17,0],[-.59,.18,-.21],[-.76,.14,-.38]],.099);
  ball(body,fur,0,.49,0,.32,.49,.29);
  ball(body,cream,0,.53,.129,.251,.38,.19);
  const head=group(body,0,.97,.032);
  ball(head,fur,0,0,0,.318,.266,.273);
  for(const d of [-1,1]){
    ball(body,dark,d*.185,.085,.133,.122,.082,.186);
    ball(body,fur,d*.227,.568,.215,.081,.204,.085).rotation.z=-d*.53;
    ball(body,dark,d*.143,.422,.284,.064,.073,.065);
    ball(head,fur,d*.236,.152,0,.097,.097,.076);
    ball(head,dark,d*.243,.154,.038,.061,.061,.054);
    ball(head,cream,d*.073,-.078,.228,.13,.102,.107);
    ball(head,0x211710,d*.159,.036,.223,.037,.042,.034);
    ball(head,0xffffff,d*.153,.049,.253,.011);
  }
  ball(head,0x221916,0,-.038,.329,.065,.044,.036);
  body.remove(head);
  batch(body);
  batch(head);
  body.add(head);
  return t=>{
    head.rotation.y=.48*Math.sin(t*1.76+i);
    head.rotation.x=.1*Math.cos(t*2.7);
    body.scale.y=.98+.028*Math.sin(t*3);
  };
}

export function marmots(f){
  const rock=new T.DodecahedronGeometry(1,0);
  const spots=[347,362,377].map((s,i)=>{
    const o=f.at(s,i===1?-2.6:2.6,'Privește',2.24);
    const p=o.model;
    for(const d of [-1,1])line(p,0x4d565b,[[d*.39,0,.24],[0,1.52,0]],.045);
    cylinder(p,0x383c45,0,.77,-.21,.04,.05,1.58).rotation.x=.26;
    box(p,0x254652,0,1.59,0,.87,.51,.38,.065);
    box(p,0x89b8ce,0,1.59,.196,.57,.34,.02);
    cylinder(p,0x242631,0,1.59,-.41,.2,.24,.53).rotation.x=Math.PI/2;
    cylinder(p,0xffbc22,.247,1.88,0,.092,.092,.071);
    const offset=[-1.42,1.55,-1.7][i];
    const x=center(s+5)+Math.sign(o.d)*4.25;
    const y=height(s+5,x);
    const ledge=group(f.root,x,y,-s-5);
    ball(ledge,0x7d7771,0,.24,0,1.16,.65,.99,rock);
    ball(ledge,0xa9a499,.68,.11,.34,.57,.44,.49,rock);
    const animate=marmot(group(ledge,0,.81,.19),i);
    ledge.rotation.y=Math.atan2(o.x-x,4);
    return {o,offset,animate,ledge,x,y:y+1.53};
  });
  let pan=0;
  f.tick=()=>spots.forEach(({animate})=>animate(f.time));
  f.animateScenery=time=>spots.forEach(({animate})=>animate(time));
  f.refresh=()=>{
    spots.forEach(({o,ledge},i)=>{
      ledge.visible=o.model.visible=i===f.state.step;
    });
    const {o}=spots[f.state.step];
    o.action=f.view?'Fotografiază':'Privește';
    f.set(f.view?'Mișcă aparatul cu ← → sau cu joystickul. Adu marmota în cerc.':
      'Mergi la aparatul foto și caută o marmotă printre stânci.',[o],o.s,f.state.step+'/3');
    o.arrow.visible=!f.view;
  };
  f.settle=()=>spots.forEach(({ledge,o})=>{
    ledge.visible=o.model.visible=true;
  });
  f.interact=()=>{
    const {o,offset,x,y}=spots[f.state.step];
    if(!f.view){
      pan=0;
      f.view={
        exitLabel:'Lasă aparatul foto',
        adjust(dx,dt){pan=clamp(pan+dx*dt*2.25,-2.15,2.15);},
        aim(camera){
          camera.position.set(o.x,o.model.position.y+1.62,-o.s-.78);
          camera.lookAt(x+pan-offset,y,-o.s-4.81);
          camera.fov=Math.max(47,Math.min(83,38/camera.aspect));
          camera.updateProjectionMatrix();
        }
      };
      return f.refresh();
    }
    if(Math.abs(pan-offset)>.45)return f.miss(pan<offset?'Mută aparatul puțin la dreapta →':'Mută aparatul puțin la stânga ←');
    f.sound('shutter');
    f.sound('marmot',{delay:.5,gain:.5,far:.3});
    if(f.state.step===spots.length-1)return f.next(spots.length);
    f.view=null;
    f.next(spots.length);
    f.say('Ai prins-o în poză! Mergi la următorul aparat.');
  };
}
