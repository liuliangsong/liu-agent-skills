"""Smart voiceover splicer: cleans audio, removes retakes/silences via EDL, and remaps captions."""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path
from typing import Any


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


def resolve_keep_items(
    edl: dict[str, Any],
    transcript: dict[str, Any] | None,
    duration: float,
    pad_sec: float,
) -> list[dict[str, Any]]:
    """Resolve EDL keep intervals, apply padding, and prevent neighbor overlap."""
    seg_by_id: dict[int, dict[str, Any]] = {}
    if transcript:
        for seg in transcript.get("segments", []):
            seg_by_id[int(seg["id"])] = seg

    raw_items: list[dict[str, Any]] = []
    if "keep" in edl:
        for entry in edl["keep"]:
            if isinstance(entry, int):
                base = seg_by_id[entry]
                raw_items.append(dict(base))
            else:
                merged = dict(seg_by_id.get(entry.get("segment_id", -1), {}))
                merged.update(entry)
                raw_items.append(merged)
    elif "keep_segment_ids" in edl:
        for seg_id in edl["keep_segment_ids"]:
            raw_items.append(dict(seg_by_id[int(seg_id)]))
    else:
        raise ValueError("edl.json must contain either 'keep' or 'keep_segment_ids'.")

    resolved: list[dict[str, Any]] = []
    for item in raw_items:
        start = max(0.0, float(item["start"]) - pad_sec)
        end = min(duration, float(item["end"]) + pad_sec)
        if end <= start + 0.04:
            continue
        if resolved and start < resolved[-1]["end"]:
            mid = (resolved[-1]["raw_end"] + float(item["start"])) / 2.0
            resolved[-1]["end"] = max(resolved[-1]["start"] + 0.04, min(resolved[-1]["end"], mid))
            start = max(resolved[-1]["end"], start)
        if end <= start + 0.04:
            continue
        resolved.append(
            {
                "start": round(start, 4),
                "end": round(end, 4),
                "raw_start": float(item["start"]),
                "raw_end": float(item["end"]),
                "text": str(item.get("text", "")).strip(),
                "highlight": list(item.get("highlight", [])),
                "words": list(item.get("words", [])),
            }
        )
    return resolved


def build_ffmpeg_filter(
    segments: list[dict[str, Any]],
    crossfade_sec: float,
    denoise: bool,
) -> tuple[str, list[tuple[float, float]]]:
    """Build FFmpeg filter_complex string and compute exact output timeline bounds."""
    lines: list[str] = []
    if denoise:
        lines.append(
            "[0:a]highpass=f=75,afftdn=nf=-25,acompressor=threshold=-18dB:ratio=3:attack=15:release=120[clean]"
        )
        src_label = "clean"
    else:
        src_label = "0:a"

    n = len(segments)
    split_labels = "".join(f"[sp{i}]" for i in range(n))
    if n > 1:
        lines.append(f"[{src_label}]asplit={n}{split_labels}")
    else:
        lines.append(f"[{src_label}]anull[sp0]")

    for i, seg in enumerate(segments):
        lines.append(f"[sp{i}]atrim=start={seg['start']:.4f}:end={seg['end']:.4f},asetpts=PTS-STARTPTS[s{i}]")

    timeline: list[tuple[float, float]] = []
    first_dur = segments[0]["end"] - segments[0]["start"]
    timeline.append((0.0, first_dur))

    if n == 1:
        last_label = "s0"
    else:
        cur_label = "s0"
        for i in range(1, n):
            prev_start, prev_end = timeline[-1]
            prev_dur = prev_end - prev_start
            cur_dur = segments[i]["end"] - segments[i]["start"]
            cf = min(crossfade_sec, prev_dur * 0.35, cur_dur * 0.35)
            out_label = f"m{i}"
            if cf >= 0.005:
                lines.append(f"[{cur_label}][s{i}]acrossfade=d={cf:.4f}:c1=tri:c2=tri[{out_label}]")
                new_start = prev_end - cf
            else:
                lines.append(f"[{cur_label}][s{i}]concat=n=2:v=0:a=1[{out_label}]")
                new_start = prev_end
            timeline.append((new_start, new_start + cur_dur))
            cur_label = out_label
        last_label = cur_label

    if denoise:
        lines.append(f"[{last_label}]loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
    else:
        lines.append(f"[{last_label}]anull[aout]")

    return ";".join(lines), timeline


def main() -> None:
    parser = argparse.ArgumentParser(description="Cut and stitch voiceover audio from EDL.")
    parser.add_argument("--input", required=True, help="Raw input audio/video path")
    parser.add_argument("--edl", required=True, help="Path to edl.json")
    parser.add_argument("--transcript", default=None, help="Optional transcript.json for word timestamps")
    parser.add_argument("--output-audio", required=True, help="Output clean WAV path")
    parser.add_argument("--output-captions", required=True, help="Output aligned captions JSON path")
    parser.add_argument("--crossfade-ms", type=float, default=20.0, help="Crossfade milliseconds at cuts")
    parser.add_argument("--pad-ms", type=float, default=60.0, help="Padding milliseconds around kept clips")
    parser.add_argument("--no-denoise", action="store_true", help="Disable denoise/loudnorm filter chain")
    args = parser.parse_args()

    input_path = Path(args.input).resolve()
    edl_path = Path(args.edl).resolve()
    out_audio = Path(args.output_audio).resolve()
    out_captions = Path(args.output_captions).resolve()
    out_audio.parent.mkdir(parents=True, exist_ok=True)
    out_captions.parent.mkdir(parents=True, exist_ok=True)

    edl = json.loads(edl_path.read_text(encoding="utf-8-sig"))
    transcript = (
        json.loads(Path(args.transcript).resolve().read_text(encoding="utf-8-sig"))
        if args.transcript
        else None
    )

    duration = probe_duration(input_path)
    segments = resolve_keep_items(edl, transcript, duration, args.pad_ms / 1000.0)
    if not segments:
        raise RuntimeError("No valid segments left after resolving EDL.")

    filter_complex, timeline = build_ffmpeg_filter(
        segments,
        crossfade_sec=args.crossfade_ms / 1000.0,
        denoise=not args.no_denoise,
    )

    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(input_path),
        "-filter_complex",
        filter_complex,
        "-map",
        "[aout]",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        str(out_audio),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True, encoding="utf-8")

    final_duration = probe_duration(out_audio)
    captions: list[dict[str, Any]] = []
    for seg, (out_start, out_end) in zip(segments, timeline):
        offset = out_start - seg["start"]
        mapped_words = [
            {
                "word": w["word"],
                "startSec": round(max(out_start, float(w["start"]) + offset), 3),
                "endSec": round(min(out_end, float(w["end"]) + offset), 3),
            }
            for w in seg.get("words", [])
            if float(w["end"]) >= seg["start"] and float(w["start"]) <= seg["end"]
        ]
        captions.append(
            {
                "startSec": round(out_start, 3),
                "endSec": round(out_end, 3),
                "text": seg["text"],
                "highlight": seg["highlight"],
                "words": mapped_words,
            }
        )

    payload = {
        "audioPath": str(out_audio),
        "durationSec": round(final_duration, 3),
        "captions": captions,
    }
    out_captions.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Spliced {len(captions)} segments -> {out_audio} ({final_duration:.2f}s)")


if __name__ == "__main__":
    main()
