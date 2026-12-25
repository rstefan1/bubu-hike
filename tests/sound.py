"""Checks the sounds that the code makes and the game that plays them.
Start serve.py and install Playwright + Chromium. Nobody can hear a test: it
measures. Name "make", "places" or "game" for one part only."""
import os
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from hike import base, begin, errors_of

root = Path(__file__).parent.parent
trails = [f'trail-0{n}' for n in range(1, 7)]

MAKE = """async () => {
  const {NAMES,make,versions}=await import('/mountain/js/audio/synth/recipes.js');
  const {INSTRUMENTS}=await import('/mountain/js/audio/synth/instruments.js');
  const {RATE,hertz}=await import('/mountain/js/audio/synth/dsp.js');
  const {SONGS,barsOf}=await import('/mountain/js/audio/songs.js');
  const wrong=[];
  // How strong one pitch is in a sound.
  const power=(d,f)=>{let a=0,b=0;for(let i=0;i<d.length;i++){const w=2*Math.PI*f*i/RATE;a+=d[i]*Math.cos(w);b+=d[i]*Math.sin(w);}return Math.hypot(a,b);};
  for(const name of NAMES)for(let v=0;v<versions(name);v++){
    const id=name+':'+v,d=make(id),seconds=d.length/RATE;
    let top=0,sum=0,mean=0,jump=0;
    for(let i=0;i<d.length;i++){top=Math.max(top,Math.abs(d[i]));sum+=d[i]*d[i];mean+=d[i];if(i)jump=Math.max(jump,Math.abs(d[i]-d[i-1]));}
    const rms=Math.sqrt(sum/d.length);
    if(!(rms>.01))wrong.push(id+' is silent or broken: '+rms);
    if(!(top<=.96))wrong.push(id+' is too loud: '+top);
    if(Math.abs(mean/d.length)>.02)wrong.push(id+' is off centre');
    if(seconds<.02||seconds>13)wrong.push(id+' lasts '+seconds);
    const loop=name.startsWith('loop-');
    if(loop&&Math.abs(d[0]-d.at(-1))>jump+.01)wrong.push(id+' clicks where it starts again');
    // Whatever is not a loop ends in silence, and starts from it.
    if(!loop&&(Math.abs(d[0])>.12||Math.abs(d.at(-1))>.02))wrong.push(id+' is cut: '+d[0]+' '+d.at(-1));
    const same=make(id);
    if(same.length!==d.length||same.some((x,i)=>x!==d[i]))wrong.push(id+' changes from one time to the next');
  }
  for(const name of ['guitar','bass','flute','kalimba','bells','pad'])for(const midi of name==='bass'?[36,45]:[60,69]){
    const d=INSTRUMENTS[name](midi).subarray(0,RATE),f=hertz(midi),at=power(d,f);
    for(const cents of [-35,35])if(power(d,f*2**(cents/1200))>at)wrong.push(name+' '+midi+' is out of tune');
  }
  // barsOf stops at a bar with too many or too few beats.
  for(const [name,song] of Object.entries(SONGS))for(const part of Object.keys(song.parts??{}))
    try{barsOf(song,part);}catch(error){wrong.push(name+': '+error);}
  return {wrong,sounds:NAMES.length,songs:Object.keys(SONGS).length};
}"""

PLACES = """async trail => {
  const {sounds}=await import('/'+trail+'/js/sounds.js');
  const {tasks,center,stops}=await import('/'+trail+'/js/path.js');
  const {NAMES}=await import('/mountain/js/audio/synth/recipes.js');
  const {SONGS}=await import('/mountain/js/audio/songs.js');
  const wrong=new Set(),songs=new Set(),grounds=new Set(),known=name=>NAMES.includes(name)||wrong.add('no sound '+name);
  for(let s=-2;s<stops.at(-1)+12;s++){
    const x=center(s),beds=sounds.beds(s,x);
    let all=0;
    for(const [name,level] of Object.entries(beds)){
      known(name);all+=level;
      if(!(level>=0&&level<=1))wrong.add(name+' at '+s+': '+level);
    }
    if(all<.1)wrong.add('nothing is heard at '+s);
    sounds.voices(s).forEach(known);
    const ground=sounds.ground(s,x),space=sounds.space?.(s)??0;
    known('step-'+ground);grounds.add(ground);songs.add(sounds.song(s));
    if(!SONGS[sounds.song(s)])wrong.add('no song at '+s);
    if(!(space>=0&&space<=1))wrong.add('space at '+s+': '+space);
  }
  const types=tasks.map(o=>o.type);
  for(const [type,names] of Object.entries(sounds.cues)){
    if(!types.includes(type))wrong.add('no mission '+type);
    names.forEach(known);
  }
  return {wrong:[...wrong],songs:[...songs],grounds:[...grounds]};
}"""

# How loud the game is over some seconds: music and all the rest apart.
LISTEN = """async seconds => {
  const {engine}=audioTest,levels={};
  const taps=['musicBus','master'].map(name=>{
    const tap=engine.ctx.createAnalyser(),data=new Float32Array(tap.fftSize=8192);
    engine[name].connect(tap);
    return {name,tap,data,sum:0,n:0};
  });
  const out=engine.ctx.createAnalyser(),data=new Float32Array(out.fftSize=8192);
  engine.out.connect(out);
  let top=0;
  for(let t=0;t<seconds;t+=.17){
    await new Promise(done=>setTimeout(done,170));
    for(const o of taps){o.tap.getFloatTimeDomainData(o.data);for(const x of o.data){o.sum+=x*x;o.n++;}}
    out.getFloatTimeDomainData(data);
    for(const x of data)top=Math.max(top,Math.abs(x));
  }
  for(const o of taps){engine[o.name].disconnect(o.tap);levels[o.name]=Math.sqrt(o.sum/o.n);}
  engine.out.disconnect(out);
  return {music:levels.musicBus,place:levels.master,top,loops:[...audioTest.place.loops.keys()],kept:audioTest.bank.buffers.size};
}"""


def names_in_code(known):
    """Every sound named in the missions has a recipe."""
    wrong = []
    for path in [*root.glob('trail-0*/js/*.js'), root / 'mountain/three/trail.js', root / 'mountain/three/field.js']:
        text = path.read_text()
        for call in re.findall(r"\b(?:sound|sound\.hold|changed|next)\((?:[^()';]*,)?'([a-z-]+)'", text):
            if call not in known:
                wrong.append(f'{path.relative_to(root)}: {call}')
        if re.search(r'\bf\.tone\(', text):
            wrong.append(f'{path.relative_to(root)}: f.tone')
    return wrong


def game(browser):
    page = browser.new_page(viewport={'width': 900, 'height': 500})
    page.set_default_timeout(15000)
    errors = errors_of(page)

    def expose(route):
        response = route.fetch()
        route.fulfill(response=response, body=response.text().rstrip()[:-1] + 'window.audioTest=audio;}')

    page.route('**/three/trail.js', expose)
    page.goto(base + 'trail-01/?quality=cpu')
    page.wait_for_function('!!window.audioTest')
    assert not page.evaluate('!!audioTest.engine.ready'), 'sound before the first touch'
    # Everything is made while the start card is open. Its button starts the music at once.
    page.wait_for_function('audioTest.band.needs.length&&audioTest.bank.ready(audioTest.band.needs)&&!audioTest.bank.queue.length', timeout=40000)
    begin(page)
    page.wait_for_function('audioTest.engine.ready')
    page.wait_for_function('audioTest.band.playing&&audioTest.place.loops.size', timeout=1500)
    page.wait_for_timeout(1000)
    heard = page.evaluate(LISTEN, 5)
    print(heard)
    assert heard['music'] > .008 and heard['place'] > .004, heard
    assert heard['top'] < .95, heard
    page.click('#sound')
    page.wait_for_timeout(700)
    quiet = page.evaluate(LISTEN, 1)
    assert quiet['top'] < .001, quiet
    page.click('#sound')
    page.wait_for_timeout(700)
    assert page.evaluate(LISTEN, 2)['top'] > .01
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    parts = sys.argv[1:] or ['make', 'places', 'game']
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        page = browser.new_page()
        errors = errors_of(page)
        page.goto(base + 'README.md')
        if 'make' in parts:
            made = page.evaluate(MAKE)
            print(made['sounds'], 'sounds,', made['songs'], 'songs')
            assert not made['wrong'], '\n'.join(made['wrong'])
        if 'places' in parts:
            known = page.evaluate("import('/mountain/js/audio/synth/recipes.js').then(m=>m.NAMES)")
            wrong = names_in_code(known)
            for trail in trails:
                place = page.evaluate(PLACES, trail)
                print(trail, place['songs'], place['grounds'])
                wrong += [f'{trail}: {text}' for text in place['wrong']]
            assert not wrong, '\n'.join(wrong)
        assert not errors, errors
        page.close()
        if 'game' in parts:
            game(browser)
        browser.close()
    print('Sounds OK')
