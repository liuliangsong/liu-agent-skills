---
name: monochrome-vercel-video
description: >-
  Vercel / Nothing Tech monochrome minimalist video template (pure black #000000, crosshair grid, signal red #EF4444) with Step 0 auto environment check/installer. Use for 极致黑白风、Vercel风、强对比短平快观点视频.
---

# Vercel / Nothing 极致黑白风 · AI Self-Media Video Skill (`theme: "monochrome-vercel"`)

Self-contained skill with **Step 0 automated environment preflight & smart CUDA/CPU bootstrap**, Python audio rough-cut pipeline (`./scripts/`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`).

Locked Remotion theme ID: **`monochrome-vercel`** (set `"theme": "monochrome-vercel"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_6_monochrome_vercel.png](./resources/skin_6_monochrome_vercel.png)
- Verified Remotion render reference: [render_6_monochrome_vercel.png](./resources/render_6_monochrome_vercel.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

Before running transcription or rendering, **always run a read-only check first** against the target workspace (use `E:\ai自媒体` if present, otherwise `./ai-video-workspace`):

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, skip installation and proceed to **Step 1** using `<workspace>\.venv\Scripts\python.exe` (or `<workspace>/.venv/bin/python` on macOS/Linux).
- If `ready` is `false`:
  1. Tell the user clearly which items in `missing` will be installed, along with the detected profile (`gpu-cuda124` ~2.6 GB if an NVIDIA GPU is present, or `cpu-lightweight` ~250 MB if no NVIDIA GPU is detected).
  2. Ask for quick confirmation (unless the user already asked for one-click auto setup), then run:
     ```powershell
     python ./scripts/setup_env.py --install --workspace <workspace>
     ```
  3. This automatically installs missing FFmpeg/Python/Node/pnpm, creates `.venv`, installs CUDA or CPU `faster-whisper`, copies `./templates/studio` into `<workspace>/studio`, and runs `pnpm install`.

## Steps 1–5: Production Workflow

### Step 1: Prepare Episode Workspace
Create `<workspace>/episodes/<slug>/` with `raw/`, `assets/`, and `output/`. Place raw voiceover audio in `raw/` and screenshots/recordings in `assets/`.

### Step 2: Smart Voiceover Transcription (`scripts/transcribe.py`)
`--device auto` automatically selects CUDA `float16` when an NVIDIA GPU is present or `cpu` `int8` otherwise:
```powershell
<venv-python> ./scripts/transcribe.py --input <workspace>/episodes/<slug>/raw/voice.wav --output <workspace>/episodes/<slug>/output/transcript.json
```

### Step 3: Retake Removal & Audio Splicing (`scripts/cut_audio.py`)
Inspect `transcript.txt`, drop retakes/flubs/filler words/long silences into `edl.json`, confirm with the user, and run:
```powershell
<venv-python> ./scripts/cut_audio.py --input <workspace>/episodes/<slug>/raw/voice.wav --edl <workspace>/episodes/<slug>/output/edl.json --transcript <workspace>/episodes/<slug>/output/transcript.json --output-audio <workspace>/episodes/<slug>/output/clean.wav --output-captions <workspace>/episodes/<slug>/output/aligned_captions.json
```

### Step 4: Author `storyboard.json` (`theme: "monochrome-vercel"`)
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
Set `"meta": { ..., "theme": "monochrome-vercel" }` so Remotion renders every scene, subtitle bar, 9:16 wrapper, and 3:4 cover using **Vercel / Nothing 极致黑白风**.

### Step 5: Render Multi-Platform Outputs
Inside `<workspace>/studio`:
```powershell
pnpm run typecheck
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```
