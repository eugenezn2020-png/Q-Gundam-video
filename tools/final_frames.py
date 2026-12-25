"""Native stage-eight WebGL frames. No external asset or network dependencies."""
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit
from pathlib import Path
import argparse, hashlib, json, re, secrets, shutil, subprocess, time
from PIL import Image
from playwright.sync_api import sync_playwright
from finish import ROOT,takes,starts,rewind,options,rel

WORK=ROOT/'.work/finish8'
FILM=WORK/'frames'
SETUP=dict(w=1920,h=1080,ss=1.25,res=2048,samples=32,canvas=True)
def frame_path(i):return FILM/f'{i:04}.png'
def png(i,rgba):
    im=Image.frombytes('RGBA',(1920,1080),rgba).convert('RGB')
    tmp=frame_path(i).with_suffix('.part')
    im.save(tmp,format='PNG',compress_level=1)
    tmp.replace(frame_path(i))

class Local(BaseHTTPRequestHandler):
    """Loopback-only frame transfer avoids base64 encoding every pixel twice."""
    def log_message(self,*args):pass
    def do_GET(self):
        path=urlsplit(self.path).path.strip('/') or 'index.html'
        file=(ROOT/path).resolve()
        if ROOT not in file.parents or not file.is_file() or not (
              path in ('index.html','palette.json') or
              path.startswith(('.work/build/','assets/fonts/','node_modules/three/','.work/finish8/frames/'))):
            return self.send_error(404)
        payload=file.read_bytes()
        self.send_response(200)
        types={'.html':'text/html','.woff':'font/woff','.js':'application/javascript','.png':'image/png','.json':'application/json'}
        self.send_header('Content-Type',types.get(file.suffix,'application/octet-stream'))
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    def do_POST(self):
        m=re.fullmatch('/'+self.server.key+r'/(-?\d+)',self.path)
        if not m or int(m[1]) not in self.server.allow or int(self.headers.get('Content-Length',0))!=1920*1080*4:
            return self.send_error(403)
        raw=self.rfile.read(1920*1080*4)
        i=int(m[1])
        self.server.pending[i]=self.server.pool.submit(png,i,raw)
        self.send_response(204)
        self.end_headers()

def settings(i,log):
    cfg=dict(**SETUP,board=i,take=options(i,log),freeze='/'+rel(frame_path(1199)))
    if i>=1444:
        n=rewind[i-1444] if i<1483 else i-1500
        cfg.update(position=max(0,(1483-i)/39),replay='/'+rel(frame_path(n)))
    return cfg

CAPTURE="""async ({frames,base})=>{
    const rows={}, queue=[]
    for(const o of frames) {
        const canvas=await window.render(o)
        const pixels=canvas.getContext('2d').getImageData(0,0,o.w,o.h).data
        rows[o.board]=window.frameData
        queue.push(fetch(base+o.board,{method:'POST',body:pixels}).then(r=>{if(!r.ok)throw Error(r.status)}))
        if(queue.length>1)await queue.shift()
    }
    await Promise.all(queue)
    return rows
}"""

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--fresh',action='store_true')
    parser.add_argument('--shots',nargs='+',type=int,choices=range(1,29))
    args=parser.parse_args()
    FILM.mkdir(exist_ok=True,parents=True)
    subprocess.run(['node','node_modules/typescript/bin/tsc'],cwd=ROOT,check=True)
    log=json.loads(takes.read_text(encoding='utf8'))
    assert len(log)==28 and all(sh.get('final') for sh in log)
    h=hashlib.sha256(json.dumps(SETUP).encode())
    for file in [takes,ROOT/'palette.json',*sorted((ROOT/'src').glob('*.ts'))]:
        h.update(file.read_bytes())
    sig=h.hexdigest()
    begin=time.monotonic()
    with ThreadPoolExecutor(3) as pool, ThreadingHTTPServer(('127.0.0.1',0),Local) as srv, sync_playwright() as pw:
        srv.pool=pool
        srv.key=secrets.token_hex(18)
        srv.pending={}
        srv.allow=set()
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
        page=browser.new_page()
        page.on('pageerror',lambda e:print('PAGE:',str(e)[:300]))
        page.on('console',lambda e:print('LOG:',e.text[:300]) if e.type=='error' else None)
        page.goto(f'http://127.0.0.1:{srv.server_port}/?offline-render')
        page.wait_for_function('window.boot===true')
        print('Device:',page.evaluate("""()=>{let gl=document.createElement('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
        for s in (args.shots or range(1,29)):
            meta=WORK/f's{s:02}.json'
            original=list(range(-17 if s==1 else starts[s-1],starts[s]))
            if not args.fresh and meta.exists() and json.loads(meta.read_text(encoding='utf8'))['key']==sig and all(frame_path(i).is_file() for i in original):
                continue
            start=time.monotonic()
            rows={}
            # Clay is animated on twos. In the freeze all 30 frames use a single finished plate.
            renders=[i for i in original if s!=24 and not (130<i<180 and i%2)]
            for ix in range(0,len(renders),10):
                batch=renders[ix:ix+10]
                srv.allow=set(batch)
                values=page.evaluate(CAPTURE,dict(frames=[settings(i,log) for i in batch],base='/'+srv.key+'/'))
                for i in batch:srv.pending.pop(i).result()
                rows.update(values)
                print(s,batch[-1],round(time.monotonic()-begin,1),flush=True)
            for i in original:
                if str(i) in rows:continue
                source=1199 if s==24 else i-1
                shutil.copyfile(frame_path(source),frame_path(i))
                if s!=24:rows[str(i)]=dict(rows[str(i-1)],f=i)
            meta.write_text(json.dumps(dict(key=sig,frames=rows),ensure_ascii=False),encoding='utf8')
            print(f'S{s:02} complete {time.monotonic()-start:.1f}s',flush=True)
        browser.close()
        srv.shutdown()
    print(f'Render completed in {time.monotonic()-begin:.1f}s')
if __name__=='__main__':main()
