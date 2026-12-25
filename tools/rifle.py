"""Render the prop by itself and in three poses from the stage-two test."""
import json
import subprocess
from render import ROOT, capture

out=ROOT/'out'/'rig'/'rifle'
if __name__=='__main__':
    capture(json.loads((ROOT/'tools'/'rifle.json').read_text(encoding='utf-8-sig')))
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y',
        '-i',out/'beauty.png','-i',out/'back.png','-i',out/'reach.png','-i',out/'aim.png',
        '-filter_complex','[1][2][3]hstack=inputs=3,drawbox=x=717:y=0:w=6:h=ih:c=0xfffdf7:t=fill,drawbox=x=1437:y=0:w=6:h=ih:c=0xfffdf7:t=fill[poses];[0][poses]vstack,drawbox=x=0:y=1037:w=iw:h=6:c=0xfffdf7:t=fill',
        '-frames:v','1',out/'01-rifle.png'],check=True)
