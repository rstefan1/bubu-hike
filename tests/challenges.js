async ()=>{
 const {tasks,center}=await import('./js/path.js')
 const test=window.hikeTest
 const send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
 function walkTo(target){
   const start=test.s
   for(let j=0;j<20;j++)test.update(.05)
   if(start!==test.s)throw Error('Movement without input')
   send('keydown','Space')
   test.update(.03)
   if(!test.jump)throw Error('No jump')
   send('keyup','Space')
   let n=0
   send('keydown','KeyW')
   while(test.s<target-1){
     const dx=center(test.s+.24)-test.x
     const side=dx>0?'KeyD':'KeyA'
     if(Math.abs(dx)>.12)send('keydown',side)
     test.update(.04)
     send('keyup',side)
     if(n++>900)throw Error('Blocked at '+test.s)
   }
   send('keyup','KeyW')
   test.update(.05)
   send('keydown','Enter')
   send('keyup','Enter')
   if(!test.active)throw Error('Cannot start mission at '+target)
   return test.active
 }
 const old=setTimeout,rand=Math.random
 const q=[]
 window.setTimeout=fn=>{q.push(fn);return 1}
 const flush=()=>{while(q.length)q.shift()()}
 Math.random=()=>.999
 // Use a reproducible card order and advance the audio and feedback timers
 // synchronously. Project tabletop coordinates through the actual picking ray.
 try{
   for(const [i,t] of tasks.entries()){
     const game=walkTo(t.s)
     let rect
     const renderer={
       clearDepth(){},
       setViewport(l,b,w,h){if(h!==innerHeight)rect=[l,b,w,h]},
       render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld()}
     }
     function tap(x,y,z=.35){
       game.render(renderer)
       const [l,b,w,h]=rect
       game.pick({clientX:l+w*(.5+x/11.2),clientY:innerHeight-b-h*(.5+(y*.966+z*.257)/7.1)})
       flush()
     }
     function btn(name){
       const button=[...document.querySelectorAll('#actions button')].find(o=>o.textContent.includes(name))
       if(!button)throw Error('Missing button '+name+' '+t.type)
       button.click()
       flush()
     }
     flush()
     switch(i){
       case 0:tap(-2.8,1.73);tap(-1.5,-2.26);tap(1.84,1.44);break
       case 1:for(let j=0;j<4;j++)tap(2.38,0);break
       case 2:btn('Stânga');btn('Dreapta');break
       case 3:['Pârâu','Ponor','Peșteră','Izbuc'].forEach(btn);break
       case 4:for(const sign of ['−','+']){btn(sign);btn(sign);btn('Verifică')}break
       case 5:[2,3,4].forEach(btn);break
       case 6:for(let j=0;j<4;j++)btn('−');btn('Fotografiază');break
       case 7:tap(-3.72,1.9);tap(-1.28,.6);tap(1.28,-.6);tap(3.72,-1.9);break
       case 8:for(const x of [-3.78,-1.26,1.26,3.78]){tap(x,1.43);tap(x,-1.43)}break
       case 9:['Cerb','Vulpe','Urs'].forEach(btn);break
       case 10:tap(-3.3,-1.2);tap(3.3,.04);tap(-3.3,1.25);tap(0,2.38);break
       case 11:for(const c of 'LSSSLSLLLSSL')btn(c==='L'?'Lung':'Scurt');break
       case 12:tap(0,-1);break
       case 13:tap(-1.54,1.74);tap(-1.54,-1.35);break
     }
     if(test.index!==i+1)throw Error(t.type+' '+document.querySelector('#tip').textContent)
     document.querySelector('article .primary').click()
   }
 }finally{Math.random=rand;window.setTimeout=old}
 return test.index
}
