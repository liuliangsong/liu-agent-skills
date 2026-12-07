# Liu Agent Skills

**一套可单独安装的本地 AI Agent 技能。** 这个仓库把磁盘诊断、项目维护这类反复做的工作整理成可复用的技能，让 Codex、Claude Code、Cursor 等客户端按同一套步骤完成任务。

每款技能都放在 `skills/` 下的独立目录，用 `SKILL.md` 说明何时调用、怎么执行、怎样核对结果。需要精确执行的步骤由随技能提供的脚本完成。你可以按任务选择技能，也可以单独查看它的使用说明和版本。

## 现在有什么

| 技能 | 能解决什么问题 | 当前版本 |
| --- | --- | --- |
| [Computer Cleaner](skills/computer-cleaner/) | 查明 Windows 磁盘空间用在哪，估算能释放多少，生成 Orbit 离线驾驶舱。清理前可预览，选定的候选文件可隔离和恢复。 | [v0.1.0](https://github.com/liuliangsong/liu-agent-skills/tree/computer-cleaner-v0.1.0) · [使用指南](docs/computer-cleaner.md) |

首款技能已在 Windows 上用测试目录验证扫描、隔离、恢复和审计流程。Orbit 驾驶舱支持全屏、按路径筛选和调整释放空间目标。想先看看效果，可以用模拟数据生成一份报告。 [驾驶舱预览与体验步骤](docs/computer-cleaner.md#在两分钟内体验)

## 接下来准备做什么

- **完善 Computer Cleaner。** 根据真实使用反馈改进磁盘占用分类和报告，在有明确识别依据与测试样例时增加清理规则。
- **尝试开发者日常维护技能。** 优先考虑项目目录盘点、构建产物和依赖缓存检查。每款技能聚焦一个能独立使用的工作流程。
- **统一新技能的发布方式。** 为每款技能补齐独立说明、运行条件和最小验证样例，并继续使用各自的版本标签。

## 安装第一款技能

可以从仓库根目录安装指定技能。需要 Node.js 22.20 或更新版本。Windows 扫描和清理另需 Python 3.10 或更新版本。手动安装、运行命令和恢复流程见使用指南。 [Computer Cleaner 使用指南](docs/computer-cleaner.md#安装到-agent)

```sh
npx skills add ./ --skill computer-cleaner
```

装好后，你可以对 Agent 说：“使用 computer-cleaner，先看看本机已知缓存占了多少空间，生成中文磁盘报告。这次只扫描。”

## 参与项目

有想交给 Agent 反复做的本地任务，可以在 GitHub 提 Issue，说明你现在怎么做、哪些步骤耗时、预期得到什么结果。GitHub 用于维护代码和收集反馈，Gitee 提供同名仓库。 [提交 Issue](https://github.com/liuliangsong/liu-agent-skills/issues) · [Gitee 仓库](https://gitee.com/liu-liangsong/liu-agent-skills)

原创代码采用 MIT 许可证。 [LICENSE](LICENSE)
