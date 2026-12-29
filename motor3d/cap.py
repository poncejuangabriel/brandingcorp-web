import sys,subprocess,os,time
from playwright.sync_api import sync_playwright
def run(a,b,out=None,ts=None):
    with sync_playwright() as P:
        br=P.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=br.new_page(viewport=dict(width=1080,height=1920));pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:print(m.text[:200]) if m.type=='error' else 0)
        pg.goto('file://'+os.path.abspath('p.html'));pg.wait_for_function('window.ok',timeout=60000)
        if ts:
            for t in ts:
                q=time.time();pg.evaluate(f"render({t})");pg.screenshot(path=f"s_{t:05.2f}.jpg",type='jpeg',quality=85,timeout=90000);print(t,round(time.time()-q,2))
            return
        ff=subprocess.Popen(f"ffmpeg -y -loglevel error -f image2pipe -framerate 30 -c:v mjpeg -i - -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -r 30 tmp_{out}".split(),stdin=subprocess.PIPE)
        for f in range(a,b): pg.evaluate(f"render({f/30})");ff.stdin.write(pg.screenshot(type='jpeg',quality=92,timeout=90000))
        ff.stdin.close();assert ff.wait()==0;os.rename('tmp_'+out,out)
if sys.argv[1]=='s': run(0,0,ts=[float(x) for x in sys.argv[2:]])
else: run(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3])
