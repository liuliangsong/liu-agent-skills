"""Environment preflight check & smart CUDA/CPU bootstrapper for AI video template skills."""

from __future__ import annotations

import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def refresh_windows_path() -> None:
    """Refresh process PATH from Machine and User registry keys on Windows."""
    if os.name != "nt":
        return
    try:
        import winreg

        parts: list[str] = []
        for root, subkey in [
            (winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
            (winreg.HKEY_CURRENT_USER, r"Environment"),
        ]:
            try:
                with winreg.OpenKey(root, subkey) as key:
                    val, _ = winreg.QueryValueEx(key, "Path")
                    if val:
                        parts.append(str(val))
            except OSError:
                continue
        if parts:
            os.environ["PATH"] = ";".join(parts) + ";" + os.environ.get("PATH", "")
    except Exception:
        pass


def run_capture(cmd: list[str], cwd: Path | None = None) -> tuple[int, str]:
    """Run a command and return (returncode, combined output)."""
    try:
        res = subprocess.run(
            cmd,
            cwd=str(cwd) if cwd else None,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=30,
        )
        out = (res.stdout or "") + ("\n" + res.stderr if res.stderr else "")
        return res.returncode, out.strip()
    except Exception as exc:
        return 1, str(exc)


def find_real_python() -> tuple[str | None, str | None]:
    """Find a real Python 3.10+ interpreter, avoiding Windows Store stubs."""
    candidates: list[str] = []
    if sys.executable and "WindowsApps" not in sys.executable:
        candidates.append(sys.executable)

    which_py = shutil.which("python")
    if which_py and "WindowsApps" not in which_py:
        candidates.append(which_py)

    if os.name == "nt":
        local_app = os.environ.get("LOCALAPPDATA", "")
        for ver in ["Python312", "Python311", "Python310"]:
            for base in [Path(local_app) / "Programs" / "Python" / ver, Path("C:/") / ver, Path("C:/Program Files") / ver]:
                exe = base / "python.exe"
                if exe.is_file():
                    candidates.append(str(exe))
    else:
        for name in ["python3.11", "python3.12", "python3.10", "python3"]:
            found = shutil.which(name)
            if found:
                candidates.append(found)

    seen: set[str] = set()
    for exe in candidates:
        norm = str(Path(exe))
        if norm in seen or not Path(norm).is_file():
            continue
        seen.add(norm)
        rc, out = run_capture([norm, "-c", "import sys; print(f'{sys.version_info[0]}.{sys.version_info[1]}.{sys.version_info[2]}')"])
        if rc == 0 and out:
            parts = out.splitlines()[0].strip().split(".")
            if len(parts) >= 2 and int(parts[0]) == 3 and int(parts[1]) >= 10:
                return norm, out.splitlines()[0].strip()
    return None, None


def detect_nvidia_gpu() -> dict[str, Any]:
    """Detect NVIDIA GPU presence via nvidia-smi."""
    smi = shutil.which("nvidia-smi")
    if not smi:
        return {"present": False, "name": None, "vram_mib": None}
    rc, out = run_capture([smi, "--query-gpu=name,memory.total", "--format=csv,noheader"])
    if rc != 0 or not out:
        return {"present": False, "name": None, "vram_mib": None}
    first = out.splitlines()[0]
    cols = [c.strip() for c in first.split(",")]
    name = cols[0] if cols else "NVIDIA GPU"
    vram = cols[1] if len(cols) > 1 else None
    return {"present": True, "name": name, "vram_mib": vram}


def resolve_device_plan(gpu_info: dict[str, Any], requested: str = "auto") -> dict[str, str]:
    """Choose cuda/float16 vs cpu/int8 and download note based on GPU availability."""
    use_cuda = gpu_info.get("present", False) if requested == "auto" else (requested == "cuda")
    if use_cuda:
        return {
            "device": "cuda",
            "compute_type": "float16",
            "profile": "gpu-cuda124",
            "approx_download": "~2.6 GB (PyTorch CUDA 12.4 + faster-whisper + cuDNN)",
        }
    return {
        "device": "cpu",
        "compute_type": "int8",
        "profile": "cpu-lightweight",
        "approx_download": "~250 MB (faster-whisper + soundfile, no CUDA PyTorch required)",
    }


def detect_environment(workspace: Path, device_pref: str = "auto") -> dict[str, Any]:
    """Run read-only environment inspection for the studio workspace."""
    refresh_windows_path()
    ws = workspace.resolve()
    gpu = detect_nvidia_gpu()
    plan = resolve_device_plan(gpu, device_pref)

    py_exe, py_ver = find_real_python()
    ffmpeg_path = shutil.which("ffmpeg")
    ffprobe_path = shutil.which("ffprobe")
    node_path = shutil.which("node")
    pnpm_path = shutil.which("pnpm") or shutil.which("pnpm.cmd")

    node_ver = None
    if node_path:
        rc, out = run_capture([node_path, "-v"])
        if rc == 0:
            node_ver = out.splitlines()[0].strip()

    venv_py = ws / ".venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    venv_exists = venv_py.is_file()
    faster_whisper_ok = False
    cuda_torch_ok = False
    depth_ready = False

    if venv_exists:
        rc, out = run_capture(
            [
                str(venv_py),
                "-c",
                "import faster_whisper; "
                "torch_ok=False; depth_ok=False\n"
                "try:\n import torch; torch_ok=torch.cuda.is_available()\n"
                "except Exception: pass\n"
                "try:\n import transformers, PIL; depth_ok=True\n"
                "except Exception: pass\n"
                "print('FW_OK', torch_ok, depth_ok)",
            ]
        )
        if rc == 0 and "FW_OK" in out:
            parts = out.splitlines()[-1].split()
            faster_whisper_ok = True
            cuda_torch_ok = len(parts) > 1 and parts[1] == "True"
            depth_ready = len(parts) > 2 and parts[2] == "True"

    blender_path = shutil.which("blender")
    local_tools = ws / "tools"
    if not blender_path and local_tools.is_dir():
        hits = sorted(local_tools.rglob("blender.exe" if os.name == "nt" else "blender"), reverse=True)
        if hits:
            blender_path = str(hits[0])
    if not blender_path and os.name == "nt":
        for root in [Path("C:/Program Files/Blender Foundation")]:
            if root.is_dir():
                hits = sorted(root.glob("Blender*/blender.exe"), reverse=True)
                if hits:
                    blender_path = str(hits[0])
                    break

    studio_dir = ws / "studio"
    studio_pkg = (studio_dir / "package.json").is_file()
    studio_modules = (studio_dir / "node_modules").is_dir()

    missing: list[str] = []
    if not ffmpeg_path or not ffprobe_path:
        missing.append("ffmpeg")
    if not py_exe:
        missing.append("python>=3.10")
    if not node_path:
        missing.append("node>=20")
    if not pnpm_path:
        missing.append("pnpm")
    if not venv_exists or not faster_whisper_ok:
        missing.append(f"python-venv({plan['profile']})")
    if not studio_pkg:
        missing.append("studio-template")
    if not studio_modules:
        missing.append("studio-node_modules")

    return {
        "os": platform.system(),
        "workspace": str(ws),
        "gpu": gpu,
        "recommended_device": plan["device"],
        "recommended_compute_type": plan["compute_type"],
        "profile": plan["profile"],
        "approx_download": plan["approx_download"],
        "tools": {
            "python": {"installed": bool(py_exe), "path": py_exe, "version": py_ver},
            "ffmpeg": {"installed": bool(ffmpeg_path and ffprobe_path), "path": ffmpeg_path},
            "node": {"installed": bool(node_path), "path": node_path, "version": node_ver},
            "pnpm": {"installed": bool(pnpm_path), "path": pnpm_path},
            "blender": {"installed": bool(blender_path), "path": blender_path, "optional": True},
        },
        "venv": {
            "exists": venv_exists,
            "python": str(venv_py),
            "faster_whisper_ready": faster_whisper_ok,
            "cuda_available": cuda_torch_ok,
            "depth_ready": depth_ready,
        },
        "studio": {
            "path": str(studio_dir),
            "template_present": studio_pkg,
            "node_modules_present": studio_modules,
        },
        "missing": missing,
        "ready": len(missing) == 0,
    }


def run_stream(cmd: list[str], cwd: Path | None = None) -> None:
    """Run an installation command with live console output."""
    print(f"+ {' '.join(cmd)}")
    subprocess.run(cmd, cwd=str(cwd) if cwd else None, check=True)


def locate_studio_template(script_dir: Path) -> Path | None:
    """Locate bundled studio template relative to this script."""
    candidates = [
        script_dir.parent / "templates" / "studio",
        script_dir.parent / "studio",
    ]
    for cand in candidates:
        if (cand / "package.json").is_file():
            return cand
    return None


def install_environment(workspace: Path, device_pref: str = "auto", mirror: str = "china") -> dict[str, Any]:
    """Install missing system tools, Python venv dependencies, and Remotion studio."""
    ws = workspace.resolve()
    ws.mkdir(parents=True, exist_ok=True)
    report = detect_environment(ws, device_pref=device_pref)

    # 1. Install missing OS tools
    if os.name == "nt":
        winget = shutil.which("winget")
        if winget:
            if not report["tools"]["ffmpeg"]["installed"]:
                run_stream([winget, "install", "--id", "Gyan.FFmpeg", "-e", "--accept-source-agreements", "--accept-package-agreements"])
            if not report["tools"]["python"]["installed"]:
                run_stream([winget, "install", "--id", "Python.Python.3.11", "-e", "--accept-source-agreements", "--accept-package-agreements"])
            if not report["tools"]["node"]["installed"]:
                run_stream([winget, "install", "--id", "OpenJS.NodeJS.LTS", "-e", "--accept-source-agreements", "--accept-package-agreements"])
            refresh_windows_path()
    elif platform.system() == "Darwin":
        brew = shutil.which("brew")
        if brew:
            if not report["tools"]["ffmpeg"]["installed"]:
                run_stream([brew, "install", "ffmpeg"])
            if not report["tools"]["python"]["installed"]:
                run_stream([brew, "install", "python@3.11"])
            if not report["tools"]["node"]["installed"]:
                run_stream([brew, "install", "node"])

    report = detect_environment(ws, device_pref=device_pref)
    py_exe = report["tools"]["python"]["path"]
    if not py_exe:
        raise RuntimeError("Python 3.10+ is required and could not be located automatically.")

    # 2. Setup Python .venv & audio dependencies
    venv_dir = ws / ".venv"
    venv_py = venv_dir / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    if not venv_py.is_file():
        run_stream([py_exe, "-m", "venv", str(venv_dir)])

    pypi_args = ["-i", "https://pypi.tuna.tsinghua.edu.cn/simple"] if mirror == "china" else []
    run_stream([str(venv_py), "-m", "pip", "install", "--upgrade", "pip", *pypi_args])

    if not report["venv"]["faster_whisper_ready"]:
        if report["recommended_device"] == "cuda":
            torch_idx = (
                "https://mirrors.nju.edu.cn/pytorch/whl/cu124"
                if mirror == "china"
                else "https://download.pytorch.org/whl/cu124"
            )
            run_stream([str(venv_py), "-m", "pip", "install", "torch", "torchaudio", "--index-url", torch_idx])
            pkgs = ["faster-whisper>=1.1.0", "soundfile>=0.12.1", "numpy>=1.26.0", "scipy>=1.11.0", "transformers>=4.46.0", "pillow>=10.0.0", "nvidia-cublas-cu12", "nvidia-cudnn-cu12"]
        else:
            pkgs = ["faster-whisper>=1.1.0", "soundfile>=0.12.1", "numpy>=1.26.0", "scipy>=1.11.0", "transformers>=4.46.0", "pillow>=10.0.0"]
        run_stream([str(venv_py), "-m", "pip", "install", *pkgs, *pypi_args])

    # 3. Ensure pnpm & Remotion studio
    npm_cmd = shutil.which("npm") or shutil.which("npm.cmd")
    pnpm_cmd = shutil.which("pnpm") or shutil.which("pnpm.cmd")
    if not pnpm_cmd and npm_cmd:
        run_stream([npm_cmd, "install", "-g", "pnpm"])
        refresh_windows_path()
        pnpm_cmd = shutil.which("pnpm") or shutil.which("pnpm.cmd")

    studio_dir = ws / "studio"
    if not (studio_dir / "package.json").is_file():
        src_studio = locate_studio_template(Path(__file__).resolve().parent)
        if not src_studio:
            raise RuntimeError("Could not find bundled templates/studio to initialize workspace.")
        shutil.copytree(src_studio, studio_dir, dirs_exist_ok=True)

    if not (studio_dir / "node_modules").is_dir():
        if not pnpm_cmd:
            raise RuntimeError("pnpm is required to install Remotion studio dependencies.")
        run_stream([pnpm_cmd, "install"], cwd=studio_dir)

    sfx_dir = studio_dir / "public" / "sfx"
    gen_sfx_script = Path(__file__).resolve().parent / "gen_sfx.py"
    if gen_sfx_script.is_file() and (not (sfx_dir / "whoosh.wav").is_file() or not (sfx_dir / "riser.wav").is_file()):
        run_stream([str(venv_py), str(gen_sfx_script), "--out", str(sfx_dir)])

    return detect_environment(ws, device_pref=device_pref)


def main() -> None:
    parser = argparse.ArgumentParser(description="Check and bootstrap AI video template environment.")
    parser.add_argument("--workspace", default=".", help="Target studio workspace directory")
    parser.add_argument("--check", action="store_true", help="Only inspect environment (default)")
    parser.add_argument("--install", action="store_true", help="Install missing dependencies")
    parser.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    parser.add_argument("--mirror", choices=["china", "official"], default="china")
    parser.add_argument("--json", action="store_true", help="Print machine-readable JSON")
    args = parser.parse_args()

    ws = Path(args.workspace)
    if args.install:
        result = install_environment(ws, device_pref=args.device, mirror=args.mirror)
    else:
        result = detect_environment(ws, device_pref=args.device)

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"Workspace : {result['workspace']}")
        print(f"GPU       : {result['gpu']['name'] or 'None detected'} -> profile={result['profile']}")
        print(f"Ready     : {result['ready']}")
        if result["missing"]:
            print(f"Missing   : {', '.join(result['missing'])}")
            print(f"Download  : {result['approx_download']}")


if __name__ == "__main__":
    main()
