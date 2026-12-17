# Liu Agent Skills

**把经常交给 AI 的本地任务，做成可以单独安装的 Skill。**

Liu Agent Skills 面向 Codex、Claude Code、Cursor、Antigravity 等支持 `SKILL.md` 的客户端。目前分为 **系统诊断与维护** 与 **AI 自媒体与视频剪辑模板** 两大栏目——每款技能都有自己的使用说明、配套脚本、模板源码和实机验证，可以按需单独安装。

[系统诊断与维护](#系统诊断与维护) · [AI 自媒体与视频剪辑模板](#ai-自媒体与视频剪辑模板) · [快速安装](#快速安装) · [独立视频模板仓库](https://github.com/liuliangsong/ai-video-templates) · [Gitee](https://gitee.com/liu-liangsong/liu-agent-skills)

## 技能目录

### 系统诊断与维护

#### Computer Cleaner · Windows 磁盘诊断与清理

> C 盘快满了，帮我看看空间都用在哪。先只扫描，给我一份报告。

这是集合里已发布的第一款技能。它把扫描结果整理成 **Orbit 离线驾驶舱**，在浏览器中查看磁盘占用、筛选文件和估算可释放空间。

![Orbit 离线磁盘驾驶舱，使用模拟数据](docs/dashboard.png)

- **看空间用在哪**。按类别查看占用，设定释放目标，看看现有候选还差多少空间。
- **预览后再处理**。先列出具体候选文件和影响。确认后可隔离符合规则的文件，必要时恢复。永久清除需另行确认。
- **查操作结果**。保留逐项记录，可查看已处理的文件、跳过原因和磁盘可用空间的实际变化。

**v0.2.0** 增加了逐卷空间目标、候选清单、保留路径和只读占用热点。扫描、隔离、恢复和审计流程已在 Windows 测试目录中验证。 [技能说明](skills/computer-cleaner/SKILL.md) · [使用指南与演示](docs/computer-cleaner.md) · [上一版源码](https://github.com/liuliangsong/liu-agent-skills/tree/computer-cleaner-v0.1.0)

---

### AI 自媒体与视频剪辑模板

> 我录好了一段带重说和卡顿的口播录音，帮我自动删掉废话并对齐截图，按固定高级模板直接导出 B站 16:9、抖音 9:16 和小红书 3:4 封面。

解决纯 AI 视频“画风漂移、一眼廉价感”与口播“反复重说剪到崩溃”的两大痛点：**Python RTX GPU 语音精剪管线 + Remotion 4 代码化视频引擎**，一套分镜数据同时内置 **7 套可切换的高级视觉皮肤**，并拆分为 **7 款可单独安装的 Agent Skill**：

![VisionGlass 方案 7 8.1 动态演示](docs/vision-glass-video/demos/demo_7_vision_glass.gif)

#### 7 套固定视觉皮肤（主页原地自动播放 8.1 动态 GIF + 附高清静图与有声 MP4）

| 方案 | Skill 名称（点击看说明） | 风格定位与资源链接 | 8.1 动态 GIF 演示 |
| :---: | :--- | :--- | :---: |
| **方案 1** | [`linear-dark-video`](skills/linear-dark-video/SKILL.md) | 深空渐变 `#0A0B0F` + 点阵 + 电光青 `#38BDF8`<br>[高清静图](docs/vision-glass-video/renders/render_1_linear_dark.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_1_linear_dark.mp4) | ![Linear 深空动态演示](docs/vision-glass-video/demos/demo_1_linear_dark.gif) |
| **方案 2** | [`apple-light-video`](skills/apple-light-video/SKILL.md) | Apple 暖瓷白 `#F5F5F7` + 纯白 Bento + 克莱因蓝<br>[高清静图](docs/vision-glass-video/renders/render_2_apple_light.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_2_apple_light.mp4) | ![Apple 暖瓷动态演示](docs/vision-glass-video/demos/demo_2_apple_light.gif) |
| **方案 3** | [`warm-graphite-video`](skills/warm-graphite-video/SKILL.md) | 暖哑光石墨 `#141413` + 象牙白 + 香槟琥珀金<br>[高清静图](docs/vision-glass-video/renders/render_3_warm_graphite.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_3_warm_graphite.mp4) | ![暖炭琥珀动态演示](docs/vision-glass-video/demos/demo_3_warm_graphite.gif) |
| **方案 5** | [`ivory-editorial-video`](skills/ivory-editorial-video/SKILL.md) | 瑞士米白方格纸 `#FAF8F3` + 1px 黑框 + 朱砂红<br>[高清静图](docs/vision-glass-video/renders/render_5_ivory_editorial.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_5_ivory_editorial.mp4) | ![瑞士纸感动态演示](docs/vision-glass-video/demos/demo_5_ivory_editorial.gif) |
| **方案 6** | [`monochrome-vercel-video`](skills/monochrome-vercel-video/SKILL.md) | 纯黑 `#000000` + 十字准星 `+` + 极简信号红<br>[高清静图](docs/vision-glass-video/renders/render_6_monochrome_vercel.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_6_monochrome_vercel.mp4) | ![Vercel 黑白动态演示](docs/vision-glass-video/demos/demo_6_monochrome_vercel.gif) |
| **方案 7** | [`vision-glass-video`](skills/vision-glass-video/SKILL.md) *(旗舰默认)* | 雾感柔光渐变 + 28px 液态毛玻璃 + 宝石蓝 `#2563EB`<br>[高清静图](docs/vision-glass-video/renders/render_7_vision_glass.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_7_vision_glass.mp4) | ![VisionGlass 动态演示](docs/vision-glass-video/demos/demo_7_vision_glass.gif) |
| **方案 8** | [`emerald-lab-video`](skills/emerald-lab-video/SKILL.md) | 深墨绿工程蓝图 `#080D0B` + 薄荷翡翠绿 `#34D399`<br>[高清静图](docs/vision-glass-video/renders/render_8_emerald_lab.png) · [6s有声MP4](docs/vision-glass-video/demos/demo_8_emerald_lab.mp4) | ![翡翠实验室动态演示](docs/vision-glass-video/demos/demo_8_emerald_lab.gif) |

#### 一套母版，全平台输出（9:16 动态演示 + 3:4 封面）

| 方案 7 · 9:16 浅色动态演示 | 方案 1 · 9:16 暗黑动态演示 | 方案 7 · 3:4 小红书封面 |
| :---: | :---: | :---: |
| ![9:16 浅色动态演示](docs/vision-glass-video/demos/demo_7_vision_glass.gif) | ![9:16 暗黑动态演示](docs/vision-glass-video/demos/demo_1_linear_dark.gif) | ![3:4 封面渲染](docs/vision-glass-video/renders/render_cover_3x4.png) |

- **开箱自动配环境**。7 款视频 Skill 全部内置 `setup_env.py`（Step 0 自动体检）与完整 Remotion 模板源码——有 NVIDIA 显卡自动提示装 CUDA 加速版，无独显 / Mac 自动切换轻量 CPU 模式并一键初始化工程，单装任意一款都能独立跑通。
- **口播自动去重精剪**。录错不用暂停直接重说，GPU `faster-whisper` 毫秒级转写后自动保留最佳一遍，FFmpeg 降噪 + `-14 LUFS` 标准化 + 交叉淡化拼接并重映射字幕时间轴。
- **8.1 Studio Pro 统一多引擎与 2.5D/3D 管线（7 大主题全量共享，切换 `theme` 即全局换肤）**。7 款主题技能底层共享同一套完整电影管线：**RTX 4060 Blender Cycles OptiX 三通道色散光追 (`gen_blender_3d.py --theme`)**、**`InfiniteStageScene` 无限画布 3D 连续运镜 + 速度耦合 SVG 定向运动模糊 (`whip-pan` / `match-zoom`)**、**`CinematicAudioLayer` BGM 戏剧留白 + `riser` / `sub_drop` / `shimmer_glass`**、**达芬奇 FCPXML 1.10 & 剪映草稿导出 (`export_nle.py`)**，以及 7 主题适配 **GLSL 流体丝绸 `LiquidSilkShader`**、**Screen-Studio 3D 抽离放大镜**、**RTX `Depth Anything V2` 2.5D 视差**、**`matter-js` 物理碰撞** 与 **`@remotion/rive` 矢量状态机**。
- **7 套固定高级模板**。在 `storyboard.json` 中切换 `theme` 即可全局换肤，自带 3D 悬浮卡片、聚光灯局部放大（Spotlight）与关键词高亮字幕条。
- **独立工程仓库**。完整 Remotion 源码、全部渲染图集与独立教程也同步沉淀在 👉 [ai-video-templates](https://github.com/liuliangsong/ai-video-templates) | [详细图鉴与使用指南](docs/vision-glass-video.md)。

## 快速安装

下载或克隆仓库后，在仓库根目录运行下面的命令（安装命令需要 Node.js 22.20 或更新版本）：

```sh
# 1. 系统诊断与清理
npx skills add ./ --skill computer-cleaner

# 2. AI 自媒体视频模板（7 套皮肤按需单选或全装）
npx skills add ./ --skill vision-glass-video      # 方案 7：Apple VisionOS 液态玻璃（推荐）
npx skills add ./ --skill linear-dark-video       # 方案 1：Linear 深空微光
npx skills add ./ --skill apple-light-video       # 方案 2：Apple 暖瓷极简
npx skills add ./ --skill warm-graphite-video     # 方案 3：暖炭编辑部琥珀
npx skills add ./ --skill ivory-editorial-video   # 方案 5：瑞士纸感杂志
npx skills add ./ --skill monochrome-vercel-video # 方案 6：Vercel 极致黑白
npx skills add ./ --skill emerald-lab-video       # 方案 8：现代翡翠极客实验室
```

也可直接把 `skills/<skill-name>` 目录复制到你的 Agent 技能目录（如 `.agents/skills/` 或 `~/.gemini/config/skills/`）。

## 后续计划

- **完善 Computer Cleaner**。根据使用反馈改进占用分类和报告，增加有明确识别依据和测试样例的清理规则。
- **扩展 AI 视频模板组件库**。增加动态数据图表、代码块打字机演示与多语言配音自动对齐。
- **保持技能可独立使用**。为每款技能提供使用示例、运行条件和独立版本，方便只安装其中一款。

## 参与项目

有想交给 Agent 反复做的本地任务，可以写下你现在怎么做、哪一步最费时、想得到什么结果。 [在 GitHub 提交建议](https://github.com/liuliangsong/liu-agent-skills/issues)

原创代码采用 MIT 许可证。 [LICENSE](LICENSE)
