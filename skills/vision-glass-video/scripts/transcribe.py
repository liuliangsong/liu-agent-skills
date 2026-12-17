"""GPU-accelerated voiceover transcription using faster-whisper on RTX 4060."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any


def register_nvidia_dll_dirs() -> None:
    """Register pip-installed NVIDIA cuBLAS/cuDNN bin directories on Windows."""
    if os.name != "nt":
        return
    venv_site = Path(sys.prefix) / "Lib" / "site-packages" / "nvidia"
    if not venv_site.exists():
        return
    for bin_dir in venv_site.glob("*/bin"):
        if bin_dir.is_dir():
            os.add_dll_directory(str(bin_dir))
            os.environ["PATH"] = f"{bin_dir};{os.environ.get('PATH', '')}"


def probe_duration(audio_path: Path) -> float:
    """Probe media duration in seconds using ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", check=True)
    return float(res.stdout.strip())


def format_ts(sec: float) -> str:
    """Format seconds as MM:SS.cc."""
    mins = int(sec // 60)
    rem = sec - mins * 60
    return f"{mins:02d}:{rem:05.2f}"


def resolve_runtime_device(device: str, compute_type: str) -> tuple[str, str]:
    """Auto-select CUDA float16 when available, otherwise fall back to CPU int8."""
    if device == "auto":
        try:
            import ctranslate2

            if ctranslate2.get_cuda_device_count() > 0:
                resolved_device = "cuda"
            else:
                resolved_device = "cpu"
        except Exception:
            resolved_device = "cpu"
    else:
        resolved_device = device

    if compute_type == "auto":
        resolved_compute = "float16" if resolved_device == "cuda" else "int8"
    else:
        resolved_compute = compute_type

    return resolved_device, resolved_compute


def main() -> None:
    parser = argparse.ArgumentParser(description="Transcribe voiceover audio with word timestamps.")
    parser.add_argument("--input", required=True, help="Path to raw audio or video file")
    parser.add_argument("--output", required=True, help="Path to output transcript.json")
    parser.add_argument("--model", default="large-v3-turbo", help="Whisper model name or local path")
    parser.add_argument("--device", default="auto", help="Inference device: auto, cuda, or cpu")
    parser.add_argument("--compute-type", default="auto", help="ctranslate2 compute type: auto, float16, or int8")
    parser.add_argument(
        "--prompt",
        default="以下是AI自媒体口播录音，包含人工智能、Agent、Remotion、ComfyUI、Apple VisionOS、抖音、小红书、B站等中英文科技词汇，请使用简体中文输出标点。",
        help="Initial prompt to improve domain vocabulary and punctuation",
    )
    args = parser.parse_args()

    register_nvidia_dll_dirs()
    from faster_whisper import WhisperModel

    resolved_device, resolved_compute = resolve_runtime_device(args.device, args.compute_type)
    print(f"Whisper runtime: device={resolved_device}, compute_type={resolved_compute}")

    input_path = Path(args.input).resolve()
    output_path = Path(args.output).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)

    duration = probe_duration(input_path)
    model = WhisperModel(args.model, device=resolved_device, compute_type=resolved_compute)
    raw_segments, info = model.transcribe(
        str(input_path),
        language="zh",
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 280, "speech_pad_ms": 80},
        word_timestamps=True,
        initial_prompt=args.prompt,
    )

    segments: list[dict[str, Any]] = []
    readable_lines: list[str] = []

    for idx, seg in enumerate(raw_segments):
        words = [
            {
                "word": w.word,
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3),
                "probability": round(float(w.probability), 3),
            }
            for w in (seg.words or [])
        ]
        item = {
            "id": idx,
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
            "words": words,
        }
        segments.append(item)
        readable_lines.append(f"[{format_ts(item['start'])} - {format_ts(item['end'])}] #{idx}: {item['text']}")

    payload = {
        "source": str(input_path),
        "duration": round(duration, 3),
        "language": info.language,
        "model": args.model,
        "segments": segments,
    }

    output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    txt_path = output_path.with_suffix(".txt")
    txt_path.write_text("\n".join(readable_lines) + "\n", encoding="utf-8")
    print(f"Transcribed {len(segments)} segments ({duration:.2f}s) -> {output_path}")


if __name__ == "__main__":
    main()
