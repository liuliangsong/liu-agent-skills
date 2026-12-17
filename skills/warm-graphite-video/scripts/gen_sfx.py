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


def gen_riser() -> list[float]:
    """0.95s cinematic air-sweep + fifth-harmonic swell for pre-punchline tension."""
    dur = 0.95
    n = int(SR * dur)
    rng = random.Random(2026)
    lp1, lp2 = 0.0, 0.0
    phase1 = 0.0
    phase2 = 0.0
    out: list[float] = []
    for i in range(n):
        u = i / max(1, n - 1)
        env = (u ** 2.3) * (1.0 - max(0.0, (u - 0.94) / 0.06))
        cutoff = 0.03 + 0.36 * (u ** 1.7)
        noise = rng.uniform(-1.0, 1.0)
        lp1 += cutoff * (noise - lp1)
        lp2 += (cutoff * 0.58) * (lp1 - lp2)
        air = (lp1 - lp2) * 1.9

        freq1 = 220.0 + 440.0 * (u ** 1.6)
        freq2 = freq1 * 1.498
        phase1 += 2 * math.pi * freq1 / SR
        phase2 += 2 * math.pi * freq2 / SR
        harm = math.sin(phase1) * 0.28 + math.sin(phase2) * 0.18
        out.append((air + harm) * env * 0.72)
    return out


def gen_sub_drop() -> list[float]:
    """0.65s cinema sub-bass impact (72Hz -> 28Hz) + crisp glass transient."""
    dur = 0.65
    n = int(SR * dur)
    phase = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SR
        u = i / max(1, n - 1)
        freq = 72.0 - 44.0 * (u ** 0.42)
        phase += 2 * math.pi * freq / SR
        sub_env = math.exp(-u * 4.4) * min(1.0, u * 55.0)
        sub = math.sin(phase) * 0.85 + math.sin(phase * 2.0) * 0.18 * math.exp(-u * 8.0)
        click_env = math.exp(-u * 38.0)
        transient = math.sin(2 * math.pi * 1950.0 * t) * 0.32 * click_env
        out.append(sub * sub_env * 0.9 + transient)
    return out


def gen_shimmer_glass() -> list[float]:
    """0.75s Apple VisionOS crystalline pentatonic glass shimmer."""
    dur = 0.75
    n = int(SR * dur)
    freqs = [1046.50, 1567.98, 2349.32, 2637.02]  # C6, G6, D7, E7
    out: list[float] = []
    for i in range(n):
        t = i / SR
        u = i / max(1, n - 1)
        val = 0.0
        for idx, f in enumerate(freqs):
            delay = idx * 0.035
            if t < delay:
                continue
            lt = t - delay
            trem = 0.84 + 0.16 * math.sin(2 * math.pi * 9.0 * lt)
            env = math.exp(-lt * 4.6) * min(1.0, lt * 75.0)
            val += math.sin(2 * math.pi * f * lt) * env * trem * (0.28 / (1 + idx * 0.22))
        tail = 1.0 - max(0.0, (u - 0.85) / 0.15)
        out.append(val * tail * 0.85)
    return out


def gen_typing_mech() -> list[float]:
    """0.22s crisp 3-key tactile mechanical switch cluster."""
    dur = 0.22
    n = int(SR * dur)
    rng = random.Random(314)
    triggers = [0.0, 0.068, 0.135]
    out = [0.0] * n
    for t0 in triggers:
        start_idx = int(t0 * SR)
        for j in range(int(0.04 * SR)):
            idx = start_idx + j
            if idx >= n:
                break
            u = j / (0.04 * SR)
            lt = j / SR
            env = math.exp(-u * 13.0) * min(1.0, u * 45.0)
            body = math.sin(2 * math.pi * 740.0 * lt) * 0.42 + math.sin(2 * math.pi * 2250.0 * lt) * 0.22
            snap = rng.uniform(-0.22, 0.22) * math.exp(-u * 24.0)
            out[idx] += (body + snap) * env * 0.58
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
    write_wav(out_dir / "riser.wav", gen_riser())
    write_wav(out_dir / "sub_drop.wav", gen_sub_drop())
    write_wav(out_dir / "shimmer_glass.wav", gen_shimmer_glass())
    write_wav(out_dir / "typing_mech.wav", gen_typing_mech())

    bgm_wav = out_dir / "_bgm_tmp.wav"
    bgm_mp3 = out_dir / "bgm_ambient.mp3"
    write_wav(bgm_wav, gen_ambient_bgm(32.0))

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        studio_nm = Path(__file__).resolve().parent.parent / "studio" / "node_modules"
        if studio_nm.is_dir():
            for hit in studio_nm.rglob("ffmpeg.exe" if shutil.which("cmd") else "ffmpeg"):
                if "compositor" in str(hit):
                    ffmpeg = str(hit)
                    break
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
