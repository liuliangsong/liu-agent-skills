---
name: emerald-lab-video
description: >-
  Modern Emerald Terminal Lab AI builder video template (#080D0B blueprint grid, mint emerald #34D399). Use for 翡翠实验室风、Agent实战教程、开发者硬核科普视频.
---

# 现代翡翠极客实验室风 · AI Self-Media Video Skill (`theme: "emerald-lab"`)

Locked Remotion theme ID: **`emerald-lab`** (set `"theme": "emerald-lab"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_8_emerald_lab.png](./resources/skin_8_emerald_lab.png)
- Verified Remotion render reference: [render_8_emerald_lab.png](./resources/render_8_emerald_lab.png)

## 5-Step Production Workflow

### Step 1: Prepare Episode Workspace
Create `episodes/<slug>/` with `raw/`, `assets/`, and `output/`. Place raw voiceover audio in `raw/` and screenshots/recordings in `assets/`.

### Step 2: GPU Voiceover Transcription (`scripts/transcribe.py`)
```powershell
python ./scripts/transcribe.py --input ./episodes/<slug>/raw/voice.wav --output ./episodes/<slug>/output/transcript.json
```

### Step 3: Smart Retake Removal & Audio Splicing (`scripts/cut_audio.py`)
Inspect `transcript.txt`, drop flubs/retakes/filler words/long silences into `edl.json`, confirm with the user, and run:
```powershell
python ./scripts/cut_audio.py --input ./episodes/<slug>/raw/voice.wav --edl ./episodes/<slug>/output/edl.json --transcript ./episodes/<slug>/output/transcript.json --output-audio ./episodes/<slug>/output/clean.wav --output-captions ./episodes/<slug>/output/aligned_captions.json
```

### Step 4: Author `storyboard.json` (`theme: "emerald-lab"`)
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
Set `"meta": { ..., "theme": "emerald-lab" }` so Remotion renders every scene, subtitle bar, 9:16 wrapper, and 3:4 cover using **现代翡翠极客实验室风**.

### Step 5: Render Multi-Platform Outputs
Inside the Remotion `studio/` directory (copy from repository `studio/` or use `E:\ai自媒体\studio`):
```powershell
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```
