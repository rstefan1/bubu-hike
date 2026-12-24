"""Checks the automatic graphics level. Start serve.py and install Playwright + Chromium."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv('HIKE_URL', 'http://127.0.0.1:8000/')

SCRIPT = """async () => {
  const {FrameMonitor,range,steps,pixelRatio,weak} = await import('/mountain/three/shared/quality.js');
  // Feed seconds of steady frame rates and list every level reached.
  function play(levels, phases){
    const monitor=new FrameMonitor(levels),path=[levels.start];
    let index=levels.start,time=0,changed=0;
    for(const [fps,seconds] of phases)for(let i=0;i<fps*seconds;i++){
      time+=1/fps;
      const next=monitor.sample(1/fps,index);
      if(next!==index){index=next;path.push(index);changed=time;}
    }
    return {path,changed};
  }
  const laptop={gpu:true,economy:false,small:false};
  const auto=range(laptop),high=range({...laptop,high:true});
  // Too slow for the richest level only, for ten minutes.
  function unstable(){
    const monitor=new FrameMonitor(auto);
    let index=auto.start,changes=0;
    for(let time=0;time<600;){
      const dt=index===5?1/20:1/60,next=monitor.sample(dt,index);
      time+=dt;
      if(next!==index){index=next;changes++;}
    }
    return changes;
  }
  const size=(step,w,h)=>Math.round(w*pixelRatio(steps[step],w,h,1));
  return {
    auto,high,
    crawl:play(auto,[[8,120]]),
    highCrawl:play(high,[[8,120]]),
    hiccup:play(auto,[[60,10],[10,1],[60,10]]),
    back40:play(auto,[[12,20],[40,90]]),
    steady30:play(auto,[[30,120]]),
    cpu:play(range({gpu:false,economy:true}),[[8,60]]),
    phone:play(range({...laptop,small:true}),[[8,60]]),
    unstable:unstable(),
    widths:[3,4,5].map(step=>size(step,1920,1080)),
    weak:[weak({hardwareConcurrency:8}),weak({hardwareConcurrency:4}),weak({deviceMemory:2})],
    rich:steps.map(step=>!!step.rich)
  };
}"""


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        page = browser.new_page()
        page.goto(url + 'README.md')
        r = page.evaluate(SCRIPT)
        browser.close()
    print(r)
    assert r['crawl']['path'] == [5, 4, 3]
    assert r['highCrawl']['path'] == [5, 4] and r['rich'][4]
    assert r['hiccup']['path'] == [5]
    assert r['back40']['path'] == [5, 4, 3, 4, 5]
    assert r['steady30']['path'] == [5]
    assert r['cpu']['path'] == [2, 1, 0]
    assert r['phone']['path'] == [4, 3, 2, 1, 0]
    assert r['unstable'] <= 11
    assert r['widths'][0] >= 1060 and r['widths'][2] == 1920
    assert r['weak'] == [False, True, True]
    print('Graphics levels OK')
