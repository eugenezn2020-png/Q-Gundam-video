"""Pack a reproducible project without caches, local service data or continuation files."""
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
parts=['index.html','palette.json','tsconfig.json','package.json','package-lock.json',
       'src/*.ts','tools/*.py','tools/*.json','assets/fonts/*','audio/stems/forest/*.wav',
       'audio/source/forest/score.wav','out/sound-v2/01-mix.wav','out/animation/01-stage6.mp4',
       'out/lineup.png','out/gmini_contact.jpg','out/gmini_seam.jpg','out/gmini_checks.json']
def pack():
    target=ROOT/'out/gmini_source.zip'
    readme=(ROOT/'README.md').read_text(encoding='utf8').split('## 第 7 阶段配乐修订 02')[0]
    readme+='\n本包保留复渲用的第 6 阶段画面、声音对照和原始分轨。成片、双遍视频和海报通过上面的命令生成。\n'
    with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=3) as z:
        z.writestr('README.md',readme)
        for part in parts:
            paths=sorted(p for p in ROOT.glob(part) if p.is_file())
            assert paths,part
            for p in paths:
                kind=ZIP_STORED if p.suffix in ('.mp4','.jpg','.png','.woff') else ZIP_DEFLATED
                z.write(p,p.relative_to(ROOT).as_posix(),compress_type=kind)
    with ZipFile(target) as z:
        assert z.testzip() is None
        print('Source files',len(z.namelist()),'bytes',target.stat().st_size)
if __name__=='__main__':pack()
