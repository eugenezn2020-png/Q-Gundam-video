"""Render signed-off stage-six shots, then mux the unchanged animatic sound."""
import argparse
from finish import film,init,work,shot,starts,run,json,shutil,sync_playwright,track,rewind,time,out,takes
def stamp(s,log):
    import hashlib
    used=[log[n-1] for n in sorted(dependencies(s))]
    return hashlib.sha256(json.dumps(used,sort_keys=True).encode()).hexdigest()
def dependencies(s):
    shots={s}
    if s>=23:shots.update((23,24))
    if s==28:
        shots.add(1)
        shots.update(sum(i>=start for start in starts) for i in rewind)
    return shots

def render(follow,only,resume=False):
    # Invalidate the freeze, the workshop and the replay when their source changes.
    if only:
        only={s for s in range(1,29) if dependencies(s).intersection(only)}

    film.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as p:
        page=init(p)
        for s in range(1,29):
            if only and s not in only:continue
            while True:
                try:log=json.loads(takes.read_text(encoding='utf8'))
                except ValueError:log=[]
                n=24 if s==23 else s
                if len(log)>=n and log[n-1].get('final'):break
                if not follow:raise ValueError(f'S{n} still in review')
                time.sleep(1.3)
            meta=work/f's{s:02}.json'
            key=stamp(s,log)
            if not only and resume and meta.exists() and json.loads(meta.read_text(encoding='utf8'))['key']==key:
                if all((film/f'{i:04}.png').exists() for i in range(-17 if s==1 else starts[s-1],starts[s])):continue
            data={}
            start=time.time()
            frames=range(starts[s-1],starts[s])
            if s==1:frames=[*range(-17,0),*frames]
            for i in frames:
                dst=film/f'{i:04}.png'
                if s==24:
                    shutil.copyfile(film/'1199.png',dst)
                else:
                    pixels,r=shot(page,i,log,None,True)
                    dst.write_bytes(pixels);data[str(i)]=r
                if i%24==0:print(s,i,round(time.time()-start,2),flush=True)
            meta.write_text(json.dumps(dict(key=key,frames=data),ensure_ascii=False),encoding='utf8')
            print(f'S{s:02} done {time.time()-start:.1f}s',flush=True)
def encode():
    out.mkdir(exist_ok=True,parents=True)
    m=out/'01-stage6.mp4'
    run(['-framerate',30,'-start_number',0,'-i',film/'%04d.png','-i',track,'-map','0:v','-map','1:a','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf',16,'-preset','medium','-threads',8,'-c:a','aac','-b:a','192k','-t',50,'-movflags','+faststart',m])
    run(['-i',m,'-vf','select=not(mod(n\\,15)),scale=288:162:flags=lanczos,tile=10x10:padding=2:color=0x101721','-frames:v',1,'-q:v',2,out/'contact.jpg'])
    decoded=work/'decoded';decoded.mkdir(exist_ok=True)
    run(['-i',m,'-an','-vf','scale=360:202:flags=lanczos','-start_number',0,decoded/'%04d.png'])
    assert len(list(decoded.glob('*.png')))==1500
    print(m,m.stat().st_size,flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--follow',action='store_true')
    parser.add_argument('--resume',action='store_true',help='Reuse complete unchanged takes only when no renderer code changed.')
    parser.add_argument('--only',type=int,nargs='+')
    parser.add_argument('--encode',action='store_true')
    args=parser.parse_args()
    if not args.encode:render(args.follow,args.only,args.resume)
    if not args.only:encode()