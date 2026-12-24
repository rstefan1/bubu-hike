// Plays every mission of the Retezat hike with real key presses.
import {driver} from './drive.js';

export default async function(only){
  const {center,tasks,reach=()=>3.12}=await import('../trail-03/js/path.js');
  const {bujor}=await import('../trail-03/js/bujor.js');
  const {h,assert,keys,tick,hold,press,wait,walk,use,step,busy,play}=driver({center,reach});
  // The dog moves when the scene is shown, so show it without drawing.
  const show=()=>{const {render}=h.renderer;h.renderer.render=()=>{};h.view();h.renderer.render=render;};
  const live=(done,frames,detail)=>{
    for(let i=0;i<frames;i++){if(done())return;tick();if(i%3===0)show();}
    assert(done(),detail);
  };
  const solve={
    'mountain-garden'(){
      while(busy()&&step()<4)use();
      let wrong=h.resumed?0:2;
      if(only)wrong=2;
      while(busy()){
        const n=step(),{garden}=h.active;
        walk(h.active.targets[0]);
        live(()=>h.active.focus,200,'Bujor does not bring the cart');
        press();
        assert(garden.carried,'No plant in hand');
        const k=garden.now.k;
        // Too high, then too low.
        for(const other of wrong?[k+1,k-1].filter(q=>q>=0&&q<4):[]){
          wrong--;
          walk(garden.place(other));
          press();
          assert(garden.phase,'Bujor does not dig');
          live(()=>!garden.phase,200,'The plant does not come back');
          assert(step()===n,'A plant grows in the wrong belt');
        }
        walk(garden.place(k));
        assert(garden.belt(h.x,h.s)===k,'Not in belt '+k);
        press();
        live(()=>step()!==n,200,'The plant does not grow');
      }
      assert(!bujor.errand,'Bujor stays at the garden');
    },
    'bujor-nose'(){
      // Leads the dog along a ribbon, point by point.
      const lead=(way,done)=>{
        for(const p of way.points.filter((_,i)=>i%4===0||i===way.points.length-1)){
          for(let i=0;i<60&&!done()&&Math.hypot(p.x-bujor.x,-p.z-bujor.s)>.45;i++){
            const ds=-p.z-bujor.s,dx=p.x-bujor.x,list=[];
            if(Math.abs(ds)>.2)list.push(ds>0?'KeyW':'KeyS');
            if(Math.abs(dx)>.2)list.push(dx>0?'KeyD':'KeyA');
            keys(...list);
            tick();show();
          }
        }
        keys();
      };
      while(busy()){
        const n=step(),{nose}=h.active;
        use();
        assert(h.active.view&&bujor.shown,'Nobody leads Bujor');
        const wrong=nose.ways[1];
        lead(wrong,()=>wrong.gone);
        assert(wrong.gone&&step()===n,'A false trail is not noticed');
        lead(nose.ways[0],()=>nose.phase!=='lead');
        assert(nose.phase==='dig','The red ribbon leads nowhere');
        live(()=>step()!==n||!busy(),200,'Nothing found');
      }
      assert(!bujor.errand&&!bujor.shown,'Bujor was not called back');
    },
    edelweiss(){
      for(const side of [0,1,-1]){
        const n=step();
        use();
        const {view}=h.active;
        assert(view,'No magnifier');
        view.adjust(-1,9);
        if(side<0)view.adjust(1,9);
        press();
        assert(step()===n,'Accepted another flower');
        view.adjust(-1,9);
        view.adjust(1,(1.334+side*1.16)/1.7);
        press();
        assert(!busy()||step()===n+1,'Photo refused');
      }
    },
    stars(){
      const shapes=[[15,15,[[.6,0],[.5,.38],[.44,.68],[.36,1],[0,.18],[1,.58]]],
        [12,14,[[.1,0],[.3,.38],[.9,.45],[.75,1],[.2,.92]]],
        [23,13,[[0,.12],[.2,0],[.37,.1],[.53,.28],[.56,.72],[1,.8],[.95,.3]]]];
      for(const [wide,tall,list] of shapes){
        use();
        const {view}=h.active,n=step();
        const move=([x,y])=>{
          view.adjust(-1,9,-1);
          view.adjust(1,((x-.5)*wide+13)/11,0);
          view.adjust(0,((.5-y)*tall+9)/11,1);
        };
        move(list[2]);
        press();
        assert(h.active.message.includes('steaua 1'),'Joined a star too early');
        // The first star is touched on the screen, the others joined with E.
        // The constellations hang 40 units in front of the lying camera.
        h.view();
        const p=h.camera.position.clone().set((list[0][0]-.5)*wide,(.5-list[0][1])*tall,-40)
          .applyMatrix4(h.camera.matrixWorld).project(h.camera);
        document.querySelector('#world').dispatchEvent(new PointerEvent('pointerdown',
          {clientX:(p.x+1)/2*innerWidth,clientY:(1-p.y)/2*innerHeight}));
        tick();
        assert(h.active.message.includes('steaua 2'),'Touch did not join a star');
        for(const point of list.slice(1)){move(point);press();}
        assert(step()===n&&h.active.focus.action==='Mai departe','Constellation incomplete');
        press();
      }
    },
    'night-eyes'(){
      for(const key of ['KeyD','KeyA','KeyD','KeyA']){
        const n=step(),target=h.active.targets[0];
        walk({...target,s:target.s-.6},()=>h.s>=target.s-.8);
        assert(!h.active.focus,'Animal greeted in the dark');
        for(let i=0;i<60&&!h.active.focus;i++)hold(i%3?['KeyW',key]:['KeyW'],1);
        assert(h.active.focus,'Lamp did not find the animal');
        press();
        assert(!busy()||step()===n+1,'Greeting ignored');
      }
    },
    scree(){
      for(let i=0;i<4;i++){
        const row=h.active.targets;
        use(row.find(o=>!o.correct));
        assert(step()===i,'Accepted a loose stone');
        use(row.find(o=>o.correct));
      }
      assert(!bujor.heel,'Bujor still walks behind');
    }
  };
  // Leaves the hike among the stars and comes back.
  const {stars}=solve;
  solve.stars=()=>{if(!h.resumed)return true;stars();};
  return play(tasks,solve,{only});
}
