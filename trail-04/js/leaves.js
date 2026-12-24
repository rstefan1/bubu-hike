import * as T from '../../mountain/three/vendor/three.module.min.js';
import {group,mesh,paint} from '../../mountain/three/shared/art.js?v=20261219-6';
import {drawLeaf} from '../../mountain/js/missions/leaf-key-mission.js';
import {board} from '../../mountain/three/choose.js';
import {height} from './path.js';

// The key of the botanists: two questions, each about something seen on the
// leaf. Bubu carries the leaf on her back and answers by walking to a board.
const trees=[
  {kind:'beech',lobes:false,second:false,name:'E un fag! Fructele lui, jirul, le mănâncă veverițele.'},
  {kind:'maple',lobes:true,second:false,name:'E un arțar! Semințele lui cad învârtindu-se, ca niște elice.'},
  {kind:'hornbeam',lobes:false,second:true,name:'E un carpen! Are unul dintre cele mai tari lemne din pădure.'},
  {kind:'oak',lobes:true,second:true,name:'E un stejar! Din ghindele lui cresc alți stejari.'}
];
const ask={
  lobes:'Are frunza adâncituri mari pe margine (lobi)?',
  rounded:'Sunt lobii rotunjiți, ca niște valuri?',
  teeth:'Are marginea dinți mici, ca un fierăstrău?'
};
const hints={
  lobes:['Marginea merge lin, fără adâncituri mari.','Vezi adânciturile mari, ca între degetele unei mâini?'],
  rounded:['Vârfurile lobilor sunt ascuțite, ca niște colți.','Lobii nu au vârfuri ascuțite: sunt rotunzi.'],
  teeth:['Marginea e netedă, doar puțin ondulată.','Privește marginea: e plină de dinți mici.']
};
const starts=[17,34,51,68];

function picture(kind){
  const map=paint(512,512,c=>drawLeaf(c,kind,256,250,455));
  return new T.MeshBasicMaterial({map,alphaTest:.5});
}

export function leafKey(f){
  const plane=new T.PlaneGeometry(1,1),carried=group(f.root);
  const rows=starts.map((s,i)=>{
    const skin=picture(trees[i].kind),leaf=f.at(s,i%2?.7:-.7,'Privește frunza',1.3,1.8);
    const flat=mesh(leaf.model,skin,plane,0,.16,0);
    flat.rotation.set(-Math.PI/2+.34,0,i%2?.5:-.4);
    flat.scale.setScalar(1.5);
    const held=mesh(carried,skin,plane);
    held.scale.setScalar(1.5);
    const doors=[5.5,11].map(ahead=>[true,false].map(yes=>{
      const o=f.at(s+ahead,yes?-2.35:2.35,yes?'DA':'NU',2.35,1.5);
      o.yes=yes;
      board(o.model,yes?'DA':'NU',yes?0x3f7a3c:0x9a4a2a,1.5);
      return o;
    }));
    return {leaf,flat,held,doors};
  });
  const now=()=>({i:Math.floor(f.state.step/3),part:f.state.step%3});
  const question=(i,part)=>part===1?'lobes':trees[i].lobes?'rounded':'teeth';
  function look(row){
    f.view={
      closeup:true,exitLabel:'Lasă frunza jos',
      aim(camera){
        const {x,y,z}=row.leaf.model.position,far=1.35/Math.min(1,camera.aspect*.95);
        camera.position.set(x,y+.2+far*1.05,z+far*.75);
        camera.lookAt(x,y+.2,z);
      }
    };
  }
  f.refresh=()=>{
    const {i,part}=now();
    rows.forEach(({leaf,held,doors},k)=>{
      leaf.model.visible=k===i&&!part;
      held.visible=k===i&&!!part;
      doors.forEach((pair,j)=>pair.forEach(o=>{o.model.visible=k===i&&part===j+1;}));
    });
    const row=rows[i];
    if(!part){
      row.leaf.action=f.view?'Ia frunza':'Privește frunza';
      f.set(f.view?'Privește marginea și vârfurile. Apoi ia frunza cu tine.':'Pe potecă a căzut o frunză. Din ce copac e?',[row.leaf],row.leaf.s+1,i+'/4');
      row.leaf.arrow.visible=!f.view;
      return;
    }
    const pair=row.doors[part-1];
    f.set(ask[question(i,part)],pair,pair[0].s,i+'/4');
  };
  f.interact=o=>{
    const {i,part}=now();
    if(!part){
      if(f.view){f.view=null;return f.next(12,560);}
      look(rows[i]);
      f.tone(480,.1);
      return f.refresh();
    }
    const right=part===1?trees[i].lobes:trees[i].second;
    if(o.yes!==right)return f.miss(hints[question(i,part)][Number(right)]);
    f.next(12);
    if(part===2&&i<3)f.say(trees[i].name,5);
  };
  f.tick=(x,s)=>{
    // The leaf stands on her back like a sail, turned to the player.
    carried.position.set(x,height(s,x)+1.98+.04*Math.sin(f.time*3),-s+.2);
    carried.rotation.z=.07*Math.sin(f.time*2.1);
    carried.visible=!f.view;
  };
  f.settle=()=>{
    carried.visible=false;
    // The right answers stay beside the trail.
    rows.forEach(({leaf,doors},i)=>{
      leaf.model.visible=false;
      doors.forEach((pair,j)=>pair.forEach(o=>{o.model.visible=o.yes===(j?trees[i].second:trees[i].lobes);}));
    });
  };
}
