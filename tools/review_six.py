"""Stage 6 screening checks, contact strips and review notes."""
import sys,json
from finish import ROOT,film,track,work,out,reviews,takes,shots,starts,run,board
import check_boards as cb
import numpy as np
from PIL import Image
cb.folder=work
cb.out=out
cb.movie=out/'01-stage6.mp4'

def verify():
    metadata={}
    for s in range(1,29):
        meta=json.loads((work/f's{s:02}.json').read_text(encoding='utf8'))
        metadata.update({f'{int(f):04}':v for f,v in meta['frames'].items()})
    for label in ('eyes','tips'):
        values=np.array([metadata[f'{f:04}'][label] for f in range(632,662)])
        assert np.allclose(values,values[0]),label
        print('Hold range',label,np.ptp(values,axis=0))
    cb.verify((1280,720),metadata,film,track)
    if '--play' in sys.argv:
        cb.double_preview()
        cb.playback()


beats=[36,88,154,216,281,325,391,456,535,608,663,722,765,831,881,909,967,1016,1048,1075,1136,1161,1185,1216,1258,1324,1367,1435]
def motion():
    d=work/'decoded'
    for j,peak in enumerate(beats):
        first=max(starts[j],min(starts[j+1]-8,peak-3))
        target=reviews/f'S{j+1:02}'
        target.mkdir(parents=True,exist_ok=True)
        board(d,range(first,first+8),4,360,target/'motion.jpg')
    for start in range(0,28,7):
        board(d,[i for j in range(start,start+7) for i in range(beats[j]-2,beats[j]+3)],5,185,work/f'group{start}.jpg')
    board(d,[*range(1492,1500),*range(8)],4,360,out/'seam.jpg')
    board(d,[1014,1039,1064,1067,1083,1087,1091,1109,1118,1133,1139,1155,1184,1186,1199],3,360,out/'action.jpg')
    # Comparison uses matched frames and a single scale for both cuts.
    older=out.parent/'animatic-v5'/'01-animatic.mp4'
    if older.exists():
        pick='+'.join(f'eq(n,{f})' for f in [36,154,324,391,530,641,968,1075,1184,1365])
        comp=f"select='{pick}',scale=640:360:flags=lanczos"
        run(['-i',older,'-i',cb.movie,'-filter_complex',f'[0:v]{comp}[a];[1:v]{comp}[b];[a][b]hstack=inputs=2,tile=1x10:padding=4:color=0x152438','-frames:v','1','-q:v','2',out/'compare.jpg'])


names=dict(zip(
    'A B blink bloom dof earA earB earTilt fill flutter grain gx gy high hop key kick larm lcap lelbow lroll lswing lwrist mote nod orbit petX pupil rarm rcap relbow rim road roll rroll rswing rwrist span squash steam tilt turn w warm wave x y'.split(),
    '左翼 右翼 眨眼 辉光 背景虚化 左耳 右耳 精灵侧倾 天光 翼尖颤动 颗粒 横向视线 纵向视线 俯仰机位 精灵起落 主光 轮下火星 左上臂 左肩甲 左肘 左腕侧转 左臂外摆 左腕 浮尘 低头 环绕机位 精灵横移 瞳孔 右上臂 右肩甲 右肘 轮廓光 滑行距离 画面倾角 右腕侧转 右臂外摆 右腕 取景宽度 精灵压缩 喷口余焰 歪头 转头 双翼 暖色 小爪 左右取景 上下取景'.split()))
def adjustment(row):
    seen={}
    for k,v,*timing in row['tracks']:
        seen.setdefault(k,[]).append(f'{v:+g}')
    def value(vs):
        return '/'.join(vs) if len(vs)<=2 else f'{len(vs)} 拍'
    return '、'.join(names[k]+value(v) for k,v in seen.items())
def logbook():
    data=json.loads(takes.read_text(encoding='utf8'))
    checks=json.loads((work/'check.json').read_text(encoding='utf8'))
    playback=json.loads((work/'playback.json').read_text(encoding='utf8')) if (work/'playback.json').exists() else None
    assert len(data)==28
    docs=ROOT/'docs'
    titles=[s.split('|')[4].strip() for s in (docs/'shotlist.md').read_text(encoding='utf8').splitlines() if s.startswith('| S')]
    assert len(titles)==28
    heading='## 第 6 阶段 · 正式动画、润色与精修'
    body=[heading,'',
          '[完整 50 秒](../out/animation/01-stage6.mp4) · [每半秒抽帧](../out/animation/contact.jpg) · [同帧对照，左侧为第五次试剪](../out/animation/compare.jpg) · [电影感](../out/animation/cinema.mp4) · [六次退格](../out/animation/delete.jpg) · [片尾接开头](../out/animation/loop.mp4)','',
          '保留第五次试剪的 28 镜、中文提示词、剪辑点和临时音效。每轮比较同镜的四个姿势，表内先写本轮观察与自评，再列下一轮的修改。末行是内部复评，等待用户审片。四帧图为工作分辨率，连续帧来自 720p 审片文件的 360 像素宽解码图。','',
          '十一项按十分制记录。镜头没有新表情时以保持上镜情绪为准，定格段的动势看冻结的姿态。S24 的修改作用于 F1199，前一镜末尾逐渐过渡到这个姿态。手机试拍用过上版底图，最后合成重新读取本轮的定格和倒带帧。','',
          '调整量均为相对原绑定的增量。关节按度、位置按场景厘米、光照按相对系数记录。同名多拍的时点和缓动区间见 [逐拍数据](../tools/takes.json) 和 [控制代码](../src/polish.ts)。正负号表示控制量的方向。','',
          '### 成片检查','',
          f'- 本阶段审片文件为 1280 × 720、30 fps、1500 帧，视频和临时声音均为 50 秒，共 {cb.movie.stat().st_size:,} 字节。音频维持第五次试剪的临时效果，尚未制作配乐和混音。',
          '- 七处生成各出现两帧故障。黏土段 F0130–0179 保持逐对相同。F0632–0661 的眼睛和两片翼尖坐标不动，爆炸继续。F1199 的完整合成画面复制至 F1200–1229，临时 WAV 和解码 AAC 在这一秒逐采样均为零。',
          '- 每次敲退格都有抬指和压键。F1064、1070、1075、1079、1083、1087 键帽分别下沉 0.61 cm，字在当帧消失。四次输入和 F1435–1439 触屏时，指尖至绑定目标的空间误差均小于 0.001 cm。',
          f'- [首尾连续帧](../out/animation/seam.jpg)显示滑行接续。在 160 × 90 灰度解码上，末帧到首帧平均绝对亮度差为 {checks["delta"][0]:.2f} / 255。用 360 像素宽解码图检查了强光挤眼、精灵进舱、退格和重播的可读性。未在实体手机上测试。']
    if playback:
        body.append(f'- 无头浏览器以 {playback["speed"]} 倍速播至 {playback["clock"]} 秒，报告 {playback["total"]} 帧、丢帧 {playback["dropped"]}。另核对了两遍拼接的 3000 帧和 100 秒时长。播放统计只说明这台机器的解码结果。')
    body+=['- 逐镜回看时发现从开场跳回手机后，外层角色仍被隐藏。已在重新进入正片渲染时显式恢复角色，复查跳帧、顺序渲染和导出片中的指尖落点。','']
    for j,entry in enumerate(data):
        tag=f'S{j+1:02}'
        rows=entry['passes']
        final=entry['final']
        assert len(rows)>=3 and min(map(int,final['scores']))>=8
        folder=f'../out/animation/review/{tag}'
        frames='、'.join(f'F{v:04}' for v in shots[j])
        body+=[f'### {tag}　{titles[j]}　F{starts[j]:04}–{starts[j+1]-1:04}','',
               f'{frames}　[查看动作连续帧]({folder}/motion.jpg)','',
               '| 四帧对照 | 参考一致 | 体积与影 | 眼与翼表情 | 静音笑点 | 构图 | 尺度 | 景深 | 光影 | 精致度 | 手机可读 | 动势 | 观察 | 本轮修改 |',
               '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
        for i,row in enumerate([*rows,final]):
            assert (reviews/tag/f'pass{i}.jpg').exists() and (reviews/tag/'motion.jpg').exists()
            step=f'第 {i+1} 轮' if i<len(rows) else '复评'
            change=adjustment(row) if i<len(rows) else '保留此版'
            if j==27 and i==2:change+='。恢复跨镜可见性，重渲本轮'
            body.append('| '+ ' | '.join([f'[{step}]({folder}/pass{i}.jpg)',*row['scores'],row['note'],change])+' |')
        body.append('')
    p=docs/'review_log.md'
    doc=p.read_text(encoding='utf8')
    end='## 后续镜头记录格式'
    start=doc.index(heading) if heading in doc else doc.index(end)
    p.write_text(doc[:start]+'\n'.join(body)+'\n'+doc[doc.index(end):],encoding='utf8')
    print('Reviews:',len(data),'shots,',sum(len(sh['passes']) for sh in data),'iterations')
if __name__=='__main__':
    if '--doc' not in sys.argv:
        verify()
        motion()
    logbook()
