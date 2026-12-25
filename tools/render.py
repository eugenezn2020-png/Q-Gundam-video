"""Headless offline still capture. No network requests leave Playwright."""
import base64, time, json, argparse, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
def capture(cases, boards=False, inspect=None):
    subprocess.run(['node', 'node_modules/typescript/bin/tsc'],check=True,cwd=ROOT)
    with sync_playwright() as driver:
        browser=driver.chromium.launch(headless=True, args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
        page=browser.new_page()
        errors=[]
        def fail(msg):
            errors.append(str(msg))
            print(str(msg)[:2500],flush=True)
        page.on('pageerror',fail)
        page.on('console',lambda msg:fail(msg.text) if msg.type=='error' else print(msg.text[:500],flush=True))
        def serve(route):
            key=route.request.url.removeprefix('http://rig.local/').split('?')[0]
            f=(ROOT/(key or 'index.html')).resolve()
            if ROOT not in f.parents or not f.is_file(): return route.abort()
            mime={'.js':'text/javascript','.html':'text/html','.woff':'font/woff','.json':'application/json','.png':'image/png'}
            route.fulfill(path=f,content_type=mime.get(f.suffix,'application/octet-stream'))
        page.route('**/*', serve)
        page.goto('http://rig.local/')
        if errors:raise RuntimeError('startup failed')
        page.wait_for_function('window.boot===true', timeout=8000)
        for name, opts in cases.items():
            t=time.time()
            data=page.evaluate('(opts)=>window.render(opts)',opts)
            if errors:raise RuntimeError('WebGL error')
            if inspect:inspect(page,name,opts)
            target=(ROOT/name).resolve()
            if ROOT not in target.parents or target.suffix.lower()!='.png':
                raise ValueError('Expected a PNG path within the project')
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(base64.b64decode(data.split(',')[1]))
            print(name,round(time.time()-t,2),flush=True)
        if boards:
            result=page.evaluate("async()=> (await import('/.work/build/sheets.js')).comparisons()")
            for name,value in result.items():
                target=ROOT/'out'/'rig'/(name+'.png')
                target.write_bytes(base64.b64decode(value.split(',')[1]))
                print('sheet',name,flush=True)
        if errors:raise RuntimeError('Capture failed')
        browser.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--stdin',action='store_true',help='Render a JSON dictionary of custom filenames and camera settings')
    parser.add_argument('--boards',action='store_true',help='Only refresh the sheets, reusing the individual stills')
    options=parser.parse_args()
    if options.stdin:
        capture(json.loads(sys.stdin.read()))
    else:
        listing=json.loads((ROOT/'tools/stills.json').read_text(encoding='utf-8-sig'))
        capture({} if options.boards else {'out/rig/stills/'+k+'.png':v for k,v in listing.items()},True)
