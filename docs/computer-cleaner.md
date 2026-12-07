# Computer Cleaner 使用指南

[返回技能集合](../README.md)

本技能提供磁盘诊断、Orbit 离线驾驶舱及经用户确认的 Windows 文件隔离与恢复。

v0.2.0 新增逐卷空间建议、保留路径、占用热点和旧崩溃转储复核。现有 SQLite 扫描记录可继续读取。要使用保留路径和占用热点，对目标目录重新扫描一次。

![Orbit 磁盘驾驶舱的模拟快照](dashboard.png)

## 在两分钟内体验

解压发布包，在仓库根目录打开 PowerShell。需要 Python 3.10 或更新版本，基础功能只用标准库；前端随包提供。以下示例使用 Windows Python 启动器。只有 `python` 命令的环境可将 `py -3` 换成 `python`。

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

## 按目标腾空间

用扫描结果返回的 `id` 替换 `SCAN_ID`。每次建议只面向一个卷，可以选择目标是「再腾多少」或「总共需要多少可用空间」。

```powershell
py -3 $cli scan --protect 'C:\路径\要保留的目录' --html my-storage.html
py -3 $cli recommend --scan SCAN_ID --volume C: --reclaim-gib 8
py -3 $cli recommend --scan SCAN_ID --volume C: --target-free-gib 20
```

建议包含候选 ID、逻辑大小、距离目标的差额和只读占用热点。默认优先临时文件和可重建缓存，应用崩溃转储和 npm 调试日志需显式使用 `--include-diagnostics` 才会纳入建议。报告可以切换两种目标和诊断资料选项。微信、虚拟磁盘、项目依赖和下载文件只提供占用与处理影响说明。

保护范围跟随本次扫描，受保护文件继续计入占用。重新扫描时，继续传入需要保留的路径。要为推荐项生成实际计划，先从 `recommended_ids` 中选定文件，再按下面的预览流程核对路径和影响。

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

默认候选凑不够时，Windows 存储设置中的「清理建议」可用于复核系统管理的项目。 [Windows 官方释放磁盘空间指南](https://support.microsoft.com/en-us/windows/free-up-drive-space-in-windows-85529ccb-c365-490d-b548-831022bc9b32)

- [可执行规则、数据结构和恢复边界](../skills/computer-cleaner/references/rules.md)
- [dua、BleachBit、Czkawka、npkill 引擎适配](../skills/computer-cleaner/references/engines.md)
- [Agent 工作流程](../skills/computer-cleaner/SKILL.md)

## 验证

```powershell
py -3 -m unittest discover -s tests -v
```

Windows 回归测试在临时夹具内运行，覆盖重复内容、过期计划、文件替换、链接与目录联接、文件占用、恢复冲突、中断重试、隔离及永久清除。外部 CLI 按需安装。真实适配测试使用 dua 3.1.1、BleachBit 6.0.6（Firefox 预览空配置）、Czkawka 12.0.2（重复和相似图组）、npkill 1.0.0（开发依赖目录）。浏览器使用 Chrome 验证离线渲染、筛选、目标变化与窄屏布局。

## 设计参考

- Mole 的预演、按项审计和执行前复核帮助定义了确认流程。Computer Cleaner 用扫描 ID 和文件 ID 固定选区。 [Mole Agent Skill](https://github.com/tw93/Mole/blob/main/skills/mole/SKILL.md)
- Khazix Storage Analyzer 的路径说明和风险分层用于参考报告的阅读顺序。Orbit 先显示目标差额，再说明候选和占用热点。 [Khazix Storage Analyzer](https://github.com/KKKKhazix/khazix-skills/tree/main/storage-analyzer)
- BleachBit 可按清理项预览。此处的适配仍限于固定 Firefox 缓存预览。 [BleachBit CLI](https://docs.bleachbit.org/doc/command-line-interface/)
