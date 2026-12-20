import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,ball,mesh,line,mat,light,glow,paint,batch} from '../../mountain/three/shared/art.js?v=20261219-6';

// The wings hinge at the thorax. Mirror the texture, not the winding of the
// triangles, so both wings also render in the software depth buffer.
function membrane(){
  const map=paint(256,112,c=>{
    const tint=c.createLinearGradient(0,0,0,112);
    tint.addColorStop(0,'#a9d8da');
    tint.addColorStop(.48,'#ecffff');
    tint.addColorStop(1,'#93beca');
    c.fillStyle=tint;
    c.lineWidth=5;
    c.strokeStyle='#54797c';
    c.beginPath();
    c.moveTo(4,56);
    c.bezierCurveTo(85,10,218,-25,248,35);
    c.bezierCurveTo(265,79,192,132,90,94);
    c.closePath();
    c.fill();
    c.stroke();
    c.clip();
    c.lineWidth=3;
    c.strokeStyle='#759da5';
    for(const [x,y] of [[244,22],[258,61],[219,93],[135,108]]){
      c.beginPath();
      c.moveTo(4,56);
      c.quadraticCurveTo(106,34,x,y);
      c.stroke();
    }
  });
  return new T.MeshBasicMaterial({map,transparent:true,opacity:.66,
    side:T.DoubleSide,depthWrite:false});
}

export function firefly(parent){
  const root=group(parent),body=group(root);
  const shell=mat(0x282231,null,.18),eye=mat(0x0c1422,null,.52);
  const amber=0xe67532,glint=light(0xfff9df);
  const wingFilm=membrane();
  const wings=[];

  // Head, orange collar, thorax and overlapping abdominal plates.
  ball(body,shell,0,.235,.05,.148,.127,.133);
  ball(body,amber,0,.12,0,.18,.1,.152);
  ball(body,shell,0,.023,0,.145,.154,.134);
  for(let i=0;i<3;i++){
    const r=.155-.008*i;
    ball(body,i===1?0x503635:shell,0,-.091-i*.064,0,r,.088,r*.84);
  }
  for(const d of [-1,1]){
    ball(body,eye,d*.111,.245,.127,.07,.085,.064);
    ball(body,glint,d*.111-.016,.274,.18,.019);
    line(body,shell,[[d*.053,.32,.11],[d*.091,.434,.14],[d*.19,.503,.154],
      [d*.236,.49,.155]],.011,9);
    ball(body,shell,d*.236,.49,.155,.017);

    for(let i=0;i<3;i++){
      const y=.084-i*.087,reach=.21+i*.034;
      line(body,shell,[[d*.09,y,.064],[d*reach,y+.051-i*.041,.12],
        [d*(reach+.038),y-.056-i*.064,.14],[d*(reach+.081),y-.082-i*.066,.153]],.012,7);
    }

    // Rigid wing covers stay open while the longer flight wings beat.
    const cover=group(body,d*.112,.091,-.08);
    cover.rotation.set(.45,0,d*.96);
    ball(cover,shell,0,-.228,0,.088,.275,.047);
    line(cover,0x966635,[[d*.05,-.035,.029],[d*.083,-.22,.019],
      [d*.066,-.39,.015],[0,-.495,.014]],.009,8);

    const joint=group(root,d*.112,.047,-.045);
    const geo=new T.PlaneGeometry(.61,.26,8,2);
    const {position,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i);
      if(d<0)uv.setX(i,1-u);
      position.setZ(i,.056*Math.sin(Math.PI*u));
    }
    mesh(joint,wingFilm,geo,d*.305,0,0);
    wings.push({joint,d});
  }
  batch(body);

  const lantern=light(0xf6ff6a);
  ball(root,lantern,0,-.308,0,.142,.125,.12);
  ball(root,lantern,0,-.41,0,.115,.092,.098);
  ball(root,shell,0,-.486,0,.057,.032,.054);
  const halo=glow(root,0,-.36,.1,1.15,0xd4ff47);
  const dim=new T.Color(0xc5ac43),bright=new T.Color(0xfaff8c);

  return (visible,x,y,z,t)=>{
    root.visible=visible;
    if(!visible)return;
    const sway=Math.sin(t*2.35);
    root.position.set(x+.116*sway,y+.126*Math.sin(t*3.2)+.04*Math.sin(t*5.1),z+.12*Math.cos(t*2.1));
    root.rotation.set(-.19+.09*sway,-.46+.22*Math.sin(t*1.6),.33+.13*Math.cos(t*2.35));
    const beat=32*t+.7*Math.sin(t*4);
    for(const {joint,d} of wings){
      joint.rotation.set(.3*Math.cos(beat),d*(.13+.66*Math.sin(beat)),d*(.37+.24*Math.cos(beat)),'ZXY');
    }
    const pulse=(.5+.5*Math.sin(t*3.7))**2;
    lantern.color.lerpColors(dim,bright,.24+.76*pulse);
    halo.material.opacity=.13+.63*pulse;
  };
}
