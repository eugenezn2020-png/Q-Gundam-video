"""Stage 3 stills. Run from the project root with Python -X utf8 tools/worlds.py."""
from zipfile import ZipFile
from pathlib import Path
import argparse,json
from PIL import Image,ImageChops,ImageDraw,ImageFont
from render import capture,ROOT

names=['01-ruins','02-tokyo','03-clay','04-battle','05-bricks','06-lagoon','07-pencil']
dest=ROOT/'out/worlds'
work=ROOT/'.work/worlds'

def image(path):
    with Image.open(path) as im:return im.convert('RGB')

def sheet():
    pics=[image(dest/(name+'.png')) for name in names]
    assert all(i.size==(1920,1080) for i in pics)
    wall=Image.new('RGB',(1932,2736),'#111b28')
    wall.paste(pics[0],(6,6))
    for i,im in enumerate(pics[1:]):
        wall.paste(im.resize((956,538),Image.Resampling.LANCZOS),(6+964*(i%2),1094+546*(i//2)))
    wall.save(ROOT/'out/lineup.png')
    wall.resize((1072,1518),Image.Resampling.LANCZOS).save(dest/'overview.jpg',quality=94,subsampling=0)

    with ZipFile(ROOT/'out/01-worlds.zip','w') as z:
        for p in [ROOT/'out/lineup.png',*(dest/(name+'.png') for name in names)]:
            z.write(p,p.name)

def compare():
    """Identically framed crops of the first and revised renders for S03 to S06."""
    prev=ROOT/'archive/worlds-v1/worlds'
    board=Image.new('RGB',(2424,4*956+8),'#12202a')
    draw=ImageDraw.Draw(board)
    face=ImageFont.truetype(str(ROOT/'assets/fonts/NotoSansSC-700.woff'),37)
    labels=['黏土村','中世纪战场','积木城','水下街']
    for j,title in enumerate(labels):
        top=j*956
        x=[195,212,182,210][j]
        for i,folder in enumerate([prev,dest]):
            name=names[j+2]+'.png'
            shot=image(folder/name)
            assert shot.size==(1920,1080)
            tile=shot.crop((x,0,x+1500,1080)).resize((1200,864),Image.Resampling.LANCZOS)
            left=8+1208*i
            board.paste(tile,(left,top+92))
            draw.text((left+23,top+45),f'0{j+3}   {title}',font=face,fill='#f6f4ee',anchor='lm')
            draw.text((left+1177,top+45),['修改前','修改后'][i],font=face,
                      fill=['#a6bac8','#85eddb'][i],anchor='rm')
    folder=dest/'review'
    folder.mkdir(exist_ok=True)
    board.save(folder/'costumes.png')
    board.resize((1212,1916),Image.Resampling.LANCZOS).save(folder/'costumes.jpg',quality=95,subsampling=0)

def relative(path):return path.relative_to(ROOT).as_posix()

def report(page,name,settings):
    info=page.evaluate('window.frameData')
    p=ROOT/name
    samples[relative(p)]=info
    assert len(info['layers'])==4 and all(info['layers']),info
    # Measured against y=0, before local stone or paper surface variation.
    wheels=[v for foot in info['feet'] for v in foot]
    assert len(wheels)==6 and abs(min(v[1] for v in wheels)-1.012)<.006,info
    assert all(abs(coord)<.98 for v in wheels for coord in v[-2:]),info
    assert all(abs(x)<.93 for x in info['sprite'][-2:]),info

def proof(label,repeat):
    folder=work/label
    test={}
    for i in range(1,8):
        for k in [-2,0,2]:
            test[relative(folder/f'{i}-{k}.png')]=dict(world=i,phase=k,w=480,h=270,ss=1.5,res=1152,samples=22)
    if repeat:
        for i in range(7,0,-1):
            test[relative(folder/f'{i}-back.png')]=dict(world=i,phase=0,w=480,h=270,ss=1.5,res=1152,samples=22)
        test[relative(folder/'3-hold.png')]=dict(world=3,phase=1,w=480,h=270,ss=1.5,res=1152,samples=22)
    capture(test,inspect=report)
    (folder/'poses.json').write_text(json.dumps(samples,indent=1))
    for a,b in [(1,4),(5,7)]:
        table=Image.new('RGB',(1092,207*(b-a+1)),'#142033')
        for i in range(a,b+1):
            for j,f in enumerate([-2,0,2]):
                im=image(folder/f'{i}-{f}.png').resize((360,203),Image.Resampling.LANCZOS)
                table.paste(im,(364*j,(i-a)*207))
        table.save(folder/f'sheet{a}.png')
    if repeat:
        for i in range(1,8):
            diff=ImageChops.difference(image(folder/f'{i}-0.png'),image(folder/f'{i}-back.png'))
            assert not diff.getbbox(),(i,diff.getbbox())
        assert not ImageChops.difference(image(folder/'3-0.png'),image(folder/'3-hold.png')).getbbox()
        print('Reverse-order RGB samples match in all seven worlds. Clay hold OK.')

def render(ids):
    dest.mkdir(parents=True,exist_ok=True)
    cases={relative(dest/(names[i-1]+'.png')):dict(world=i,w=1920,h=1080,ss=1.75,samples=96,res=2560) for i in ids}
    capture(cases,inspect=report)
    meta=dest/'geometry.json'
    old=json.loads(meta.read_text()) if meta.exists() else {}
    meta.write_text(json.dumps({**old,**samples},indent=2))
    if all((dest/(name+'.png')).is_file() for name in names):sheet()

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--proof',metavar='LABEL',type=str,help='Subfolder for the contact and replay checks')
    p.add_argument('--repeat',action='store_true')
    p.add_argument('--only',type=int,choices=range(1,8),nargs='+')
    p.add_argument('--compare',action='store_true',help='Compare S03–S06 against archive/worlds-v1')
    p.add_argument('--sheet',action='store_true')
    args=p.parse_args()
    samples={}
    if args.proof:
        if not args.proof.replace('-','').isalnum():p.error('Use a single alphanumeric proof label')
        proof(args.proof,args.repeat)
    elif args.compare:compare()
    elif args.sheet:sheet()
    else:render(args.only or range(1,8))
