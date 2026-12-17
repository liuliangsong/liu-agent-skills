"""Windows Desktop App Screenshot & Screen-Recording Helper (with privacy mask).

Captures clean foreground screenshots or gdigrab MP4 clips of a running Windows
application window (e.g., WorkBuddy, Chrome, Edge) and optionally frames output
at 1440x810 (16:9) with privacy masking.
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

DEFAULT_FFMPEG_CANDIDATES = [
    r"C:\Users\Administrator\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe",
]


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    for candidate in DEFAULT_FFMPEG_CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    raise FileNotFoundError("ffmpeg executable not found")


def get_window_bounds(process_filter: str) -> tuple[int, int, int, int, str]:
    if os.name != "nt":
        raise OSError("capture_window.py only supports Windows hosts")

    ps = rf"""
$code = @"
using System;
using System.Runtime.InteropServices;
public static class WCap {{
    [StructLayout(LayoutKind.Sequential)]
    public struct RECT {{ public int Left; public int Top; public int Right; public int Bottom; }}
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT r);
    [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attr, out RECT r, int sz);
    public static RECT Bounds(IntPtr hwnd) {{
        RECT r;
        if (DwmGetWindowAttribute(hwnd, 9, out r, Marshal.SizeOf(typeof(RECT))) != 0 || (r.Right - r.Left) <= 0)
            GetWindowRect(hwnd, out r);
        return r;
    }}
}}
"@
Add-Type -TypeDefinition $code -ErrorAction Stop
[WCap]::SetProcessDPIAware() | Out-Null
$p = Get-Process | Where-Object {{ $_.ProcessName -like '*{process_filter}*' -and $_.MainWindowHandle -ne [IntPtr]::Zero }} | Select-Object -First 1
if (-not $p) {{ exit 2 }}
$h = $p.MainWindowHandle
if ([WCap]::IsIconic($h)) {{ [WCap]::ShowWindow($h, 9) | Out-Null }} else {{ [WCap]::ShowWindow($h, 5) | Out-Null }}
[WCap]::SetForegroundWindow($h) | Out-Null
Start-Sleep -Milliseconds 650
$r = [WCap]::Bounds($h)
Write-Output "$($r.Left)|$($r.Top)|$($r.Right - $r.Left)|$($r.Bottom - $r.Top)|$($p.MainWindowTitle)"
"""
    proc = subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps],
        capture_output=True,
        text=True,
        check=True,
    )
    line = proc.stdout.strip().splitlines()[-1]
    left, top, w, h, title = line.split("|", 4)
    return int(left), int(top), int(w), int(h), title


def capture_window(
    process_filter: str,
    mode: str,
    output: Path,
    duration: float = 5.0,
    mask: tuple[int, int, int, int] | None = None,
    frame_16x9: bool = True,
) -> Path:
    ffmpeg_bin = find_ffmpeg()
    left, top, width, height, _ = get_window_bounds(process_filter)
    # Even dimensions for H.264 compatibility
    width = width - (width % 2)
    height = height - (height % 2)
    output.parent.mkdir(parents=True, exist_ok=True)

    filters: list[str] = []
    if mask:
        mx, my, mw, mh = mask
        filters.append(f"drawbox=x={mx}:y={my}:w={mw}:h={mh}:color=0xFAFAFA@1:t=fill")

    with tempfile.TemporaryDirectory() as tmp:
        raw_out = Path(tmp) / ("raw.png" if mode == "screenshot" else "raw.mp4")
        gdigrab_cmd = [
            ffmpeg_bin,
            "-y",
            "-f",
            "gdigrab",
            "-framerate",
            "30",
            "-offset_x",
            str(left),
            "-offset_y",
            str(top),
            "-video_size",
            f"{width}x{height}",
        ]
        if mode == "screenshot":
            gdigrab_cmd += ["-i", "desktop", "-frames:v", "1", str(raw_out)]
        else:
            gdigrab_cmd += [
                "-t",
                f"{duration:.2f}",
                "-i",
                "desktop",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                str(raw_out),
            ]
        subprocess.run(gdigrab_cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

        if frame_16x9:
            mask_chain = ",".join(filters) + "," if filters else ""
            # Fit inside 1440x810 soft #EEF2F9 studio frame preserving aspect ratio
            flt = (
                f"[0:v]{mask_chain}scale=w=1380:h=780:force_original_aspect_ratio=decrease[fg];"
                f"[1:v][fg]overlay=(W-w)/2:(H-h)/2"
            )
            post_cmd = [
                ffmpeg_bin,
                "-y",
                "-i",
                str(raw_out),
                "-f",
                "lavfi",
                "-i",
                f"color=c=0xEEF2F9:s=1440x810:d={1 if mode == 'screenshot' else duration:.2f}",
                "-filter_complex",
                flt,
            ]
            if mode == "screenshot":
                post_cmd += ["-frames:v", "1", str(output)]
            else:
                post_cmd += ["-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", str(output)]
            subprocess.run(post_cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        else:
            if filters:
                flt_cmd = [ffmpeg_bin, "-y", "-i", str(raw_out), "-vf", ",".join(filters), str(output)]
                subprocess.run(flt_cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            else:
                shutil.copy2(raw_out, output)
    return output


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Capture Windows application screenshot or video clip")
    parser.add_argument("--process", required=True, help="Process name filter, e.g. WorkBuddy")
    parser.add_argument("--mode", choices=["screenshot", "video"], default="screenshot")
    parser.add_argument("--duration", type=float, default=5.0)
    parser.add_argument("--mask", help="Privacy mask rect x,y,w,h")
    parser.add_argument("--no-frame-16x9", action="store_true")
    parser.add_argument("--output", required=True)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    mask = tuple(int(v) for v in args.mask.split(",")) if args.mask else None
    out = capture_window(
        process_filter=args.process,
        mode=args.mode,
        output=Path(args.output),
        duration=args.duration,
        mask=mask,  # type: ignore[arg-type]
        frame_16x9=not args.no_frame_16x9,
    )
    print(f"Captured {args.mode} -> {out}")


if __name__ == "__main__":
    main()
