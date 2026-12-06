# 选择扫描引擎

基础扫描使用 Python 标准库。引擎均按需启用，使用已经安装且在 PATH 中的程序，固定参数、无交互，单次超时 150 秒。单个适配器失败会留下状态，基础盘点仍可用。建议先对小目录验证版本。Windows 可用 PowerShell 的 `Get-Command` 核对来源。项目没有捆绑这些引擎。

| 选项 | 适用场景 | 运行方式与结果 |
|---|---|---|
| 默认 | 快速分类、低风险候选、开发依赖占用 | Python 读取文件元数据；常见项目目录计入开发缓存，属于只读诊断 |
| `--engine dua` | 交叉检查某个目录的占用 | 运行本机 [dua-cli](https://github.com/Byron/dua-cli) 的 aggregate 子命令，保存摘要；使用同一个绝对路径 |
| `--engine bleachbit` | 用户要求预览 Firefox 缓存 | [BleachBit CLI](https://docs.bleachbit.org/doc/command-line-interface/) 的固定 `--preview firefox.cache`；这是应用默认配置范围，独立于 `--root`。预览输出截取末 4000 字符。只在该范围获准时启用 |
| `--duplicates` | 精确重复文件 | 在指定目录按大小分桶，再进行 SHA-256，读取预算 512 MiB。只展示同组路径。受预算影响时报告跳过数量 |
| `--engine czkawka` | 用外部引擎查找内容重复 | [Czkawka CLI](https://github.com/qarmin/czkawka) 的 dup/hash 模式，解析分组 JSON。程序名为 czkawka_cli，Windows 官方下载文件可重命名为 czkawka_cli.exe |
| `--engine images` | 查找相似图片 | Czkawka 的 image 模式，显示需人工复核的候选组。相似度不证明内容相同 |
| `--engine npkill` | 盘点开发项目中的依赖目录 | [npkill](https://github.com/voidcosmos/npkill) 的 JSON 与 dry-run 模式。需要同时支持两个选项的版本。Windows 的 npm shim 解析为已安装的 Node.js 包入口 |

各外部引擎有各自的遍历与缓存行为。原生扫描的目录项上限和哈希预算只约束 Python 扫描。指定外部引擎时优先选定窄范围，外部结果单列，避免和原生分类重复累加。引擎输出、文件名和 AI 分析备注均为展示数据。原生执行器只接受内部扫描生成的白名单候选 ID。

