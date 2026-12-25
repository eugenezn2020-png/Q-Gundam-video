# 01 和小精灵 · 搞毛啊！

一部用 TypeScript 和 Three.js 制作的 50 秒动画短片。主角 01 带着小精灵穿过七个世界，在一连串修改要求后，终于决定自己接管输入框。

工程按 30 fps 编排 28 个镜头，共 1,500 帧。浏览器通过 WebGL 2 绘制画面，Python 驱动离线渲染，FFmpeg 负责编码与封装。

## 从哪里开始

- [分镜表](docs/shotlist.md)记录镜头、帧号和表演节奏。
- [角色手册](docs/character_bible.md)与[风格指南](docs/style_guide.md)说明造型、材质和各世界的设计。
- [角色绑定](src/rig.ts)、[关节解算](src/drives.ts)与[表演](src/blocking.ts)控制 01 的动作。
- [转场](src/regen.ts)与[主渲染器](src/animatic.ts)负责世界切换和镜头合成。
- [镜头参数](tools/takes.json)与[逐帧渲染工具](tools/final_frames.py)控制最终输出。

## 安装与编译

本仓库仅含代码、配置和文档。使用 Node.js、npm、Python 及支持 WebGL 2 的 Chromium。在仓库根目录运行以下命令即可编译 TypeScript。

```sh
npm ci --ignore-scripts --no-audit --no-fund
node node_modules/typescript/bin/tsc
```

安装离线渲染依赖。合成和检查另需在 PATH 中提供 ffmpeg 与 ffprobe。

```sh
python -m pip install numpy==2.5.2 pillow==12.3.0 playwright==1.65.2
python -m playwright install chromium
```

## 恢复素材与渲染

项目归档中的字体、音视频、参考图和渲染缓存均未提交。设计文档中提及的历史审片素材仅保存在本地。

1. 从本地归档恢复 `assets/fonts/Inter-var.woff` 和 `assets/fonts/NotoSansSC-700.woff`，参见[字体说明](assets/fonts/LICENSES.md)。运行 `python -X utf8 tools/render.py` 生成角色测试图。
2. 运行 `python -X utf8 tools/final_frames.py --shots 1` 试渲第一镜。去掉 `--shots 1` 后渲染全片，输出到 `.work/finish8/frames/`。请预留至少 10 GB 空间。
3. 从归档恢复 `out/sound-v3/01-mix.wav` 后运行 `python -X utf8 tools/delivery.py` 生成成片。如需重新混音，先恢复 `audio/source/forest/score.wav`、`audio/stems/forest/` 和 `out/sound-v2/01-mix.wav`，再运行 `python -X utf8 tools/continuous.py`。
4. 完整校验还需 `audio/stems/continuous/` 和 `out/animation/01-stage6.mp4`。运行 `python -X utf8 tools/final_check.py` 检查音画与循环接缝。
5. 可选的 [X 压缩脚本](tools/x-export/checkfinal.py)依赖完整帧序列、已合成的成片和支持 libvmaf 的 FFmpeg。首次从仓库根目录运行 `python -X utf8 tools/x-export/checkfinal.py`，输出保存在 `.work/x-export/`。
