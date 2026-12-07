"""Bounded, metadata-first inventory. Only explicitly named rules can mutate files."""
import hashlib
import os
import re
import shutil
import stat
import sys
import time
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

LABELS = {"temp": "临时文件", "dev": "开发缓存", "browser": "浏览器缓存",
          "diagnostic": "故障诊断", "personal": "个人与应用数据", "other": "一般文件"}
REASONS = {"temp": "用户临时目录直属 .tmp 文件，至少 14 天未修改",
           "dev": "开发依赖或构建缓存；重新构建可能需要网络",
           "browser": "浏览器缓存路径；仅统计，不涉及账号或历史",
           "diagnostic": "故障诊断数据；可能用于排查程序崩溃",
           "personal": "个人文件或通信数据；仅作占用分析",
           "other": "未命中可清理规则；保留原文件"}
DAY = 86400
INSIGHTS = {
    "wechat": ("微信本地数据", "聊天附件和离线文件可能只有本地副本；可在微信内检查存储管理。"),
    "dependencies": ("项目依赖目录", "重装依赖需要项目配置、包源和网络；先确认项目能重新安装。"),
    "virtual-disk": ("虚拟磁盘", "可能包含 WSL、Docker 或虚拟机文件；先识别所属程序和其中的数据。"),
    "downloads": ("下载目录", "安装包和资料可能需要保留；可以按大小筛选后逐项检查。"),
}


@lru_cache(maxsize=1)
def local_data():
    if os.name == "nt":
        import ctypes
        buf = ctypes.create_unicode_buffer(32768)
        if ctypes.windll.shell32.SHGetFolderPathW(None, 28, None, 0, buf) != 0:
            raise OSError("无法读取 LocalAppData")
        return Path(buf.value)
    return Path.home() / ".local/share"


def temp_root():
    return local_data() / "Temp"


def default_roots():
    if os.name != "nt":
        return [Path.home() / ".cache"]
    base = local_data()
    return [p for p in (temp_root(), base / "npm-cache", base / "pip/Cache", base / "CrashDumps",
                         base / "Mozilla/Firefox/Profiles",
                         base / "Google/Chrome/User Data/Default/Cache",
                         base / "Microsoft/Edge/User Data/Default/Cache") if p.is_dir()]


def linked(s):
    return stat.S_ISLNK(s.st_mode) or bool(getattr(s, "st_file_attributes", 0) & 0x400)


def guarded(path):
    """Walk ancestors top down; a junction anywhere invalidates the input."""
    for part in [*reversed(path.parents), path]:
        if linked(part.lstat()):
            raise ValueError("链接或重解析点: " + str(part))


def identity(s):
    return [s.st_dev, s.st_ino, s.st_size, s.st_mtime_ns]


def cleanup_rule(p):
    if os.name != "nt":
        return None
    if p.parent == temp_root() and p.suffix.lower() == ".tmp":
        return "temp", 14, REASONS["temp"], "routine"
    base = local_data()
    if p.parent == base / "npm-cache/_logs" and p.name.lower().endswith("-debug-0.log"):
        return "dev", 30, "npm 默认缓存中超过 30 天的调试日志；可能失去旧错误的诊断信息", "diagnostics"
    if p.parent == base / "CrashDumps" and re.fullmatch(r".+\.exe\.\d+\.dmp", p.name, re.IGNORECASE):
        return "diagnostic", 30, "超过 30 天的应用崩溃转储；清除后无法用这份转储排查崩溃", "diagnostics"
    profiles = base / "Mozilla/Firefox/Profiles"
    if p.is_relative_to(profiles):
        parts = p.relative_to(profiles).parts
        if (len(parts) == 4 and [v.lower() for v in parts[1:3]] == ["cache2","entries"]
                and re.fullmatch(r"[0-9A-Fa-f]{40}", parts[3])):
            return "browser", 30, "Firefox 本地缓存条目至少 30 天未修改；以后可能重新下载", "routine"
    return None


def matches_rule(rule, s):
    return bool(rule and stat.S_ISREG(s.st_mode) and s.st_nlink == 1 and not linked(s)
                and not getattr(s, "st_file_attributes", 0) & 0x1A00
                and s.st_ino != 0 and s.st_size > 0 and s.st_mtime <= time.time() - rule[1] * DAY)


def eligible(p, s):
    return matches_rule(cleanup_rule(p), s)


def category(p):
    parts = {x.casefold() for x in p.parts}
    if parts & {"wechat files", "xwechat_files", "filestorage"}:
        return "personal"
    if parts & {"node_modules", "npm-cache", ".gradle", ".next", "target", "__pycache__", "pip"}:
        return "dev"
    if parts & {"chrome", "edge", "firefox"} and parts & {"cache", "cache2", "code cache"}:
        return "browser"
    if parts & {"documents", "downloads", "pictures"}:
        return "personal"
    return "other"


def insight(p):
    parts = {x.casefold() for x in p.parts}
    if parts & {"wechat files", "xwechat_files", "filestorage"}:
        return "wechat"
    if p.suffix.lower() in {".vhd", ".vhdx", ".vmdk"}:
        return "virtual-disk"
    if "node_modules" in parts:
        return "dependencies"
    if "downloads" in parts:
        return "downloads"
    return None


def absolute(p):
    return Path(os.path.abspath(os.path.expanduser(p)))


def scan(roots, state, limit=200000, detail=300, duplicates=False, protected=()):
    roots = sorted(set(map(absolute, roots)), key=lambda x: (len(x.parts), str(x).casefold()))
    selected = []
    for p in roots:
        guarded(p)
        if not p.is_dir() or p.is_relative_to(state):
            raise ValueError("扫描根必须是状态目录以外的普通目录")
        if not any(p.is_relative_to(parent) for parent in selected):
            selected.append(p)
    if not selected:
        raise ValueError("没有可扫描目录，请指定 --root")
    counts, sizes, skips = Counter(), Counter(), Counter()
    protected = tuple(sorted(set(map(absolute, protected)), key=str))
    review_sizes, review_counts = Counter(), Counter()
    safe_rows, samples, by_size = [], [], defaultdict(list)
    files = visited = 0
    stack = list(reversed(selected))
    seen_inodes = set()
    while stack and visited < limit:
        folder = stack.pop()
        try:
            guarded(folder)
            with os.scandir(folder) as entries:
                for e in entries:
                    if visited >= limit:
                        skips["扫描预算已满"] += 1
                        break
                    visited += 1
                    p = Path(e.path)
                    if p == state:
                        continue
                    try:
                        s = p.lstat()
                        if linked(s) or getattr(s, "st_file_attributes", 0) & 0x1000:
                            skips["链接或脱机文件"] += 1
                            continue
                        if stat.S_ISDIR(s.st_mode):
                            stack.append(p)
                            continue
                        if not stat.S_ISREG(s.st_mode):
                            continue
                        if s.st_nlink > 1:
                            key = (s.st_dev, s.st_ino)
                            if key in seen_inodes:
                                continue
                            seen_inodes.add(key)
                        rule = cleanup_rule(p)
                        kept = any(p.is_relative_to(root) for root in protected)
                        safe = not kept and matches_rule(rule, s)
                        kind = rule[0] if rule else category(p)
                        level = rule[3] if safe else None
                        reason = "用户指定保留；仅统计占用" if kept else rule[2] if safe else REASONS[kind]
                        clue = insight(p) if not safe else None
                        if clue:
                            review_sizes[p.anchor, clue] += s.st_size
                            review_counts[p.anchor, clue] += 1
                        sizes[kind] += s.st_size
                        counts[kind] += 1
                        files += 1
                        row = {"id": "F" + str(files), "path": str(p), "size": s.st_size,
                               "category": kind, "risk": "low" if level == "routine" else "review",
                               "reason": reason, "volume": p.anchor, "level": level,
                               "protected": kept, "identity": identity(s), "eligible": safe}
                        if safe:
                            safe_rows.append(row)
                        else:
                            samples.append(row)
                            if len(samples) >= 2 * detail:
                                samples = sorted(samples, key=lambda r: -r["size"])[:detail]
                        if duplicates and not kept and s.st_size and s.st_nlink == 1:
                            by_size[s.st_size].append((p, identity(s)))
                    except OSError:
                        skips["无法读取文件"] += 1
        except (OSError, ValueError):
            skips["无法读取目录"] += 1
    if stack and visited >= limit:
        skips["扫描预算已满"] = 1
    groups = []
    if duplicates:
        budget = 512 * 1024**2
        for size, entries in sorted(by_size.items(), reverse=True):
            if len(entries) < 2:
                continue
            hashes = defaultdict(list)
            for p, expected in entries:
                if size > budget:
                    skips["哈希预算不足"] += 1
                    continue
                try:
                    guarded(p)
                    with p.open("rb") as stream:
                        if identity(os.fstat(stream.fileno())) != expected:
                            continue
                        digest = hashlib.sha256()
                        remaining = size
                        while remaining:
                            data = stream.read(min(1024**2, remaining))
                            if not data:
                                break
                            digest.update(data)
                            remaining -= len(data)
                        budget -= size
                        if not remaining and identity(os.fstat(stream.fileno())) == expected:
                            hashes[digest.hexdigest()].append(str(p))
                except (OSError, ValueError):
                    skips["哈希读取失败"] += 1
            groups.extend({"engine": "sha256", "paths": paths, "size": size}
                          for paths in hashes.values() if len(paths) > 1)
    volumes = {}
    for root in selected:
        disk = shutil.disk_usage(root)
        volumes[root.anchor] = {"total": disk.total, "free": disk.free}
    return {"schema": 2, "roots": list(map(str, selected)), "files": files,
            "volumes": volumes, "skips": dict(skips), "eligible_bytes": sum(r["size"] for r in safe_rows),
            "partial": bool(skips["扫描预算已满"] or skips["无法读取目录"] or skips["无法读取文件"]),
            "protected": list(map(str, protected)),
            "insights": [{"volume": vol, "key": clue, "label": INSIGHTS[clue][0],
                          "advice": INSIGHTS[clue][1], "bytes": size, "count": review_counts[vol, clue]}
                         for (vol, clue), size in review_sizes.most_common()],
            "categories": [{"key": k, "name": LABELS[k], "size": sizes[k], "count": counts[k]}
                           for k in LABELS],
            "rows": safe_rows + sorted(samples, key=lambda r: -r["size"])[:detail],
            "duplicates": groups, "engines": [], "platform": sys.platform}

