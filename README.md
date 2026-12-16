# 花开予你 · 花语盲盒

**Flower Gallery · Full HD**　｜　灵犀　｜　[MIT · 代码](LICENSE)

送一朵花给你想念的人。选一只礼盒，看花朵在星光中绽放，听一段花语，再把喜欢的版本保存成竖屏 MP4。

![九款礼盒依次打开，三款一组的开场预览](assets/overview.gif)

*上方是无声开场预览。打开网页能听到配乐与花语旁白。*

[快速开始](#start)　·　[九朵花与片长](#flowers)　·　[单文件打包](#build)　·　[替换影片](#edit)　·　[开发与测试](#dev)

<a id="start"></a>
## 快速开始

1. 在仓库首页选择 **Code → Download ZIP**，把压缩包完整解压。用桌面版 Chrome 或 Edge 打开根目录的 [index.html](index.html)。请保留同级的 `media/` 文件夹。
2. 轻触礼盒或选择「随机开启」。进入播放器后可暂停、拖进度条或切换到另一朵花。
3. 选「完整版」或「纯花语」，再点金色下载按钮。把下载好的 MP4 发给朋友，对方可以直接观看。

![九款花语礼盒的电脑端首页](assets/gallery.webp)

| 下载选项 | 画面和声音 |
| --- | --- |
| 完整版 | 专属开盒动画、粒子绽放、花语画面、字幕、旁白和配乐 |
| 纯花语 | 跳过开头 5.5 秒，直接从花语正文开始，保留旁白和配乐 |

两种下载均为 **1080 × 1920、60 帧/秒、H.264 视频和 AAC 立体声**。花语正文由原始帧率转制。网页直接保存已制作好的 MP4，无需联网或重新编码。静音只影响试听。

![选择纯花语后，下载按钮同步切换](assets/pure.webp)

<p align="center">
 <img src="assets/mobile-full.webp" width="270" alt="窄屏预览完整版">
 <img src="assets/mobile-pure.webp" width="270" alt="窄屏预览纯花语">
</p>

<a id="flowers"></a>
## 九朵花与片长

| 编号 | 花 | 礼盒主题 | 完整版 | 纯花语 |
| --- | --- | --- | --- | --- |
| 0 | 茉莉 | 星尘 | 16.6 秒 | 11.1 秒 |
| 1 | 百合 | 比翼相守 | 19.0 秒 | 13.5 秒 |
| 2 | 栀子花 | 永恒之约 | 13.0 秒 | 7.5 秒 |
| 3 | 雏菊 | 未寄的信 | 14.4 秒 | 8.9 秒 |
| 4 | 白玫瑰 | 偏爱 | 15.2 秒 | 9.7 秒 |
| 5 | 风铃 | 远方来信 | 14.5 秒 | 9.0 秒 |
| 6 | 桂花 | 月下长伴 | 18.5 秒 | 13.0 秒 |
| 7 | 荼蘼 | 春的谢幕 | 16.5 秒 | 11.0 秒 |
| 8 | 洋桔梗 | 一颗真心 | 19.0 秒 | 13.5 秒 |

## 操作提示

- 指针移到礼盒上时，礼盒会随指针偏转。系统开启「减少动态效果」后，会略过闪白和部分界面动画。
- Tab 聚焦后用方向键选择礼盒，按回车打开。在播放器里用左右方向键切花，按 Esc 返回。
- 找不到视频时请检查是否完整解压，`index.html` 旁边应有 `media/`，其中共 27 个分片。聊天软件的内置预览可能无法运行脚本，建议先保存到电脑。
- 只想送一朵花时，直接发下载的 MP4 即可。想把整套礼盒做成一个 HTML 文件，请按下节打包。

<a id="build"></a>
## 重建网页和单文件版

使用 Python 3.10 或更高版本，在项目根目录运行。只运行网页无需 Python。

```sh
python tools/build.py
python tools/build.py --single
```

第一条命令校验 18 段影片的 SHA-256，重建根目录的轻量入口，页面根据选择按需读取本地媒体。第二条生成约 265 MB 的 `dist/index.html`，这个文件可独立离线运行。两者使用相同的原片与交互。单页文件不需要提交到仓库。

<a id="edit"></a>
## 导出或替换原片

```sh
python tools/build.py --extract
```

本命令将全部 18 个 MP4 无损还原到 `work/clips/`。编号见上表，后缀 `-0` 为完整版，`-1` 为纯花语。例如 `4-0.mp4` 和 `4-1.mp4` 对应白玫瑰。工作目录有同名文件时会停止，避免覆盖手头的编辑。

替换为你有权使用的同名文件后，安装 FFmpeg 并确保命令行可以调用 ffprobe。视频使用 H.264、1080 × 1920、60 帧/秒，音频使用双声道 AAC，视频轨在前，音画等长，每个视频短于一分钟。保留完整的 18 个文件。建议先备份仓库，再运行以下命令更新媒体、时长、校验值及根目录入口。

```sh
python tools/build.py --refresh
```

如果调整了片长，请同步更新上表。需要新的单文件版时再次运行 `python tools/build.py --single`。

<a id="dev"></a>
## 开发与测试

| 路径 | 内容 |
| --- | --- |
| `src/gallery.html`、`src/scene.js`、`src/gallery.js` | 页面样式、星空花枝、播放器交互 |
| `src/media.js`、`src/embedded.js`、`src/ready.js` | 本地分片和单文件两种媒体读取方式 |
| `src/flowers.json`、`src/icons/` | 九朵花的名称、主题、色彩、片长、校验值与图标 |
| `media/` | 18 个 MP4 的无损 Base64 分片，构建时自动维护 |
| `film/00` 至 `film/08` | 九款礼盒绘图、粒子动画和配乐源码 |
| `tools/`、`tests/` | 网页构建、图标绘制、镜头渲染和浏览器离线测试 |

改页面后运行 `python tools/build.py`。可选开发依赖为 Node.js、Playwright、Chrome、Edge、NumPy 和 FFmpeg。

```sh
npm install --no-save playwright
python -m pip install -r requirements.txt
node tests/smoke.cjs
node tests/smoke.cjs edge
```

离线测试会播放九朵花的两种版本，将每个下载文件的 SHA-256 与清单逐项比对，并检查静音、重播、随机开启和返回。生成单文件版后可用 `node tests/smoke.cjs dist/index.html` 验证。

### 重绘与配乐

`node tools/icons.cjs` 会用九套绘图代码重绘礼盒图标。以下以茉莉为例，使用自备的 960 × 720 PNG 试渲染粒子花，再输出四秒开盒镜头和合成配乐。

```sh
node tools/render.cjs 0 flower.png --preview
node tools/render.cjs 0 flower.png
python film/00/score.py
```

渲染结果在 `work/` 下，配乐在 `work/music/00/`。可给配乐脚本传入一段自己的录音路径，在 5.5 秒后混入人声。粒子取样依赖各自的轮廓和明暗阈值，宜使用花朵居中、背景深的图片，换图后可调整 `prepare`。仓库附完整成片和开场制作代码，未单独附上原始取样照片、旁白干声和转场工程。复用原版时，直接用上面的解包命令即可。

## 反馈与关注

欢迎反馈浏览器版本、系统和复现步骤。公开反馈时请勿附带私人照片、视频或录音。

- 抖音　28646357799
- 小红书　95131196802

代码采用 [MIT License](LICENSE)。有关原片、音轨和演示素材，请阅读[素材与工具说明](THIRD_PARTY_NOTICES.md)。另见[更新日志](CHANGELOG.md)。
