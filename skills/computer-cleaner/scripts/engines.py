"""Optional local engines. Reports are advisory and never become executable plans."""
import json
import locale
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from inventory import guarded


def executable(name):
    path = shutil.which(name)
    if path:
        p = Path(path).absolute()
        if p.parent != Path.cwd() and p.suffix.lower() not in {".bat", ".cmd", ".ps1"}:
            return str(p)
    raise FileNotFoundError("未发现可信安装路径中的 " + name)


def decode(data):
    try:
        return data.decode("utf-8-sig")
    except UnicodeDecodeError:
        return data.decode(locale.getpreferredencoding(False), errors="replace")


def run(args, cwd, success=(0,)):
    proc = subprocess.run(args, cwd=cwd, stdin=subprocess.DEVNULL, capture_output=True,
                          timeout=150, shell=False)
    if proc.returncode not in success:
        raise ValueError(f"引擎退出码 {proc.returncode}: " + decode(proc.stderr or proc.stdout)[-400:])
    return decode(proc.stdout)


def cz_groups(obj):
    if isinstance(obj, dict):
        for v in obj.values():
            yield from cz_groups(v)
    elif isinstance(obj, list):
        if len(obj) > 1 and all(isinstance(i, dict) and "path" in i for i in obj):
            yield obj
        else:
            for v in obj:
                yield from cz_groups(v)


def npkill_prefix():
    # On Windows npm's shell shim cannot be safely invoked with arbitrary folder names.
    shim = shutil.which("npkill")
    if shim and Path(shim).suffix.lower() in {".cmd", ".ps1"}:
        base = Path(shim).absolute().parent
        if base == Path.cwd():
            raise ValueError("请使用已安装的 npkill")
        package = base.parent / "npkill" if base.name == ".bin" else base / "node_modules/npkill"
        entry = json.loads((package / "package.json").read_text(encoding="utf-8"))["bin"]
        target = (package / (entry["npkill"] if isinstance(entry, dict) else entry)).resolve()
        if not target.is_relative_to(package.resolve()):
            raise ValueError("npkill 入口异常")
        return [executable("node"), str(target)]
    return [executable("npkill")]


def inspect_engine(name, root, state):
    result = {"engine": name, "scope": str(root), "status": "ok", "findings": []}
    try:
        with tempfile.TemporaryDirectory(dir=state) as scratch:
            if name == "dua":
                result["text"] = run([executable("dua"), "aggregate", str(root)], scratch)[:4000]
            elif name == "bleachbit":
                result["scope"] = "已安装的 Firefox · firefox.cache（应用默认位置）"
                binary = executable("bleachbit_console" if os.name == "nt" else "bleachbit")
                result["text"] = run([binary, "--preview", "firefox.cache"], scratch)[-4000:]
            elif name == "npkill":
                data = json.loads(run(npkill_prefix() + ["-d", str(root), "--json", "--dry-run"], scratch))
                for item in data["results"]:
                    p = Path(item["path"])
                    if p.is_absolute() and p.is_relative_to(root):
                        result["findings"].append({"paths": [str(p)], "size": item["size"],
                                                   "reason": "开发依赖目录；仅供复核"})
            else:
                binary = executable("czkawka_cli")
                dest = Path(scratch) / "result.json"
                mode = "image" if name == "images" else "dup"
                args = [binary, mode, "-d", str(root), "-C", str(dest)]
                if mode == "dup":
                    args += ["-s", "hash"]
                # Czkawka 12 also returns 11 when the scan finds matching groups.
                run(args, scratch, success=(0, 11))
                raw = json.loads(dest.read_text(encoding="utf-8-sig"))
                for group in cz_groups(raw):
                    paths = [Path(i["path"]) for i in group]
                    if all(p.is_absolute() and p.is_relative_to(root) for p in paths):
                        for p in paths:
                            guarded(p)
                        result["findings"].append({"paths": list(map(str, paths)), "size": group[0].get("size", 0),
                                                   "reason": "相似图片" if mode == "image" else "内容重复"})
                if raw and not result["findings"]:
                    result["text"] = "引擎返回结果，未识别到范围内的文件组；请核对引擎版本和 JSON 格式。"
    except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError) as exc:
        result.update(status="unavailable" if isinstance(exc, FileNotFoundError) else "error",
                      text=str(exc))
    for group in result["findings"]:
        group.update(category={"czkawka":"duplicate","images":"similar-image","npkill":"dev"}[name],
                     risk="review", eligible=False)
    return result

