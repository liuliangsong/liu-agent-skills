---
name: vision-glass-video
description: >-
  Clean up raw voiceover recordings (remove retakes, stutters, filler words, and long silences),
  align user screenshots/recordings with animated scenes, and render fixed-style Apple VisionOS
  Spatial Liquid Glass (Scheme 7) videos in 16:9, 9:16, and 3:4 cover formats.
  Use for 口播精剪、删重说、去气口、AI自媒体视频、液态玻璃模板、方案7、VisionGlass or Remotion video templates.
---

# VisionGlass Video · 方案 7 液态玻璃视频模板引擎

Resolve bundled scripts and templates relative to this `SKILL.md` (`./scripts/`, `./references/`, `./resources/`, `./templates/studio/`). If an initialized studio already exists on the user's machine (such as `E:\ai自媒体`), reuse its `.venv` and `studio/` directly; otherwise scaffold a workspace from `./templates/studio/`.

Visual reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)

## 5-Step Production Workflow

### Step 1: Prepare Episode Workspace
Create an episode directory `episodes/<slug>/` with `raw/`, `assets/`, and `output/`.
- Put raw voiceover audio/video in `raw/`.
- Put user screenshots, documents, or screen recordings in `assets/` (and copy media referenced by Remotion `staticFile()` into `<studio>/public/episodes/<slug>/`).

### Step 2: GPU Voiceover Transcription (`scripts/transcribe.py`)
Run with Python 3.10+ (`faster-whisper` + CUDA when an NVIDIA GPU is available, or `--device cpu --compute-type int8`):

```powershell
python ./scripts/transcribe.py `
  --input ./episodes/<slug>/raw/voice.wav `
  --output ./episodes/<slug>/output/transcript.json
```

Outputs `transcript.json` (with word-level timestamps) and `transcript.txt` (human-readable indexed lines).

### Step 3: Smart Retake Removal & Audio Splicing (`scripts/cut_audio.py`)
1. Inspect `transcript.txt` / `transcript.json`.
2. Identify retakes (keep the cleanest final take of any repeated sentence), filler words, and silences longer than `0.35s`.
3. Write `edl.json` (schema in [storyboard-schema.md](./references/storyboard-schema.md)) and highlight keywords.
4. Confirm the kept/dropped summary with the user (unless full autopilot was requested), then splice with FFmpeg crossfade and `-14 LUFS` loudness normalization:

```powershell
python ./scripts/cut_audio.py `
  --input ./episodes/<slug>/raw/voice.wav `
  --edl ./episodes/<slug>/output/edl.json `
  --transcript ./episodes/<slug>/output/transcript.json `
  --output-audio ./episodes/<slug>/output/clean.wav `
  --output-captions ./episodes/<slug>/output/aligned_captions.json
```

### Step 4: Author `storyboard.json` Under Scheme 7 Rules
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
- Plan a visual beat change every 3 to 8 seconds aligned with `aligned_captions.json` using the 5 built-in Remotion scene components: `hero-hook`, `workflow-flow`, `asset-showcase` (with optional `focusBox` spotlight zoom), `metric-compare`, and `chapter-card`.
- Keep `verticalHookLine1` (<= 10 chars) and `verticalHookLine2` (<= 12 chars) concise for the 9:16 upper safe zone.
- Save `render_props.json` (`{ "data": <storyboard> }`).

### Step 5: Preview & Multi-Platform Render (`templates/studio/`)
Inside the Remotion studio directory (run `pnpm install` once on first setup):
- Typecheck: `pnpm run typecheck`
- Interactive preview: `pnpm dev`
- Export all 3 platform formats:

```powershell
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```
