# Liu Agent Skills

**把经常交给 AI 的本地任务，做成可以单独安装的 Skill。**

Liu Agent Skills 面向 Codex、Claude Code、Cursor、Antigravity 等支持 `SKILL.md` 的客户端。涵盖 **系统诊断与维护** 与 **AI 自媒体与视频剪辑模板** 两大栏目，每款技能有自己的使用说明、配套脚本、模板源码和版本，可以按需安装。

[系统诊断与维护](#系统诊断与维护) · [AI 自媒体与视频剪辑模板](#ai-自媒体与视频剪辑模板) · [快速安装](#快速安装) · [后续计划](#后续计划) · [Gitee](https://gitee.com/liu-liangsong/liu-agent-skills)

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

#### VisionGlass Video · Apple VisionOS 液态玻璃视频模板引擎

> 我录好了一段带重说和卡顿的口播录音，帮我自动剪辑干净，并按方案 7 液态玻璃模板生成 16:9 和 9:16 动画视频。

面向 AI 科技自媒体的端到端自动剪辑与固定风格动画模板，采用 **方案 7（Apple VisionOS 空间液态玻璃）** 设计体系，内置 Python GPU 口播精剪管线与 Remotion 4 代码化视频工程。

![VisionGlass 16:9 横屏母版实机渲染效果](docs/vision-glass-video/render_16x9.png)

| 9:16 竖屏套壳（抖音 / 小红书 / 视频号） | 3:4 自动生成封面（小红书 / 抖音） |
| :---: | :---: |
| ![9:16 竖屏套壳实机渲染](docs/vision-glass-video/render_9x16.png) | ![3:4 封面实机渲染](docs/vision-glass-video/render_cover_3x4.png) |

- **口播自动精剪**。基于 RTX GPU `faster-whisper` 毫秒级转写，自动识别并删掉重复重说、口癖与长气口，经 FFmpeg 交叉淡化拼接与 `-14 LUFS` 响度标准化后重映射字幕时间轴。
- **固定液态玻璃模板**。固化柔光渐变背景、3D 悬浮毛玻璃卡片、高光白边、聚光灯局部放大（Spotlight）与宝石蓝关键词高亮字幕，告别廉价 AI 随机画面。
- **一套母版多端出片**。基于同一份 `storyboard.json` 自动渲染 **16:9 横屏（B站 / YouTube / X）**、**9:16 竖屏安全套壳（避开平台 UI 遮挡）** 与 **3:4 封面**，并在文档中附带 7 套视觉风格参考图集。

**v0.1.0** 包含 `transcribe.py`、`cut_audio.py` 音频管线、完整 Remotion 4 模板工程与多风格参考图集。 [技能说明](skills/vision-glass-video/SKILL.md) · [使用指南与展示图集](docs/vision-glass-video.md)

## 快速安装

下载或克隆仓库后，在仓库根目录运行下面的命令（安装命令需要 Node.js 22.20 或更新版本）：

```sh
# 系统诊断与清理
npx skills add ./ --skill computer-cleaner

# AI 自媒体剪辑与方案 7 液态玻璃视频模板
npx skills add ./ --skill vision-glass-video
```

也可直接把 `skills/<skill-name>` 目录复制到你的 Agent 技能目录（如 `.agents/skills/` 或 `~/.gemini/config/skills/`）。安装后把上面的示例发给 Agent 即可开始。

## 后续计划

- **完善 Computer Cleaner**。根据使用反馈改进占用分类和报告，增加有明确识别依据和测试样例的清理规则。
- **扩展 VisionGlass 视频模板**。补充更多可复用数据图表与代码演示组件，支持多主题一键切换。
- **保持技能可独立使用**。为每款技能提供使用示例、运行条件和独立版本，方便只安装其中一款。

## 参与项目

有想交给 Agent 反复做的本地任务，可以写下你现在怎么做、哪一步最费时、想得到什么结果。 [在 GitHub 提交建议](https://github.com/liuliangsong/liu-agent-skills/issues)

原创代码采用 MIT 许可证。 [LICENSE](LICENSE)
