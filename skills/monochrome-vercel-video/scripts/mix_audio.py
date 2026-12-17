"""True FFmpeg sidechain-ducking audio mixer: voiceover automatically ducks ambient BGM."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
from pathlib import Path


def find_ffmpeg_bin(name: str) -> str:
    """Resolve ffmpeg or ffprobe from PATH or Remotion compositor node_modules."""
    found = shutil.which(name)
    if found:
        return found
    exe_name = f"{name}.exe" if os.name == "nt" else name
    studio_nm = Path(__file__).resolve().parent.parent / "studio" / "node_modules"
    if studio_nm.is_dir():
        for hit in studio_nm.rglob(exe_name):
            if "compositor" in str(hit):
                return str(hit)
    return name


def probe_duration(media_path: Path) -> float:
    """Return media duration in seconds via ffprobe."""
    cmd = [
        find_ffmpeg_bin("ffprobe"),
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(media_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", check=True)
    return float(res.stdout.strip())


def mix_with_sidechain(
    voice_path: Path,
    bgm_path: Path,
    output_path: Path,
    bgm_db: float = -19.0,
    ratio: float = 6.0,
    drop_times: list[float] | None = None,
) -> float:
    """Mix voiceover with looping BGM using FFmpeg sidechaincompress ducking + optional dramatic drops."""
    duration = probe_duration(voice_path)
    fade_out_start = max(0.2, duration - 0.8)

    drop_filter = ""
    if drop_times:
        parts = []
        for t in drop_times:
            st = max(0.0, t - 0.36)
            ed = min(duration, t + 0.04)
            if ed > st:
                parts.append(f"volume=enable='between(t,{st:.3f},{ed:.3f})':volume=0.04")
        if parts:
            drop_filter = "," + ",".join(parts)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    filter_complex = (
        f"[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[v_main][v_sc];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"atrim=0:{duration + 0.15:.3f},asetpts=PTS-STARTPTS,"
        f"volume={bgm_db:.1f}dB,"
        f"afade=t=in:st=0:d=0.6,"
        f"afade=t=out:st={fade_out_start:.3f}:d=0.8[bgm_pre];"
        f"[bgm_pre][v_sc]sidechaincompress=threshold=0.018:ratio={ratio:.1f}:attack=25:release=380:makeup=1"
        f"{drop_filter}[bgm_ducked];"
        f"[v_main][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit=0.95[aout]"
    )

    cmd = [
        find_ffmpeg_bin("ffmpeg"),
        "-y",
        "-i",
        str(voice_path),
        "-stream_loop",
        "-1",
        "-i",
        str(bgm_path),
        "-filter_complex",
        filter_complex,
        "-map",
        "[aout]",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        str(output_path),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True, encoding="utf-8")
    return probe_duration(output_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Mix clean voiceover with sidechain-ducked ambient BGM.")
    parser.add_argument("--voice", required=True, help="Path to clean voiceover WAV")
    parser.add_argument("--bgm", required=True, help="Path to looping BGM audio")
    parser.add_argument("--output", required=True, help="Path to output mixed WAV")
    parser.add_argument("--bgm-db", type=float, default=-19.0, help="Base BGM gain in dB before ducking")
    parser.add_argument("--ratio", type=float, default=6.0, help="Sidechain compression ducking ratio")
    parser.add_argument("--drop-times", default="", help="Comma-separated seconds for dramatic BGM silence drops")
    args = parser.parse_args()

    drops = [float(x.strip()) for x in args.drop_times.split(",") if x.strip()] if args.drop_times else None
    out_dur = mix_with_sidechain(
        Path(args.voice).resolve(),
        Path(args.bgm).resolve(),
        Path(args.output).resolve(),
        bgm_db=args.bgm_db,
        ratio=args.ratio,
        drop_times=drops,
    )
    print(f"Mixed sidechain-ducked audio ({out_dur:.2f}s) -> {args.output}")


if __name__ == "__main__":
    main()
