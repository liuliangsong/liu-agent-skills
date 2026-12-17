"""Procedural Apple/Linear-grade UI sound effects and minimalist ambient BGM generator."""

from __future__ import annotations

import argparse
import math
import random
import shutil
import struct
import subprocess
import wave
from pathlib import Path

SR = 44100


def write_wav(path: Path, samples: list[float]) -> None:
    """Normalize safely and write 16-bit mono WAV."""
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.92 / peak if peak > 0.92 else 1.0
    frames = bytearray()
    for s in samples:
        val = max(-1.0, min(1.0, s * scale))
        frames.extend(struct.pack("<h", int(val * 32767)))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(frames))


def gen_whoosh() -> list[float]:
    dur = 0.32
    n = int(SR * dur)
    rng = random.Random(42)
    lp1, lp2 = 0.0, 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SR
        u = i / n
        env = math.sin(math.pi * u) ** 1.6
        cutoff = 0.06 + 0.24 * math.sin(math.pi * u)
        noise = rng.uniform(-1.0, 1.0)
        lp1 += cutoff * (noise - lp1)
        lp2 += (cutoff * 0.65) * (lp1 - lp2)
        band = (lp1 - lp2) * 2.2
        sub = math.sin(2 * math.pi * (140 + 180 * u) * t) * 0.16
        out.append((band + sub) * env * 0.65)
    return out


def gen_pop() -> list[float]:
    dur = 0.11
    n = int(SR * dur)
    phase = 0.0
    out: list[float] = []
    for i in range(n):
        u = i / n
        freq = 440.0 + 520.0 * (1.0 - (1.0 - u) ** 2)
        phase += 2 * math.pi * freq / SR
        env = math.exp(-u * 6.5) * min(1.0, u * 18.0)
        out.append(math.sin(phase) * env * 0.72)
    return out


def gen_click() -> list[float]:
    dur = 0.045
    n = int(SR * dur)
    rng = random.Random(7)
    out: list[float] = []
    for i in range(n):
        u = i / n
        t = i / SR
        env = math.exp(-u * 11.0) * min(1.0, u * 35.0)
        body = math.sin(2 * math.pi * 1450 * t) * 0.55 + math.sin(2 * math.pi * 320 * t) * 0.35
        tick = rng.uniform(-0.35, 0.35) * math.exp(-u * 25.0)
        out.append((body + tick) * env * 0.7)
    return out


def gen_key() -> list[float]:
    dur = 0.036
    n = int(SR * dur)
    rng = random.Random(99)
    out: list[float] = []
    for i in range(n):
        u = i / n
        t = i / SR
        env = math.exp(-u * 14.0) * min(1.0, u * 40.0)
        thock = math.sin(2 * math.pi * 680 * t) * 0.45 + math.sin(2 * math.pi * 2100 * t) * 0.25
        air = rng.uniform(-0.25, 0.25) * math.exp(-u * 22.0)
        out.append((thock + air) * env * 0.55)
    return out


def gen_hit() -> list[float]:
    dur = 0.45
    n = int(SR * dur)
    phase = 0.0
    out: list[float] = []
    for i in range(n):
        u = i / n
        freq = 125.0 - 82.0 * (u ** 0.55)
        phase += 2 * math.pi * freq / SR
        env = math.exp(-u * 5.2) * min(1.0, u * 45.0)
        sub = math.sin(phase)
        warm = math.sin(phase * 2.0) * 0.22 * math.exp(-u * 9.0)
        out.append((sub + warm) * env * 0.85)
    return out


def gen_chime() -> list[float]:
    dur = 0.58
    n = int(SR * dur)
    freqs = [523.25, 659.25, 783.99, 1174.66]  # C5, E5, G5, D6
    out: list[float] = []
    for i in range(n):
        t = i / SR
        u = i / n
        val = 0.0
        for idx, f in enumerate(freqs):
            delay = idx * 0.045
            if t < delay:
                continue
            lt = t - delay
            env = math.exp(-lt * 6.0) * min(1.0, lt * 60.0)
            val += math.sin(2 * math.pi * f * lt) * env * (0.34 / (1 + idx * 0.15))
        out.append(val * (1.0 - max(0.0, (u - 0.82) / 0.18)))
    return out


def gen_ambient_bgm(dur_sec: float = 32.0) -> list[float]:
    """Generate a seamless 32s warm minimalist tech ambient pad loop (Cmaj9-Am9-Fmaj9-G6)."""
    n = int(SR * dur_sec)
    chords = [
        [130.81, 196.00, 246.94, 293.66],  # Cmaj9
        [110.00, 164.81, 220.00, 246.94],  # Am9
        [87.31, 174.61, 220.00, 261.63],   # Fmaj9
        [98.00, 196.00, 246.94, 329.63],   # G6
    ]
    bar_sec = dur_sec / len(chords)
    out = [0.0] * n
    lp = 0.0

    for i in range(n):
        t = i / SR
        bar_idx = min(len(chords) - 1, int(t // bar_sec))
        bar_u = (t % bar_sec) / bar_sec
        chord_env = math.sin(math.pi * bar_u) ** 0.45
        pulse = 0.78 + 0.22 * math.sin(2 * math.pi * 1.5 * t)
        val = 0.0
        for j, f in enumerate(chords[bar_idx]):
            # Ensure seamless loop phase at bar boundaries
            val += math.sin(2 * math.pi * f * t) * (0.22 / (1 + j * 0.25))
            val += math.sin(2 * math.pi * (f * 2.0) * t) * 0.03
        raw = val * chord_env * pulse
        lp += 0.08 * (raw - lp)
        out[i] = lp * 0.45

    # Crossfade last 0.5s with first 0.5s for clickless loop
    xf = int(SR * 0.5)
    for k in range(xf):
        alpha = k / xf
        tail_idx = n - xf + k
        blended = out[tail_idx] * (1.0 - alpha) + out[k] * alpha
        out[tail_idx] = blended
        out[k] = blended
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate VisionGlass studio SFX and ambient BGM.")
    parser.add_argument("--out", required=True, help="Output directory (e.g., studio/public/sfx)")
    args = parser.parse_args()

    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    write_wav(out_dir / "whoosh.wav", gen_whoosh())
    write_wav(out_dir / "pop.wav", gen_pop())
    write_wav(out_dir / "click.wav", gen_click())
    write_wav(out_dir / "key.wav", gen_key())
    write_wav(out_dir / "hit.wav", gen_hit())
    write_wav(out_dir / "chime.wav", gen_chime())

    bgm_wav = out_dir / "_bgm_tmp.wav"
    bgm_mp3 = out_dir / "bgm_ambient.mp3"
    write_wav(bgm_wav, gen_ambient_bgm(32.0))

    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg:
        subprocess.run(
            [ffmpeg, "-y", "-i", str(bgm_wav), "-c:a", "libmp3lame", "-b:a", "128k", str(bgm_mp3)],
            check=True,
            capture_output=True,
        )
        bgm_wav.unlink(missing_ok=True)
    else:
        bgm_wav.replace(out_dir / "bgm_ambient.wav")

    print(f"Generated SFX & BGM assets in {out_dir}")


if __name__ == "__main__":
    main()
