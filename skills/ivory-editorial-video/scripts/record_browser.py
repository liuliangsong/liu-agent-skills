"""Playwright automated browser recorder + Remotion focusCue exporter.

Records clean 1440x810 web walkthrough MP4 clips alongside timestamped DOM
bounding boxes so Remotion AssetShowcaseScene automatically performs
Screen-Studio zoom/spotlight and cursor tracking.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any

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
    raise FileNotFoundError("ffmpeg executable not found on PATH or WinGet packages")


def find_ffprobe(ffmpeg_bin: str) -> str:
    probe = Path(ffmpeg_bin).with_name("ffprobe.exe" if os.name == "nt" else "ffprobe")
    if probe.is_file():
        return str(probe)
    found = shutil.which("ffprobe")
    if found:
        return found
    return ""


def _resolve_box_pct(
    page: Any,
    selector: str | None,
    width: int,
    height: int,
    fallback: dict[str, float] | None = None,
) -> dict[str, float] | None:
    if selector:
        try:
            loc = page.locator(selector).first
            if loc.count() > 0:
                box = loc.bounding_box(timeout=1800)
                if box and box["width"] > 4 and box["height"] > 4:
                    x_pct = max(1.0, min(96.0, round(box["x"] / width * 100, 2)))
                    y_pct = max(1.0, min(96.0, round(box["y"] / height * 100, 2)))
                    w_pct = max(4.0, min(98.0 - x_pct, round(box["width"] / width * 100, 2)))
                    h_pct = max(4.0, min(98.0 - y_pct, round(box["height"] / height * 100, 2)))
                    return {"xPct": x_pct, "yPct": y_pct, "wPct": w_pct, "hPct": h_pct}
        except Exception:
            pass
    if fallback:
        return {
            "xPct": float(fallback.get("xPct", 20.0)),
            "yPct": float(fallback.get("yPct", 20.0)),
            "wPct": float(fallback.get("wPct", 50.0)),
            "hPct": float(fallback.get("hPct", 30.0)),
        }
    return None


def _looks_like_captcha(page: Any) -> bool:
    try:
        title = (page.title() or "").lower()
        body_text = (page.locator("body").inner_text(timeout=1200) or "")[:500].lower()
        markers = ["verify you are human", "captcha", "turnstile", "hcaptcha", "recaptcha", "人机验证"]
        return any(m in title or m in body_text for m in markers)
    except Exception:
        return False


def run_browser_script(
    script_data: dict[str, Any],
    output_video: Path,
    output_events: Path,
    screenshots_dir: Path,
    width: int = 1440,
    height: int = 810,
) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    output_video.parent.mkdir(parents=True, exist_ok=True)
    output_events.parent.mkdir(parents=True, exist_ok=True)
    screenshots_dir.mkdir(parents=True, exist_ok=True)

    actions: list[dict[str, Any]] = script_data.get("actions", [])
    trim_start_sec = float(script_data.get("trimStartSec", 0.0))
    focus_cues: list[dict[str, Any]] = []
    captured_shots: list[str] = []

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        with sync_playwright() as p:
            browser = None
            for channel in ("chrome", "msedge", None):
                try:
                    kwargs: dict[str, Any] = {"headless": True}
                    if channel:
                        kwargs["channel"] = channel
                    browser = p.chromium.launch(**kwargs)
                    break
                except Exception:
                    continue
            if browser is None:
                raise RuntimeError("No Chrome/Edge browser available for Playwright")

            context = browser.new_context(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
                record_video_dir=str(tmp_path),
                record_video_size={"width": width, "height": height},
                locale="zh-CN",
            )
            page = context.new_page()
            rec_start = time.monotonic()
            page_url = ""

            for act in actions:
                kind = act.get("type", "")
                if kind == "goto":
                    url = act["url"]
                    page_url = url
                    wait_until = act.get("waitUntil", "domcontentloaded")
                    page.goto(url, wait_until=wait_until, timeout=int(act.get("timeoutMs", 25000)))
                    if _looks_like_captcha(page):
                        context.close()
                        browser.close()
                        raise RuntimeError(f"CAPTCHA / human verification detected at {url}")
                elif kind == "wait":
                    page.wait_for_timeout(int(act.get("ms", 1000)))
                elif kind == "scroll":
                    total_dy = int(act.get("deltaY", 500))
                    steps = max(1, int(act.get("steps", 12)))
                    step_delay = max(16, int(act.get("stepMs", 50)))
                    per_step = total_dy / steps
                    for _ in range(steps):
                        page.mouse.wheel(0, per_step)
                        page.wait_for_timeout(step_delay)
                elif kind == "hover":
                    sel = act.get("selector")
                    try:
                        loc = page.locator(sel).first
                        loc.hover(timeout=2000)
                    except Exception:
                        pass
                elif kind == "click":
                    sel = act.get("selector")
                    try:
                        loc = page.locator(sel).first
                        box = _resolve_box_pct(page, sel, width, height, act.get("fallbackBox"))
                        loc.click(timeout=2500)
                        if box:
                            focus_cues.append(
                                {
                                    "atSec": max(0.0, round(time.monotonic() - rec_start - trim_start_sec, 2)),
                                    **box,
                                    "label": act.get("label", ""),
                                    "zoomScale": float(act.get("zoomScale", 1.18)),
                                    "clickRipple": True,
                                }
                            )
                    except Exception:
                        pass
                elif kind == "type":
                    sel = act["selector"]
                    page.locator(sel).first.type(
                        act.get("text", ""), delay=int(act.get("delayMs", 70))
                    )
                elif kind == "focus_selector":
                    box = _resolve_box_pct(
                        page, act.get("selector"), width, height, act.get("fallbackBox")
                    )
                    if box:
                        focus_cues.append(
                            {
                                "atSec": max(0.0, round(time.monotonic() - rec_start - trim_start_sec, 2)),
                                **box,
                                "label": act.get("label", ""),
                                "zoomScale": float(act.get("zoomScale", 1.18)),
                                "clickRipple": bool(act.get("clickRipple", True)),
                                "roughOutline": bool(act.get("roughOutline", True)),
                            }
                        )
                elif kind == "screenshot":
                    fname = act.get("filename", f"shot_{len(captured_shots) + 1}.png")
                    shot_path = screenshots_dir / fname
                    page.screenshot(path=str(shot_path), full_page=False)
                    captured_shots.append(str(shot_path))

            video_obj = page.video
            context.close()
            browser.close()

            raw_webm = Path(video_obj.path()) if video_obj else next(tmp_path.glob("*.webm"), None)
            if not raw_webm or not raw_webm.is_file():
                raise RuntimeError("Playwright failed to produce recorded video file")

            ffmpeg_bin = find_ffmpeg()
            cmd = [
                ffmpeg_bin,
                "-y",
                "-ss",
                f"{max(0.0, trim_start_sec):.3f}",
                "-i",
                str(raw_webm),
                "-r",
                "30",
                "-c:v",
                "libx264",
                "-preset",
                "medium",
                "-crf",
                "18",
                "-pix_fmt",
                "yuv420p",
                "-an",
                str(output_video),
            ]
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)

    duration_sec = 0.0
    ffprobe_bin = find_ffprobe(find_ffmpeg())
    if ffprobe_bin and output_video.is_file():
        probe = subprocess.run(
            [
                ffprobe_bin,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(output_video),
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        try:
            duration_sec = round(float(probe.stdout.strip()), 3)
        except ValueError:
            duration_sec = 0.0

    result = {
        "url": page_url,
        "videoPath": str(output_video),
        "durationSec": duration_sec,
        "width": width,
        "height": height,
        "focusCues": focus_cues,
        "screenshots": captured_shots,
    }
    output_events.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Playwright automated browser walkthrough recorder")
    parser.add_argument("--script", required=True, help="Path to JSON actions file")
    parser.add_argument("--output-video", required=True, help="Output MP4 path")
    parser.add_argument("--output-events", required=True, help="Output events JSON path")
    parser.add_argument("--screenshots-dir", required=True, help="Directory for captured PNGs")
    parser.add_argument("--width", type=int, default=1440)
    parser.add_argument("--height", type=int, default=810)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    script_data = json.loads(Path(args.script).read_text(encoding="utf-8-sig"))
    res = run_browser_script(
        script_data=script_data,
        output_video=Path(args.output_video),
        output_events=Path(args.output_events),
        screenshots_dir=Path(args.screenshots_dir),
        width=args.width,
        height=args.height,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
