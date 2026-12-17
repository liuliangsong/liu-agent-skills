# VisionGlass Video 使用指南与模板图集

[返回技能集合](../README.md)

本技能面向 AI 科技科普、工具实测与口播自媒体创作者，将**「磕绊口播自动精剪」**与**「Apple VisionOS 空间液态玻璃（方案 7）Remotion 固定模板」**打包为一条自动化流水线。只需要丢入原始录音和手头素材，即可一套母版同时输出 **16:9 横屏（B站 / YouTube / X）**、**9:16 竖屏安全套壳（抖音 / 小红书 / 视频号 / Shorts）** 与 **3:4 封面图**。

---

## 实机渲染效果展示（Remotion 4 输出）

以下三张图均由技能内置的 `templates/studio` Remotion 工程直接渲染导出（非概念稿）：

### 1. 16:9 横屏母版（B站 / YouTube / X）

![VisionGlass 16:9 横屏母版实机渲染](vision-glass-video/render_16x9.png)

### 2. 9:16 竖屏套壳版 & 3:4 小红书封面

| 9:16 竖屏安全区套壳（抖音 / 小红书 / 视频号） | 3:4 自动生成封面（小红书 / 抖音） |
| :---: | :---: |
| ![9:16 竖屏套壳渲染效果](vision-glass-video/render_9x16.png) | ![3:4 封面渲染效果](vision-glass-video/render_cover_3x4.png) |

### 3. 方案 7（VisionOS 液态玻璃）原始设计参考图

![方案 7 Apple VisionOS 空间液态玻璃风格参考](vision-glass-video/skin_7_vision_glass.png)

---

## 多风格视觉模板参考图集（选型对比）

在定型为「方案 7｜VisionOS 液态玻璃」之前，配套整理了多套自媒体常见高级审美皮肤，方便按账号调性参考或做扩展主题：

| 方案名称 | 适用平台与气质 | 预览图 |
| :--- | :--- | :---: |
| **方案 1：Linear 深空微光** | B站 / YouTube / X（极客、SaaS 发布会质感） | ![Linear 深空微光](vision-glass-video/themes/skin_1_linear_dark.png) |
| **方案 2：Apple 暖瓷极简** | 小红书 / 视频号 / 抖音（干净通透、效率对比） | ![Apple 暖瓷极简](vision-glass-video/themes/skin_2_apple_light.png) |
| **方案 3：暖炭编辑部琥珀** | 深度商业观察、硬件评测、评论类长视频 | ![暖炭编辑部琥珀](vision-glass-video/themes/skin_3_warm_graphite.png) |
| **方案 4：9:16 竖屏套壳规范** | 一套 16:9 母版自动嵌框避让平台 UI 遮挡 | ![9:16 竖屏套壳规范](vision-glass-video/themes/skin_4_vertical_9x16.png) |
| **方案 5：瑞士纸感杂志风** | 知识方法论拆解、小红书图文同步 | ![瑞士纸感杂志风](vision-glass-video/themes/skin_5_ivory_editorial.png) |
| **方案 6：Vercel 极致黑白** | 强对比结论、短平快观点冲击 | ![Vercel 极致黑白](vision-glass-video/themes/skin_6_monochrome_vercel.png) |
| **方案 8：现代翡翠极客实验室** | Agent 实战、开发者工作流与技术教程 | ![现代翡翠极客实验室](vision-glass-video/themes/skin_8_emerald_lab.png) |

---

## 安装到 Agent

在仓库根目录执行以下命令，按提示选择你的 Agent 客户端；也可直接把 `skills/vision-glass-video` 整个目录复制到项目的 `.agents/skills/` 或全局 `~/.gemini/config/skills/`。

```sh
npx skills add ./ --skill vision-glass-video
```

---

## 本地运行环境准备

1. **FFmpeg & Python 3.10+**（Windows 可通过 `winget install Gyan.FFmpeg` 与 `winget install Python.Python.3.11` 安装）。
2. **音频转写依赖**（有 NVIDIA 显卡推荐先装 PyTorch CUDA 12.4，再装 `requirements.txt`）：

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124
.\.venv\Scripts\python.exe -m pip install -r ./skills/vision-glass-video/scripts/requirements.txt
```

3. **Remotion 视频工程**（Node.js 20+ 与 `pnpm`）：

```powershell
Copy-Item -Recurse ./skills/vision-glass-video/templates/studio ./studio
cd ./studio
pnpm install
pnpm run typecheck
pnpm dev
```

---

## 5 步标准生产流程

1. **准备素材**：原始口播录音放入 `episodes/<slug>/raw/`（录错不用暂停，停顿 1 秒重说即可），截图/录屏放入 `episodes/<slug>/assets/`。
2. **GPU 毫秒级转写**：运行 `scripts/transcribe.py` 输出带字级时间戳的 `transcript.json` 与可读稿 `transcript.txt`。
3. **自动去重与精剪**：由 Agent 分析 `transcript.txt` 剔除前面卡壳/重说段落与长气口生成 `edl.json`，确认后运行 `scripts/cut_audio.py` 输出 `-14 LUFS` 干净人声 `clean.wav` 与重映射字幕 `aligned_captions.json`。
4. **编排分镜**：依据 [设计 Token](../skills/vision-glass-video/references/design-tokens.md) 与 [JSON 协议](../skills/vision-glass-video/references/storyboard-schema.md) 编写 `storyboard.json`（每 3~8 秒一次视觉切换）。
5. **一键多规格出片**：调用 Remotion 分别渲染 `Master16x9`、`Vertical9x16` 与 `Cover3x4`。
