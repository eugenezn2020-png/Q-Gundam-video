"""Stage 6 review console and frame rendering. Use screening.py for all approved takes."""
import sys,json,io,subprocess,base64,shutil,traceback,time
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
from boards import ROOT,starts,run,board,rel
work=ROOT/'.work/finish'
out=ROOT/'out/animation'
prior=ROOT/'.work/boards-v5/hd'
track=ROOT/'archive/animatic-v5/track.wav'
takes=ROOT/'tools/takes.json'
shots=[
 [3,16,36,49],[68,78,89,105],[129,146,156,170],[190,204,216,231],
 [249,267,281,290],[312,324,339,351],[374,388,398,415],[434,456,479,496],
 [507,518,530,544],[564,592,606,613],[620,641,663,669],[680,707,722,740],
 [753,764,778,790],[797,817,831,841],[855,874,885,897],[902,909,918,927],
 [935,950,968,981],[995,1006,1016,1024],[1031,1044,1051,1059],[1061+2,1070,1082,1087],
 [1091,1109,1129,1139],[1143,1155,1163,1169],[1175,1184,1186,1199],[1200,1210,1220,1229],
 [1233,1251,1269,1287],[1298,1318,1336,1346],[1354,1365,1380,1404],[1419,1435,1466,1496]]
film=work/'frames'
reviews=out/'review'
rewind=[*range(1199,1184,-2),*range(896,883,-2),*range(673,666,-1),
        *range(539,522,-3),*range(349,332,-3),99,97,95,93,91]
def options(i,log,level=None):
    i=max(i,0)
    j=next(n for n,x in enumerate(starts[1:]) if x>i)
    data=log[j] if j<len(log) else {}
    entries=data.get('passes',[])
    lines=entries[:level]
    tracks=[item for row in lines for item in row['tracks']]
    if i==1199 and len(log)>23:
        for row in log[23]['passes'][:level if level is not None and len(log)==24 else None]:
            tracks.extend(row['tracks'])
    return {'tracks':tracks,'pass':len(lines),'start':starts[j],'end':starts[j+1]}
def init(p):
    subprocess.run(['node','node_modules/typescript/bin/tsc'],check=True,cwd=ROOT)
    browser=p.chromium.launch(headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
    page=browser.new_page()
    def serve(route):
        key=route.request.url.removeprefix('http://rig.local/').split('?')[0]
        f=(ROOT/(key or 'index.html')).resolve()
        if ROOT not in f.parents or not f.is_file():return route.abort()
        mime={'.js':'text/javascript','.html':'text/html','.woff':'font/woff','.json':'application/json','.png':'image/png'}
        route.fulfill(path=f,content_type=mime.get(f.suffix,'application/octet-stream'))
    page.route('**/*',serve)
    page.on('pageerror',lambda e: print(str(e)[:1200]))
    page.on('console',lambda e: print(e.text[:1000]) if e.type=='error' else None)
    page.goto('http://rig.local/');page.wait_for_function('window.boot===true')
    return page
def shot(page,i,log,level=None,quality=False):
    base=film if quality or (i>=1230 and (film/"1199.png").exists()) else prior
    opts=dict(board=i,take=options(i,log,level),w=1280 if quality else 512,h=720 if quality else 288,ss=1.25 if quality else 1.16,res=1664 if quality else 960,samples=28 if quality else 13)
    opts['freeze']='/'+rel(base/'1199.png')
    if i>=1444:
        opts['position']=max(0,(1483-i)/39)
        n=rewind[i-1444] if i<1483 else i-1500
        path=base/f'{n:04}.png'
        if base==prior and n<0:
            path=work/f'{n:04}.png'
            if not path.exists():path.write_bytes(shot(page,n,log,None,False)[0])
        opts['replay']='/'+rel(path)
    data,info=page.evaluate('async o=>[await window.render(o),window.frameData]',opts)
    return base64.b64decode(data.split(',')[1]),info

def review(page,log):
    def display():
        s=len(log)
        j=s-1; k=len(log[j]['passes'])
        stills=shots[j]
        tiles=[]
        path=reviews/f'S{s:02}'
        path.mkdir(parents=True,exist_ok=True)
        for i in stills:
            if k==0:
                if s==24:
                    data=shot(page,1199,log)[0]
                else:data=(prior/f'{i:04}.png').read_bytes()
            else:
                data=shot(page,1199 if s==24 else i,log)[0]
            im=Image.open(io.BytesIO(data)).convert('RGB')
            im.thumbnail((512,288),Image.Resampling.LANCZOS)
            tiles.append(im)
        for w,fn in [(512,path/f'pass{k}.jpg'),(222,work/'now.jpg')]:
            h=round(w*9/16)
            row=Image.new('RGB',(4*w,h))
            for n,im in enumerate(tiles):
                row.paste(im.resize((w,h),Image.Resampling.LANCZOS),(n*w,0))
                ImageDraw.Draw(row).text((n*w+3,2),str(stills[n]),fill='white',stroke_width=1,stroke_fill='black')
            row.save(fn,quality=94)
        print('READY',s,k,flush=True)
    if not log or log[-1].get('final'):
        if len(log)==28:return
        log.append({'passes':[]})
    display()
    for line in sys.stdin:
        try:
            if line.strip()=='end':break
            if line.strip()=='show':display();continue
            scores,note,edits=json.loads(line)
            entry=log[-1]
            assert len(scores)==11 and len(note.split('，'))>=3
            if edits:
                tracks=[]
                for item in edits.split(';'):
                    name,*nums=item.split()
                    assert len(nums) in [1,4],item
                    tracks.append([name,*map(float,nums)])
                entry['passes'].append(dict(scores=scores,note=note,tracks=tracks))
            else:
                assert len(entry['passes'])>=3 and min(map(int,scores))>=8
                entry['final']=dict(scores=scores,note=note)
                if len(log)<28:log.append({'passes':[]})
            takes.write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf8')
            if log[-1].get('final'):print('COMPLETE');break
            display()
        except Exception:traceback.print_exc()
if __name__=='__main__':
    work.mkdir(exist_ok=True,parents=True)
    log=json.loads(takes.read_text(encoding='utf8')) if takes.exists() else []
    with sync_playwright() as p:
        page=init(p)
        review(page,log)
