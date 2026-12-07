# Liu Agent Skills

为本地 AI Agent 提供可单独安装的工具。第一款 **Computer Cleaner** 帮你回答“空间用在哪、哪些文件可以隔离、离释放目标还差多少”，并生成能全屏查看的 Vue 3 离线驾驶舱。

| Skill | 平台 | 版本 | 安装目录 |
|---|---|---|---|
| Computer Cleaner | Windows 清理与恢复；Python 只读盘点 | 0.1.0 | [skills/computer-cleaner](skills/computer-cleaner/) |

![ORBIT 中文磁盘空间驾驶舱，使用模拟快照](docs/dashboard.png)

## 在两分钟内体验

解压发布包，在包含本 README 的目录打开 PowerShell。需要 Python 3.10 或更新版本，基础功能只用标准库；前端随包提供。以下示例使用 Windows Python 启动器。只有 `python` 命令的环境可将 `py -3` 换成 `python`。

```powershell
$cli = './skills/computer-cleaner/scripts/cleaner.py'
py -3 $cli demo --out orbit-demo.html
```

用浏览器打开生成的 HTML，点击右上角“全屏”。演示模式使用虚构快照，可切换容量目标、筛选文件、展开重复组和查看审计。实际扫描通过新文件名生成报告，避免覆盖已有报告。

```powershell
py -3 $cli scan --html my-storage.html --json-out my-storage.json
```

默认扫描当前账号的已知缓存目录。也可以对指定项目目录做只读分析。

```powershell
py -3 $cli scan --root 'D:\Projects' --engine npkill --duplicates --html projects.html
```

## 安装到 Agent

在仓库根目录执行以下命令，按提示选择 Codex、Claude Code 或 Cursor。此安装方式使用 Node.js 22.20 或更新版本，已用 Node.js 24 和 skills CLI 1.10.1 验证技能可被发现。也可直接把 `skills/computer-cleaner` 整个目录复制到客户端配置的技能目录，保留脚本和 assets。这种方式无需 Node.js。开发机器实测的是本地 CLI 与浏览器，各客户端的发现和权限设置以对应版本为准。[skills CLI](https://github.com/vercel-labs/skills)

```sh
npx skills add ./ --skill computer-cleaner
```

安装后可直接说：“使用 computer-cleaner 分析本机已知缓存，把释放目标设为 8 GiB，解释最大的三个占用项，生成中文大屏。这次只扫描。” 若想把解读写进大屏，Agent 可将本次分析写成 UTF-8 文本，再用 `report --analysis-file` 嵌入报告。目标输入框支持在浏览器中重新测算。

## 从预览到恢复

`SCAN_ID`、`F1`、`PLAN_ID`、`CONFIRMATION` 都要替换为上一步真实返回的值。每个计划单独展示范围，取得本人授权后才执行。

```powershell
py -3 $cli show --scan SCAN_ID --eligible
py -3 $cli plan --scan SCAN_ID --action quarantine --ids F1
py -3 $cli apply --plan PLAN_ID --confirm CONFIRMATION
py -3 $cli audit --scan SCAN_ID
py -3 $cli report --scan SCAN_ID --out after-action.html
```

要撤销隔离，用同一快照与候选 ID 生成 `--action restore` 计划，再确认执行。隔离保留文件内容，同卷可用空间基本不变。需要真正释放空间时，对指定隔离项生成单独的 `--action purge` 永久清除计划。浏览器报告只能分析数据。

- [可执行规则、数据结构和恢复边界](skills/computer-cleaner/references/rules.md)
- [dua、BleachBit、Czkawka、npkill 引擎适配](skills/computer-cleaner/references/engines.md)
- [Agent 工作流程](skills/computer-cleaner/SKILL.md)

## 验证

```powershell
py -3 -m unittest discover -s tests -v
```

Windows 回归测试在临时夹具内运行，覆盖重复内容、过期计划、文件替换、链接与目录联接、文件占用、恢复冲突、中断重试、隔离及永久清除。外部 CLI 按需安装。真实适配测试使用 dua 3.1.1、BleachBit 6.0.6（Firefox 预览空配置）、Czkawka 12.0.2（重复和相似图组）、npkill 1.0.0（开发依赖目录）。浏览器使用 Chrome 验证离线渲染、筛选、目标变化与窄屏布局。

## GitHub、Gitee 与后续 skills

[GitHub 主仓库](https://github.com/liuliangsong/liu-agent-skills) 维护代码、测试和 PR。[Gitee 镜像](https://gitee.com/liu-liangsong/liu-agent-skills) 提供国内分发入口。以后在 `skills/<新技能名>/SKILL.md` 增加新技能，补齐测试并更新上方目录。

每款技能使用独立发布标签，例如 `computer-cleaner-v0.1.0`。发版时在 GitHub 和 Gitee 核对同一标签指向的提交，并分别上传面向下载用户的 ZIP。Git 镜像同步分支和标签，平台 Release 附件需要另行维护。[Gitee 镜像文档](https://help.gitee.com/repository/settings/sync-between-gitee-github)

## 许可

本仓库原创代码采用 [MIT](LICENSE)。内置 Vue 3.5.13 的 [MIT 许可](skills/computer-cleaner/assets/Vue-LICENSE.txt) 随包提供。其他引擎通过本机 CLI 调用，保留各自许可证。

