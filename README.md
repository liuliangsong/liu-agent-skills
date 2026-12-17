# Liu Agent Skills

**把经常交给 AI 的本地任务，做成可以单独安装的 Skill。**

Liu Agent Skills 面向 Codex、Claude Code、Cursor 等支持 `SKILL.md` 的客户端。从 Windows 磁盘诊断做起，逐步扩展到项目维护等日常工作。每款技能有自己的使用说明、配套脚本和版本，可以按需安装。

[技能目录](#技能目录) · [快速安装](#快速安装) · [后续计划](#后续计划) · [Gitee](https://gitee.com/liu-liangsong/liu-agent-skills)

## 技能目录

### Computer Cleaner · Windows 磁盘诊断与清理

> C 盘快满了，帮我看看空间都用在哪。先只扫描，给我一份报告。

这是集合里已发布的第一款技能。它把扫描结果整理成 **Orbit 离线驾驶舱**，在浏览器中查看磁盘占用、筛选文件和估算可释放空间。

![Orbit 离线磁盘驾驶舱，使用模拟数据](docs/dashboard.png)

- **看空间用在哪**。按类别查看占用，设定释放目标，看看现有候选还差多少空间。
- **预览后再处理**。先列出具体候选文件和影响。确认后可隔离符合规则的文件，必要时恢复。永久清除需另行确认。
- **查操作结果**。保留逐项记录，可查看已处理的文件、跳过原因和磁盘可用空间的实际变化。

**v0.2.0** 增加了逐卷空间目标、候选清单、保留路径和只读占用热点。扫描、隔离、恢复和审计流程已在 Windows 测试目录中验证。 [技能说明](skills/computer-cleaner/SKILL.md) · [使用指南与演示](docs/computer-cleaner.md) · [上一版源码](https://github.com/liuliangsong/liu-agent-skills/tree/computer-cleaner-v0.1.0)

## 快速安装

下载或克隆仓库后，在仓库根目录运行下面的命令。安装命令需要 Node.js 22.20 或更新版本，运行 Computer Cleaner 需要 Python 3.10 或更新版本。 [手动安装方法](docs/computer-cleaner.md#安装到-agent)

```sh
npx skills add ./ --skill computer-cleaner
```

安装后，把上面那句示例发给 Agent，就可以从一次只读扫描开始。

## 后续计划

- **完善 Computer Cleaner**。根据使用反馈改进占用分类和报告，增加有明确识别依据和测试样例的清理规则。
- **尝试新的维护技能**。候选方向包括项目目录盘点、构建产物检查和依赖缓存分析。
- **保持技能可独立使用**。为新技能提供使用示例、运行条件和独立版本，方便只安装其中一款。

## 参与项目

有想交给 Agent 反复做的本地任务，可以写下你现在怎么做、哪一步最费时、想得到什么结果。 [在 GitHub 提交建议](https://github.com/liuliangsong/liu-agent-skills/issues)

原创代码采用 MIT 许可证。 [LICENSE](LICENSE)
