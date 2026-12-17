---
name: vision-glass-video
description: >-
  Apple VisionOS Spatial Liquid Glass 4.0 flagship video template (#EEF2F9 pastel mist, frosted glass, sapphire blue #2563EB, @remotion/lottie MIT micro-animations, FFT VoiceVisualizer, 3D CardCarousel, cue-point motion sync, VoiceCalloutOverlay, SFX/BGM) with Step 0 auto environment check/installer. Use for 方案7、液态玻璃模板、VisionGlass、口播精剪、AI自媒体视频.
---

# Apple VisionOS 空间液态玻璃风 · VisionGlass 4.0 Voice-Locked AI Video Skill (`theme: "vision-glass"`)

Self-contained **4.0 Voice-Locked Motion** video skill with **Step 0 automated environment preflight & smart CUDA/CPU bootstrap**, Python audio rough-cut & sidechain BGM pipeline (`./scripts/`), and the bundled 7-theme Remotion 4 template (`./templates/studio/`) featuring:
- **`@remotion/lottie` + MIT `react-useanimations`** (`src/assets/lottie/*.json` + `LottieBadge` with theme auto-recoloring)
- **Audio-Reactive FFT Voice Waveform** (`VoiceVisualizer` driven by `useAudioData` + `visualizeAudio` on pure voice track `clean.wav`)
- **Cue-Point Motion Sync (`triggerSec`)** aligning every node, checklist item, typing keystroke, flying file, and SFX to exact spoken words
- **Keyframe Camera (`cameraCues`)** smoothly zooming & panning `CameraRig` onto active elements mid-scene
- **3D Depth-of-Field Carousel (`CardCarouselScene`)** & **Timed Voice Callout Overlays (`VoiceCalloutOverlay` — stamps, glass pills, `@remotion/paths` hand-drawn circles)**
- **Clean High-Contrast Chinese Subtitles (`dark-pill` default)** with `Noto Sans SC` + `@remotion/captions`

Locked Remotion theme ID: **`vision-glass`** (set `"theme": "vision-glass"` inside `meta` of `storyboard.json`).

- Design concept reference: [skin_7_vision_glass.png](./resources/skin_7_vision_glass.png)
- Verified Remotion render reference: [render_7_vision_glass.png](./resources/render_7_vision_glass.png)

## Step 0: Environment Preflight & Smart One-Click Bootstrap

Before running transcription or rendering, **always run a read-only check first** against the target workspace (use `E:\ai自媒体` if present, otherwise `./ai-video-workspace`):

```powershell
python ./scripts/setup_env.py --check --workspace <workspace> --json
```

- If `ready` is `true`, skip installation and proceed to **Step 1**.
- If `ready` is `false`:
  1. Tell the user clearly which items in `missing` will be installed and the detected profile (`gpu-cuda124` ~2.6 GB if an NVIDIA GPU is present, or `cpu-lightweight` ~250 MB if no NVIDIA GPU is detected).
  2. Confirm with the user, then run `python ./scripts/setup_env.py --install --workspace <workspace>`. This installs missing FFmpeg/Python/Node/pnpm, creates `.venv`, installs CUDA or CPU `faster-whisper`, scaffolds `<workspace>/studio`, runs `pnpm install`, and generates `public/sfx/` sound effects.

## Steps 1–5: Production Workflow

### Step 1: Prepare Episode Workspace & Real App Captures
Create `<workspace>/episodes/<slug>/` with `raw/`, `assets/`, and `output/`.
- Place raw voiceover audio in `raw/` and real app screenshots/screen recordings in `assets/` (frame UI captures at `1440x810` / `16:9` and mask personal usernames before copying to `studio/public/episodes/<slug>/`).

### Step 2: Smart Voiceover Transcription (`scripts/transcribe.py`)
```powershell
<venv-python> ./scripts/transcribe.py --input <workspace>/episodes/<slug>/raw/voice.wav --output <workspace>/episodes/<slug>/output/transcript.json
```

### Step 3: Retake Removal, Splicing & Sidechain BGM Mixing (`scripts/cut_audio.py` + `scripts/mix_audio.py`)
Inspect `transcript.txt`, drop retakes/flubs/filler words/long silences into `edl.json`, confirm with the user, and run:
```powershell
<venv-python> ./scripts/cut_audio.py --input <workspace>/episodes/<slug>/raw/voice.wav --edl <workspace>/episodes/<slug>/output/edl.json --transcript <workspace>/episodes/<slug>/output/transcript.json --output-audio <workspace>/episodes/<slug>/output/clean.wav --output-captions <workspace>/episodes/<slug>/output/aligned_captions.json
```

Recommended: create true voice-ducked BGM mix (`mixed_master.wav`, set `bgmVolume: 0` when pre-mixed, and point `voiceAudioSrc` to `episodes/<slug>/clean.wav` so FFT waveform visuals track only speech):
```powershell
<venv-python> ./scripts/mix_audio.py --voice <workspace>/episodes/<slug>/output/clean.wav --bgm <workspace>/studio/public/sfx/bgm_ambient.mp3 --output <workspace>/episodes/<slug>/output/mixed_master.wav
```

### Step 4: Author 4.0 Voice-Locked `storyboard.json` (`theme: "vision-glass"`)
Read [design-tokens.md](./references/design-tokens.md) and [storyboard-schema.md](./references/storyboard-schema.md).
- Preserve `words[]` on every caption in `aligned_captions.json` and read exact `startSec` timestamps to wire `triggerSec`, `focusAtSec`, `focusCues`, `cameraCues`, and `callouts`.
- Mix all 9 scene components (`hero-hook`, `workflow-flow`, `asset-showcase`, `metric-compare`, `chapter-card`, `kinetic-typo`, `chat-typing`, `desktop-tidy`, `card-carousel`) with bundled MIT `LottieBadge` icons (`checkmark`, `check-circle`, `alert-triangle`, `alert-circle`, `download`, `folder`, `explore`, `activity`, `star`, `thumb-up`).

### Step 5: Render Multi-Platform Outputs
Inside `<workspace>/studio`:
```powershell
pnpm run typecheck
pnpm exec remotion render Vertical9x16 ../episodes/<slug>/output/vertical_9x16.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion render Master16x9 ../episodes/<slug>/output/master_16x9.mp4 --props=../episodes/<slug>/output/render_props.json
pnpm exec remotion still Cover3x4 ../episodes/<slug>/output/cover_3x4.png --props=../episodes/<slug>/output/render_props.json
```
